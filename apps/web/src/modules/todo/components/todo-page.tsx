"use client";

import { parseAsString, useQueryState } from "nuqs";
import { type ReactNode, useState } from "react";
import { useSession } from "@/modules/auth";
import { PageLayout } from "@/modules/system";
import { useAllUsers } from "@/modules/user";
import { useNewTodoShortcut } from "../hooks/use-new-todo-shortcut";
import { useNow } from "../hooks/use-now";
import { useTodos } from "../hooks/use-todos";
import { TODO_EVERYONE_ITEM } from "../todo.constants";
import type { Todo } from "../todo.types";
import { addDays, startOfDay, toRange } from "../utils/date-range";
import { findDoneToday } from "../utils/find-done-today";
import { groupByOwner } from "../utils/group-by-owner";
import { orderTodoUsers } from "../utils/order-todo-users";
import { summarizeTodos } from "../utils/summarize-todos";
import { withErrorToast } from "../utils/with-error-toast";
import { TodoHistory } from "./todo-history";
import { TodoSidebar } from "./todo-sidebar";
import { TodoTeamBoard } from "./todo-team-board";
import { TodoUserBoard } from "./todo-user-board";

// Deadlines of the open todos: the sections change from them on.
function getOpenDeadlines(todos: Todo[]): Date[] {
  return todos.filter((todo) => !todo.completedAt && todo.deadlineAt).map((todo) => new Date(todo.deadlineAt as string));
}

// Sidebar: the board of every user of the department, then one item per user (the current user first, when a member).
export function TodoPage({ departmentId, navigation }: { departmentId: string; navigation?: ReactNode }) {
  const today = startOfDay(useNow());
  const { user: currentUser } = useSession();
  const { users, isLoading: isLoadingUsers, hasError: hasUsersError } = useAllUsers(departmentId);
  const members = orderTodoUsers(users, currentUser?.id);
  const { todos, isLoading, hasError, add, edit, setCompleted, remove } = useTodos(
    departmentId,
    toRange(today, addDays(today, 1)),
  );
  const now = useNow(getOpenDeadlines(todos));
  const [selected, setSelected] = useQueryState(
    "user",
    parseAsString.withDefault(TODO_EVERYONE_ITEM).withOptions({ history: "push" }),
  );
  const [quickAddKey, setQuickAddKey] = useState(0);

  const todosByOwner = groupByOwner(todos);
  const summaries = new Map(members.map((user) => [user.id, summarizeTodos(todosByOwner.get(user.id) ?? [], now)]));
  const overdueCount = [...summaries.values()].reduce((count, summary) => count + summary.overdueCount, 0);
  const ownUserId = members.find((user) => user.id === currentUser?.id)?.id;
  const selectedUser = members.find((user) => user.id === selected);
  const ownHandlers = {
    onToggle: withErrorToast(setCompleted, "Could not update the todo"),
    onDelete: withErrorToast(remove, "Could not delete the todo"),
    onEdit: withErrorToast(edit, "Could not save the todo"),
  };

  const openNewTodo = ownUserId
    ? () => {
        setSelected(ownUserId);
        setQuickAddKey((key) => key + 1);
      }
    : undefined;

  useNewTodoShortcut(openNewTodo);

  const description = [
    now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }),
    `${members.length} ${members.length === 1 ? "member" : "members"}`,
    ...(overdueCount > 0 ? [`${overdueCount} overdue`] : []),
  ].join(" · ");

  const isOwner = selectedUser?.id === ownUserId;
  const selectedTodos = selectedUser ? (todosByOwner.get(selectedUser.id) ?? []) : [];

  return (
    <PageLayout title="Today" description={description} navigation={navigation}>
      <div className="flex w-full flex-1 flex-col gap-8 p-4 md:flex-row">
        <TodoSidebar departmentId={departmentId} users={members} summaries={summaries} selected={selectedUser?.id ?? TODO_EVERYONE_ITEM} onSelect={setSelected} />
        <div className="flex w-full min-w-0 flex-1 flex-col gap-8">
          {selectedUser ? (
            <div key={selectedUser.id} className="flex flex-col gap-6">
              <TodoUserBoard
                key={isOwner ? quickAddKey : undefined}
                departmentId={departmentId}
                todos={selectedTodos}
                now={now}
                isLoading={isLoading}
                hasError={hasError}
                {...(isOwner && { onAdd: add, ...ownHandlers })}
              />
              <TodoHistory
                departmentId={departmentId}
                ownerId={selectedUser.id}
                doneToday={findDoneToday(selectedTodos, now)}
                now={now}
                isOwner={isOwner}
              />
            </div>
          ) : (
            <TodoTeamBoard
              users={members}
              summaries={summaries}
              now={now}
              isLoading={isLoading || isLoadingUsers}
              hasError={hasError || hasUsersError}
              currentUserId={currentUser?.id}
              onOpenUser={setSelected}
              onAddTodo={openNewTodo}
            />
          )}
        </div>
      </div>
    </PageLayout>
  );
}
