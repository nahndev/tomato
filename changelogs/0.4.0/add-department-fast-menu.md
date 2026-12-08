# Add a fast menu for each department in the app sidebar

## Currently

- The system sidebar (`app/system/layout.tsx` → `AppSidebar`) mounts `DepartmentMenu` (`modules/department`) after `BoardMenu`. It renders a `Departments` `SidebarNav` group (label links to `/system/departments`) with one item per department (`Building2Icon`, name) loaded by `useDepartmentMenu`, plus an `Add department` button that opens `DepartmentFormDialog`.
- Each department item only links to `getDepartmentHref(id)` (`/system/departments/[slug]`). That page redirects to the first section of `DEPARTMENT_SECTIONS` (`Users`), so a click always lands on `Users`.
- A department's sections (`Users`, `Documents`, `Roles`, `Permissions`, `Todos`, declared in `DEPARTMENT_SECTIONS` in `modules/department-workspace/department-workspace.constants.ts`) can only be reached from the second sidebar, `DepartmentSidebar`, which `app/system/departments/[slug]/layout.tsx` renders inside the page once the department is open.
- To open another section of a department (for example `Todos`), the user has to open the department, land on `Users`, then pick the section in `DepartmentSidebar`. Nothing in the app sidebar takes them straight to a department's section.
- `SidebarNav` (`modules/system`) only renders a flat list: `SystemNavGroup` → `SystemNavLink` (label, href, icon). It has no nested items, no expand/collapse and no per-item actions or dropdown menu.
- `modules/department-workspace` already imports from `modules/department` (`getDepartmentHref`), so `DepartmentMenu` cannot import `DEPARTMENT_SECTIONS` without creating a circular dependency between the two modules.

## Acceptance Criteria

- [x] On app-sidebar, add group `department-name` with all submenu of this department
- [x] Base on user, get owner `department` and display on sidebar

## Solutions

- [x] `department-workspace`: `DepartmentFastMenu` reads the logged-in user (`useSession`), loads their department (`useDepartment(user.departmentId)`) and renders a `SidebarNav` group labelled with the department name, one item per `DEPARTMENT_SECTIONS` entry linking to the top-level route `/<section>` (`/user`, `/documents`, `/roles`, `/permissions`, `/todos`); renders nothing until the user and department are loaded
- [x] Top-level routes `/user`, `/documents`, `/roles`, `/permissions`, `/todos` show the section for the logged-in user's department (`user.departmentId` from `useSession`); `/system/departments/[slug]/<section>` stays for opening any department- [x] `app/system` moved into the route group `app/(workspace)` with its `layout.tsx` (sidebar) and `loading.tsx`, so the new routes share the sidebar; `/system/*` URLs are unchanged
- [x] Lives in `department-workspace` (owner of `DEPARTMENT_SECTIONS`) so `department` does not import it back; exported through `index.ts` and mounted first in the sidebar, before `BoardMenu` and `DepartmentMenu`
- [x] Renaming the department refreshes the group: `departmentKeys.detail(id)` sits under the `departments` prefix that department mutations invalidate
