import { UserCertifications } from "@/modules/certification";
import { UserDetail } from "@/modules/user";

interface PageProps {
  params: Promise<{ id: string; user: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id, user: userId } = await params;

  return (
    <UserDetail key={userId} departmentId={id} userId={userId}>
      <UserCertifications departmentId={id} userId={userId} />
    </UserDetail>
  );
}
