import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { matchResume } from "../src/lib/matchResume.js";
import {
  addGroqKey,
  getWaitedSeconds,
  pretendGemini,
  pretendGroq,
  resetAis,
} from "./pretendAi.js";
import { changeSkills, goodAnswer, job, resumeText } from "./samples.js";

const ONE_MINUTE_LIMIT = "Rate limit reached for model in organization on tokens per minute (TPM)";
const ONE_DAY_LIMIT = "Rate limit reached for model in organization on requests per day (RPD)";

let logs;

beforeEach(() => {
  resetAis();
  addGroqKey();
  logs = ["warn", "error"].map((name) => jest.spyOn(console, name).mockImplementation(() => {}));
});

const match = () => matchResume({ ...job, resumeText });

const getError = () =>
  match().then(
    () => Promise.reject(new Error("The match should have failed")),
    (error) => error,
  );

const countRequests = () => ({
  gemini: pretendGemini.sentRequests.length,
  groq: pretendGroq.sentRequests.length,
});

describe("Groq answers if Gemini", () => {
  test.each([
    ["is at its limit for today", () => pretendGemini.sendsError(429, "quota_exceeded")],
    ["gets too many requests", () => pretendGemini.sendsError(429, "rate_limit_exceeded")],
    ["is busy", () => pretendGemini.sendsError(503, "service_unavailable")],
    ["is too slow", () => pretendGemini.keepsUsWaiting()],
    ["can't be reached", () => pretendGemini.isOffline()],
    ["doesn't accept our key", () => pretendGemini.sendsError(403, "permission_denied")],
    ["doesn't know our model", () => pretendGemini.sendsError(404, "not_found")],
  ])("%s", async (situation, prepare) => {
    prepare();
    pretendGroq.answers(goodAnswer);

    expect((await match()).matchScore).toBe(68);
    expect(countRequests()).toEqual({ gemini: 1, groq: 1 });
  });
});

describe("Groq isn't asked if Gemini", () => {
  test("answers", async () => {
    pretendGemini.answers(goodAnswer);
    await match();
    expect(countRequests()).toEqual({ gemini: 1, groq: 0 });
  });

  test("refuses the text", async () => {
    pretendGemini.sendsError(400, "prohibited_content");
    expect(await getError()).toMatchObject({ problem: "refused" });
    expect(countRequests()).toEqual({ gemini: 1, groq: 0 });
  });

  test("finds no job post in the text", async () => {
    pretendGemini.answers({ ...goodAnswer, requirements: [] });
    expect(await getError()).toMatchObject({ problem: "notAJob" });
    expect(countRequests()).toEqual({ gemini: 1, groq: 0 });
  });
});

describe("both AIs follow the same rules", () => {
  test("they get the same question, without personal details", async () => {
    pretendGemini.sendsError(503, "service_unavailable");
    pretendGroq.answers(goodAnswer);
    await match();

    const [{ system_instruction, input, response_format }] = pretendGemini.sentRequests;
    const [request] = pretendGroq.sentRequests;
    expect(request.messages).toEqual([
      { role: "system", content: system_instruction },
      { role: "user", content: input },
    ]);
    expect(input).toContain("Built a React dashboard used by 200 students");
    expect(input).not.toMatch(/sam|sample|@|555|github\.com/i);

    const { strict, schema } = request.response_format.json_schema;
    expect(strict).toBe(true);
    expect(schema.required).toEqual(response_format.schema.required);
  });

  test("the same facts give the same result", async () => {
    pretendGemini.answers(goodAnswer);
    const resultFromGemini = await match();

    pretendGemini.sendsError(503, "service_unavailable");
    pretendGroq.answers(goodAnswer);
    expect(await match()).toEqual(resultFromGemini);
  });

  test("a made-up example in a tip is cut out, whichever AI wrote it", async () => {
    const [docker, ...otherTips] = goodAnswer.tips;
    const advice = 'If you have used Docker, add it, such as "Deployed 12 services with Docker".';
    const answer = { ...goodAnswer, tips: [{ ...docker, advice }, ...otherTips] };
    pretendGemini.answers(answer);
    const resultFromGemini = await match();
    expect(resultFromGemini.tips[0].advice).toBe("If you have used Docker, add it.");

    pretendGemini.sendsError(503, "service_unavailable");
    pretendGroq.answers(answer);
    expect(await match()).toEqual(resultFromGemini);
    expect(countRequests()).toEqual({ gemini: 2, groq: 1 });
  });

  test("a resume line that Groq made up is no proof, and Groq is asked once more", async () => {
    const answer = changeSkills({ Docker: { resume_line: "Ran 40 Docker containers at Contoso" } });
    pretendGemini.sendsError(503, "service_unavailable");
    pretendGroq.answers(answer);
    pretendGroq.answers(answer);

    const { matchScore, missingSkills } = await match();
    expect(matchScore).toBe(68);
    expect(missingSkills.map(({ name }) => name)).toContain("Docker");
    expect(countRequests()).toEqual({ gemini: 1, groq: 2 });
    expect(pretendGroq.sentRequests[1].messages[1].content).toContain(
      'The resume has no line "Ran 40 Docker containers at Contoso"',
    );
  });

  test("Groq is asked once more if its answer has the wrong shape", async () => {
    pretendGemini.sendsError(503, "service_unavailable");
    pretendGroq.sendsError(400, "json_validate_failed");
    pretendGroq.answers(goodAnswer);

    expect((await match()).matchScore).toBe(68);
    expect(countRequests()).toEqual({ gemini: 1, groq: 2 });
  });

  test("Groq can also help with the second question", async () => {
    pretendGemini.answers({ score: 100 });
    pretendGemini.sendsError(503, "service_unavailable");
    pretendGroq.answers(goodAnswer);

    expect((await match()).matchScore).toBe(68);
    expect(countRequests()).toEqual({ gemini: 2, groq: 1 });
  });
});

describe("the longest wait", () => {
  test("is 20 seconds for Gemini and 15 seconds for Groq", async () => {
    pretendGemini.keepsUsWaiting();
    pretendGroq.keepsUsWaiting();

    expect(await getError()).toMatchObject({ problem: "tooSlow", status: 504 });
    expect(getWaitedSeconds()).toBe(20 + 15);
  });

  test.each([
    [
      "Gemini is asked twice, and then Groq",
      () => {
        pretendGemini.answersAfter(19, { score: 100 });
        pretendGemini.keepsUsWaiting();
        pretendGroq.keepsUsWaiting();
      },
    ],
    [
      "Groq is asked twice",
      () => {
        pretendGemini.keepsUsWaiting();
        pretendGroq.answersAfter(14, { score: 100 });
        pretendGroq.keepsUsWaiting();
      },
    ],
  ])("is 45 seconds in total if %s", async (situation, prepare) => {
    prepare();
    expect(await getError()).toMatchObject({ problem: "tooSlow" });
    expect(countRequests().gemini + countRequests().groq).toBe(3);
    expect(getWaitedSeconds()).toBe(45);
  });
});

describe("if no AI can answer, the user sees the problem that is over soonest", () => {
  const geminiIsBusy = () => pretendGemini.sendsError(503, "service_unavailable");
  const geminiIsAtItsLimit = () => pretendGemini.sendsError(429, "quota_exceeded");
  const geminiHasAWrongKey = () => pretendGemini.sendsError(403, "permission_denied");
  const reachesLimit = (message) => () => pretendGroq.sendsError(429, "rate_limit_exceeded", message);

  test.each([
    ["busy", 503, geminiIsBusy, reachesLimit(ONE_DAY_LIMIT)],
    ["busy", 503, geminiIsAtItsLimit, reachesLimit(ONE_MINUTE_LIMIT)],
    ["busy", 503, geminiIsAtItsLimit, () => pretendGroq.sendsError(503, "service_unavailable")],
    ["unreachable", 503, geminiIsAtItsLimit, () => pretendGroq.isOffline()],
    ["tooLong", 413, geminiIsAtItsLimit, () => pretendGroq.sendsError(413, "request_too_large")],
    ["dailyLimit", 503, geminiIsAtItsLimit, reachesLimit(ONE_DAY_LIMIT)],
    ["dailyLimit", 503, geminiIsAtItsLimit, () => pretendGroq.sendsError(401, "invalid_api_key")],
    ["unavailable", 503, geminiHasAWrongKey, () => pretendGroq.sendsError(401, "invalid_api_key")],
  ])("%s", async (problem, status, askGemini, askGroq) => {
    askGemini();
    askGroq();
    expect(await getError()).toMatchObject({ problem, status, didAnswer: false });
  });
});

test("the message about a long job post says what to do", async () => {
  pretendGemini.sendsError(429, "quota_exceeded");
  pretendGroq.sendsError(413, "request_too_large");
  expect((await getError()).message).toBe(
    "This job post is too long for our backup AI. Please paste only what the job asks for, or try again tomorrow.",
  );
});

test("the keys and the resume are never in the error or in the terminal", async () => {
  pretendGemini.sendsError(403, "permission_denied");
  pretendGroq.sendsError(401, "invalid_api_key", "Invalid API Key: pretend-groq-key");
  const error = await getError();
  const output = JSON.stringify([error, error.message, error.stack, logs.map(({ mock }) => mock.calls)]);

  expect(output).not.toMatch(/pretend-gemini-key|pretend-groq-key/);
  expect(output).not.toMatch(/dashboard|Northwind/);
  expect(output).toContain("Check GEMINI_API_KEY in server/.env");
  expect(output).toContain("Check GROQ_API_KEY in server/.env");
});

test("only Groq gets the Groq key", async () => {
  pretendGemini.sendsError(503, "service_unavailable");
  pretendGroq.answers(goodAnswer);
  await match();

  const [toGemini] = pretendGemini.sentRequests;
  const [toGroq] = pretendGroq.sentRequests;
  expect(toGroq.headers.get("authorization")).toBe("Bearer pretend-groq-key");
  expect(JSON.stringify([...toGemini.headers])).not.toContain("pretend-groq-key");
  expect(JSON.stringify([...toGroq.headers])).not.toContain("pretend-gemini-key");
});
