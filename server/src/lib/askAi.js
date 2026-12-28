import { askGemini } from "./gemini.js";
import { askGroq, hasGroqKey } from "./groq.js";

// How long we wait, in ms. One match never waits longer than MATCH_MS for its AIs, even if we ask
// both of them, and ask a second time because of a bad answer.
const MATCH_MS = 45_000;
const GEMINI_MS = 20_000; // then the backup takes over
const GEMINI_ALONE_MS = 30_000; // without a backup, a late answer is better than none
const GROQ_MS = 15_000;

// Reasons to ask the next AI. If none can answer, the user sees the first of these problems,
// because it is probably over soonest. "refused" isn't here: we don't look for an AI that says yes.
const NO_ANSWER = ["busy", "tooSlow", "unreachable", "tooLong", "dailyLimit", "unavailable"];

const getAis = () =>
  hasGroqKey()
    ? [
        { ask: askGemini, maxMs: GEMINI_MS },
        { ask: askGroq, maxMs: GROQ_MS },
      ]
    : [{ ask: askGemini, maxMs: GEMINI_ALONE_MS }];

function chooseError(errors) {
  const rank = ({ problem }) => NO_ANSWER.indexOf(problem);
  return errors.toSorted((a, b) => rank(a) - rank(b))[0];
}

// Returns the function that sends the questions of one match. Gemini answers them. If it can't,
// Groq takes over, also for the rest of this match.
export function createAi() {
  const endsAt = Date.now() + MATCH_MS;
  const ais = getAis();
  const errors = [];

  return async function askAi(question) {
    const [{ ask, maxMs }] = ais;
    const timeLeft = Math.max(1, endsAt - Date.now());
    try {
      return await ask(question, Math.min(maxMs, timeLeft));
    } catch (error) {
      if (!NO_ANSWER.includes(error.problem)) throw error;

      errors.push(error);
      ais.shift();
      if (ais.length === 0) throw chooseError(errors);
      return askAi(question);
    }
  };
}
