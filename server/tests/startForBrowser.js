import globalSetup from "./globalSetup.js";

// Starts the server for the browser test (see client/playwright.config.js), like the other
// tests: only with the test database, with pretend keys, and without any way to reach an AI.
await globalSetup();
await import("./setup.js");
await import("../src/index.js");
