import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { applicationsRouter } from "./routes/applications.js";
import { authRouter } from "./routes/auth.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { demoRouter } from "./routes/demo.js";
import { matchesRouter } from "./routes/matches.js";
import { resumeRouter } from "./routes/resume.js";

// The app without a port. index.js starts it, and the tests use it directly.
export const app = express();

// PostgreSQL cannot store the "null" character, so remove it from every text
const removeNullCharacters = (key, value) =>
  typeof value === "string" ? value.replaceAll("\0", "") : value;

// Let the React app (which runs on a different port) call this server
app.use(cors());

// Let the server read JSON sent in request bodies
app.use(express.json({ reviver: removeNullCharacters }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "JobPilot server is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/resume", resumeRouter);
app.use("/api/matches", matchesRouter);
app.use("/api/applications", applicationsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/demo", demoRouter);

// This must come after all the routes
app.use(errorHandler);
