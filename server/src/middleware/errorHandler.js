import { UserError } from "../lib/userError.js";

// Express knows this is an error handler because it has four parameters
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  // Our own errors have a message written for the user
  if (error instanceof UserError) {
    return res.status(error.status).json({ error: error.message });
  }

  // Errors caused by the request itself, such as broken JSON
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Invalid request" });
  }

  // Log the details for us, but send only a simple message to the user
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}
