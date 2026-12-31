"use client";

import type { Board, BoardAgendaSettingInput } from "@/modules/board";
import { Typography } from "@tomato/ui";
import { useState } from "react";
import type { AgendaSettingDraft } from "../../board-editor.types";
import { useSettingAutoSave } from "../../hooks/use-setting-auto-save";
import { isStartMissing, prepareAgendaSettings, toAgendaSettingDrafts } from "../../utils/agenda-setting";
import { SettingSaveStatus } from "../setting-save-status";
import { ViewSettingSection } from "../view-setting-section";
import { TemplateAgendaSettingCard } from "./template-agenda-setting-card";

interface AgendaViewSettingProps {
  board: Board;
  onSave: (setting: BoardAgendaSettingInput[]) => Promise<Board>;
}

export function AgendaViewSetting({ board, onSave }: AgendaViewSettingProps) {
  const [drafts, setDrafts] = useState<AgendaSettingDraft[]>(() => toAgendaSettingDrafts(board));
  const { templates } = board;
  const status = useSettingAutoSave(prepareAgendaSettings(drafts, toAgendaSettingDrafts(board)), onSave);

  return (
    <ViewSettingSection
      title="Agenda view"
      description="Pick, for each template, the widgets that give a submission its title, start date and end date (from its newest published version). Without an end, a submission shows on its start day only."
      actions={
        <SettingSaveStatus
          status={status}
          invalidMessage={drafts.some(isStartMissing) ? "Templates without a start widget are not saved" : undefined}
        />
      }
    >
      {templates.length === 0 ? (
        <Typography as="p" className="text-sm text-muted-foreground">Link a template first.</Typography>
      ) : (
        <div className="flex items-start gap-3 overflow-x-auto pb-2">
          {templates.map((template) => {
            const setting = drafts.find((draft) => draft.templateId === template.templateId);
            return (
              setting && (
                <TemplateAgendaSettingCard
                  key={template.templateId}
                  template={template}
                  setting={setting}
                  onChange={(next) =>
                    setDrafts((current) => current.map((entry) => (entry.templateId === next.templateId ? next : entry)))
                  }
                />
              )
            );
          })}
        </div>
      )}
    </ViewSettingSection>
  );
}
