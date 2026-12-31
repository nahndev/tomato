"use client";

import type { Board, UpdateBoardInput } from "@/modules/board";
import { useTemplates } from "@/modules/template";
import { ConfirmDialog } from "@tomato/ui";
import { useMemo, useState } from "react";
import type { TemplateOption } from "../../board-editor.types";
import { useSettingAutoSave } from "../../hooks/use-setting-auto-save";
import { SettingSaveStatus } from "../setting-save-status";
import { ViewSettingSection } from "../view-setting-section";
import { TemplatePicker } from "./template-picker";

function hasTemplateSetting({ tableSetting, agendaSetting }: Board, templateId: string) {
  return templateId in agendaSetting || tableSetting.some((column) => templateId in column.items);
}

interface TemplateSettingProps {
  board: Board;
  onSave: (input: UpdateBoardInput) => Promise<Board>;
}

export function TemplateSetting({ board, onSave }: TemplateSettingProps) {
  const { templates, isLoading, hasError } = useTemplates();
  const [templateIds, setTemplateIds] = useState(() => board.templates.map((template) => template.templateId));
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const status = useSettingAutoSave(templateIds, (ids) => onSave({ templateIds: ids }));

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
    if (templateIds.includes(templateId)) setUnlinkingId(templateId);
    else setTemplateIds([...templateIds, templateId]);
  }

  function unlink(templateId: string) {
    setTemplateIds((current) => current.filter((id) => id !== templateId));
  }

  return (
    <ViewSettingSection
      title="Templates"
      description="Submissions of this board are created from the newest published version of these templates."
      actions={<SettingSaveStatus status={status} />}
    >
      <TemplatePicker
        options={options}
        selectedIds={templateIds}
        isLoading={isLoading}
        hasError={hasError}
        onToggle={toggle}
      />
      {unlinkingId && (
        <ConfirmDialog
          open
          onOpenChange={(isOpen) => !isOpen && setUnlinkingId(null)}
          title={`Remove ${options.find((option) => option.id === unlinkingId)?.name} from this board?`}
          description={
            hasTemplateSetting(board, unlinkingId)
              ? "Its table view and agenda view settings are removed too. Linking it again does not bring them back."
              : "The board no longer shows its submissions. You can link it again later."
          }
          destructive="Remove"
          onDestructive={() => unlink(unlinkingId)}
        />
      )}
    </ViewSettingSection>
  );
}
