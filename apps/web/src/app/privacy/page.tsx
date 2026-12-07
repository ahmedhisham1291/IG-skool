import type { Metadata } from 'next';

import { LegalScreen, privacyPolicy } from '@/features/legal';

export const metadata: Metadata = { title: privacyPolicy.title };

export default function PrivacyPage() {
  return <LegalScreen document={privacyPolicy} />;
}
