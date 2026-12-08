-- CreateIndex
CREATE INDEX "todos_department_id_completed_at_idx" ON "todos"("department_id", "completed_at");
