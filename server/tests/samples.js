// A made-up resume and job post, and a good AI answer for them

export const resumeText = `Sam Sample
sam.sample@example.com | +1 555 010 0199 | github.com/sam-sample
Skills
JS, HTML, CSS, Git
Projects
• Built a React dashboard used by 200 students
• Turned 14 Figma screens into HTML and CSS pages
• Wrote a REST API in Node.js with 12 routes for courses
and grades
Experience
Freelance web developer, Adatum, 2025 – 2026
Education
BSc Computer Science, 2022 – 2026`;

export const jobDescription = `Northwind is looking for a Frontend Developer to join our web team.
What you need
- 2 years of experience with React and modern JavaScript
- Experience with REST APIs and Docker
- A degree in computer science
Nice to have
- Figma and TypeScript
Questions? Write to jobs@northwind.example.com or call +1 555 010 0123.`;

export const job = { userName: "Sam Sample", jobTitle: "Frontend Developer", jobDescription };

function requirement(skill, job_phrase, resume_line, importance = "must_have") {
  return { skill, importance, job_phrase, resume_line };
}

function tip(asks_for, job_phrase, resume_line = "") {
  const advice = resume_line
    ? `Show more ${asks_for}.`
    : `Use ${asks_for} in a project. Then add a line about it.`;
  return { asks_for, job_phrase, resume_line, advice };
}

export const goodAnswer = {
  requirements: [
    requirement("React", "experience with React", "Built a React dashboard used by 200 students"),
    requirement("JavaScript", "modern JavaScript", "JS, HTML, CSS, Git"),
    requirement(
      "REST APIs",
      "Experience with REST APIs",
      "Wrote a REST API in Node.js with 12 routes for courses and grades",
    ),
    requirement("Docker", "REST APIs and Docker", ""),
    requirement(
      "Figma",
      "Figma and TypeScript",
      "Turned 14 Figma screens into HTML and CSS pages",
      "nice_to_have",
    ),
    requirement("TypeScript", "Figma and TypeScript", "", "nice_to_have"),
  ],
  experience: { fit: "partly_fits", reason: "The job asks for 2 years. Your resume shows 1." },
  education: { fit: "fits", reason: "Your degree fits" },
  tips: [
    tip("Docker", "REST APIs and Docker"),
    tip("TypeScript", "Figma and TypeScript"),
    tip("React", "experience with React", "Built a React dashboard used by 200 students"),
  ],
};

// A copy of the good answer with some requirements changed, by skill name
export function changeSkills(changes) {
  const requirements = goodAnswer.requirements.map((item) => ({ ...item, ...changes[item.skill] }));
  return { ...goodAnswer, requirements };
}

// A result as it is in the database
export const savedJob = {
  jobTitle: "Frontend Developer",
  company: "Northwind",
  jobDescription,
  matchScore: 68,
  scoreReason: "You prove 1 of the 2 must-have skills. The main gap is Docker.",
  scoreBreakdown: [
    { name: "Must have", points: 68, maxPoints: 100, reason: "1 of 2 skills proven" },
  ],
  matchedSkills: [
    { name: "Git", importance: "must_have", resumeLine: "JS, HTML, CSS, Git", isOnlyListed: true },
  ],
  missingSkills: [{ name: "Docker", importance: "must_have" }],
  tips: [{ requirement: "Docker", advice: "Put your API in a container.", resumeLine: null }],
};
