import type { Metadata } from 'next';

import { SupportScreen } from '@/features/legal';
import { publicMetadata } from '@/lib/public-metadata';
import { strings } from '@/strings';

export const metadata: Metadata = publicMetadata({
  title: strings.support.title,
  description: strings.support.body,
});

export default function SupportPage() {
  return <SupportScreen />;
}
