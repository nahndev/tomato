"use client";

import { Typography } from "@tomato/ui";
import type { ReactNode } from "react";
import { useTodoTags } from "../hooks/use-todo-tags";
import { findTagTokens } from "../utils/find-title-tokens";
import { getTagStyle } from "../utils/get-tag-style";

interface TodoTitleTextProps {
  title: string;
  departmentId: string;
}

export function TodoTitleText({ title, departmentId }: TodoTitleTextProps) {
  const { colors } = useTodoTags(departmentId);
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const tag of findTagTokens(title)) {
    parts.push(
      title.slice(cursor, tag.start),
      <Typography
        key={tag.start}
        className="rounded-sm bg-muted px-1 text-muted-foreground"
        style={getTagStyle(colors.get(tag.name))}
      >
        {title.slice(tag.start, tag.end)}
      </Typography>,
    );
    cursor = tag.end;
  }
  parts.push(title.slice(cursor));
  return parts;
}
