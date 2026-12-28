import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { matchResume } from "../src/lib/matchResume.js";
import { getWaitedSeconds, pretendGemini, resetAis } from "./pretendAi.js";
import { goodAnswer, job, resumeText } from "./samples.js";

const messages = {
  dailyLimit: "JobPilot has used all its free AI requests for today. Please try again tomorrow.",
  busy: "The AI is busy right now. Please wait a minute and try again.",
  tooSlow: "The AI took too long to answer. Please try again.",
  unreachable: "JobPilot couldn't reach the AI. Please try again in a minute.",
  unavailable: "The AI matcher isn't available right now.",
  unusable: "The AI gave an answer we couldn't use. Please try again.",
  refused: "The AI couldn't process this text. Please check the job description.",
  notAJob: "We couldn't find any requirements in this text. Please paste the full job description.",
};

let logs;

beforeEach(() => {
  resetAis();
  logs = ["warn", "error"].map((name) => jest.spyOn(console, name).mockImplementation(() => {}));
});

async function getError() {
  try {
    await matchResume({ ...job, resumeText });
  } catch (error) {
    return error;
  }
  throw new Error("The match should have failed");
}

function answerBadlyTwice() {
  pretendGemini.answersWithText("Sorry, I can't do that.");
  pretendGemini.answers({ score: 100 });
}

describe("every problem has its own clear message", () => {
  test.each([
    ["dailyLimit", 503, "the free limit is used up", () => pretendGemini.sendsError(429, "quota_exceeded")],
    ["busy", 503, "too many requests", () => pretendGemini.sendsError(429, "rate_limit_exceeded")],
    ["busy", 503, "Google is overloaded", () => pretendGemini.sendsError(503, "service_unavailable")],
    ["busy", 503, "Google has a problem", () => pretendGemini.sendsError(500, "api_error")],
    ["tooSlow", 504, "no answer after 30 seconds", () => pretendGemini.keepsUsWaiting()],
    ["tooSlow", 504, "Google gives up", () => pretendGemini.sendsError(504, "deadline_exceeded")],
    ["unreachable", 503, "no internet", () => pretendGemini.isOffline()],
    ["unavailable", 503, "a wrong key", () => pretendGemini.sendsError(400)],
    ["unavailable", 503, "a blocked key", () => pretendGemini.sendsError(403, "permission_denied")],
    ["unavailable", 503, "a wrong model name", () => pretendGemini.sendsError(404, "not_found")],
    ["refused", 422, "a blocked text", () => pretendGemini.sendsError(400, "prohibited_content")],
    ["refused", 422, "an unsafe text", () => pretendGemini.failsToAnswer("safety")],
    ["unusable", 502, "two bad answers", answerBadlyTwice],
    ["notAJob", 422, "no job post", () => pretendGemini.answers({ ...goodAnswer, requirements: [] })],
  ])("%s (%i): %s", async (problem, status, situation, prepare) => {
    prepare();
    expect(await getError()).toMatchObject({ problem, status, message: messages[problem] });
  });
});

test("a try only counts if Google did the work", async () => {
  const counts = {
    unusable: answerBadlyTwice,
    refused: () => pretendGemini.failsToAnswer("safety"),
    notAJob: () => pretendGemini.answers({ ...goodAnswer, requirements: [] }),
  };
  for (const prepare of Object.values(counts)) {
    prepare();
    expect(await getError()).toMatchObject({ didAnswer: true });
  }

  pretendGemini.sendsError(429, "quota_exceeded");
  expect(await getError()).toMatchObject({ didAnswer: false });
});

test("without a backup AI, we wait 30 seconds for an answer, and 45 seconds in total", async () => {
  pretendGemini.keepsUsWaiting();
  await getError();
  expect(getWaitedSeconds()).toBe(30);

  pretendGemini.answersAfter(29, { score: 100 });
  pretendGemini.keepsUsWaiting();
  await getError();
  expect(getWaitedSeconds()).toBe(30 + 45);
});

test("JobPilot never asks again by itself when Google is busy", async () => {
  pretendGemini.sendsError(429, "rate_limit_exceeded");
  await getError();
  expect(pretendGemini.sentRequests).toHaveLength(1);
});

describe("secrets", () => {
  test("the key and the resume are never in the error or in the terminal", async () => {
    pretendGemini.sendsError(400);
    const error = await getError();
    const output = JSON.stringify([error, error.message, error.stack, logs.map(({ mock }) => mock.calls)]);

    expect(output).not.toContain("pretend-gemini-key");
    expect(output).not.toMatch(/dashboard|Northwind/);
  });

  test("the terminal tells the owner to check the key", async () => {
    pretendGemini.sendsError(400);
    await getError();
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("Check GEMINI_API_KEY"));
  });
});
