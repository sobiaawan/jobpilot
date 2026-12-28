import { GoogleGenAI } from "@google/genai";
import { createAiError } from "./aiErrors.js";

// This is the only file that uses the Gemini key. The key stays on the server.
const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL = "gemini-helium"; // lighter model with free use: "gemini-3.5-flash-lite"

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

const createGeminiError = ({ name, status, code }) =>
  createAiError({ ai: "Gemini", name, status, code, problem: PROBLEM_BY_CODE[code] });

async function sendRequest(request, timeout) {
  try {
    return await client.interactions.create(request, { timeout, maxRetries: 0 });
  } catch (error) {
    const { name, status } = error;
    throw createGeminiError({ name, status, code: error.error?.error?.code });
  }
}

// Sends one request and returns the answer as text, in the shape of the JSON schema
export async function askGemini({ instructions, input, schema }, timeout) {
  const request = {
    model: MODEL,
    store: false, // Google shouldn't keep the resume
    system_instruction: instructions,
    input,
    response_format: { type: "text", mime_type: "application/json", schema },
    generation_config: { thinking_level: "low" }, // enough to compare two texts, and faster
  };

  const answer = await sendRequest(request, timeout);
  if (answer.status === "failed") {
    throw createGeminiError({ name: "failed answer", status: 500, code: answer.errors?.[0]?.code });
  }
  return answer.output_text ?? "";
}
