import { afterAll, beforeEach, expect, jest, test } from "@jest/globals";
import { checkJob, createUserWithResume, getMatchesLeft, getSavedJobs } from "./api.js";
import { addGroqKey, pretendGemini, pretendGroq, resetAis } from "./pretendAi.js";
import { goodAnswer } from "./samples.js";
import { deleteTestUsers } from "./testUsers.js";

beforeEach(() => {
  resetAis();
  jest.spyOn(console, "warn").mockImplementation(() => {});
});
afterAll(deleteTestUsers);

test("the 11th match is refused before the AI is asked", async () => {
  const user = await createUserWithResume({ usedMatches: 10 });

  const { status, body } = await checkJob(user);
  expect(status).toBe(429);
  expect(body.error).toMatch(/^You have used your 10 checks for today\. You can try again in /);
  expect(pretendGemini.sentRequests).toHaveLength(0);
});

test("a try doesn't count if Google didn't answer", async () => {
  const user = await createUserWithResume();
  pretendGemini.sendsError(429, "quota_exceeded");

  const { status, body } = await checkJob(user);
  expect(status).toBe(503);
  expect(body).toEqual({
    error: "JobPilot has used all its free AI requests for today. Please try again tomorrow.",
  });
  expect(await getMatchesLeft(user)).toBe(10);
});

test("a try counts if Google did the work, but nothing is saved", async () => {
  const user = await createUserWithResume();
  pretendGemini.answers({ ...goodAnswer, requirements: [] });

  const { status } = await checkJob(user);
  expect(status).toBe(422);

  expect(await getMatchesLeft(user)).toBe(9);
  expect(await getSavedJobs(user)).toEqual([]);
});

test("a match uses one check, even if both AIs were asked", async () => {
  addGroqKey();
  const user = await createUserWithResume();
  pretendGemini.sendsError(503, "service_unavailable");
  pretendGroq.answers(goodAnswer);

  expect((await checkJob(user)).status).toBe(201);
  expect(pretendGroq.sentRequests).toHaveLength(1);
  expect(await getMatchesLeft(user)).toBe(9);
  expect(await getSavedJobs(user)).toHaveLength(1);
});

test("the check comes back if both AIs can't answer", async () => {
  addGroqKey();
  const user = await createUserWithResume();
  pretendGemini.sendsError(429, "quota_exceeded");
  pretendGroq.sendsError(429, "rate_limit_exceeded", "Limit reached on requests per minute");

  const { status, body } = await checkJob(user);
  expect(status).toBe(503);
  expect(body).toEqual({
    error: "The AI is busy right now. Please wait a minute and try again.",
  });
  expect(await getMatchesLeft(user)).toBe(10);
});
