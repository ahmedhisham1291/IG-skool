import type { Metadata } from 'next';

import { FamilyScreen, listChildren } from '@/features/parent';
import { env } from '@/lib/env';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.parent.title };

export default async function FamilyPage() {
  return <FamilyScreen kids={await listChildren()} stores={env.stores} />;
}
