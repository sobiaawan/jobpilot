import { describe, expect, test } from "@jest/globals";
import { createDashboard } from "../src/lib/dashboard.js";

// Creates jobs from pairs of score and status, such as [86, "SAVED"]. The first is the newest.
const createJobs = (pairs) =>
  pairs.map(([matchScore, status], index) => ({
    id: `job-${index + 1}`,
    jobTitle: `Job ${index + 1}`,
    company: "Northwind",
    matchScore,
    status,
    matchedSkills: [],
    missingSkills: [],
  }));

const repeat = (count, pair) => Array.from({ length: count }, () => pair);

const create = (pairs, changes) =>
  createDashboard({ userName: "Sam", resumeText: "React", jobs: createJobs(pairs), ...changes });

describe("the sentence at the top", () => {
  test.each([
    [
      "1 saved job",
      [[68, "SAVED"]],
      "You checked 1 job and haven't applied yet.",
      "When you send an application, move the job to Applied on your board.",
    ],
    [
      "3 saved jobs",
      repeat(3, [68, "SAVED"]),
      "You checked 3 jobs and haven't applied yet.",
      "When you send an application, move the job to Applied on your board.",
    ],
    [
      "1 application",
      [[68, "APPLIED"]],
      "You applied to 1 job. No reply yet.",
      "When you hear back, move the job to Interview, Offer or Rejected on your board.",
    ],
    [
      "2 applications without a reply",
      [[68, "APPLIED"], [50, "APPLIED"], [50, "SAVED"]],
      "You applied to 2 jobs. No reply yet.",
      "When you hear back, move the job to Interview, Offer or Rejected on your board.",
    ],
    [
      "1 application with a reply",
      [[68, "INTERVIEW"]],
      "You applied to 1 job and got a reply.",
      "Right now: 1 interview.",
    ],
    [
      "only replies",
      [[68, "OFFER"], [50, "REJECTED"], [50, "REJECTED"]],
      "You applied to 3 jobs and all 3 replied.",
      "Right now: 1 offer and 2 rejections.",
    ],
    [
      "two replies",
      [[68, "OFFER"], [50, "REJECTED"]],
      "You applied to 2 jobs and both replied.",
      "Right now: 1 offer and 1 rejection.",
    ],
    [
      "1 open application",
      [[68, "INTERVIEW"], [50, "APPLIED"]],
      "You applied to 2 jobs and 1 replied.",
      "Right now: 1 interview. 1 hasn't answered yet.",
    ],
    [
      "many jobs",
      [
        ...repeat(5, [70, "INTERVIEW"]),
        ...repeat(2, [85, "OFFER"]),
        ...repeat(16, [55, "REJECTED"]),
        ...repeat(18, [62, "APPLIED"]),
        ...repeat(23, [30, "SAVED"]),
      ],
      "You applied to 41 jobs and 23 replied.",
      "Right now: 5 interviews, 2 offers and 16 rejections. 18 haven't answered yet.",
    ],
  ])("with %s", (name, pairs, title, text) => {
    expect(create(pairs)).toMatchObject({ title, text });
  });
});

describe("the first steps", () => {
  test("without a resume, the main button uploads one, and nothing says it is ready", () => {
    const dashboard = create([], { resumeText: null });
    expect(dashboard).toEqual({
      title: "Welcome, Sam. Start with your resume.",
      text: "JobPilot looks for proof in your resume, so it needs that first. Then you can check how well you fit a job.",
      nextStep: { action: "upload-resume", text: "Upload your resume" },
      jobCount: 0,
    });
    expect(JSON.stringify(dashboard)).not.toMatch(/ready/i);
  });

  test("with a resume, the main button checks the first job", () => {
    expect(create([])).toEqual({
      title: "Welcome, Sam. Your resume is ready, so check your first job.",
      text: "Then this page shows how your job search is going, and what to do next.",
      nextStep: { action: "check-job", text: "Check your first job" },
      jobCount: 0,
    });
  });

  test("after that, it checks a new job", () => {
    const { nextStep } = create([[68, "SAVED"]]);
    expect(nextStep).toEqual({ action: "check-job", text: "Check a new job" });
  });
});

describe("the chart", () => {
  test("has four rows, with the numbers also in words", () => {
    const { matches } = create([
      [100, "SAVED"],
      [80, "APPLIED"],
      [79, "INTERVIEW"],
      [60, "OFFER"],
      [59, "SAVED"],
      [40, "SAVED"],
      [39, "REJECTED"],
      [0, "SAVED"],
    ]);
    expect(matches.levels.map(({ label, applied, open, text }) => [label, applied, open, text])).toEqual([
      ["Strong match", 1, 1, "1 applied, 1 not yet"],
      ["Good match", 2, 0, "2 applied"],
      ["Partial match", 0, 2, "2 not yet"],
      ["Weak match", 1, 1, "1 applied, 1 not yet"],
    ]);
  });

  test("says so if a row is empty", () => {
    const { matches } = create([[68, "SAVED"]]);
    expect(matches.levels.map(({ text }) => text)).toEqual(["no jobs", "1 not yet", "no jobs", "no jobs"]);
  });

  test.each([
    [1, "1 job in total."],
    [4, "4 jobs in total."],
    [5, "5 jobs in total. Your average match is 72 of 100."],
  ])("shows the average only from 5 jobs on (%i jobs)", (count, total) => {
    const scores = [90, 81, 70, 60, 58]; // together 359, so the average is 71.8
    const pairs = scores.slice(0, count).map((score) => [score, "SAVED"]);
    expect(create(pairs).matches.total).toBe(total);
  });
});

describe("are you applying to your best matches?", () => {
  const weakJobs = repeat(3, [30, "SAVED"]);

  describe("yes, to all of them: a friendly sentence, and no list", () => {
    test.each([
      [
        "all 3",
        [[86, "APPLIED"], [60, "REJECTED"], [74, "OFFER"], ...weakJobs],
        "Yes, well done! You applied to all 3 of your good and strong matches.",
      ],
      [
        "both",
        [[86, "APPLIED"], [60, "INTERVIEW"], ...weakJobs],
        "Yes, well done! You applied to both of your good and strong matches.",
      ],
      [
        "the only one",
        [[60, "APPLIED"], ...weakJobs],
        "Yes, well done! You applied to your only good or strong match.",
      ],
      [
        "both, with 2 jobs in total",
        [[86, "APPLIED"], [60, "APPLIED"]],
        "Good start! You applied to both of your good and strong matches.",
      ],
      [
        "the only one, with 1 job in total",
        [[86, "APPLIED"]],
        "Good start! You applied to your only good or strong match.",
      ],
    ])("%s", (name, pairs, answer) => {
      const { matches } = create(pairs);
      expect(matches.answer).toBe(answer);
      expect(matches.nextJobs).toEqual([]);
    });
  });

  test.each([
    [
      "some of them",
      [[86, "SAVED"], [70, "APPLIED"], ...weakJobs],
      "Not to all of them. You haven't applied to 1 of your 2 good and strong matches.",
    ],
    [
      "none of them",
      [[86, "SAVED"], [70, "SAVED"], ...weakJobs],
      "Not yet. You haven't applied to any of your 2 good and strong matches.",
    ],
    [
      "not the only one",
      [[86, "SAVED"], ...weakJobs],
      "Not yet. You haven't applied to your only good or strong match.",
    ],
  ])("%s", (name, pairs, answer) => {
    expect(create(pairs).matches.answer).toBe(answer);
  });

  test("a job with 59 points is not a good match yet", () => {
    const { matches } = create([[59, "SAVED"], ...weakJobs]);
    expect(matches.answer).toBe("None of your jobs is a good or strong match yet.");
    expect(matches.nextJobs).toEqual([]);
  });

  test("lists the three best jobs without an application, the best first", () => {
    const { matches } = create([
      [61, "SAVED"],
      [74, "SAVED"],
      [95, "APPLIED"],
      [59, "SAVED"],
      [86, "SAVED"],
      [74, "SAVED"],
    ]);
    expect(matches.nextJobs).toEqual([
      { id: "job-5", jobTitle: "Job 5", company: "Northwind", matchScore: 86 },
      { id: "job-2", jobTitle: "Job 2", company: "Northwind", matchScore: 74 },
      { id: "job-6", jobTitle: "Job 6", company: "Northwind", matchScore: 74 },
    ]);
  });
});

describe("skills to learn next", () => {
  const createWithSkills = (...names) => {
    const jobs = createJobs(repeat(3, [50, "SAVED"])).map((job, index) => ({
      ...job,
      missingSkills: [{ name: names[index], importance: "must_have" }],
    }));
    return createDashboard({ userName: "Sam", resumeText: "React", jobs });
  };

  test("a skill that is missing in more than one job is on the list", () => {
    expect(createWithSkills("Docker", "AWS", "Docker").skills).toEqual({
      text: "Your jobs ask for these most often, and your resume doesn't show them yet.",
      gaps: [{ name: "Docker", jobCount: 2, mustHaveCount: 2 }],
    });
  });

  test("without such a skill, a sentence says so", () => {
    expect(createWithSkills("Docker", "AWS", "Figma").skills).toEqual({
      text: "No skill is missing in more than one job, so there is no clear next one.",
      gaps: [],
    });
  });
});

describe("with 1 or 2 jobs there is no advice", () => {
  test.each([
    [1, "One job can't show what is missing most often. JobPilot suggests skills from 3 jobs on, so check 2 more."],
    [2, "Two jobs can't show what is missing most often. JobPilot suggests skills from 3 jobs on, so check 1 more."],
  ])("%i jobs", (count, text) => {
    const { matches, skills, newestJob } = create(repeat(count, [86, "SAVED"]));
    expect(matches.answer).toBe("It's too early to say. From 3 jobs on, you see the answer here.");
    expect(matches.nextJobs).toEqual([]);
    expect(skills).toEqual({ text, gaps: [] });
    expect(newestJob).toEqual({ id: "job-1", jobTitle: "Job 1", company: "Northwind" });
  });
});
