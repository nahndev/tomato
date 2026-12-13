# Update the board submissions UI

## Currently

- The board submissions page (`BoardSubmissionPage` → `BoardSubmissions`) renders a toolbar row above the views with two parts:
  - Left: a muted `<n> submissions` counter (`submissions.length`), or `Link a template in the board settings to create submissions.` when the board has no linked template.
  - Right: the `BoardViewToggle` (when more than one view is enabled) and the `NewSubmissionButton` (pick a linked template → `add` → navigate to the new submission).
- The `<n> submissions` counter adds little: the table/agenda views already show the rows, and in the agenda view it only counts the current week range.
- The `NewSubmissionButton` sits inside the page content, while other list pages (e.g. `BoardList` with `BoardCreateForm`) put their create action in the `PageLayout` header through `PageActionPortal` (portal into `#PAGE_ACTIONS_ID`, next to the theme/settings/account buttons).
- References:
  - `apps/web/src/modules/board/components/submissions/board-submissions.tsx`
  - `apps/web/src/modules/board/components/submissions/board-submission-page.tsx`
  - `apps/web/src/modules/board/components/submissions/new-submission-button.tsx`
  - `apps/web/src/modules/system/components/page-layout.tsx`
  - `apps/web/src/modules/system/components/page-action-portal.tsx`
  - `apps/web/src/modules/board/components/list/board-list.tsx` (existing `PageActionPortal` usage)

## Acceptance Criteria

- [x] The board submissions page no longer shows the `<n> submissions` counter
- [x] The `New submission` button sits in the `PageLayout` header actions (left of the theme/settings/account buttons), in every view
- [x] A board without a linked template still shows `Link a template in the board settings to create submissions.`; the view toggle still shows when more than one view is enabled
- [x] The toolbar row is not rendered when it has nothing to show (linked template and a single view)

## Solutions

- [x] web `board`: `BoardSubmissions` renders `NewSubmissionButton` inside `PageActionPortal` (same as `BoardList` with `BoardCreateForm`); creating still runs through `useBoardSubmissions().add` then navigates to the new submission
- [x] web `board`: the toolbar row keeps only the missing-template hint and the `BoardViewToggle` (pushed right with `ml-auto`), rendered only when one of them shows
