"use client";

import { ErrorCode } from "@/shared/constants/error-code.constants";
import { ColorPicker } from "@tomato/color";
import { normalizeHexColor, normalizeTodoTagName } from "@tomato/protocol";
import { Input, toast, Typography } from "@tomato/ui";
import { useState } from "react";
import { AutoSaveStatus, useAutoSave } from "@/shared/hooks/use-auto-save";
import { getApiError } from "@/shared/lib/api-client";
import { TODO_TAG_AUTO_SAVE_DELAY } from "../todo.constants";
import type { TodoTag, UpdateTodoTagInput } from "../todo.types";

interface TodoTagItemProps {
  tag: TodoTag;
  onUpdate: (input: UpdateTodoTagInput) => Promise<void>;
}

export function TodoTagItem({ tag, onUpdate }: TodoTagItemProps) {
  const [color, setColor] = useState(tag.color);
  const [draftName, setDraftName] = useState<string | null>(null);
  const { status } = useAutoSave({
    value: normalizeHexColor(color),
    delay: TODO_TAG_AUTO_SAVE_DELAY,
    save: (value) => onUpdate({ color: value }),
    onErrorAfterUnmount: () => toast.error("Could not save the tag color"),
  });

  async function rename() {
    const name = normalizeTodoTagName(draftName);
    setDraftName(null);
    if (!name || name === tag.name) return;
    try {
      await onUpdate({ name });
    } catch (error) {
      toast.error(getApiError(error)?.code === ErrorCode.CONFLICT ? "This tag already exists" : "Could not rename the tag");
    }
  }

  return (
    <div className="flex h-9 items-center gap-3 px-2">
      <ColorPicker
        value={color}
        onChange={setColor}
        aria-invalid={status === AutoSaveStatus.ERROR || normalizeHexColor(color) === null}
        className="size-5 rounded-full"
      />
      {draftName === null ? (
        <Typography className="truncate text-sm" title="Double click to rename" onDoubleClick={() => setDraftName(tag.name)}>
          #{tag.name}
        </Typography>
      ) : (
        <Input
          autoFocus
          value={draftName}
          onChange={(event) => setDraftName(event.target.value)}
          onBlur={() => void rename()}
          onKeyDown={(event) => {
            if (event.key === "Enter") void rename();
            if (event.key === "Escape") setDraftName(null);
          }}
          aria-label={`Name of #${tag.name}`}
          aria-invalid={normalizeTodoTagName(draftName) === null}
          className="h-8"
        />
      )}
    </div>
  );
}
