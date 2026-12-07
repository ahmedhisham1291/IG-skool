import type { Metadata } from 'next';

import { PacksScreen, getContentTree, importLessonPack } from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.tabs.packs };

export default async function PacksPage() {
  const sections = await getContentTree();
  return <PacksScreen sections={sections} importPack={importLessonPack} />;
}
