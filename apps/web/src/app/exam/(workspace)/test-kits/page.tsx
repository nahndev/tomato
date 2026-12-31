import { TestKitList } from "@/modules/exam";
import { PageLayout } from "@/modules/system";

export default function TestKitsPage() {
  return (
    <PageLayout title="Test kits" description="Sets of questions used by the exams" search>
      <TestKitList />
    </PageLayout>
  );
}
