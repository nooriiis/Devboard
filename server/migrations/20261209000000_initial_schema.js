export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS releases (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX IF NOT EXISTS releases_name_case_insensitive_unique
      ON releases (LOWER(name));

    CREATE TABLE IF NOT EXISTS tasks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      task_number TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      link TEXT NOT NULL DEFAULT '',
      release_id UUID REFERENCES releases(id) ON DELETE SET NULL,
      region TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Not started'
        CHECK (status IN ('Not started', 'In progress', 'Done')),
      test_status TEXT NOT NULL DEFAULT 'Not tested'
        CHECK (test_status IN ('Not tested', 'Passed', 'Failed')),
      date_tested DATE,
      comment TEXT NOT NULL DEFAULT ''
    );

    CREATE UNIQUE INDEX IF NOT EXISTS tasks_task_number_case_insensitive_unique
      ON tasks (LOWER(task_number));

    CREATE INDEX IF NOT EXISTS tasks_release_id_idx
      ON tasks (release_id);

    DROP TABLE IF EXISTS schema_migrations;
  `);
};

// This baseline describes the existing database; rolling it back would drop user data.
export const down = false;
