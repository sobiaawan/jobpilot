import { randomUUID } from "node:crypto";
import { prisma } from "../db.js";
import { resume } from "../demo/resume.js";
import { createBoardJobs } from "./demoJobs.js";
import { retryDatabase } from "./retryDatabase.js";
import { UserError } from "./userError.js";

// Each visitor gets a small account with a copy of the made-up data. So the rules that protect
// real accounts also protect the demos. Only demos have an end time, and we only delete those.
const DEMO_MS = 2 * 60 * 60 * 1000;
export const demoLimits = { atOnce: 200 }; // the tests use a smaller number

const TRY_LATER = "Please try again in a minute, or create a free account.";

async function openDemo(applications) {
  await prisma.user.deleteMany({ where: { demoEndsAt: { lte: new Date() } } });
  const running = await prisma.user.count({ where: { demoEndsAt: { not: null } } });
  if (running >= demoLimits.atOnce) {
    throw new UserError(503, `Too many demos are open right now. ${TRY_LATER}`);
  }

  return prisma.user.create({
    data: {
      name: resume.name,
      email: `demo-${randomUUID()}@demo.invalid`, // nobody can own an address that ends like this
      passwordHash: "", // no password fits, so nobody can log in to a demo
      demoEndsAt: new Date(Date.now() + DEMO_MS),
      resume: { create: { fileName: resume.fileName, text: resume.text } },
      applications: { createMany: { data: applications } },
    },
  });
}

// Deletes all ended demos and creates a new one. If the connection drops right after that, we
// create a second one, and the first one is deleted when its time is over.
// Visitors never wait for each other here. So after many clicks at the same moment, there can be
// a few demos more than the limit, which does no harm.
export async function createDemo() {
  const applications = await createBoardJobs();
  return retryDatabase(() => openDemo(applications), `The demo couldn't open. ${TRY_LATER}`);
}

export function deleteDemo(userId) {
  return prisma.user.deleteMany({ where: { id: userId, demoEndsAt: { not: null } } });
}
