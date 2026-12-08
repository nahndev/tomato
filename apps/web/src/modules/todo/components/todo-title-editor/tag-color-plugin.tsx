"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { normalizeTodoTagName } from "@tomato/protocol";
import { useEffect } from "react";
import { getTagStyle } from "../../utils/get-tag-style";
import { TAG_TOKEN_ATTRIBUTE } from "./tag-token-node";

interface TagColorPluginProps {
  colors: ReadonlyMap<string, string>;
}

export function TagColorPlugin({ colors }: TagColorPluginProps) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const paint = () => {
      editor.getRootElement()?.querySelectorAll<HTMLElement>(`[${TAG_TOKEN_ATTRIBUTE}]`).forEach((element) => {
        const name = normalizeTodoTagName(element.textContent);
        const style = getTagStyle(name ? colors.get(name) : undefined);
        element.style.color = style?.color?.toString() ?? "";
        element.style.backgroundColor = style?.backgroundColor?.toString() ?? "";
      });
    };
    paint();
    return editor.registerUpdateListener(paint);
  }, [editor, colors]);

  return null;
}
