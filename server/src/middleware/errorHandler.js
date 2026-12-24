// Express knows this is an error handler because it has four parameters
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  // Errors caused by the request itself, such as broken JSON
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Invalid request" });
  }

  // Log the details for us, but send only a simple message to the user
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}
