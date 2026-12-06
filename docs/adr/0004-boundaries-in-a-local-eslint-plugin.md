# 0004 Layer and feature boundaries checked by a local ESLint plugin

- Status: accepted
- Date: 2026-12-06
- Work item: W26

## Context

`CLAUDE.md` asks that a feature can be added or removed without touching others, that layers point one way, and that ESLint fails CI on a violation. Many agents write code in parallel, so the rules must be checked by a machine and the error must say what to do instead.

## Decision

A small local plugin in `tooling/eslint-plugin` with two rules, `@ig-skool/app-boundaries` and `@ig-skool/shared-purity`. They classify files by path (routes, features and their inner folders, ui, lib, strings), resolve `@/` and relative imports by string, and check the global `fetch`. Each package's `eslint.config.mjs` turns them on. Rule tests and fixtures linted with each package's real config prove that violations fail.

## Options considered

- `eslint-plugin-boundaries` or `eslint-plugin-import` zones: a new dependency with its own resolver setup for Expo, Next.js and TypeScript paths, and it cannot express "no Supabase or fetch outside lib and api" or "only a feature's index.ts" without extra rules anyway.
- `no-restricted-imports` per folder: cannot know which feature a file belongs to, so it cannot allow a feature's own inner files while refusing another's.
- dependency-cruiser in CI: another tool and config, and the errors would not show in the editor.

## Consequences

- No new dependency; about 250 lines that we own and test.
- The rules work on paths, not on the TypeScript resolver: imports must use `@/` or relative paths, which is already the convention.
- A new layer or folder name needs a change in `tooling/eslint-plugin/src/classify.mjs` and its tests.
