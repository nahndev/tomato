"use client";

import { DataState, Typography } from "@tomato/ui";
import { useState } from "react";
import { useTemplateCategories } from "../hooks/use-template-categories";
import { useTemplates } from "../hooks/use-templates";
import { RECENT_TEMPLATE_COUNT } from "../template.constants";
import { CreateTemplateDialog } from "./create-template-dialog";
import { TemplateList } from "./library/template-list";
import { TemplateRecent } from "./library/template-recent";
import { TemplateSearch } from "./template-search";

export function TemplateBrowser() {
  const { templates, isLoading, hasError, add, remove } = useTemplates();
  const { categories } = useTemplateCategories();
  const [query, setQuery] = useState("");

  const recentTemplates = [...templates]
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))
    .slice(0, RECENT_TEMPLATE_COUNT);
  const visibleTemplates = templates.filter((template) => template.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex w-full flex-1 flex-col gap-8">
      <header className="flex items-center justify-between gap-4">
        <Typography as="h1" className="text-xl font-semibold">Templates</Typography>
        <TemplateSearch value={query} onChange={setQuery} />
        <CreateTemplateDialog onCreate={add} />
      </header>
      {recentTemplates.length > 0 && <TemplateRecent templates={recentTemplates} />}
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleTemplates.length === 0}
        errorMessage="Could not load the templates."
        emptyMessage={templates.length === 0 ? "No templates yet." : "No template matches."}
        loadingClassName="flex-1 py-0"
      >
        <TemplateList templates={visibleTemplates} categories={categories} onDelete={remove} />
      </DataState>
    </div>
  );
}
