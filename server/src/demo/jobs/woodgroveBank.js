import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const woodgroveBank = {
  jobTitle: "Frontend Developer",
  company: "Woodgrove Bank",
  jobDescription: `More than 300,000 people do their banking with Woodgrove Bank. We are looking for a Frontend Developer for our new online bank.

What you do
- Build pages in React that load their data from our REST APIs
- Make sure that every customer can use them, also with a screen reader
- Test your work before it goes online

What you need
- 2 years of experience with web development
- Strong JavaScript, HTML and CSS
- You write TypeScript
- You know how to make pages accessible
- You write unit tests for your own code
- A degree in computer science or training in IT

Nice to have
- You have worked with designers in Figma`,
  answer: {
    requirements: [
      mustHave("React", "Build pages in React", lines.dashboard),
      mustHave("JavaScript", "Strong JavaScript, HTML and CSS", lines.skills),
      mustHave("HTML", "HTML and CSS", lines.figma),
      mustHave("CSS", "HTML and CSS", lines.figma),
      mustHave("TypeScript", "You write TypeScript"),
      mustHave("accessibility", "You know how to make pages accessible", lines.accessible),
      mustHave("unit testing", "You write unit tests for your own code"),
      mustHave("REST APIs", "load their data from our REST APIs", lines.api),
      niceToHave("Figma", "You have worked with designers in Figma", lines.figma),
    ],
    experience: partlyFits("The job asks for 2 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "unit testing",
        "You write unit tests for your own code",
        "Write tests for the forms of your dashboard with a tool such as Vitest. Then add a line about what they check.",
      ),
      tip(
        "TypeScript",
        "You write TypeScript",
        "Rewrite the course table of your dashboard in TypeScript. Then add TypeScript to that project and to your skills.",
      ),
      tip(
        "accessibility",
        "You know how to make pages accessible",
        "Move this line to the top of your project. The bank asks for it, and few resumes can show it.",
        lines.accessible,
      ),
      tip(
        "2 years of experience",
        "2 years of experience with web development",
        "Say what kind of shop this was, and how many people bought something there.",
        lines.bugs,
      ),
    ],
  },
};
