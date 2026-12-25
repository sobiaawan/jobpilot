import { describe, expect, test } from "@jest/globals";
import { removeContactDetails, removePersonalDetails } from "../src/lib/removeContactDetails.js";

describe("contact details", () => {
  test.each([
    "sam.sample+jobs@mail.example.com",
    "+1 555 010 0199",
    "(555) 010-0199",
    "0300 0101199",
    "Phone: 010-0199",
    "https://sam.example.com/work?page=2",
    "www.example.com",
    "linkedin.com/in/sam-sample",
    "github.com/sam-sample",
  ])("removes %s", (detail) => {
    const cleaned = removeContactDetails(`Before ${detail} after`);
    expect(cleaned).toMatch(/^Before (Phone: )? ?after$/);
  });

  test.each([
    "Node.js, Vue.js, Socket.io and ASP.NET",
    "C++, C#, CI/CD and UI/UX",
    "GitHub, GitHub Actions and LinkedIn ads",
    "March 2025 – June 2026",
    "2022 – 2026",
    "03/2025 - 06/2026",
    "01/09/2022 – 30/06/2026",
    "2022-09 – 2026-06",
    "Used by 1,200,000 people",
    "Cut the loading time from 6.5 to 2.1 seconds",
    "GPA 3.8 of 4.0",
  ])("keeps %s", (text) => {
    expect(removeContactDetails(text)).toBe(text);
  });

  test("removes them from every line of a job post", () => {
    const jobPost = "We need React.\nWrite to jobs@example.com\nor call +1 555 010 0123 today.";
    expect(removeContactDetails(jobPost)).toBe("We need React.\nWrite to \nor call  today.");
  });
});

describe("the user's name", () => {
  const clean = (lines, name = "Sam Sample") => removePersonalDetails(lines, name);

  test("is removed in all its forms", () => {
    const lines = [
      "SAM SAMPLE",
      "Frontend developer",
      "sam-sample.example.com | GitHub: samsample",
      "Skills",
      "React",
      "Projects",
      "Page 2 of the resume of Sam B. Sample",
      "Sample, Sam",
    ];
    const cleaned = clean(lines);
    expect(cleaned.join("\n")).not.toMatch(/sam|sample/i);
    expect(cleaned.slice(1, 5)).toEqual(["Frontend developer", "| GitHub:", "Skills", "React"]);
  });

  test("is removed from the top even if the account has a different name", () => {
    expect(clean(["Alex O’Neil-Example | Designer", "Figma"], "sam")).toEqual(["| Designer", "Figma"]);
  });

  test("doesn't remove ordinary words further down", () => {
    const lines = ["Sam Sample", "", "", "", "", "Tested a sample of 40 pages", "Same day delivery"];
    expect(clean(lines).slice(5)).toEqual(lines.slice(5));
  });

  test("doesn't cut a short name out of other words", () => {
    const lines = ["Li Ma", "", "", "", "", "Studied the climate of 12 cities"];
    expect(clean(lines, "Li Ma")[5]).toBe(lines[5]);
  });

  test("can have special characters without breaking anything", () => {
    expect(clean(["J. (Jo) Smith*", "React"], "J. (Jo) Smith*")).toEqual([expect.any(String), "React"]);
  });

  test("line numbers stay the same", () => {
    const lines = ["Sam Sample", "sam@example.com", "+1 555 010 0199", "React"];
    expect(clean(lines)).toEqual(["", "", "", "React"]);
  });
});
