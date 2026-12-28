import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const adatum = {
  jobTitle: "Frontend Engineer",
  company: "Adatum",
  jobDescription: `Adatum builds the software that 900 small companies use to plan their work. We are looking for a Frontend Engineer for our calendar.

What you do
- Build the calendar in React and keep it fast
- Load and save data with our REST APIs
- Help other developers with code reviews in Git

What you need
- 2 years of experience with web apps
- Very good JavaScript, and TypeScript for all new code
- Very good HTML and CSS
- Unit testing is a part of your daily work
- A degree in computer science or something similar

Nice to have
- You can read designs in Figma
- You have used Next.js
- You know how to start an app with Docker`,
  answer: {
    requirements: [
      mustHave("React", "Build the calendar in React", lines.dashboard),
      mustHave("JavaScript", "Very good JavaScript", lines.skills),
      mustHave("TypeScript", "TypeScript for all new code"),
      mustHave("HTML", "Very good HTML and CSS", lines.figma),
      mustHave("CSS", "Very good HTML and CSS", lines.figma),
      mustHave("unit testing", "Unit testing is a part of your daily work"),
      mustHave("REST APIs", "Load and save data with our REST APIs", lines.api),
      mustHave("Git", "code reviews in Git", lines.bugs),
      niceToHave("Figma", "You can read designs in Figma", lines.figma),
      niceToHave("Next.js", "You have used Next.js"),
      niceToHave("Docker", "You know how to start an app with Docker"),
    ],
    experience: partlyFits("The job asks for 2 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "TypeScript",
        "TypeScript for all new code",
        "Move one part of your dashboard to TypeScript, such as the course table. Then name TypeScript in this line.",
        lines.dashboard,
      ),
      tip(
        "unit testing",
        "Unit testing is a part of your daily work",
        "Write five tests for your REST API with a tool such as Jest. Then add a line about what they check.",
      ),
      tip(
        "2 years of experience",
        "2 years of experience with web apps",
        "Say how many hours a week you worked for this shop. It shows how much your year there counts.",
        lines.work,
      ),
      tip(
        "React",
        "Build the calendar in React",
        "Say what the students do on this dashboard. This team builds a calendar, so everything about dates and plans helps.",
        lines.dashboard,
      ),
    ],
  },
};
