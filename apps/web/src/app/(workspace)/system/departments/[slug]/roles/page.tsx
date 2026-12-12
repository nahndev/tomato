import { RoleList } from "@/modules/roles";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Roles" description="Roles and the members who hold them" search>
      <RoleList departmentId={slug} />
    </PageLayout>
  );
}
