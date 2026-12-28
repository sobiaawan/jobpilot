// Tells what kind of proof each line of a resume can be. "JavaScript, React, Git" under the
// heading "Skills" only lists a skill. "Built a dashboard with React" shows it in use.

export const toWords = (text) => text.toLowerCase().match(/\p{L}+/gu) ?? [];
export const wordSet = (text) => new Set(toWords(text));

// A heading is a short line with only these words, such as "Technical Skills & Tools"
const SKILL_WORDS = wordSet(`skill skills skillset competence competences competency competencies
  expertise proficiency proficiencies knowledge tool tools toolbox toolkit technology technologies
  stack framework frameworks library libraries database databases`);
const ABOUT_WORDS = wordSet("summary profile objective about overview introduction");
const OTHER_WORDS = wordSet(`experience employment work history career project projects education
  studies qualification qualifications certificate certificates certification certifications license
  licenses course courses contact information details language languages interest interests hobby
  hobbies activity activities volunteer volunteering award awards achievement achievements honors
  honours publication publications reference references internship internships portfolio`);
const SMALL_WORDS = wordSet(`a and of in the me my with set areas core key main other additional
  further technical tech hard soft it computer digital software professional personal relevant
  selected recent academic practical programming coding development web side own open source
  training leadership`);
const MAX_HEADING_WORDS = 6;

const HUMAN_LANGUAGE =
  /\b(?:native|fluent|mother tongue|bilingual|beginner|intermediate|[ABC][12]|English|German|French|Spanish|Italian|Portuguese|Dutch|Polish|Russian|Ukrainian|Turkish|Arabic|Persian|Urdu|Hindi|Punjabi|Bengali|Chinese|Mandarin|Japanese|Korean|Vietnamese)\b/i;

// Some designs put a space between all letters: "S K I L L S"
const joinSpacedLetters = (line) => line.replace(/(?<=(?<!\p{L})\p{L}) (?=\p{L}(?!\p{L}))/gu, "");

// Returns "skills", "about" or "other" for a heading, and null for every other line
function readHeading(line) {
  const words = toWords(joinSpacedLetters(line));
  const isKnown = (word) =>
    [SKILL_WORDS, ABOUT_WORDS, OTHER_WORDS, SMALL_WORDS].some((set) => set.has(word));
  if (words.length > MAX_HEADING_WORDS || !words.every(isKnown)) return null;

  const has = (set) => words.some((word) => set.has(word));
  const isLanguages = words.at(-1) === "languages";
  if (isLanguages && words.includes("programming")) return "skills";
  if (has(SKILL_WORDS) && (isLanguages || words[0] === "languages")) return "skills";
  if (has(OTHER_WORDS)) return "other";
  if (has(SKILL_WORDS)) return "skills";
  return has(ABOUT_WORDS) ? "about" : null;
}

// "Built a shop with React" is an example, also under the heading "Skills".
// "Advanced Excel" and "Automated tests" only look like one.
const DONE = /(?:^|:\s*)(?:built|wrote|led|made|ran|won|used|taught|cut|grew|set up|\p{L}{3,}ed)\s/iu;
const ONLY_LOOKS_DONE =
  /(?:^|:\s*)(?:advanced|applied|automated|augmented|certified|distributed|embedded|experienced|integrated|interested|linked|managed|mixed|motivated|proven|qualified|shared|skilled|supervised|trained|typed|unsupervised)\s/i;
export const startsWithDone = (text) => DONE.test(text);
const showsUse = (line) => startsWithDone(line) && !ONLY_LOOKS_DONE.test(line);

// "React | TypeScript | Node.js"
function isShortList(line) {
  const items = line.split(/[,;|•·/]/).map((item) => toWords(item).length);
  return items.length >= 3 && items.every((count) => count <= 3);
}

const hasSkillsLabel = (line) => /^[^:]{0,25}\bskills:\s*\S/i.test(line); // "Skills: React, Git"

// Returns one kind for each line: "heading", "list", "about" or "example"
export function readLineKinds(lines) {
  const headings = lines.map(readHeading);
  const hasHeadings = headings.some(Boolean);
  let section = null; // the lines before the first heading: a name and a few words

  return lines.map((line, index) => {
    const heading = headings[index];
    if (heading) {
      // Inside the skills, "Languages" can also mean JavaScript and Python
      const isSkillGroup =
        section === "skills" &&
        toWords(line).join() === "languages" &&
        !HUMAN_LANGUAGE.test(lines[index + 1] ?? "");
      if (!isSkillGroup) section = heading;
      return section === "skills" ? "list" : "heading";
    }

    if (showsUse(line)) return "example";
    if (section === "skills" || hasSkillsLabel(line)) return "list";
    if (section === null && isShortList(line)) return "list";
    return section === "about" || (section === null && hasHeadings) ? "about" : "example";
  });
}
