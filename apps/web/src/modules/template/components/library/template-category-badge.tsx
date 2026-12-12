import { Badge } from "@tomato/ui";
import type { TemplateCategory } from "../../template.types";

export function TemplateCategoryBadge({ category }: { category: TemplateCategory }) {
  return (
    <Badge variant="secondary" className="neutral">
      <span className="size-2 rounded-full" style={{ backgroundColor: category.color }} />
      {category.name}
    </Badge>
  );
}
