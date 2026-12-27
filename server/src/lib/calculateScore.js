// The AI only reports facts. The score comes from these fixed rules, so the same facts
// always give the same score.
const FIT_SHARE = { fits: 1, partly_fits: 0.5, does_not_fit: 0 };
export const SCORE_LEVELS = [
  { label: "Strong match", from: 80, to: 100 },
  { label: "Good match", from: 60, to: 79 },
  { label: "Partial match", from: 40, to: 59 },
  { label: "Weak match", from: 0, to: 39 },
];
const MAX_GAPS = 3;

export function getScoreLabel(score) {
  return SCORE_LEVELS.find(({ from }) => score >= from).label;
}

function readSkills({ matchedSkills, missingSkills }, importance) {
  const proven = matchedSkills.filter((skill) => skill.importance === importance).length;
  const missing = missingSkills.filter((skill) => skill.importance === importance);
  const total = proven + missing.length;

  return {
    proven,
    total,
    isAsked: total > 0,
    share: proven / total,
    reason: `${proven} of ${total} ${total === 1 ? "skill" : "skills"} proven`,
    gaps: missing.map(({ name }) => name),
  };
}

function readFit({ fit, reason }, gapName) {
  return {
    isAsked: fit !== "not_asked",
    share: FIT_SHARE[fit],
    reason,
    gaps: fit === "fits" ? [] : [gapName],
  };
}

// Scales the criteria to 100 points in total. The first one takes what rounding leaves over.
function addMaxPoints(criteria) {
  const totalWeight = criteria.reduce((sum, { weight }) => sum + weight, 0);
  const maxPoints = criteria.map(({ weight }) => Math.round((weight / totalWeight) * 100));
  maxPoints[0] += 100 - maxPoints.reduce((sum, points) => sum + points, 0);
  return criteria.map((criterion, index) => ({ ...criterion, maxPoints: maxPoints[index] }));
}

function explainSkills(mustHave, niceToHave) {
  const kind = mustHave.isAsked ? "must-have" : "nice-to-have";
  const { proven, total } = mustHave.isAsked ? mustHave : niceToHave;

  if (total === 0) return "This job doesn't name any skills.";
  if (total === 1) return `Your resume ${proven ? "proves" : "doesn't prove"} the only ${kind} skill.`;
  if (proven === 0) return `Your resume doesn't prove any of the ${total} ${kind} skills yet.`;
  if (proven === total) return `You prove all ${total} ${kind} skills.`;
  return `You prove ${proven} of the ${total} ${kind} skills.`;
}

// Names the gaps that cost the most points
function explainGaps(criteria) {
  const gaps = criteria
    .flatMap(({ gaps, share, maxPoints }) =>
      gaps.map((name) => ({ name, cost: ((1 - share) * maxPoints) / gaps.length })),
    )
    .sort((a, b) => b.cost - a.cost)
    .slice(0, MAX_GAPS)
    .map(({ name }) => name);

  if (gaps.length === 0) return "";
  if (gaps.length === 1) return `The main gap is ${gaps[0]}.`;
  return `The main gaps are ${new Intl.ListFormat("en-GB").format(gaps)}.`;
}

export function calculateScore(facts) {
  const mustHave = readSkills(facts, "must_have");
  const niceToHave = readSkills(facts, "nice_to_have");

  // A criterion that the job doesn't ask for is left out
  const criteria = addMaxPoints(
    [
      { name: "Must have", weight: 50, ...mustHave },
      { name: "Experience", weight: 30, ...readFit(facts.experience, "experience") },
      { name: "Nice to have", weight: 10, ...niceToHave },
      { name: "Education", weight: 10, ...readFit(facts.education, "education") },
    ].filter(({ isAsked }) => isAsked),
  );

  const scoreBreakdown = criteria.map(({ name, share, maxPoints, reason }) => ({
    name,
    points: Math.round(share * maxPoints),
    maxPoints,
    reason,
  }));

  return {
    matchScore: scoreBreakdown.reduce((sum, { points }) => sum + points, 0),
    scoreReason: `${explainSkills(mustHave, niceToHave)} ${explainGaps(criteria)}`.trim(),
    scoreBreakdown,
  };
}
