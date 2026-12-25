import { UserError } from "./userError.js";

// Every way a match can fail. "didAnswer" means that Google did the work, so the try counts
// for the daily limit.
const PROBLEMS = {
  dailyLimit: {
    status: 503,
    message: "JobPilot has used all its free AI requests for today. Please try again tomorrow.",
  },
  busy: { status: 503, message: "The AI is busy right now. Please wait a minute and try again." },
  tooSlow: { status: 504, message: "The AI took too long to answer. Please try again." },
  unreachable: {
    status: 503,
    message: "JobPilot couldn't reach the AI. Please try again in a minute.",
  },
  unavailable: { status: 503, message: "The AI matcher isn't available right now." },
  unusable: {
    status: 502,
    message: "The AI gave an answer we couldn't use. Please try again.",
    didAnswer: true,
  },
  refused: {
    status: 422,
    message: "The AI couldn't process this text. Please check the job description.",
    didAnswer: true,
  },
  notAJob: {
    status: 422,
    message:
      "We couldn't find any requirements in this text. Please paste the full job description.",
    didAnswer: true,
  },
};

export class AiError extends UserError {
  constructor(problem) {
    const { status, message, didAnswer = false } = PROBLEMS[problem];
    super(status, message);
    this.problem = problem;
    this.didAnswer = didAnswer;
  }
}

// Google's own names for what went wrong
const PROBLEM_BY_CODE = {
  quota_exceeded: "dailyLimit",
  rate_limit_exceeded: "busy",
  too_many_requests: "busy",
  service_unavailable: "busy",
  api_error: "busy",
  deadline_exceeded: "tooSlow",
  safety: "refused",
  recitation: "refused",
  language: "refused",
  prohibited_content: "refused",
  spii: "refused",
  blocklist: "refused",
  content_blocked: "refused",
};

function findProblem({ name, status, code }) {
  if (PROBLEM_BY_CODE[code]) return PROBLEM_BY_CODE[code];
  if (/timeout/i.test(name) || status === 504) return "tooSlow";
  if (status === 429 || status >= 500) return "busy";
  if (status >= 400) return "unavailable"; // our key or our request is wrong
  return "unreachable";
}

// Turns an error from Google into one that we can show to the user
export function createAiError({ name, status, code }) {
  const problem = findProblem({ name, status, code });

  // Only log these short facts. The full error can contain the resume.
  console.warn(`AI request failed: ${problem} (${name}, status ${status}, code ${code})`);
  if (problem === "unavailable") {
    console.error("Check GEMINI_API_KEY in server/.env and the model name in src/lib/gemini.js");
  }
  return new AiError(problem);
}
