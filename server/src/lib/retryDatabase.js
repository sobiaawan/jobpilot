import { setTimeout as wait } from "node:timers/promises";
import { UserError } from "./userError.js";

// How long we wait before each new try, in ms. The tests use shorter times.
export const retryTimes = { delays: [500, 2000, 5000, 10_000], stopAfter: 40_000 };

// Prisma's own codes for "too many connections" and "the transaction lost its connection"
const CONNECTION_CODES = ["P2024", "P2028"];

// A dropped connection gives many different errors. So we name the ones where trying again
// can't help: our own messages, and commands that the database understood but refused.
function isPermanent(error) {
  if (error instanceof UserError || error.name === "PrismaClientValidationError") return true;
  return /^P2/.test(error.code) && !CONNECTION_CODES.includes(error.code);
}

// Runs a database command again if the connection drops. The connection can also drop right
// after the command worked, so only use this for commands that may safely run twice.
export async function retryDatabase(command) {
  const start = Date.now();
  for (const delay of [...retryTimes.delays, null]) {
    try {
      return await command();
    } catch (error) {
      if (isPermanent(error)) throw error;

      const reason = error.code ?? error.message;
      if (delay === null || Date.now() - start > retryTimes.stopAfter) {
        console.error(`Database: gave up (${reason})`);
        throw new UserError(
          503,
          "JobPilot lost the connection to its database. This try doesn't use up a check. Please try again in a minute.",
        );
      }
      console.warn(`Database: trying again (${reason})`);
      await wait(delay);
    }
  }
}
