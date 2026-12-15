import { pool } from "../db/pool.js";

// GET: Find all releases, newest first.
export const findAll = async () => {
  const result = await pool.query(
    `SELECT id, name, created_at AS "createdAt"
     FROM releases
     ORDER BY created_at DESC`,
  );

  return result.rows;
};

// Find a release by name, ignoring letter case.
export const findByName = async (name, excludedId = null) => {
  const result = await pool.query(
    `SELECT id
     FROM releases
     WHERE LOWER(name) = LOWER($1)
       AND ($2::uuid IS NULL OR id <> $2::uuid)
     LIMIT 1`,
    [name, excludedId],
  );

  return result.rows[0] ?? null;
};

// POST: Insert a release and return the saved row.
export const create = async (name) => {
  const result = await pool.query(
    `INSERT INTO releases (name)
     VALUES ($1)
     RETURNING id, name, created_at AS "createdAt"`,
    [name],
  );

  return result.rows[0];
};

// PUT: Update a release and return the saved row.
export const update = async (id, name) => {
  const result = await pool.query(
    `UPDATE releases
     SET name = $2
     WHERE id = $1
     RETURNING id, name, created_at AS "createdAt"`,
    [id, name],
  );

  return result.rows[0] ?? null;
};

// DELETE: Remove a release. The database clears task references automatically.
export const deleteById = async (id) => {
  const result = await pool.query(
    `DELETE FROM releases
     WHERE id = $1
     RETURNING id`,
    [id],
  );

  return result.rowCount > 0;
};
