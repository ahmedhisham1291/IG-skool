import type { Metadata } from 'next';

import { LegalScreen, termsOfUse } from '@/features/legal';

export const metadata: Metadata = { title: termsOfUse.title };

export default function TermsPage() {
  return <LegalScreen document={termsOfUse} />;
}
