# Add the exam module

## Currently

Request

- A new `exam` module, with its own sidebar and logo: Tomato with an `Exam` subtitle
- Test kits: a set of questions, with their types, content, ...
- An exam builder with a config: number of questions, number of questions of each type, ...
- Taking a test

```
Test kit                      Exam                             Test
questions of several types →  config: 20 questions          →  a user answers
                              (10 of type A, 5 of B, ...)      the questions
```

Exams

- Nothing in the repo covers questions, test kits, exams, answers or scores.
- The closest feature is the form: a template (`docs/templates.md`) is filled in as a submission (`docs/board-submission.md`). It has widgets that look like answers (`radio`, `checkbox`, `select`, `text`, `text-area`, `number`), but:
  - a widget belongs to one template, so there is no bank of questions to pick from
  - a widget has no correct answer or points, and a submission has no score
  - every submission of a template version has the same widgets: none are drawn by number or by type
  - a submission has no start, end or time limit
- Certifications (`docs/certifications.md`) are entered and approved by hand; none comes from the result of a test.

Sidebar and logo

- `apps/web` has two sidebars, both built on `SidebarShell` (`modules/system`): `AppSidebar` for `/system` (`Forms`: Boards, Templates; `Management`: Maps, Departments, Settings) and `DepartmentSidebar` for `/departments/[slug]`. Neither has an entry for exams.
- `SidebarShell` always shows `PrimaryLogo`: the mark (`logo.svg`) and the name (`logo-bar.svg`), 36px high. Its link goes to `homeHref`, but the logo takes no subtitle, so every part of the application looks the same.

People and access

- A user belongs to one department, and has any number of its jobs. Users log in through IAM.
- Permissions are given by the roles of a department, on `document` only (`docs/permissions.md`), so nothing tells who may write questions and build exams from who may only take a test.

## Acceptance Criteria

Sidebar and logo

- [x] The exam pages are under `/exam`, with their own sidebar: My tests, Test kits, Exams, and a link back to the main application
- [x] Their logo is the Tomato one with an `Exam` subtitle. The logo of the other pages is unchanged
- [x] The sidebar of `/system` has an entry that opens the exam pages

Test kits

- [x] Test kits can be listed, searched, added, renamed and deleted
- [x] A kit has any number of questions, which can be added, edited, reordered and deleted, and shows how many it has of each type
- [x] A question has a type, a content and a correct answer:

| Type | Correct answer |
| --- | --- |
| Single choice | one of its options (at least 2) |
| Multiple choice | one or more of its options (at least 2) |
| True / false | true or false |
| Short text | one or more accepted texts, compared ignoring case and surrounding spaces |

- [x] Given a question without a correct answer, or a choice with fewer than 2 options, when it is saved, then it is refused with a clear message

Building an exam

- [ ] Exams can be listed, searched, added, edited, published, closed and deleted
- [ ] An exam has a name, one test kit, a number of questions, a pass mark (%), and optionally a number of questions for each type, a time limit and a maximum number of attempts
- [ ] Given 20 questions of which 10 are single choice, then a test has exactly 10 single choice questions, and the other 10 come from the types without a number
- [ ] Given a kit with too few questions for the config, when the exam is published, then it is refused and the message names the missing types and numbers
- [ ] An exam is a Draft, then Published, then Closed. Only a Draft can be edited, and only a Published exam can be started
- [ ] Given a published exam, when its kit is changed or deleted, then the exam and its tests stay the same
- [ ] Given an exam that someone has started, when it is deleted, then the deletion is refused with a clear message

Taking a test

- [ ] My tests lists the published exams, with the attempts of the signed-in user and their results
- [ ] Given a published exam, when a user starts it, then its questions are drawn at random, without duplicates, following the config
- [ ] Answers are saved as they are given. Given a test in progress, when the page is reloaded or opened on another device, then the questions, answers and remaining time are the same
- [ ] A user has at most one test in progress for an exam: starting it again opens that one
- [ ] Given a time limit, when it runs out, then no more answers are accepted and the saved ones count, even if the page is closed
- [ ] Given an exam closed during a test, then that test can still be finished
- [ ] Given the maximum number of attempts is reached, when the user starts again, then it is refused with a clear message
- [ ] Before submitting, the user sees how many questions have no answer. A submitted test cannot be changed

Results

- [ ] Each question is worth one point. A multiple choice is correct only with exactly the right options; no answer is wrong
- [ ] After the test, the user sees their score, whether they passed, and which questions were right or wrong, but not the correct answers
- [ ] The page of an exam lists every attempt with its user, date, score and result
- [ ] A user cannot open or answer the test of someone else, and the responses of a test never contain the correct answers

## Solutions

Decisions (confirmed)

- [x] Kits and exams belong to the whole system, like templates and boards: any signed-in user can take a published exam
- [x] Four question types, all graded automatically: single choice, multiple choice, true / false and short text. An essay needs a grader and a "waiting for grading" state, so it comes later
- [x] An exam draws from one kit
- [x] Publishing copies the questions of the kit into the exam. No version of the kits is needed, and an attempt only keeps the ids it drew
- [x] Not built on templates and submissions: a submission is a shared realtime document sent whole to the browser, while a test has one owner, a deadline and answers to hide
- [x] Permissions come in a later ticket, as for certifications

Database (`apps/api/prisma`, one additive migration)

| Table | Content |
| --- | --- |
| `test_kits` | `name` |
| `questions` | `test_kit_id` (cascade), `type`, `content`, `options` (jsonb, `{ id, label }[]`), `answer` (jsonb, by type), `position` |
| `exams` | `name`, `test_kit_id` (nullable, set null), `question_count`, `type_counts` (jsonb, `type → number`), `pass_percent`, `duration_minutes`, `max_attempts` (both nullable), `status`, `questions` (jsonb, copied when published) |
| `exam_attempts` | `exam_id` (restrict), `user_id` (cascade), `number`, `question_ids` (in order), `started_at`, `expires_at` (nullable), `submitted_at` (nullable) |
| `exam_answers` | `attempt_id` (cascade), `question_id`, `value` (jsonb), `is_correct` |

- [ ] Unique: (`exam_id`, `user_id`, `number`) on attempts, so that two starts at once create only one, and (`attempt_id`, `question_id`) on answers
- [ ] The Json columns are typed in `<module>.types.ts` of the api and validated by its DTOs. Nothing goes to `@tomato/protocol`: only the api writes and reads them
- [ ] The tables stay out of the Debezium `table.include.list`

Api (`apps/api`)

- [x] `test-kits`: CRUD of `/test-kits` and `/test-kits/:id/questions`, with the order of the questions
- [ ] `exams`: CRUD of `/exams`, `POST /exams/:id/publish` and `/close`, `GET /exams/:id/attempts` (results)
- [ ] `exam-attempts`: `POST /exams/:id/attempts` (start, or return the one in progress), `GET /exam-attempts` (own) and `/:id`, `PUT /exam-attempts/:id/answers/:questionId`, `POST /exam-attempts/:id/submit`. Always limited to the signed-in user: the attempt of someone else → `404`
- [ ] The draw and the grading are pure functions in `*.utils.ts`, tested on their own. The draw also gives what is missing, for the message when publishing
- [ ] `is_correct` is set when an answer is saved and the score is counted when read. An attempt is over once submitted or past `expires_at`, so nothing has to run when the time ends
- [ ] Saving an answer and submitting lock the attempt in a transaction, so an answer cannot arrive after the submission
- [ ] A test in progress returns its questions without `answer`, and never `is_correct` or the score
- [ ] A status change applies only if the exam still has the expected status, as for certifications; otherwise `409`

Web (`apps/web`)

- [x] `PrimaryLogo` and `SidebarShell` take an optional `subtitle`, shown with `Typography` next to the name, and added to the `aria-label` of the link (`Tomato Exam`). No new image
- [x] One module, `modules/exam`, with an `ExamSidebar` built on `SidebarShell` and `SidebarNav`, like `DepartmentSidebar`. New icons in `NAV_ICONS`, and an `Exams` entry in `SYSTEM_NAV_ITEMS`

| Route | Page |
| --- | --- |
| `/exam` | My tests |
| `/exam/test-kits`, `/exam/test-kits/[id]` | list of kits, questions of one kit |
| `/exam/exams`, `/exam/exams/[id]` | list of exams, config and results of one exam |
| `/exam/attempts/[id]` | the test, then its result; without the sidebar |

- [x] The question form changes with the type (zod schema per type); the questions are reordered with `@dnd-kit`, as the sidebar pins
- [ ] The exam form shows, next to each number, how many questions of that type the kit has
- [ ] The test page has the questions, a list to jump between them and the remaining time, counted from the time of the server. An answer that could not be saved is shown and sent again

Tests and docs

- [ ] Api: draw (numbers by type, too few questions), grading of each type, end of the time limit, maximum attempts, attempt of another user, no correct answer in the responses
- [ ] Web: question form by type, test page (saving, time running out, submitting), logo with and without subtitle
- [ ] `docs/exams.md`; `docs/users.md` and the message shown when deleting a user say that their tests are deleted too

Order of the work, one commit or more each

1. Sidebar, logo and empty pages
2. Test kits
3. Exams: config and publishing
4. Taking a test and results

Risks

- [ ] Until permissions exist, any user can open a kit and read the correct answers, or change an exam. Hiding them in the test is not enough: permissions are needed before a test that matters
- [ ] A small kit gives nearly the same questions at each attempt. The exam form should show the size of the kit next to the number of questions
- [ ] A mistake in a published question cannot be fixed: the exam has to be closed and a new one created

Not covered

- [ ] Permissions, and assigning an exam to departments, jobs or users
- [ ] Essays and grading by hand
- [ ] Images in questions, points by question, several kits in one exam
- [ ] Opening and closing dates, import and export of questions
- [ ] Creating a certification from a passed exam
