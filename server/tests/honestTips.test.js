import { describe, expect, test } from "@jest/globals";
import { changesYears, claimsMissingSkill, createTipCleaner } from "../src/lib/honestTips.js";
import { readResumeLines } from "../src/lib/readResumeLines.js";
import { resumeText } from "./samples.js";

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

describe("a tip never shows made-up experience", () => {
  const missingSkills = ["Kubernetes", "Docker", "TypeScript"].map((name) => ({ name }));
  const cleanAdvice = createTipCleaner(readResumeLines(resumeText), missingSkills);
  const clean = (advice, requirement = "React") => cleanAdvice({ requirement, advice });

  test("the made-up Kubernetes example is cut out, and the honest part stays", () => {
    const advice =
      'If you have used Kubernetes, add it, such as "Deployed services on a Kubernetes cluster".';
    expect(clean(advice, "Kubernetes")).toBe("If you have used Kubernetes, add it.");
  });

  test.each([
    'Start with the result, such as "used by 200 students".',
    'Keep "Built a React dashboard used by 200 students" at the top of your projects.',
    'Change "JS" to "JavaScript" in your skills.',
    "Name a tool, such as Figma, because this team uses it.",
    "Say that 200 students use the dashboard.",
  ])("a true example from the resume is still shown: %s", (advice) => {
    expect(clean(advice)).toBe(advice);
  });

  test.each([
    ["a skill", "Built a React dashboard in TypeScript"],
    ["a tool", "Built a React dashboard with Redux"],
    ["a number", "Built a React dashboard used by 500 students"],
    ["a rounded number", "Built a React dashboard used by 200+ students"],
    ["a number of something else", "Turned Figma screens into 14 HTML and CSS pages"],
    ["an employer", "Built a React dashboard at Contoso"],
    ["an achievement", "Built a React dashboard that improved grades"],
    ["a mix of two lines", "Built a React dashboard at Adatum"],
  ])("an example is cut out if it makes up %s: %s", (name, example) => {
    expect(clean(`Say what you did, such as "${example}".`)).toBe("Say what you did.");
  });

  test.each([
    "Describe your role, such as “Led a team of 5.”",
    "Describe your role, for example 'Led your school's team'.",
    'Describe your role, like "Led a team of 5" or "Built a React dashboard".',
    "Describe your role, e.g. led a team of 5.",
    "Describe your role (e.g., team leader at Contoso).",
    "Describe your role: Led a team of 5.",
    'Describe your role. Here is an example: "Led a team of 5".',
    "Describe your role. Then say that you led a team of 5.",
  ])("an example is found in every form: %s", (advice) => {
    expect(clean(advice)).toBe("Describe your role.");
  });

  test.each([
    'Write "Built a React dashboard used by 2,000 students".',
    'Add this line: "Led a team of 5".',
    'Write "Azure or Git" in your skills.',
    "Mention that the dashboard was fast.",
    "Highlight your experience managing budgets.",
    "Extend your freelance timeline.",
    "Clarify the start date to show at least two years.",
    "Highlight your 2 years of React experience.",
    "Mention the 500 users of your dashboard.",
  ])("a tip is left out if no honest advice is left: %s", (advice) => {
    expect(clean(advice)).toBe("");
  });

  test.each([
    "Add details, such as what you built and who used it.",
    "If you used a tool such as Trello, name it in this line.",
    "Write tests with a tool such as Jest. Then say what they check.",
    "Say how your work helped the students.",
    "Mention the 200 students first.",
    "Write 2 or 3 short lines about it.",
    "Add earlier web projects to reach 2 years.",
  ])("advice without a made-up fact stays the same: %s", (advice) => {
    expect(clean(advice)).toBe(advice);
  });

  test.each([
    ["Consider adding Docker to your skills.", ""],
    ["In your skills, list Docker.", ""],
    ["If you have used Docker, add it.", "If you have used Docker, add it."],
    ["Consider learning Docker. Then add it.", "Consider learning Docker. Then add it."],
  ])('a missing skill needs an "if" or a real step: %s', (advice, result) => {
    expect(clean(advice, "Docker")).toBe(result);
  });

  test("only the untrue half of a tip is cut out", () => {
    const advice = "Name any other web projects or extend the description to show a full year.";
    expect(clean(advice)).toBe("Name any other web projects.");
  });

  test("a skill that the user only wants to learn is not true yet", () => {
    const cleanTip = createTipCleaner(["I want to learn Docker"], missingSkills);
    const tip = { requirement: "Web tools", advice: 'Name your tools, such as "Docker".' };
    expect(cleanTip(tip)).toBe("Name your tools.");
  });

  test("joined letters from a PDF don't make an example untrue", () => {
    const cleanTip = createTipCleaner(["Pro\uFB01led a slow page"], []);
    const tip = { requirement: "Speed", advice: 'Start with "Profiled a slow page".' };
    expect(cleanTip(tip)).toBe(tip.advice);
  });
});
