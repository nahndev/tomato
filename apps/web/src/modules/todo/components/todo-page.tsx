"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger, Toaster, Typography } from "@tomato/ui";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { useSession } from "@/modules/auth";
import { getUserFullName, useAllUsers } from "@/modules/user";
import { useNow } from "../hooks/use-now";
import { TODO_EVERYONE_TAB } from "../todo.constants";
import { startOfDay } from "../utils/date-range";
import { orderTodoUsers } from "../utils/order-todo-users";
import { TodoDaily } from "./todo-daily";
import { TodoHistory } from "./todo-history";
import { TodoTeamBoard } from "./todo-team-board";
import { TodoUserAvatar } from "./todo-user-avatar";

// Tabs: the board of every user of the department, then one tab per user (the current user first, when a member).
export function TodoPage({ departmentId }: { departmentId: string }) {
  const today = startOfDay(useNow());
  const { user: currentUser } = useSession();
  const { users, isLoading, hasError } = useAllUsers(departmentId);
  const members = orderTodoUsers(users, currentUser?.id);
  const [tab, setTab] = useState(TODO_EVERYONE_TAB);

  return (
    <Tabs value={tab} onValueChange={setTab} className="w-full flex-1 gap-6">
      <TabsList aria-label="Users" className="h-auto w-full flex-wrap justify-start">
        <TabsTrigger value={TODO_EVERYONE_TAB} className="flex-none">
          <UsersIcon />
          <Typography>Everyone</Typography>
        </TabsTrigger>
        {members.map((user) => (
          <TabsTrigger key={user.id} value={user.id} className="flex-none">
            <TodoUserAvatar user={user} className="size-5" />
            <Typography>
              {getUserFullName(user)}
              {user.id === currentUser?.id && " (you)"}
            </Typography>
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={TODO_EVERYONE_TAB}>
        <TodoTeamBoard
          departmentId={departmentId}
          users={members}
          isLoadingUsers={isLoading}
          hasUsersError={hasError}
          currentUserId={currentUser?.id}
          today={today}
          onOpenUser={setTab}
        />
      </TabsContent>
      {members.map((user) => {
        const isOwner = user.id === currentUser?.id;
        return (
          <TabsContent key={user.id} value={user.id} className="flex max-w-3xl flex-col gap-8">
            <TodoDaily departmentId={departmentId} ownerId={user.id} today={today} isOwner={isOwner} />
            <TodoHistory departmentId={departmentId} ownerId={user.id} today={today} isOwner={isOwner} />
          </TabsContent>
        );
      })}
      <Toaster />
    </Tabs>
  );
}
