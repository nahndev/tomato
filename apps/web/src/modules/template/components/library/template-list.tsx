import type { Template } from "@/shared/types/template.types";
import { DataTable, Typography, type DataTableColumn } from "@tomato/ui";
import { useTimeAgo } from "@tomato/use-relative-time";
import Link from "next/link";
import { TemplateColumn } from "../../template.constants";
import type { TemplateCategory } from "../../template.types";
import { TemplateCategoryBadge } from "./template-category-badge";
import { TemplateMenu } from "./template-menu";

interface TemplateListProps {
  templates: Template[];
  categories: TemplateCategory[];
  onDelete: (id: string) => void;
}

interface TemplateListCellProps {
  column: DataTableColumn;
  template: Template;
  category?: TemplateCategory;
}

const COLUMNS: DataTableColumn[] = [
  { id: TemplateColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: TemplateColumn.CATEGORY, label: "CATEGORIES", size: { width: 1 } },
  { id: TemplateColumn.UPDATED, label: "UPDATED", size: { width: 1 } },
];

function TemplateUpdatedAgo({ template }: { template: Template }) {
  const updatedAgo = useTimeAgo(template.updatedAt);

  return (
    <time dateTime={template.updatedAt} className="text-muted-foreground">
      {updatedAgo}
    </time>
  );
}

function TemplateListCell({
  column,
  template,
  category,
}: TemplateListCellProps) {
  if (column.id === TemplateColumn.CATEGORY)
    return category && <TemplateCategoryBadge category={category} />;
  if (column.id === TemplateColumn.UPDATED)
    return <TemplateUpdatedAgo template={template} />;
  return (
    <Typography className="truncate font-medium">{template.name}</Typography>
  );
}

export function TemplateList({
  templates,
  categories,
  onDelete,
}: TemplateListProps) {
  return (
    <DataTable
      columns={COLUMNS}
      items={templates}
      renderHeader={(column) => <Typography>{column.label}</Typography>}
      renderCell={(column, template) => (
        <TemplateListCell
          column={column}
          template={template}
          category={categories.find(
            (category) => category.id === template.categoryId,
          )}
        />
      )}
      renderRowLink={(template) => (
        <Link
          href={`/templates/${template.id}`}
          aria-label={template.name}
          className="absolute inset-0 outline-none focus-ring"
        />
      )}
      renderRowActions={(template) => (
        <TemplateMenu template={template} onDelete={onDelete} />
      )}
    />
  );
}
