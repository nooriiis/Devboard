import { pool } from "../db/pool.js";

const taskColumns = `
  id,
  task_number AS "taskNumber",
  title,
  link,
  COALESCE(release_id::text, '') AS release,
  region,
  status,
  test_status AS "testStatus",
  COALESCE(date_tested::text, '') AS "dateTested",
  comment
`;

// GET: Find all tasks.
export const findAll = async () => {
  const result = await pool.query(
    `SELECT ${taskColumns}
     FROM tasks
     ORDER BY task_number`,
  );

  return result.rows;
};

// Find a task by its ID.
export const findById = async (id) => {
  const result = await pool.query(
    `SELECT ${taskColumns}
     FROM tasks
     WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

// Find another task with the same task number, ignoring letter case.
export const findByTaskNumber = async (taskNumber, excludedId = null) => {
  const result = await pool.query(
    `SELECT id
     FROM tasks
     WHERE LOWER(task_number) = LOWER($1)
       AND ($2::uuid IS NULL OR id <> $2::uuid)
     LIMIT 1`,
    [taskNumber, excludedId],
  );

  return result.rows[0] ?? null;
};

// POST: Insert a task and return the saved row.
export const create = async (task) => {
  const result = await pool.query(
    `INSERT INTO tasks (
       task_number, title, link, release_id, region,
       status, test_status, date_tested, comment
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${taskColumns}`,
    [
      task.taskNumber,
      task.title,
      task.link,
      task.releaseId,
      task.region,
      task.status,
      task.testStatus,
      task.dateTested,
      task.comment,
    ],
  );

  return result.rows[0];
};

// PUT: Update a task and return the saved row.
export const update = async (id, task) => {
  const result = await pool.query(
    `UPDATE tasks
     SET task_number = $2,
         title = $3,
         link = $4,
         release_id = $5,
         region = $6,
         status = $7,
         test_status = $8,
         date_tested = $9,
         comment = $10
     WHERE id = $1
     RETURNING ${taskColumns}`,
    [
      id,
      task.taskNumber,
      task.title,
      task.link,
      task.releaseId,
      task.region,
      task.status,
      task.testStatus,
      task.dateTested,
      task.comment,
    ],
  );

  return result.rows[0] ?? null;
};

// DELETE: Remove a task with the matching ID.
export const deleteById = async (id) => {
  const result = await pool.query(
    `DELETE FROM tasks
     WHERE id = $1
     RETURNING id`,
    [id],
  );

  return result.rowCount > 0;
};
