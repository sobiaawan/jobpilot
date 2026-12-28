import { Router } from "express";
import { z } from "zod";
import { jobsToCheck } from "../demo/jobsToCheck.js";
import { createAuthResponse } from "../lib/authResponse.js";
import { createDemo, deleteDemo } from "../lib/demo.js";
import { checkDemoJob, findJobsToCheck } from "../lib/demoJobs.js";
import { parseBody } from "../lib/parseBody.js";
import { requireDemo } from "../middleware/demoRules.js";
import { limitNewDemos } from "../middleware/limitNewDemos.js";
import { requireAuth } from "../middleware/requireAuth.js";

const matchSchema = z.object({
  jobId: z.enum(Object.keys(jobsToCheck), "Choose one of the made-up jobs"),
});

async function startDemo(req, res) {
  res.status(201).json(createAuthResponse(await createDemo()));
}

async function endDemo(req, res) {
  await deleteDemo(req.user.id);
  res.status(204).end();
}

async function listJobsToCheck(req, res) {
  res.json({ demoJobs: await findJobsToCheck(req.user.id) });
}

async function createMatch(req, res) {
  const { jobId } = parseBody(matchSchema, req.body);
  const id = await checkDemoJob(req.user.id, jobId);
  res.status(201).json({ application: { id } }); // the browser opens GET /api/applications/:id
}

export const demoRouter = Router();

demoRouter.post("/", limitNewDemos, startDemo);
demoRouter.use(requireAuth, requireDemo);
demoRouter.delete("/", endDemo);
demoRouter.get("/jobs", listJobsToCheck);
demoRouter.post("/matches", createMatch);
