/# Update the UI of the board table view editor

## Currently

- The table view editor lives at `/system/boards/[id]/settings/table` (`BoardTableViewSettingPage` → `TableViewSetting`, module `board-editor`, `components/table-view`), inside `BoardSettingsLayout` (side menu `BOARD_SETTING_SECTIONS`).
- `TableViewSetting` wraps everything in `ViewSettingSection`: a title "Table view", a long description ("Pick, for each template, the widget a column shows (from its newest published version). Widgets of one column share a display type.") and the actions `Add column` (outline) and `Save` (enabled only when the draft differs from `board.tableSetting`, compared with `JSON.stringify`).
- Columns are laid out as a horizontal strip of fixed-width cards (`flex items-start gap-3 overflow-x-auto`, each `ColumnCard` is `w-72`), so with several columns the editor scrolls sideways and does not look like the table it configures (`BoardTableView`: a header row then one row per submission, columns sized by `getColumnSizeStyle`).
- `ColumnCard` stacks, top to bottom:
  - the label `Input` and a ghost `Trash2Icon` remove button;
  - two `Select`s side by side: size (`COLUMN_WIDTH_STEPS` in px, then `COLUMN_FLEX_STEPS` in fr, mixed in one list) and display type (`DISPLAY_TYPE_LABELS`, limited to the types every selected widget supports, `getCommonDisplayTypes`; placeholder "Display as");
  - one `WidgetSelect` per linked template, under the template name in small muted text (widgets grouped by session, `· Date` / `· Time` suffix for non-default value properties; "Not published" / "No matching widget" when nothing fits).
- The card height grows with the number of linked templates, and the size / type selects have no visible labels (only `aria-label`), so their meaning is not clear before opening them.
- No way to reorder columns: the order is the order they were added.
- A new column (`createColumn`) starts empty with the default size; there is no empty state when the board has no column (the strip is just blank), and "Link a template first." is the only message when no template is linked.
- Validation only happens on `Save` (`prepareColumns`): columns without any widget are silently dropped, and an incomplete column (no label or no display type) only shows the toast "Every column with a widget needs a label and a display type", without pointing at the column.
- The agenda view editor (`components/agenda-view`, `TemplateAgendaSettingCard`) uses the same `w-72` card strip, so both view editors share this look.

## Acceptance Criteria

- [x] Base on template ![alt text](image.png), keep layout and component
- [x] Update color theme, padding, border, ....
- [x] When open, capture for `Revert`
- [x] Remove expand button
- [x] Update width of column is number (px - width of column component)
- [x] Support resize of columns
- [x] Support drag and drop to order columns
- [x] When render on board:
  - [x] Update UI same header of design
  - [x] ~~Update size of fix = px of setting~~ (the Fix mode was dropped: every column scales)
  - [x] Update size of scale = scale width
- Ex:
  - For edit with width 1000
    - Column A 200 - scale (40% of sum scale)
    - Column B 500 - fix
    - Column C 300 - scale (60% of sum scale)
  - For board render with width 1200
    - Column B keep 400px
    - Scale is 1200 - 400 = 800px
    - Column A = 40% of 800
    - Column C = 60% of 800

## Solutions

- [x] `ColumnSize` is `{ width }` only (api + web; `@tomato/constants` unchanged): px in the editor, and on the board every column grows in proportion to it (`getColumnSizeStyle`: `flex: <width> 1 0%`, exported from `board`). Migration `change_board_column_flex_size_to_width` turns `{ flex }` into `{ width: flex × 300 }`; the api validator accepts `{ width }` only
- [x] Editor (`TableViewSetting` + `TableColumn`, replaces `ColumnCard`): one bordered table at 100% width (no horizontal scroll), a column per board column with the same sizing as the board, a `bg-muted` header (drag handle, label, remove) and per linked template a group row (name, `Template`, open the template, `Clear widgets`) and a widget select row; the group rows are drawn over the columns (`TemplateRows`)
- [x] Resize: the edge between two columns moves width from one to the other (`resizeColumnPair`, measured px, min `COLUMN_MIN_WIDTH`), so the total keeps fitting; arrow keys move it by `COLUMN_RESIZE_KEY_STEP`
- [x] Reorder with `@dnd-kit/react` sortable (handle only), `moveColumn`
- [x] Auto save after `AUTO_SAVE_DELAY_MS` once every column with a widget has a label (status: saved / saving / missing label / could not save); `Revert` restores the columns captured when the page opened; no `Save` or `Expand` button
- [x] The display type select is gone: a column takes the first display type all its widgets share (`getCommonDisplayTypes`), as before when a widget changed
- [x] Board: the table has a border instead of a shadow and a `bg-muted` header with `text-sm font-medium` labels
