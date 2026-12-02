import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { config } from "./config/env.js";

await connectDatabase();

app.listen(config.port, () => {
  console.log(`API server listening on port ${config.port}`);
});
