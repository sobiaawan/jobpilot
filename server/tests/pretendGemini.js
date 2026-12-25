import { jest } from "@jest/globals";

// Answers in place of Google, so the tests are free, fast and always the same.
// The replies have the same shape as real ones.
const replies = [];
export const sentRequests = [];

function reply(status, body) {
  const headers = { "content-type": "application/json" };
  replies.push(() => new Response(JSON.stringify(body), { status, headers }));
}

function replyWithText(text, status = "completed") {
  const steps = [
    { type: "thought", signature: "abc" },
    { type: "model_output", content: [{ type: "text", text }] },
  ];
  reply(200, { status, object: "interaction", model: "gemini-helium", steps });
}

export const pretendGemini = {
  answers: (answer) => replyWithText(JSON.stringify(answer)),
  answersWithText: replyWithText,
  failsToAnswer: (code) => reply(200, { status: "failed", errors: [{ code, message: "Failed" }] }),
  sendsError: (status, code) => reply(status, { error: { code, message: "Something is wrong" } }),
  isOffline: () =>
    replies.push(() => {
      throw new TypeError("fetch failed");
    }),

  // Never answers. The 30 seconds of waiting take 30 milliseconds in the tests.
  keepsUsWaiting() {
    const realTimeout = AbortSignal.timeout.bind(AbortSignal);
    jest.spyOn(AbortSignal, "timeout").mockImplementation((ms) => realTimeout(ms / 1000));
    replies.push(
      ({ signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason));
        }),
    );
  },

  // Use this before each test, so that tests can't influence each other
  reset() {
    replies.length = 0;
    sentRequests.length = 0;
    jest.restoreAllMocks();
  },
};

globalThis.fetch = async (request) => {
  sentRequests.push(await request.clone().json());
  const createReply = replies.shift();
  if (!createReply) throw new Error("The test didn't prepare an answer for this request");
  return createReply(request);
};
