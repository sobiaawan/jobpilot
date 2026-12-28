import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { getAiUsage } from "../lib/aiLimit.js";
import { checkJob } from "../lib/checkJob.js";
import { parseBody } from "../lib/parseBody.js";
import { refuseDemo } from "../middleware/demoRules.js";
import { requireAuth } from "../middleware/requireAuth.js";

const shortText = (name) =>
  z
    .string(`${name} is required`)
    .trim()
    .min(1, `${name} is required`)
    .max(150, `${name} is too long. The limit is 150 characters.`);

const matchSchema = z.object({
  // The browser sends the same id if the user tries the same job again
  checkId: z.uuid("Please reload the page and try again.").default(() => randomUUID()),
  jobTitle: shortText("Job title"),
  company: shortText("Company"),
  jobDescription: z
    .string("Job description is required")
    .trim()
    .min(50, "Please paste at least 50 characters of the job description.")
    .max(15_000, "The job description is too long. The limit is 15,000 characters."),
});

async function createMatch(req, res) {
  const { checkId: id, ...job } = parseBody(matchSchema, req.body);
  await checkJob({ id, user: req.user, job });
  res.status(201).json({ application: { id } }); // the browser opens GET /api/applications/:id
}

const onlyRealAccounts = refuseDemo(
  "The demo only checks its own made-up jobs. Create your account to check any job.",
);

async function getUsage(req, res) {
  res.json({ usage: await getAiUsage(req.user.id) });
}

export const matchesRouter = Router();

matchesRouter.use(requireAuth);
matchesRouter.post("/", onlyRealAccounts, createMatch);
matchesRouter.get("/usage", getUsage);
