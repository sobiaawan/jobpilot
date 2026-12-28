import jwt from "jsonwebtoken";

const TOKEN_LIFETIME = "7d";

// A token of a demo says so, because the account itself is deleted after some time
export function createToken(userId, { isDemo = false } = {}) {
  return jwt.sign({ isDemo }, process.env.JWT_SECRET, {
    subject: userId,
    expiresIn: TOKEN_LIFETIME,
  });
}

// Returns what is in the token, or throws an error if it is fake or expired
export function verifyToken(token) {
  const { sub, isDemo } = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
  return { userId: sub, isDemo: isDemo === true };
}
