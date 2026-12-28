import { UserError } from "../lib/userError.js";

// For routes that a demo can't use, because they need an AI or a real resume
export const refuseDemo = (message) => (req, res, next) => {
  if (req.user.isDemo) throw new UserError(403, message);
  next();
};

// For routes that only exist in a demo
export function requireDemo(req, res, next) {
  if (!req.user.isDemo) throw new UserError(403, "This only works in the demo.");
  next();
}
