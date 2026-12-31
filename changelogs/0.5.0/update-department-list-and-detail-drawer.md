# Update the department list and add a detail drawer

## Currently

Department list (`/system/departments`, `DepartmentList` in `modules/department`)

- Since `move-department-menu-into-management.md`, this page is the way to reach any department other than one's own (`Departments` in `Management`), apart from pins.
- It is a plain list of cards (`DepartmentRow`) showing only the name, with an edit and a delete button. The boards, templates and users lists use `DataTable` with columns instead.

  ```
  Departments                      [ Search ]           [+ New department]
  Teams and their members, roles and documents

  | Marketing                                                  (edit) (delete) |
  | Tomato                                                     (edit) (delete) |
  ```

- Only the text of the name is a link. `RULE.md` asks for the whole row to open a table row (`DataTable` `renderRowLink`).
- The description promises `Teams and their members, roles and documents`, but the page shows none of them, not even a count. `GET /departments` returns only `id`, `name`, `createdAt` and `updatedAt`; the two dates are not shown.
- The web loads one page of 100 departments (`DEPARTMENT_LIST_PAGE_SIZE`) and searches in it in the browser. Departments after the first 100 are neither listed nor found.
- The delete dialog says only `This action cannot be undone.`, but the database also deletes the users, roles, documents, todos and todo tags of the department (`onDelete: Cascade`).
- When creating or renaming fails, the dialog stays open without any message. Only a failed delete shows a toast.

Department detail

- There is no department detail drawer. Users and roles have one: a click on a row opens `UserDrawer` / `RoleDrawer` (`Drawer` of `@tomato/ui/client`, resizable) over the list. `UserDrawer` holds the details and the edit form in tabs.
- A click on a department leaves the list instead: it opens `/departments/[slug]`, which redirects to `Users` and replaces the app sidebar with `DepartmentSidebar` (`Users`, `Documents`, `Roles`, `Permissions`, `Todos`).
- So nothing shows the details of a department, such as its number of members or its dates, neither from the list nor inside the department.
- Renaming uses a small dialog with one field (`DepartmentFormDialog`), opened from the edit button of the row.
- The pages under `/departments/[slug]` are the workspace of the department. Pins, `All departments` and the redirects of the old `/system/departments/[slug]` URLs depend on them.
- A department has only a name: there is no description, manager or other field in the `Department` model.
- `modules/department` has no tests in the web.

## Acceptance Criteria

- [x] Using page to display department list
- [x] When click edit, show drawer
- [x] drawer allow edit department
- [x] The `department` should soft deleted with `deleted-at`
- [x] the `department` display with opacity when deleted

## Solutions

API (`modules/departments`)

- [x] Migration `add_departments_deleted_at`: nullable `departments.deleted_at`
- [x] `DELETE /departments/:id` sets `deleted_at`; users, roles, documents and todos stay. Editing or deleting a deleted department returns `404`
- [x] `GET /departments` still returns the deleted ones, last; `GET /departments/:id` too, so the workspace of their users keeps working

Web (`modules/department`)

- [x] `DepartmentTable` (`DataTable`: name, updated) replaces `DepartmentRow`; the whole row opens the workspace
- [x] Edit opens `DepartmentDrawer` (`?department=<id>`), which auto-saves the name. `DepartmentFormDialog` only creates, and shows a toast when it fails
- [x] A deleted department is dimmed, reads `Deleted <time> ago`, and has no link or actions
- [x] The department field of the template editor hides deleted departments, unless already selected

Risks / not covered

- [ ] There is no restore
- [ ] The workspace of a deleted department still opens by URL or pin, and its users can still log in
- [ ] The list still loads only the first 100 departments
