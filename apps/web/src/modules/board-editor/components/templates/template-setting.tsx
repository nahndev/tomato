"use client";

import type { Board, UpdateBoardInput } from "@/modules/board";
import { useTemplates } from "@/modules/template";
import { Button, toast, Typography } from "@tomato/ui";
import { useMemo, useState } from "react";
import type { TemplateOption } from "../../board-editor.types";
import { ViewSettingSection } from "../view-setting-section";
import { TemplatePicker } from "./template-picker";

interface TemplateSettingProps {
  board: Board;
  onSave: (input: UpdateBoardInput) => Promise<Board>;
  isSaving: boolean;
}

export function TemplateSetting({ board, onSave, isSaving }: TemplateSettingProps) {
  const { templates, isLoading, hasError } = useTemplates();
  const savedIds = board.templates.map((template) => template.templateId);
  const [templateIds, setTemplateIds] = useState<string[]>(savedIds);
  const isDirty = JSON.stringify(templateIds) !== JSON.stringify(savedIds);

  const options = useMemo(() => {
    const result = new Map<string, TemplateOption>();
    for (const { templateId, template } of board.templates) {
      result.set(templateId, {
        id: templateId,
        name: template.name,
        categoryId: template.categoryId,
        version: template.versions[0]?.version,
      });
    }
    for (const template of templates) {
      result.set(template.id, {
        id: template.id,
        name: template.name,
        categoryId: template.categoryId,
        version: template.versions[0]?.version,
      });
    }
    return [...result.values()];
  }, [board.templates, templates]);

  function toggle(templateId: string) {
    setTemplateIds((current) =>
      current.includes(templateId) ? current.filter((id) => id !== templateId) : [...current, templateId],
    );
  }

  async function handleSave() {
    try {
      const saved = await onSave({ templateIds });
      setTemplateIds(saved.templates.map((template) => template.templateId));
      toast.success("Board saved");
    } catch {
      toast.error("Could not save the board");
    }
  }

  return (
    <ViewSettingSection
      title="Templates"
      description="Submissions of this board are created from the newest published version of these templates."
      actions={
        <Button onClick={handleSave} disabled={!isDirty || isSaving}>
          <Typography>Save</Typography>
        </Button>
      }
    >
      <TemplatePicker
        options={options}
        selectedIds={templateIds}
        isLoading={isLoading}
        hasError={hasError}
        onToggle={toggle}
      />
    </ViewSettingSection>
  );
}
