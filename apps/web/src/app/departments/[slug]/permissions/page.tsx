import { PermissionSetup } from "@/modules/permissions";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Permissions" description="What each role can do with documents and users">
      <PermissionSetup departmentId={slug} />
    </PageLayout>
  );
}
