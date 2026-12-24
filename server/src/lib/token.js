import jwt from "jsonwebtoken";

const TOKEN_LIFETIME = "7d";

export function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId,
    expiresIn: TOKEN_LIFETIME,
  });
}

// Returns the user id, or throws an error if the token is fake or expired
export function verifyToken(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
  return payload.sub;
}
