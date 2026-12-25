export default {
  testEnvironment: "node",
  transform: {}, // our code runs as it is, nothing to translate
  globalSetup: "./tests/globalSetup.js",
  setupFiles: ["./tests/setup.js"],
  testTimeout: 30000, // the test database can be asleep and need a moment
};
