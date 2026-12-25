export default {
  testEnvironment: "node",
  transform: {}, // our code runs as it is, nothing to translate
  globalSetup: "./tests/globalSetup.js",
  setupFiles: ["./tests/setup.js"],
  testTimeout: 60000, // the test database can be asleep, and the internet can be slow
};
