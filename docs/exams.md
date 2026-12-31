# Exams

Test kits and their questions. They belong to `apps/api` and `apps/web`, and to the whole system, not to a department.

**There are no permissions yet**: any user can change the test kits and read the correct answers.

## Data model

| Table | Content |
| --- | --- |
| `test_kits` | `name` |
| `questions` | `test_kit_id` (FK, cascade), `type`, `content`, `options` (jsonb, `{ id, label }[]`), `answer` (jsonb), `position` |

| `type` | `options` | `answer` |
| --- | --- | --- |
| `single_choice` | 2 to 20 | the id of the correct option |
| `multiple_choice` | 2 to 20 | the ids of the correct options, at least one |
| `true_false` | empty | a boolean |
| `short_text` | empty | 1 to 20 accepted texts, stored trimmed and once, ignoring case |

## API

| Route | Notes |
| --- | --- |
| `/test-kits` | `GET ?search=&page=&pageSize=` (list), `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id` (with its questions); `{ name }`. A kit is returned with `typeCounts`, its number of questions of each type |
| `/test-kits/:testKitId/questions` | `GET` (all of them, in order), `POST` (added at the end), `PUT /:id` (replaces it), `DELETE /:id`; `{ type, content, options, answer }` |
| `PUT /test-kits/:testKitId/questions/order` | `{ questionIds }`: every question of the kit, in the new order |

Validation errors → `400 VALIDATION_FAILED`; unknown ids, or a question of another kit → `404 NOT_FOUND`; an order that is not exactly the questions of the kit → `409 CONFLICT`.

## Web

`modules/exam`, under `/exam`, with its own sidebar (`ExamSidebar`).

- `/exam/test-kits`: the kits (search, add, rename, delete).
- `/exam/test-kits/[id]`: the questions of a kit (add, edit, delete, drag to reorder).
