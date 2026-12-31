import { cn } from "@tomato/ui";

export function getSidebarItemClass() {
  return cn(
    "variant-ghost flex h-9 w-full items-center gap-3 rounded-md px-2",
    "not-aria-[current=page]:text-foreground",
    "is-selected:bg-primary is-selected:font-bold is-selected:text-primary-foreground",
  );
}
