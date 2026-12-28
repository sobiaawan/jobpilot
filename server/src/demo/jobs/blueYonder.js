import { doesNotFit, fits, mustHave, niceToHave, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const blueYonder = {
  jobTitle: "Cloud Engineer",
  company: "Blue Yonder Airlines",
  jobDescription: `Blue Yonder Airlines flies to 70 cities. Our booking system runs in the cloud, and we are looking for a Cloud Engineer who keeps it in the air.

What you do
- Run our booking system on AWS
- Describe our servers as code with Terraform, and keep that code in Git
- Be on call one week in every six

What you need
- 4 years of experience with cloud systems
- Strong knowledge of Linux
- You have run Docker and Kubernetes for many users
- A degree in computer science or training in IT

Nice to have
- You write small tools in Python
- You have set up Grafana`,
  answer: {
    requirements: [
      mustHave("AWS", "Run our booking system on AWS"),
      mustHave("Terraform", "Describe our servers as code with Terraform"),
      mustHave("Git", "keep that code in Git", lines.bugs),
      mustHave("Linux", "Strong knowledge of Linux"),
      mustHave("Docker", "You have run Docker and Kubernetes"),
      mustHave("Kubernetes", "You have run Docker and Kubernetes"),
      niceToHave("Python", "You write small tools in Python"),
      niceToHave("Grafana", "You have set up Grafana"),
    ],
    experience: doesNotFit("The job asks for 4 years with cloud systems."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "4 years of experience",
        "4 years of experience with cloud systems",
        "This job is several steps away. A junior cloud job, or a web team that runs its own servers, fits your resume better.",
      ),
      tip(
        "AWS",
        "Run our booking system on AWS",
        "Publish your Course finder on a small AWS server. Then add a line about how you set it up.",
      ),
      tip(
        "Docker",
        "You have run Docker and Kubernetes",
        "Put your Course finder into a Docker container, because Kubernetes builds on that. Then add a line about it.",
      ),
      tip(
        "Linux",
        "Strong knowledge of Linux",
        "Set up a small Linux server for your Course finder, with updates and backups. Then add it to that project.",
      ),
    ],
  },
};
