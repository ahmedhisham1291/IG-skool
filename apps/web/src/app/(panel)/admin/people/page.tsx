import type { Metadata } from 'next';

import { PlaceholderScreen } from '@/features/panel';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.panel.placeholders.people.title };

export default function PeoplePage() {
  return <PlaceholderScreen page="people" />;
}
