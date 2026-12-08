"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getRoot,
  BLUR_COMMAND,
  COMMAND_PRIORITY_HIGH,
  KEY_ENTER_COMMAND,
  KEY_ESCAPE_COMMAND,
  mergeRegister,
} from "lexical";
import { useEffect } from "react";
import { $syncTimeTokens, SYNC_TAG } from "./time-token-sync";

interface TimeTokenPluginProps {
  onChange: (text: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  onBlur?: () => void;
}

export function TimeTokenPlugin({ onChange, onSubmit, onCancel, onBlur }: TimeTokenPluginProps) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const unregister = editor.registerUpdateListener(({ editorState, tags }) => {
      if (!tags.has(SYNC_TAG) && !editor.isComposing()) {
        editor.update($syncTimeTokens, { tag: SYNC_TAG });
      }
      onChange(editorState.read(() => $getRoot().getTextContent().replace(/\n/g, " ")));
    });
    // Highlights the time info of an initial value.
    editor.update($syncTimeTokens, { tag: SYNC_TAG });
    return unregister;
  }, [editor, onChange]);

  useEffect(
    () =>
      mergeRegister(
        editor.registerCommand(
          KEY_ENTER_COMMAND,
          (event) => {
            event?.preventDefault();
            onSubmit();
            return true;
          },
          COMMAND_PRIORITY_HIGH,
        ),
        editor.registerCommand(
          KEY_ESCAPE_COMMAND,
          () => {
            if (!onCancel) return false;
            onCancel();
            return true;
          },
          COMMAND_PRIORITY_HIGH,
        ),
        editor.registerCommand(
          BLUR_COMMAND,
          () => {
            onBlur?.();
            return false;
          },
          COMMAND_PRIORITY_HIGH,
        ),
      ),
    [editor, onSubmit, onCancel, onBlur],
  );

  return null;
}
