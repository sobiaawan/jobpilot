import request from "supertest";
import { app } from "../src/app.js";
import { jobDescription, resumeText } from "./samples.js";
import { createLoggedInUser } from "./testUsers.js";

export const job = { jobTitle: "Frontend Developer", company: "Northwind", jobDescription };

// A user with a resume, who already used some of the daily matches
export const createUserWithResume = ({ usedMatches = 0 } = {}) =>
  createLoggedInUser({
    resume: { create: { fileName: "sample.pdf", text: resumeText } },
    aiRequests: { create: Array(usedMatches).fill({}) },
  });

// Sends a request as this user, such as send(user, "get", "/api/applications")
export const send = (user, method, path, body) =>
  request(app)[method](path).set("Authorization", `Bearer ${user.token}`).send(body);

export const checkJob = (user, body = job) => send(user, "post", "/api/matches", body);

export async function getMatchesLeft(user) {
  const { body } = await send(user, "get", "/api/matches/usage");
  return body.usage.left;
}

export async function getSavedJobs(user) {
  const { body } = await send(user, "get", "/api/applications");
  return body.applications;
}
