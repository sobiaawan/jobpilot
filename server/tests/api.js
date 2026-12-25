import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";
import { createToken } from "../src/lib/token.js";
import { jobDescription, resumeText } from "./samples.js";
import { createTestUser } from "./testUsers.js";

export const job = { jobTitle: "Frontend Developer", company: "Northwind", jobDescription };

// A logged-in user with a resume, who already used some of the daily matches
export async function createLoggedInUser({ usedMatches = 0 } = {}) {
  const { id } = await createTestUser();
  await Promise.all([
    prisma.resume.create({ data: { userId: id, fileName: "sample.pdf", text: resumeText } }),
    prisma.aiRequest.createMany({ data: Array(usedMatches).fill({ userId: id }) }),
  ]);
  return { id, token: createToken(id) };
}

export const checkJob = ({ token }, body = job) =>
  request(app).post("/api/matches").set("Authorization", `Bearer ${token}`).send(body);

export async function getMatchesLeft({ token }) {
  const reply = await request(app).get("/api/matches/usage").set("Authorization", `Bearer ${token}`);
  return reply.body.left;
}
