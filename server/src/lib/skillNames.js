// Different names for the same skill. If a new one turns up, add it here.
// Spaces, dots and dashes don't matter, so "NodeJS" already counts as "Node.js".
const SAME_SKILL = [
  // Web
  ["JavaScript", "JS", "ECMAScript", "ES6"],
  ["TypeScript", "TS"],
  ["HTML", "HTML5"],
  ["CSS", "CSS3"],
  ["Sass", "SCSS"],
  ["Tailwind CSS", "Tailwind"],
  ["React", "React.js"],
  ["Next.js", "Next"],
  ["Vue", "Vue.js"],
  ["Nuxt", "Nuxt.js"],
  ["Node.js", "Node"],
  ["Express", "Express.js"],
  ["Responsive design", "Responsive web design", "RWD"],
  ["Accessibility", "a11y"],
  // Programming
  ["REST API", "REST", "RESTful API", "RESTful"],
  ["C#", "C Sharp"],
  ["C++", "CPP"],
  [".NET", "dotnet", ".NET Core"],
  ["Go", "Golang"],
  ["Ruby on Rails", "Rails"],
  ["Object-oriented programming", "OOP"],
  ["VS Code", "Visual Studio Code"],
  // Databases
  ["PostgreSQL", "Postgres"],
  ["MongoDB", "Mongo"],
  ["SQL Server", "Microsoft SQL Server", "MSSQL"],
  // Cloud and teamwork on code
  ["AWS", "Amazon Web Services"],
  ["Google Cloud", "Google Cloud Platform", "GCP"],
  ["Azure", "Microsoft Azure"],
  ["Kubernetes", "K8s"],
  ["CI/CD", "Continuous integration", "Continuous delivery"],
  ["Infrastructure as code", "IaC"],
  // Testing
  ["Unit testing", "Unit test"],
  ["Automated testing", "Automated test", "Test automation"],
  ["End-to-end testing", "End-to-end test", "E2E testing", "E2E test"],
  ["Test-driven development", "TDD"],
  ["Quality assurance", "QA"],
  // Data and AI
  ["Machine learning", "ML"],
  ["Artificial intelligence", "AI"],
  ["Natural language processing", "NLP"],
  ["Large language model", "LLM"],
  ["scikit-learn", "sklearn"],
  // Design, office and marketing
  ["User experience", "UX", "UX design"],
  ["User interface", "UI", "UI design"],
  ["Photoshop", "Adobe Photoshop"],
  ["Illustrator", "Adobe Illustrator"],
  ["Excel", "Microsoft Excel", "MS Excel"],
  ["Word", "Microsoft Word", "MS Word"],
  ["PowerPoint", "Microsoft PowerPoint", "MS PowerPoint"],
  ["Microsoft Office", "MS Office", "Microsoft 365", "Office 365"],
  ["Search engine optimization", "Search engine optimisation", "SEO"],
  ["Customer relationship management", "CRM"],
  ["E-commerce", "Ecommerce"],
];

// These are also ordinary words, so they only count with a capital letter
const ORDINARY_WORDS = new Set(
  "access c excel express go less next node r rails rest ruby rust spring swift word".split(" "),
);
const isOrdinaryWord = (word) => ORDINARY_WORDS.has(word.toLowerCase());

// "No experience with Docker" and "I want to learn Docker" name a skill, but don't prove it
const NOT_PROOF = [
  /\b(?:no|not|never|little) (?:\w+ ){0,3}(?:experience|knowledge|familiar|used)\b/i,
  /\b(?:want|like|hope|plan|planning|eager|keen|currently|started) (?:to )?(?:learn|study|explor)/i,
  /\binterested in\b|^learning:/i,
];

const WORD = "\\p{L}\\p{N}+#";
const COUNTABLE = /[^s]s$/i; // "APIs", but not "CSS"

function removePlural(name) {
  const isPlural = COUNTABLE.test(name) && name.length > 3 && !isOrdinaryWord(name);
  return isPlural ? name.slice(0, -1) : name;
}

// "Node.js", "NodeJS" and "JavaScript (ES6+)" become "Node js", "Node JS" and "Java Script"
function getWords(name) {
  const withoutBrackets = name.replace(/\s*\([^)]*\)/g, "").trim();
  return removePlural(withoutBrackets)
    .replace(/(?<=\p{Ll})(?=\p{Lu})/gu, " ")
    .match(new RegExp(`[${WORD}]+`, "gu")) ?? [];
}

const simplify = (name) => getWords(name).join("").toLowerCase();

// Every name in its simple form, with all names of that skill. We build this only once,
// because the dashboard looks up hundreds of names.
const NAMES_OF_SKILL = new Map(
  SAME_SKILL.flatMap((names) => names.map((name) => [simplify(name), names])),
);
const getSkillNames = (skill) => NAMES_OF_SKILL.get(simplify(skill)) ?? [skill];

// The usual name of a skill: "JavaScript" for "JS". Other skills keep the name they have.
export const getSkillName = (skill) => getSkillNames(skill)[0];

// The same key for every name of a skill, so "JS" and "JavaScript" count once
export function getSkillKey(skill) {
  return simplify(getSkillName(skill));
}

// Finds whole names only: "Java" is not in "JavaScript", and "JS" is not in "Vue.js"
function createPattern(name) {
  const words = getWords(name).map((word) => word.replaceAll("+", "\\+"));
  const dot = name.startsWith(".") ? "\\." : "";
  const plural = name.length < 3 || isOrdinaryWord(name) ? "" : "s?";
  const edge = name.length === 1 ? `[${WORD}&-]` : `[${WORD}]`; // "C" is not in "C-level"
  return new RegExp(
    `(?<!${edge})(?<!${edge}\\.)${dot}${words.join("[\\s./&_-]*")}${plural}(?!${edge})(?!\\.${edge})`,
    "giu",
  );
}

// Returns a function that checks if a line names the skill, under any of its names
function createNameCheck(skill) {
  const patterns = getSkillNames(skill).map(createPattern);
  const counts = ([found]) => !isOrdinaryWord(found) || /^\p{Lu}/u.test(found);
  return (line) => patterns.some((pattern) => [...line.matchAll(pattern)].some(counts));
}

// In "Excel at teamwork" and "Spring 2026" the capital letter doesn't mean a skill
function lowercaseOrdinaryUse(line) {
  return line
    .replace(/^\p{Lu}(?=\p{Ll}+(?:-|\s+(?!(?:and|or|with|for)\b)\p{Ll}))/u, (letter) =>
      letter.toLowerCase(),
    )
    .replace(/\bSpring(?=\s+(?:19|20)\d\d)/g, "spring");
}

// "React or Vue" needs one of the two, "HTML/CSS" needs both on the same line
function splitChoices(skill) {
  return skill
    .split(/\s+or\s+/i)
    .map((choice) => choice.split(/\s*[,/&]\s*|\s+and\s+/i).filter(Boolean))
    .filter((names) => names.length > 0);
}

// Returns the number of the first line that proves the skill by name, or -1
export function findSkillLine(skill, lines) {
  if (!getSkillKey(skill)) return -1;

  const hasWholeName = createNameCheck(skill);
  const choices = splitChoices(skill).map((names) => names.map(createNameCheck));

  return lines.findIndex((line) => {
    if (NOT_PROOF.some((pattern) => pattern.test(line))) return false;
    const text = lowercaseOrdinaryUse(line);
    return hasWholeName(text) || choices.some((checks) => checks.every((hasName) => hasName(text)));
  });
}
