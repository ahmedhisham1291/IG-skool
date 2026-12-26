import type { Metadata } from 'next';

import { LegalScreen, termsOfUse } from '@/features/legal';
import { publicMetadata } from '@/lib/public-metadata';

export const metadata: Metadata = publicMetadata({
  title: termsOfUse.title,
  description: termsOfUse.summary,
});

export default function TermsPage() {
  return <LegalScreen document={termsOfUse} />;
}
