import { ValueType } from '../../boards/boards.constants';
import { WidgetType } from '../../template-versions/template-versions.constants';
import type { SubmissionDisplayDoc, SubmissionDisplayValue } from '../submissions.types';
import type { Widget } from '../../template-versions/template-versions.types';
import type { ApplyChangesContext } from '../apply-changes-context';
import { DisplayBucket, SUBMISSION_TITLE_MAX_LENGTH, SUBMISSION_TITLE_WIDGET_TYPES } from '../submissions.constants';

type ValueMap = SubmissionDisplayValue;
type PropertyMaps = Partial<Record<ValueType, ValueMap>>;

interface MappingSource {
  raw: unknown;
  widget: Widget;
  context: ApplyChangesContext;
}

type WidgetMapper = (source: MappingSource) => PropertyMaps;

const CHOICE_TEXT_SEPARATOR = ', ';

function textValue(raw: unknown): ValueMap {
  return { [DisplayBucket.TEXT]: raw === null || raw === undefined ? '' : String(raw) };
}

function entityValue(raw: unknown): string[] {
  if (raw === null || raw === undefined) return [];
  return (Array.isArray(raw) ? raw : [raw]).map(String);
}

function choiceValue(raw: unknown, widget: Widget): ValueMap {
  const entity = entityValue(raw);
  const textByKey = new Map((widget.options ?? []).map((option) => [option.key, option.value]));
  return {
    [DisplayBucket.ENTITY]: entity,
    [DisplayBucket.TEXT]: entity.flatMap((key) => textByKey.get(key) ?? []).join(CHOICE_TEXT_SEPARATOR),
  };
}

function dateValue(raw: unknown, format: (date: Date) => string): ValueMap {
  const timestamp = typeof raw === 'number' ? raw : null;
  return {
    [DisplayBucket.DATE]: timestamp,
    [DisplayBucket.TEXT]: timestamp === null ? '' : format(new Date(timestamp)),
  };
}

const formatDate = (date: Date) => date.toLocaleDateString();
const formatTime = (date: Date) => date.toLocaleTimeString();
const formatDateTime = (date: Date) => date.toLocaleString();

const mapText: WidgetMapper = ({ raw }) => ({ [ValueType.DEFAULT]: textValue(raw) });
const mapChoice: WidgetMapper = ({ raw, widget }) => ({ [ValueType.DEFAULT]: choiceValue(raw, widget) });

const WIDGET_MAPPERS: Partial<Record<WidgetType, WidgetMapper>> = {
  [WidgetType.TEXT]: mapText,
  [WidgetType.TEXT_AREA]: mapText,
  [WidgetType.SELECT]: mapChoice,
  [WidgetType.CHECKBOX]: mapChoice,
  [WidgetType.RADIO]: mapChoice,
  [WidgetType.DATE]: ({ raw }) => ({ [ValueType.DEFAULT]: dateValue(raw, formatDate) }),
  [WidgetType.TIME]: ({ raw }) => ({ [ValueType.DEFAULT]: dateValue(raw, formatTime) }),
  [WidgetType.CREATED_AT]: ({ context }) => ({
    [ValueType.DEFAULT]: dateValue(context.getCreatedAt().getTime(), formatDate),
  }),
  [WidgetType.UPDATED_AT]: ({ context }) => ({
    [ValueType.DEFAULT]: dateValue(context.getUpdatedAt().getTime(), formatDate),
  }),
  [WidgetType.TEMPLATE]: ({ context }) => ({ [ValueType.DEFAULT]: textValue(context.getTemplateName()) }),
  [WidgetType.SUBMISSION_TITLE]: ({ context }) => ({ [ValueType.DEFAULT]: textValue(resolveTitle(context)) }),
  [WidgetType.SUBMITTED_BY]: ({ context }) => {
    const creator = context.getCreatedBy();
    return {
      [ValueType.DEFAULT]: {
        [DisplayBucket.ENTITY]: creator ? [creator.id] : [],
        [DisplayBucket.TEXT]: creator ? [creator.name, creator.familyName].filter(Boolean).join(' ') : '',
      },
    };
  },
  [WidgetType.DATETIME]: ({ raw }) => ({
    [ValueType.DEFAULT]: dateValue(raw, formatDateTime),
    [ValueType.DATE]: dateValue(raw, formatDate),
    [ValueType.TIME]: dateValue(raw, formatTime),
  }),
};

/** On one line, the text of the title widget, or the title given at creation while it is empty. */
export function resolveTitle(context: ApplyChangesContext): string {
  const widget = Object.values(context.getSnapshot().widgets).find(
    ({ isSubmissionTitle, type }) => isSubmissionTitle && SUBMISSION_TITLE_WIDGET_TYPES.includes(type),
  );
  if (!widget) return context.getGivenTitle();
  const display = toDisplay(widget, context)[ValueType.DEFAULT];
  const text = String(display?.[DisplayBucket.TEXT] ?? '').replace(/\s+/g, ' ').trim();
  return text.slice(0, SUBMISSION_TITLE_MAX_LENGTH) || context.getGivenTitle();
}

function toDisplay(widget: Widget, context: ApplyChangesContext): PropertyMaps {
  const mapper = WIDGET_MAPPERS[widget.type] ?? mapText;
  return mapper({ raw: context.getData()[widget.id], widget, context });
}

/** Resolves every widget of the snapshot (not only the ones with data) so the board can render each cell without null checks. */
export function buildDisplayDoc(context: ApplyChangesContext): SubmissionDisplayDoc {
  return Object.fromEntries(
    Object.values(context.getSnapshot().widgets).map((widget) => [widget.id, toDisplay(widget, context)]),
  );
}
