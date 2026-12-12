# Update UI of template

## Currently

- The template library lives at `/system/templates` (`TemplateBrowser`, `modules/template`):
  - The top bar holds `TemplateSearch` on the left and, on the right, `TemplateLayoutToggle` (grid / list) next to `CreateTemplateDialog`.
  - Below it, a 3-part row: `TemplateCategories` (`w-60`), `TemplateLibrary` with `TemplateList`, and a `w-80` `TemplateDetails` aside.
- Search and categories:
  - Search filters by name on the client. The `⌘ F` hint in the input does not match the hotkey actually bound (`ctrl+alt+f`).
  - The filter starts on `ALL_CATEGORY_ID` ("all"), but the category nav lists only the real categories, with no "All" entry. Once a category is picked, there is no way back to every template except reloading the page.
  - The category counts follow the search, not the whole library.
- List and selection:
  - Items are `role="option"` in a `listbox`. One click selects a template, and a second click on the selected item opens the editor (`/templates/<id>`). A single click never opens it, and nothing on the card says so.
  - Grid cards show the thumbnail (`TemplateThumbnail`, a file icon when there is no preview image), name, category badge and "updated … ago". List rows show the same in one line.
  - The `…` button (`TemplateMenuButton`) on every card only stops the click: it opens no menu and has no actions.
- Actions and details:
  - Edit and Delete exist only in `TemplateListToolbar`, which appears above the list after a template is selected. With nothing selected, the toolbar is an empty `h-10` spacer, and its left side is always an empty `div`.
  - Edit is offered twice for the selected template: in the toolbar and as a pencil link in `TemplateDetails`.
  - The `w-80` details aside stays empty (blank space) until a template is selected.
  - The details show "Created" as a raw `createdAt.slice(0, 10)` (ISO `YYYY-MM-DD`), while the cards and details header show relative time.
  - Nothing in the library shows whether a template is published or what its latest version is, although `useTemplateVersions` / `usePublishTemplate` exist in the module.
- An empty library, or a search or category with no match, renders an empty list with no message.
- The module mixes styles: some files are formatted to 80 columns with one prop per line, and `TemplateCategoryItem` builds its class with a template string instead of `cn`.

## Acceptance Criteria

- [x] Remove Categories
- [x] Center all with limit width
- [x] Center and full-width (width limit width of container) for search bar
- [x] Re-order by top is recent documents as galaxy, next is search bar, bottom is list of item

## Solutions

- [x] `TemplateBrowser` is one full-width column, top to bottom:
  - a page header: the title, `TemplateSearch` filling the space between, and New template;
  - `TemplateRecent`: a thumbnail gallery of the `RECENT_TEMPLATE_COUNT` (4) most recently updated templates;
  - `TemplateList`, inside `DataState` (loading, error, "No templates yet." / "No template matches.").
- [x] `TemplateList` is a `DataTable` (data view):
  - columns `TemplateColumn` Name / Category / Updated, with no thumbnail;
  - a link over the whole row (`renderRowLink`) opens the editor in one click;
  - the hover row actions hold the `…` menu (`TemplateMenu`): Edit, and Delete behind a `ConfirmDialog`.
- [x] The grid / list switcher (`TemplateLayoutToggle`, `TemplateLayout`) and the grid cards are removed.
- [x] Categories: `TemplateCategories` / `TemplateCategoryItem` and `ALL_CATEGORY_ID` are removed. The category stays as a badge column (`TemplateCategoryBadge`).
- [x] Selection is removed, together with `TemplateLibrary`, `TemplateDetails` and `TemplateListToolbar`.
