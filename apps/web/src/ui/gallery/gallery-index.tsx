// Every kit component, and a link to every screen state the features register.
import Link from 'next/link';

import { strings } from '@/strings';
import { PageHeader } from '@/ui/page-header';
import type { GalleryEntry } from './entry';
import { KitBasics } from './kit-basics';
import { KitInteractive } from './kit-interactive';
import { Section } from './section';

/** Every component and a link to every screen state. */
function GalleryIndex({ entries }: { entries: readonly GalleryEntry[] }) {
  const t = strings.gallery;
  return (
    <main id="main" className="mx-auto w-full max-w-[1200px] px-6 py-12 lg:px-10">
      <PageHeader title={t.title} description={t.description} />
      <Section id="screens" title={t.screensHeading}>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(({ id, title }) => (
            <li key={id} className="border-b border-line">
              <Link
                href={`/gallery/${id}`}
                className="flex min-h-11 items-center text-sky-deep type-body underline-offset-4 hover:underline"
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <KitBasics />
      <KitInteractive />
    </main>
  );
}

export { GalleryIndex };
