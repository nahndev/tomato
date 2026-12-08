"use client";

import { useCallback, useRef, useState } from "react";
import { useTodoTags } from "../hooks/use-todo-tags";
import { todoTitleSchema } from "../todo.schemas";
import type { Todo, TodoDraft } from "../todo.types";
import { toTodoDraft } from "../utils/parse-todo-title";
import { TodoTitleEditor } from "./todo-title-editor/todo-title-editor";

interface TodoItemEditorProps {
  todo: Todo;
  onSave: (draft: TodoDraft) => void;
  onClose: () => void;
}

export function TodoItemEditor({ todo, onSave, onClose }: TodoItemEditorProps) {
  const [value, setValue] = useState(todo.raw);
  const { colors } = useTodoTags(todo.departmentId);
  const isClosedRef = useRef(false);
  // Relative words ("tomorrow", "now") keep meaning what they meant when the todo was written.
  const draft = toTodoDraft(value, new Date(todo.createdAt));
  const isValid = todoTitleSchema.safeParse(draft.title).success;

  const close = useCallback(() => {
    isClosedRef.current = true;
    onClose();
  }, [onClose]);

  const save = useCallback(() => {
    if (isClosedRef.current || !isValid) return;
    if (draft.raw !== todo.raw) onSave(draft);
    close();
  }, [isValid, draft, todo.raw, onSave, close]);

  return (
    <TodoTitleEditor
      placeholder="e.g. Send report tomorrow 9:30"
      initialValue={todo.raw}
      tagColors={colors}
      className="h-8 py-1.5"
      onChange={setValue}
      onSubmit={save}
      onCancel={close}
      onBlur={isValid ? save : close}
    />
  );
}
