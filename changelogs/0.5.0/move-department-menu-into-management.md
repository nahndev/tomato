# Move the department menu into a submenu of Management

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
- [x] Clicking `Departments` opens the department list (`/system/departments`) and highlights the item there
- [x] A chevron on the `Departments` item expands and collapses a submenu with one item per department; it does not navigate
- [x] The submenu is collapsed by default, and stays as the user left it while they move between workspace pages
- [x] Clicking a department opens `/departments/{id}` with the department sidebar, as today
- [x] `Departments` and each department can be pinned; existing department pins keep working
- [x] Without departments (none, loading or failed), `Departments` is a plain link without a chevron
- [x] The chevron works with the keyboard and tells screen readers whether the submenu is open
- [x] The other groups, the department sidebar and `/system` (opens Boards) do not change

## Solutions

Submenu (`modules/system`)

- [x] Add the shadcn `collapsible` component to `@tomato/ui` (written by hand from the shadcn source: the registry could not be reached)
- [x] `SystemNavLink` gets an optional `children?: readonly SystemNavLink[]`. Only one nested level is rendered
- [x] `SidebarNav`: extract the link and its pin button into one item component, used for both levels. An item with a non-empty `children` is wrapped in `Collapsible`, with the chevron as a separate button next to the link (not inside it), labelled `Toggle <label>`
- [x] On an item with a chevron, move the pin button to its left so they do not overlap
- [x] Register the nested links in `SidebarNavStore` too, so the most specific link is still the one highlighted
- [x] `SYSTEM_NAV_ITEMS`: add `Departments` (`/system/departments`, `NavIcon.BUILDING`) between `Maps` and `Settings`

Departments in the submenu

- [x] New client component `WorkspaceSidebar` (`app/(workspace)/workspace-sidebar.tsx`): adds the departments of `useDepartmentMenu` as `children` of the `Departments` link, and passes the result to the existing `items` prop of `AppSidebar`. It lives in `app/` because `modules/department` already imports `modules/system`, so the reverse import would be circular
- [x] `app/(workspace)/layout.tsx` renders `WorkspaceSidebar`, with `DepartmentFastMenu` and `BoardMenu` as its children
- [x] `modules/department`: export `useDepartmentMenu` (`getDepartmentHref` already is), remove `DepartmentMenu`

Tests

- [x] `SidebarNav`: the submenu is collapsed by default; the chevron toggles it without navigating; no chevron without `children`; the most specific link is highlighted across both levels
- [x] `WorkspaceSidebar`: the departments appear under `Departments` only, with the right links

Risks / not covered

- [ ] The open state is not saved: it returns to collapsed after a reload, and after visiting a department, because those pages use another layout
- [ ] Reaching a department takes one more click than today; pins and `DepartmentFastMenu` remain the shortcuts
- [ ] A long list of departments still makes the sidebar long once expanded; no search or limit in this ticket
