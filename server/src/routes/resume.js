import { Router } from "express";
import { prisma } from "../db.js";
import { extractPdfText } from "../lib/extractPdfText.js";
import { refuseDemo } from "../middleware/demoRules.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { uploadPdf } from "../middleware/uploadPdf.js";

const MAX_FILE_NAME_LENGTH = 255;

// The parts of a resume we send to the browser
const resumeFields = { fileName: true, text: true, updatedAt: true };

async function getResume(req, res) {
  const resume = await prisma.resume.findUnique({
    where: { userId: req.user.id },
    select: resumeFields,
  });
  res.json({ resume });
}

async function saveResume(req, res) {
  // If this fails, we never reach the database, so the old resume stays safe
  const text = await extractPdfText(req.file.buffer);
  const fileName = req.file.originalname
    .replaceAll("\0", "")
    .slice(0, MAX_FILE_NAME_LENGTH);

  // Upsert: update the user's resume if it exists, otherwise create it
  const resume = await prisma.resume.upsert({
    where: { userId: req.user.id },
    update: { fileName, text },
    create: { userId: req.user.id, fileName, text },
    select: resumeFields,
  });
  res.json({ resume });
}

const onlyRealAccounts = refuseDemo(
  "The demo keeps its made-up resume. Create your account to use your own.",
);

export const resumeRouter = Router();

resumeRouter.use(requireAuth);
resumeRouter.get("/", getResume);
resumeRouter.put("/", onlyRealAccounts, uploadPdf, saveResume);
