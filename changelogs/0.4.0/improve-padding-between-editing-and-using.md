# Improve padding difference between editing and using

## Currently

- The same template is drawn by two different widget wrappers:
  - Editing (template editor, also its view mode): `SessionBox` → `SessionGrid` → `EditorWidgetItem`, which wraps `WidgetView` in `WidgetSelectionFrame`.
  - Using (filling a submission): `SessionFormBox` → `SessionFormGrid` → `FormWidgetItem`, which renders `WidgetView` alone.
- Both share `SessionFrame` and `WidgetView` (`p-2`, `gap-1.5` between the label and the field), so the difference comes from the editor frame only:
  - `WidgetSelectionFrame` adds an outer `p-2` and a `1px` dashed border (transparent until the widget is selected), then an inner `rounded-md bg-card` box.
  - Each widget is inset by about `17px` in the editor (`8 + 1 + 8`) against `8px` in the form.
- The grid (`@tomato/grid`) measures each item's height (`ResizeObserver`) to stack the rows, so the extra `18px` per widget adds up: rows sit lower and sections are taller in the editor than in the form.
- Gaps between widgets are about `34px` (horizontal and vertical) in the editor against `16px` in the form, so a layout tuned in the editor looks tighter and different once filled in; the editor is not a faithful preview.
- The drop placeholder in the editor (`SessionGrid`) copies the editor inset (`p-2`) to line up with the widgets.

## Acceptance Criteria

- [x] On `template`, between widgets more padding of `submission`
- [x] This is bug, them should same

## Solutions

- [x] `WidgetSelectionFrame` drops its outer `p-2` and draws the selection with a dashed `outline` inset by `1px` instead of a `border`: an outline takes no space, so each widget is inset by `WidgetView`'s `p-2` only, as in the form, and the grid measures the same heights in both
- [x] The selected widget's frame is raised (`z-10`) so its label bar and remove button, above the widget, sit over the neighbour's padding
- [x] The drop placeholder keeps its `p-2`, which now matches the `WidgetView` content box
- [x] Risk: the label bar of a selected widget now overlaps the bottom padding of the widget above it
