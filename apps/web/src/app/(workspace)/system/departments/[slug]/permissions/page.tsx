import { PermissionSetup } from "@/modules/permissions";
import { DepartmentNavigation } from "@/modules/department-workspace";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Permissions" description="What each role can do with documents and users" navigation={<DepartmentNavigation slug={slug} />}>
      <PermissionSetup departmentId={slug} />
    </PageLayout>
  );
}
