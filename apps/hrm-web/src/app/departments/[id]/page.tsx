import { UserList } from "@/modules/user";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return <UserList key={id} departmentId={id} />;
}
