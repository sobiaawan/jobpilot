const MAX_LINES = 3; // a longer quote is a whole section, not a line that proves something

const isWordCharacter = (character = "") => /^[\p{L}\p{N}+#]$/u.test(character);

// Keeps only letters, numbers, + and #, and remembers where each one came from.
// This way spacing, capitals, bullets and the style of quotes and dashes don't matter.
function readCharacters(line, lineIndex) {
  const characters = [...line.normalize("NFKC").toLowerCase()];
  return characters
    .map((character, index) => ({
      character,
      lineIndex,
      startsWord: !isWordCharacter(characters[index - 1]),
      endsWord: !isWordCharacter(characters[index + 1]),
    }))
    .filter(({ character }) => isWordCharacter(character));
}

const joinCharacters = (characters) => characters.map(({ character }) => character).join("");

// Prepares a text once and returns a function that checks if a quote is really in it.
// That function returns the first and last line of the quote, or null if it isn't there.
export function createQuoteFinder(lines) {
  const characters = lines.flatMap(readCharacters);
  const text = joinCharacters(characters);

  return function findQuote(quote) {
    const wanted = joinCharacters(readCharacters(quote, 0));
    if (!wanted) return null;

    for (let start = text.indexOf(wanted); start !== -1; start = text.indexOf(wanted, start + 1)) {
      const first = characters[start];
      const last = characters[start + wanted.length - 1];
      const isWholeWords = first.startsWord && last.endsWord; // "Git" is not in "digital"
      const isShort = last.lineIndex - first.lineIndex < MAX_LINES;

      if (isWholeWords && isShort) return { first: first.lineIndex, last: last.lineIndex };
    }
    return null;
  };
}
