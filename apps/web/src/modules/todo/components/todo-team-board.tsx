"use client";

import { DataState } from "@tomato/ui";
import type { User } from "@/modules/user";
import { useNow } from "../hooks/use-now";
import { useTodos } from "../hooks/use-todos";
import { addDays, toRange } from "../utils/date-range";
import { findTodoHighlights, getOpenStartTimes } from "../utils/find-todo-highlights";
import { groupByOwner } from "../utils/group-by-owner";
import { TodoUserCard } from "./todo-user-card";

interface TodoTeamBoardProps {
  departmentId: string;
  users: User[];
  isLoadingUsers: boolean;
  hasUsersError: boolean;
  currentUserId?: string;
  today: Date;
  onOpenUser: (userId: string) => void;
}

// Today's todos of every user of the department, one card per user; only the current user's can be changed.
export function TodoTeamBoard({
  departmentId,
  users,
  isLoadingUsers,
  hasUsersError,
  currentUserId,
  today,
  onOpenUser,
}: TodoTeamBoardProps) {
  const { todos, isLoading, hasError, edit, setCompleted, remove } = useTodos(
    departmentId,
    toRange(today, addDays(today, 1)),
  );
  const now = useNow(getOpenStartTimes(todos));
  const todosByOwner = groupByOwner(todos);

  return (
    <DataState
      isLoading={isLoading || isLoadingUsers}
      hasError={hasError || hasUsersError}
      isEmpty={users.length === 0}
      errorMessage="Could not load the todos."
      emptyMessage="No users in this department."
    >
      <div className="grid grid-cols-[repeat(auto-fill,minmax(24rem,1fr))] items-start gap-x-6 gap-y-8">
        {users.map((user) => {
          const userTodos = todosByOwner.get(user.id) ?? [];
          const isCurrentUser = user.id === currentUserId;
          return (
            <TodoUserCard
              key={user.id}
              user={user}
              todos={userTodos}
              highlights={findTodoHighlights(userTodos, now)}
              isCurrentUser={isCurrentUser}
              onOpen={() => onOpenUser(user.id)}
              {...(isCurrentUser && { onToggle: setCompleted, onDelete: remove, onEdit: edit })}
            />
          );
        })}
      </div>
    </DataState>
  );
}
