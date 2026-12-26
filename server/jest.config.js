export default {
  testEnvironment: "node",
  transform: {}, // our code runs as it is, nothing to translate
  globalSetup: "./tests/globalSetup.js",
  setupFiles: ["./tests/setup.js"],
  maxConcurrency: 3, // tests of one file at the same time, to open only a few connections
  testTimeout: 60000, // the test database can be asleep, and the internet can be slow
};
