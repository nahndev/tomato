import { LoginPrompt } from "@/modules/auth";
import { CenteredCard } from "@/shared/components/centered-card";

interface PageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { error } = await searchParams;

  return (
    <CenteredCard>
      <LoginPrompt hasError={error !== undefined} />
    </CenteredCard>
  );
}
