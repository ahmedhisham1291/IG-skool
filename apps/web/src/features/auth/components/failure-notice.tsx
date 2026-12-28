import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ErrorNotice } from '@/ui/error-notice';
import { showFailure, type ShownFailure } from '../model/failures';

/** Why the last try failed, with its code for support (docs/ERROR_CODES.md). */
function FailureNotice({ failure }: { failure: ShownFailure }) {
  if (!failure) return null;
  const goOn = typeof failure === 'string' ? undefined : failure.goOn;
  if (!goOn) return <ErrorNotice error={showFailure(failure)} className="mb-6" />;
  const t = strings.auth.goOn;
  return (
    <div className="mb-6 flex flex-col gap-4">
      <ErrorNotice error={showFailure(failure)} />
      <p className="text-ink type-body">{t.body}</p>
      {/* A full page load: the route guard reads the session again and nothing typed is left. */}
      <Button asChild size="lg" block>
        <a href={goOn}>{t.link}</a>
      </Button>
    </div>
  );
}

export { FailureNotice };
