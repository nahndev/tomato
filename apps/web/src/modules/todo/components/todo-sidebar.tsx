"use client";

import { Badge, cn, Typography } from "@tomato/ui";
import { UsersIcon } from "lucide-react";
import type { ReactNode } from "react";
import { getSidebarItemClass } from "@/modules/system";
import { getUserFullName, type User } from "@/modules/user";
import { TODO_EVERYONE_ITEM } from "../todo.constants";
import type { TodoSummary } from "../utils/summarize-todos";
import { TodoUserAvatar } from "./todo-user-avatar";

function CountBadge({ count, isDanger = false }: { count: number; isDanger?: boolean }) {
  if (count === 0) return null;
  return (
    <Badge variant={isDanger ? "default" : "secondary"} className={cn("ml-auto min-w-4 px-1.5 py-0 text-[11px] tabular-nums", isDanger ? "danger" : "neutral")}>
      {count}
    </Badge>
  );
}

function TodoSidebarItem({ isSelected, onSelect, children }: { isSelected: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-current={isSelected ? "page" : undefined} className={getSidebarItemClass()} onClick={onSelect}>
      {children}
    </button>
  );
}

interface TodoSidebarProps {
  users: User[];
  summaries: Map<string, TodoSummary>;
  selected: string;
  onSelect: (item: string) => void;
}

export function TodoSidebar({ users, summaries, selected, onSelect }: TodoSidebarProps) {
  return (
    <nav aria-label="Users" className="flex shrink-0 flex-col gap-4 md:sticky md:top-6 md:w-56 md:self-start">
      <TodoSidebarItem isSelected={selected === TODO_EVERYONE_ITEM} onSelect={() => onSelect(TODO_EVERYONE_ITEM)}>
        <UsersIcon className="size-5 shrink-0" strokeWidth={1.75} />
        <Typography className="truncate text-sm">Everyone</Typography>
        <CountBadge count={users.length} />
      </TodoSidebarItem>
      {users.length > 0 && (
        <div className="flex flex-col gap-2">
          <Typography className="truncate px-2 text-xs font-medium text-muted-foreground">Users</Typography>
          <ul className="flex flex-col gap-2">
            {users.map((user) => {
              const summary = summaries.get(user.id);
              return (
                <li key={user.id}>
                  <TodoSidebarItem isSelected={selected === user.id} onSelect={() => onSelect(user.id)}>
                    <TodoUserAvatar user={user} className="size-5" />
                    <Typography className="truncate text-sm">{getUserFullName(user)}</Typography>
                    <CountBadge count={summary?.openCount ?? 0} isDanger={Boolean(summary?.overdueCount)} />
                  </TodoSidebarItem>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </nav>
  );
}
