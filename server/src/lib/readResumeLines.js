// The text of a PDF resume arrives with two problems:
// 1. Two columns can be mixed, as "left text <tab> right text" on every line.
// 2. A bullet point that wraps arrives as two or more lines.
// This file puts the text back in reading order, with one whole bullet point per line.

const MAX_LENGTH = 60_000; // about 20 full pages. We don't read more, so every answer stays fast.

const BULLET_MARKS = "•●▪◦‣·∙■□►▸➢➤✓*–—\\p{Co}-"; // \p{Co}: bullets from Word's symbol fonts
const BULLET = new RegExp(`^(?:[${BULLET_MARKS}]+\\s*|o\\s+(?=\\p{Lu}))`, "u");
const BULLET_IN_OWN_CELL = new RegExp(`^\\s*(?:[${BULLET_MARKS}]|o)\\s*\\t\\s*`, "u");

const STARTS_MID_SENTENCE = /^[\p{Ll}(]/u;
const ENDS_MID_SENTENCE =
  /(?:[,&/(–-]|\b(?:a|an|and|as|at|by|for|from|in|into|of|on|or|the|to|using|with))$/i;
const SENTENCE_END = /(?<=[\p{Ll}\p{N})]{2}[.!?])\s+(?=\p{Lu})/u;
const LONG_LINE = 180;

const countWords = (text) => text.split(/\s+/).length;

function continuesLine(above, line) {
  const isHeading = countWords(above) < 3;
  if (isHeading || BULLET.test(line)) return false;
  if (STARTS_MID_SENTENCE.test(line)) return true;
  return ENDS_MID_SENTENCE.test(above) && above.length < LONG_LINE; // a long list stays in parts
}

// True if a sentence runs down inside one column, from one row to the next
function hasRealColumns(columns) {
  return columns.some((cells) =>
    cells.some((cell, index) => {
      const above = cells[index - 1];
      return above && countWords(above) >= 3 && STARTS_MID_SENTENCE.test(cell);
    }),
  );
}

// Reads a real column from top to bottom. Other rows, such as "Job title <tab> 2025",
// are read from left to right.
function readBlock(rows) {
  const width = Math.max(0, ...rows.map((cells) => cells.length));
  const columns = Array.from({ length: width }, (_, column) =>
    rows.map((cells) => cells[column]).filter(Boolean),
  );
  return hasRealColumns(columns) ? columns.flat() : rows.flat().filter(Boolean);
}

// The other column is empty next to this text. A sentence only wraps when its line is
// full, so the text belongs under the longest cell above it.
function placeUnderLongestCell(text, rowAbove) {
  const lengths = rowAbove.map((cell) => cell.length);
  const longest = lengths.indexOf(Math.max(...lengths));
  return rowAbove.map((_, column) => (column === longest ? text : ""));
}

function separateColumns(rows) {
  const lines = [];
  let block = []; // neighboring rows that have more than one cell

  for (const cells of rows) {
    if (cells.length > 1) {
      block.push(cells);
    } else if (block.length > 0 && STARTS_MID_SENTENCE.test(cells[0])) {
      block.push(placeUnderLongestCell(cells[0], block.at(-1)));
    } else {
      lines.push(...readBlock(block), cells[0]);
      block = [];
    }
  }
  return [...lines, ...readBlock(block)];
}

function joinWrappedLines(lines) {
  const joined = [];
  for (const line of lines) {
    const above = joined.at(-1);
    if (above && continuesLine(above, line)) {
      const space = /\p{L}-$/u.test(above) ? "" : " "; // "full-" + "stack"
      joined[joined.length - 1] = above + space + line;
    } else {
      joined.push(line);
    }
  }
  return joined;
}

// A long paragraph becomes separate sentences, so the user sees only the one that matters
function splitParagraph(line) {
  return line.length > LONG_LINE ? line.split(SENTENCE_END) : [line];
}

export function readResumeLines(text) {
  const rows = text
    .slice(0, MAX_LENGTH)
    .split(/\r?\n/)
    .map((row) => row.replace(BULLET_IN_OWN_CELL, "• "))
    .map((row) => row.split("\t").map((cell) => cell.trim()));

  return joinWrappedLines(separateColumns(rows))
    .flatMap(splitParagraph)
    .map((line) => line.replace(BULLET, "").trim())
    .filter(Boolean);
}
