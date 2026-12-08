# Update the todo pending status and sidebar navigation

## Currently

- `apps/web/src/modules/todo/utils/is-pending.ts`: `isPending(todo, now)` is true when the todo is not completed and its deadline has passed, so it means overdue, not pending.
  - Used by `todo-item.tsx` and `todo-member-row.tsx` (local `isOverdue`: muted row, danger checkbox border, `late` text / danger badge), `summarize-todos.ts` (`overdueCount`) and `group-by-section.ts` (`TodoSection.OVERDUE`).
  - A todo due later today, not done yet, has no status of its own: it only shows its relative deadline, with nothing animated.
- `todo-page.tsx` keeps the sidebar selection (`TODO_EVERYONE_ITEM` or a user id) in `useState`: reloading, sharing the link or going back always lands on the Everyone board.
  - Other lists keep their open item in the URL with `nuqs` `useQueryState` (`user-list.tsx` → `?user=`, `role-list.tsx` → `?role=`).
- `todo-item.tsx` hovers with `hover:bg-hover` (`--primary-hover`, the solid button hover), darker than the sidebar items (`variant-ghost` → `--primary-soft`).
- `todo-header.tsx` shows a `New todo` button (with the `N` shortcut `kbd`) when the current user is a member; the same action is reachable with the `N` shortcut and the `Add a todo` link of the member row.

## Acceptance Criteria

- [ ]
- [ ]
- [ ]

## Solutions

- [ ]
- [ ]
- [ ]
