import { readFile } from "node:fs/promises";
import { pool } from "../db/pool.js";

const readJson = async (fileUrl) => {
  const contents = await readFile(fileUrl, "utf8");
  return JSON.parse(contents);
};

const releasesFile = new URL("../data/releases.json", import.meta.url);
const tasksFile = new URL("../data/tasks.json", import.meta.url);

const releases = await readJson(releasesFile);
const tasks = await readJson(tasksFile);
const client = await pool.connect();

try {
  await client.query("BEGIN");

  // Insert releases first because tasks reference them.
  for (const release of releases) {
    await client.query(
      `INSERT INTO releases (id, name, created_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (id) DO NOTHING`,
      [release.id, release.name, release.createdAt],
    );
  }

  for (const task of tasks) {
    await client.query(
      `INSERT INTO tasks (
         id, task_number, title, link, release_id, region,
         status, test_status, date_tested, comment
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [
        task.id,
        task.taskNumber,
        task.title ?? "",
        task.link ?? "",
        task.release || null,
        task.region ?? "",
        task.status ?? "Not started",
        task.testStatus ?? "Not tested",
        task.dateTested || null,
        task.comment ?? "",
      ],
    );
  }

  await client.query("COMMIT");
  console.log(
    `Imported ${releases.length} releases and ${tasks.length} tasks.`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
