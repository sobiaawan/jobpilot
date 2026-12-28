import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { matchResume } from "../src/lib/matchResume.js";
import { pretendGemini, resetAis } from "./pretendAi.js";
import { changeSkills, goodAnswer, job, jobDescription, resumeText } from "./samples.js";

const match = (changes) => matchResume({ ...job, resumeText, ...changes });
const getNames = (skills) => skills.map(({ name }) => name);

beforeEach(() => {
  resetAis();
  jest.spyOn(console, "warn").mockImplementation(() => {});
});

describe("a good answer", () => {
  test("becomes a score, skills with proof, and tips", async () => {
    pretendGemini.answers(goodAnswer);

    expect(await match()).toEqual({
      matchScore: 68,
      scoreReason:
        "You prove 3 of the 4 must-have skills. The main gaps are experience, Docker and TypeScript.",
      scoreBreakdown: expect.any(Array),
      matchedSkills: [
        {
          name: "React",
          importance: "must_have",
          resumeLine: "Built a React dashboard used by 200 students",
          isOnlyListed: false,
        },
        {
          name: "JavaScript",
          importance: "must_have",
          resumeLine: "JS, HTML, CSS, Git",
          isOnlyListed: true,
        },
        {
          name: "REST APIs",
          importance: "must_have",
          resumeLine: "Wrote a REST API in Node.js with 12 routes for courses and grades",
          isOnlyListed: false,
        },
        {
          name: "Figma",
          importance: "nice_to_have",
          resumeLine: "Turned 14 Figma screens into HTML and CSS pages",
          isOnlyListed: false,
        },
      ],
      missingSkills: [
        { name: "Docker", importance: "must_have" },
        { name: "TypeScript", importance: "nice_to_have" },
      ],
      tips: [
        {
          requirement: "Docker",
          advice: "Use Docker in a project. Then add a line about it.",
          resumeLine: null,
        },
        {
          requirement: "TypeScript",
          advice: "Use TypeScript in a project. Then add a line about it.",
          resumeLine: null,
        },
        {
          requirement: "React",
          advice: "Show more React.",
          resumeLine: "Built a React dashboard used by 200 students",
        },
      ],
    });
    expect(pretendGemini.sentRequests).toHaveLength(1);
  });

  test("is asked for without personal details, and Google is told not to store it", async () => {
    pretendGemini.answers(goodAnswer);
    await match();

    const [request] = pretendGemini.sentRequests;
    expect(request.store).toBe(false);
    expect(request.input).toContain("Built a React dashboard used by 200 students");
    expect(request.input).toContain("2 years of experience with React and modern JavaScript");
    expect(request.input).not.toMatch(/sam|sample|@|555|github\.com/i);
  });
});

describe("proof from the resume", () => {
  test("shows the full line, even if the AI copied a part with other capitals and spaces", async () => {
    pretendGemini.answers(changeSkills({ React: { resume_line: "built a REACT  dashboard" } }));

    const { matchedSkills } = await match();
    expect(matchedSkills[0].resumeLine).toBe("Built a React dashboard used by 200 students");
    expect(pretendGemini.sentRequests).toHaveLength(1);
  });

  test("an invented line never counts", async () => {
    const answer = changeSkills({ Docker: { resume_line: "Ran 40 Docker containers at Contoso" } });
    pretendGemini.answers(answer);
    pretendGemini.answers(answer);

    const { matchedSkills, missingSkills } = await match();
    expect(getNames(matchedSkills)).not.toContain("Docker");
    expect(getNames(missingSkills)).toContain("Docker");
  });

  test("a skill in the resume is found even if the AI says it is missing", async () => {
    pretendGemini.answers(changeSkills({ JavaScript: { resume_line: "" } }));

    const { matchedSkills } = await match();
    expect(matchedSkills).toContainEqual({
      name: "JavaScript",
      importance: "must_have",
      resumeLine: "JS, HTML, CSS, Git",
      isOnlyListed: true,
    });
    expect(pretendGemini.sentRequests).toHaveLength(1);
  });

  test("a line that shows the skill in use is chosen over the skills list", async () => {
    const css = {
      skill: "CSS",
      importance: "must_have",
      job_phrase: "clean CSS",
      resume_line: "JS, HTML, CSS, Git",
    };
    pretendGemini.answers({ ...goodAnswer, requirements: [...goodAnswer.requirements, css] });

    const { matchedSkills } = await match({ jobDescription: `${jobDescription}\nYou write clean CSS` });
    expect(matchedSkills.find(({ name }) => name === "CSS")).toMatchObject({
      resumeLine: "Turned 14 Figma screens into HTML and CSS pages",
      isOnlyListed: false,
    });
  });

  test("a skill that the AI lists under two names counts once", async () => {
    const [, javaScript] = goodAnswer.requirements;
    const requirements = [...goodAnswer.requirements, { ...javaScript, skill: "JS" }];
    pretendGemini.answers({ ...goodAnswer, requirements });

    const { matchedSkills } = await match();
    expect(getNames(matchedSkills)).toEqual(["React", "JavaScript", "REST APIs", "Figma"]);
  });

  test("a skill that the job doesn't ask for is left out", async () => {
    const invented = {
      skill: "Kubernetes",
      importance: "must_have",
      job_phrase: "5 years of Kubernetes",
      resume_line: "",
    };
    const answer = { ...goodAnswer, requirements: [...goodAnswer.requirements, invented] };
    pretendGemini.answers(answer);
    pretendGemini.answers(answer);

    const { missingSkills } = await match();
    expect(getNames(missingSkills)).toEqual(["Docker", "TypeScript"]);
  });

  test("a portfolio link is never missing, because the AI can't see links", async () => {
    const portfolio = {
      skill: "online portfolio",
      importance: "must_have",
      job_phrase: "a link to your portfolio",
      resume_line: "",
    };
    pretendGemini.answers({ ...goodAnswer, requirements: [portfolio, ...goodAnswer.requirements] });

    const jobWithLink = `${jobDescription}\nSend us a link to your portfolio`;
    const { matchScore, missingSkills } = await match({ jobDescription: jobWithLink });
    expect(getNames(missingSkills)).toEqual(["Docker", "TypeScript"]);
    expect(matchScore).toBe(68);
  });
});

describe("tips", () => {
  const inventedTip = {
    asks_for: "Kubernetes",
    job_phrase: "5 years of Kubernetes",
    resume_line: "",
    advice: "Learn Kubernetes.",
  };

  test("a tip that doesn't fit the job is left out", async () => {
    pretendGemini.answers({ ...goodAnswer, tips: [inventedTip, ...goodAnswer.tips] });

    const { tips } = await match();
    expect(tips.map(({ requirement }) => requirement)).toEqual(["Docker", "TypeScript", "React"]);
    expect(pretendGemini.sentRequests).toHaveLength(1);
  });

  test("a tip about an invented resume line is left out", async () => {
    const tip = { ...goodAnswer.tips[2], resume_line: "Led a React team of 12 people" };
    pretendGemini.answers({ ...goodAnswer, tips: [tip, ...goodAnswer.tips] });

    const { tips } = await match();
    expect(tips).toHaveLength(3);
  });

  test("a tip about a link or contact details is left out", async () => {
    const tip = { ...goodAnswer.tips[2], advice: "Add a link to your GitHub profile." };
    pretendGemini.answers({ ...goodAnswer, tips: [tip, ...goodAnswer.tips] });

    const { tips } = await match();
    expect(tips.map(({ advice }) => advice)).not.toContain(tip.advice);
    expect(tips).toHaveLength(3);
    expect(pretendGemini.sentRequests).toHaveLength(1);
  });

  test.each([
    ["claims a missing skill", { asks_for: "Docker", advice: "Add a line about your Docker work." }],
    ["changes the years", { asks_for: "React", advice: 'Write "2023 – 2026" for this project.' }],
  ])("a tip that %s is left out, because a resume must be true", async (name, change) => {
    const tip = { ...goodAnswer.tips[0], ...change };
    pretendGemini.answers({ ...goodAnswer, tips: [tip, ...goodAnswer.tips] });

    const { tips } = await match();
    expect(tips.map(({ advice }) => advice)).not.toContain(tip.advice);
    expect(tips).toHaveLength(3);
  });

  test("a made-up example is cut out, and a true one is still shown", async () => {
    const [docker, typeScript, react] = goodAnswer.tips;
    const madeUp = 'If you have used Docker, add it, such as "Deployed 12 services with Docker".';
    const trueTip = { ...react, advice: 'Start with the result, such as "used by 200 students".' };
    pretendGemini.answers({
      ...goodAnswer,
      tips: [{ ...docker, advice: madeUp }, typeScript, trueTip],
    });

    const { tips } = await match();
    expect(tips.map(({ advice }) => advice)).toEqual([
      "If you have used Docker, add it.",
      typeScript.advice,
      trueTip.advice,
    ]);
  });

  test("made-up examples never change the score or lead to another question", async () => {
    const advice = 'Write "Led a team of 5 at Contoso".';
    pretendGemini.answers({ ...goodAnswer, tips: goodAnswer.tips.map((tip) => ({ ...tip, advice })) });

    expect(await match()).toMatchObject({ matchScore: 68, tips: [] });
    expect(pretendGemini.sentRequests).toHaveLength(1);
  });

  test("the AI is asked again if fewer than three good tips are left", async () => {
    pretendGemini.answers({ ...goodAnswer, tips: [inventedTip, ...goodAnswer.tips.slice(1)] });
    pretendGemini.answers(goodAnswer);

    const { tips } = await match();
    expect(tips).toHaveLength(3);
    expect(pretendGemini.sentRequests).toHaveLength(2);
  });

  test("there are never more than five", async () => {
    pretendGemini.answers({ ...goodAnswer, tips: [...goodAnswer.tips, ...goodAnswer.tips] });
    expect((await match()).tips).toHaveLength(5);
  });
});

describe("the one retry", () => {
  const badAnswer = changeSkills({ Docker: { resume_line: "Ran 40 Docker containers" } });

  test("tells the AI what was wrong, and uses the better answer", async () => {
    pretendGemini.answers(badAnswer);
    pretendGemini.answers(goodAnswer);

    expect((await match()).matchScore).toBe(68);
    expect(pretendGemini.sentRequests).toHaveLength(2);
    expect(pretendGemini.sentRequests[1].input).toContain('The resume has no line "Ran 40 Docker containers"');
  });

  test.each([
    ["is not JSON", () => pretendGemini.answersWithText("Sure! Here is the result:")],
    ["has the wrong shape", () => pretendGemini.answers({ score: 100 })],
    ["stops in the middle", () => pretendGemini.answersWithText('{"requirements":[', "incomplete")],
  ])("helps when the first answer %s", async (name, answerBadly) => {
    answerBadly();
    pretendGemini.answers(goodAnswer);

    expect((await match()).matchScore).toBe(68);
    expect(pretendGemini.sentRequests[1].input).toContain("The answer has the wrong shape");
  });

  test.each([
    ["fails", () => pretendGemini.sendsError(503, "service_unavailable")],
    ["has the wrong shape", () => pretendGemini.answers({ score: 100 })],
  ])("the first answer is used if the second one %s", async (name, answerBadly) => {
    pretendGemini.answers(badAnswer);
    answerBadly();

    expect((await match()).matchScore).toBe(68);
  });
});

test("a text that is not a job post is refused without a second request", async () => {
  pretendGemini.answers({ ...goodAnswer, requirements: [], tips: [] });

  await expect(match({ jobDescription: `A poem. ${jobDescription}` })).rejects.toMatchObject({
    problem: "notAJob",
  });
  expect(pretendGemini.sentRequests).toHaveLength(1);
});
