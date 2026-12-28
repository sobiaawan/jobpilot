// The made-up resume of every demo. The prepared answers use these lines word for word.
export const lines = {
  skills: "JavaScript, React, HTML, CSS, Node.js, Express, PostgreSQL, Git, Figma",
  dashboard: "Built a React dashboard used by 200 students",
  api: "Wrote a REST API in Node.js with 12 routes for courses and grades",
  responsive: "Rebuilt the course list as a responsive page for phones and tablets",
  database: "Stored courses and grades in a PostgreSQL database with 8 tables",
  accessible: "Made every page work with only a keyboard and with a screen reader",
  work: "Freelance web developer, Fourth Coffee, 2025 – 2026",
  figma: "Turned 14 Figma screens into HTML and CSS pages",
  bugs: "Fixed 30 bugs in an online shop and kept every change in Git",
};

export const resume = {
  name: "Sam Sample",
  fileName: "sam-sample-resume.pdf",
  text: `Sam Sample
Frontend Developer
sam.sample@example.com | +1 555 010 0199

Skills
${lines.skills}

Projects
Course finder, 2026
• ${lines.dashboard}
• ${lines.api}
• ${lines.responsive}
• ${lines.database}
• ${lines.accessible}

Experience
${lines.work}
• ${lines.figma}
• ${lines.bugs}

Education
BSc Computer Science, 2022 – 2026`,
};
