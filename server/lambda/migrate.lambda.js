import { resolve } from "node:path";
import process from "node:process";
import { pool } from "../db/pool.js";

export async function handler() {
  // Load the ES module from the CommonJS Lambda bundle.
  const { runner } = await import("node-pg-migrate");
  // Use one database connection for the migration and its transaction.
  const client = await pool.connect();
  try {
    const applied = await runner({
      dbClient: client,
      dir: resolve(process.env.LAMBDA_TASK_ROOT ?? process.cwd(), "server/migrations"),
      direction: "up",
      migrationsTable: "pgmigrations",
      singleTransaction: true,
    });
    return { applied: applied.map((migration) => migration.name) };
  } finally {
    // Close the job's database session (and release any session locks).
    client.release(true);
  }
}
