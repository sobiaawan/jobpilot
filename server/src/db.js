import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 15000,
});

// One shared database client for the whole server.
// The free Neon database can be asleep, so give it time to wake up.
export const prisma = new PrismaClient({
  adapter,
  transactionOptions: { maxWait: 15000, timeout: 15000 },
});
