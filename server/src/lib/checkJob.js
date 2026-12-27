import { randomUUID } from "node:crypto";
import { prisma } from "../db.js";
import { giveBackAiMatch, reserveAiMatch } from "./aiLimit.js";
import { matchResume } from "./matchResume.js";
import { retryDatabase } from "./retryDatabase.js";
import { UserError } from "./userError.js";

// Counts one match for the daily limit. If the AI didn't answer, or we couldn't save the result,
// the user gets it back.
async function useOneMatch(userId, createMatch) {
  const reservationId = randomUUID();
  try {
    await retryDatabase(() => reserveAiMatch(userId, reservationId));
    return await createMatch();
  } catch (error) {
    if (!error.didAnswer) await giveBackAiMatch(reservationId);
    throw error;
  }
}

// If this id is already there, an earlier try did save it, and nothing happens
function saveResult(application) {
  return retryDatabase(() =>
    prisma.application.createMany({ data: [application], skipDuplicates: true }),
  );
}

async function runCheck({ id, user, job }) {
  const savedBefore = await retryDatabase(() =>
    prisma.application.findFirst({ where: { id, userId: user.id }, select: { id: true } }),
  );
  if (savedBefore) return;

  const resume = await retryDatabase(() =>
    prisma.resume.findUnique({ where: { userId: user.id }, select: { text: true } }),
  );
  if (!resume) throw new UserError(400, "Add your resume first. Then you can check a job.");

  await useOneMatch(user.id, async () => {
    const result = await matchResume({ resumeText: resume.text, userName: user.name, ...job });
    await saveResult({ id, userId: user.id, ...job, ...result });
  });
}

const runningChecks = new Map();

// Compares a job with the user's resume and saves the result as an application with this id.
// The same id always means the same check. If the browser lost the connection and asks again, it
// gets the saved result or waits for the running check. Nothing is saved or counted twice.
export function checkJob(check) {
  const key = `${check.user.id} ${check.id}`;
  if (!runningChecks.has(key)) {
    const running = runCheck(check).finally(() => runningChecks.delete(key));
    runningChecks.set(key, running);
  }
  return runningChecks.get(key);
}
