import { describe, expect, test } from "@jest/globals";
import { calculateScore, getScoreLabel } from "../src/lib/calculateScore.js";

const fits = { fit: "fits", reason: "It fits" };
const notAsked = { fit: "not_asked", reason: "" };

const createSkills = (names, importance = "must_have") => names.map((name) => ({ name, importance }));

function createFacts(changes) {
  return { matchedSkills: [], missingSkills: [], experience: fits, education: fits, ...changes };
}

describe("score", () => {
  test("adds up the four criteria", () => {
    const facts = createFacts({
      matchedSkills: [
        ...createSkills(["React", "JavaScript", "HTML", "CSS", "REST APIs", "Git"]),
        ...createSkills(["Figma"], "nice_to_have"),
      ],
      missingSkills: [
        ...createSkills(["Docker", "testing"]),
        ...createSkills(["TypeScript"], "nice_to_have"),
      ],
      experience: { fit: "partly_fits", reason: "The job asks for 2 years. Your resume shows 1." },
    });

    expect(calculateScore(facts)).toEqual({
      matchScore: 68,
      scoreReason:
        "You prove 6 of the 8 must-have skills. The main gaps are experience, Docker and testing.",
      scoreBreakdown: [
        { name: "Must have", points: 38, maxPoints: 50, reason: "6 of 8 skills proven" },
        {
          name: "Experience",
          points: 15,
          maxPoints: 30,
          reason: "The job asks for 2 years. Your resume shows 1.",
        },
        { name: "Nice to have", points: 5, maxPoints: 10, reason: "1 of 2 skills proven" },
        { name: "Education", points: 10, maxPoints: 10, reason: "It fits" },
      ],
    });
  });

  test.each([
    ["everything", createFacts({ matchedSkills: createSkills(["React"]) }), 100],
    ["nothing", createFacts({
      missingSkills: createSkills(["React"]),
      experience: { fit: "does_not_fit", reason: "" },
      education: { fit: "does_not_fit", reason: "" },
    }), 0],
  ])("is right for a resume that proves %s", (name, facts, expectedScore) => {
    expect(calculateScore(facts).matchScore).toBe(expectedScore);
  });

  test("leaves out what the job doesn't ask for, and still counts to 100", () => {
    const facts = createFacts({
      matchedSkills: createSkills(["React"]),
      missingSkills: createSkills(["Docker"]),
      education: notAsked,
    });
    const { matchScore, scoreBreakdown } = calculateScore(facts);

    expect(scoreBreakdown.map(({ name, maxPoints }) => [name, maxPoints])).toEqual([
      ["Must have", 62],
      ["Experience", 38],
    ]);
    expect(matchScore).toBe(31 + 38);
  });
});

test.each([
  [100, "Strong match"],
  [80, "Strong match"],
  [79, "Good match"],
  [60, "Good match"],
  [59, "Partial match"],
  [40, "Partial match"],
  [39, "Weak match"],
  [0, "Weak match"],
])("%i points is a %s", (score, label) => {
  expect(getScoreLabel(score)).toBe(label);
});

describe("reason", () => {
  const explain = (changes) => calculateScore(createFacts(changes)).scoreReason;

  test.each([
    [
      "You prove all 2 must-have skills.",
      { matchedSkills: createSkills(["React", "Git"]) },
    ],
    [
      "Your resume doesn't prove any of the 2 must-have skills yet. The main gaps are React and Git.",
      { missingSkills: createSkills(["React", "Git"]) },
    ],
    [
      "Your resume proves the only must-have skill. The main gap is education.",
      { matchedSkills: createSkills(["React"]), education: { fit: "partly_fits", reason: "" } },
    ],
    [
      "You prove 1 of the 2 nice-to-have skills. The main gap is Git.",
      {
        matchedSkills: createSkills(["React"], "nice_to_have"),
        missingSkills: createSkills(["Git"], "nice_to_have"),
      },
    ],
  ])("%s", (reason, changes) => {
    expect(explain(changes)).toBe(reason);
  });
});
