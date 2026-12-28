import "./checkEnv.js"; // keep this first: the other files need the settings
import { app } from "./app.js";
import { hasGroqKey } from "./lib/groq.js";

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  console.log(hasGroqKey() ? "Backup AI: Groq" : "Backup AI: none (no GROQ_API_KEY in server/.env)");
});
