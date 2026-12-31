import { JobList } from "@/modules/job";
import { PageLayout } from "@/modules/system";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout title="Jobs" description="What the users of the department do" search>
      <JobList departmentId={slug} />
    </PageLayout>
  );
}
