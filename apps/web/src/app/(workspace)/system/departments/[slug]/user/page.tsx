import { UserList } from "@/modules/user";
import { DepartmentNavigation } from "@/modules/department-workspace";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Users" description="Members of this department" search navigation={<DepartmentNavigation slug={slug} />}>
      <UserList departmentId={slug} />
    </PageLayout>
  );
}
