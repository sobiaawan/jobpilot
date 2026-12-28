import { z } from "zod";
import { AiError } from "./aiErrors.js";
import { createAi } from "./askAi.js";
import { calculateScore } from "./calculateScore.js";
import { createAnswerCheck } from "./checkAnswer.js";
import { answerSchema, createInput, INSTRUCTIONS } from "./matchPrompt.js";
import { readResumeLines } from "./readResumeLines.js";
import { removeContactDetails, removePersonalDetails } from "./removeContactDetails.js";

const schema = z.toJSONSchema(answerSchema);

// Asks the AI, and asks once more if the first answer has problems
async function collectFacts(texts, askAi) {
  const checkAnswer = createAnswerCheck(texts);
  const ask = async (lastTry) =>
    checkAnswer(
      await askAi({ instructions: INSTRUCTIONS, input: createInput(texts, lastTry), schema }),
    );

  const first = await ask();
  if (first.problems.length === 0) return first.facts;

  const second = await ask(first).catch((error) => {
    if (first.facts) return first; // an answer with a small problem is better than none
    throw error;
  });

  const [best] = [second, first]
    .filter(({ facts }) => facts)
    .sort((a, b) => a.problems.length - b.problems.length);
  if (!best) throw new AiError("unusable");
  return best.facts;
}

// Compares a resume with a job post. Returns the score, the skills with their proof, and tips.
export async function matchResume(
  { resumeText, userName, jobTitle, jobDescription },
  askAi = createAi(),
) {
  const originalLines = readResumeLines(resumeText);
  const texts = {
    jobTitle,
    jobLines: removeContactDetails(jobDescription).split(/\r?\n/),
    resumeLines: removePersonalDetails(originalLines, userName),
    originalLines,
  };
  const facts = await collectFacts(texts, askAi);
  if (!facts.isJobPost) throw new AiError("notAJob");

  const { matchedSkills, missingSkills, tips } = facts;
  return { ...calculateScore(facts), matchedSkills, missingSkills, tips };
}
