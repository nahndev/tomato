# Convert the todo user tabs into a sidebar

## Currently

- `/todos` (the user's own department) and `/system/departments/[slug]/todos` both render `TodoPage` (`modules/todo`), inside the workspace layout: `AppSidebar` on the left, then `main` with `p-6`. `TodoPage` is limited to `max-w-4xl`, so on a wide screen the right side of the page stays empty.
- Under `TodoHeader` (`Today`, date, member and overdue counts, `New todo` with the `N` shortcut), the users are a horizontal `TabsList` (`w-full justify-start overflow-x-auto`):
  - `Everyone` first (`UsersIcon`, badge with the member count), then one `TabsTrigger` per user from `orderTodoUsers` (the current user first, marked `(you)` only on the board rows, then by name).
  - Each user tab shows a 20px avatar, the full name and a badge with the open count, red when the user has overdue todos.
  - With many users the bar scrolls sideways: users past the screen width are hidden, there is no search and no grouping, and the selected user can be scrolled out of view.
- The selected tab is local state (`useState(TODO_EVERYONE_TAB)`): it is not in the URL, so a reload or a shared link always opens `Everyone`, and the browser back button does not go back to the previous user.
- `Everyone` (`TodoTeamBoard`) already lists every user as a row (`TodoMemberRow`: avatar, name, todo to work on now, `+n more today`, `done of total`, progress ring, `>` button that opens the user's tab). The tab bar and the board therefore show the same list of users twice, in two different layouts.
- A user tab (`TodoUserBoard` + `TodoHistory`) has no heading naming whose todos are shown; only the selected tab tells it, and it may be scrolled out of view.
- While users load, only `Everyone` is in the bar; on a narrow screen the bar is the only way to switch users.

## Acceptance Criteria

- [x] Convert tabs into sidebar of menu
- [x] Split into every and group (users) with submenu is all users
- [ ]

## Solutions

- [x] `TodoSidebar`: `Everyone` item (member count), then the `Users` group with a submenu of every user (avatar, name, open count, red when overdue); items reuse `getSidebarItemClass` of the app sidebar
- [x] `TodoPage`: drop `Tabs`; the sidebar sits left of the header and the selected board (above them on a narrow screen), `TODO_EVERYONE_TAB` → `TODO_EVERYONE_ITEM`
- [x] The user board is keyed by user, so switching user resets its quick add and history like the tabs did
- [x] `docs/todos.md` describes the sidebar
