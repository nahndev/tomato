import { TodoHistory } from "@/modules/todo";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <TodoHistory departmentId={slug} />;
}
