import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";

export function CenteredCard({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas p-6 text-foreground">
      <BrandMark size={48} />
      <div className="w-full max-w-sm rounded-lg bg-card p-6 shadow-card">{children}</div>
    </main>
  );
}
