import { DocumentList } from "@/modules/documents";
import { DepartmentNavigation } from "@/modules/department-workspace";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Documents" description="Documents of this department" search navigation={<DepartmentNavigation slug={slug} />}>
      <DocumentList departmentId={slug} />
    </PageLayout>
  );
}
