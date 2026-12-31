"use client";

import { useAutoSave } from "@/shared/hooks/use-auto-save";
import { toast } from "@tomato/ui";
import { AUTO_SAVE_DELAY_MS } from "../board-editor.constants";

export function useSettingAutoSave<T>(value: T | null, onSave: (value: T) => Promise<unknown>) {
  const { status } = useAutoSave({
    value,
    delay: AUTO_SAVE_DELAY_MS,
    save: async (next) => {
      await onSave(next);
    },
    onErrorAfterUnmount: () => toast.error("Could not save the last change of the board settings"),
  });
  return status;
}
