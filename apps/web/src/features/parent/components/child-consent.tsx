import type { KidConsent } from '@ig-skool/shared';

import { strings } from '@/strings';
import { LocalTime } from '@/ui/local-time';

const t = strings.parent.consent;

/** The guardian consent kept for this child: who gave it, when, and its words on request. */
function ChildConsent({ consent }: { consent: KidConsent }) {
  return (
    <section
      aria-labelledby="child-consent-heading"
      className="mt-8 rounded-card border border-line bg-surface p-5 sm:p-6"
    >
      <h2 id="child-consent-heading" className="text-ink type-heading">
        {t.title}
      </h2>
      <p className="mt-1 text-text-muted type-body">
        {consent.recorded_by_admin ? t.recorded : t.accepted}{' '}
        <LocalTime iso={consent.accepted_at} mode="date" />. {t.remove}
      </p>
      <details className="mt-2">
        <summary className="flex min-h-11 cursor-pointer items-center text-sky-deep type-body">
          {t.show}
        </summary>
        <p className="max-w-[640px] whitespace-pre-line text-ink type-body">{consent.words}</p>
        <p className="mt-3 text-text-muted type-label">{t.version(consent.version)}</p>
      </details>
    </section>
  );
}

export { ChildConsent };
