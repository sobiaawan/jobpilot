import "dotenv/config";

// Jest runs this before each test file. From here on, only test values are used.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.JWT_SECRET = "secret-for-tests";
process.env.GEMINI_API_KEY = "pretend-gemini-key";

// A test must never reach the real Google. pretendGemini.js answers in its place.
globalThis.fetch = () => {
  throw new Error("Tests can't use the internet. Import pretendGemini.js instead.");
};
