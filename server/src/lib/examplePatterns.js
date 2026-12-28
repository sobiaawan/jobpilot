import { anyOf, CHANGING_VERBS, WRITING_VERBS } from "./tipParts.js";

// The ways an AI writes an example or a statement about the user. If a new way turns up, add it
// here.

// "Built an app", “Built an app”, `Built an app` and *Built an app*
const MARKS = '"“”„«»`*';
const DOUBLE_QUOTE = `[${MARKS}]+[^${MARKS}]+[${MARKS}]*`;

// 'Built an app', but not "it's your team's app"
const SINGLE_QUOTE = "(?<![\\p{L}\\p{N}])['‘‚]\\S.*?['’](?![\\p{L}\\p{N}])";

// Quotes in a row, such as "Built an app" or "Led a team", belong together
const QUOTE = `(?:${DOUBLE_QUOTE}|${SINGLE_QUOTE})`;
const NEXT_QUOTE = `\\s*(?:,|/|or\\b|and\\b)\\s*(?:(?:or|and)\\s+)?${QUOTE}`;
export const ONE_QUOTE = new RegExp(QUOTE, "gu");
export const QUOTES = new RegExp(`${QUOTE}(?:${NEXT_QUOTE})*`, "gu");
export const FULL_STOP_IN_QUOTE = new RegExp(`([.!?])([${MARKS}'’]+)(?=\\s+\\p{Lu}|\\s*$)`, "gu");

// Words that lead to an example. "like" and ":" only do that in some places. "█" is a made-up
// quote (see tipParts.js).
const LEAD = anyOf(
  /[Ss]uch as\b|[Ff]or example\b|[Ff]or instance\b|[Ii]ncluding\b/,
  /\b[Ee]\.?\s?g\b\.?|\b[Ii]\.\s?e\b\.?/,
);
const LEAD_HERE = anyOf(
  /(?<=,\s|\b(?:something|line|bullet|sentence|result)\s)like\b/, // "a line like built an app"
  /\blike(?=\s+(?:█|\p{Lu}|\p{L}{2,}ed\s))/, // "tools like Redux"
  /:(?=\s+(?:\p{Lu}|built\s|\p{L}{2,}ed\s))/, // "Write: Built an app"
  /[,:–—](?=\s*█)/, // "Say what changed: █"
  // "a line about leading a team"
  /(?<=\b(?:example|line|bullet|sentence)s?\s)(?:about|of|on)(?=\s+\p{L}{2,}ing\s)/,
);
const SPACE_BEFORE = "(?<![\\s,;:–—])[\\s,;:–—]*";
const TRUE_QUOTE = `[\\s,:]*[${MARKS}'‘]`;

export const EXAMPLE_IN_BRACKETS = new RegExp(
  `\\s*\\((?:(?:${LEAD}|like\\b)[\\s,:]*)?([^)]*)\\)?`,
  "gu",
);
export const EXAMPLE = new RegExp(
  `${SPACE_BEFORE}(?:${LEAD}|${LEAD_HERE})(?!${TRUE_QUOTE})[\\s,:]*(.*?)([.!?]?)$`,
  "u",
);

// An example that only says which details to add: "what you built", "the tools you used"
export const OPEN_EXAMPLE = new RegExp(
  `^(?:${WRITING_VERBS}|a|all|an|any|at|each|every|for|from|how|if|in|it|its|on|one|some|the` +
    "|their|them|to|what|when|where|whether|which|who|whom|whose|why|with|your)\\b",
  "i",
);

// "Say that you led a team" and "a line stating you led a team", but not "Add that line"
const SAYS =
  `(?:${WRITING_VERBS}|clear|fact|out|explaining|mentioning|noting|saying|showing|stating` +
  "|mentions|says|shows|states)";
const PLACE = "(?:\\s+(?:also|at|briefly|clearly|for|here|in|on|there|under)\\b[^,.;]*?)?";
const NO_STATEMENT =
  "(?:app|at|bullet|first|here|in|instead|job|line|number|on|page|part|project|result|role" +
  "|section|sentence|skill|to|too|tool|under|work)\\b";
const STATEMENT = new RegExp(
  `\\b${SAYS}(?:${PLACE}\\s+that\\s+(?!${NO_STATEMENT})|\\s+(?=you\\s))(.+)$`,
  "iu",
);

// "Mention your experience leading teams"
const EXPERIENCE = new RegExp(
  "\\byour (?:[\\p{L}-]+ )?(?:background|experience|expertise|knowledge|work) " +
    "(?:(?:as|at|in|of|on|with) |(?=\\p{L}{2,}ing\\b))" +
    "([^,.;]+?)(?= (?:and|at|by|for|in|on|so|to|under|when)\\b|[,.;]|$)",
  "iu",
);

// "Extend your freelance timeline", but not "Extend this line with the dates"
const LONGER_DATES = new RegExp(
  `\\b(?:${CHANGING_VERBS}) ((?:your|the|this|these) (?:(?!with\\b)[\\w-]+ ){0,3}` +
    "(?:dates?|duration|timeline)\\b)(?! format)",
  "i",
);

// "Clarify the dates to show a full year". These parts are fine: "Add earlier work to reach 1 year"
// and "Add a month and a year to each project".
const NOT_LONGER = "\\b(?:additional|another|any|earlier|other|month and (?:a )?year)\\b";
const AMOUNT = "(?:an?|one|two|three|four|five|six|ten|twelve|several|\\d+\\+?)";
const LONGER_TIME = new RegExp(
  `^(?!.*${NOT_LONGER}).*\\b(?:your |` +
    "(?:add|cover|demonstrat|emphasi[sz]|highlight|includ|indicat|list|match|meet|mention|prov" +
    "|reach|reflect|show|(?<=it )shows|stat|total)(?:e|ing)? (?:[\\p{L}-]+ ){0,4}?)" +
    `(${AMOUNT}[\\s\\p{Pd}]+(?:[\\p{L}-]+ ){0,2}(?:months?|years?)\\b)`,
  "iu",
);

// "Mention the 500 users", but not "Write 2 or 3 lines". honestTips.js checks years such as 2026.
const NOT_COUNTED = "(?:months?|more|new|of|or|other|projects?|small|to|words?|years?)\\b";
const NUMBER = new RegExp(
  `\\b(?:${WRITING_VERBS})\\b[^.]*?(?<![\\p{L}\\p{N}.,+-])(?!(?:19|20)\\d\\d\\b)` +
    `(\\p{Sc}?\\d[\\d.,]*[%+]? (?!${NOT_COUNTED})\\p{L}+)`,
  "iu",
);

export const STATEMENTS = [STATEMENT, EXPERIENCE, LONGER_DATES, LONGER_TIME, NUMBER];

// A statement without a fact: "you can work in a team"
export const OPEN_STATEMENT = /^you (?:are|can|could|enjoy|know|like|understand|want)\b/i;

// "Say that you led the team, if you did"
export const IF_TRUE = new RegExp(
  "\\bif (?:you (?:can|did|do|have|know|used|worked)|so|(?:it|that|this) (?:did|is|was)|true)" +
    "\\b[^,]*$",
  "i",
);

// "Say that you trained 2 people, because this job needs patience"
export const REASON = /,?\s+(?:because|so that)\b/i;
