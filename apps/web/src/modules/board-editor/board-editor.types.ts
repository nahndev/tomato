import type { BoardAgendaSettingInput, BoardColumn, BoardTemplate } from "@/modules/board";
import type { DisplayType } from "@/shared/constants/board.constants";

export type ColumnDraft = Omit<BoardColumn, "type"> & { type: DisplayType | null };

export interface TemplateRow {
  id: string;
  template: BoardTemplate;
}

export type AgendaSettingDraft = Omit<BoardAgendaSettingInput, "startWidget"> & { startWidget: string | null };

export interface TemplateOption {
  id: string;
  name: string;
  categoryId: string;
  version?: string;
}
