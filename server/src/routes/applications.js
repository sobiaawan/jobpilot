import { ApplicationStatus } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { getAppliedDateChange } from "../lib/appliedDate.js";
import { getScoreLabel } from "../lib/calculateScore.js";
import { parseBody } from "../lib/parseBody.js";
import { UserError } from "../lib/userError.js";
import { requireAuth } from "../middleware/requireAuth.js";

// A day without a time, such as "2026-12-15"
const day = z.iso
  .date("Enter a valid date")
  .refine((text) => text >= "2000-01-01", "Enter a valid date")
  .transform((text) => new Date(text));

const changeSchema = z
  .object({
    status: z.enum(ApplicationStatus, "Choose one of the five statuses"),
    appliedAt: day.nullable(),
    notes: z
      .string("Notes must be text")
      .trim()
      .max(5000, "Your notes are too long. The limit is 5,000 characters.")
      .transform((text) => text || null),
    today: day, // in the user's own time zone
  })
  .partial()
  .transform(({ today = new Date(), ...change }) => ({ today, change }))
  .refine(({ today, change }) => !(change.appliedAt > today), "This day is in the future");

// What the board shows
const boardFields = {
  id: true,
  jobTitle: true,
  company: true,
  matchScore: true,
  status: true,
  appliedAt: true,
  createdAt: true,
};

// What the page of one job shows
const jobFields = {
  ...boardFields,
  notes: true,
  jobDescription: true,
  scoreReason: true,
  scoreBreakdown: true,
  matchedSkills: true,
  missingSkills: true,
  tips: true,
};

const formatDay = (date) => date && date.toISOString().slice(0, 10);
const toReply = (application) => ({ ...application, appliedAt: formatDay(application.appliedAt) });

// Every query below uses this, so nobody can reach a job of another user
const ownJob = (req) => ({ id: req.params.id, userId: req.user.id });

function checkFound(isFound) {
  if (!isFound) throw new UserError(404, "This job isn't here. It may have been deleted.");
}

async function listApplications(req, res) {
  const applications = await prisma.application.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    select: boardFields,
  });
  res.json({ applications: applications.map(toReply) });
}

async function getApplication(req, res) {
  const application = await prisma.application.findFirst({
    where: ownJob(req),
    select: jobFields,
  });
  checkFound(application);
  const scoreLabel = getScoreLabel(application.matchScore);
  res.json({ application: { ...toReply(application), scoreLabel } });
}

async function changeApplication(req, res) {
  const { today, change } = parseBody(changeSchema, req.body);
  const current = await prisma.application.findFirst({
    where: ownJob(req),
    select: { status: true, appliedAt: true, isAppliedAtAutomatic: true },
  });
  checkFound(current);

  const [application] = await prisma.application.updateManyAndReturn({
    where: ownJob(req),
    data: { ...change, ...getAppliedDateChange(current, change, today) },
    select: { ...boardFields, notes: true },
  });
  checkFound(application);
  res.json({ application: toReply(application) });
}

async function deleteApplication(req, res) {
  const { count } = await prisma.application.deleteMany({ where: ownJob(req) });
  checkFound(count === 1);
  res.status(204).end();
}

export const applicationsRouter = Router();

applicationsRouter.use(requireAuth);
applicationsRouter.get("/", listApplications);
applicationsRouter.get("/:id", getApplication);
applicationsRouter.patch("/:id", changeApplication);
applicationsRouter.delete("/:id", deleteApplication);
