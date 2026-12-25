# JobPilot

JobPilot is an AI job-hunt web app (portfolio project).

## Stack

- `client/`: React + Vite + JavaScript + Tailwind CSS
- `server/`: Node.js + Express + JavaScript (Prisma + PostgreSQL later)
- AI: Google Gemini API (free tier), with Groq as backup later

## How to work

- Work autonomously. You may run commands, start servers to test, and run lint, build, and tests yourself.
- You may install npm packages that are listed in the plan. Ask me before adding any other package.
- Work through the plan one small step at a time. Do not build features I haven't asked for.
- After each finished step, test it, then make a git commit with a clear message.
- If something fails, debug and fix it yourself before moving on.
- Stop any server you started when you finish testing.
- Follow the Quality standard in `docs/PLAN.md` in every phase.

## Code rules

- Never put API keys or secrets in code. Use `.env` files, and `.env` must stay in `.gitignore`.
- Use clear variable names, async/await, and small functions.

## When you finish

I am a beginner developer, so use simple English. At the end, give me a summary:

- What you built, and why you did it that way
- How to test it
- Anything I must do myself
