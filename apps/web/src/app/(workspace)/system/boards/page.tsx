import { BoardList } from "@/modules/board";
import { PageLayout } from "@/modules/system";

export default function BoardsPage() {
  return (
    <PageLayout title="Boards" description="Boards that collect form submissions" search>
      <BoardList />
    </PageLayout>
  );
}
