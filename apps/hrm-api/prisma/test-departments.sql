-- Development only: copies the departments of the `tomato` database while CDC is off.
-- Needs both databases on the same server and a superuser, as in `docker-compose.yml`.
CREATE EXTENSION IF NOT EXISTS dblink;

INSERT INTO departments (id, name, deleted_at)
SELECT id, name, deleted_at AT TIME ZONE 'UTC'
FROM dblink(
  format('dbname=tomato user=%s port=%s', current_user, current_setting('port')),
  'SELECT id, name, deleted_at FROM departments'
) AS source (id uuid, name text, deleted_at timestamp)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, deleted_at = EXCLUDED.deleted_at;

DROP EXTENSION dblink;
