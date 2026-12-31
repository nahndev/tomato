import type { TemplateSnapshot, Widget } from '../../template-versions/template-versions.types';
import { describe, expect, it } from 'vitest';
import { WidgetType } from '../../template-versions/template-versions.constants';
import { ApplyChangesContext } from '../apply-changes-context';
import { buildDisplayDoc, resolveTitle } from './submission-display.mapper';

const CREATED_AT = new Date('2026-10-19T08:00:00.000Z');
const UPDATED_AT = new Date('2026-10-20T09:00:00.000Z');
const TEMPLATE = { name: 'Intake form' };

function snapshotOf(...widgets: Widget[]): TemplateSnapshot {
  return {
    name: 'Intake',
    widgets: Object.fromEntries(widgets.map((widget) => [widget.id, widget])),
    layouts: {},
    widgetToSession: {},
    sessions: {},
    links: {},
    behaviors: {},
  };
}

function widget(id: string, type: WidgetType, extra: Partial<Widget> = {}): Widget {
  return { id, type, label: id, ...extra };
}

describe('buildDisplayDoc', () => {
  it('backfills every widget with an empty value', () => {
    const doc = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        templateVersion: { snapshot: snapshotOf(widget('name', WidgetType.TEXT), widget('due', WidgetType.DATE)), template: TEMPLATE },
      }),
    );

    expect(doc.name).toEqual({ default: { text: '' } });
    expect(doc.due).toEqual({ default: { date: null, text: '' } });
  });

  it('maps text and number values to text', () => {
    const doc = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        templateVersion: { snapshot: snapshotOf(widget('name', WidgetType.TEXT), widget('qty', WidgetType.NUMBER)), template: TEMPLATE },
        data: { name: 'Ada', qty: 42 },
      }),
    );

    expect(doc.name.default).toEqual({ text: 'Ada' });
    expect(doc.qty.default).toEqual({ text: '42' });
  });

  it('resolves choice keys to option text, skipping unknown keys', () => {
    const options = [
      { key: 'a', value: 'Alpha', index: 'a0' },
      { key: 'b', value: 'Beta', index: 'a1' },
    ];
    const doc = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        templateVersion: { snapshot: snapshotOf(widget('pick', WidgetType.CHECKBOX, { options })), template: TEMPLATE },
        data: { pick: ['b', 'gone', 'a'] },
      }),
    );

    expect(doc.pick.default).toEqual({ entity: ['b', 'gone', 'a'], text: 'Beta, Alpha' });
  });

  it('exposes date and time properties of a datetime widget', () => {
    const timestamp = Date.UTC(2026, 9, 19, 8, 30);
    const doc = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        templateVersion: { snapshot: snapshotOf(widget('at', WidgetType.DATETIME)), template: TEMPLATE },
        data: { at: timestamp },
      }),
    );

    expect(Object.keys(doc.at)).toEqual(['default', 'date', 'time']);
    expect(doc.at.default.date).toBe(timestamp);
    expect(doc.at.time.text).toBe(new Date(timestamp).toLocaleTimeString());
  });

  it('reads created-at from the submission, not from its data', () => {
    const doc = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        templateVersion: { snapshot: snapshotOf(widget('meta', WidgetType.CREATED_AT)), template: TEMPLATE },
        data: { meta: 1 },
      }),
    );

    expect(doc.meta.default.date).toBe(CREATED_AT.getTime());
  });

  it('reads updated-at, template name and submission name from the submission', () => {
    const doc = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        givenTitle: 'Request #1',
        templateVersion: {
          snapshot: snapshotOf(
            widget('updated', WidgetType.UPDATED_AT),
            widget('template', WidgetType.TEMPLATE),
            widget('title', WidgetType.SUBMISSION_TITLE),
          ),
          template: TEMPLATE,
        },
      }),
    );

    expect(doc.updated.default.date).toBe(UPDATED_AT.getTime());
    expect(doc.template.default).toEqual({ text: 'Intake form' });
    expect(doc.title.default).toEqual({ text: 'Request #1' });
  });

  it('resolves created-by to the creator, or empty without one', () => {
    const snapshot = snapshotOf(widget('by', WidgetType.SUBMITTED_BY));
    const withCreator = buildDisplayDoc(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        createdBy: { id: 'user-1', name: 'Ada', familyName: 'Lovelace' },
        templateVersion: { snapshot, template: TEMPLATE },
      }),
    );
    const withoutCreator = buildDisplayDoc(
      new ApplyChangesContext({ createdAt: CREATED_AT, updatedAt: UPDATED_AT, templateVersion: { snapshot, template: TEMPLATE } }),
    );

    expect(withCreator.by.default).toEqual({ entity: ['user-1'], text: 'Ada Lovelace' });
    expect(withoutCreator.by.default).toEqual({ entity: [], text: '' });
  });
});

describe('resolveTitle', () => {
  function titleOf(title: Widget, value: unknown) {
    return resolveTitle(
      new ApplyChangesContext({
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
        givenTitle: 'Given',
        templateVersion: { snapshot: snapshotOf(widget('other', WidgetType.TEXT), title), template: TEMPLATE },
        data: { other: 'Other', [title.id]: value },
      }),
    );
  }

  it('reads the text of a choice', () => {
    const options = [{ key: 'a', value: 'Alpha', index: 'a0' }];
    expect(titleOf(widget('kind', WidgetType.SELECT, { options, isSubmissionTitle: true }), 'a')).toBe('Alpha');
  });

  it('keeps the given title without a usable title widget', () => {
    expect(titleOf(widget('name', WidgetType.TEXT), 'Ada')).toBe('Given');
    expect(titleOf(widget('name', WidgetType.TEXT, { isSubmissionTitle: true }), undefined)).toBe('Given');
    expect(titleOf(widget('self', WidgetType.SUBMISSION_TITLE, { isSubmissionTitle: true }), undefined)).toBe('Given');
  });

  it('cuts a long text', () => {
    expect(titleOf(widget('notes', WidgetType.TEXT_AREA, { isSubmissionTitle: true }), 'a'.repeat(500))).toHaveLength(200);
  });
});
