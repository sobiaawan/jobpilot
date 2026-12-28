import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const vanArsdel = {
  jobTitle: "Software Engineer",
  company: "VanArsdel",
  jobDescription: `VanArsdel builds lifts for tall buildings. Our software tells 5,000 lifts where to go next. We are looking for a Software Engineer.

What you do
- Write services in Java that run day and night
- Build REST APIs for our repair teams
- Find out why a lift stopped, with the help of SQL

What you need
- 3 years of experience in software development
- Very good Java, and experience with microservices
- You use Docker and Git
- You write unit tests for all your code
- A degree in computer science or engineering

Nice to have
- You have tried Kotlin
- You know Angular`,
  answer: {
    requirements: [
      mustHave("Java", "Very good Java"),
      mustHave("microservices", "experience with microservices"),
      mustHave("REST APIs", "Build REST APIs for our repair teams", lines.api),
      mustHave("SQL", "with the help of SQL", lines.database),
      mustHave("Docker", "You use Docker and Git"),
      mustHave("Git", "You use Docker and Git", lines.bugs),
      mustHave("unit testing", "You write unit tests for all your code"),
      niceToHave("Kotlin", "You have tried Kotlin"),
      niceToHave("Angular", "You know Angular"),
    ],
    experience: partlyFits("The job asks for 3 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "Java",
        "Very good Java",
        "Build a small REST API in Java, with the same routes as your Course finder. Then add it to your projects.",
      ),
      tip(
        "unit testing",
        "You write unit tests for all your code",
        "Write tests for your API, because this team has them for all its code. Then add a line about it.",
      ),
      tip(
        "SQL",
        "with the help of SQL",
        "Name one question that you answered with SQL here, because this team uses it to find problems.",
        lines.database,
      ),
      tip(
        "Docker",
        "You use Docker and Git",
        "Run your Course finder in a Docker container. Then add a line about it.",
      ),
    ],
  },
};
