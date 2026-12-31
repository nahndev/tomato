import { LoginMethods } from "@/modules/auth";
import { BrandMark } from "@/shared/components/brand-mark";

interface PageProps {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { next, error } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas p-6 text-foreground">
      <BrandMark size={48} />
      <div className="w-full max-w-sm rounded-lg bg-card p-6 shadow-card">
        <LoginMethods next={[next].flat()[0]} error={[error].flat()[0]} />
      </div>
    </main>
  );
}
