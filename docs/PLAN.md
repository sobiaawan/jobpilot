# JobPilot Build Plan
JobPilot: users upload their resume, paste a job description, get an AI match score
with matched/missing skills and tips, and track applications on a kanban board.

## Phase 1 — Setup ✅ DONE

## Phase 2 — Database + Auth
- Prisma + PostgreSQL (Neon). DATABASE_URL is in server/.env
- Models: User, Resume (userId, fileName, text), Application (userId, jobTitle, company,
  jobDescription, matchScore, matchedSkills, missingSkills, tips, status, notes, appliedAt)
- Register/login API with bcryptjs + JWT, auth middleware
- React: login + register pages, AuthContext, protected routes, empty dashboard page
Done when: I can register, log in, and see a protected dashboard.

## Phase 3 — Resume upload
- Upload a PDF with multer, extract the text with pdf-parse, save it to the DB
- Resume page: upload, preview the extracted text, replace
Done when: I can upload my resume and see its text.

## Phase 4 — AI job matcher
- Gemini API (free tier) using the official Google Gen AI SDK. GEMINI_API_KEY is in server/.env
- Prompt asks for JSON: score, matched_skills, missing_skills, tips
- Validate the reply with zod, retry once on bad JSON, clear errors
- Rate limit with express-rate-limit (max 10 matches per user per day)
- Match page: paste a job description + title + company, loading state, score ring,
  skill chips (green = matched, amber = missing), tips. Save the result as an Application with status "Saved".
Done when: pasting a job description shows a real AI match result.

## Phase 5 — Application tracker
- Applications CRUD API
- Kanban board (Saved / Applied / Interview / Offer / Rejected) with @dnd-kit, dragging updates the status
- Detail popup with notes and dates
Done when: I can drag applications between columns and it is saved.

## Phase 6 — Dashboard
- Stats API: total applied, interviews, offers, average match score, response rate
- Stat cards + one chart with recharts
Done when: the dashboard shows my real numbers.

## Phase 7 — Polish
- Mobile responsive, empty states, loading skeletons, error messages
- "Try demo" mode that shows a saved example result without calling the AI
- Groq as a backup AI provider if Gemini returns a 429 error
Done when: it looks professional on phone and laptop.

## Phase 8 — Tests + CI
- Jest + Supertest for the auth and match routes (fake the AI reply in tests)
- GitHub Actions workflow that runs the tests on every push
Done when: tests pass locally and on GitHub.

## Phase 9 — Deploy + README (I will create the accounts myself)
- Help me deploy: frontend on Vercel, backend on Render, database on Neon
- README with screenshots, live link, features, tech stack, architecture diagram, setup steps

## Before we deploy
- [ ] Limit login attempts with express-rate-limit, so nobody can keep guessing passwords
- [ ] Handle Neon's wake-up delay better: the free database sleeps when idle, so the first
  request can fail. Retry the connection and show a friendly message while it wakes up.

## Allowed packages
server: express, cors, dotenv, nodemon (dev), prisma (dev), @prisma/client, @prisma/adapter-pg (installs pg itself), bcryptjs,
jsonwebtoken, multer, pdf-parse, zod, @google/genai, express-rate-limit, groq-sdk,
jest (dev), supertest (dev)
client: react-router-dom, axios, tailwindcss, @tailwindcss/vite, @dnd-kit/core,
@dnd-kit/sortable, recharts
Ask me before adding anything else.

## Workflow rules
- Work one phase at a time. Make a new git branch for each phase (e.g. phase-2-auth).
- Start each phase in plan mode: show me the plan first.
- When a phase is done and tested, tell me, and I will merge it into main and push.
