import { cn, Typography } from "@tomato/ui";
import type { Todo, TodoHandlers } from "../todo.types";
import { TodoItem } from "./todo-item";

interface TodoSectionProps extends TodoHandlers {
  title: string;
  todos: Todo[];
  now: Date;
  isDanger?: boolean;
}

export function TodoSection({ title, todos, now, isDanger = false, ...handlers }: TodoSectionProps) {
  return (
    <section aria-label={title} className="flex flex-col border-b border-border p-1 last:border-b-0">
      <Typography
        as="h3"
        className={cn(
          "pt-2 pr-3 pb-1 pl-10 text-[11px] font-medium tracking-wide uppercase",
          isDanger ? "text-danger" : "text-muted-foreground",
        )}
      >
        {title} · {todos.length}
      </Typography>
      <ul className="flex flex-col">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} now={now} {...handlers} />
        ))}
      </ul>
    </section>
  );
}
