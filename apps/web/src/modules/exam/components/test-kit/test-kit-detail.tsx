"use client";

import { PageLayout } from "@/modules/system";
import { Spinner } from "@tomato/ui";
import { notFound } from "next/navigation";
import { useTestKit } from "../../hooks/use-test-kit";
import { QuestionList } from "./question-list";
import { QuestionTypeCounts } from "./question-type-counts";

export function TestKitDetail({ testKitId }: { testKitId: string }) {
  const { testKit, isLoading, hasError } = useTestKit(testKitId);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (hasError || !testKit) notFound();

  return (
    <PageLayout
      title={testKit.name}
      description="Questions of the test kit"
      navigation={<QuestionTypeCounts typeCounts={testKit.typeCounts} />}
    >
      <QuestionList testKitId={testKitId} />
    </PageLayout>
  );
}
