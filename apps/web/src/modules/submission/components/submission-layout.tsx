import type { ReactNode } from "react";
import { BackButton } from "@/shared/components/back-button";

interface SubmissionLayoutProps {
  children: ReactNode;
}

/** The back button sits over the header: mounted here, it still leads out of the submissions after moving between them. */
export function SubmissionLayout({ children }: SubmissionLayoutProps) {
  return (
    <div className="relative h-screen overflow-hidden bg-canvas">
      <div className="absolute top-0 left-2 z-10 flex h-14 items-center">
        <BackButton fallbackHref="/system/boards" label="Back to boards" />
      </div>
      {children}
    </div>
  );
}
