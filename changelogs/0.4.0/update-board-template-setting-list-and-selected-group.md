# Show the template list by default and group the selected templates in board template settings

## Currently

- The board template settings live at `/system/boards/<id>/settings/templates` (`BoardTemplateSettingPage` → `TemplateSetting`, `modules/board-editor/components/templates`).
- The page shows only the templates already linked to the board, as a wrapped row of chips (`ul.flex-wrap`): name, a version badge (`v<n>` or "Not published") and an `X` button to unlink. With no linked template, the list is not rendered at all and the page is just the header and the add control.
- The other templates are hidden behind `AddTemplate`: a `Select` (`w-64`) listing the not-yet-linked templates by name only, plus a separate Link button. Linking one template takes three steps (open the select, pick, click Link), and the user cannot see the whole library, its categories, versions or update time while choosing.
- When every template is linked, the select is disabled with "All templates linked"; there is no single view showing linked and available templates together.
- `AddTemplate` fetches the versions of the picked template (`useTemplateVersions`) only to put the newest one on the chip; the available templates show no version until linked.
- Changes are local until Save (`isDirty` compares the ordered template ids), and the order of the chips is the link order; there is no way to reorder them.
- The template library (`/system/templates`, `modules/template/components/library`) already has a `DataTable` list (`TemplateList`: Name / Category / Updated, `TemplateCategoryBadge`) that the settings page does not reuse.

## Acceptance Criteria

- [x] Show content as content of `VirtualList` with 2 group
- [x] The group `selected` show list selected item
- [x] The group `other` show list unselected item
- [x] The template-item include <icon> <name> <version> with format

## Solutions

- [x] New `TemplatePicker` (board-editor) instead of `VirtualList`: a card with 2 groups, "Selected (n)" (linked templates, in link order) and "Others" (the rest); a checkbox toggles the link, Save still sends the ordered `templateIds`.
- [x] The search sits inside "Others" and filters only that group; it uses the page-layout format: `SearchBar` (`modules/system`) is split out of `PageSearchBar`.
- [x] Each item reuses the existing parts: `Checkbox` + `Label` (as in role permissions), `FileTextIcon` (as in the table-view template group), `TemplateCategoryBadge` (now exported by `modules/template`) and a new `TemplateVersionBadge` (`success` `v<n>` / `neutral` "Not published", as `RoleStatusBadge`). Group counts are `neutral` badges; "Others" loading/error/empty go through `DataState`.
- [x] Api: `GET /templates` includes the newest version number (`TEMPLATE_LIST_INCLUDE`, `TemplateListEntity`); web types it as `TemplateListItem`. Linked templates missing from the listed page still come from `board.templates`.
- [x] `AddTemplate` is removed.
