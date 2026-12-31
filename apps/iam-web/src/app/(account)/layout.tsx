import { AccountLayout } from "@/modules/auth";
import { Suspense, type ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <AccountLayout>{children}</AccountLayout>
    </Suspense>
  );
}
