import { fits, mustHave, niceToHave, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const fabrikam = {
  jobTitle: "React Developer",
  company: "Fabrikam",
  jobDescription: `Fabrikam makes software for furniture shops. Our room planner shows people a new sofa in their own living room before they buy it. We are looking for a React Developer for this planner.

What you do
- Build new pages and components in React
- Connect them to our REST APIs
- Review the code of your team in Git

What you need
- 1 year of experience as a web developer
- Very good React, JavaScript, HTML and CSS
- You write TypeScript with confidence
- A degree in computer science or something similar

Nice to have
- You can work with designs in Figma
- You know GraphQL
- You have worked with Docker`,
  answer: {
    requirements: [
      mustHave("React", "Very good React", lines.dashboard),
      mustHave("JavaScript", "Very good React, JavaScript", lines.skills),
      mustHave("HTML", "HTML and CSS", lines.figma),
      mustHave("CSS", "HTML and CSS", lines.figma),
      mustHave("TypeScript", "You write TypeScript with confidence"),
      mustHave("REST APIs", "Connect them to our REST APIs", lines.api),
      mustHave("Git", "Review the code of your team in Git", lines.bugs),
      niceToHave("Figma", "You can work with designs in Figma", lines.figma),
      niceToHave("GraphQL", "You know GraphQL"),
      niceToHave("Docker", "You have worked with Docker"),
    ],
    experience: fits("The job asks for 1 year. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "TypeScript",
        "You write TypeScript with confidence",
        "Rewrite one page of your Course finder in TypeScript. Then add TypeScript to that project and to your skills.",
      ),
      tip(
        "JavaScript",
        "Very good React, JavaScript",
        "JavaScript is only in your list of skills. Say in this line which part of the shop you fixed with it.",
        lines.bugs,
      ),
      tip(
        "REST APIs",
        "Connect them to our REST APIs",
        "If your React dashboard gets its data from this API, say so. That is exactly what this team does.",
        lines.api,
      ),
      tip(
        "Docker",
        "You have worked with Docker",
        "Put your Course finder into a Docker container, so that others can start it with one command. Then add a line about it.",
      ),
    ],
  },
};
