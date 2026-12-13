# Sync the board submission list when a submission changes

## Currently

- The board submission list (`BoardSubmissions` → `useBoardSubmissions`) only syncs **value updates** in realtime: it joins the `template:<id>` room of every linked template and listens to `RealtimeEvent.SUBMISSION_VALUES` (patches the row in the table view, invalidates the query in the agenda view).
- **Creating a submission** emits no domain event (`SubmissionsService.create`), so other clients viewing the same board never see the new row until they reload. Only the creator's own list refreshes (mutation `onSuccess` → `invalidate`).
- **Removing a submission** emits `SubmissionRemovedEvent`, but `SubmissionsRealtimeListener.onRemoved` only sends `SUBMISSION_GRAPH_CHANGED` to the `submission:<id>` room, not to the `template:<id>` room. Other clients keep showing the deleted row (and its link opens a 404) until they reload.
- The realtime transport is **not** socket.io: it is a server-sent events stream (`GET /realtime?rooms=…`, `RealtimeService` + `realtime-client.ts` on the web), with rooms from `RealtimeRoom` (`template`, `submission`) and events from `RealtimeEvent` (`submission.values`, `submission.summary`, `submission.graph-changed`).
- References:
  - `apps/api/src/modules/submissions/submissions.service.ts` (`create`, `remove`)
  - `apps/api/src/modules/submissions/submissions-realtime.listener.ts`
  - `apps/api/src/modules/submissions/submissions.events.ts`
  - `apps/api/src/modules/realtime/`
  - `packages/constants/src/realtime.constants.ts`
  - `apps/web/src/modules/board/hooks/use-board-submissions.ts`
  - `apps/web/src/shared/lib/realtime/`

## Acceptance Criteria

- [x] A submission created on a template linked to a board appears in the board submission list of every other client, without reload
- [x] A deleted submission disappears from the board submission list of every other client, without reload (also the submissions it referenced, deleted with it)
- [x] Submissions created or deleted by a refer behavior appear in / disappear from the boards of their template
- [x] Every view (table, agenda) refetches; value updates keep using `submission.values`

## Solutions

- [x] `@tomato/constants`: `RealtimeEvent.SUBMISSION_LIST_CHANGED` (`submission.list-changed`), sent to `template:<templateId>` with `{ templateId }` (`SubmissionListChangedPayload`)
- [x] api `submissions`: `SubmissionsService.create` emits `SubmissionCreatedEvent` (created row); `SubmissionsRepository.delete` reads the rows it removes (the submission and its referenced targets) in a transaction and returns their template ids (empty → `404`), carried by `SubmissionRemovedEvent(id, templateIds)`; `SubmissionsRealtimeListener` sends `submission.list-changed` on create and to every template on remove
- [x] api `submission-dependencies`: `deleteReferencedExcept` returns the template ids of the deleted targets, `createReferDependencies` takes the target version (`{ id, templateId }`); `SubmissionDependenciesChangedEvent(sourceId, templateIds)` and `SubmissionDependenciesRealtimeListener` sends `submission.list-changed` to those templates
- [x] web `board`: `useBoardSubmissions` listens to `submission.list-changed` and invalidates `boardKeys.submissions(boardId)` when the template is linked (`cancelRefetch: false`, so the creator's own `onSuccess` refetch is not doubled)
- [x] `docs/board-submission.md` "Realtime events" updated
