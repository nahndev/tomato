"use client";

import { PointerActivationConstraints } from "@dnd-kit/dom";
import { DragDropProvider, PointerSensor, type DragEndEvent } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { usePins } from "@/modules/auth";
import type { UserSettingPin } from "@/modules/user";
import { cn, Typography } from "@tomato/ui";
import { ChevronRightIcon, PinIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { NAV_ICONS, PIN_DRAG_THRESHOLD, PIN_LABEL_SEPARATOR, type NavIcon } from "../system.constants";
import { getSidebarItemClass } from "../system.utils";
import { SidebarPinButton } from "./sidebar-pin-button";

const DRAG_SENSORS = [
  PointerSensor.configure({
    activationConstraints: [new PointerActivationConstraints.Distance({ value: PIN_DRAG_THRESHOLD })],
  }),
];

function SidebarPinItem({ pin, index }: { pin: UserSettingPin; index: number }) {
  const { ref, handleRef, isDragging } = useSortable({ id: pin.link, index });
  const Icon = Object.hasOwn(NAV_ICONS, pin.icon) ? NAV_ICONS[pin.icon as NavIcon] : PinIcon;

  return (
    <div ref={ref} className={cn("group/nav-item relative", isDragging && "z-10")}>
      <Link
        ref={handleRef}
        href={pin.link}
        className={getSidebarItemClass()}
      >
        <Icon className="size-5 shrink-0" strokeWidth={1.75} />
        <span className="flex min-w-0 items-center gap-1">
          {pin.label.split(PIN_LABEL_SEPARATOR).map((part, index) => (
            <Fragment key={index}>
              {index > 0 && <ChevronRightIcon className="size-3.5 shrink-0" strokeWidth={1.75} />}
              <Typography className="truncate text-sm">{part}</Typography>
            </Fragment>
          ))}
        </span>
      </Link>
      <SidebarPinButton
        pin={pin}
        className="absolute top-1/2 right-1 -translate-y-1/2 opacity-0 group-hover/nav-item:opacity-100 focus-visible:opacity-100"
      />
    </div>
  );
}

export function SidebarPins() {
  const { pins, move } = usePins();
  if (pins.length === 0) return null;

  function handleDragEnd(event: DragEndEvent) {
    const { source, target, canceled } = event.operation;
    if (canceled || typeof source?.id !== "string" || !target || !isSortable(target)) return;
    move(source.id, target.index);
  }

  return (
    <nav className="flex flex-col gap-2 pl-2">
      <Typography className="truncate px-2 text-xs font-medium text-muted-foreground">Pinned</Typography>
      <DragDropProvider sensors={DRAG_SENSORS} onDragEnd={handleDragEnd}>
        <div className="flex flex-col gap-2 pl-2">
          {pins.map((pin, index) => (
            <SidebarPinItem key={pin.link} pin={pin} index={index} />
          ))}
        </div>
      </DragDropProvider>
    </nav>
  );
}
