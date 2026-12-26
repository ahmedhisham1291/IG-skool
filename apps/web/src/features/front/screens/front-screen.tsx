import Link from 'next/link';

import { LEGAL_LINKS } from '@/features/legal';
import { ROUTES } from '@/lib/access/routes';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { BrandMark } from '@/ui/brand-mark';
import { Button } from '@/ui/button';
import { ConstructionLines } from '@/ui/construction-lines';

const t = strings.front;

interface FrontScreenProps {
  /** The app's store pages; a store without a link shows no button. */
  stores: { apple: string | null; google: string | null };
}

function StoreLinks({ stores }: FrontScreenProps) {
  const links = [
    { href: stores.apple, label: t.appStore },
    { href: stores.google, label: t.playStore },
  ].filter((link) => link.href !== null);
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link) => (
        <Button key={link.label} asChild variant="secondary">
          <a href={link.href ?? undefined}>{link.label}</a>
        </Button>
      ))}
    </div>
  );
}

/** Facts as rows separated by hairlines, under one heading. */
function Facts({ title, items }: { title: string; items: readonly Fact[] }) {
  return (
    <section className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
      <h2 className="text-ink type-title">{title}</h2>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.title} className="flex flex-col gap-1 py-5">
            <h3 className="text-ink type-heading">{item.title}</h3>
            <p className="max-w-[60ch] text-text-muted type-body-lg">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Fact {
  title: string;
  body: string;
}

/** The public front page: what IG-Skool is, a parent's new account, and Sign in for everyone. */
function FrontScreen({ stores }: FrontScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="relative isolate overflow-hidden bg-ink text-on-ink">
        <ConstructionLines className="-z-10" />
        <div className="mx-auto w-full max-w-[1120px] px-6 py-6">
          <BrandMark name={strings.appName} />
        </div>
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-16 px-6 pt-12 pb-16 lg:pt-20 lg:pb-28">
          <div className="flex max-w-[560px] flex-col gap-5">
            <h1 className="type-display">{t.title}</h1>
            <p className="text-on-ink-muted type-body-lg">{t.body}</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="onInk" size="lg">
                <Link href={ROUTES.signUp}>{t.signUp}</Link>
              </Button>
              <Button asChild variant="ghostOnInk" size="lg" className="border border-on-ink-line">
                <Link href={ROUTES.signIn}>{t.signIn}</Link>
              </Button>
            </div>
          </div>
          <Arc value={0.72} size={240} onInk decorative className="hidden lg:inline-flex" />
        </div>
      </header>
      <main
        id="main"
        className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-16 px-6 py-16 lg:py-24"
      >
        <Facts title={t.parents.title} items={t.parents.items} />
        <Facts title={t.students.title} items={t.students.items} />
        <StoreLinks stores={stores} />
      </main>
      <footer className="border-t border-line">
        <nav
          aria-label={strings.legal.otherPages}
          className="mx-auto flex w-full max-w-[1120px] flex-wrap gap-x-6 px-6 py-4 type-body"
        >
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.slug}
              href={link.href}
              className="inline-flex min-h-11 items-center text-sky-deep underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}

export { FrontScreen };
