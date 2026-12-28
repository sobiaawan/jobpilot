import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { afterAll, beforeEach, expect, jest, test } from "@jest/globals";
import { retryTimes } from "../src/lib/retryDatabase.js";
import { checkJob, createUserWithResume, getMatchesLeft, getSavedJobs, job } from "./api.js";
import { COUNT_CHECK, pretendDrops, SAVE_RESULT } from "./pretendDrops.js";
import { pretendGemini, resetAis } from "./pretendAi.js";
import { goodAnswer } from "./samples.js";
import { deleteTestUsers } from "./testUsers.js";

retryTimes.delays = [10, 10];

const CONNECTION_LOST = {
  error:
    "JobPilot lost the connection to its database. This try doesn't use up a check. Please try again in a minute.",
};

beforeEach(() => {
  resetAis();
  pretendDrops.reset();
  jest.spyOn(console, "warn").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(deleteTestUsers);

async function expectOneResult(user) {
  expect(await getSavedJobs(user)).toHaveLength(1);
  expect(await getMatchesLeft(user)).toBe(9);
}

test.each([
  ["before the result is saved", () => pretendDrops.before(SAVE_RESULT)],
  ["right after the result was saved", () => pretendDrops.after(SAVE_RESULT)],
  ["before the check is counted", () => pretendDrops.before(COUNT_CHECK)],
  ["right after the check was counted", () => pretendDrops.after(/^COMMIT/)],
])("a drop %s: tries again, and saves and counts once", async (moment, drop) => {
  const user = await createUserWithResume();
  pretendGemini.answers(goodAnswer);
  drop();

  const { status, body } = await checkJob(user);
  expect(pretendDrops.areUsed()).toBe(true);
  expect(status).toBe(201);
  expect((await getSavedJobs(user))[0].id).toBe(body.application.id);
  await expectOneResult(user);
  expect(pretendGemini.sentRequests).toHaveLength(1);
});

test("the last check of the day still works if the connection drops after it was counted", async () => {
  const user = await createUserWithResume({ usedMatches: 9 });
  pretendGemini.answers(goodAnswer);
  pretendDrops.after(/^COMMIT/);

  expect((await checkJob(user)).status).toBe(201);
  expect(await getMatchesLeft(user)).toBe(0);
});

test("if the database stays away: a clear message, nothing saved, and the check comes back", async () => {
  const user = await createUserWithResume();
  pretendGemini.answers(goodAnswer);
  pretendDrops.staysDownFrom(SAVE_RESULT);

  const { status, body } = await checkJob(user);
  expect([status, body]).toEqual([503, CONNECTION_LOST]);

  pretendDrops.comesBack();
  // The check comes back in the background, a moment later
  for (let i = 0; i < 20 && (await getMatchesLeft(user)) < 10; i += 1) await wait(300);
  expect(await getMatchesLeft(user)).toBe(10);
  expect(await getSavedJobs(user)).toEqual([]);
});

test("if the database is away before the AI is asked, no AI request is wasted", async () => {
  const user = await createUserWithResume();
  pretendDrops.staysDownFrom(COUNT_CHECK);

  const { status, body } = await checkJob(user);
  expect([status, body]).toEqual([503, CONNECTION_LOST]);
  expect(pretendGemini.sentRequests).toHaveLength(0);

  pretendDrops.comesBack();
  expect(await getMatchesLeft(user)).toBe(10);
});

test("trying the same check again opens the saved result", async () => {
  const user = await createUserWithResume();
  pretendGemini.answers(goodAnswer);
  const sameCheck = { ...job, checkId: randomUUID() };

  const first = await checkJob(user, sameCheck);
  const second = await checkJob(user, sameCheck);
  expect([second.status, second.body]).toEqual([201, first.body]);
  await expectOneResult(user);
  expect(pretendGemini.sentRequests).toHaveLength(1);
});

test("the same check twice at the same moment asks the AI once", async () => {
  const user = await createUserWithResume();
  pretendGemini.answers(goodAnswer);
  const sameCheck = { ...job, checkId: randomUUID() };

  const replies = await Promise.all([checkJob(user, sameCheck), checkJob(user, sameCheck)]);
  expect(replies.map(({ status }) => status)).toEqual([201, 201]);
  await expectOneResult(user);
  expect(pretendGemini.sentRequests).toHaveLength(1);
});

test("the same check can't open the result of another user", async () => {
  const [user, stranger] = [await createUserWithResume(), await createUserWithResume()];
  pretendGemini.answers(goodAnswer);
  pretendGemini.answers(goodAnswer);
  const sameCheck = { ...job, checkId: randomUUID() };

  await checkJob(user, sameCheck);
  await checkJob(stranger, sameCheck);
  expect(await getSavedJobs(stranger)).toEqual([]);
  await expectOneResult(user);
});
