"use client";

import { SearchBar } from "@/modules/system";
import { TemplateCategoryBadge, TemplateVersionBadge, useTemplateCategories } from "@/modules/template";
import { Badge, Checkbox, DataState, Label, Typography } from "@tomato/ui";
import { FileTextIcon } from "lucide-react";
import { useState } from "react";
import type { TemplateOption } from "../../board-editor.types";

interface TemplatePickerProps {
  options: TemplateOption[];
  selectedIds: string[];
  isLoading: boolean;
  hasError: boolean;
  onToggle: (templateId: string) => void;
}

interface TemplatePickerItemProps {
  option: TemplateOption;
  isSelected: boolean;
  onToggle: (templateId: string) => void;
}

function TemplatePickerItem({ option, isSelected, onToggle }: TemplatePickerItemProps) {
  const { categories } = useTemplateCategories();
  const category = categories.find((entry) => entry.id === option.categoryId);
  const id = `template-picker-${option.id}`;

  return (
    <li className="flex items-center gap-3 rounded-md px-2 py-2 motion-base hover:bg-selected">
      <Checkbox id={id} checked={isSelected} onCheckedChange={() => onToggle(option.id)} />
      <Label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
        <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <Typography className="min-w-0 flex-1 truncate font-medium">{option.name}</Typography>
        {category && <TemplateCategoryBadge category={category} />}
        <TemplateVersionBadge version={option.version} />
      </Label>
    </li>
  );
}

function TemplatePickerTitle({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex items-center gap-2">
      <Typography as="h3" className="text-sm font-medium">{label}</Typography>
      <Badge className="neutral tabular-nums"><Typography>{count}</Typography></Badge>
    </div>
  );
}

export function TemplatePicker({ options, selectedIds, isLoading, hasError, onToggle }: TemplatePickerProps) {
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();

  const optionById = new Map(options.map((option) => [option.id, option]));
  const selected = selectedIds.flatMap((id) => optionById.get(id) ?? []);
  const others = options.filter((option) => !selectedIds.includes(option.id));
  const matches = others.filter((option) => option.name.toLowerCase().includes(keyword));

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Selected templates" className="flex flex-col gap-2 rounded-lg bg-card p-2 shadow-card">
        <div className="flex h-10 items-center px-2">
          <TemplatePickerTitle label="Selected" count={selected.length} />
        </div>
        {selected.length > 0 ? (
          <ul className="flex flex-col gap-0.5">
            {selected.map((option) => (
              <TemplatePickerItem key={option.id} option={option} isSelected onToggle={onToggle} />
            ))}
          </ul>
        ) : (
          <Typography as="p" className="px-2 pb-2 text-sm text-muted-foreground">
            No template linked yet. Pick templates from the list below.
          </Typography>
        )}
      </section>
      <section aria-label="Other templates" className="flex flex-col gap-2 rounded-lg bg-card p-2 shadow-card">
        <div className="flex items-center justify-between gap-4 px-2">
          <TemplatePickerTitle label="Others" count={others.length} />
          <SearchBar value={query} onValueChange={setQuery} placeholder="Search templates..." />
        </div>
        <DataState
          isLoading={isLoading}
          hasError={hasError}
          isEmpty={matches.length === 0}
          errorMessage={<Typography className="block px-2 pb-2">Could not load the templates.</Typography>}
          emptyMessage={
            <Typography className="block px-2 pb-2">
              {keyword ? "No template matches." : "Every template is linked."}
            </Typography>
          }
        >
          <ul className="flex flex-col gap-0.5">
            {matches.map((option) => (
              <TemplatePickerItem key={option.id} option={option} isSelected={false} onToggle={onToggle} />
            ))}
          </ul>
        </DataState>
      </section>
    </div>
  );
}
