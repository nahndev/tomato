import { HrmLayout } from "@/modules/auth";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return <HrmLayout>{children}</HrmLayout>;
}
