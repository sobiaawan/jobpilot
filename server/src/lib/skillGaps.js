import { readResumeLines } from "./readResumeLines.js";
import { findSkillLine, getSkillKey, getSkillName } from "./skillNames.js";

const MIN_JOBS = 2; // a skill that is missing only once says nothing about the next job
const MAX_GAPS = 5;

// One entry for each skill that a job asks for, under any of its names
function readJobSkills({ matchedSkills, missingSkills }) {
  const skills = new Map();
  const addSkills = (list, isMissing) => {
    for (const { name, importance } of list) {
      const key = getSkillKey(name);
      const isMustHave = importance === "must_have" || skills.get(key)?.isMustHave === true;
      skills.set(key, { name, isMustHave, isMissing });
    }
  };
  addSkills(missingSkills, true);
  addSkills(matchedSkills, false); // a skill that is proven under one name is not missing
  return skills;
}

// Adds up all jobs. The newest job comes first, so its result decides the name, and if the
// skill is still missing.
function countSkills(jobs) {
  const counts = new Map();
  for (const job of jobs) {
    for (const [key, { name, isMustHave, isMissing }] of readJobSkills(job)) {
      const count = counts.get(key) ?? {
        name: getSkillName(name),
        isStillMissing: isMissing,
        missingCount: 0,
        jobCount: 0,
        mustHaveCount: 0,
      };
      count.missingCount += isMissing ? 1 : 0;
      count.jobCount += 1;
      count.mustHaveCount += isMustHave ? 1 : 0;
      counts.set(key, count);
    }
  }
  return [...counts.values()];
}

// The skills that are missing most often, with the number of jobs that ask for each.
// "jobs" start with the newest one. A skill that the current resume shows is left out, even if
// older results still say that it is missing.
export function findSkillGaps(jobs, resumeText) {
  const missingSkills = countSkills(jobs)
    .filter(({ isStillMissing, missingCount }) => isStillMissing && missingCount >= MIN_JOBS)
    .sort(
      (a, b) =>
        b.jobCount - a.jobCount ||
        b.mustHaveCount - a.mustHaveCount ||
        a.name.localeCompare(b.name),
    );

  const resumeLines = readResumeLines(resumeText);
  const gaps = [];
  for (const { name, jobCount, mustHaveCount } of missingSkills) {
    if (findSkillLine(name, resumeLines) === -1) gaps.push({ name, jobCount, mustHaveCount });
    if (gaps.length === MAX_GAPS) break;
  }
  return gaps;
}
