import { describe, expect, jest, test } from "@jest/globals";
import { boardJobs } from "../src/demo/boardJobs.js";
import { jobsToCheck } from "../src/demo/jobsToCheck.js";
import { resume } from "../src/demo/resume.js";
import { createDashboard } from "../src/lib/dashboard.js";
import { matchResume } from "../src/lib/matchResume.js";

const demoJobs = [...boardJobs.map(({ job }) => job), ...Object.values(jobsToCheck)];

const checkJob = (job, askAi = () => JSON.stringify(job.answer)) =>
  matchResume({ resumeText: resume.text, userName: resume.name, ...job }, askAi);

describe("every prepared answer passes the proof checks for real answers", () => {
  test.each(demoJobs.map((job) => [`${job.jobTitle}, ${job.company}`, job]))(
    "%s",
    async (name, job) => {
      const askAi = jest.fn(() => JSON.stringify(job.answer));
      const { matchedSkills, missingSkills, tips } = await checkJob(job, askAi);

      // If anything were wrong, we would ask a second time, leave out a skill, or change a tip
      expect(askAi).toHaveBeenCalledTimes(1);
      expect(tips.map(({ advice }) => advice)).toEqual(job.answer.tips.map(({ advice }) => advice));

      const { requirements } = job.answer;
      const proven = requirements.filter(({ resume_line }) => resume_line);
      expect(matchedSkills.map((skill) => [skill.name, skill.resumeLine])).toEqual(
        proven.map(({ skill, resume_line }) => [skill, resume_line]),
      );
      expect(missingSkills).toHaveLength(requirements.length - proven.length);
    },
  );
});

test("the demo dashboard has something to show in every part", async () => {
  const jobs = await Promise.all(
    boardJobs.map(async ({ job, status }) => ({ ...job, status, ...(await checkJob(job)) })),
  );
  const { title, matches, skills } = createDashboard({
    userName: resume.name,
    resumeText: resume.text,
    jobs,
  });

  expect(title).toBe("You applied to 8 jobs and 5 replied.");
  expect(matches.levels.every(({ applied, open }) => applied + open > 0)).toBe(true);
  expect(matches.nextJobs).toHaveLength(3);
  expect(skills.gaps).toHaveLength(5);
});
