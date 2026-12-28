import { fits, mustHave, niceToHave, notAsked, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const northwind = {
  jobTitle: "Frontend Developer",
  company: "Northwind",
  jobDescription: `Northwind brings food from small farms to 2,000 shops. We are looking for a Frontend Developer to join our web team.

What you do
- Build the pages where shops place their orders
- Turn designs from Figma into responsive pages
- Talk to the shops and find out what slows them down

What you need
- 1 year of experience with React and modern JavaScript
- Experience with REST APIs

Nice to have
- TypeScript
- Unit testing`,
  answer: {
    requirements: [
      mustHave("React", "experience with React", lines.dashboard),
      mustHave("JavaScript", "modern JavaScript", lines.skills),
      mustHave("REST APIs", "Experience with REST APIs", lines.api),
      mustHave("Figma", "Turn designs from Figma into responsive pages", lines.figma),
      mustHave("responsive design", "responsive pages", lines.responsive),
      niceToHave("TypeScript", "TypeScript"),
      niceToHave("unit testing", "Unit testing"),
    ],
    experience: fits("The job asks for 1 year. Your resume shows 1."),
    education: notAsked,
    tips: [
      tip(
        "modern JavaScript",
        "modern JavaScript",
        "JavaScript is only in your list of skills. Say in this line which part of the shop you fixed with it.",
        lines.bugs,
      ),
      tip(
        "TypeScript",
        "TypeScript",
        "Rewrite one page of your dashboard in TypeScript. Then add TypeScript to that project and to your skills.",
      ),
      tip(
        "React",
        "experience with React",
        "Say how often the students use this dashboard. This team builds pages that shops need every day.",
        lines.dashboard,
      ),
      tip(
        "unit testing",
        "Unit testing",
        "Write five tests for your REST API. Then add a line about what they check.",
      ),
    ],
  },
};
