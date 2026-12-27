import { readFile } from "node:fs/promises";
import { describe, expect, test } from "@jest/globals";
import { extractPdfText } from "../src/lib/extractPdfText.js";
import { readResumeLines } from "../src/lib/readResumeLines.js";
import { findSkillLine } from "../src/lib/skillNames.js";

// Made-up resumes in tests/fixtures
async function readPdfLines(name) {
  const file = await readFile(new URL(`./fixtures/${name}.pdf`, import.meta.url));
  return readResumeLines(await extractPdfText(file));
}

describe("bullet points that wrap onto a second line", () => {
  test("become one line again", async () => {
    const lines = await readPdfLines("wrapped-bullets");
    expect(lines).toEqual(
      expect.arrayContaining([
        "Built a dashboard in React that 200 students use every week to follow their grades and homework",
        "Put the API in a container with Docker so that the whole team can start it with one command",
      ]),
    );
  });

  test("stay separate from the next bullet point", () => {
    const text = "• Built the shop with React and\nNode.js\n• wrote tests with Jest\n• Used Git";
    expect(readResumeLines(text)).toEqual([
      "Built the shop with React and Node.js",
      "wrote tests with Jest",
      "Used Git",
    ]);
  });

  test("also work when the bullet marks are in their own column", () => {
    const text = "•\tbuilt a dashboard in React for\n200 students\n•\twrote a REST API\no\tUsed Git";
    expect(readResumeLines(text)).toEqual([
      "built a dashboard in React for 200 students",
      "wrote a REST API",
      "Used Git",
    ]);
  });
});

describe("resumes with two columns", () => {
  const bulletPoint = {
    "two-column":
      "Built a React dashboard used by 200 students to follow their grades, homework and messages from their teachers",
    "two-column-rows":
      "Built a React dashboard used by 200 students to follow their grades, homework and messages",
  };

  test.each(Object.keys(bulletPoint))("%s.pdf keeps the columns apart", async (name) => {
    const lines = await readPdfLines(name);
    expect(lines).toContain(bulletPoint[name]);
    expect(lines).toContain("React, Vue.js");
    expect(lines).toContain(
      "Worked in Git with a team of four people and reviewed the pull requests of the other developers",
    );
  });

  test.each(Object.keys(bulletPoint))("%s.pdf shows every skill in it", async (name) => {
    const lines = await readPdfLines(name);
    const skills = ["JavaScript", "TypeScript", "React", "Vue", "HTML", "CSS", "Node.js"];
    skills.push("Express", "PostgreSQL", "MongoDB", "Git", "REST APIs", "Jest");

    const notFound = skills.filter((skill) => findSkillLine(skill, lines) === -1);
    expect(notFound).toEqual([]);
  });

  test("a date on the right stays next to its job", () => {
    const text = "Web developer, Adatum\t2025 – 2026\n• Built a shop\nTutor\t2024";
    expect(readResumeLines(text)).toEqual([
      "Web developer, Adatum",
      "2025 – 2026",
      "Built a shop",
      "Tutor",
      "2024",
    ]);
  });
});

test("reads about 20 pages, and leaves out the rest", () => {
  const lines = readResumeLines(`${"Built a small app\n".repeat(4000)}The last line`);
  expect(lines[0]).toBe("Built a small app");
  expect(lines.join("\n").length).toBeLessThanOrEqual(60_000);
  expect(lines).not.toContain("The last line");
});

test("a long paragraph becomes separate sentences", () => {
  const first = "I am a web developer who likes to build small and fast tools for schools and shops.";
  const second = "In my last project I used React and Node.js to help 200 students plan their week.";
  const third = "I also like to write about it.";
  expect(readResumeLines(`${first} ${second} ${third}`)).toEqual([first, second, third]);
});
