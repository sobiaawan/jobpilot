import { fits, mustHave, niceToHave, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const lucernePublishing = {
  jobTitle: "Junior Web Developer",
  company: "Lucerne Publishing",
  jobDescription: `Lucerne Publishing has made books for children since 1962, and 90,000 families visit our websites every month. We are looking for a Junior Web Developer.

What you do
- Keep our 12 websites up to date
- Build pages and small games for new books
- Learn from two developers who know our websites well

What you need
- First experience with websites, also from your studies
- Good HTML and CSS
- The basics of JavaScript
- You have tried PHP and MySQL
- A degree or training in IT

Nice to have
- You have used React
- You know what unit tests are good for`,
  answer: {
    requirements: [
      mustHave("HTML", "Good HTML and CSS", lines.figma),
      mustHave("CSS", "Good HTML and CSS", lines.figma),
      mustHave("JavaScript", "The basics of JavaScript", lines.skills),
      mustHave("PHP", "You have tried PHP and MySQL"),
      mustHave("MySQL", "You have tried PHP and MySQL"),
      niceToHave("React", "You have used React", lines.dashboard),
      niceToHave("unit testing", "You know what unit tests are good for"),
    ],
    experience: fits("A year of freelance work is enough here."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "PHP and MySQL",
        "You have tried PHP and MySQL",
        "Build a small page in PHP that shows a list of books from a MySQL database. Then add it to your projects.",
      ),
      tip(
        "HTML and CSS",
        "Good HTML and CSS",
        "Say what kind of pages these were, such as a start page or a product page. This team builds many small pages.",
        lines.figma,
      ),
      tip(
        "JavaScript",
        "The basics of JavaScript",
        "JavaScript is only in your list of skills. Say in this line what you fixed with it.",
        lines.bugs,
      ),
      tip(
        "unit testing",
        "You know what unit tests are good for",
        "Write three tests for your REST API. Then add a line about what they check.",
      ),
    ],
  },
};
