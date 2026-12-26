import { expect, test } from "@jest/globals";
import { readLineKinds } from "../src/lib/resumeSections.js";

// Checks a whole resume at once: every line with the kind it should have
function expectKinds(linesWithKinds) {
  const lines = linesWithKinds.map(([line]) => line);
  const kinds = readLineKinds(lines);
  expect(lines.map((line, index) => [line, kinds[index]])).toEqual(linesWithKinds);
}

test("a line under the skills only lists them, a line under the projects is an example", () => {
  expectKinds([
    ["Sam Sample", "about"],
    ["Frontend developer who likes clear design", "about"],
    ["Technical Skills & Tools:", "list"],
    ["JavaScript, React, Git", "list"],
    ["Good understanding of responsive design", "list"],
    ["Projects", "heading"],
    ["Built a React dashboard used by 200 students", "example"],
    ["Tech: React, Node.js, PostgreSQL", "example"],
    ["WORK EXPERIENCE", "heading"],
    ["Freelance web developer, Adatum", "example"],
  ]);
});

test("a real example also counts under the heading Skills", () => {
  expectKinds([
    ["Skills", "list"],
    ["Built a shop with React and Stripe", "example"],
    ["Docker: moved three apps into containers", "example"],
    ["Advanced Excel", "list"],
    ["Automated tests with Jest and Cypress", "list"],
  ]);
});

test("Languages can mean Python or English", () => {
  expectKinds([
    ["Skills", "list"],
    ["Languages", "list"],
    ["TypeScript, Python", "list"],
    ["Frameworks", "list"],
    ["React, Express", "list"],
    ["Languages", "heading"],
    ["English (fluent), Urdu (native)", "example"],
  ]);
});

test("skills before the first heading are a list too", () => {
  expectKinds([
    ["Sam Sample", "about"],
    ["React | TypeScript | Node.js", "list"],
    ["Experience", "heading"],
    ["Worked in Git with a team of four", "example"],
  ]);
});

test.each([
  "SKILLS",
  "S K I L L S",
  "Key Skills",
  "Core Competencies",
  "Areas of Expertise",
  "Tools & Technologies",
  "Tech Stack",
  "Programming Languages",
  "Languages & Frameworks",
  "Summary of Skills",
])('the heading "%s" starts a list of skills', (heading) => {
  expect(readLineKinds(["Education", heading, "Docker"])[2]).toBe("list");
});

test.each(["Professional Experience", "Personal Projects", "Education", "Certifications", "Awards"])(
  'the heading "%s" ends the list of skills',
  (heading) => {
    expect(readLineKinds(["Skills", "React", heading, "Docker"])[3]).toBe("example");
  },
);

test("a resume without any headings still works", () => {
  expectKinds([
    ["Sam Sample, web developer", "example"],
    ["React, Vue, Git, Docker", "list"],
    ["I built a shop with React", "example"],
  ]);
});
