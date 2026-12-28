// The parts of a prepared answer. They have the same shape as the answer of an AI (see
// matchPrompt.js), so they go through the same proof checks. Without a resume line, a skill is
// missing, and a tip is about something new.
const createRequirement =
  (importance) =>
  (skill, job_phrase, resume_line = "") => ({ skill, importance, job_phrase, resume_line });

export const mustHave = createRequirement("must_have");
export const niceToHave = createRequirement("nice_to_have");

export const tip = (asks_for, job_phrase, advice, resume_line = "") => ({
  asks_for,
  job_phrase,
  resume_line,
  advice,
});

export const fits = (reason) => ({ fit: "fits", reason });
export const partlyFits = (reason) => ({ fit: "partly_fits", reason });
export const doesNotFit = (reason) => ({ fit: "does_not_fit", reason });
export const notAsked = { fit: "not_asked", reason: "" };
