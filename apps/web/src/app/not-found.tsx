import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';

export default function NotFound() {
  const t = strings.pages.notFound;
  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-[640px] items-center px-6 py-12">
      <EmptyState
        className="w-full"
        title={t.title}
        body={t.body}
        action={
          <Button asChild>
            <Link href="/">{t.action}</Link>
          </Button>
        }
      />
    </main>
  );
}
