-- AlterTable
ALTER TABLE "todos" ADD COLUMN "raw" TEXT;

-- Backfill: existing todos keep their title as the typed line.
UPDATE "todos" SET "raw" = "title";

-- AlterTable
ALTER TABLE "todos" ALTER COLUMN "raw" SET NOT NULL;
