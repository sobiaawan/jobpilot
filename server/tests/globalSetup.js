import "dotenv/config";
import { execSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

// "ep-name-pooler.neon.tech" and "ep-name.neon.tech" are the same database
const getComputer = (url) => new URL(url).hostname.split(".")[0].replace("-pooler", "");

// The tests create and delete users, so they must never run on the real database
function checkTestDatabase() {
  const { DATABASE_URL, DATABASE_URL_UNPOOLED, TEST_DATABASE_URL } = process.env;
  if (!TEST_DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL is missing. Add it to server/.env (see .env.example).");
  }

  const realUrls = [DATABASE_URL, DATABASE_URL_UNPOOLED].filter(Boolean);
  if (realUrls.some((url) => getComputer(url) === getComputer(TEST_DATABASE_URL))) {
    throw new Error("TEST_DATABASE_URL is your real database. Use a separate one for the tests.");
  }
}

// Asks the test database which migrations it already has.
// The free database sleeps when idle, so the first try can fail.
async function findAppliedMigrations(connectionString, triesLeft = 3) {
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 10000 });
  const prisma = new PrismaClient({ adapter });

  try {
    const [{ exists }] = await prisma.$queryRaw`
      SELECT to_regclass('"_prisma_migrations"') IS NOT NULL AS exists`;
    if (!exists) return []; // a brand new, empty database

    const rows = await prisma.$queryRaw`
      SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL`;
    return rows.map((row) => row.migration_name);
  } catch (error) {
    if (triesLeft === 1) {
      throw new Error("Could not reach the test database. Check your internet and try again.", { cause: error });
    }
    return findAppliedMigrations(connectionString, triesLeft - 1);
  } finally {
    await prisma.$disconnect();
  }
}

function applyMigrations(connectionString) {
  const url = new URL(connectionString);
  url.searchParams.set("connect_timeout", "30");
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL_UNPOOLED: url.href },
    stdio: "inherit",
  });
}

// Brings the test database up to date, but only if there is something new
async function updateTestDatabase() {
  const applied = await findAppliedMigrations(process.env.TEST_DATABASE_URL);
  const migrations = readdirSync("prisma/migrations", { withFileTypes: true }).filter((entry) =>
    entry.isDirectory(),
  );
  const isUpToDate = migrations.every(({ name }) => applied.includes(name));
  if (!isUpToDate) applyMigrations(process.env.TEST_DATABASE_URL);
}

// Jest runs this once, before all the tests
export default async function globalSetup() {
  checkTestDatabase();
  await updateTestDatabase();
}
