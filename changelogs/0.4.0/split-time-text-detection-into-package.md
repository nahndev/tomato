# Split the time text detection into a new package

## Currently

- Time text detection lives only in the todo module of the web app: `apps/web/src/modules/todo/utils/parse-todo-title.ts` (spec `parse-todo-title.spec.ts`).
  - Regex patterns `DATE_PATTERN` (`dd/mm`, `dd-mm`, optional `yy` / `yyyy`), `TIME_PATTERN` (`HH:mm`, `3pm`, `9:05am`) and `WORD_PATTERN` (`today`, `tomorrow`, `yesterday`, `now`), each with an optional `at` / `on` / `by` connector and word boundaries built from `\p{L}\p{N}/:`.
  - `parseDate` / `parseTime` validate the match (invalid day of month, `13pm`, `24:00` are ignored); `scanTodoTitle` takes the first date, time and word in that order, blanks them out of the text and records their `TimeToken` ranges (`{ start, end }`).
  - Public functions mix generic detection with todo concerns:
    - `findTimeTokens(input, now)`: generic, only the token ranges.
    - `parseTodoTitle(input, now)` → `ParsedTodoTitle { title, deadlineAt }`: combines date / word / time into one `Date` (current time when no time is given) and keeps the whole input as the title when nothing else is left; the field name `deadlineAt` is todo specific.
    - `toTodoDraft(input, now)` → `TodoDraft` (`raw` + parsed title), imports `todo.types`.
- Consumers, all inside `modules/todo`:
  - `todo-quick-add.tsx` and `todo-item-editor.tsx` call `toTodoDraft`.
  - `todo-title-editor/time-token-sync.ts` calls `findTimeTokens` to split the Lexical paragraph into plain text and `TimeTokenNode` segments (highlight); the Lexical node / plugin / sync (`time-token-node.ts`, `time-token-plugin.tsx`, `time-token-sync.ts` + spec) are also todo-local and are only rendered through `TodoTitleEditor`.
- Other places that need the same detection cannot reuse it without importing from `modules/todo`:
  - The `add-appointment-input` ticket asks for `Date` and `Time` detect utils based on the `TaskItem` title and a Lexical `AppointmentInput`.
  - The board module formats dates on its own (`board/utils/display-value.ts`, `board/utils/format-cell.ts`) and has no text parsing.
- The only time-related shared package is `@tomato/use-relative-time` (React hooks: `useNow`, `useLate`, `useRelativeDay`, `useTimeAgo`, `toDate`); it formats times, it does not parse text, and it depends on React. There is no `@tomato/utils` by rule: helpers stay in their consumer until shared, then move to a dedicated package.
- `docs/todos.md` documents the detection rules under `utils/parse-todo-title.ts` and the title editor under `components/todo-title-editor/`.

## Acceptance Criteria

- [x] Split into new page (suggest and ask for name of package)
- [x] Support feature with plus and minus (ex: Now + 2d, Now + 2 day, Yesterday - 8h)
- [x] Suggest library for behaviors

## Solutions

- [x] New framework-free package `@tomato/time-parser` (name picked from `time-text` / `time-parser` / `date-detect`): `parseTimeText(input, now)` → `{ text, date, tokens }` and `findTimeTokens`, with the detection rules and their spec moved from the todo module
- [x] Offsets: `today` / `tomorrow` / `yesterday` / `now` take an optional `+` / `-` number and unit (`m` / `min` / `minute`, `h` / `hr` / `hour`, `d` / `day`, `w` / `week`, plurals) right after them, applied after the time; the offset is part of the word's token, so the title editor highlights it
- [x] Words are scanned before dates and times, and a time only takes the spaces before `am` / `pm`, so tokens never overlap (`Demo 14:00 22/12` used to give overlapping ranges)
- [x] Library: kept the own regex scanner, no new dependency (chosen over `chrono-node`, which has no `Now + 2d` syntax and would change the `dd/mm` and connector rules, and over `date-fns` for the arithmetic)
- [x] Todo module keeps only its rules: `parseTodoTitle` (title fallback, `deadlineAt`) and `toTodoDraft`; `time-token-sync` imports `findTimeTokens` from the package; `docs/todos.md` and the README package list updated
