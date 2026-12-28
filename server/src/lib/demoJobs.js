import { randomUUID } from "node:crypto";
import { prisma } from "../db.js";
import { boardJobs } from "../demo/boardJobs.js";
import { jobsToCheck } from "../demo/jobsToCheck.js";
import { resume } from "../demo/resume.js";
import { matchResume } from "./matchResume.js";
import { retryDatabase } from "./retryDatabase.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * DAY_MS);

// A demo never asks an AI. Only the answer is prepared: it goes through the same proof checks
// and score rules as the answer of an AI.
async function checkMadeUpJob({ jobTitle, company, jobDescription, answer }) {
  const result = await matchResume(
    { resumeText: resume.text, userName: resume.name, jobTitle, jobDescription },
    () => JSON.stringify(answer),
  );
  return { jobTitle, company, jobDescription, ...result };
}

async function createBoardJob({ job, status, checkedDaysAgo, appliedDaysAgo = null, notes }) {
  const hasApplied = appliedDaysAgo !== null;
  return {
    ...(await checkMadeUpJob(job)),
    status,
    notes,
    createdAt: daysAgo(checkedDaysAgo),
    appliedAt: hasApplied ? daysAgo(appliedDaysAgo) : null,
    isAppliedAtAutomatic: hasApplied,
  };
}

// The jobs that every new demo starts with
export const createBoardJobs = () => Promise.all(boardJobs.map(createBoardJob));

// The made-up jobs that aren't on the visitor's board yet
export async function findJobsToCheck(userId) {
  const jobs = await prisma.application.findMany({ where: { userId }, select: { company: true } });
  const isOnBoard = ({ company }) => jobs.some((job) => job.company === company);

  return Object.entries(jobsToCheck)
    .map(([id, { jobTitle, company, jobDescription }]) => ({
      id,
      jobTitle,
      company,
      jobDescription,
    }))
    .filter((job) => !isOnBoard(job));
}

// Puts one of these jobs on the board, with its result. Returns the id of the saved job.
export async function checkDemoJob(userId, jobId) {
  const id = randomUUID();
  const application = { id, userId, ...(await checkMadeUpJob(jobsToCheck[jobId])) };

  const saveOnce = async () => {
    const savedBefore = await prisma.application.findFirst({
      where: { userId, company: application.company },
      select: { id: true },
    });
    if (savedBefore) return savedBefore.id;

    await prisma.application.createMany({ data: [application], skipDuplicates: true });
    return id;
  };
  return retryDatabase(saveOnce, "We couldn't save the result. Please try again in a minute.");
}
