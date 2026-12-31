import { TestKitDetail } from "@/modules/exam";

interface TestKitPageProps {
  params: Promise<{ id: string }>;
}

export default async function TestKitPage({ params }: TestKitPageProps) {
  const { id } = await params;
  return <TestKitDetail testKitId={id} />;
}
