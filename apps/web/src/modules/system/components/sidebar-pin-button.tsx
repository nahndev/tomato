"use client";

import { usePins } from "@/modules/auth";
import type { UserSettingPin } from "@/modules/user";
import { Button, cn } from "@tomato/ui";
import { PinIcon, PinOffIcon } from "lucide-react";

interface SidebarPinButtonProps {
  pin: Omit<UserSettingPin, "idx">;
  className?: string;
}

export function SidebarPinButton({ pin, className }: SidebarPinButtonProps) {
  const { isPinned, toggle } = usePins();
  const isActive = isPinned(pin.link);

  return (
    <Button
      type="button"
      variant="link"
      size="icon-xs"
      aria-label={isActive ? `Unpin ${pin.label}` : `Pin ${pin.label}`}
      aria-pressed={isActive}
      onClick={() => toggle(pin)}
      className={cn("size-4 text-current", className)}
    >
      {isActive ? <PinOffIcon className="size-3" /> : <PinIcon className="size-3" />}
    </Button>
  );
}
