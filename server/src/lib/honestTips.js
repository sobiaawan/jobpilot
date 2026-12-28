import { REASON } from "./examplePatterns.js";
import { removeMadeUpExamples } from "./madeUpExamples.js";
import { createFactCheck } from "./resumeFacts.js";
import { findSkillLine } from "./skillNames.js";
import { isAboutText, splitParts } from "./tipParts.js";

// A resume must only say what is true. matchPrompt.js asks the AI for honest tips, but an AI can
// forget that. So we look for the ways a tip could make the user write something untrue.

const STARTS_WITH_WRITING =
  /^\W*(?:add|clarify|describe|emphasi[sz]e|expand|highlight|include|list|mention|note|show|state|update)\b/i;

const namesSkill = (text, skills) => skills.some(({ name }) => findSkillLine(name, [text]) !== -1);

// "Add a line about Docker" is wrong if the user has never used Docker. Such a tip must start with
// something to do: "Run your API in a Docker container. Then add a line about it."
export function claimsMissingSkill({ asks_for, advice }, missingSkills) {
  return namesSkill(asks_for, missingSkills) && STARTS_WITH_WRITING.test(advice);
}

const findYears = (text) => text.match(/\b(?:19|20)\d\d\b/g) ?? [];

// "Write 2023 – 2026" is wrong if the resume says 2025 – 2026
export function changesYears({ advice }, resumeLines) {
  const realYears = findYears(resumeLines.join(" "));
  return findYears(advice).some((year) => !realYears.includes(year));
}

// "In your skills, ...", "Consider ...", "You could also ..."
const OPENING = new RegExp(
  "^\\W*(?:(?:at|below|for|in|on|to|under)\\b[^,.]*,\\s*)?" +
    "(?:(?:also|please|just|simply|consider|try(?: to)?|be sure to|remember to" +
    "|make sure (?:to|you)|you (?:can|could|may|might|should))\\s+)*",
  "i",
);
const NAMES_IT = new RegExp(
  "^(?:describ|emphasi[sz]|highlight|list|mention|nam|not|say|specify|stat|writ(?=\\w+ about))" +
    "(?:e|ing)?\\b",
  "i",
);
const ADDS_IT = /^(?:add|includ|put|putt|show)(?:e|ing)?\b/i;

// "Consider adding Docker to your skills". Finds more ways to say it than claimsMissingSkill.
function asksToWrite(request) {
  const instruction = request.replace(OPENING, "");
  return NAMES_IT.test(instruction) || (ADDS_IT.test(instruction) && isAboutText(request));
}

// Returns a function that takes everything untrue out of a tip. It returns "" if no honest and
// useful advice is left.
export function createTipCleaner(resumeLines, missingSkills) {
  const isInResume = createFactCheck(resumeLines);
  const namesMissingSkill = (text) => namesSkill(text, missingSkills);
  const isTrue = (text) => !namesMissingSkill(text) && isInResume(text);

  return function cleanAdvice({ requirement, advice }) {
    const honest = removeMadeUpExamples(advice, { isTrue, namesMissingSkill });
    const [request] = splitParts(honest)[0].split(REASON);
    const isAboutMissing = [requirement, request].some(namesMissingSkill);
    return isAboutMissing && asksToWrite(request) ? "" : honest;
  };
}
