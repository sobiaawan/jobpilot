import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { afterAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";
import { createDemo, demoLimits } from "../src/lib/demo.js";
import { retryTimes } from "../src/lib/retryDatabase.js";
import { createToken } from "../src/lib/token.js";
import { getSavedJobs, job, send } from "./api.js";
import { addGroqKey, pretendGemini, pretendGroq, resetAis } from "./pretendAi.js";
import { pretendDrops, SAVE_RESULT } from "./pretendDrops.js";
import { savedJob } from "./samples.js";
import { createLoggedInUser, deleteAfterTests, deleteTestUsers } from "./testUsers.js";

retryTimes.delays = [10, 10];

beforeEach(() => {
  resetAis();
  pretendDrops.reset();
  jest.spyOn(console, "warn").mockImplementation(() => {});
});
afterAll(deleteTestUsers);

async function openDemo() {
  const { id } = await createDemo();
  deleteAfterTests(id);
  return { id, token: createToken(id, { isDemo: true }) };
}

// The same as a click on "Try demo"
async function clickTryDemo() {
  const reply = await request(app).post("/api/demo");
  if (reply.body.user) deleteAfterTests(reply.body.user.id);
  return reply;
}

const endTimeOf = ({ id }) =>
  prisma.user.update({ where: { id }, data: { demoEndsAt: new Date(Date.now() - 1000) } });

const isStored = async ({ id }) => (await prisma.user.count({ where: { id } })) === 1;
const checkDemoJob = (visitor, jobId) => send(visitor, "post", "/api/demo/matches", { jobId });

async function getJobsToCheck(visitor) {
  const { body } = await send(visitor, "get", "/api/demo/jobs");
  return body.demoJobs.map(({ id }) => id);
}

const DEMO_ENDED = [401, { error: "Your demo has ended.", demoHasEnded: true }];

test("one click opens a demo with a resume and jobs in all five columns", async () => {
  const { status, body, headers } = await clickTryDemo();
  expect(status).toBe(201);
  expect(headers["ratelimit-policy"]).toContain("q=10"); // see demoLimit.test.js
  expect(body).toEqual({
    token: expect.any(String),
    user: {
      id: expect.any(String),
      name: "Sam Sample",
      email: expect.stringMatching(/@demo\.invalid$/),
      isDemo: true,
    },
  });

  const jobs = await getSavedJobs(body);
  expect(jobs).toHaveLength(12);
  expect(new Set(jobs.map((saved) => saved.status)).size).toBe(5);

  const { body: resume } = await send(body, "get", "/api/resume");
  expect(resume.resume.fileName).toBe("sam-sample-resume.pdf");
  const { body: dashboard } = await send(body, "get", "/api/dashboard");
  expect(dashboard.dashboard.title).toBe("You applied to 8 jobs and 5 replied.");
});

test("nobody can see or change the jobs of another demo or of a real account", async () => {
  const people = await Promise.all([
    openDemo(),
    openDemo(),
    createLoggedInUser({ applications: { create: [{ ...savedJob, notes: "My own notes" }] } }),
  ]);
  const jobsBefore = await Promise.all(people.map(getSavedJobs));

  for (const [index, person] of people.entries()) {
    const jobsOfOthers = jobsBefore.filter((jobs, owner) => owner !== index).map(([first]) => first);
    for (const { id } of jobsOfOthers) {
      const path = `/api/applications/${id}`;
      const replies = await Promise.all([
        send(person, "get", path),
        send(person, "patch", path, { status: "OFFER", notes: "Changed by somebody else" }),
        send(person, "delete", path),
      ]);
      expect(replies.map(({ status }) => status)).toEqual([404, 404, 404]);
    }
  }
  expect(await Promise.all(people.map(getSavedJobs))).toEqual(jobsBefore);

  // A change in one demo doesn't show up in the other one
  const [[{ id }], jobsOfSecondDemo] = jobsBefore;
  const { status } = await send(people[0], "patch", `/api/applications/${id}`, { status: "OFFER" });
  expect(status).toBe(200);
  expect(await getSavedJobs(people[1])).toEqual(jobsOfSecondDemo);
});

describe("a visit to the demo never reaches an AI", () => {
  async function expectNoAiRequests({ id }) {
    expect(pretendGemini.sentRequests).toHaveLength(0);
    expect(pretendGroq.sentRequests).toHaveLength(0);
    expect(await prisma.aiRequest.count({ where: { userId: id } })).toBe(0);
  }

  test("the made-up jobs have prepared answers, with real proof and a real score", async () => {
    addGroqKey();
    const visitor = await openDemo();
    expect(await getJobsToCheck(visitor)).toEqual(["northwind", "contoso", "relecloud"]);

    const { status, body } = await checkDemoJob(visitor, "northwind");
    expect(status).toBe(201);
    expect(await getJobsToCheck(visitor)).toEqual(["contoso", "relecloud"]);

    const path = `/api/applications/${body.application.id}`;
    const { body: saved } = await send(visitor, "get", path);
    expect(saved.application).toMatchObject({
      company: "Northwind",
      status: "SAVED",
      matchScore: 89,
      scoreLabel: "Strong match",
    });
    expect(saved.application.matchedSkills[0]).toMatchObject({
      name: "React",
      resumeLine: "Built a React dashboard used by 200 students",
    });
    await expectNoAiRequests(visitor);
  });

  test("the server refuses any other job and any other resume", async () => {
    addGroqKey();
    const visitor = await openDemo();
    const replies = await Promise.all([
      send(visitor, "post", "/api/matches", job),
      send(visitor, "put", "/api/resume"),
      checkDemoJob(visitor, "my-own-job"),
    ]);
    expect(replies.map(({ status, body }) => [status, body.error])).toEqual([
      [403, "The demo only checks its own made-up jobs. Create your account to check any job."],
      [403, "The demo keeps its made-up resume. Create your account to use your own."],
      [400, "Choose one of the made-up jobs"],
    ]);
    await expectNoAiRequests(visitor);
  });
});

test("a made-up job is never on the board twice, but can be checked again after a delete", async () => {
  const visitor = await openDemo();
  const { body: first } = await checkDemoJob(visitor, "contoso");
  const { body: second } = await checkDemoJob(visitor, "contoso");
  expect(second).toEqual(first);
  expect(await getSavedJobs(visitor)).toHaveLength(13);

  await send(visitor, "delete", `/api/applications/${first.application.id}`);
  expect(await getJobsToCheck(visitor)).toContain("contoso");
});

describe("old demos", () => {
  test("a demo ends after 2 hours", async () => {
    const { id } = await openDemo();
    const { createdAt, demoEndsAt } = await prisma.user.findUnique({ where: { id } });
    expect(Math.round((demoEndsAt - createdAt) / 60_000)).toBe(120);
  });

  test("an ended demo says so, and the next new demo deletes it", async () => {
    const [ended, running, user] = await Promise.all([
      openDemo(),
      openDemo(),
      createLoggedInUser(),
    ]);
    await endTimeOf(ended);

    const { status, body } = await send(ended, "get", "/api/dashboard");
    expect([status, body]).toEqual(DEMO_ENDED);
    expect(await isStored(ended)).toBe(true);

    await openDemo();
    expect(await isStored(ended)).toBe(false);
    expect(await prisma.application.count({ where: { userId: ended.id } })).toBe(0);
    expect(await isStored(running)).toBe(true);
    expect(await isStored(user)).toBe(true);

    const later = await send(ended, "get", "/api/auth/me");
    expect([later.status, later.body]).toEqual(DEMO_ENDED);
  });

  test("a visitor who leaves deletes only the own demo, and never a real account", async () => {
    const [visitor, other, user] = await Promise.all([
      openDemo(),
      openDemo(),
      createLoggedInUser(),
    ]);

    expect((await send(visitor, "delete", "/api/demo")).status).toBe(204);
    expect(await isStored(visitor)).toBe(false);
    expect(await isStored(other)).toBe(true);

    const { status, body } = await send(user, "delete", "/api/demo");
    expect([status, body.error]).toEqual([403, "This only works in the demo."]);
    expect(await isStored(user)).toBe(true);
  });
});

test("if too many demos are open, the next one has to wait until one ends", async () => {
  const visitor = await openDemo();
  const { atOnce } = demoLimits;
  demoLimits.atOnce = await prisma.user.count({ where: { demoEndsAt: { not: null } } });

  const refused = await clickTryDemo();
  await endTimeOf(visitor);
  const accepted = await clickTryDemo();
  demoLimits.atOnce = atOnce;

  expect([refused.status, refused.body.error]).toEqual([
    503,
    "Too many demos are open right now. Please try again in a minute, or create a free account.",
  ]);
  expect(accepted.status).toBe(201);
});

test("a registration creates a real account without an end", async () => {
  const email = `test-${randomUUID()}@example.com`;
  const { status, body } = await request(app)
    .post("/api/auth/register")
    .send({ name: "Sam Sample", email, password: "a-long-password", demoEndsAt: new Date() });
  deleteAfterTests(body.user.id);

  expect(status).toBe(201);
  expect(body.user.isDemo).toBe(false);
  const { demoEndsAt } = await prisma.user.findUnique({ where: { email } });
  expect(demoEndsAt).toBe(null);
});

test("nobody can log in to a demo with a password", async () => {
  const { id } = await openDemo();
  const { email } = await prisma.user.findUnique({ where: { id } });

  const replies = await Promise.all(
    ["", " ", "undefined", "null"].map((password) =>
      request(app).post("/api/auth/login").send({ email, password }),
    ),
  );
  expect(replies.map(({ status }) => status)).toEqual([400, 401, 401, 401]);
});

describe("if the connection to the database drops while a demo opens", () => {
  test("once, the visitor still gets a complete demo", async () => {
    pretendDrops.before(SAVE_RESULT);

    const { status, body } = await clickTryDemo();
    expect(pretendDrops.areUsed()).toBe(true);
    expect(status).toBe(201);
    expect(await getSavedJobs(body)).toHaveLength(12);
  });

  test("without any sign, the next visitor doesn't have to wait for it", async () => {
    pretendDrops.silentFrom(SAVE_RESULT);
    const firstReply = clickTryDemo().then(({ status }) => status);
    while (!pretendDrops.areUsed()) await wait(10);

    const nextReply = await clickTryDemo();
    const isFirstOpen = await Promise.race([firstReply, "not yet"]);
    pretendDrops.comesBack();
    expect([nextReply.status, isFirstOpen, await firstReply]).toEqual([201, "not yet", 201]);
  });

  test("and stays away, the visitor sees what to do", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    pretendDrops.staysDownFrom(SAVE_RESULT);

    const { status, body } = await clickTryDemo();
    pretendDrops.comesBack();
    expect([status, body.error]).toEqual([
      503,
      "The demo couldn't open. Please try again in a minute, or create a free account.",
    ]);
  });
});
