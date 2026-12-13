# Support pinning menu items in the app sidebar

## Currently

- The app sidebar (`app/(workspace)/layout.tsx` → `AppLayout` → `AppSidebar`, `modules/system`) renders, top to bottom: the static groups of `SYSTEM_NAV_ITEMS` (`Forms`: Boards, Templates; `Management`: Maps, Settings), then the menus mounted as `children`: `DepartmentFastMenu` (`department-workspace`), `BoardMenu` (`board`) and `DepartmentMenu` (`department`).
- Every group is rendered by `SidebarNav` (`modules/system/components/sidebar-nav.tsx`): `SystemNavGroup` (label, optional `href`) → `SystemNavLink` (label, href, icon). An item is a plain `Link`; it has no per-item actions (no hover button, no context/dropdown menu) and no pinned state.
- The order of groups and items is fixed by the code: static items by `SYSTEM_NAV_ITEMS`, boards and departments by the order the API returns them. A user who works with a few boards or department sections every day has to scroll and find them among all the others; as the `Boards` and `Departments` groups grow, the items they use most go further down.
- There is no place in the sidebar for a user's favourite items, and nothing is remembered per user about the sidebar. The API has no pin/favourite model, and the web keeps per-browser preferences only through zustand `persist` stores (e.g. `useToolbarModeStore`, `tomato:toolbar-mode` in `localStorage`).
- `SidebarNav` is also used by `PageSidebar` (`modules/system`), so a change to its items affects that sidebar too.

## Acceptance Criteria

- [x] All menu-item from app-sidebar, add pin icon
- [x] App-sidebar add group `pin`
- [x] When click pin-icon, add shortcut to group `pin`
- [x] When re-click pin-icon, remove it to group `pin`
- [x] Add column `setting`::json to user entity
- [x] Make new model `UserSetting` with `pins`
- [x] When load user, load setting too (include new data to api)
- [x] `pins` should include `icon`, `label`, `link` and `idx (fractional-indexing)`
- [x] If pin don't exist, when click show page 404
- [x] Allow pin `department` too
- [x] Pin should support drag and drop for sortable

## Solutions

- [x] api: `User.setting` Json column (`setting`, default `{}`, migration `20261213000000_add_users_setting`), typed as `UserSetting { pins: UserSettingPin[] }` with `UserSettingPin { icon, label, link, idx }` (`users.types.ts`); `auth/me` and every user response include it
- [x] api: `PUT /auth/me/setting` (`AuthController` → `AuthService.saveSetting` → `UsersService.saveSetting`) saves the connected user's setting, validated by `UserSettingDto` (at most `USER_PIN_MAX_COUNT` pins, one per `link`, each field up to `USER_PIN_FIELD_MAX_LENGTH`, both in `@tomato/constants`)
- [x] web `auth`: `usePins()` reads `user.setting.pins` sorted by `idx`; `toggle` pins at the end (`generateKeyBetween(last, null)`) or unpins, `move` gives the pin an `idx` between its new neighbours; it writes the `authKeys.me` cache first, then saves through a mutation scoped to `auth-setting` (saves run in order), refetching `me` on error
- [x] web `system`: nav icons become names (`NavIcon`, `NAV_ICONS` → lucide component) so a pin can store its `icon`; `SystemNavLink.icon` is a `NavIcon` in every menu (`SYSTEM_NAV_ITEMS`, `BoardMenu`, `DepartmentMenu`, `DEPARTMENT_SECTIONS`, `BOARD_SETTING_SECTIONS`); a pin whose icon is unknown shows `PinIcon`
- [x] web `system`: `SidebarPinStore` (`isPinnable`, `labelPrefix`) tells `SidebarNav` to show a `SidebarPinButton` (pin / unpin on hover) on each item; `AppSidebar` enables it for all its menus and renders the `Pinned` group (`SidebarPins`, hidden when empty) on top, sortable with `@dnd-kit/react` (the link is the drag handle)
- [x] `DepartmentSidebar` passes the department name as `PageSidebar` `pinLabelPrefix`, so its sections can be pinned as `<Department> > <Section>` (`PIN_LABEL_SEPARATOR`, shown with a `ChevronRightIcon`); it calls `notFound()` when the department is missing. A pin to a removed board, map or department opens the 404 page (`notFound()` of those pages)
