import {
  EXAMPLE,
  EXAMPLE_IN_BRACKETS,
  FULL_STOP_IN_QUOTE,
  IF_TRUE,
  ONE_QUOTE,
  OPEN_EXAMPLE,
  OPEN_STATEMENT,
  QUOTES,
  REASON,
  STATEMENTS,
} from "./examplePatterns.js";
import { startsWithDone } from "./resumeSections.js";
import { isCondition, isStep, MADE_UP, saysSomething, splitParts } from "./tipParts.js";

// AIs like to write example lines for a resume, and they make up the details: "Deployed services
// on a Kubernetes cluster". The user could copy that. So a tip only shows an example if the resume
// says the same. This file takes all other examples out.

function endSentence(text) {
  const sentence = text.replace(/[\s,;:–—-]+$/, "").trim();
  return sentence && !/[.!?]$/.test(sentence) ? `${sentence}.` : sentence;
}

// Returns what is left of the advice without its made-up examples. This can be "".
export function removeMadeUpExamples(advice, { isTrue, namesMissingSkill }) {
  // The resume says it, or there is no fact in it that could be made up
  function isHonest(text, isAfterStep, openPattern) {
    if (text.includes(MADE_UP)) return false;
    const [claim] = text.split(REASON);
    if (isTrue(claim)) return true;
    if (/\d/.test(claim) || startsWithDone(claim)) return false;
    if (isAfterStep || IF_TRUE.test(claim)) return true;
    const hasName = /\p{Lu}/u.test(claim.slice(1)) || namesMissingSkill(claim);
    return openPattern.test(claim) && !hasName;
  }

  // Returns the part without made-up examples, or null if it can't stand without them
  function cleanPart(part, partsBefore) {
    if (isCondition(part)) return part.includes(MADE_UP) ? null : part;

    // A step makes more things true: "Write tests for your API. Then say that you tested it."
    const isAfterStep = [part, ...partsBefore].some(isStep);
    const isHonestExample = (text) => isHonest(text, isAfterStep, OPEN_EXAMPLE);
    const rest = part
      .replace(EXAMPLE_IN_BRACKETS, (all, text) => (isHonestExample(text) ? all : ""))
      .replace(EXAMPLE, (all, text, end) => (isHonestExample(text) ? all : end));
    if (rest.includes(MADE_UP)) return null;

    const statements = STATEMENTS.flatMap((pattern) => rest.match(pattern)?.[1] ?? []);
    const isMadeUp = statements
      .filter(saysSomething)
      .some((text) => !isHonest(text, isAfterStep, OPEN_STATEMENT));
    const isEmpty = rest !== part && !saysSomething(rest) && !isCondition(partsBefore.at(-1));
    return isMadeUp || isEmpty ? null : rest;
  }

  const text = advice.replace(FULL_STOP_IN_QUOTE, "$2$1");
  const marked = text.replace(QUOTES, (quotes) =>
    quotes.match(ONE_QUOTE).every(isTrue) ? quotes : MADE_UP,
  );

  const kept = [];
  for (const part of splitParts(marked)) {
    const rest = cleanPart(part, kept);
    if (rest === null) break; // the parts after it could be about the example
    kept.push(rest);
  }
  if (isCondition(kept.at(-1))) kept.pop(); // "If you have used Docker," needs its second half

  const honestText = kept.join("");
  return honestText === text ? advice : endSentence(honestText);
}
