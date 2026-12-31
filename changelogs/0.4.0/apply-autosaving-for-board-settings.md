# Apply autosaving to the board settings

## Currently

- The board settings (`/system/boards/<id>/settings`, `modules/board-editor`) have three pages that do not save the same way:

  | Page        | Component           | Saving                                                            | Feedback                       |
  | ----------- | ------------------- | ----------------------------------------------------------------- | ------------------------------ |
  | `templates` | `TemplateSetting`   | `Save` button → `PATCH /boards/:id` `{ templateIds }`             | toast                          |
  | `table`     | `TableViewSetting`  | automatic, `useTableViewAutoSave` → `PUT /boards/:id/views/table` | `SaveStatus` next to the title |
  | `agenda`    | `AgendaViewSetting` | `Save` button → `PUT /boards/:id/views/agenda`                    | toast                          |

- On `templates` and `agenda`, changes stay in the state of the component until `Save` (enabled when the draft differs from the saved value). Opening another settings page or leaving the settings drops them without a warning.
- The pages depend on each other: `table` and `agenda` only list the templates already saved on the board. A template picked on `templates` but not saved is missing there.
- Unlinking a template prunes its table column items and its agenda setting in the api. Until `Save`, unticking it by mistake can be undone without losing anything; afterwards, linking it again does not bring them back.
- On `agenda`, a template with a title or end widget but no start widget is invalid: `prepareAgendaSettings` returns `null` for the whole page, and the user learns it only from the toast after clicking `Save`. Picking the title first, the first field of the card, goes through this state.
- While a save of `templates` or `agenda` is running, the fields can still be edited, but the response then replaces the draft, so those edits are lost.
- The web already has two autosave implementations:
  - `useAutoSave` + `AutoSaveIndicator` (`shared/`), used by the user and role drawers (and the hook by the todo tags): one request at a time, a pending change is saved on unmount, no save while the value is `null` (invalid).
  - `useTableViewAutoSave` + `SaveStatus` (`board-editor`), used only by the table view: a pending change is dropped when the page is left before the delay, a slow request does not hold back the next one, and a failed save is not tried again until the columns change.
- Only `useTableViewAutoSave` and the setting utils have tests; `TemplateSetting` and `AgendaViewSetting` have none.

## Acceptance Criteria

- [x] Add confirm when uncheck and remove config
- [x] Apply auto saving

## Solutions

- [x] The three pages save through `useSettingAutoSave` (`board-editor`), on the shared `useAutoSave`: one request at a time after `AUTO_SAVE_DELAY_MS`, and a pending change is saved when the page is left. The `Save` buttons and `useTableViewAutoSave` are removed.
- [x] `SettingSaveStatus` shows the state next to the title, on the shared `AutoSaveIndicator`; a save that fails after the page is left shows a toast.
- [x] Templates: unticking a template always asks for confirmation (`ConfirmDialog`), with a warning when it has a table column widget or an agenda setting to lose.
- [x] Agenda: a template with a title or end but no start keeps its saved setting and shows a message on its card; the other templates are still saved.
- [x] The next settings page waits for the save of the page just left (`useSettledBoard`, `modules/board`), so it never starts from old data. No api change.

Not covered

- [ ] Closing or reloading the browser tab within `AUTO_SAVE_DELAY_MS` of a change still loses it
