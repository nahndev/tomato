import type { Board, BoardAgendaSettingInput } from "@/modules/board";
import type { AgendaSettingDraft } from "../board-editor.types";

export function toAgendaSettingDrafts({ templates, agendaSetting }: Board): AgendaSettingDraft[] {
  return templates.map(({ templateId }) => {
    const setting = agendaSetting[templateId];
    return {
      templateId,
      titleWidget: setting?.titleWidget ?? null,
      startWidget: setting?.startWidget ?? null,
      endWidget: setting?.endWidget ?? null,
    };
  });
}

const isUsed = (draft: AgendaSettingDraft) =>
  [draft.titleWidget, draft.startWidget, draft.endWidget].some((widget) => widget !== null);

const isReady = (draft: AgendaSettingDraft): draft is BoardAgendaSettingInput => draft.startWidget !== null;

export const isStartMissing = (draft: AgendaSettingDraft) => isUsed(draft) && !isReady(draft);

/** A template whose start is missing keeps its saved setting, so it does not hold back the others. */
export function prepareAgendaSettings(
  drafts: AgendaSettingDraft[],
  saved: AgendaSettingDraft[],
): BoardAgendaSettingInput[] {
  return drafts
    .map((draft) => (isStartMissing(draft) ? saved.find(({ templateId }) => templateId === draft.templateId) : draft))
    .filter((draft): draft is BoardAgendaSettingInput => draft !== undefined && isReady(draft));
}
