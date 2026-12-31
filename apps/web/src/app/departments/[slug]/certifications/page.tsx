import { DepartmentCertifications } from "@/modules/certification";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Certifications" description="Certifications of every user of the department" search>
      <DepartmentCertifications departmentId={slug} />
    </PageLayout>
  );
}
