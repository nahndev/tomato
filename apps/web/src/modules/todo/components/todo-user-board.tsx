"use client";

import { cn, DataState } from "@tomato/ui";
import { TodoSection as Section } from "../todo.constants";
import type { Todo, TodoDraft, TodoHandlers } from "../todo.types";
import { groupBySection } from "../utils/group-by-section";
import { TodoQuickAdd } from "./todo-quick-add";
import { TodoSection } from "./todo-section";

const SECTION_TITLES: Record<Section, string> = {
  [Section.OVERDUE]: "Overdue",
  [Section.TODAY]: "Today",
  [Section.UPCOMING]: "Upcoming",
};

interface TodoUserBoardProps extends TodoHandlers {
  departmentId: string;
  todos: Todo[];
  now: Date;
  isLoading: boolean;
  hasError: boolean;
  /** Only given on the current user's own board. */
  onAdd?: (draft: TodoDraft) => Promise<void>;
}

export function TodoUserBoard({ departmentId, todos, now, isLoading, hasError, onAdd, ...handlers }: TodoUserBoardProps) {
  const groups = groupBySection(todos, now);

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card [&>p]:p-6">
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={groups.length === 0 && !onAdd}
        errorMessage="Could not load the todos."
        emptyMessage="No todos today."
      >
        {groups.map(({ section, todos: sectionTodos }) => (
          <TodoSection
            key={section}
            title={SECTION_TITLES[section]}
            todos={sectionTodos}
            now={now}
            isDanger={section === Section.OVERDUE}
            {...handlers}
          />
        ))}
      </DataState>
      {onAdd && (
        <div className={cn(groups.length > 0 && "border-t border-border")}>
          <TodoQuickAdd departmentId={departmentId} onAdd={onAdd} />
        </div>
      )}
    </div>
  );
}
