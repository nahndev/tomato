"use client";

import { Button, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useEffect } from "react";
import { TODO_NEW_SHORTCUT } from "../todo.constants";

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select")));
}

interface TodoHeaderProps {
  now: Date;
  memberCount: number;
  overdueCount: number;
  /** Only given when the current user is a member of the department. */
  onNewTodo?: () => void;
}

export function TodoHeader({ now, memberCount, overdueCount, onNewTodo }: TodoHeaderProps) {
  useEffect(() => {
    if (!onNewTodo) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== TODO_NEW_SHORTCUT || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      onNewTodo?.();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNewTodo]);

  return (
    <header className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <Typography as="h1" className="text-xl font-medium">
          Today
        </Typography>
        <Typography as="p" className="text-sm text-muted-foreground">
          {now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} · {memberCount}{" "}
          {memberCount === 1 ? "member" : "members"}
          {overdueCount > 0 && ` · ${overdueCount} overdue`}
        </Typography>
      </div>
      {onNewTodo && (
        <Button size="sm" onClick={onNewTodo}>
          <PlusIcon />
          <Typography>New todo</Typography>
          <Typography
            as="kbd"
            className="rounded bg-primary-foreground/20 px-1 font-sans text-[10px] leading-4 uppercase"
            aria-label={`Shortcut ${TODO_NEW_SHORTCUT}`}
          >
            {TODO_NEW_SHORTCUT}
          </Typography>
        </Button>
      )}
    </header>
  );
}
