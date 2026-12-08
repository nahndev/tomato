-- Seed the Tomato department and its admin user, the first account to log in with.
WITH "department" AS (
    INSERT INTO "departments" ("id", "name", "updated_at")
    SELECT gen_random_uuid(), 'Tomato', CURRENT_TIMESTAMP
    WHERE NOT EXISTS (SELECT 1 FROM "users" WHERE "email" = 'admin@tomato.com')
    RETURNING "id"
)
INSERT INTO "users" ("id", "department_id", "name", "email", "updated_at")
SELECT gen_random_uuid(), "id", 'Admin', 'admin@tomato.com', CURRENT_TIMESTAMP
FROM "department";
