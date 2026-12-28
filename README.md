# JobPilot

[![tests](https://github.com/sobiaawan/jobpilot/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/sobiaawan/jobpilot/actions/workflows/tests.yml)

JobPilot compares your resume with a job post and shows, for every skill the job asks for, the line
in your resume that proves it.

- `client/`: the pages, made with React, Vite and Tailwind CSS
- `server/`: the API, made with Node.js, Express, Prisma and PostgreSQL

## Checks

GitHub runs three checks on every push and pull request:

| Check | What it does |
|---|---|
| **client** | Lint, tests and build of the pages |
| **server** | Lint and tests of the API, with a real but temporary database |
| **browser** | Opens the demo in Chrome like a visitor, checks a job and moves it on the board |

The tests use pretend answers instead of a real AI, so they are free and need no keys.

### Run them on your computer

You need Node.js 22, Google Chrome and an empty PostgreSQL database that is only for tests.

1. Create the file `server/.env` with one line, the address of the test database:

   ```sh
   TEST_DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE"
   ```

2. Install the packages:

   ```sh
   cd server
   npm install
   npm run db:generate
   cd ../client
   npm install
   ```

3. Run the checks:

   ```sh
   # In server/
   npm run lint
   npm test

   # In client/
   npm run lint
   npm test
   npm run build
   npm run test:browser
   ```
