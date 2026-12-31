# Remove `packages/constants`: every app declares its own constants

## Currently

- `@tomato/constants` only shares values between the apps of this repo; it has no value outside of it, unlike `@tomato/protocol` (formats and keys with a spec) or the UI packages.
- It is imported by 7 apps (`web`, `api`, `iam-web`, `iam-api`, `storage`, `collab`, `authorize`) and 3 packages (`protocol`, `canvas`, `storage`), so a change to one constant rebuilds all of them.
- It mixes unrelated domains in one flat list (board, map, template, storage, account, client, theme, ...), and most values have one real owner:
  - Only one app uses `Theme`, `BoardView`, `WidgetGroup`, `AvatarMimeType`, `TemplateDocMetaKey`, `CLIENT_URI_MAX_COUNT`, `USER_PIN_MAX_COUNT`, the map frame and text size limits, ...
  - `UnitTypeName` is used by nobody and is not exported.
- The types were already split the same way (`split-shared-types`): every app declares the shapes it uses, even when another app declares the same one. The constants are what is left of the shared code.
- `RULE.md` requires shared constants and error codes to be in `@tomato/constants`; the `module` and `theme` skills, `README.md`, `docs/` and the theme generator (`packages/tailwind-config`) point to it.

## Acceptance Criteria

- [x] `packages/constants` is removed, and no app or package depends on `@tomato/constants`
- [x] Every app and package declares only the constants it uses, with unchanged values
- [x] The rules, skills, docs and the theme generator no longer mention the package

## Solutions

- [x] Every app declares the constants it uses, like the types: in `<module>.constants.ts` when one module uses them, otherwise in `shared/constants/` (web, iam-web), or in the owning module or `common/` (NestJS). `ErrorCode` is in `common/error-code.constants.ts` of each backend.
- [x] `protocol`, `canvas` and `storage-ui` declare their own. The ones of `protocol` stay internal (`<domain>/<domain>.constants.ts`); their values are part of its Spec.
- [x] The theme generator writes to `Theme` in `apps/web/src/modules/theme/theme.constants.ts`.
- [x] `UnitTypeName` is dropped (unused). `RULE.md`, `README.md`, `docs/`, the skills and the commit hook are updated.

Risk

- A value two apps must agree on (`WidgetType`, `TemplateDocKey`, `RealtimeEvent`, `SESSION_COOKIE`, `INTERNAL_KEY_HEADER`, ...) is now kept in sync by hand: changing it in one app only no longer fails the typecheck of the others.
