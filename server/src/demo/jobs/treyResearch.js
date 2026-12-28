import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const treyResearch = {
  jobTitle: "Full-stack Developer",
  company: "Trey Research",
  jobDescription: `Trey Research studies how cities use water. Our web app shows the numbers of 60 cities. We are looking for a Full-stack Developer for this app.

What you do
- Build pages in React, and the REST APIs behind them
- Store and read data in PostgreSQL
- Improve how we test and publish our app

What you need
- 3 years of experience with web apps
- You write TypeScript on the page and on the server, with Node.js
- You use Docker for your daily work
- Experience with CI/CD
- You write end-to-end tests
- A degree in computer science or in a natural science

Nice to have
- You have published an app on AWS
- You have made charts with D3
- You can work with designs in Figma`,
  answer: {
    requirements: [
      mustHave("React", "Build pages in React", lines.dashboard),
      mustHave("REST APIs", "the REST APIs behind them", lines.api),
      mustHave("PostgreSQL", "Store and read data in PostgreSQL", lines.database),
      mustHave("Node.js", "on the server, with Node.js", lines.api),
      mustHave("TypeScript", "You write TypeScript on the page and on the server"),
      mustHave("Docker", "You use Docker for your daily work"),
      mustHave("CI/CD", "Experience with CI/CD"),
      mustHave("end-to-end testing", "You write end-to-end tests"),
      niceToHave("AWS", "You have published an app on AWS"),
      niceToHave("D3", "You have made charts with D3"),
      niceToHave("Figma", "You can work with designs in Figma", lines.figma),
    ],
    experience: partlyFits("The job asks for 3 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "TypeScript",
        "You write TypeScript on the page and on the server",
        "Rewrite your API in TypeScript, one route at a time. Then name TypeScript in this line.",
        lines.api,
      ),
      tip(
        "Docker",
        "You use Docker for your daily work",
        "Put your Course finder and its database into Docker containers. Then add a line about it.",
      ),
      tip(
        "CI/CD",
        "Experience with CI/CD",
        "Let GitHub test and publish your Course finder after every change. Then add a line about it.",
      ),
      tip(
        "End-to-end testing",
        "You write end-to-end tests",
        "Write one test that logs in and opens a course, with a tool such as Playwright. Then add it to that project.",
      ),
    ],
  },
};
