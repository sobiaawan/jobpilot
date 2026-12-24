import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const port = process.env.PORT || 5000;

// Let the React app (which runs on a different port) call this server
app.use(cors());

// Let the server read JSON sent in request bodies
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "JobPilot server is running" });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
