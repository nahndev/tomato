import { ExamSidebar } from "@/modules/exam";
import { AppLayout } from "@/modules/system";
import type { ReactNode } from "react";

export default function ExamLayout({ children }: { children: ReactNode }) {
  return <AppLayout sidebar={<ExamSidebar />}>{children}</AppLayout>;
}
