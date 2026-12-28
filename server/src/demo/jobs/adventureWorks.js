import { fits, mustHave, niceToHave, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const adventureWorks = {
  jobTitle: "Junior Frontend Developer",
  company: "Adventure Works",
  jobDescription: `Adventure Works sells bikes and tents. We are building a new online shop, and we are looking for a Junior Frontend Developer to help us.

What you do
- Build the pages of our new shop in React
- Make them look good on phones and tablets
- Talk to our customers and find out what they need

What you need
- First projects with React and JavaScript, at work or at university
- Good HTML and CSS
- You know responsive design
- You use Git
- A degree in computer science, finished or nearly finished

Nice to have
- You can work with designs in Figma
- First steps with TypeScript
- You have used Tailwind CSS`,
  answer: {
    requirements: [
      mustHave("React", "First projects with React and JavaScript", lines.dashboard),
      mustHave("JavaScript", "First projects with React and JavaScript", lines.skills),
      mustHave("HTML", "Good HTML and CSS", lines.figma),
      mustHave("CSS", "Good HTML and CSS", lines.figma),
      mustHave("responsive design", "You know responsive design", lines.responsive),
      mustHave("Git", "You use Git", lines.bugs),
      niceToHave("Figma", "You can work with designs in Figma", lines.figma),
      niceToHave("TypeScript", "First steps with TypeScript"),
      niceToHave("Tailwind CSS", "You have used Tailwind CSS"),
    ],
    experience: fits("Your projects and freelance work are enough here."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "React",
        "First projects with React and JavaScript",
        "Move the Course finder to the top of your resume, because it shows React in use.",
        lines.dashboard,
      ),
      tip(
        "online shops",
        "Build the pages of our new shop in React",
        "Say what this shop sold and which pages you worked on. This team is building a shop too.",
        lines.bugs,
      ),
      tip(
        "TypeScript",
        "First steps with TypeScript",
        "Rewrite one small part of your dashboard in TypeScript. Then add TypeScript to that project.",
      ),
      tip(
        "Tailwind CSS",
        "You have used Tailwind CSS",
        "Build one page of your Course finder with Tailwind CSS. Then add a line about it.",
      ),
    ],
  },
};
