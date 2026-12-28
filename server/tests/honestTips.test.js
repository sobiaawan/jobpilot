import { describe, expect, test } from "@jest/globals";
import { changesYears, claimsMissingSkill } from "../src/lib/honestTips.js";

describe("a tip about a skill that the user has never used", () => {
  const missingSkills = [{ name: "Docker" }, { name: "Unit testing" }];
  const claims = (advice, asks_for = "Docker") =>
    claimsMissingSkill({ asks_for, advice }, missingSkills);

  test.each([
    "Add a line stating you used Docker.",
    "Mention Docker in your skills list.",
    "Update the description to include that you used Docker.",
    '"Include" Docker in your summary.',
  ])("must not start with writing: %s", (advice) => {
    expect(claims(advice)).toBe(true);
  });

  test.each([
    "Run your API in a Docker container. Then add a line about it.",
    "Take a short Docker course, and then add it to your resume.",
  ])("can start with a real step: %s", (advice) => {
    expect(claims(advice)).toBe(false);
  });

  test("is found under other names too, but other skills are free", () => {
    expect(claims("Add your unit tests.", "Unit tests")).toBe(true);
    expect(claims("Add the libraries you used.", "React")).toBe(false);
  });
});

test("a tip can only name years from the resume", () => {
  const resumeLines = ["Freelance web developer, 2025 – 2026", "Used by 2000 students"];
  const changes = (advice) => changesYears({ advice }, resumeLines);

  expect(changes('Write "2023 – 2026" for this job.')).toBe(true);
  expect(changes("Say what you built in 2025.")).toBe(false);
  expect(changes("Say how many people use it, such as 200.")).toBe(false);
});
