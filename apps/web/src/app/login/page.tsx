import { LoginRedirect } from "@/modules/auth";

interface PageProps {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { next, error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6 text-foreground">
      <LoginRedirect next={[next].flat()[0]} error={[error].flat()[0]} />
    </main>
  );
}
