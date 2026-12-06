// All user-facing text of the web panel lives here (see CLAUDE.md).
import type { ErrorCode } from '@ig-skool/shared';

export const strings = {
  appName: 'IG Skool',
  meta: {
    title: 'IG Skool',
    description: 'IGCSE Mathematics lessons, quizzes and exams.',
  },
  home: {
    heading: 'IG Skool web panel',
    body: 'The panel for parents, teachers and editors is on its way.',
    signIn: 'Sign in',
  },
  errors: {
    bad_request: 'Something in the form is not right. Check it and try again.',
    unauthenticated: 'Please sign in again.',
    forbidden: 'You do not have access to this.',
    weak_session: 'Finish signing in to continue.',
    not_found: 'We could not find this. It may have been removed.',
    conflict: 'This changed while you were working. Refresh and try again.',
    username_taken: 'This username is taken. Try another one.',
    password_weak:
      'Choose a stronger password: at least 10 characters, without your name or username.',
    consent_required: 'Accept the guardian consent before adding a kid.',
    code_invalid: 'That code is not right. Check it and try again.',
    code_expired: 'That code has expired or was already used. Ask for a new one.',
    code_locked: 'Too many wrong tries. Ask for a new code.',
    rate_limited: 'Too many tries. Wait a few minutes and try again.',
    feature_off: 'This is not available yet.',
    not_configured: 'This is not set up yet.',
    network: 'No connection. Check your internet and try again.',
    internal: 'Something went wrong on our side. Try again in a moment.',
  } satisfies Record<ErrorCode, string>,
} as const;
