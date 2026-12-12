"use client";

import { useEffect } from "react";
import { TODO_NEW_SHORTCUT } from "../todo.constants";

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select")));
}

export function useNewTodoShortcut(onNewTodo?: () => void) {
  useEffect(() => {
    if (!onNewTodo) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== TODO_NEW_SHORTCUT || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      onNewTodo?.();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNewTodo]);
}
