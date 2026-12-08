import { LoginForm } from "@/modules/auth";
import { Suspense } from "react";

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6 text-foreground">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
