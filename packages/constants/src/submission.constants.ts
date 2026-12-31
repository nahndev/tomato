import { WidgetType } from './template-editor.constants';

export const SubmissionDocKey = {
  VALUES: 'values',
  META: 'meta',
} as const;
export type SubmissionDocKey = (typeof SubmissionDocKey)[keyof typeof SubmissionDocKey];

export const SubmissionDocMetaKey = {
  TITLE: 'title',
  UPDATED: 'updated',
} as const;
export type SubmissionDocMetaKey = (typeof SubmissionDocMetaKey)[keyof typeof SubmissionDocMetaKey];

/** A widget of these types can give its value as the title of the submission (`isSubmissionTitle`). */
export const SUBMISSION_TITLE_WIDGET_TYPES: readonly WidgetType[] = [
  WidgetType.TEXT,
  WidgetType.TEXT_AREA,
  WidgetType.NUMBER,
  WidgetType.DATE,
  WidgetType.DATETIME,
  WidgetType.TIME,
  WidgetType.SELECT,
  WidgetType.CHECKBOX,
  WidgetType.RADIO,
];

export const SUBMISSION_DOCUMENT_PREFIX = 'submission';
export const SUBMISSION_REFER_SEPARATOR = ':';

export const SubmissionDependencyType = {
  PARENT: 'parent',
  REFERENCE: 'reference',
} as const;
export type SubmissionDependencyType = (typeof SubmissionDependencyType)[keyof typeof SubmissionDependencyType];
