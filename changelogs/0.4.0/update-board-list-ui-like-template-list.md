# Make the board list UI match the template list

## Currently

- The board list (`/system/boards`, `BoardList`, `modules/board/components/list`) renders the boards as a grid of cards (`grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]`, `BoardCard`):
  - Each card (`bg-card p-4 shadow-card`, `hover:ring-1`) is a `Link` to `/system/boards/<id>` (redirects to the board settings) with a `SquareKanbanIcon`, the name (`line-clamp-2`) and a muted line `<n> template(s) · <created ago>`.
  - A ghost `Trash2Icon` button in the top-right corner opens a `ConfirmDialog` to delete the board.
- The template library (`/system/templates`, `TemplateBrowser` → `TemplateList`, `modules/template/components/library`) uses the shared `DataTable` (`@tomato/ui`):
  - Header row with columns `NAME` (width 3), `CATEGORIES` (width 1), `UPDATED` (width 1, `useTimeAgo`), ids from the `TemplateColumn` constant.
  - Cells: name (`font-medium truncate`), `TemplateCategoryBadge`, muted relative time.
  - `renderRowLink` makes the whole row a link to `/templates/<id>`; `renderRowActions` shows `TemplateMenu` (ellipsis dropdown: Edit, Delete with `ConfirmDialog`), visible on row hover/focus.
- Both pages share the rest of the layout: `PageLayout` with `search` (`useSearchValue`), the create action in `PageActionPortal`, and `DataState` for loading/error/empty.
- So the two system lists look different: boards are cards with an always-visible delete button and no column header, templates are a table with a row menu.
- `BoardSummary` has `name`, `_count.templates`, `createdAt` and `updatedAt`.
- References:
  - `apps/web/src/modules/board/components/list/board-list.tsx`
  - `apps/web/src/modules/board/components/list/board-card.tsx`
  - `apps/web/src/modules/template/components/library/template-list.tsx`
  - `apps/web/src/modules/template/components/library/template-menu.tsx`
  - `apps/web/src/modules/template/template.constants.ts`
  - `packages/ui/src/components/data-table/data-table.tsx`

## Acceptance Criteria

- [x] The board list renders as a `DataTable` with the template list look: header row `NAME` / `TEMPLATES` / `UPDATED`, aligned columns, row hover.
- [x] The whole row opens the board (`/system/boards/<id>`).
- [x] A row menu (ellipsis, shown on hover/focus) offers Edit and Delete; Delete still asks for confirmation.

## Solutions

- [x] New `BoardListTable` (`components/list/board-list-table.tsx`) as `TemplateList`: columns from the new `BoardListColumn` constant (`board.constants.ts`), name (`font-medium truncate`), template count (muted, `tabular-nums`), updated time (`useTimeAgo`); `renderRowLink` is the board `Link`.
- [x] New `BoardListMenu` as `TemplateMenu`: Edit links to the board, Delete opens the existing `ConfirmDialog` text.
- [x] `BoardList` keeps `PageActionPortal`, search and `DataState`, and renders `BoardListTable` instead of the card grid; `BoardCard` is removed.
