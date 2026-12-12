import type { Template } from "@/shared/types/template.types";
import { Typography } from "@tomato/ui";
import { useTimeAgo } from "@tomato/use-relative-time";
import Link from "next/link";
import { TemplateThumbnail } from "./template-thumbnail";

function TemplateRecentCard({ template }: { template: Template }) {
  const updatedAgo = useTimeAgo(template.updatedAt);

  return (
    <li className="relative flex flex-col gap-3 rounded-lg bg-card p-3 shadow-card motion-base hover:ring-1 hover:ring-solid">
      <Link href={`/templates/${template.id}`} aria-label={template.name} className="absolute inset-0 rounded-lg focus-ring" />
      <TemplateThumbnail url={template.previewImageUrl} />
      <div className="flex min-w-0 flex-col gap-1 px-1">
        <Typography as="h4" className="truncate font-medium">{template.name}</Typography>
        <time dateTime={template.updatedAt} className="text-xs text-muted-foreground">
          {updatedAgo}
        </time>
      </div>
    </li>
  );
}

export function TemplateRecent({ templates }: { templates: Template[] }) {
  return (
    <section className="flex flex-col gap-3">
      <Typography as="h2" className="font-medium text-muted-foreground">Recent</Typography>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4">
        {templates.map((template) => (
          <TemplateRecentCard key={template.id} template={template} />
        ))}
      </ul>
    </section>
  );
}
