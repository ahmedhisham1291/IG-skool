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
    rate_limited: 'Too many tries. Wait a few minutes and try again.',
    feature_off: 'This is not available yet.',
    not_configured: 'This is not set up yet.',
    network: 'No connection. Check your internet and try again.',
    internal: 'Something went wrong on our side. Try again in a moment.',
  } satisfies Record<ErrorCode, string>,
} as const;
