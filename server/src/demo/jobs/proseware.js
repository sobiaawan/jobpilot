import { mustHave, niceToHave, notAsked, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const proseware = {
  jobTitle: "JavaScript Developer",
  company: "Proseware",
  jobDescription: `Proseware makes a chat app for hospitals. We are looking for a JavaScript Developer who likes to work on the pages and on the server.

What you do
- Build new features in JavaScript, from the page to the database
- Improve our pages in React
- Keep every message safe and fast

What you need
- 2 years of experience with JavaScript
- You know Node.js and Express well
- You can write queries for PostgreSQL
- You run and test your work in Docker

Nice to have
- Experience with GraphQL
- You have built something with WebSockets`,
  answer: {
    requirements: [
      mustHave("JavaScript", "Build new features in JavaScript", lines.skills),
      mustHave("Node.js", "You know Node.js and Express well", lines.api),
      mustHave("Express", "You know Node.js and Express well", lines.skills),
      mustHave("React", "Improve our pages in React", lines.dashboard),
      mustHave("PostgreSQL", "You can write queries for PostgreSQL", lines.database),
      mustHave("Docker", "You run and test your work in Docker"),
      niceToHave("GraphQL", "Experience with GraphQL"),
      niceToHave("WebSockets", "You have built something with WebSockets"),
    ],
    experience: partlyFits("The job asks for 2 years. Your resume shows 1."),
    education: notAsked,
    tips: [
      tip(
        "Docker",
        "You run and test your work in Docker",
        "Put your Course finder into a Docker container. Then add a line that says how others can start it.",
      ),
      tip(
        "Express",
        "You know Node.js and Express well",
        "Express is only in your list of skills. If you wrote this API with it, name it in this line.",
        lines.api,
      ),
      tip(
        "2 years of experience",
        "2 years of experience with JavaScript",
        "If you used JavaScript in other projects, also at university, list them with their dates.",
      ),
      tip(
        "WebSockets",
        "You have built something with WebSockets",
        "Use WebSockets to show new grades on your dashboard right away. Then add a line about it.",
      ),
    ],
  },
};
