import "dotenv/config";

// Stop with a clear message if a setting is missing
for (const name of ["DATABASE_URL", "JWT_SECRET", "GEMINI_API_KEY"]) {
  if (!process.env[name]) {
    console.error(`${name} is missing. Add it to server/.env`);
    process.exit(1);
  }
}
