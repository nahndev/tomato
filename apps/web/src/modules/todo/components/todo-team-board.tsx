import { DataState, Typography } from "@tomato/ui";
import type { User } from "@/modules/user";
import { EMPTY_TODO_SUMMARY, type TodoSummary } from "../utils/summarize-todos";
import { TodoMemberRow } from "./todo-member-row";

interface TodoTeamBoardProps {
  users: User[];
  summaries: Map<string, TodoSummary>;
  now: Date;
  isLoading: boolean;
  hasError: boolean;
  currentUserId?: string;
  onOpenUser: (userId: string) => void;
  onAddTodo?: () => void;
}

// What every user of the department works on now, with their progress of today.
export function TodoTeamBoard({
  users,
  summaries,
  now,
  isLoading,
  hasError,
  currentUserId,
  onOpenUser,
  onAddTodo,
}: TodoTeamBoardProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card [&>p]:p-6">
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={users.length === 0}
        errorMessage="Could not load the todos."
        emptyMessage="No users in this department."
      >
        <div className="flex justify-between border-b border-border px-5 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <Typography>Member · Working on now</Typography>
          <Typography className="hidden sm:inline">Progress today</Typography>
        </div>
        <ul className="divide-y divide-border">
          {users.map((user) => {
            const isCurrentUser = user.id === currentUserId;
            return (
              <TodoMemberRow
                key={user.id}
                user={user}
                summary={summaries.get(user.id) ?? EMPTY_TODO_SUMMARY}
                now={now}
                isCurrentUser={isCurrentUser}
                onOpen={() => onOpenUser(user.id)}
                onAddTodo={isCurrentUser ? onAddTodo : undefined}
              />
            );
          })}
        </ul>
      </DataState>
    </div>
  );
}
