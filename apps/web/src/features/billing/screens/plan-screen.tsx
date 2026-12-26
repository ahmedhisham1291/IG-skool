import { strings } from '@/strings';
import { PageHeader } from '@/ui/page-header';

const t = strings.billing;

/** The parent's Plan page. Nothing is sold here yet, so it only says what is open. */
function PlanScreen({ free }: { free: boolean }) {
  const words = free ? t.free : t.closed;
  return (
    <>
      <PageHeader title={t.title} />
      <section className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-ink type-heading">{words.title}</h2>
        <p className="max-w-[60ch] text-text-muted type-body-lg">{words.body}</p>
      </section>
    </>
  );
}

export { PlanScreen };
