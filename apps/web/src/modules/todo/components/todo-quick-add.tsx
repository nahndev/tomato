"use client";

import { Button, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { type FormEvent, useCallback, useRef, useState } from "react";
import { todoTitleSchema } from "../todo.schemas";
import { formatStartAt } from "../utils/format-start-at";
import { type ParsedTodoTitle, parseTodoTitle } from "../utils/parse-todo-title";
import { TodoTitleEditor } from "./todo-title-editor/todo-title-editor";

interface TodoQuickAddProps {
  onAdd: (todo: ParsedTodoTitle) => Promise<void>;
}

export function TodoQuickAdd({ onAdd }: TodoQuickAddProps) {
  const [value, setValue] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const isSubmittingRef = useRef(false);
  const parsed = parseTodoTitle(value);
  const canSubmit = todoTitleSchema.safeParse(parsed.title).success;

  const submit = useCallback(async () => {
    const todo = parseTodoTitle(value);
    if (!todoTitleSchema.safeParse(todo.title).success || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    try {
      await onAdd(todo);
      setValue("");
      setEditorKey((key) => key + 1);
    } catch {
      toast.error("Could not add the todo");
    } finally {
      isSubmittingRef.current = false;
    }
  }, [value, onAdd]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <TodoTitleEditor
          key={editorKey}
          placeholder="e.g. Send report tomorrow 9:30, Team meeting 22/12 14:00"
          onChange={setValue}
          onSubmit={() => void submit()}
        />
        <Button type="submit" disabled={!canSubmit}>
          <PlusIcon className="size-4" strokeWidth={2} />
          <Typography>Add todo</Typography>
        </Button>
      </div>
      {parsed.startAt && (
        <Typography as="p" className="px-1 text-sm text-muted-foreground">
          Start: {formatStartAt(parsed.startAt)} · Title: {parsed.title}
        </Typography>
      )}
    </form>
  );
}
