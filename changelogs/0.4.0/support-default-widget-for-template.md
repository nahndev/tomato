# Support default widgets for templates

## Currently

- A template has 3 default (system-filled) widget types: `created-at`, `template`, `submitted-by` (`WidgetGroup.DEFAULT` in `WIDGET_ITEM_META`, rendered by `SystemFieldWidgetItem` as "<label> — set automatically by the system"). Their values come from the submission itself, not from the form data (`submission-display.mapper.ts` on the api, `ignoreStrategy` in `widget-schema-strategies.ts`).
- They are only seeded once, on a fresh doc: `TemplateInitHandler.onSynced` writes them into `TemplateDocKey.WIDGETS` with deterministic ids (`system-<type>`) and then sets `TemplateDocMetaKey.READY`. Templates whose doc was already marked ready before a default type was added never get it.
- The seeding bypasses `WidgetHandler.addWidget`: no `layouts` entry, no `widgetToSession` entry. So the default widgets are not on the canvas, not listed in the structure toolbar (`StructureToolbar` builds its tree from `widgetToSession`), and cannot be selected, moved or relabelled in the editor.
- `WidgetGroup.DEFAULT` is not in `WIDGET_GROUP_ORDER`, so the widget toolbar does not offer them either: a template cannot add (or re-add) a default widget by hand.
- The list of default types is a local constant of the handler (`DEFAULT_SYSTEM_WIDGET_TYPES`), separate from the group in `WIDGET_ITEM_META`; their layout (`DEFAULT_LAYOUTS`: `{ column: 0, span: 2 }`) and settings (`DEFAULT_SETTINGS`: only `label`) exist but the layout is never used.
- Their only consumer is the board editor: they show up among the widgets of a linked template (`created-at` as `DATE`/`TEXT`, `submitted-by` with no display type), so a board column can read them while the template form itself never shows them.

## Acceptance Criteria

- [x] Template name - Name of template
- [x] Updated at - Last updated of submission
- [x] Submission name - Name of submission
- [x] Created by - Who created submission
- [x] Created at - When created submission

## Solutions

- [x] Constants: new widget types `updated-at` and `submission-title`; the `WidgetGroup.DEFAULT` widgets are labelled `Created At`, `Updated At`, `Template Name`, `Submission Name`, `Created By` (`submitted-by` keeps its stored type so existing docs stay valid)
- [x] `TemplateInitHandler` seeds every `WidgetGroup.DEFAULT` item (no local list) and also adds the ones a ready doc is missing, so templates created before a new default type get it on their next open
- [x] Api: `submissions.created_by_id` (nullable, `ON DELETE SET NULL`), set from the session user on `POST /submissions`; `updatedAt` is written explicitly on create and on every `applyChanges`
- [x] `buildDisplayDoc` reads the default widgets from the submission, not from its data: created/updated at → `date` + `text`, template name → `snapshot.name`, submission name → `title`, created by → `entity: [userId]` + full name
- [x] Board editor: `updated-at` is a date widget (table columns and agenda start/end); template name, submission name and created by can be shown as text columns
