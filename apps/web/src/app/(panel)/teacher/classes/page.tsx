import type { Metadata } from 'next';

import { PlaceholderScreen } from '@/features/panel';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.panel.placeholders.classes.title };

export default function ClassesPage() {
  return <PlaceholderScreen page="classes" />;
}
