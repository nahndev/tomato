import { Typography } from "@tomato/ui";
import type { Todo, TodoDraft } from "../todo.types";
import type { TodoHighlights } from "../utils/find-todo-highlights";
import { TodoItem } from "./todo-item";

interface TodoListProps {
  title: string;
  todos: Todo[];
  highlights: TodoHighlights;
  onToggle?: (id: string, isCompleted: boolean) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, draft: TodoDraft) => void;
}

export function TodoList({ title, todos, highlights, onToggle, onDelete, onEdit }: TodoListProps) {
  if (todos.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <Typography className="px-3 text-xs font-medium text-muted-foreground">
        {title} ({todos.length})
      </Typography>
      <ul className="flex flex-col rounded-lg bg-card p-1 shadow-card">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            isCurrent={highlights.currentIds.has(todo.id)}
            isDelayed={highlights.delayedIds.has(todo.id)}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
      </ul>
    </section>
  );
}
