import "dotenv/config";
import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.js";
import { resumeRouter } from "./routes/resume.js";

for (const name of ["DATABASE_URL", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error(`${name} is missing. Add it to server/.env`);
    process.exit(1);
  }
}

const app = express();
const port = process.env.PORT || 5000;

// Let the React app (which runs on a different port) call this server
app.use(cors());

// Let the server read JSON sent in request bodies
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "JobPilot server is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/resume", resumeRouter);

// This must come after all the routes
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
