# 0043 Infrastructure in src/lib, marked data-access modules, a gallery per feature

- Status: accepted (the phone's attachments slot was built in W40)
- Date: 2026-12-13
- Work item: W37

## Context

An architecture review found features that depend on each other for infrastructure, data access that the lint rule could not see, and features that cannot be removed without editing others:

- Phone: feature switches were read through `features/auth/hooks/useCurrentPerson.ts`, so teaching, family and learn imported auth for them. `src/lib/images.ts` held a function call and a query hook. `DetailedError` lived in `src/lib/functions.ts`, so a model and a hook imported the function caller.
- Web: the route rules, the proxy guard, the current staff member and `staffClient` were the `access` feature; `classes` had a second `staffClient` and re-exported it, and `attachments` took its client through `classes`.
- The ESLint rule knew only `@supabase/*` and `src/lib/supabase*` as data access, not wrappers around them.
- Web: one `gallery` feature held the mocks and gallery pages of nine other features. On the phone each feature owns its gallery.

## Decision

- Web: `src/lib/access/` holds the route rules, the guard, `getCurrentStaff` and `requireRole` (the old access feature, unchanged in behaviour). `src/lib/data/staff-client.ts` is the one `staffClient`. `featureOn()` is in `src/lib/feature-switches.ts`.
- Phone: `src/lib/session.ts` holds the session store and `useCurrentUserId`; `src/lib/featureSwitches.ts` holds the switch query and `useFeature` (auth re-exports both for its own callers). `DetailedError` is in `src/lib/errors.ts`. The picture links are a feature, `features/images`, with `api/`, `model/` and `hooks/`.
- Lint: a module is data access when its path is `src/lib/supabase*`, under `src/lib/data/`, or named in the app's `dataModules` option (the phone: `src/lib/db`, `src/lib/functions`). Only `src/lib` and a feature's `api/` may import one. Matching is by file or folder, never by name prefix. Rule tests in `tooling/eslint-plugin/test`.
- Web gallery: each feature keeps `screens/gallery.tsx` (its entries), `model/gallery-mocks.ts` and `api/mock-actions.ts`. `src/gallery.ts` only lists the features' lists; the routes render an entry by id. Kit demos and the entry type are in `src/ui/gallery/`; the panel feature exports the mock users, `mockSignOut` and `mockDone` that every gallery uses. The ids, titles and pictures are unchanged.

## The phone's attachments slot (planned in W37, built in W40)

Screens of family, teaching and learn import `KidFiles`, `ClassFiles`, `LessonFiles` and `attachmentRoutes` from attachments, and their galleries import `AttachmentsView` and its samples (8 files). It was not changed in W37 because those screens are being edited by other work items at the same time. The plan:

1. `src/ui/slots.tsx`: a typed slot registry. `SlotProps` names each slot and its props (`lessonFiles: { lessonId }`, `kidFiles: { kidId; canAdd }`, `classFiles: { classId }`). `registerSlot(name, Component)` and `<Slot name=... {...props} />`, which renders nothing when no component is registered.
2. `apps/mobile/src/slots.ts` (entry layer, like `src/gallery.ts`) registers the attachments components; `app/_layout.tsx` imports it once.
3. The host screens render `<Slot name="lessonFiles" lessonId={id} />` and show the Files tab only when `hasSlot('lessonFiles')` and the `attachments` switch is on. The "Add a file" route comes from the slot component itself, so `attachmentRoutes` leaves the hosts.
4. The host galleries show the files tab through the same slot with the attachments samples registered by the gallery.
5. Removing attachments then means deleting its folder, its route and its line in `src/slots.ts`.

As built (W40): a fill is `{ live, sample, action? }`. `live` is the connected list; `sample` takes `state: 'ready' | 'empty'` and is what a host gallery shows with `<Slot ... sample="ready" />`, so the gallery needs no context and the screenshots are unchanged. The teacher's class and kid pages keep their own "Add a file" footer button; its route comes from `slotAction(name, props)`, the fill's `action`. `kidFiles` carries `canAdd` (the teacher's kid page, not the parent's); `classFiles` always can, as only teachers see class pages. `src/gallery.ts` imports `src/slots.ts` too, so the gallery and its tests see the same fills. `src/__tests__/slots.test.ts` fails when a feature other than attachments imports it.

## Consequences

Features import `@/lib/...` for infrastructure and each other only for product reasons. Moving `useFeature` changed import lines in five phone screens; tests that mock `@/features/auth` for `useCurrentUserId` keep working because auth re-exports it. A web feature removed with its folder takes its gallery with it; only its lines in `src/gallery.ts` and `strings.gallery.screens` remain to delete.
