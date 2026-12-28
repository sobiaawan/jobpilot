import { z } from "zod";
import { createQuoteFinder } from "./findQuote.js";
import { changesYears, claimsMissingSkill, createTipCleaner } from "./honestTips.js";
import { answerSchema } from "./matchPrompt.js";
import { isAboutRemovedDetails } from "./removedDetails.js";
import { readLineKinds } from "./resumeSections.js";
import { findSkillLine, getSkillKey } from "./skillNames.js";

const MAX_SKILLS = 25;
const MIN_TIPS = 3;
const MAX_TIPS = 5;

function readJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

// Every skill once, with the must-haves first
function removeDuplicates(requirements) {
  const skills = requirements.filter(({ skill }) => !isAboutRemovedDetails(skill));
  const mustHavesFirst = [
    ...skills.filter(({ importance }) => importance === "must_have"),
    ...skills.filter(({ importance }) => importance === "nice_to_have"),
  ];
  const seen = new Set();
  return mustHavesFirst.filter(({ skill }) => {
    const key = getSkillKey(skill);
    const isNew = key !== "" && !seen.has(key);
    seen.add(key);
    return isNew;
  });
}

// Prepares the two texts once and returns a function that checks an answer from the AI.
// "originalLines" are the lines as the user wrote them. "resumeLines" are the same lines
// without personal details, as the AI saw them.
export function createAnswerCheck({ jobLines, resumeLines, originalLines }) {
  const findInJob = createQuoteFinder(jobLines);
  const findInResume = createQuoteFinder(resumeLines);
  const kinds = readLineKinds(originalLines);
  const examples = resumeLines.map((line, index) => (kinds[index] === "example" ? line : ""));

  const isInJob = (name, phrase) =>
    findInJob(phrase) !== null || findSkillLine(name, jobLines) !== -1;

  // The full line from the user's own resume, never the text from the AI
  const readLine = ({ first, last }) => originalLines.slice(first, last + 1).join(" ");

  function findByName(skill, lines) {
    const index = findSkillLine(skill, lines);
    return index === -1 ? null : { first: index, last: index };
  }

  // An example of the skill in use is the best proof. If the AI chose the skills list, missed a
  // skill or copied a line badly, we look for the skill's name ourselves.
  function findProof({ skill, resume_line }) {
    const chosen = findInResume(resume_line);
    const isListed = ({ first }) => kinds[first] === "list";
    if (chosen && !isListed(chosen)) return { resumeLine: readLine(chosen), isOnlyListed: false };

    const place = findByName(skill, examples) ?? chosen ?? findByName(skill, resumeLines);
    return place && { resumeLine: readLine(place), isOnlyListed: isListed(place) };
  }

  function checkSkills(requirements, problems) {
    const matchedSkills = [];
    const missingSkills = [];

    for (const requirement of removeDuplicates(requirements)) {
      const { skill: name, importance, job_phrase, resume_line } = requirement;
      if (!isInJob(name, job_phrase)) {
        problems.push(`The job post doesn't say "${job_phrase}" (skill: ${name}).`);
        continue;
      }

      const proof = findProof(requirement);
      if (proof) {
        matchedSkills.push({ name, importance, ...proof });
        continue;
      }
      missingSkills.push({ name, importance });
      if (resume_line) problems.push(`The resume has no line "${resume_line}" (skill: ${name}).`);
    }
    return { matchedSkills, missingSkills };
  }

  // What is wrong with a tip, or null if it is good
  function findTipProblem(tip, missingSkills) {
    const { asks_for, job_phrase, resume_line, advice } = tip;
    if (isAboutRemovedDetails(`${asks_for}. ${advice}`)) {
      return "Don't give tips about links or contact details";
    }
    if (!isInJob(asks_for, job_phrase)) return `The job post doesn't say "${job_phrase}"`;
    if (resume_line && !findInResume(resume_line)) return `The resume has no line "${resume_line}"`;
    if (claimsMissingSkill(tip, missingSkills)) {
      return "The resume gives no sign of this skill, so start with a small real step";
    }
    if (changesYears(tip, resumeLines)) return "Don't suggest years that aren't in the resume";
    return null;
  }

  function checkTips(tips, missingSkills, problems) {
    const goodTips = [];
    const tipProblems = [];

    for (const tip of tips) {
      const { asks_for: requirement, resume_line, advice } = tip;
      const place = findInResume(resume_line);
      const problem = findTipProblem(tip, missingSkills);
      if (problem) tipProblems.push(`${problem} (tip: ${requirement}).`);
      else goodTips.push({ requirement, advice, resumeLine: place && readLine(place) });
    }

    // A few bad tips don't matter if enough good ones are left
    if (goodTips.length < MIN_TIPS) {
      problems.push(...tipProblems, `Give at least ${MIN_TIPS} tips that fit this job.`);
    }

    // Made-up examples are only cut out. They are no reason to ask the AI again, because another
    // answer could change the score.
    const cleanAdvice = createTipCleaner(resumeLines, missingSkills);
    return goodTips
      .map((tip) => ({ ...tip, advice: cleanAdvice(tip) }))
      .filter(({ advice }) => advice)
      .slice(0, MAX_TIPS);
  }

  // Returns the facts we could prove, and the problems to send back to the AI.
  // The facts are null if we can't use the answer at all.
  return function checkAnswer(answerText) {
    const { data: answer, error } = answerSchema.safeParse(readJson(answerText));
    if (error) {
      const problems = [`The answer has the wrong shape: ${z.prettifyError(error)}`];
      return { answerText, facts: null, problems };
    }

    const { requirements, experience, education, tips } = answer;
    if (requirements.length === 0) {
      return { answerText, facts: { isJobPost: false }, problems: [] };
    }

    const problems = [];
    const skills = checkSkills(requirements.slice(0, MAX_SKILLS), problems);
    const hasSkills = skills.matchedSkills.length + skills.missingSkills.length > 0;
    const goodTips = checkTips(tips, skills.missingSkills, problems);
    const facts = { isJobPost: true, ...skills, experience, education, tips: goodTips };
    return { answerText, facts: hasSkills ? facts : null, problems };
  };
}
