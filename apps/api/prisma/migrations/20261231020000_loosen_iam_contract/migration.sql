-- AlterTable
ALTER TABLE "users" ALTER COLUMN "account_id" SET DATA TYPE TEXT;

-- IAM now decides when a session ends: the expiry only drops rows whose cookie is gone.
UPDATE "sessions" SET "expires_at" = "created_at" + INTERVAL '400 days' WHERE "expires_at" > (now() AT TIME ZONE 'UTC');
