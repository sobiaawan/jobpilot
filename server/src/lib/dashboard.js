import { SCORE_LEVELS } from "./calculateScore.js";
import { findSkillGaps } from "./skillGaps.js";

const MIN_JOBS_FOR_ADVICE = 3;
const MIN_JOBS_FOR_AVERAGE = 5;
const BEST_MATCH_FROM = 60; // good and strong matches
const MAX_NEXT_JOBS = 3;

const countJobs = (count) => `${count} ${count === 1 ? "job" : "jobs"}`;
const countWord = (count, word) => count > 0 && `${count} ${word}${count === 1 ? "" : "s"}`;
const allOf = (count) => (count === 2 ? "both" : `all ${count}`);
const joinWords = (words) => new Intl.ListFormat("en-GB").format(words.filter(Boolean));

const isApplied = ({ status }) => status !== "SAVED";
const isBestMatch = ({ matchScore }) => matchScore >= BEST_MATCH_FROM;

// The main button. Without a resume, nothing else works yet.
function chooseNextStep(hasResume, jobCount) {
  if (!hasResume) return { action: "upload-resume", text: "Upload your resume" };
  return { action: "check-job", text: jobCount === 0 ? "Check your first job" : "Check a new job" };
}

// The big sentence at the top, and one or two short ones below it
function writeSummary({ userName, hasResume, jobs }) {
  if (jobs.length === 0) {
    return hasResume
      ? {
          title: `Welcome, ${userName}. Your resume is ready, so check your first job.`,
          text: "Then this page shows how your job search is going, and what to do next.",
        }
      : {
          title: `Welcome, ${userName}. Start with your resume.`,
          text: "JobPilot looks for proof in your resume, so it needs that first. Then you can check how well you fit a job.",
        };
  }

  const countStatus = (wanted) => jobs.filter(({ status }) => status === wanted).length;
  const applied = jobs.filter(isApplied).length;
  const waiting = countStatus("APPLIED");
  const replied = applied - waiting;

  if (applied === 0) {
    return {
      title: `You checked ${countJobs(jobs.length)} and haven't applied yet.`,
      text: "When you send an application, move the job to Applied on your board.",
    };
  }
  if (replied === 0) {
    return {
      title: `You applied to ${countJobs(applied)}. No reply yet.`,
      text: "When you hear back, move the job to Interview, Offer or Rejected on your board.",
    };
  }

  const replies = joinWords([
    countWord(countStatus("INTERVIEW"), "interview"),
    countWord(countStatus("OFFER"), "offer"),
    countWord(countStatus("REJECTED"), "rejection"),
  ]);
  const reply =
    applied === 1 ? "got a reply" : `${waiting === 0 ? allOf(replied) : replied} replied`;
  return {
    title: `You applied to ${countJobs(applied)} and ${reply}.`,
    text: [
      `Right now: ${replies}.`,
      waiting > 0 && `${waiting} ${waiting === 1 ? "hasn't" : "haven't"} answered yet.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

// The answer to "Are you applying to your best matches?"
function writeAnswer(jobs) {
  const best = jobs.filter(isBestMatch);
  const open = best.filter((job) => !isApplied(job));
  const isEarly = jobs.length < MIN_JOBS_FOR_ADVICE;

  if (best.length > 0 && open.length === 0) {
    const praise = isEarly ? "Good start!" : "Yes, well done!";
    return best.length === 1
      ? `${praise} You applied to your only good or strong match.`
      : `${praise} You applied to ${allOf(best.length)} of your good and strong matches.`;
  }
  if (isEarly) {
    return `It's too early to say. From ${MIN_JOBS_FOR_ADVICE} jobs on, you see the answer here.`;
  }
  if (best.length === 0) return "None of your jobs is a good or strong match yet.";
  if (best.length === 1) return "Not yet. You haven't applied to your only good or strong match.";
  if (open.length === best.length) {
    return `Not yet. You haven't applied to any of your ${best.length} good and strong matches.`;
  }
  return `Not to all of them. You haven't applied to ${open.length} of your ${best.length} good and strong matches.`;
}

// One row of the chart, with its numbers also in words
function createLevel({ label, from, to }, jobs) {
  const own = jobs.filter(({ matchScore }) => matchScore >= from && matchScore <= to);
  const applied = own.filter(isApplied).length;
  const open = own.length - applied;
  const words = [applied > 0 && `${applied} applied`, open > 0 && `${open} not yet`];
  return { label, from, to, applied, open, text: words.filter(Boolean).join(", ") || "no jobs" };
}

function writeTotal(jobs) {
  const total = `${countJobs(jobs.length)} in total.`;
  if (jobs.length < MIN_JOBS_FOR_AVERAGE) return total;

  const sum = jobs.reduce((points, { matchScore }) => points + matchScore, 0);
  return `${total} Your average match is ${Math.round(sum / jobs.length)} of 100.`;
}

// The best jobs that the user could apply to now. With the same score, the newest comes first.
function findNextJobs(jobs) {
  if (jobs.length < MIN_JOBS_FOR_ADVICE) return [];
  return jobs
    .filter((job) => isBestMatch(job) && !isApplied(job))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, MAX_NEXT_JOBS)
    .map(({ id, jobTitle, company, matchScore }) => ({ id, jobTitle, company, matchScore }));
}

function createSkillAdvice(jobs, resumeText) {
  const missingJobs = MIN_JOBS_FOR_ADVICE - jobs.length;
  if (missingJobs > 0) {
    const few = jobs.length === 1 ? "One job" : "Two jobs";
    return {
      text: `${few} can't show what is missing most often. JobPilot suggests skills from ${MIN_JOBS_FOR_ADVICE} jobs on, so check ${missingJobs} more.`,
      gaps: [],
    };
  }

  const gaps = findSkillGaps(jobs, resumeText);
  return {
    text:
      gaps.length > 0
        ? "Your jobs ask for these most often, and your resume doesn't show them yet."
        : "No skill is missing in more than one job, so there is no clear next one.",
    gaps,
  };
}

// Everything the dashboard shows. "jobs" are only the user's own jobs, starting with the newest.
export function createDashboard({ userName, resumeText, jobs }) {
  const hasResume = resumeText !== null;
  const summary = {
    ...writeSummary({ userName, hasResume, jobs }),
    nextStep: chooseNextStep(hasResume, jobs.length),
    jobCount: jobs.length,
  };
  if (jobs.length === 0) return summary;

  const [{ id, jobTitle, company }] = jobs;
  return {
    ...summary,
    matches: {
      answer: writeAnswer(jobs),
      levels: SCORE_LEVELS.map((level) => createLevel(level, jobs)),
      total: writeTotal(jobs),
      nextJobs: findNextJobs(jobs),
    },
    skills: createSkillAdvice(jobs, resumeText ?? ""),
    newestJob: { id, jobTitle, company },
  };
}
