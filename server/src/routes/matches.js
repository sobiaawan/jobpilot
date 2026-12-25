import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { getAiUsage, giveBackAiMatch, reserveAiMatch } from "../lib/aiLimit.js";
import { getScoreLabel } from "../lib/calculateScore.js";
import { matchResume } from "../lib/matchResume.js";
import { parseBody } from "../lib/parseBody.js";
import { UserError } from "../lib/userError.js";
import { requireAuth } from "../middleware/requireAuth.js";

const shortText = (name) =>
  z
    .string(`${name} is required`)
    .trim()
    .min(1, `${name} is required`)
    .max(150, `${name} is too long. The limit is 150 characters.`);

const matchSchema = z.object({
  jobTitle: shortText("Job title"),
  company: shortText("Company"),
  jobDescription: z
    .string("Job description is required")
    .trim()
    .min(50, "Please paste at least 50 characters of the job description.")
    .max(15_000, "The job description is too long. The limit is 15,000 characters."),
});

// The parts of a saved match that we send to the browser
const matchFields = {
  id: true,
  jobTitle: true,
  company: true,
  matchScore: true,
  scoreReason: true,
  scoreBreakdown: true,
  matchedSkills: true,
  missingSkills: true,
  tips: true,
};

// Counts one match for the daily limit. If the AI didn't answer, the user gets it back.
async function useOneMatch(userId, createMatch) {
  const reservationId = await reserveAiMatch(userId);
  try {
    return await createMatch();
  } catch (error) {
    if (!error.didAnswer) await giveBackAiMatch(reservationId);
    throw error;
  }
}

async function createMatch(req, res) {
  const { id: userId, name: userName } = req.user;
  const job = parseBody(matchSchema, req.body);

  const resume = await prisma.resume.findUnique({ where: { userId }, select: { text: true } });
  if (!resume) throw new UserError(400, "Add your resume first. Then you can check a job.");

  const match = await useOneMatch(userId, async () => {
    const result = await matchResume({ resumeText: resume.text, userName, ...job });
    return prisma.application.create({ data: { userId, ...job, ...result }, select: matchFields });
  });
  res.status(201).json({ match: { ...match, scoreLabel: getScoreLabel(match.matchScore) } });
}

async function getUsage(req, res) {
  res.json({ usage: await getAiUsage(req.user.id) });
}

async function getSavedCount(req, res) {
  const savedCount = await prisma.application.count({ where: { userId: req.user.id } });
  res.json({ savedCount });
}

export const matchesRouter = Router();

matchesRouter.use(requireAuth);
matchesRouter.post("/", createMatch);
matchesRouter.get("/usage", getUsage);
matchesRouter.get("/count", getSavedCount);
