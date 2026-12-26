// Messages that travel in the URL from one page to the next: why the sign-in page is showing
// (`?reason=`) and what just succeeded (`?notice=`, shown once as a toast).

export const SIGN_IN_REASONS = [
  'idle',
  'signed_out',
  'refused',
  'replaced',
  'link_invalid',
  'parents_closed',
  'password_saved',
] as const;
export type SignInReason = (typeof SIGN_IN_REASONS)[number];

export function readSignInReason(raw: unknown): SignInReason | null {
  return typeof raw === 'string' && (SIGN_IN_REASONS as readonly string[]).includes(raw)
    ? (raw as SignInReason)
    : null;
}

export const NOTICES = ['two_step_on', 'password_saved'] as const;
export type NoticeKey = (typeof NOTICES)[number];
export const NOTICE_PARAM = 'notice';

export function readNotice(raw: unknown): NoticeKey | null {
  return typeof raw === 'string' && (NOTICES as readonly string[]).includes(raw)
    ? (raw as NoticeKey)
    : null;
}

/** `path` with `?notice=` added, keeping any query it already has. */
export function withNotice(path: string, notice: NoticeKey): string {
  const joiner = path.includes('?') ? '&' : '?';
  return `${path}${joiner}${NOTICE_PARAM}=${notice}`;
}
