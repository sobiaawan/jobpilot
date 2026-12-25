import { z } from "zod";
import { createQuoteFinder } from "./findQuote.js";
import { answerSchema } from "./matchPrompt.js";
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
  const mustHavesFirst = [
    ...requirements.filter(({ importance }) => importance === "must_have"),
    ...requirements.filter(({ importance }) => importance === "nice_to_have"),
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

  const isInJob = (name, phrase) =>
    findInJob(phrase) !== null || findSkillLine(name, jobLines) !== -1;

  // Returns the full line from the user's own resume, never the text from the AI
  function readFromResume(quote) {
    const place = findInResume(quote);
    return place && originalLines.slice(place.first, place.last + 1).join(" ");
  }

  // If the AI missed a skill or copied a line badly, look for the skill's name ourselves
  const findProof = ({ skill, resume_line }) =>
    readFromResume(resume_line) ?? originalLines[findSkillLine(skill, resumeLines)];

  function checkSkills(requirements, problems) {
    const matchedSkills = [];
    const missingSkills = [];

    for (const requirement of removeDuplicates(requirements)) {
      const { skill: name, importance, job_phrase, resume_line } = requirement;
      if (!isInJob(name, job_phrase)) {
        problems.push(`The job post doesn't say "${job_phrase}" (skill: ${name}).`);
        continue;
      }

      const resumeLine = findProof(requirement);
      if (resumeLine) {
        matchedSkills.push({ name, importance, resumeLine });
        continue;
      }
      missingSkills.push({ name, importance });
      if (resume_line) problems.push(`The resume has no line "${resume_line}" (skill: ${name}).`);
    }
    return { matchedSkills, missingSkills };
  }

  function checkTips(tips, problems) {
    const goodTips = [];
    const tipProblems = [];

    for (const { asks_for: requirement, job_phrase, resume_line, advice } of tips) {
      const resumeLine = readFromResume(resume_line);
      if (!isInJob(requirement, job_phrase)) {
        tipProblems.push(`The job post doesn't say "${job_phrase}" (tip: ${requirement}).`);
      } else if (resume_line && !resumeLine) {
        tipProblems.push(`The resume has no line "${resume_line}" (tip: ${requirement}).`);
      } else {
        goodTips.push({ requirement, advice, resumeLine });
      }
    }

    // A few bad tips don't matter if enough good ones are left
    if (goodTips.length < MIN_TIPS) {
      problems.push(...tipProblems, `Give at least ${MIN_TIPS} tips that fit this job.`);
    }
    return goodTips.slice(0, MAX_TIPS);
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
    const goodTips = checkTips(tips, problems);
    const facts = { isJobPost: true, ...skills, experience, education, tips: goodTips };
    return { answerText, facts: hasSkills ? facts : null, problems };
  };
}
