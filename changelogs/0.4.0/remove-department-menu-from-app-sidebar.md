# Remove the department menu from the app sidebar

## Currently

- The workspace layout (`app/(workspace)/layout.tsx`) passes three menus to `AppLayout` → `AppSidebar` as `children`: `DepartmentFastMenu` (`modules/department-workspace`), `BoardMenu` (`modules/board`) and `DepartmentMenu` (`modules/department`), in that order.
- `DepartmentMenu` renders a `Departments` `SidebarNav` group whose label links to `/system/departments`, with one item per department (`NavIcon.BUILDING`, name, `getDepartmentHref(id)`), plus an `Add department` button that opens `DepartmentFormDialog`.
- Its data comes from `useDepartmentMenu` (`modules/department/hooks/use-department-menu.ts`), which lists every department under its own query key `departmentKeys.menu()` and holds the create mutation. Both are used only by `DepartmentMenu`; `DepartmentMenu` is exported from `modules/department/index.ts` and used only in the workspace layout.
- `DepartmentFastMenu` already shows the logged-in user's own department with a link to each of its sections, so the sidebar shows department navigation twice.
- `SYSTEM_NAV_ITEMS` (`Forms`: Boards, Templates; `Management`: Maps, Settings) has no `Departments` entry: the `Departments` group label in `DepartmentMenu` is the only sidebar link to the department list (`/system/departments`), and `Add department` there is a second entry point for creating a department besides the department list page.
- Pinned sidebar items (`SidebarPins`) that point to a department or to `/system/departments` were pinned from this menu.

## Acceptance Criteria

- [x] Remove DepartmentSidebar

## Solutions

- [x] `app/(workspace)/layout.tsx` no longer mounts `DepartmentMenu`; the app sidebar keeps `DepartmentFastMenu` and `BoardMenu`
- [x] Deleted `DepartmentMenu` and `useDepartmentMenu` with their export in `modules/department/index.ts` and the `departmentKeys.menu()` query key; `DepartmentFormDialog` stays for the department list
