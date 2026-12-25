import { prisma } from "../db.js";
import { UserError } from "./userError.js";

export const MAX_MATCHES = 10;
const HOUR_MS = 60 * 60 * 1000;
const WINDOW_MS = 24 * HOUR_MS;

// "about 3 hours", "about 1 hour" or "less than an hour"
function describeWait(waitMs) {
  if (waitMs < HOUR_MS) return "less than an hour";
  const hours = Math.round(waitMs / HOUR_MS);
  return `about ${hours} ${hours === 1 ? "hour" : "hours"}`;
}

// Looks at the last 24 hours, in the database, so a server restart changes nothing
async function readUsage(database, userId) {
  const recent = await database.aiRequest.findMany({
    where: { userId, createdAt: { gt: new Date(Date.now() - WINDOW_MS) } },
    orderBy: { createdAt: "desc" },
    take: MAX_MATCHES,
    select: { createdAt: true },
  });

  const left = MAX_MATCHES - recent.length;
  if (left > 0) return { limit: MAX_MATCHES, left, message: null };

  // The next match is free when the oldest of these ten is 24 hours old
  const waitMs = recent.at(-1).createdAt.getTime() + WINDOW_MS - Date.now();
  const message = `You have used your ${MAX_MATCHES} AI matches for today. You can try again in ${describeWait(waitMs)}.`;
  return { limit: MAX_MATCHES, left, message };
}

export function getAiUsage(userId) {
  return readUsage(prisma, userId);
}

// Counts one match and returns its id. Throws an error if none are left.
export function reserveAiMatch(userId) {
  return prisma.$transaction(async (transaction) => {
    // Lock this user's row, so two requests at the same moment have to take turns
    await transaction.$queryRaw`SELECT 1 FROM "User" WHERE id = ${userId} FOR UPDATE`;

    const { left, message } = await readUsage(transaction, userId);
    if (left === 0) throw new UserError(429, message);

    const reservation = await transaction.aiRequest.create({ data: { userId } });
    return reservation.id;
  });
}

// Use this when the AI didn't answer, so the user doesn't pay for our problem
export async function giveBackAiMatch(reservationId) {
  await prisma.aiRequest.deleteMany({ where: { id: reservationId } });
}
