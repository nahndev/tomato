-- AlterTable
ALTER TABLE "todos" ADD COLUMN "owner_id" UUID;

-- Backfill: existing todos go to the oldest user of their department; todos of a department without users are dropped.
UPDATE "todos" SET "owner_id" = (
    SELECT "users"."id" FROM "users"
    WHERE "users"."department_id" = "todos"."department_id"
    ORDER BY "users"."created_at", "users"."id"
    LIMIT 1
);
DELETE FROM "todos" WHERE "owner_id" IS NULL;

-- AlterTable
ALTER TABLE "todos" ALTER COLUMN "owner_id" SET NOT NULL;

-- CreateIndex
CREATE INDEX "todos_owner_id_idx" ON "todos"("owner_id");

-- AddForeignKey
ALTER TABLE "todos" ADD CONSTRAINT "todos_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
