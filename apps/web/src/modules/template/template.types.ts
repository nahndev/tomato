import type { Template, TemplateVersion } from "@/shared/types/template.types";

export interface TemplateCategory {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface TemplateListItem extends Template {
  versions: Pick<TemplateVersion, "version">[];
}
