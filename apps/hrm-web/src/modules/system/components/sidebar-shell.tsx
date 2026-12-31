import { BrandMark } from "@/shared/components/brand-mark";
import { ScrollArea } from "@tomato/ui";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function SidebarShell({ children }: { children: ReactNode }) {
  return (
    <aside className="flex h-full w-66 shrink-0 flex-col gap-3 bg-shell py-4">
      <Link href="/" aria-label="Tomato HRM" className="flex h-9 shrink-0 items-center gap-2 px-4">
        <BrandMark />
        <Image src="/logo-bar.svg" alt="" width={134} height={36} priority />
      </Link>
      <div className="h-4 shrink-0" />
      <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <div className="flex flex-col gap-4 px-4">{children}</div>
      </ScrollArea>
    </aside>
  );
}
