# Improve the UI of the todo page

## Currently

- `/todos` (the user's own department) and `/system/departments/[slug]/todos` both render `TodoPage` (`modules/todo`). The page is a `Tabs` with the default (`bg-muted` pill) `TabsList`, which wraps onto several lines (`h-auto flex-wrap`). It has an `Everyone` tab (`UsersIcon`), then one tab per department user. Each user tab shows a 20px avatar and the full name, with `(you)` on the current user's tab, which comes first. With many users the tab bar has no search, no scroll and no limit. While users load, only `Everyone` is shown.
- `Everyone` (`TodoTeamBoard`) is a grid of `TodoUserCard`s (`grid-cols-[repeat(auto-fill,minmax(24rem,1fr))]`), one per user, including users with no todos (`No todos today.`):
  - Each card has a header with avatar, name, `done/total` and an arrow button that opens the user's tab.
  - Each card body is a full `TodoBoard`: separate `To do (n)` and `Completed (n)` lists, each its own `bg-card shadow-card` box. The card itself has no background or border, so a card is two floating boxes under a header.
  - The board has no summary of the whole department (open / done / delayed counts), no filter (for example only open or delayed todos) and no sorting of users other than "you first, then by name".
- A user tab is limited to `max-w-3xl`. `TodoDaily` (quick add on the current user's own tab only, then the `To do` / `Completed` lists) sits above `TodoHistory` (`History (total)`, todos grouped by completion day, infinite scroll). There is no header naming whose todos are shown besides the tab itself.
- Each row (`TodoItem`) is a fixed grid `[1rem | 8rem | 1fr | auto]`: checkbox, start (`Today 09:30`, `—` when none), title, delete.
  - The 8rem start column is kept even when there is no start and in the narrow board cards, where it leaves about 10rem for the title. Long titles are truncated with no tooltip.
  - The current todo is highlighted with `bg-soft` and a spinning `LoaderCircleIcon` in place of the checkbox. Delayed todos are red (`text-danger`).
  - The delete button only appears on hover (`opacity-0 group-hover:opacity-100`), so touch screens never show it.
  - Read-only rows (other users' todos) show a disabled checkbox and an empty cell instead of the delete button. Nothing else says they are read-only.
  - Editing happens in place on double click (`TodoItemEditor`). No button or hint tells the user they can edit.
- Quick add (`TodoQuickAdd`) is a single-line Lexical editor plus an `Add todo` button. Below it, a plain line `Start: … · Title: …` previews the parsed time.
- Feedback: errors use `toast.error` from a `Toaster` mounted inside `TodoPage`. Successful add / complete / delete only refetch, with no optimistic update, so a ticked checkbox waits for the round trip. Loading uses `DataState` (a centred spinner) for each list.

## Acceptance Criteria

- [x] Make ui for every with `./every-todo.svg`
- [x] Make ui for every with `./user-todo.svg`
- [x] Should update UI with current theme of project

## Solutions

- [x] One query of today's todos for the whole page, split by owner; header, tab counts, board and user tabs read from it
- [x] Header: date, member and overdue counts, `New todo` button with the `N` shortcut (opens the own tab, quick add focused)
- [x] Everyone: one row per user with the todo to work on now (lateness / start badge), `+n more today`, `done of total` and a progress ring
- [x] User tab: one card with `Overdue` / `Today` / `Upcoming` sections (todos done today open the History, as its `Today` group), rows with a meta line, a `…` menu (Edit, Delete) visible on touch screens, quick add at the bottom with `Enter to save`
- [x] Theme tokens and intents only (`bg-card`, `shadow-card`, `danger`, `neutral`, `primary`), sizes matching the other pages
- [ ] Not done (no data or API for them yet): `Snooze`, `Reassign`, `Assign a todo` for another user, tags (`Leaneo`, `Team`)
