# Remove the task view mode for all boards

## Currently

- `BoardView` (`@tomato/constants`, `board.constants.ts`) has three modes: `table`, `task`, `agenda`. Every board has the task view; it has `table` / `agenda` only when `table_setting` / `agenda_setting` is not empty, so a new board shows only the task view (and it is the default when it is the first view).
- The board page `/system/boards/[id]/submissions` (`BoardSubmissions`, module `board`) switches views with `BoardViewToggle` (`ListTodoIcon` "Task view" button) and `?view=`; `task` renders `BoardTaskView` with its own components in `components/views`: `task-item.tsx`, `task-title.tsx`, `task-option-select.tsx`, `assignee.tsx` (plus `utils/task-item.ts` and its spec). It refetches on every `submission.values` of a linked template.
- Settings: `/system/boards/[id]/settings/task` (`BoardTaskViewSettingPage`, module `board-editor`) is a side-menu entry in `BOARD_SETTING_SECTIONS` ("Task view"), with `components/task-view/*` (`TaskViewSetting`, `TemplateTaskSettingCard`, `TaskWidgetSelect`, `TaskConditionRow`), `utils/task-setting.ts` (+ spec) and the constants `TASK_FIELDS`, `TASK_CONDITION_OPERATION_LABELS`.
- Storage: `boards.task_setting` (jsonb, default `{}`, `templateId → { typeWidget, titleWidget, statusWidget, assigneeWidget, conditions }`), exposed as `Board.taskSetting` (api `boards.types.ts`, web `board.types.ts`); unlinking a template prunes its task setting (`boards.service` / `boards.repository`). `TaskConditionOperation` (`is`, `is-not`) in `@tomato/constants` and `BoardTaskSettings` in `@tomato/protocol` serve only this view.
- Api: `BoardTaskModule` (`apps/api/src/modules/boards/board-task`) exposes `PUT /boards/:id/views/task` (replace setting), `GET /boards/:id/views/task/submissions` (filtered by the conditions) and `PATCH /boards/:id/views/task/submissions/:submissionId` (edit `type`, `title`, `status`, `assignee`, sent to collab through `SubmissionValuesClient`); submissions filters (`submissions.types.ts`, `submissions.repository.ts`) carry the task conditions.
- Web services/hooks call these endpoints (`boards.service.ts`, `board-submissions.service.ts`, `use-board-submissions.ts`); `docs/board-submission.md` documents the task view, its setting, endpoints and the collab edit flow.
- Related tickets in 0.4.0: `make-board-task-view.md`, `update-board-task-view-ui.md`, `add-board-view-mode.md`.

## Acceptance Criteria

- [x] Remove font-end component
- [x] Remove entity, schema, database, function, ...
- [x] Remove all docs which related to this mode

## Solutions

- [x] `@tomato/constants`: drop `BoardView.TASK`, `TaskConditionOperation`, `TaskField`; `@tomato/protocol`: drop `BoardTaskSettings` (+ spec, README Spec)
- [x] api: delete `BoardTaskModule` (`boards/board-task`, its endpoints and `SubmissionValuesClient`); drop `taskSetting` from `Board` types, update and pruning; submissions filters lose `conditions`; migration `remove_board_task_setting` drops `boards.task_setting`
- [x] collab: delete `SubmissionValuesModule` (`PATCH /submissions/:id/values`), only called by the task view
- [x] web `board`: delete `BoardTaskView`, `TaskItem`, `TaskTitle`, `TaskOptionSelect`, `Assignee`, `utils/task-item`, `updateTask` / `saveBoardTask` and the toggle button; a board without table / agenda settings shows "This board has no views yet."
- [x] web `board-editor`: delete `/settings/task`, `components/task-view`, `utils/task-setting`, task constants/types and the side-menu entry; `TaskWidgetSelect` → `agenda-view/AgendaWidgetSelect` (its only consumer left)
- [x] Docs: `docs/board-submission.md`, `README.md`, `packages/protocol/README.md`, `RULE.md` example
