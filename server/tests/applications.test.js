import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";
import { getMatchesLeft, send } from "./api.js";
import { savedJob } from "./samples.js";
import { createLoggedInUser, deleteTestUsers } from "./testUsers.js";

afterAll(deleteTestUsers);

const NOT_FOUND = { error: "This job isn't here. It may have been deleted." };

// A user with one saved job for each group of changes, such as { jobTitle: "First" }.
// Every test has its own users, so the tests can run at the same time.
async function createUserWithJobs(...changes) {
  const jobs = changes.map((change) => ({ id: randomUUID(), ...savedJob, ...change }));
  const user = await createLoggedInUser({ applications: { createMany: { data: jobs } } });
  return { user, jobs };
}

const path = (job) => `/api/applications/${job.id}`;
const readJob = (job) => prisma.application.findUnique({ where: { id: job.id } });

describe("only your own jobs", () => {
  test.concurrent("another user can't see, open, change or delete your job", async () => {
    const { jobs } = await createUserWithJobs({ notes: "My private note" });
    const stranger = await createLoggedInUser();
    const [job] = jobs;
    const before = await readJob(job);

    const list = await send(stranger, "get", "/api/applications");
    expect(list.body).toEqual({ applications: [] });

    const attempts = [
      ["get", undefined],
      ["patch", { status: "REJECTED", notes: "Changed by a stranger" }],
      ["delete", undefined],
    ];
    for (const [method, body] of attempts) {
      const reply = await send(stranger, method, path(job), body);
      expect([method, reply.status, reply.body]).toEqual([method, 404, NOT_FOUND]);
    }
    expect(before.notes).toBe("My private note");
    expect(await readJob(job)).toEqual(before);
  });

  test.concurrent("a job that doesn't exist gives the same answer", async () => {
    const user = await createLoggedInUser();
    const { status, body } = await send(user, "get", "/api/applications/not-a-real-id");
    expect([status, body]).toEqual([404, NOT_FOUND]);
  });

  test.concurrent("nothing works without login", async () => {
    const replies = await Promise.all([
      request(app).get("/api/applications"),
      request(app).get("/api/applications/any-id"),
      request(app).patch("/api/applications/any-id").send({ status: "OFFER" }),
      request(app).delete("/api/applications/any-id"),
    ]);
    expect(replies.map(({ status }) => status)).toEqual([401, 401, 401, 401]);
  });
});

test.concurrent("the board gets the newest job first, without the long texts", async () => {
  const { user, jobs } = await createUserWithJobs(
    { jobTitle: "First", createdAt: new Date("2026-12-20") },
    { jobTitle: "Second", createdAt: new Date("2026-12-21"), appliedAt: new Date("2026-12-22") },
  );

  const { body } = await send(user, "get", "/api/applications");
  expect(body.applications).toEqual([
    {
      id: jobs[1].id,
      jobTitle: "Second",
      company: "Northwind",
      matchScore: 68,
      status: "SAVED",
      appliedAt: "2026-12-22",
      createdAt: "2026-12-21T00:00:00.000Z",
    },
    expect.objectContaining({ jobTitle: "First", appliedAt: null }),
  ]);
});

test.concurrent("a saved result opens again with its score, proof and tips", async () => {
  const { user, jobs } = await createUserWithJobs({ notes: "Call on Monday" });

  const { status, body } = await send(user, "get", path(jobs[0]));
  expect(status).toBe(200);
  expect(body.application).toMatchObject({
    ...savedJob,
    scoreLabel: "Good match",
    status: "SAVED",
    notes: "Call on Monday",
  });
  expect(body.application).not.toHaveProperty("userId");
});

describe("changing a job", () => {
  test.concurrent("a new status is saved, and the applied day comes and goes by itself", async () => {
    const { user, jobs } = await createUserWithJobs({});
    const move = async (status) => {
      const { body } = await send(user, "patch", path(jobs[0]), { status, today: "2026-12-26" });
      return [body.application.status, body.application.appliedAt];
    };

    expect(await move("APPLIED")).toEqual(["APPLIED", "2026-12-26"]);
    expect(await move("INTERVIEW")).toEqual(["INTERVIEW", "2026-12-26"]);
    expect(await move("SAVED")).toEqual(["SAVED", null]);
  });

  test.concurrent("a day that the user typed is never removed", async () => {
    const { user, jobs } = await createUserWithJobs({});
    const change = (body) => send(user, "patch", path(jobs[0]), body);

    await change({ status: "APPLIED", today: "2026-12-26" });
    await change({ appliedAt: "2026-12-01" });
    const { body } = await change({ status: "SAVED" });
    expect(body.application).toMatchObject({ status: "SAVED", appliedAt: "2026-12-01" });
  });

  test.concurrent("notes are saved, and empty notes are removed", async () => {
    const { user, jobs } = await createUserWithJobs({});
    const change = (notes) => send(user, "patch", path(jobs[0]), { notes });

    const first = await change("  Call on Monday.\nAsk about the tests.  ");
    expect(first.body.application.notes).toBe("Call on Monday.\nAsk about the tests.");
    expect(first.body.application.status).toBe("SAVED");

    const second = await change("   ");
    expect(second.body.application.notes).toBe(null);
  });

  test.concurrent("wrong input gets a clear message and changes nothing", async () => {
    const { user, jobs } = await createUserWithJobs({});
    const wrongInputs = [
      [{ status: "HIRED" }, "Choose one of the five statuses"],
      [{ appliedAt: "2026-02-30" }, "Enter a valid date"],
      [{ appliedAt: "0026-12-15" }, "Enter a valid date"],
      [{ appliedAt: "2026-12-27", today: "2026-12-26" }, "This day is in the future"],
      [{ notes: 5 }, "Notes must be text"],
      [{ notes: "x".repeat(5001) }, "Your notes are too long. The limit is 5,000 characters."],
    ];

    for (const [change, message] of wrongInputs) {
      const { status, body } = await send(user, "patch", path(jobs[0]), change);
      expect([status, body]).toEqual([400, { error: message }]);
    }
    expect(await readJob(jobs[0])).toMatchObject({ ...jobs[0], status: "SAVED", notes: null });
  });
});

test.concurrent("deleting removes only that job, and doesn't give a check back", async () => {
  const { user, jobs } = await createUserWithJobs({ jobTitle: "Old" }, { jobTitle: "New" });
  await prisma.aiRequest.createMany({ data: [{ userId: user.id }, { userId: user.id }] });

  const { status } = await send(user, "delete", path(jobs[0]));
  expect(status).toBe(204);

  const { body } = await send(user, "get", "/api/applications");
  expect(body.applications.map(({ jobTitle }) => jobTitle)).toEqual(["New"]);
  expect(await getMatchesLeft(user)).toBe(8);

  const again = await send(user, "delete", path(jobs[0]));
  expect(again.status).toBe(404);
});
