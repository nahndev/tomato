# Add a manager menu for departments

## Currently

- The app sidebar (`app/(workspace)/layout.tsx` → `AppLayout` → `AppSidebar`, `modules/system`) renders the pins, the static groups of `SYSTEM_NAV_ITEMS` (`Forms`: Boards, Templates; `Management`: Maps, Settings), then `DepartmentFastMenu` (`modules/department-workspace`) and `BoardMenu` (`modules/board`).
- No sidebar item leads to the department list. `DepartmentMenu`, whose `Departments` group label was the only sidebar link to `/system/departments`, was removed in 0.4.0 (`remove-department-menu-from-app-sidebar.md`) because it repeated the navigation of `DepartmentFastMenu`; `SYSTEM_NAV_ITEMS` did not get a `Departments` entry in its place.
- The page `/system/departments` still exists (`DepartmentList`, `modules/department`): it searches, creates, renames and deletes departments, and each row opens `/system/departments/[slug]`. Nothing in the web app links to it, so it is only reachable by typing the URL or from an old pin.
- `DepartmentFastMenu` shows only the logged-in user's own department (`user.departmentId`), as a group named after it with its sections (`Users`, `Documents`, `Roles`, `Permissions`, `Todos`). Other departments are reached only through the department list, so they cannot be managed from the sidebar either.
- `NavIcon.BUILDING` (`Building2Icon`) is still declared in `system.constants.ts`.

## Acceptance Criteria

- [x] On menu, add new menu `Department`
- [x] Display list of department
- [x] When click on menu, navigate to `/departments/{id}`
- [x] New page with other sidebar (don't system-sidebar)

## Solutions

- [x] `department`: `DepartmentMenu` (`useDepartmentMenu`, own query key `departmentKeys.menu()`) renders a `Department` `SidebarNav` group with one item per department; the label links to the department list (`/system/departments`). Mounted last in `app/(workspace)/layout.tsx`
- [x] Department pages moved from `/system/departments/[slug]/*` to `/departments/[slug]/*`, outside the `(workspace)` group; `/departments/[slug]` opens the first section. `next.config.ts` redirects the old URLs, so existing pins keep working
- [x] `department-workspace`: `DepartmentSidebar` replaces the system sidebar and `DepartmentNavigation` (tabs) on these pages: `All departments` link, then the sections under the department name, pinnable as `<department> > <section>`
- [x] `system`: `SidebarShell` (logo, scroll area, stores) extracted from `AppSidebar` and shared by both sidebars; `AppLayout` receives the whole sidebar
