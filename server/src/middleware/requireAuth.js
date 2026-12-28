import { prisma } from "../db.js";
import { toPublicUser } from "../lib/publicUser.js";
import { verifyToken } from "../lib/token.js";

const NO_LOGIN = { userId: null, isDemo: false };

function readLogin(authorizationHeader = "") {
  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) return NO_LOGIN;

  try {
    return verifyToken(token);
  } catch {
    return NO_LOGIN;
  }
}

// An ended demo can still be in the database. It is deleted when the next demo starts.
const hasEnded = ({ demoEndsAt }) => demoEndsAt !== null && demoEndsAt <= new Date();

// Put this before any route that only logged-in users may use
export async function requireAuth(req, res, next) {
  const { userId, isDemo } = readLogin(req.headers.authorization);
  const account =
    userId &&
    (await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, demoEndsAt: true },
    }));

  if (!account || hasEnded(account)) {
    return isDemo
      ? res.status(401).json({ error: "Your demo has ended.", demoHasEnded: true })
      : res.status(401).json({ error: "Please log in to continue" });
  }

  req.user = toPublicUser(account);
  next();
}
