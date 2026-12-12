-- AlterTable
ALTER TABLE "submissions" ADD COLUMN     "created_by_id" UUID;

-- CreateIndex
CREATE INDEX "submissions_created_by_id_idx" ON "submissions"("created_by_id");

-- AddForeignKey
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
