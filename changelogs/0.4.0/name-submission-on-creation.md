# Name a submission when creating it

## Currently

- The `New submission` dialog of a board (`NewSubmissionButton`, `modules/board`) only asks for a template. `POST /submissions` takes `{ templateId }` only, so every submission is created with the column default `title = ''`.
- To name it, the user has to create the submission, open it, then type in the title input of its header (`SubmissionTitleInput`). The dialog does not mention it.
- Until then a default stands in for the name, and it is not the same everywhere:

  | Place                                  | Shown when `title` is empty                                  |
  | -------------------------------------- | ------------------------------------------------------------ |
  | Submission header (`SubmissionHeader`) | the template name as placeholder, or `Untitled`              |
  | Agenda view (`utils/agenda.ts`)        | the value of the title widget, the template name, `Untitled` |
  | Table row link (`SubmissionRowLink`)   | the template name, or `Untitled` (`aria-label` only)         |
  | Sidebar graph (`SubmissionGraph`)      | the end of the submission id                                 |
  | Table column `submission-title`        | an empty text: `data_displays` is built from `''`            |

- Unnamed submissions of the same template are therefore hard to tell apart: they share the same text on the agenda (unless its title widget is filled) and only differ by an id in the graph.
- The title is stored twice. The web reads and writes it in the `meta` map of the submission's Yjs document; collab then pushes it to `submissions.title` (`PUT /submissions/:id/values`, applied when its clock differs from `meta_clocks`). Nothing goes the other way: a new document starts empty, so a title set only in the database at creation would not appear in the header.
- `data_displays` is also built at creation, before any title is known.
- Submissions are created in a second place, without a dialog: the `refer-submission` widget creates one per selected user (`createReferDependencies`), also with an empty title.

## Acceptance Criteria

- [x] when click `create submission`, show popup filter name of template
- [x] Set template with this name of document

## Solutions

- [x] The `New submission` dialog asks for the name of the submission (required) and picks the template from a list searchable by name (`VirtualSelect`).
- [x] `POST /submissions` takes an optional `title` (max 200), stored in `submissions.title` and used to build `data_displays`. No migration.
- [x] The submission header shows that title until the document has its own (`useSubmissionTitle(initialTitle)`), so nothing is written to the document at creation.

Not covered

- [ ] Submissions created by a `refer-submission` widget still start without a name
