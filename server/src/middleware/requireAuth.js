import { prisma } from "../db.js";
import { verifyToken } from "../lib/token.js";

function getUserIdFromHeader(authorizationHeader = "") {
  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) return null;

  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

// Put this before any route that only logged-in users may use
export async function requireAuth(req, res, next) {
  const userId = getUserIdFromHeader(req.headers.authorization);
  const user =
    userId &&
    (await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    }));

  if (!user) {
    return res.status(401).json({ error: "Please log in to continue" });
  }

  req.user = user;
  next();
}
