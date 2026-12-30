import "dotenv/config";
import app from "./app.js";
import { pool } from "./db/index.js";

const PORT = Number(process.env.PORT ?? 4000);

try {
  await pool.query("SELECT 1");
} catch (error) {
  console.error("Unable to connect to PostgreSQL:", error instanceof Error ? error.message : "Unknown error");
  await pool.end();
  process.exit(1);
}

const server = app.listen(PORT, () => {
  console.log(`Server  sf running on port ${PORT}`);
});

function shutdown() {
  server.close(() => {
    pool.end().catch((error: unknown) => {
      console.error("Unable to close PostgreSQL connections:", error);
      process.exitCode = 1;
    });
  });
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
