import { afterAll, expect, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";
import { send } from "./api.js";
import { resumeText, savedJob } from "./samples.js";
import { createLoggedInUser, deleteTestUsers } from "./testUsers.js";

afterAll(deleteTestUsers);

const day = (number) => new Date(Date.UTC(2026, 11, number));
const missing = (...names) => names.map((name) => ({ name, importance: "must_have" }));

// A user with a resume and one job for each group of changes, the oldest job first
const createUserWithJobs = (...changes) =>
  createLoggedInUser({
    resume: { create: { fileName: "sample.pdf", text: resumeText } },
    applications: {
      create: changes.map((change, index) => ({
        ...savedJob,
        createdAt: day(index + 1),
        ...change,
      })),
    },
  });

async function getDashboard(user) {
  const { status, body } = await send(user, "get", "/api/dashboard");
  expect(status).toBe(200);
  return body.dashboard;
}

const getRows = ({ matches }) => matches.levels.map(({ text }) => text);

test.concurrent("nothing works without login", async () => {
  const replies = await Promise.all([
    request(app).get("/api/dashboard"),
    request(app).get("/api/dashboard").set("Authorization", "Bearer not-a-real-token"),
  ]);
  for (const { status, body } of replies) {
    expect([status, body]).toEqual([401, { error: "Please log in to continue" }]);
  }
});

test.concurrent("jobs of another user never change your numbers", async () => {
  const user = await createUserWithJobs({ status: "APPLIED" });
  const before = await getDashboard(user);

  const stranger = await createUserWithJobs(
    { status: "OFFER", matchScore: 95 },
    { status: "INTERVIEW", matchScore: 90 },
    { status: "SAVED", matchScore: 85 },
  );
  expect(await getDashboard(user)).toEqual(before);
  expect(before.title).toBe("You applied to 1 job. No reply yet.");
  expect(before.jobCount).toBe(1);

  const other = await getDashboard(stranger);
  expect(other.title).toBe("You applied to 2 jobs and both replied.");
  expect(other.jobCount).toBe(3);
});

test.concurrent("a new user without a resume is asked to upload one", async () => {
  const dashboard = await getDashboard(await createLoggedInUser());
  expect(dashboard).toEqual({
    title: "Welcome, Sam Sample. Start with your resume.",
    text: "JobPilot looks for proof in your resume, so it needs that first. Then you can check how well you fit a job.",
    nextStep: { action: "upload-resume", text: "Upload your resume" },
    jobCount: 0,
  });
});

test.concurrent("a new user with a resume is asked to check a first job", async () => {
  const { title, nextStep, jobCount } = await getDashboard(await createUserWithJobs());
  expect(title).toBe("Welcome, Sam Sample. Your resume is ready, so check your first job.");
  expect(nextStep).toEqual({ action: "check-job", text: "Check your first job" });
  expect(jobCount).toBe(0);
});

test.concurrent("after an application to every good match there is no list of jobs", async () => {
  const user = await createUserWithJobs(
    { matchScore: 86, status: "APPLIED" },
    { matchScore: 60, status: "REJECTED" },
    { matchScore: 45, status: "SAVED" },
  );
  const { matches } = await getDashboard(user);
  expect(matches.answer).toBe(
    "Yes, well done! You applied to both of your good and strong matches.",
  );
  expect(matches.nextJobs).toEqual([]);
});

test.concurrent("moving, deleting and adding jobs changes the numbers", async () => {
  const user = await createUserWithJobs(
    { jobTitle: "Oldest", matchScore: 86 },
    { jobTitle: "Middle", matchScore: 70 },
    { jobTitle: "Newest", matchScore: 40 },
  );
  const first = await getDashboard(user);
  expect(first.title).toBe("You checked 3 jobs and haven't applied yet.");
  expect(getRows(first)).toEqual(["1 not yet", "1 not yet", "1 not yet", "no jobs"]);
  expect(first.matches.nextJobs.map(({ jobTitle }) => jobTitle)).toEqual(["Oldest", "Middle"]);
  expect(first.newestJob).toMatchObject({ jobTitle: "Newest", company: "Northwind" });

  const [oldest, middle] = first.matches.nextJobs;
  await send(user, "patch", `/api/applications/${oldest.id}`, { status: "INTERVIEW" });
  const moved = await getDashboard(user);
  expect(moved.title).toBe("You applied to 1 job and got a reply.");
  expect(getRows(moved)).toEqual(["1 applied", "1 not yet", "1 not yet", "no jobs"]);
  expect(moved.matches.nextJobs.map(({ jobTitle }) => jobTitle)).toEqual(["Middle"]);

  await send(user, "delete", `/api/applications/${middle.id}`);
  const deleted = await getDashboard(user);
  expect(deleted.jobCount).toBe(2);
  expect(getRows(deleted)).toEqual(["1 applied", "no jobs", "1 not yet", "no jobs"]);
});

test.concurrent("a new resume removes the skills that it shows", async () => {
  const missingSkills = missing("Docker", "TS");
  const user = await createUserWithJobs({ missingSkills }, { missingSkills }, { missingSkills });
  const getNames = async () => (await getDashboard(user)).skills.gaps.map(({ name }) => name);
  expect(await getNames()).toEqual(["Docker", "TypeScript"]);

  await prisma.resume.update({
    where: { userId: user.id },
    data: { text: `${resumeText}\nPut the REST API in a Docker container` },
  });
  expect(await getNames()).toEqual(["TypeScript"]);
});
