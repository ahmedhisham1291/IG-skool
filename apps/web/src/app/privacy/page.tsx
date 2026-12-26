import type { Metadata } from 'next';

import { LegalScreen, privacyPolicy } from '@/features/legal';
import { publicMetadata } from '@/lib/public-metadata';

export const metadata: Metadata = publicMetadata({
  title: privacyPolicy.title,
  description: privacyPolicy.summary,
});

export default function PrivacyPage() {
  return <LegalScreen document={privacyPolicy} />;
}
