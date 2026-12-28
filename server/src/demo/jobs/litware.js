import { fits, mustHave, niceToHave, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const litware = {
  jobTitle: "UI Developer",
  company: "Litware",
  jobDescription: `Litware makes a budget app that 40,000 people use every month. We are looking for a UI Developer who cares about small details.

What you do
- Turn designs from Figma into pages
- Build and improve our shared components in React
- Make our app easy to use for everyone

What you need
- 1 year of experience in web development, also as a freelancer
- Very good HTML, CSS and JavaScript
- You write your styles in Sass
- You build responsive pages that work on every screen
- You know the rules for accessibility
- A degree in computer science, design or something similar

Nice to have
- You have worked with Storybook
- You like to build CSS animations`,
  answer: {
    requirements: [
      mustHave("HTML", "Very good HTML, CSS and JavaScript", lines.figma),
      mustHave("CSS", "Very good HTML, CSS and JavaScript", lines.figma),
      mustHave("JavaScript", "CSS and JavaScript", lines.skills),
      mustHave("Sass", "You write your styles in Sass"),
      mustHave("responsive design", "You build responsive pages", lines.responsive),
      mustHave("accessibility", "You know the rules for accessibility", lines.accessible),
      mustHave("React", "our shared components in React", lines.dashboard),
      mustHave("Figma", "Turn designs from Figma into pages", lines.figma),
      niceToHave("Storybook", "You have worked with Storybook"),
      niceToHave("CSS animations", "You like to build CSS animations"),
    ],
    experience: fits("The job asks for 1 year. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "Sass",
        "You write your styles in Sass",
        "Write the styles of your course list in Sass. Then add Sass to that project and to your skills.",
      ),
      tip(
        "accessibility",
        "You know the rules for accessibility",
        "Name the screen reader you tested with, and one problem that you fixed. This team wants an app that works for everyone.",
        lines.accessible,
      ),
      tip(
        "Storybook",
        "You have worked with Storybook",
        "Put three parts of your dashboard into Storybook, such as a button, a table and a menu. Then add a line about it.",
      ),
      tip(
        "responsive design",
        "You build responsive pages",
        "Say how many pages you rebuilt, and on which phones and tablets you tested them.",
        lines.responsive,
      ),
    ],
  },
};
