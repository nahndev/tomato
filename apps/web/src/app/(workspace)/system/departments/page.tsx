import { DepartmentList } from "@/modules/department";
import { PageLayout } from "@/modules/system";

export default function DepartmentsPage() {
  return (
    <PageLayout title="Departments" description="Teams and their members, roles and documents" search>
      <DepartmentList />
    </PageLayout>
  );
}
