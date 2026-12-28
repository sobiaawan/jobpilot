import { findSkillLine } from "./skillNames.js";

// A resume must only say what is true. matchPrompt.js asks the AI for honest tips, but an AI can
// forget that. So we look for the two ways a tip could make the user write something untrue.

const STARTS_WITH_WRITING =
  /^\W*(?:add|clarify|describe|emphasi[sz]e|expand|highlight|include|list|mention|note|show|state|update)\b/i;

// "Add a line about Docker" is wrong if the user has never used Docker. Such a tip must start with
// something to do: "Run your API in a Docker container. Then add a line about it."
export function claimsMissingSkill({ asks_for, advice }, missingSkills) {
  const isMissing = missingSkills.some(({ name }) => findSkillLine(name, [asks_for]) !== -1);
  return isMissing && STARTS_WITH_WRITING.test(advice);
}

const findYears = (text) => text.match(/\b(?:19|20)\d\d\b/g) ?? [];

// "Write 2023 – 2026" is wrong if the resume says 2025 – 2026
export function changesYears({ advice }, resumeLines) {
  const realYears = findYears(resumeLines.join(" "));
  return findYears(advice).some((year) => !realYears.includes(year));
}
