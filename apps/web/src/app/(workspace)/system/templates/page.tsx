import { TemplateBrowser } from "@/modules/template";
import { PageLayout } from "@/modules/system";

export default function TemplatesPage() {
  return (
    <PageLayout title="Templates" description="Form templates used by boards" search>
      <TemplateBrowser />
    </PageLayout>
  );
}
