# Make shadow for drag and drop

## Currently

- Drag and drop in the template editor uses `@dnd-kit/react`, with these drag sources:
  - Widgets on the canvas, moved inside a grid (`@tomato/grid`: `ItemLayout` is the draggable, `ContainerLayout` the droppable).
  - Widget buttons in the "Add widget" toolbar (`WidgetCreationButton`): dragging one adds the widget when the drag starts.
  - Options and tabs in the property toolbar (`OptionsField`, `TabsField`): sortable rows.
- While a widget is dragged on the canvas, `ContainerLayout` computes a ghost layout for the drop position and pushes the other widgets aside, but nothing is drawn there: the drop position is an empty gap.
- The dragged widget looks the same as when it is at rest. It has no shadow or lift to show that it is being held.
- The sortable option and tab rows only fade to `opacity-50` while they are dragged.
- Users cannot easily tell which item they are moving or where it will land, especially in nested grids (container, mixed and repeat widgets).

## Acceptance Criteria

- [x] When drag a item
- [x] Draw shadow of it on grid (in place when drop, it replace)

## Solutions

- [x] `@tomato/grid`: `ContainerLayout` previews the drop with the same rule the drop uses (before the first item at rest that starts below the dragged item, in its snapped columns and span) and draws a new `placeholder` prop there; the other items stack around it and the container grows to fit it. Before, the preview used a collision check that did not match the drop, so the placeholder could show in the wrong place
- [x] Editor: `SessionGrid` passes a dashed `primary` box as the placeholder, inset like the widgets (`p-2`), so nested grids show it too
- [x] The dragged widget lifts with `shadow-xl` and a `primary` ring (`EditorWidgetItem`, from `useItemState().isDragging`)
- [x] A dragged "Add widget" button gets a card background and `shadow-lg`; dragged option and tab rows get `shadow-lg` and a `primary` ring instead of `opacity-50`
