"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { DataState, toast } from "@tomato/ui";
import { useRouter } from "next/navigation";
import type { CreateBoardInput } from "../../board.schemas";
import { useBoards } from "../../hooks/use-boards";
import { BoardCard } from "./board-card";
import { BoardCreateForm } from "./board-create-form";

export function BoardList() {
  const router = useRouter();
  const { boards, isLoading, hasError, add, remove } = useBoards();
  const query = useSearchValue();

  const visibleBoards = boards.filter((board) => board.name.toLowerCase().includes(query.toLowerCase()));

  async function handleCreate(input: CreateBoardInput) {
    const board = await add(input);
    router.push(`/system/boards/${board.id}`);
  }

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the board");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <BoardCreateForm onCreate={handleCreate} />
      </PageActionPortal>

      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleBoards.length === 0}
        errorMessage="Could not load the boards."
        emptyMessage={boards.length === 0 ? "No boards yet." : "No board matches."}
        loadingClassName="flex-1 py-0"
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
          {visibleBoards.map((board) => (
            <BoardCard key={board.id} board={board} onDelete={handleDelete} />
          ))}
        </div>
      </DataState>
    </div>
  );
}
