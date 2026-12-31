import type { Board, BoardTemplate, Template } from '../../generated/prisma/client';
import type { TemplateVersionEntity } from '../template-versions/template-versions.types';
import type { DisplayType, ValueType } from './boards.constants';

/** Columns share the board width in proportion to their `width` (px in the editor). */
export interface ColumnSize {
  width: number;
}

export interface BoardColumnItem {
  widgetId: string;
  property: ValueType;
}

export interface BoardColumn {
  id: string;
  type: DisplayType;
  size: ColumnSize;
  label: string;
  /** templateId → the widget (and value property) shown for that template */
  items: Record<string, BoardColumnItem>;
}

export interface BoardAgendaSetting {
  titleWidget: string | null;
  startWidget: string;
  endWidget: string | null;
}

/** `versions` holds only the newest published version, empty until the template is published. */
export type BoardTemplateEntity = BoardTemplate & { template: Template & { versions: TemplateVersionEntity[] } };

export type BoardEntity = Omit<Board, 'tableSetting' | 'agendaSetting'> & {
  templates: BoardTemplateEntity[];
  tableSetting: BoardColumn[];
  agendaSetting: Record<string, BoardAgendaSetting>;
};

export type BoardListEntity = Board & { _count: { templates: number } };

export interface BoardWriteData {
  name?: string;
  templateIds?: string[];
  tableSetting?: BoardColumn[];
  agendaSetting?: Record<string, BoardAgendaSetting>;
}
