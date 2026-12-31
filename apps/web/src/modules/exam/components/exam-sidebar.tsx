import { getSidebarItemClass, SidebarNav, SidebarShell } from "@/modules/system";
import { Typography } from "@tomato/ui";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { EXAM_NAV_ITEMS } from "../exam.constants";

export function ExamSidebar() {
  return (
    <SidebarShell homeHref="/exam" subtitle="Exam" pinLabelPrefix="Exam">
      <Link href="/system" className={getSidebarItemClass()}>
        <ArrowLeftIcon className="size-5 shrink-0" strokeWidth={1.75} />
        <Typography className="truncate text-sm">Back to Tomato</Typography>
      </Link>
      <SidebarNav items={EXAM_NAV_ITEMS} />
    </SidebarShell>
  );
}
