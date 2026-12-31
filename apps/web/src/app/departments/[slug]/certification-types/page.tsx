import { CertificationTypeList } from "@/modules/certification-type";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Certification types" description="Kinds of certifications, and when they warn before expiring" search>
      <CertificationTypeList departmentId={slug} />
    </PageLayout>
  );
}
