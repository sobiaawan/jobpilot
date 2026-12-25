import "./checkEnv.js"; // keep this first: the other files need the settings
import { app } from "./app.js";

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
