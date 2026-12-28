import { toWords, wordSet } from "./resumeSections.js";

// A tip can have parts that need different checks: "If you have used Docker," and "add it", or
// "Run your API in Docker" and "then add a line about it".

// A made-up quote becomes this sign before the tip is cut into parts. So a full stop inside the
// quote doesn't matter.
export const MADE_UP = "█";

// Puts several patterns into one, so that each of them can have its own comment
export const anyOf = (...patterns) => patterns.map(({ source }) => source).join("|");

// "Say who used it" is about the text of the resume
export const WRITING_VERBS = anyOf(
  /add|clarify|describe|emphasi[sz]e|expand|explain|highlight|include|list|mention/,
  /name|note|say|show|specify|state|update|write/,
);
export const CHANGING_VERBS = "adjust|change|extend|lengthen|stretch";

const NEW_PART = new RegExp(
  anyOf(
    // a new sentence
    /(?<=[.!?])(?<!\b(?:[Ee]\.\s?g|[Ii]\.\s?e|etc)\.)(?=\s+["“'‘]?[\p{Lu}█])/,
    /(?=[,;]?\s+(?:and\s+)?[Tt]hen\s)/, // "Run it in Docker, then add a line"
    // "Run it in Docker and add a line"
    new RegExp(`(?=,?\\s+(?:and|or)\\s+(?:${WRITING_VERBS}|${CHANGING_VERBS})\\b)`),
    /(?<=\b[Ii]f\s[^,.!?]*,)/, // "If you have used Docker, add it"
  ),
  "u",
);

// Put together again, the parts are exactly the same tip
export const splitParts = (advice) => advice.split(NEW_PART);

export const isCondition = (part = "") => /^\W*(?:and\s+)?if\b.*,$/i.test(part);

const TEXT_WORDS = wordSet(`bullet bullets cv date dates description entry example examples experience
  line lines number numbers phrase phrases result results resume sentence sentences skills summary
  timeline verb verbs`);
export const isAboutText = (part) => toWords(part).some((word) => TEXT_WORDS.has(word));

const STEP_VERBS = wordSet(`build containerize convert create deploy host learn move package
  practice practise publish put rewrite run set store take test try use write`);
const WORDS_BEFORE_VERB = wordSet("and can could first next or then you");

// "Write tests with Jest" is something to do. "Write a line about it" is not.
export function isStep(part) {
  const verb = toWords(part).find((word) => !WORDS_BEFORE_VERB.has(word));
  return STEP_VERBS.has(verb) && !isAboutText(part);
}

// "Add a line" and "Here is an example" say nothing on their own
const EMPTY_WORDS = wordSet(`a add an and as at be better brief bullet bullets can change clearer
  concise could detail details example examples following have here how if in include is it like
  line lines make mention more new note of on or point points put rewrite say sentence sentences
  short so something stronger the then this to top try with write you your`);
export const saysSomething = (part) => toWords(part).some((word) => !EMPTY_WORDS.has(word));
