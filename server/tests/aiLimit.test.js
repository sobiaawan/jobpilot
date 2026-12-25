import { afterAll, describe, expect, test } from "@jest/globals";
import { prisma } from "../src/db.js";
import { getAiUsage, giveBackAiMatch, reserveAiMatch } from "../src/lib/aiLimit.js";
import { createTestUser, deleteTestUsers } from "./testUsers.js";

const HOUR_MS = 60 * 60 * 1000;

// Creates a user who already made some matches, some hours ago
async function createUserWithMatches(count, hoursAgo = 0) {
  const user = await createTestUser();
  await addMatches(user.id, count, hoursAgo);
  return user.id;
}

function addMatches(userId, count, hoursAgo = 0) {
  const createdAt = new Date(Date.now() - hoursAgo * HOUR_MS);
  const data = Array.from({ length: count }, () => ({ userId, createdAt }));
  return prisma.aiRequest.createMany({ data });
}

afterAll(deleteTestUsers);

// Every test has its own user, so they can all run at the same time
describe("daily AI limit", () => {
  test.concurrent("allows the 10th match and refuses the 11th", async () => {
    const userId = await createUserWithMatches(9);

    await expect(reserveAiMatch(userId)).resolves.toEqual(expect.any(String));
    await expect(reserveAiMatch(userId)).rejects.toMatchObject({
      status: 429,
      message: "You have used your 10 AI matches for today. You can try again in about 24 hours.",
    });
  });

  test.concurrent("shows how many matches are left", async () => {
    const userId = await createUserWithMatches(3);
    expect(await getAiUsage(userId)).toEqual({ limit: 10, left: 7, message: null });
  });

  test.concurrent("forgets matches that are more than 24 hours old", async () => {
    const userId = await createUserWithMatches(10, 25);
    expect(await getAiUsage(userId)).toMatchObject({ left: 10 });
  });

  test.concurrent.each([
    [21, "about 3 hours"],
    [22.9, "about 1 hour"],
    [23.5, "less than an hour"],
  ])("after %s hours it says to wait %s", async (hoursAgo, expectedWait) => {
    const userId = await createUserWithMatches(1, hoursAgo);
    await addMatches(userId, 9);

    const { left, message } = await getAiUsage(userId);
    expect(left).toBe(0);
    expect(message).toContain(`You can try again in ${expectedWait}.`);
  });

  test.concurrent("does not count the matches of other users", async () => {
    await createUserWithMatches(10);
    const otherUserId = await createUserWithMatches(0);

    await expect(reserveAiMatch(otherUserId)).resolves.toEqual(expect.any(String));
  });

  test.concurrent("lets only one of three requests at the same moment take the last match", async () => {
    const userId = await createUserWithMatches(9);

    const attempts = [1, 2, 3].map(() => reserveAiMatch(userId));
    const results = await Promise.allSettled(attempts);

    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect(await getAiUsage(userId)).toMatchObject({ left: 0 });
  });

  test.concurrent("gives a match back when the AI did not answer", async () => {
    const userId = await createUserWithMatches(0);
    const reservationId = await reserveAiMatch(userId);
    expect(await getAiUsage(userId)).toMatchObject({ left: 9 });

    await giveBackAiMatch(reservationId);
    expect(await getAiUsage(userId)).toMatchObject({ left: 10 });
  });
});
