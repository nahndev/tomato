"use client";

import { toast, Typography } from "@tomato/ui";
import { useRelativeDayTime } from "@tomato/use-relative-time";
import { PlusIcon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useTodoTags } from "../hooks/use-todo-tags";
import { todoTitleSchema } from "../todo.schemas";
import type { TodoDraft } from "../todo.types";
import { toTodoDraft } from "../utils/parse-todo-title";
import { TodoTitleEditor } from "./todo-title-editor/todo-title-editor";

interface TodoQuickAddProps {
  departmentId: string;
  onAdd: (draft: TodoDraft) => Promise<void>;
}

export function TodoQuickAdd({ departmentId, onAdd }: TodoQuickAddProps) {
  const { colors } = useTodoTags(departmentId);
  const [value, setValue] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const isSubmittingRef = useRef(false);
  const parsed = toTodoDraft(value);
  const deadline = useRelativeDayTime(parsed.deadlineAt);

  const submit = useCallback(async () => {
    const draft = toTodoDraft(value);
    if (!todoTitleSchema.safeParse(draft.title).success || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    try {
      await onAdd(draft);
      setValue("");
      setEditorKey((key) => key + 1);
    } catch {
      toast.error("Could not add the todo");
    } finally {
      isSubmittingRef.current = false;
    }
  }, [value, onAdd]);

  return (
    <div className="flex items-center gap-2 px-6 py-2">
      <PlusIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <TodoTitleEditor
        key={editorKey}
        placeholder="Add a todo, e.g. Send report tomorrow 9:30"
        tagColors={colors}
        className="h-8 border-transparent bg-transparent px-1 py-1.5 hover:border-transparent focus-visible:border-transparent focus-visible:shadow-none"
        onChange={setValue}
        onSubmit={() => void submit()}
      />
      <Typography className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {deadline && `${deadline} · `}Enter to save
      </Typography>
    </div>
  );
}
