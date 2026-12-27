import { strings } from '@/strings';
import { Notice } from '@/ui/notice';
import type { AuthFailure, FailedAuth } from '../model/failures';

/** A failure by its name, or a failed answer with what goes with it. */
export type ShownFailure = AuthFailure | FailedAuth | null | undefined;

function failureWords(failure: AuthFailure | FailedAuth): string {
  if (typeof failure === 'string') return strings.auth.failures[failure];
  if (failure.failure === 'email_code_locked' && failure.minutes)
    return strings.auth.emailCode.locked(failure.minutes);
  return strings.auth.failures[failure.failure];
}

function FailureNotice({ failure }: { failure: ShownFailure }) {
  if (!failure) return null;
  return (
    <Notice tone="error" className="mb-6">
      {failureWords(failure)}
    </Notice>
  );
}

export { FailureNotice };
