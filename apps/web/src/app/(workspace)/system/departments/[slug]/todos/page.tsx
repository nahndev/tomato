import { DepartmentNavigation } from "@/modules/department-workspace";
import { TodoPage } from "@/modules/todo";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <TodoPage departmentId={slug} navigation={<DepartmentNavigation slug={slug} />} />;
}
