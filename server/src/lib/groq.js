import Groq from "groq-sdk";
import { createAiError } from "./aiErrors.js";

// The backup AI. This is the only file that uses the Groq key. The key stays on the server.
// Without a key, JobPilot works with Gemini only.
export const hasGroqKey = () => Boolean(process.env.GROQ_API_KEY);

const MODEL = "openai/gpt-oss-120b"; // an open model by OpenAI that runs at Groq

// Enough for a long answer. Groq's free plan allows 8,000 tokens (pieces of words) per minute, and
// a normal match needs about 2,500 for the question and the answer.
const MAX_ANSWER_TOKENS = 4000;

// Groq only guarantees the shape of an answer. checkAnswer.js checks the lengths.
const LENGTH_RULES = ["minLength", "maxLength"];
const removeLengthRules = (schema) =>
  JSON.parse(JSON.stringify(schema, (key, rule) => (LENGTH_RULES.includes(key) ? undefined : rule)));

// Groq has one code for all its limits. Only the message says which one it is.
function findProblem({ status, message }) {
  if (status === 413) return "tooLong";
  if (status === 429 && /\bper day\b/i.test(message)) return "dailyLimit";
  return undefined;
}

async function sendRequest(request, timeout) {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0 });
  const signal = AbortSignal.timeout(timeout); // also stops an answer that arrives too slowly
  try {
    return await client.chat.completions.create(request, { signal });
  } catch (error) {
    const { status, message } = error;
    const code = error.error?.error?.code;
    if (code === "json_validate_failed") return null; // an answer, but in the wrong shape

    const name = signal.aborted ? "timeout" : error.constructor.name;
    const problem = findProblem({ status, message });
    throw createAiError({ ai: "Groq", name, status, code, problem });
  }
}

// Sends one request and returns the answer as text, in the shape of the JSON schema
export async function askGroq({ instructions, input, schema }, timeout) {
  const answer = await sendRequest(
    {
      model: MODEL,
      messages: [
        { role: "system", content: instructions },
        { role: "user", content: input },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "match", strict: true, schema: removeLengthRules(schema) },
      },
      reasoning_effort: "low", // enough to compare two texts, and faster
      include_reasoning: false,
      max_completion_tokens: MAX_ANSWER_TOKENS,
    },
    timeout,
  );
  return answer?.choices[0]?.message.content ?? "";
}
