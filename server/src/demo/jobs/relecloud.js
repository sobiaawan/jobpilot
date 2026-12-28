import { doesNotFit, fits, mustHave, niceToHave, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const relecloud = {
  jobTitle: "DevOps Engineer",
  company: "Relecloud",
  jobDescription: `Relecloud runs the servers of 400 online shops. We are looking for a DevOps Engineer who keeps them up, day and night.

What you do
- Run our Kubernetes systems on AWS
- Improve our CI/CD, so that shops can publish a change in minutes
- Find out why something broke, and make sure that it doesn't happen again

What you need
- 3 years of experience in running servers
- Strong Linux
- You know Docker and Terraform well
- You keep everything in Git, also the settings of a server
- A degree in computer science or training in IT

Nice to have
- You write small tools in Python
- You can look after a PostgreSQL database`,
  answer: {
    requirements: [
      mustHave("Kubernetes", "Run our Kubernetes systems on AWS"),
      mustHave("AWS", "Run our Kubernetes systems on AWS"),
      mustHave("CI/CD", "Improve our CI/CD"),
      mustHave("Linux", "Strong Linux"),
      mustHave("Docker", "You know Docker and Terraform well"),
      mustHave("Terraform", "You know Docker and Terraform well"),
      mustHave("Git", "You keep everything in Git", lines.bugs),
      niceToHave("Python", "You write small tools in Python"),
      niceToHave("PostgreSQL", "You can look after a PostgreSQL database", lines.database),
    ],
    experience: doesNotFit("The job asks for 3 years of running servers."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "3 years of experience",
        "3 years of experience in running servers",
        "This job is several steps away. A web team that runs its own servers is a good place to learn this first.",
      ),
      tip(
        "Docker",
        "You know Docker and Terraform well",
        "Put your Course finder into a Docker container. Most of the other skills here build on that. Then add a line about it.",
      ),
      tip(
        "CI/CD",
        "Improve our CI/CD",
        "Let GitHub test and publish your Course finder after every change. Then add a line about it.",
      ),
      tip(
        "PostgreSQL",
        "You can look after a PostgreSQL database",
        "If you make backups of this database, say how, and how fast you can bring it back.",
        lines.database,
      ),
    ],
  },
};
