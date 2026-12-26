import { afterAll, beforeEach, expect, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/app.js";
import { checkJob, createUserWithResume, getMatchesLeft, getSavedJobs, job, send } from "./api.js";
import { pretendGemini, sentRequests } from "./pretendGemini.js";
import { goodAnswer, jobDescription } from "./samples.js";
import { createLoggedInUser, deleteTestUsers } from "./testUsers.js";

beforeEach(() => pretendGemini.reset());
afterAll(deleteTestUsers);

test("a match is saved and counted, and the user can open it", async () => {
  const user = await createUserWithResume();
  pretendGemini.answers(goodAnswer);

  // PostgreSQL can't store the "\0" character, so it must be removed
  const { status, body } = await checkJob(user, { ...job, company: " North\0wind " });
  expect(status).toBe(201);

  const { body: saved } = await send(user, "get", `/api/applications/${body.application.id}`);
  expect(saved.application).toMatchObject({
    jobTitle: "Frontend Developer",
    company: "Northwind",
    jobDescription,
    status: "SAVED",
    matchScore: 68,
    scoreLabel: "Good match",
    missingSkills: [{ name: "Docker" }, { name: "TypeScript" }],
  });
  expect(await getSavedJobs(user)).toHaveLength(1);
  expect(await getMatchesLeft(user)).toBe(9);
});

test("only logged-in users can use the matcher", async () => {
  const replies = await Promise.all([
    request(app).post("/api/matches").send(job),
    request(app).get("/api/matches/usage"),
  ]);
  expect(replies.map(({ status }) => status)).toEqual([401, 401]);
});

test("a user without a resume is told to add one first", async () => {
  const user = await createLoggedInUser();

  const { status, body } = await checkJob(user);
  expect(status).toBe(400);
  expect(body.error).toBe("Add your resume first. Then you can check a job.");
});

test("wrong input gets a clear message and never reaches the AI", async () => {
  const user = await createUserWithResume();
  const wrongInputs = [
    [{ jobTitle: "  " }, "Job title is required"],
    [{ company: undefined }, "Company is required"],
    [{ company: "x".repeat(151) }, "Company is too long. The limit is 150 characters."],
    [{ jobDescription: 5 }, "Job description is required"],
    [
      { jobDescription: `Too short${" ".repeat(60)}` },
      "Please paste at least 50 characters of the job description.",
    ],
    [
      { jobDescription: "x".repeat(15_001) },
      "The job description is too long. The limit is 15,000 characters.",
    ],
  ];

  for (const [change, message] of wrongInputs) {
    const { status, body } = await checkJob(user, { ...job, ...change });
    expect([status, body]).toEqual([400, { error: message }]);
  }
  expect(sentRequests).toHaveLength(0);
});
