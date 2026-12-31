import { CertificationTypeList } from "@/modules/certification-type";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return <CertificationTypeList key={id} departmentId={id} />;
}
