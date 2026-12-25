import { GoogleGenAI } from "@google/genai";
import { createAiError } from "./aiErrors.js";

// This is the only file that uses the Gemini key. The key stays on the server.
const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL = "gemini-helium"; // lighter model with free use: "gemini-3.5-flash-lite"
const TIMEOUT_MS = 30_000;

async function sendRequest(request) {
  try {
    return await client.interactions.create(request, { timeout: TIMEOUT_MS, maxRetries: 0 });
  } catch (error) {
    const { name, status } = error;
    throw createAiError({ name, status, code: error.error?.error?.code });
  }
}

// Sends one request and returns the answer as text, in the shape of the JSON schema
export async function askGemini({ instructions, input, schema }) {
  const answer = await sendRequest({
    model: MODEL,
    store: false, // Google shouldn't keep the resume
    system_instruction: instructions,
    input,
    response_format: { type: "text", mime_type: "application/json", schema },
    generation_config: { thinking_level: "low" }, // enough to compare two texts, and faster
  });

  if (answer.status === "failed") {
    throw createAiError({ name: "failed answer", status: 500, code: answer.errors?.[0]?.code });
  }
  return answer.output_text ?? "";
}
