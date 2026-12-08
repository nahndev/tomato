import { Badge, Button, cn, Typography } from "@tomato/ui";
import { useLate } from "@tomato/use-relative-time";
import { ChevronRightIcon } from "lucide-react";
import { getUserFullName, type User } from "@/modules/user";
import type { Todo } from "../todo.types";
import { formatTime } from "../utils/format-time";
import { isOverdue } from "../utils/is-overdue";
import type { TodoSummary } from "../utils/summarize-todos";
import { TodoTitleText } from "./todo-title-text";
import { TodoUserAvatar } from "./todo-user-avatar";

const RADIUS = 9;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface ProgressRingProps {
  done: number;
  total: number;
  className?: string;
}

function ProgressRing({ done, total, className }: ProgressRingProps) {
  const ratio = total === 0 ? 0 : done / total;
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("size-6 -rotate-90", className)}>
      <circle cx="12" cy="12" r={RADIUS} fill="none" strokeWidth="3" className="stroke-inset" />
      <circle
        cx="12"
        cy="12"
        r={RADIUS}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}
        className="stroke-primary transition-[stroke-dashoffset] duration-base ease-standard"
      />
    </svg>
  );
}

function FocusBadge({ todo, now }: { todo: Todo; now: Date }) {
  const isLate = isOverdue(todo, now);
  const late = useLate(isLate ? todo.deadlineAt : null);
  if (!todo.deadlineAt) return null;
  return isLate ? (
    <Badge className="danger">{late}</Badge>
  ) : (
    <Badge className="neutral tabular-nums">Due {formatTime(new Date(todo.deadlineAt))}</Badge>
  );
}

interface TodoMemberRowProps {
  user: User;
  summary: TodoSummary;
  now: Date;
  isCurrentUser: boolean;
  onOpen: () => void;
  /** Only given for the current user. */
  onAddTodo?: () => void;
}

export function TodoMemberRow({ user, summary, now, isCurrentUser, onOpen, onAddTodo }: TodoMemberRowProps) {
  const fullName = getUserFullName(user);
  const { focus, openCount, doneCount, total } = summary;

  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <TodoUserAvatar user={user} className="size-8" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Typography className="flex items-baseline gap-2">
          <Typography className="truncate text-sm font-medium" title={fullName}>
            {fullName}
            {isCurrentUser && " (you)"}
          </Typography>
          {openCount > 1 && (
            <Typography className="shrink-0 text-xs text-muted-foreground">+{openCount - 1} more today</Typography>
          )}
        </Typography>
        {focus ? (
          <Typography className="flex min-w-0 items-center gap-2 text-xs">
            <FocusBadge todo={focus} now={now} />
            <Typography className="truncate" title={focus.title}>
              <TodoTitleText title={focus.title} departmentId={focus.departmentId} />
            </Typography>
          </Typography>
        ) : (
          <Typography className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Typography>Nothing due today</Typography>
            {onAddTodo && (
              <>
                <Typography aria-hidden>·</Typography>
                <Button variant="link" className="h-auto p-0 text-xs" onClick={onAddTodo}>
                  <Typography>Add a todo</Typography>
                </Button>
              </>
            )}
          </Typography>
        )}
      </div>
      <Typography className="hidden shrink-0 text-xs text-muted-foreground tabular-nums sm:inline">
        {doneCount} of {total} done
      </Typography>
      <ProgressRing done={doneCount} total={total} className="size-5 shrink-0" />
      <Button variant="ghost" size="icon-xs" aria-label={`Open the todos of ${fullName}`} onClick={onOpen}>
        <ChevronRightIcon />
      </Button>
    </li>
  );
}
