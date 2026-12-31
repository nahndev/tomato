import { LoginRedirect } from "@/modules/auth";
import { LOGGED_OUT_COOKIE } from "@/shared/constants/auth.constants";
import { cookies } from "next/headers";

interface PageProps {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { next, error } = await searchParams;
  const isLoggedOut = (await cookies()).has(LOGGED_OUT_COOKIE);

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6 text-foreground">
      <LoginRedirect next={[next].flat()[0]} error={[error].flat()[0]} isLoggedOut={isLoggedOut} />
    </main>
  );
}
