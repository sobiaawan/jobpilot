import { jest } from "@jest/globals";

// Answers in place of Google and Groq, so the tests are free, fast and always the same.
// The replies have the same shape as real ones.

// The tests never really wait. This clock only moves when a pretend AI lets us wait.
const clock = { waitedMs: 0, endWait: null };
export const getWaitedSeconds = () => clock.waitedMs / 1000;

function useOwnClock() {
  jest.spyOn(Date, "now").mockImplementation(() => clock.waitedMs);
  jest.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
    const controller = new AbortController();
    clock.endWait = () => {
      clock.waitedMs += ms;
      controller.abort(new DOMException("The operation timed out", "TimeoutError"));
    };
    return controller.signal;
  });
}

function createPretendAi(host, wrapText) {
  const replies = [];
  const sentRequests = [];

  const sendReply = (body, status = 200) => replies.push(() => Response.json(body, { status }));

  return {
    host,
    replies,
    sentRequests,
    sendsReply: sendReply,
    answers: (answer) => sendReply(wrapText(JSON.stringify(answer))),
    answersWithText: (text, status) => sendReply(wrapText(text, status)),
    sendsError: (status, code, message = "Something is wrong") =>
      sendReply({ error: { code, message } }, status),
    isOffline: () =>
      replies.push(() => {
        throw new TypeError("fetch failed");
      }),

    answersAfter(seconds, answer) {
      useOwnClock();
      replies.push(() => {
        clock.waitedMs += seconds * 1000;
        return Response.json(wrapText(JSON.stringify(answer)));
      });
    },

    // Never answers, until our own time limit ends the wait
    keepsUsWaiting() {
      useOwnClock();
      replies.push(
        ({ signal }) =>
          new Promise((resolve, reject) => {
            signal.addEventListener("abort", () => reject(signal.reason));
            clock.endWait();
          }),
      );
    },
  };
}

const gemini = createPretendAi(
  "generativelanguage.googleapis.com",
  (text, status = "completed") => ({
    status,
    object: "interaction",
    model: "gemini-helium",
    steps: [
      { type: "thought", signature: "abc" },
      { type: "model_output", content: [{ type: "text", text }] },
    ],
  }),
);

export const pretendGemini = {
  ...gemini,
  failsToAnswer: (code) =>
    gemini.sendsReply({ status: "failed", errors: [{ code, message: "Failed" }] }),
};

export const pretendGroq = createPretendAi("api.groq.com", (content) => ({
  object: "chat.completion",
  model: "openai/gpt-oss-120b",
  choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }],
}));

const ais = [pretendGemini, pretendGroq];

// JobPilot only uses its backup AI if there is a key
export function addGroqKey() {
  process.env.GROQ_API_KEY = "pretend-groq-key";
}

// Use this before each test, so that tests can't influence each other
export function resetAis() {
  process.env.GROQ_API_KEY = "";
  for (const { replies, sentRequests } of ais) {
    replies.length = 0;
    sentRequests.length = 0;
  }
  clock.waitedMs = 0;
  jest.restoreAllMocks();
}

globalThis.fetch = async (...details) => {
  const request = new Request(...details);
  const ai = ais.find(({ host }) => host === new URL(request.url).host);
  if (!ai) throw new Error(`Tests can't use the internet: ${request.url}`);

  ai.sentRequests.push({ ...(await request.clone().json()), headers: request.headers });
  const createReply = ai.replies.shift();
  if (!createReply) throw new Error("The test didn't prepare an answer for this request");
  return createReply(request);
};
