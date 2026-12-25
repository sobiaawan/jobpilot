// Removes personal details before a text is sent to Google. The rest of the text stays the same.

const EMAIL = /[\w.+'-]{1,64}@[\w-]+(?:\.[\w-]+)+/g;
const WEB_ADDRESS = /\b(?:https?:\/\/|www\.)\S+/gi;
const PROFILE_PAGE =
  /\b(?:[\w-]{1,30}\.)?(?:linkedin|github|gitlab|bitbucket|behance|dribbble|kaggle|leetcode|medium|facebook|instagram|twitter|x)\.(?:com|net|org)\/\S+/gi;

const NUMBERS = /(?<![\w.,])(?:\+|\()?\d[\d ().\-–/]{5,24}\d(?!\w)/g;
const PHONE_LABEL = /\b(?:phone|tel|telephone|mobile|cell|whatsapp)\b[^\d+]{0,12}$/i;
const YEAR = /^(?:19|20)\d\d$/;

// "2022 – 2026" and "03/2025 - 06/2026" are dates, not phone numbers
function isDate(text) {
  const numbers = text.match(/\d+/g);
  const areDateParts = numbers.every((number) => number.length <= 2 || YEAR.test(number));
  return areDateParts && numbers.some((number) => YEAR.test(number));
}

function isPhone(text, textBefore) {
  const digitCount = text.replace(/\D/g, "").length;
  if (PHONE_LABEL.test(textBefore)) return digitCount >= 7;
  return digitCount >= 9 && digitCount <= 15 && !isDate(text);
}

export function removeContactDetails(text) {
  return text
    .replace(EMAIL, "")
    .replace(WEB_ADDRESS, "")
    .replace(PROFILE_PAGE, "")
    .replace(NUMBERS, (numbers, position, wholeText) => {
      const textBefore = wholeText.slice(Math.max(0, position - 30), position);
      return isPhone(numbers, textBefore) ? "" : numbers;
    });
}

const HEADER_LINES = 5;

// A resume nearly always starts with the name: 2 to 4 words with a capital letter.
// This also finds a name that is different from the one in the JobPilot account.
const NAME_AT_TOP = /^\p{Lu}[\p{L}.'’-]*(?:\s+\p{Lu}[\p{L}.'’-]*){1,3}(?=\s*(?:$|[|,•–—-]))/u;

const escapeForPattern = (text) => text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");
const createPattern = (pattern) => new RegExp(pattern, "giu");

function createNamePatterns(accountName) {
  const parts = accountName
    .split(/\s+/)
    .filter((part) => part.length > 1)
    .map(escapeForPattern);
  const anyPart = createPattern(`(?<!\\p{L})(?:${parts.join("|")})(?!\\p{L})`);
  if (parts.length < 2) return { fullName: [], anyPart };

  const [first, last] = [parts[0], parts.at(-1)];
  const fullName = [
    createPattern(`(?<!\\p{L})${first}(?:\\s+\\S+){0,2}\\s+${last}(?!\\p{L})`), // Sam B. Sample
    createPattern(`(?<!\\p{L})${last},?\\s+${first}(?!\\p{L})`), // Sample, Sam
  ];
  const isLongEnough = first.length + last.length > 5; // "Li Ma" would also be in "climate"
  if (isLongEnough) {
    fullName.push(createPattern(`\\S{0,40}${first}[._-]?${last}\\S{0,40}`)); // samsample.dev
  }
  return { fullName, anyPart };
}

// Cleans every line of a resume. The number of lines never changes, so line 7 stays line 7.
export function removePersonalDetails(lines, accountName) {
  const { fullName, anyPart } = createNamePatterns(accountName);

  return lines.map((line, index) => {
    const patterns = [...fullName];
    if (index === 0) patterns.push(NAME_AT_TOP);
    if (index < HEADER_LINES) patterns.push(anyPart); // further down, "Sample" can be a normal word

    // Contact details first: without the name, "sam@example.com" no longer looks like an email
    const withoutContact = removeContactDetails(line);
    const withoutName = patterns.reduce((text, pattern) => text.replace(pattern, ""), withoutContact);
    return withoutName.replace(/ {2,}/g, " ").trim();
  });
}
