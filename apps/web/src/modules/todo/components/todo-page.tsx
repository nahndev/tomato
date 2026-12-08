"use client";

import { Badge, cn, Tabs, TabsContent, TabsList, TabsTrigger, Toaster, Typography } from "@tomato/ui";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { useSession } from "@/modules/auth";
import { getUserFullName, useAllUsers } from "@/modules/user";
import { useNow } from "../hooks/use-now";
import { useTodos } from "../hooks/use-todos";
import { TODO_EVERYONE_TAB } from "../todo.constants";
import type { Todo } from "../todo.types";
import { addDays, startOfDay, toRange } from "../utils/date-range";
import { findDoneToday } from "../utils/find-done-today";
import { groupByOwner } from "../utils/group-by-owner";
import { orderTodoUsers } from "../utils/order-todo-users";
import { summarizeTodos } from "../utils/summarize-todos";
import { withErrorToast } from "../utils/with-error-toast";
import { TodoHeader } from "./todo-header";
import { TodoHistory } from "./todo-history";
import { TodoTeamBoard } from "./todo-team-board";
import { TodoUserAvatar } from "./todo-user-avatar";
import { TodoUserBoard } from "./todo-user-board";

// Deadlines of the open todos: the sections change from them on.
function getOpenDeadlines(todos: Todo[]): Date[] {
  return todos.filter((todo) => !todo.completedAt && todo.deadlineAt).map((todo) => new Date(todo.deadlineAt as string));
}

function CountBadge({ count, isDanger = false }: { count: number; isDanger?: boolean }) {
  if (count === 0) return null;
  return (
    <Badge variant={isDanger ? "default" : "secondary"} className={cn("min-w-4 px-1.5 py-0 text-[11px] tabular-nums", isDanger ? "danger" : "neutral")}>
      {count}
    </Badge>
  );
}

// Tabs: the board of every user of the department, then one tab per user (the current user first, when a member).
export function TodoPage({ departmentId }: { departmentId: string }) {
  const today = startOfDay(useNow());
  const { user: currentUser } = useSession();
  const { users, isLoading: isLoadingUsers, hasError: hasUsersError } = useAllUsers(departmentId);
  const members = orderTodoUsers(users, currentUser?.id);
  const { todos, isLoading, hasError, add, edit, setCompleted, remove } = useTodos(
    departmentId,
    toRange(today, addDays(today, 1)),
  );
  const now = useNow(getOpenDeadlines(todos));
  const [tab, setTab] = useState(TODO_EVERYONE_TAB);
  const [quickAddKey, setQuickAddKey] = useState(0);

  const todosByOwner = groupByOwner(todos);
  const summaries = new Map(members.map((user) => [user.id, summarizeTodos(todosByOwner.get(user.id) ?? [], now)]));
  const overdueCount = [...summaries.values()].reduce((count, summary) => count + summary.overdueCount, 0);
  const ownUserId = members.find((user) => user.id === currentUser?.id)?.id;
  const ownHandlers = {
    onToggle: withErrorToast(setCompleted, "Could not update the todo"),
    onDelete: withErrorToast(remove, "Could not delete the todo"),
    onEdit: withErrorToast(edit, "Could not save the todo"),
  };

  const openNewTodo = ownUserId
    ? () => {
        setTab(ownUserId);
        setQuickAddKey((key) => key + 1);
      }
    : undefined;

  return (
    <div className="flex w-full max-w-4xl flex-1 flex-col gap-4">
      <TodoHeader now={now} memberCount={members.length} overdueCount={overdueCount} onNewTodo={openNewTodo} />
      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        <TabsList aria-label="Users" className="w-full justify-start overflow-x-auto">
          <TabsTrigger value={TODO_EVERYONE_TAB} className="flex-none">
            <UsersIcon />
            <Typography>Everyone</Typography>
            <CountBadge count={members.length} />
          </TabsTrigger>
          {members.map((user) => {
            const summary = summaries.get(user.id);
            return (
              <TabsTrigger key={user.id} value={user.id} className="flex-none">
                <TodoUserAvatar user={user} className="size-5" />
                <Typography>{getUserFullName(user)}</Typography>
                <CountBadge count={summary?.openCount ?? 0} isDanger={Boolean(summary?.overdueCount)} />
              </TabsTrigger>
            );
          })}
        </TabsList>
        <TabsContent value={TODO_EVERYONE_TAB}>
          <TodoTeamBoard
            users={members}
            summaries={summaries}
            now={now}
            isLoading={isLoading || isLoadingUsers}
            hasError={hasError || hasUsersError}
            currentUserId={currentUser?.id}
            onOpenUser={setTab}
            onAddTodo={openNewTodo}
          />
        </TabsContent>
        {members.map((user) => {
          const isOwner = user.id === ownUserId;
          const userTodos = todosByOwner.get(user.id) ?? [];
          return (
            <TabsContent key={user.id} value={user.id} className="flex flex-col gap-6">
              <TodoUserBoard
                key={isOwner ? quickAddKey : undefined}
                todos={userTodos}
                now={now}
                isLoading={isLoading}
                hasError={hasError}
                {...(isOwner && { onAdd: add, ...ownHandlers })}
              />
              <TodoHistory
                departmentId={departmentId}
                ownerId={user.id}
                doneToday={findDoneToday(userTodos, now)}
                now={now}
                isOwner={isOwner}
              />
            </TabsContent>
          );
        })}
      </Tabs>
      <Toaster />
    </div>
  );
}
