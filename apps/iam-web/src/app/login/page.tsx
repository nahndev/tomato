import { LoginMethods } from "@/modules/auth";
import { CenteredCard } from "@/shared/components/centered-card";

interface PageProps {
  searchParams: Promise<{ interaction?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { interaction } = await searchParams;

  return (
    <CenteredCard>
      <LoginMethods interactionId={typeof interaction === "string" ? interaction : null} />
    </CenteredCard>
  );
}
