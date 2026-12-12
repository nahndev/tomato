import type { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";

interface AppLayoutProps {
  sidebar?: ReactNode;
  children: ReactNode;
}

export function AppLayout({ sidebar, children }: AppLayoutProps) {
  return (
    <div className="flex h-screen bg-shell text-foreground">
      <AppSidebar>{sidebar}</AppSidebar>
      <main className="my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
