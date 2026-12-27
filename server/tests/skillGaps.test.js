import { expect, test } from "@jest/globals";
import { findSkillGaps } from "../src/lib/skillGaps.js";

const must = (name) => ({ name, importance: "must_have" });
const nice = (name) => ({ name, importance: "nice_to_have" });
const createJob = (missingSkills, matchedSkills = []) => ({ missingSkills, matchedSkills });

const resume = "Skills\nReact, Git\nProjects\nBuilt a React dashboard used by 200 students";
const findGaps = (jobs, resumeText = resume) => findSkillGaps(jobs, resumeText);

test("counts the jobs that ask for a skill, the most wanted first", () => {
  const jobs = [
    createJob([must("Docker"), must("TypeScript"), nice("AWS")]),
    createJob([must("Docker"), nice("TypeScript"), nice("AWS")]),
    createJob([nice("Docker"), must("Figma")]),
  ];
  expect(findGaps(jobs)).toEqual([
    { name: "Docker", jobCount: 3, mustHaveCount: 2 },
    { name: "TypeScript", jobCount: 2, mustHaveCount: 1 },
    { name: "AWS", jobCount: 2, mustHaveCount: 0 },
  ]);
});

test("different names for the same skill count as one", () => {
  const jobs = [
    createJob([must("JS"), must("K8s"), must("automated tests")]),
    createJob([must("JavaScript"), nice("Kubernetes"), must("Automated testing")]),
    createJob([must("ES6"), must("docker")]),
    createJob([must("Docker")]),
  ];
  expect(findGaps(jobs)).toEqual([
    { name: "JavaScript", jobCount: 3, mustHaveCount: 3 },
    { name: "Automated testing", jobCount: 2, mustHaveCount: 2 },
    { name: "docker", jobCount: 2, mustHaveCount: 2 },
    { name: "Kubernetes", jobCount: 2, mustHaveCount: 1 },
  ]);
});

test("a job counts once, even if it names a skill twice", () => {
  const jobs = [createJob([nice("JS"), must("JavaScript")]), createJob([nice("JavaScript")])];
  expect(findGaps(jobs)).toEqual([{ name: "JavaScript", jobCount: 2, mustHaveCount: 1 }]);
});

test("a skill that is missing only once is left out", () => {
  expect(findGaps([createJob([must("Docker")]), createJob([must("AWS")])])).toEqual([]);
});

test("a skill in the current resume is left out, even if old results say it is missing", () => {
  const jobs = [createJob([must("Docker"), must("TS")]), createJob([must("Docker"), must("TS")])];
  expect(findGaps(jobs).map(({ name }) => name)).toEqual(["Docker", "TypeScript"]);

  const newResume = `${resume}\nPut the API in a Docker container`;
  expect(findGaps(jobs, newResume).map(({ name }) => name)).toEqual(["TypeScript"]);
});

test("wanting to learn a skill doesn't remove it", () => {
  const jobs = [createJob([must("Docker")]), createJob([must("Docker")])];
  expect(findGaps(jobs, "I want to learn Docker")).toHaveLength(1);
});

test("the newest job decides if a skill is still missing", () => {
  const missing = createJob([must("testing")]);
  const proven = createJob([], [must("testing")]);
  expect(findGaps([proven, missing, missing])).toEqual([]);
  expect(findGaps([missing, missing, proven])).toEqual([
    { name: "testing", jobCount: 3, mustHaveCount: 3 },
  ]);
});

test("there are never more than five, and skills from the resume don't take a place", () => {
  const names = ["AWS", "Docker", "Figma", "Git", "GraphQL", "Python", "React", "Redis"];
  const job = createJob(names.map(must));
  expect(findGaps([job, job]).map(({ name }) => name)).toEqual([
    "AWS",
    "Docker",
    "Figma",
    "GraphQL",
    "Python",
  ]);
});
