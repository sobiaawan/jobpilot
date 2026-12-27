import { Router } from "express";
import { prisma } from "../db.js";
import { createDashboard } from "../lib/dashboard.js";
import { requireAuth } from "../middleware/requireAuth.js";

// Only what we count. The long texts, such as the job post, stay in the database.
const jobFields = {
  id: true,
  jobTitle: true,
  company: true,
  matchScore: true,
  status: true,
  matchedSkills: true,
  missingSkills: true,
};

async function getDashboard(req, res) {
  const userId = req.user.id;
  const [resume, jobs] = await Promise.all([
    prisma.resume.findUnique({ where: { userId }, select: { text: true } }),
    prisma.application.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: jobFields,
    }),
  ]);

  const dashboard = createDashboard({
    userName: req.user.name,
    resumeText: resume?.text ?? null,
    jobs,
  });
  res.json({ dashboard });
}

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);
dashboardRouter.get("/", getDashboard);
