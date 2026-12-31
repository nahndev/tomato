# Move the department menu into Management

## Currently

- The app sidebar (`app/(workspace)/layout.tsx`) renders, in order: the pins, the static groups of `SYSTEM_NAV_ITEMS` (`Forms`: Boards, Templates; `Management`: Maps, Settings), `DepartmentFastMenu`, `BoardMenu`, then `DepartmentMenu`.

  ```
  Forms
    Boards
    Templates
  Management
    Maps
    Settings
  <own department>      DepartmentFastMenu
    Users, Documents, ...
  <boards>              BoardMenu
  Department            DepartmentMenu
    <department 1>
    <department 2>
  ```

- `DepartmentMenu` (`modules/department`, added in `add-department-manager-menu.md`) is a top-level group of its own at the bottom of the sidebar, below all the boards, although managing departments belongs with `Maps` and `Settings` in `Management`.
- Its `Department` label links to the department list (`/system/departments`), and it shows one item per department, linking to `/departments/{id}`. All departments are always visible: the group cannot be collapsed, so it grows with the number of departments.
- The sidebar has no submenu. `SidebarNav` (`modules/system`) renders two levels only: a group (`SystemNavGroup`) and its links (`SystemNavLink`, which has no `children`). Neither level can be expanded or collapsed.
- `Management` is a static constant in `system.constants.ts`, while the departments are loaded from the api (`useDepartmentMenu`). `modules/department` already imports `modules/system`, and `AppSidebar` only accepts extra content after the static groups (`children`), not inside one of them.
- `SYSTEM_NAV_ITEMS` is also read by `app/(workspace)/system/page.tsx`, which redirects `/system` to its first link.
- Each department item can be pinned, and `SidebarNavStore` highlights the most specific link across all the navs of the sidebar.

## Acceptance Criteria

- [x] `Management` shows `Maps`, `Departments`, `Settings`; the `Department` group at the bottom of the sidebar is gone
- [x] `Departments` is a plain link, without a submenu: it opens the department list (`/system/departments`), where each department opens `/departments/{id}`
- [x] `Departments` can be pinned; existing department pins keep working
- [x] The other groups, the department sidebar and `/system` (opens Boards) do not change

## Solutions

- [x] `SYSTEM_NAV_ITEMS`: add `Departments` (`/system/departments`, `NavIcon.BUILDING`) between `Maps` and `Settings`
- [x] Remove `DepartmentMenu`, `useDepartmentMenu` and `departmentKeys.menu()`
- [x] A collapsible submenu listing the departments was built first, then removed: the department list already does this

Risks / not covered

- [ ] Reaching another department goes through the department list; pins and `DepartmentFastMenu` remain the shortcuts
