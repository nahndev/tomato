import { UserList } from "@/modules/user";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Users" description="Members of this department" search>
      <UserList departmentId={slug} />
    </PageLayout>
  );
}
