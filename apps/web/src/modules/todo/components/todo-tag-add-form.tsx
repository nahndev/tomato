"use client";

import { ErrorCode } from "@/shared/constants/error-code.constants";
import { ColorPicker } from "@tomato/color";
import { normalizeHexColor, normalizeTodoTagName } from "@tomato/protocol";
import { Input, toast } from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { getApiError } from "@/shared/lib/api-client";
import type { CreateTodoTagInput } from "../todo.types";

interface TodoTagAddFormProps {
  defaultColor: string;
  onAdd: (input: CreateTodoTagInput) => Promise<void>;
}

export function TodoTagAddForm({ defaultColor, onAdd }: TodoTagAddFormProps) {
  const [name, setName] = useState("");
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const color = pickedColor ?? defaultColor;
  const normalizedName = normalizeTodoTagName(name);
  const normalizedColor = normalizeHexColor(color);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!normalizedName || !normalizedColor || isSaving) return;
    setIsSaving(true);
    try {
      await onAdd({ name: normalizedName, color: normalizedColor });
      setName("");
      setPickedColor(null);
    } catch (error) {
      toast.error(getApiError(error)?.code === ErrorCode.CONFLICT ? "This tag already exists" : "Could not add the tag");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex h-9 items-center gap-3 px-2">
      <ColorPicker
        value={color}
        onChange={setPickedColor}
        aria-invalid={normalizedColor === null}
        className="size-5 rounded-full"
      />
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Add tag"
        aria-label="Tag name"
        aria-invalid={name.trim() !== "" && normalizedName === null}
        disabled={isSaving}
        className="h-8"
      />
    </form>
  );
}
