import { fits, mustHave, niceToHave, partlyFits, tip } from "../answerParts.js";
import { lines } from "../resume.js";

export const wingtipToys = {
  jobTitle: "Web Developer",
  company: "Wingtip Toys",
  jobDescription: `Wingtip Toys has sold wooden toys online since 2009. We are looking for a Web Developer who takes care of our shop.

What you do
- Build new pages for our online shop
- Fix bugs and keep the shop fast
- Work together with our two designers

What you need
- 2 years of experience with websites or online shops
- Strong HTML, CSS and JavaScript
- You have built pages in WordPress
- You know responsive design, because most people visit us with a phone
- You use Git every day
- A degree or training in web development or computer science

Nice to have
- First experience with React
- You can work with designs in Figma
- You know the basics of SEO`,
  answer: {
    requirements: [
      mustHave("HTML", "Strong HTML, CSS and JavaScript", lines.figma),
      mustHave("CSS", "Strong HTML, CSS and JavaScript", lines.figma),
      mustHave("JavaScript", "CSS and JavaScript", lines.skills),
      mustHave("WordPress", "You have built pages in WordPress"),
      mustHave("responsive design", "You know responsive design", lines.responsive),
      mustHave("Git", "You use Git every day", lines.bugs),
      niceToHave("React", "First experience with React", lines.dashboard),
      niceToHave("Figma", "You can work with designs in Figma", lines.figma),
      niceToHave("SEO", "You know the basics of SEO"),
    ],
    experience: partlyFits("The job asks for 2 years. Your resume shows 1."),
    education: fits("Your degree fits"),
    tips: [
      tip(
        "WordPress",
        "You have built pages in WordPress",
        "Build a small shop with three products in WordPress. Then add it to your projects.",
      ),
      tip(
        "2 years of experience",
        "2 years of experience with websites or online shops",
        "Say what you built for this shop, and not only what you fixed. That makes your year there count for more.",
        lines.bugs,
      ),
      tip(
        "responsive design",
        "You know responsive design",
        "Say which phones you tested, and how many students open the page on one. Most people visit this shop with a phone.",
        lines.responsive,
      ),
      tip(
        "SEO",
        "You know the basics of SEO",
        "Give every page of your Course finder a clear title and description for search engines. Then add a line about it.",
      ),
    ],
  },
};
