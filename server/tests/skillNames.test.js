import { describe, expect, test } from "@jest/globals";
import { findSkillLine, getSkillKey } from "../src/lib/skillNames.js";

const isFound = (skill, line) => findSkillLine(skill, [line]) === 0;

describe("different names for the same skill", () => {
  test.each([
    ["JavaScript", "Skills: JS, TS"],
    ["JS", "Moved old pages to modern JavaScript"],
    ["TypeScript", "Skills: JS, TS"],
    ["React", "Built with ReactJS"],
    ["React.js", "React, Redux"],
    ["Node.js", "NodeJS and Express"],
    ["PostgreSQL", "Postgres, Redis"],
    ["Kubernetes", "Docker and K8s"],
    ["REST APIs", "Wrote a RESTful API with 12 routes"],
    ["HTML/CSS", "HTML5 and CSS3"],
    ["C#", "Two games in C#"],
    [".NET", "C#, .NET Core"],
    ["Power BI", "Reports in PowerBI"],
    ["PowerBI", "Reports in Power BI"],
    ["unit testing", "Wrote unit tests for the login form"],
    ["JavaScript (ES6+)", "JavaScript, HTML"],
    ["Amazon Web Services (AWS)", "Moved the shop to AWS"],
    ["React or Vue", "Two shops in Vue.js"],
    ["CI/CD", "Set up CI/CD with GitHub Actions"],
    ["Excel", "Weekly reports in Microsoft Excel"],
  ])("%s is found in: %s", (skill, line) => {
    expect(isFound(skill, line)).toBe(true);
  });

  test.each([
    ["JavaScript", "Built a shop in Vue.js"],
    ["Java", "JavaScript, HTML"],
    ["C", "C++ and C#"],
    ["C", "R&D for a C-level team"],
    ["Git", "Digital marketing"],
    ["React", "Reacted to customer questions within a day"],
    ["Go", "I go to every team meeting"],
    ["Go", "Go-to person for new colleagues"],
    ["Excel", "Excel at teamwork"],
    ["Node.js", "Looked after 12 nodes in a data center"],
    ["REST APIs", "Helped the rest of the team"],
    ["Spring", "Internship, Spring 2026"],
    ["HTML/CSS", "HTML and JavaScript"],
    ["React Native", "Built a React dashboard"],
  ])("%s is not found in: %s", (skill, line) => {
    expect(isFound(skill, line)).toBe(false);
  });

  test("count as one skill", () => {
    expect(getSkillKey("JS")).toBe(getSkillKey("JavaScript"));
    expect(getSkillKey("REST APIs")).toBe(getSkillKey("RESTful API"));
    expect(getSkillKey("Java")).not.toBe(getSkillKey("JavaScript"));
  });
});

test.each([
  "No experience with Docker yet",
  "I want to learn Docker",
  "Currently learning Docker",
  "Interested in Docker and Kubernetes",
])("a line that doesn't prove a skill is skipped: %s", (line) => {
  expect(findSkillLine("Docker", [line, "Put the API in a Docker container"])).toBe(1);
});
