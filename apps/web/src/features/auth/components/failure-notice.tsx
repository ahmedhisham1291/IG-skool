import { strings } from '@/strings';
import { Notice } from '@/ui/notice';
import type { AuthFailure } from '../model/failures';

function FailureNotice({ failure }: { failure: AuthFailure | null | undefined }) {
  if (!failure) return null;
  return (
    <Notice tone="error" className="mb-6">
      {strings.auth.failures[failure]}
    </Notice>
  );
}

export { FailureNotice };
