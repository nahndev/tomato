# Make the title of a submission from a widget

## Currently

- The title of a submission (`submissions.title`) is a text typed once, in the `New submission` dialog. The header of `/submissions/[id]` shows it as plain text, so it cannot be changed afterwards.
- It has no link with the content: the user types a name before filling anything in, often repeats it in a widget (e.g. a customer name), and the title stays the same when that widget changes.
- Some submissions have no title at all:
  - the ones created by a `refer-submission` widget (`createReferDependencies`), one per selected user
  - the older ones created without a name
- Without a title, a default stands in for it: the template name in the header and on the agenda, the end of the id in the breadcrumb, the children lists and the hierarchy popup. Submissions created together by a `refer-submission` widget look alike.
- A template cannot tell which widget names its submissions: there is no such setting in the template editor or in the `TemplateSnapshot`.
- Two existing features are close, but do something else:

  | Feature                                | What it does                                                                                            |
  | -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
  | `titleWidget` of the agenda setting    | a `text` / `text-area` widget per template, set on each board, read by its agenda only (`utils/agenda.ts`) |
  | `submission-title` widget              | the other way around: gives `submissions.title` to a table column, and takes no input                    |

- The title is read in many places: header, breadcrumb, children lists, hierarchy popup, agenda, table row link and the `submission-title` column. All of them use `submissions.title`, not a widget value.
- When a value changes, the api already has what it needs in one place: `SubmissionsService.applyChanges` merges the values, builds the text of each widget (`data_displays`), stores `title` and emits `SubmissionUpdatedEvent`, which updates the title in the hierarchy and the boards live.
- That text is not readable for every widget type. Text, number, choices, dates and system fields give one; the other types fall back to the raw value as a string (`mapText`), so a `users` widget gives user ids, not names.
- A submission keeps the template version it was created with, so a setting added to a template only reaches the submissions created from its next published version.

## Acceptance Criteria

- [x] A template can mark one widget as the title of its submissions
- [x] The title follows the value of that widget, live, everywhere the title is shown
- [x] While the widget is empty, the name typed at creation is used, then the template name
- [x] The name is optional in the `New submission` dialog when the template has a title widget

## Solutions

- [x] New widget property `isSubmissionTitle` (`Use as submission title`) on text, number, date, time and choice widgets. Checking it on a widget unchecks the previous one. The copilot can set it too.
- [x] The api computes `submissions.title` on every stored change (`resolveTitle`), so every reader of the title works without a change.
- [x] New column `submissions.given_title` keeps the name typed at creation. The migration copies the current titles into it.
- [x] The header reads the title from the live graph.

Not covered

- [ ] A widget inside a mixed or repeat view cannot be the title: the api does not read its values
- [ ] A `users` widget cannot be the title: the api only has the ids
- [ ] Existing submissions keep their title: they use the template version they were created with
