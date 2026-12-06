import type { Metadata } from 'next';

import { PlaceholderScreen } from '@/features/panel';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.panel.placeholders.content.title };

export default function ContentPage() {
  return <PlaceholderScreen page="content" />;
}
