// Shared code for the phone app, the web panel and the Edge Functions.
// Keep this package pure TypeScript with no Node, DOM or React Native APIs, so it runs everywhere.

export type {
  CompositeTypes,
  Database,
  Enums,
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
} from './database.types.ts';
export { Constants } from './database.types.ts';
export * from './password/index.ts';
export * from './api/index.ts';
export * from './help/index.ts';

export const APP_DEFAULT_NAME = 'IG-Skool';

/** Roles a profile can have. Matches `profiles.role` in the database. */
export const ROLES = ['parent', 'kid', 'teacher', 'editor', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

export * from './errors.ts';
export * from './error-codes.ts';
export * from './auth-errors.ts';
export * from './figures/index.ts';
export * from './features.ts';
export * from './env.ts';
export * from './marking/index.ts';
export * from './lesson-pack/index.ts';
export * from './pools/index.ts';
export * from './training/index.ts';
export * from './labs/index.ts';
export * from './log.ts';
export * from './monitoring/index.ts';
export * from './images.ts';
export * from './notes-card.ts';
export * from './school-year.ts';
export * from './digits.ts';
export * from './keypad.ts';
export * from './percent.ts';
export * from './watermark.ts';
export * from './brand-mark.ts';
