import { rateLimit } from "express-rate-limit";

const MAX_NEW_DEMOS = 10;
const HOUR_MS = 60 * 60 * 1000;

// Each demo needs some space in the database, so one internet connection can't open hundreds.
// A demo that couldn't open doesn't count. A restart of the server clears the numbers.
export const limitNewDemos = rateLimit({
  windowMs: HOUR_MS,
  limit: MAX_NEW_DEMOS,
  skipFailedRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    // Not "you", because several people can share one connection
    error:
      "Too many demos were opened from your internet connection. Please try again in an hour, or create a free account.",
  },
});
