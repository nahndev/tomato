-- AlterTable
ALTER TABLE "submissions" ADD COLUMN     "given_title" TEXT NOT NULL DEFAULT '';

UPDATE "submissions" SET "given_title" = "title";
