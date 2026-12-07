// The screen states the gallery shows. The screenshots script (e2e/screens.ts) picks from these.

export const GALLERY_SCREENS = [
  'sign-in',
  'sign-in-failed',
  'sign-in-idle',
  'verify-totp',
  'verify-whatsapp',
  'verify-wrong',
  'setup-choose',
  'setup-totp',
  'setup-phone',
  'setup-phone-code',
  'set-password',
  'panel-admin',
  'panel-teacher',
  'panel-table',
  'panel-loading',
  'panel-error',
  'idle-warning',
  'content-subjects',
  'content-empty',
  'content-loading',
  'content-subject',
  'content-lesson',
  'content-preview',
  'questions-bank',
  'questions-bank-empty',
  'questions-bank-loading',
  'question-editor',
  'question-editor-errors',
  'question-editor-numeric',
  'assessments',
  'assessment-builder',
  'packs',
  'packs-problems',
  'classes-admin',
  'class-admin',
  'classes-teacher',
  'classes-teacher-empty',
  'class-progress',
  'class-progress-empty',
  'class-loading',
  'class-not-found',
  'kid-detail',
  'attempt-review',
] as const;

export type GalleryScreenId = (typeof GALLERY_SCREENS)[number];

export function isGalleryScreen(value: string): value is GalleryScreenId {
  return (GALLERY_SCREENS as readonly string[]).includes(value);
}
