import "dotenv/config";
import { Socket } from "node:net";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const MAX_SILENCE_MS = 15_000;

// When the internet drops, a connection can go silent without any error. Then we close it, so
// the next command gets a new one. Connections that nobody uses are closed even earlier.
function createSocket() {
  const socket = new Socket();
  return socket.setTimeout(MAX_SILENCE_MS, () => socket.destroy());
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 15000,
  stream: createSocket,
});

// One shared database client for the whole server.
// The free Neon database can be asleep, so give it time to wake up.
export const prisma = new PrismaClient({
  adapter,
  transactionOptions: { maxWait: 15000, timeout: 15000 },
});
