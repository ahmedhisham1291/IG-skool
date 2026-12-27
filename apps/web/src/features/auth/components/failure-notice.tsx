import { ErrorNotice } from '@/ui/error-notice';
import { showFailure, type ShownFailure } from '../model/failures';

/** Why the last try failed, with its code for support (docs/ERROR_CODES.md). */
function FailureNotice({ failure }: { failure: ShownFailure }) {
  return failure ? <ErrorNotice error={showFailure(failure)} className="mb-6" /> : null;
}

export { FailureNotice };
