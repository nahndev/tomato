# Add an AppointmentInput component that returns component values instead of only text

## Currently

- There is no `AppointmentInput` component in `apps/web` or `@tomato/ui`.
- Every text input only returns a plain `string`:
  - `Input` / `Textarea` (`@tomato/ui`) are native inputs wrapped with shadcn styles; the value is `event.target.value`.
  - `TextWidgetItem` (`template-widget/components/items/text/text-widget-item.tsx`) renders an `Input` with `FieldComponentProps<string>`, so the submission data of a text widget is a string.
  - `SubmissionTitleInput` keeps a local `string`, trims it and commits it on blur / `Enter`.
- The only rich input is the Lexical `TextEditor` (`template-widget/components/lexical/text-editor.tsx`), used by the label widget content and the `content` property field of the template editor:
  - It uses `RichTextPlugin` + `HistoryPlugin` + a floating `Toolbar`; the theme only has `bold`, `italic`, `underline` text formats.
  - No custom node is registered (no `DecoratorNode`), so it cannot embed a component (user, date, submission, widget, ...) inside the text.
  - Its value is the raw Lexical `RichTextState` (`{ root: Record<string, unknown> }`), committed on blur (`CommitOnBlur`) and synced back with `useSyncEditorState`; there is no typed value describing the inserted parts.
- Inputs that pick an entity (`user`, `date`, `datetime`, `refer-submission`, ...) are separate widgets with their own value; they cannot be inserted inline into a text value, and a text value cannot carry a reference to them.

## Acceptance Criteria

- [ ] The record `title` of `TaskItem` should support `lexical` editor as `AppointmentInput`

- [ ] Add `Date` and `Time` detect utils base on title
- [ ] Add `Assignee` detect utils base on title

- [ ] The component return `{content, datetime, tags, users}`
  - [ ] The `datetime` base on utils -> should make lexical node
  - [ ] The `tags` node (node of lexical) is word start with `#`
  - [ ] The `users` is user node (node of lexical) start with `@`

## Solutions

- [ ]
- [ ]
- [ ]
