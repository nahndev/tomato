-- AlterTable
ALTER TABLE "todos" RENAME COLUMN "start_at" TO "deadline_at";

-- RenameIndex
ALTER INDEX "todos_department_id_start_at_idx" RENAME TO "todos_department_id_deadline_at_idx";
