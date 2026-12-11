# Update UI for selector with multiple values

## Currently

- `VirtualSelect` (`@tomato/ui/client`) only holds one value (`value?: string`, `onValueChange(value: string)`); there is no multi-value selector.
- Fields that hold several values build one by hand on top of it:
  - The Users widget (`UsersWidgetItem`, e.g. "Assigned User" in a section) shows the chosen users as a row of `Badge`s, each with an `X` button, above a separate `VirtualSelect` ("Add a user").
  - The board `Assignee` popover lists the assignees, then puts a `VirtualSelect` below the list.
- Each pick adds a user and the trigger goes back to the "Add a user" placeholder: the trigger itself never shows what is chosen, the chosen users sit outside the control.
- Chosen users are removed from the options, so they cannot be seen or unchecked from the dropdown, and there is no way to pick several users without reopening it for each one.
- The field grows with one more row of badges as users are added. The badges and the select look like two separate controls, the badges show no avatar, and there is no "clear all".
- Each place repeats its own filter, badge and remove logic.

### Mockup: "Chọn nhiều mà vẫn gọn" (pick many, stay compact)

1. Keep the trigger at a fixed height: show the first 2 items, fold the rest into a count, e.g. `Hà Nội, Huế và 3 nơi khác` with a `5` badge.
2. Many items: show only the count, e.g. `Thành phố` with a `12` badge (for tight filter bars).
3. Menu with checkboxes: a search input, then `Đã chọn (3)` with the chosen items pinned on top when the menu reopens, then `Còn lại` with the other items; footer with `Bỏ chọn hết` (clear all) and `Áp dụng 3 mục` (apply 3 items).

- Avoid: badges wrapping onto several lines and pushing the whole form; to see every chosen item, list them inside the menu.

## Acceptance Criteria

- [x] Update for component, which select multiple value or can multiple/single
- [x] Sync with other component after color, padding, border, ....

## Solutions

- [x] `@tomato/ui/client`: new `VirtualMultiSelect` next to `VirtualSelect`, sharing its virtualized list (search, keyboard) and a new `VirtualSelectTrigger`
  - Trigger stays one line (`h-10`): the first 2 labels then `and N more`, with a count `Badge`; `display="count"` shows only the placeholder and the count (filter bars)
  - Menu: search, checkbox rows, `Selected (n)` pinned on top (the values chosen when the menu opened, so rows do not jump while toggled), then `Others`; footer `Clear all` and `Apply n`
  - The choice is a draft until `Apply`; closing the menu drops it
  - `VirtualSelectOption.shortLabel`: shorter text for the trigger (a name without its email)
- [x] Trigger synced with `Input` / `Select`: same height, radius, border, padding, focus ring, plus the `Input` hover border, `aria-invalid` danger border and a muted chevron (also for `VirtualSelect`)
- [x] Users widget (`UsersWidgetItem`) uses `VirtualMultiSelect`; the badge row and its remove buttons are gone, an unknown user id stays as `User <short id>` and can be unchecked
- [x] Not done: the board `Assignee` popover keeps its avatar list and `VirtualSelect`, it is a different pattern (assign from a popover, not a form field)
