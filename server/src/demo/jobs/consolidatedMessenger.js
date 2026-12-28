import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const consolidatedMessenger = {
  jobTitle: "Backend Developer",
  company: "Consolidated Messenger",
  jobDescription: `Consolidated Messenger brings 3 million parcels a year to the right door. We are looking for a Backend Developer for the team that knows where each parcel is.

What you do
- Build and run the REST APIs for our drivers and customers
- Plan tables and write queries in PostgreSQL
- Keep everything fast in the busy weeks before the holidays

What you need
- 3 years of experience in backend development
- Strong Node.js
- You work with Docker every day
- Experience with Redis and RabbitMQ
- You use Git and like code reviews
- A degree in computer science

Nice to have
- You have worked with AWS
- You know how to plan load tests`,
  answer: {
    requirements: [
      mustHave("Node.js", "Strong Node.js", lines.api),
      mustHave("REST APIs", "Build and run the REST APIs", lines.api),
      mustHave("PostgreSQL", "write queries in PostgreSQL", lines.database),
      mustHave("Docker", "You work with Docker every day"),
      mustHave("Redis", "Experience with Redis and RabbitMQ"),
      mustHave("RabbitMQ", "Experience with Redis and RabbitMQ"),
      mustHave("Git", "You use Git", lines.bugs),
      niceToHave("AWS", "You have worked with AWS"),
      niceToHave("load testing", "You know how to plan load tests"),
    ],
    experience: partlyFits("The job asks for 3 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "Docker",
        "You work with Docker every day",
        "Put your Course finder and its database into Docker containers. Then add a line about how you start both with one command.",
      ),
      tip(
        "Redis",
        "Experience with Redis and RabbitMQ",
        "Let your API keep the most popular courses in Redis. Then add a line about how much faster it got.",
      ),
      tip(
        "Node.js",
        "Strong Node.js",
        "Say how many people use this API, or how many requests it answers in a day.",
        lines.api,
      ),
      tip(
        "PostgreSQL",
        "write queries in PostgreSQL",
        "Name one slow query that you made faster, or one table that was hard to plan.",
        lines.database,
      ),
    ],
  },
};
