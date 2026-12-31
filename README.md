# Project Structure (Next.js + NestJS Monorepo)

## 1. Tech Stack

- Language: TypeScript
- Frontend: Next.js, tailwind 4, shadcn/ui, zustand, tanstack-query, clsx, axios, Yjs (editor sync), Lexical, CopilotKit
- Backend: NestJS, Prisma; Hocuspocus (Yjs collab server), the CopilotKit runtime, the SpiceDB authorization (Kafka consumer) and file storage each in their own app
- Validation: Zod
- Monorepo: pnpm workspaces + Turborepo

## 2. Overview

- Monorepo: **pnpm workspaces + Turborepo**
- `apps/`: runnable applications (web, api, collab, copilot, authorize, storage, iam-api, iam-web, hrm-api, hrm-web)
- `packages/`: libraries shared between modules
- `modules/` (optional): individual business modules, each may have its own web + api parts

```
.
├── apps/
│   ├── web/                    # Next.js (App Router)
│   │   └── src/
│   │       ├── app/            # routes
│   │       ├── modules/        # UI per business module
│   │       │   └── <module>/
│   │       │       ├── components/
│   │       │       ├── hooks/
│   │       │       ├── services/
│   │       │       └── index.ts
│   │       └── shared/         # web-only code (e.g. lib/api-client.ts — axios instance)
│   ├── collab/                 # NestJS + Hocuspocus: realtime Yjs websocket (no DB; persists through the api)
│   ├── copilot/                # NestJS + CopilotKit runtime (Gemini): `/copilotkit` (no DB, independent of the api)
│   ├── authorize/              # NestJS: authorization on SpiceDB, fed by Kafka CDC events (no HTTP)
│   ├── storage/                # NestJS + Prisma: files and folders of users and departments (own database)
│   ├── iam-api/                # NestJS + Prisma: accounts and OAuth2 / OpenID Connect login (own database)
│   ├── iam-web/                # Next.js: login page and account manager, on top of iam-api
│   ├── hrm-api/                # NestJS + Prisma: people of each department (own database, departments synced by CDC)
│   ├── hrm-web/                # Next.js: HRM pages, on top of hrm-api
│   └── api/                    # NestJS
│       └── src/
│           ├── modules/
│           │   └── <module>/
│           │       ├── <module>.module.ts
│           │       ├── <module>.controller.ts
│           │       ├── <module>.service.ts
│           │       ├── <module>.repository.ts
│           │       ├── dto/
│           │       ├── entities/
│           │       └── <module>.constants.ts
│           ├── common/         # guard, filter, interceptor, pipe (HttpExceptionFilter, ZodValidationPipe)
│           └── main.ts
├── packages/
│   ├── events/                 # Nest domain events (EventsModule, EventBusService, @OnDomainEvent)
│   ├── protocol/               # rules every app follows the same way (formats, keys, Json columns)
│   ├── ui/                     # shared UI components (shadcn/ui)
│   ├── color/                  # color picker + presets context
│   ├── store-context/          # createStoreContext: a zustand store per React provider
│   ├── tailwind-config/        # Tailwind 4 theme (theme/, utilities/, base.css)
│   ├── eslint-config/
│   └── tsconfig/
├── changelogs/                 # tickets: <name>.md
├── docs/
├── package.json
├── pnpm-workspace.yaml
├── scripts/                    # setup and CDC helper commands
└── turbo.json
```

## 3. Running the Project

First-time setup: `scripts/setup.sh`. Other helper commands: [scripts/README.md](scripts/README.md).

```bash
pnpm install
pnpm dev        # everything: web (http://localhost:3000) + api (http://localhost:3001/rest) + collab (ws://localhost:3003, http://localhost:3005) + copilot (http://localhost:3004) + storage (http://localhost:3006/rest) + iam-api (http://localhost:3007/rest) + iam-web (http://localhost:3008) + hrm-api (http://localhost:3009/rest) + hrm-web (http://localhost:3010)
pnpm build
pnpm start      # build if needed, then run the production builds of every app
pnpm lint
pnpm typecheck
pnpm test
```

Usually only a part of the project is needed. Each command runs in its own terminal, and several can run at once:

| Command | Runs |
| --- | --- |
| `pnpm main:dev` | web, api, collab: enough for most of the work, with `pnpm iam:dev` for the login |
| `pnpm iam:dev` | iam-web, iam-api: login and accounts; the web needs it to log in |
| `pnpm hrm:dev` | hrm-web, hrm-api: the HRM; needs `pnpm iam:dev` to log in |
| `pnpm storage:dev` | storage: files, avatars and images in the web |
| `pnpm copilot:dev` | copilot: the assistant panel in the web |
| `pnpm authorize:dev` | authorize: SpiceDB sync (needs Kafka and SpiceDB) |
| `pnpm packages:dev` | rebuilds `packages/*` on change; the other commands build them only once, at start |

- Scripts run through Turborepo; `packages/*` are built (tsup → `dist/`) before the apps use them.
- Database (api): `docker compose up -d` starts PostgreSQL (plus Kafka, Debezium and SpiceDB for the authorize app, see [docs/cdc.md](docs/cdc.md)); copy `apps/api/.env.example` → `apps/api/.env` (`DATABASE_URL`, `COLLAB_URL`, `STORAGE_URL`, `WEB_URL`, `IAM_*`; `pnpm register:web` registers `IAM_CLIENT_ID` and `IAM_CLIENT_SECRET` in IAM), then `pnpm migrate` (dev migration; `pnpm --filter @tomato/api migrate:deploy` in production). `pnpm db:seed` creates the `Tomato` department and its `admin@tomato.com` user (safe to rerun). `pnpm generate` regenerates the Prisma client in `apps/api/src/generated` (gitignored); it also runs on install/build/dev.
- Web environment variables: copy `apps/web/.env.example` → `apps/web/.env.local` (`API_URL`, `NEXT_PUBLIC_COLLAB_URL`, `COPILOT_URL`, `STORAGE_URL`, `NEXT_PUBLIC_ACCOUNT_URL`, `NEXT_PUBLIC_HRM_URL`).
- The api listens on `PORT` (default `3001`) with the `/rest` prefix, e.g. `GET /rest/health`. Swagger UI is served at `/rest/docs`. The web app reaches it through the `/rest/core/:path*` rewrite in `apps/web/next.config.ts`.
- The collab app (`apps/collab`) serves the template editor's realtime websocket on `COLLAB_WS_PORT` and a small HTTP API (template snapshot export, used by the api to publish) on `COLLAB_HTTP_PORT`; it pushes live submission values to the api at `API_URL` (all required); copy `apps/collab/.env.example` → `apps/collab/.env`. Drafts are stored as files in `COLLAB_DATA_DIR`. The copilot app (`apps/copilot`) serves the CopilotKit runtime at `/copilotkit` on `COPILOT_PORT`; copy `apps/copilot/.env.example` → `apps/copilot/.env` and set `GEMINI_AI_KEY`. The api, collab and copilot validate their env at startup (`@tomato/config`, zod) and refuse to start when a variable is missing or invalid: every variable listed in their `.env.example` is required, there are no defaults. The authorize app (`apps/authorize`) consumes the Debezium change events and writes SpiceDB relationships; copy `apps/authorize/.env.example` → `apps/authorize/.env`, see [docs/authorize.md](docs/authorize.md). The storage app (`apps/storage`) has its own database and syncs groups from Kafka (it starts without it); copy `apps/storage/.env.example` → `apps/storage/.env`, then `pnpm --filter @tomato/storage migrate:deploy`, see [docs/storage.md](docs/storage.md). The iam app (`apps/iam-api`) has its own database, `iam`; copy `apps/iam-api/.env.example` → `apps/iam-api/.env`, fill its keys with `node scripts/iam-keys.mjs apps/iam-api/.env`, then `pnpm --filter @tomato/iam-api migrate:deploy` and `pnpm db:seed:iam`; `pnpm register:web` then registers the web as its client. Its pages are in `apps/iam-web`; copy `apps/iam-web/.env.example` → `apps/iam-web/.env.local` (`IAM_API_URL`, `NEXT_PUBLIC_IAM_NAME`), see [docs/iam.md](docs/iam.md). The HRM (`apps/hrm-api`, `apps/hrm-web`) has its own database, `hrm`, see [docs/hrm.md](docs/hrm.md#setup). See [docs/template-editor.md](docs/template-editor.md) and [docs/board-submission.md](docs/board-submission.md).

## 4. Shared Packages

- `@tomato/protocol`: the shared meaning between apps: id/color/room/document/refer formats and Json column operations, framework- and language-independent; spec and what belongs there in [packages/protocol/README.md](packages/protocol/README.md)
- `@tomato/config`: env validation (zod) + `@nestjs/config` module for Nest apps (api, collab, copilot, authorize, storage, iam-api, hrm-api)
- `@tomato/events`: in-process domain events for Nest apps: `EventsModule` (global), `EventBusService.emit(new SomethingEvent())`, `@OnDomainEvent(SomethingEvent)`; events extend `DomainEvent` and are routed by class name (unique per app)
- `@tomato/use-relative-time`: React hooks for date/time text relative to now, each re-rendering when its text changes (`useTimeAgo` → `5 minutes ago`, `useRelativeDay` → `Today` / `22/12`, `useRelativeDayTime` → `Tomorrow 14:00`, `useLate` → `2 min late`); they take a `Date`, an ISO string or nothing (→ `null`)
- `@tomato/time-parser`: date/time detection in free text, framework-free: `parseTimeText(input, now)` → `{ text, date, tokens }` (`22/12`, `14:00`, `3pm`, `tomorrow`, `friday`, `Now + 2d`, `Yesterday - 8h`), `findTimeTokens` → the detected ranges
- `@tomato/ui`: React components, incl. `DataTable` (`columns` + `items`, content through `renderHeader` / `renderCell`, a link over the whole row through `renderRowLink`, hover actions through `renderRowActions`); client-only ones from `@tomato/ui/client`, incl. `DataTableEditor` (column setting of a table over groups of rows: insert, resize, reorder, remove; content through `renderHeader` / `renderGroup` / `renderCell`, changes through `onInsert` / `onChange`) inside a `DataTableEditorProvider` (`onRemove`; `useDataTableEditor` gives the selected column and `removeSelected` to components around the editor)
- `@tomato/store-context`: `createStoreContext(name, { defaults, initState })` → `{ Provider, useSelector, useStoreApi }`, a zustand store per provider instance (its props are the state); `StoreProviderMissingError`, `useShallow`
- `@tomato/color`: color picker with presets (`ColorPicker`, `ColorProvider`, `useColors`, `useRandomColor`)
- `@tomato/grid`: 8-column drag/resize grid layout (`ContainerLayout`, `LayoutIdx`)
- `@tomato/canvas`: zoomable fixed-size frame with draggable/resizable images and pins, plus a header, toolbar and pin panel (`Canvas`, `CanvasView`, `CanvasToolbar`, `ToolbarButton`, `useAddImage`)
- `@tomato/storage-ui`: storage UI in `packages/storage` (`FileBrowser`, `FileBrowserProvider`, `Avatar`, `ImageFilePicker`, `Picture`, `PicturePreview`, `StorageFileList`, `StorageFileItem`); named apart from the `@tomato/storage` app
- `@tomato/tailwind-config`: Tailwind 4 theme
- `@tomato/eslint-config`, `@tomato/tsconfig`: lint / tsconfig presets

Using Tailwind in an app:

```css
/* apps/web/src/app/globals.css */
@import '@tomato/tailwind-config';
@source '../../../../packages/ui/src';
@source '../../../../packages/color/src';
@source '../../../../packages/grid/src';
@source '../../../../packages/storage/src';
```

Theme system (`packages/tailwind-config`):

```
base.css                 entry: imports theme + utilities, base layer
theme/
  index.css              exposes tokens to Tailwind (`bg-primary`, `bg-hover`...); radius, motion
  semantic.css           success / warning / danger / info: fixed across themes (light / dark)
  elevation.css          shadows (fixed; light / dark)
  themes/<name>.css      one theme: fixed colors, neutral ladder and 4 role tones, light + dark
utilities/
  state.css              state variants (`is-hover`, `is-active`, `is-selected`, `is-disabled`), focus-ring
  motion.css             motion-base
  intent.css             intent classes (primary, accent, neutral, success, warning, danger, info): point the generic color variables at one color group
  variant.css            shape classes: variant-solid | variant-soft | variant-outlined | variant-ghost
scripts/check-themes.mjs validates semantic.css and every theme (`pnpm lint`)
```

**Colors are data, not logic.** Nothing is derived in CSS: the files hold every value, produced by your color tool, for light and dark.

| Group | Tokens | Lives in |
|---|---|---|
| Fixed | `background`, `foreground`, `overlay` | each theme |
| Neutral ladder | `shell`, `canvas`, `card`, `muted`, `inset`, `inset-hover`, `muted-foreground`, `border`, `input` | each theme |
| Role tones | `primary`, `accent`, `neutral` | each theme |
| Semantic tones | `success`, `warning`, `danger`, `info` | `theme/semantic.css` (same for every theme) |

Each tone, role or semantic, has 14 values: `--<tone>` (solid), `-foreground`, `-hover`, `-active`, `-focus`, `-disabled`, `-disabled-foreground`, `-soft`, `-soft-hover`, `-selected`, `-soft-foreground`, `-border`, `-border-hover`, `-border-strong` (the generic classes below name them `solid`, `solid-foreground`, `hover`, `active`, `focus`, `disabled`, `disabled-foreground`, `soft`, `soft-hover`, `selected`, `soft-foreground`, `outline`, `outline-hover`, `outline-strong`).

- Role usage: `primary` = main action, link, focus. `accent` = secondary action and contrasting emphasis, selected / hover washes. `neutral` = quiet actions (ghost, outline, menu items). One `primary` action per area.
- Surfaces, back to front: `shell` (app frame and sidebar) < `canvas` (page, inside the rounded frame) < `background` < `card` (cards, popovers, dialogs). `muted` and `inset` are recessed fills (chips, avatars, grouped areas). `foreground` is text, `muted-foreground` is secondary text, `border` separates, `input` outlines controls.
- Semantic tones are ordinary colors (`success`...) but do not change with the theme; edit `theme/semantic.css` to restyle them for everyone.

**Usage.** A component picks an intent (`primary`, `danger`...) and a shape (`variant-solid`, `variant-soft`, `variant-outlined`, `variant-ghost`); hover, active, focus, disabled and selected come from the theme through the intent:

```tsx
<button className="variant-solid">Publish</button>
<button className="variant-soft accent">Save draft</button>
<button className="variant-ghost neutral is-selected:primary" aria-pressed={isOn}>…</button>
<span className="variant-soft success">Paid</span>
```

- State variants are named after the 5 states a color provides: `is-hover:`, `is-active:` (pressed), `is-selected:`, `is-disabled:`; focus is `focus-ring`. Unlike Tailwind's `hover:` they match ARIA / data attributes and skip disabled controls.
- Shapes: `variant-solid` (filled), `variant-soft` (tinted), `variant-outlined`, `variant-ghost` (`outline` is Tailwind's own utility). Selected is `aria-pressed` / `aria-selected` / `aria-current="page"` / `data-selected="true"` / `data-state="on|active|checked"`; disabled is `:disabled` / `aria-disabled` / `data-disabled`.
- Custom spots read the nearest intent class: `bg-solid`, `text-solid-foreground`, `hover:bg-hover`, `bg-soft`, `bg-selected`, `text-soft-foreground`, `border-outline` (`-hover`, `-strong`), `bg-disabled`, plus `focus-ring`. They are different from the token fills `bg-primary`, `bg-danger`, which always mean that fixed color. No intent class = `primary`.
- Surfaces are token fills composed in the component, back to front: `bg-shell` (app frame, `AppLayout`) < `bg-canvas` (page backdrop) < `bg-background` < `bg-card` (cards, popovers, dialogs) with `shadow-card|popover|modal`; `bg-muted` and `bg-inset` (`hover:bg-inset-hover`) are recessed; `bg-overlay` is the scrim; form controls use `border-input bg-background`.
- Never use palette values or Tailwind palette colors (`slate-*`, `red-*`) in components.

**Themes**

- One palette = one theme. Add one: copy `twilight.css`, rename its selectors, replace the values, `@import` it in `theme/themes/index.css`, add the name to `Theme` (`apps/web/src/modules/theme/theme.constants.ts`), run `pnpm lint`.
- Generate one from a 3-5 color palette: `/theme` (or `pnpm --filter @tomato/tailwind-config theme <name> <hex>...`).
- Selectors: light `[data-theme="<name>"]`; dark `[data-theme="<name>"].dark, .dark [data-theme="<name>"]`. Switch with `data-theme` on `<html>` or any element (nested scopes work); put `dark` on `<html>` or an ancestor of the `data-theme` element.
- `pnpm lint` fails when a token is missing, a value is not a hex color, or text contrast is below 4.5:1 (control outline below 3:1); focus rings below 3:1 are warnings. Semantic tones are also checked against every theme's surfaces.

## 5. Error Handling

- The `ErrorCode` object is declared by each app (`common/error-code.constants.ts`, `shared/constants/error-code.constants.ts` in web and iam-web); keep the codes the same. The api returns only `code`; display messages are defined by each app per `code` (no hard-coded messages in the api or shared packages).
- The api returns errors as `ApiErrorResponse` (`common/api.types.ts`; the web declares the same shape in `shared/types/api.types.ts`): `{ error: { code, details? } }`, produced by `HttpExceptionFilter`. Currently `code` is derived from the HTTP status (`HttpStatusErrorCode`).
- Api validates input with DTO classes (`class-validator`) via the global `ValidationPipe` (`createValidationPipe`); validation errors are in `error.details` (`{ field: string[] }`). Web defines its own zod schemas when needed.
- Web: `shared/lib/api-client.ts` exports the axios instance `apiClient` and `getApiError(error)` to read `ApiError` from an axios error.
