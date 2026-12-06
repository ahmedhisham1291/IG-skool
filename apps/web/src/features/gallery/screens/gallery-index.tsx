import Link from 'next/link';

import { strings } from '@/strings';
import { PageHeader } from '@/ui/page-header';
import { KitBasics } from '../components/kit-basics';
import { KitInteractive } from '../components/kit-interactive';
import { Section } from '../components/section';
import { GALLERY_SCREENS } from '../model/screens';

/** Every component and a link to every screen state. */
function GalleryIndex() {
  const t = strings.gallery;
  return (
    <main id="main" className="mx-auto w-full max-w-[1200px] px-6 py-12 lg:px-10">
      <PageHeader title={t.title} description={t.description} />
      <Section id="screens" title={t.screensHeading}>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_SCREENS.map((id) => (
            <li key={id} className="border-b border-line">
              <Link
                href={`/gallery/${id}`}
                className="flex min-h-11 items-center text-sky-deep type-body underline-offset-4 hover:underline"
              >
                {t.screens[id]}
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
