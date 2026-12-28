import { wordSet } from "./resumeSections.js";
import { findSkillLine } from "./skillNames.js";

// Words without a fact in them, so an example can use them freely
const SMALL_WORDS = wordSet(`a an and as at by for from i in into it its my of on or our that the
  their this to use used uses using which with you your`);

// "200+", "200%" and "$200" are not the same as "200"
const readWords = (text) =>
  text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}\p{Sc}+#%]+/gu) ?? [];

const isNumber = (word) => /^\p{Sc}?\d/u.test(word);

// True if the line has every word of the text. A number must also count the same thing:
// "14 pages" is wrong if the line says "14 screens".
function hasAllWords(lineWords, textWords) {
  return textWords.every((word, index) => {
    if (SMALL_WORDS.has(word)) return true;
    const nextWord = textWords[index + 1];
    return lineWords.some(
      (lineWord, place) =>
        lineWord === word && (!isNumber(word) || lineWords[place + 1] === nextWord),
    );
  });
}

// In "AWS or Git" and "React (5 years)" only a part could be true
const isOneName = (text) => !/\(|\bor\b/i.test(text);

// Returns a function that checks if the resume says something. One line must say all of it:
// "Built a React dashboard" and "TypeScript" don't prove "Built a React dashboard in TypeScript".
export function createFactCheck(resumeLines) {
  const lines = resumeLines.map(readWords);

  return function isInResume(text) {
    const fact = text.replace(/^[^\p{L}\p{N}.]+|[^\p{L}\p{N}+#%]+$/gu, ""); // without quotes
    const words = readWords(fact);
    if (lines.some((lineWords) => hasAllWords(lineWords, words))) return true;
    // "JavaScript" is true if the resume says "JS"
    return isOneName(fact) && findSkillLine(fact, resumeLines) !== -1;
  };
}
