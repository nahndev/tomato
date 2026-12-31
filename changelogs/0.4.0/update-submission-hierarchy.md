# Update the hierarchy of a submission

## Currently

- `/submissions/[id]` shows the hierarchy of the submission (the submissions linked by its `refer-submission` widgets) in a left sidebar (`SubmissionLayout`, `SubmissionGraph` in `modules/submission`).
- The sidebar takes a fixed `16rem` on every submission, also when the submission has no dependency and is the only row. It cannot be collapsed or resized, so the form always loses that width.
- The header (`SubmissionHeader`) only holds the title input, the version and the connection state. Nothing there tells which submission this one was created from; the parents are only visible in the sidebar.
- The hierarchy is a plain indented list:
  - Each level moves the row to the right in a `16rem` column, so a deep submission has little room left for its title, which is truncated.
  - A row only shows a file icon and the title, or the end of the id when it has none. The current submission is only marked by its row style.
  - The full id and the type of the dependency are only in a tooltip.
  - A submission reached a second time (several parents or a cycle) is a row with a link icon, without children. Its links to the other parents are not drawn, although the data is a graph, not a tree.
- The data is already loaded and live: `useSubmissionGraph` reads `GET /submissions/:id/graph` (the whole connected component, ancestors, descendants and siblings) and follows title and dependency changes over the realtime stream.
- That response only has `{ id, title }` per submission, plus the dependencies. The template, the creator and the dates of a submission are not in it.
- Neither the api nor `Graph` (`utils/graph.ts`, `toTree()` only) gives the path from the root to a submission. A submission can have several parents or be in a cycle, so that path is not always unique.
- The sidebar also holds the only `Back to boards` button of the page (`BackButton`). `app/submissions/layout.tsx` mounts the sidebar outside the page, so it stays in place, with its collapsed rows, when moving from one submission to another; the header is inside the page and is mounted again.
- `@tomato/ui` has a `Breadcrumb` component that no page of the web uses yet. The repo has no graph library; `@tomato/canvas` (used by the maps) can zoom, pan and draw arrows, but does not place nodes automatically.

## Acceptance Criteria

- [x] Add a breadcrumb on the header bar, listing the submissions from ancestor to child
- [x] Remove the hierarchy sidebar
- [x] Add a new icon before the breadcrumb; clicking it shows a popup with the hierarchy
- [x] Every item (in breadcrumb), on the right add icon dropdown show list all children
  - [x] when click show this process
  - [x] When hovering over the right icon, show its list of children
- [x] Display the hierarchy with a tree/graph UI (improve the design)
- [x] Title of template without editable

## Solutions

- [x] `SubmissionBreadcrumb` shows the shortest path from a root to the submission; its last item is the title as plain text (the template name when it has none); the title input is removed. With more than 3 ancestors, the middle ones move into a `…` menu.
- [x] `SubmissionChildrenMenu`: the icon of an item lists its children on hover or click, clicking a child opens it, and hovering a child that has children lists them in a submenu. Items without children have no icon.
- [x] `SubmissionHierarchyDialog` draws the graph from left to right with our own layout (`layoutGraph`), without a new library. The path to the current submission is highlighted, and a link to a submission already placed under another parent is dashed.
- [x] The sidebar is removed; `Back to boards` moves to the start of the header. No api change.

Not covered

- [ ] A submission cannot be renamed after its creation, including the ones created without a name
- [ ] The template, creator and dates of a submission are not shown in the hierarchy: the api does not return them
- [ ] The popup scrolls but does not zoom
