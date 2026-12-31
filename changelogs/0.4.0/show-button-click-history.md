# Show the click history of the Button widget

## Currently

- The Button widget (`button`, `ButtonWidgetItem` in `modules/template-widget`) gives the user no trace of its clicks: after `CooldownButton`'s 500ms cooldown it looks the same as before. Nothing in the submission shows whether it was already clicked, how many times, when or by whom.
- A click only stores `true`: `handleClick` calls `onChange(true)`, then runs the actions one by one. The value goes to the `values` map of the submission document (`widgetId → value`), then to `submissions.data` in the api. A second click writes `true` again, so earlier clicks cannot be recovered from the data.
- What is recorded around a click does not make a history either:

  | Data                              | Why it is not enough                                                     |
  | --------------------------------- | ------------------------------------------------------------------------ |
  | `data_clocks`                     | the Yjs clock of the last write only, not a time                         |
  | `updated_at` / `updated` (`meta`) | shared by the whole submission, overwritten by any value or title change |
  | `created_by_id`                   | who created the submission, not who clicked                              |

- The user who clicks is unknown to the api: the web writes to the Yjs document and collab pushes `{ values, meta }` in a debounced `PUT /submissions/:id/values` (1s, max 5s), with no user in it. Several clicks within that delay arrive as one change.
- The result of the actions is not recorded: `link` opens a new tab, `mail` only logs a warning (no runner is provided through `ButtonActionProvider`).
- The value of a button already has a meaning: the session condition `button-clicked` shows a session when `values[widgetId]` is truthy (`session-condition.ts`). Submissions already filled in hold `true`.
- The template editor has no setting for this: a button only has `LABEL`, `ACTIONS`, `CONDITIONS`, `TEXT_STYLE` and `CONTAINER_STYLE` (`template-editor.constants.ts`).
- `submit-button` uses the same component and records a click the same way, so a change to `ButtonWidgetItem` affects it too.

## Acceptance Criteria

- [x] Add options `isShowHistory` - Show list history when a user clicked
- [x] Add options `isOnce` - Limit click once time

## Solutions

- [x] Each click appends `{ userId, clickedAt }` to the value of the button, which stays truthy for `button-clicked`. An old `true` counts as clicked, without details. No api change or migration.
- [x] `isShowHistory` lists the clicks below the button (`ButtonClickHistory`), newest first.
- [x] `isOnce` disables the button for everyone after its first click in the submission.
- [x] Both options are in the property panel of `button` and `submit-button`, and settable by the copilot.

Not covered

- [ ] The user and time come from the web, and the api does not enforce `isOnce`
- [ ] Two users clicking at the same moment: only one of the clicks is kept
