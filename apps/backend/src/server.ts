import config from "./config/index.js";
import app from "./app.js";
import { pool } from "./db/index.js";

try {
  await pool.query("SELECT 1");
} catch {
  console.error("Unable to connect to PostgreSQL.");
  await pool.end();
  process.exit(1);
}

const server = app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

function shutdown() {
  server.close(() => {
    pool.end().catch(() => {
      console.error("Unable to close PostgreSQL connections.");
      process.exitCode = 1;
    });
  });
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
