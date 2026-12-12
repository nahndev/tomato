"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PAGE_ACTIONS_ID } from "../system.constants";

function subscribe() {
  return () => {};
}

export function PageActionPortal({ children }: { children: ReactNode }) {
  const target = useSyncExternalStore(
    subscribe,
    () => document.getElementById(PAGE_ACTIONS_ID),
    () => null,
  );

  return target ? createPortal(children, target) : null;
}
