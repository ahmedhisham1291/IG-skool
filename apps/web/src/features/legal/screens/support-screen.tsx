import { strings } from '@/strings';
import { PublicPage } from '../components/public-page';

const t = strings.support;

/** Support: where to write, and the questions parents ask most. Public, like the legal pages. */
function SupportScreen() {
  return (
    <PublicPage current="support">
      <div className="flex flex-col gap-2">
        <h1 className="text-ink type-title">{t.title}</h1>
        <p className="text-text-muted type-body-lg">{t.body}</p>
        <a
          href={`mailto:${t.email}`}
          className="inline-flex min-h-11 items-center self-start text-sky-deep underline-offset-4 type-body-lg hover:underline"
        >
          {t.email}
        </a>
      </div>
      {t.questions.map((q) => (
        <section key={q.title} className="flex max-w-[65ch] flex-col gap-2">
          <h2 className="text-ink type-heading">{q.title}</h2>
          <p className="text-ink type-body-lg">{q.body}</p>
        </section>
      ))}
    </PublicPage>
  );
}

export { SupportScreen };
