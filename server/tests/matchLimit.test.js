import { afterAll, beforeEach, expect, jest, test } from "@jest/globals";
import { prisma } from "../src/db.js";
import { checkJob, createLoggedInUser, getMatchesLeft } from "./api.js";
import { pretendGemini, sentRequests } from "./pretendGemini.js";
import { goodAnswer } from "./samples.js";
import { deleteTestUsers } from "./testUsers.js";

beforeEach(() => {
  pretendGemini.reset();
  jest.spyOn(console, "warn").mockImplementation(() => {});
});
afterAll(deleteTestUsers);

test("the 11th match is refused before the AI is asked", async () => {
  const user = await createLoggedInUser({ usedMatches: 10 });

  const { status, body } = await checkJob(user);
  expect(status).toBe(429);
  expect(body.error).toMatch(/^You have used your 10 AI matches for today\. You can try again in /);
  expect(sentRequests).toHaveLength(0);
});

test("a try doesn't count if Google didn't answer", async () => {
  const user = await createLoggedInUser();
  pretendGemini.sendsError(429, "quota_exceeded");

  const { status, body } = await checkJob(user);
  expect(status).toBe(503);
  expect(body).toEqual({
    error: "JobPilot has used all its free AI requests for today. Please try again tomorrow.",
  });
  expect(await getMatchesLeft(user)).toBe(10);
});

test("a try counts if Google did the work, but nothing is saved", async () => {
  const user = await createLoggedInUser();
  pretendGemini.answers({ ...goodAnswer, requirements: [] });

  const { status } = await checkJob(user);
  expect(status).toBe(422);

  const [matchesLeft, savedCount] = await Promise.all([
    getMatchesLeft(user),
    prisma.application.count({ where: { userId: user.id } }),
  ]);
  expect(matchesLeft).toBe(9);
  expect(savedCount).toBe(0);
});
