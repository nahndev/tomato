"use client";

import { Button, Typography } from "@tomato/ui";
import { ArrowRightIcon } from "lucide-react";
import { getUserFullName, type User } from "@/modules/user";
import type { Todo, TodoDraft } from "../todo.types";
import type { TodoHighlights } from "../utils/find-todo-highlights";
import { TodoBoard } from "./todo-board";
import { TodoUserAvatar } from "./todo-user-avatar";

interface TodoUserCardProps {
  user: User;
  todos: Todo[];
  highlights: TodoHighlights;
  isCurrentUser: boolean;
  onOpen: () => void;
  /** Only given for the current user's own todos. */
  onToggle?: (id: string, isCompleted: boolean) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onEdit?: (id: string, draft: TodoDraft) => Promise<void>;
}

// One user's todos of today on the board of every user.
export function TodoUserCard({ user, todos, highlights, isCurrentUser, onOpen, ...handlers }: TodoUserCardProps) {
  const fullName = getUserFullName(user);
  const doneCount = todos.filter((todo) => todo.completedAt).length;

  return (
    <section aria-label={`Todos of ${fullName}`} className="flex min-w-0 flex-col gap-3">
      <header className="flex items-center gap-2 px-3">
        <TodoUserAvatar user={user} />
        <Typography className="min-w-0 flex-1 truncate text-sm font-medium" title={fullName}>
          {fullName}
          {isCurrentUser && <Typography className="text-muted-foreground"> (you)</Typography>}
        </Typography>
        <Typography className="text-xs text-muted-foreground tabular-nums">
          {doneCount}/{todos.length}
        </Typography>
        <Button variant="ghost" size="icon-xs" aria-label={`Open the todos of ${fullName}`} onClick={onOpen}>
          <ArrowRightIcon />
        </Button>
      </header>
      <TodoBoard
        todos={todos}
        isLoading={false}
        hasError={false}
        emptyMessage="No todos today."
        highlights={highlights}
        {...handlers}
      />
    </section>
  );
}
