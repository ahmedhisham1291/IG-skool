import type { Metadata } from 'next';

import { PlaceholderScreen } from '@/features/panel';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.panel.placeholders.questions.title };

export default function QuestionsPage() {
  return <PlaceholderScreen page="questions" />;
}
