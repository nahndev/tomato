import type { DisplayType } from "@tomato/constants";
import type { BoardAgendaSettingInput, BoardColumn } from "@/modules/board";

export type ColumnDraft = Omit<BoardColumn, "type"> & { type: DisplayType | null };

export type AgendaSettingDraft = Omit<BoardAgendaSettingInput, "startWidget"> & { startWidget: string | null };
