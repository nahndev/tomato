"use client";

import { getUserFullName, useAllUsers } from "@/modules/user";
import { Typography } from "@tomato/ui";
import { reverse } from "remeda";
import { USER_SHORT_ID_LENGTH } from "../../../template-widget.constants";
import type { ButtonClick } from "../../../template-widget.types";

interface ButtonClickHistoryProps {
  clicks: ButtonClick[];
  isClicked: boolean;
}

export function ButtonClickHistory({ clicks, isClicked }: ButtonClickHistoryProps) {
  const { users, isLoading } = useAllUsers();

  if (clicks.length === 0) {
    return (
      <Typography as="p" className="text-xs text-muted-foreground">
        {isClicked ? "Clicked, without details" : "Not clicked yet"}
      </Typography>
    );
  }

  const namesById = new Map(users.map((user) => [user.id, getUserFullName(user)]));

  function getName(userId: string | null) {
    if (!userId) return "Unknown user";
    return namesById.get(userId) ?? (isLoading ? "Loading…" : `User ${userId.slice(-USER_SHORT_ID_LENGTH)}`);
  }

  return (
    <ul aria-label="Click history" className="flex max-h-40 flex-col gap-1 overflow-y-auto">
      {reverse(clicks).map(({ userId, clickedAt }, index) => (
        <li key={clicks.length - index} className="flex items-center justify-between gap-2 text-xs">
          <Typography className="truncate">{getName(userId)}</Typography>
          <Typography className="shrink-0 text-muted-foreground tabular-nums">
            {new Date(clickedAt).toLocaleString()}
          </Typography>
        </li>
      ))}
    </ul>
  );
}
