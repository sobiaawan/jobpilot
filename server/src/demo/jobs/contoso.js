import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const contoso = {
  jobTitle: "Full-stack Developer",
  company: "Contoso",
  jobDescription: `Contoso makes a booking app for 3,000 hairdressers. We are looking for a Full-stack Developer who likes to build a feature from the first idea to the last test.

What you do
- Build new features with React and Node.js
- Plan tables and write queries in PostgreSQL
- Look after the features that you built

What you need
- 3 years of experience with web development
- All our code is in TypeScript, so you know it well
- You use Docker to run the app on your computer
- You write unit tests for your features
- A degree in computer science or something similar

Nice to have
- You care about accessibility
- You have worked with AWS
- You have tried GraphQL`,
  answer: {
    requirements: [
      mustHave("React", "Build new features with React and Node.js", lines.dashboard),
      mustHave("Node.js", "Build new features with React and Node.js", lines.api),
      mustHave("PostgreSQL", "write queries in PostgreSQL", lines.database),
      mustHave("TypeScript", "All our code is in TypeScript"),
      mustHave("Docker", "You use Docker to run the app"),
      mustHave("unit testing", "You write unit tests for your features"),
      niceToHave("accessibility", "You care about accessibility", lines.accessible),
      niceToHave("AWS", "You have worked with AWS"),
      niceToHave("GraphQL", "You have tried GraphQL"),
    ],
    experience: partlyFits("The job asks for 3 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "TypeScript",
        "All our code is in TypeScript",
        "Rewrite your Course finder in TypeScript, page by page. It helps most here, because all their code uses it. Then add TypeScript to that project.",
      ),
      tip(
        "unit testing",
        "You write unit tests for your features",
        "Write tests for the 12 routes of your API. Then say in this line that they are tested.",
        lines.api,
      ),
      tip(
        "Docker",
        "You use Docker to run the app",
        "Put your Course finder into a Docker container. Then add a line that says how others can start it.",
      ),
      tip(
        "3 years of experience",
        "3 years of experience with web development",
        "Say that you looked after this shop for months, if you did. This team wants people who stay with their features.",
        lines.bugs,
      ),
    ],
  },
};
