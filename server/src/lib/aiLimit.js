import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { prisma } from "../db.js";
import { UserError } from "./userError.js";

const MAX_MATCHES = 10;
const HOUR_MS = 60 * 60 * 1000;
const WINDOW_MS = 24 * HOUR_MS;
const MAX_WAIT_MS = 3000;

// "about 3 hours", "about 1 hour" or "less than an hour"
function describeWait(waitMs) {
  if (waitMs < HOUR_MS) return "less than an hour";
  const hours = Math.round(waitMs / HOUR_MS);
  return `about ${hours} ${hours === 1 ? "hour" : "hours"}`;
}

// Looks at the last 24 hours, in the database, so a server restart changes nothing
async function readUsage(database, userId, exceptId) {
  const recent = await database.aiRequest.findMany({
    where: {
      userId,
      createdAt: { gt: new Date(Date.now() - WINDOW_MS) },
      id: { not: exceptId },
    },
    orderBy: { createdAt: "desc" },
    take: MAX_MATCHES,
    select: { createdAt: true },
  });

  const left = MAX_MATCHES - recent.length;
  if (left > 0) return { limit: MAX_MATCHES, left, message: null };

  // The next match is free when the oldest of these ten is 24 hours old
  const waitMs = recent.at(-1).createdAt.getTime() + WINDOW_MS - Date.now();
  const message = `You have used your ${MAX_MATCHES} checks for today. You can try again in ${describeWait(waitMs)}.`;
  return { limit: MAX_MATCHES, left, message };
}

export function getAiUsage(userId) {
  return readUsage(prisma, userId);
}

// Counts one match and returns its id. Throws an error if none are left.
// It may run twice with the same id, and still counts only one.
export function reserveAiMatch(userId, id = randomUUID()) {
  return prisma.$transaction(async (transaction) => {
    // Lock this user's row, so two requests at the same moment have to take turns
    await transaction.$queryRaw`SELECT 1 FROM "User" WHERE id = ${userId} FOR UPDATE`;

    const { left, message } = await readUsage(transaction, userId, id);
    if (left === 0) throw new UserError(429, message);

    await transaction.aiRequest.createMany({ data: [{ id, userId }], skipDuplicates: true });
    return id;
  });
}

// Waits longer after each try, for about two hours in total
async function keepGivingBack(id) {
  for (let delay = 1000; delay < 2 * HOUR_MS; delay *= 2) {
    try {
      return await prisma.aiRequest.deleteMany({ where: { id } });
    } catch {
      await wait(delay, undefined, { ref: false }); // doesn't stop the server from closing
    }
  }
  console.error(`Could not give back the match ${id}`);
}

// Use this when the user got no result because of a problem on our side.
// If the database is away, the user doesn't wait for it. We keep trying in the background.
export async function giveBackAiMatch(id) {
  await Promise.race([keepGivingBack(id), wait(MAX_WAIT_MS, undefined, { ref: false })]);
}
