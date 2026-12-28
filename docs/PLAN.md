# JobPilot Build Plan
JobPilot: users upload their resume, paste a job description, get an AI match score
with matched/missing skills and tips, and track applications on a kanban board.

## Quality standard (every phase)
A senior developer should be impressed. JobPilot must never look like a tutorial project or a
generic template. A phase is only done when it meets this list.

**Design**
- One design on every page: colors, fonts and spacing are set in one place, and pages share the
  same buttons, fields, messages and layout
- Every screen has a designed loading, empty, error and success state
- Words are clear and helpful: say what happened and what to do next
- On phones, main buttons are as wide as the page

**For everyone**
- Works from a 360 px phone to a laptop, with no sideways scrolling and easy-to-tap buttons (44 px)
- Works with only a keyboard: logical order, a clear focus outline, no traps
- Text is easy to read (WCAG AA contrast), color is never the only clue, and "reduce motion" is
  respected

**Code**
- Small files with one job, clear names, no copied code, no unused code
- Every input is checked on the server, and secrets never reach the browser
- Important rules have automated tests
- No errors or warnings in the browser console

**Before a phase is done**
- Lint, build and tests pass
- Tried in Chrome at phone and laptop size, with only the keyboard, and in every state above

## Design: "Highlighted resume"
JobPilot looks like a resume that someone has gone through with a highlighter. The highlighter
always means one thing: proof. It is never decoration.
- Colors: white page, dark blue ink for text and buttons, green highlighter for proof, amber for
  gaps, red only for errors
- Fonts: a book-style font for lines from the resume, a clean one for everything else

## Phase 1 — Setup ✅ DONE

## Phase 2 — Database + Auth ✅ DONE
- Prisma + PostgreSQL (Neon). DATABASE_URL is in server/.env
- Models: User, Resume (userId, fileName, text), Application (userId, jobTitle, company,
  jobDescription, matchScore, matchedSkills, missingSkills, tips, status, notes, appliedAt)
- Register/login API with bcryptjs + JWT, auth middleware
- React: login + register pages, AuthContext, protected routes, empty dashboard page
Done when: I can register, log in, and see a protected dashboard.

## Phase 3 — Resume upload ✅ DONE
- Upload a PDF with multer, extract the text with pdf-parse, save it to the DB
- Resume page: upload, preview the extracted text, replace
Done when: I can upload my resume and see its text.

## Phase 4 — AI job matcher ✅ DONE
- Gemini API (free tier) using the official Google Gen AI SDK. GEMINI_API_KEY is in server/.env and
  is only used in server/src/lib/gemini.js. It never reaches the browser.
- Name, emails, phone numbers and links are removed before anything is sent to Google
- The AI lists what the job asks for and copies the resume line that proves each skill. The server
  checks that the line is really in the resume. A skill without proof counts as missing.
- Resumes with two columns and bullet points on several lines are read in the right order
- Different names for the same skill count as a match, such as "JS" and "JavaScript"
- A skill that is only a word in the skills list is marked "Only listed in skills", because a real
  example is stronger proof
- The server calculates the score with fixed criteria: must-have skills 50, experience 30,
  nice-to-have skills 10, education and certificates 10. The user sees the points and a short reason.
- 3 to 5 tips, each about something this job asks for and what to change in this resume. Never about
  links or contact details, because they are removed before the AI sees the resume.
- Validate the reply with zod, retry once on a bad answer, clear message for every failure
- Limit: 10 matches per user in any 24 hours, counted in the database so a restart can't reset it.
  The page shows how many are left.
- If the database connection drops, saving is tried again. A result is never saved twice, and a try
  without a result because of this doesn't use up a check.
- Match page: paste a job description + title + company, loading state, score with its reason, then
  "The job asks for" next to "Your resume says". Save the result as an Application with status "Saved".
- Near the score: a link to the tips, and the note "AI estimate. Check the proof yourself."
- Automated tests with a pretend Gemini: daily limit, contact details, AI answer check, error messages
Done when: pasting a job description shows a real AI match result with proof, and the tests pass.

## Phase 5 — Jobs board ✅ DONE
- Applications API: list, open, change and delete. Users only reach their own jobs, with automated
  tests for this. New jobs come from the matcher.
- Board with five columns (Saved / Applied / Interview / Offer / Rejected). Dragging with @dnd-kit
  changes the status. The Move menu does the same on phones and with only the keyboard.
- On phones, the numbers at the top, such as "2 Interview", jump to their group
- Every job has its own page: the saved result with score, proof and tips, plus the status, the day I
  applied, my notes and the job post
- When a job leaves "Saved", JobPilot fills in today as the applied date. Back in "Saved", it clears
  that date again, but never a date that I typed.
- JobPilot asks me to confirm before it deletes a job, and before I leave a job with unsaved changes
Done when: I can change a job's status with a mouse, on a phone and with only the keyboard, it is
saved, and I can open every saved result again.

## Phase 6 — Dashboard ✅ DONE
- The dashboard answers "How is it going, and what should I do next?". The Jobs page is for single jobs.
- One sentence with my real numbers, such as "You applied to 8 jobs and 5 replied"
- One chart: "Are you applying to your best matches?" One box for each job, filled if I applied, in
  four rows from strong to weak match. The numbers are also there in words. It is plain HTML, so it
  doesn't need recharts.
- "Skills to learn next": the skills that are missing most often in my jobs. Different names for the
  same skill count as one, and skills in my current resume are left out.
- No advice below 3 jobs, no average below 5 jobs, and never percentages
- A new user without a resume: the main button is "Upload your resume", and nothing says that the
  resume is ready
- If I applied to all good and strong matches: a friendly sentence, and no empty list of jobs
- The server counts everything, only from my own jobs, with automated tests
Done when: the dashboard shows my real numbers, and it looks good with 0, 1 and many jobs.

## Phase 7 — Demo mode + backup AI ✅ DONE

**Demo**
- "Try demo" on the landing page: one click, no sign-up. It opens with a made-up resume and 12
  made-up jobs. Their dates count back from today.
- Each visitor gets a small temporary account with an own copy, so the rules that protect real
  accounts also protect demos
- "Check my match" in the demo: the visitor picks one of 3 made-up jobs, and JobPilot uses a prepared
  answer. The real proof checks and score rules run on it. A demo never asks an AI, and the server
  refuses an own resume or job post.
- A bar on every page says that it is a demo and leads to "Create your account". A new account starts
  empty.
- No page of the demo offers something that a visitor can't do there
- A demo ends after 2 hours. It is deleted when the visitor leaves or signs up. Every new demo first
  deletes the ones that ended. Limits: about 200 demos at once, 10 new ones per hour from one address.

**Backup AI**
- Groq answers if Gemini is at its limit, busy, too slow, not reachable or not working. Not if Gemini
  refuses a text. GROQ_API_KEY is optional, is in server/.env and is only used in
  server/src/lib/groq.js.
- Its answers pass the same proof checks and score rules. One match is one check, whichever AI answers.
- Tips keep the resume true: the server refuses a tip that claims a missing skill or changes years
- Tips must never contain made-up experience. The server cuts out examples that the resume doesn't
  say, and it leaves out a tip if no honest advice is left. So a match can have fewer than 3 tips.
  This never changes the score, and it never asks the AI again.
- The longest wait for both AIs together is 45 seconds
- The Match page names both AIs, with links to what they do with the text. On phones, this is above
  the button, so people read it before they tap.
- Automated tests with a pretend Gemini and a pretend Groq

Done when: the demo works without using the AI, and a match still works when Gemini is at its limit,
busy or too slow.

## Phase 8 — Tests + CI ✅ DONE
- GitHub Actions runs lint, build and all tests on every push and pull request. Three checks run at
  the same time: client, server and browser. Together they take about 1 minute.
- The tests on GitHub use their own temporary Postgres inside GitHub, never the real database or the
  Neon test database
- They never use a real Gemini or Groq key, and they never call a real AI. GitHub needs no secret.
- One browser test (Playwright) of the most important path: open the landing page, click "Try demo",
  check a job, see the result, move a job on the board, and leave the demo
- New server tests, only where they are worth it: sign-up and login, resume upload, and error messages
- Lint checks the server too
- Without a test on purpose: look, colors and phone layout (checked by hand in Chrome), every form and
  dialog in the browser, and how good the answers of a real AI are
- No secrets in the whole git history
- A small README with a "tests passing" badge, and how to run the checks. The full one comes in Phase 9.
Done when: all checks are green on GitHub, without a real key, a real database or a real AI.

## Phase 9 — Final polish
- Check every page against the Quality standard
- Test the speed, and replace the template tab icon
- Finish everything in "Before we deploy"
- README with screenshots, features, tech stack, architecture diagram, setup steps
Done when: every page meets the Quality standard, and the README is ready to show.

## Phase 10 — Deploy (I will create the accounts myself)
- Help me deploy: frontend on Vercel, backend on Render, database on Neon
- Add the live link to the README
Done when: the live link works.

## Known issues
- [ ] At 320 px, the top menu after login is about 20 px too wide: "Resume" is cut off, and the page
  scrolls sideways. It fits from 360 px.

## Before we deploy
- [ ] Limit login attempts with express-rate-limit, so nobody can keep guessing passwords
- [ ] Handle Neon's wake-up delay better: the free database sleeps when idle, so the first
  request can fail. Retry the connection and show a friendly message while it wakes up. A free
  server can sleep too, and "Try demo" is often the first click.
- [ ] Move the login token from localStorage to an httpOnly cookie, which page scripts can't read.
  Include protection against other websites sending requests in the user's name.
- [ ] Let the server see the real address of each visitor ("trust proxy" in Express), or the limit for
  new demos counts all visitors together
- [ ] Switch Gemini to the paid plan before other people use the app. Google's free plan says not to
  send personal information, and requires the paid plan for users in the EU/EEA, UK or Switzerland.
- [ ] Measure how long Gemini takes when it isn't busy, and check if the 20 second limit is too short
  (GEMINI_MS in server/src/lib/askAi.js)
- [ ] I have two Gemini keys: one in my Windows settings and one in server/.env. The one in Windows is
  used. Keep only one, so it's always clear which key JobPilot uses.

## Allowed packages
server: express, cors, dotenv, nodemon (dev), prisma (dev), @prisma/client, @prisma/adapter-pg (installs pg itself), bcryptjs,
jsonwebtoken, multer, pdf-parse, zod, @google/genai, express-rate-limit, groq-sdk,
jest (dev), supertest (dev), eslint (dev), @eslint/js (dev), globals (dev)
client: react-router-dom, axios, tailwindcss, @tailwindcss/vite, @dnd-kit/core,
@dnd-kit/sortable, recharts, @playwright/test (dev)
Ask me before adding anything else.

## Workflow rules
- Work one phase at a time. Make a new git branch for each phase (e.g. phase-2-auth).
- Start each phase in plan mode: show me the plan first.
- When a phase is done and tested, tell me, and I will merge it into main and push.
