import { AppLayout, SidebarNav, SidebarShell } from "@/modules/system";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AppLayout
      sidebar={
        <SidebarShell>
          <SidebarNav label="HRM" items={[{ label: "Departments", href: "/", icon: "building" }]} />
        </SidebarShell>
      }
    >
      {children}
    </AppLayout>
  );
}
