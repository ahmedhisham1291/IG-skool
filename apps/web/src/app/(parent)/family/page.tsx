import type { Metadata } from 'next';

import { FamilyScreen, addMyChild, getMyConsentText, listChildren } from '@/features/parent';
import { env } from '@/lib/env';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.parent.title };

export default async function FamilyPage() {
  const [kids, consent] = await Promise.all([listChildren(), getMyConsentText()]);
  return (
    <FamilyScreen kids={kids} addChild={{ action: addMyChild, consent }} stores={env.stores} />
  );
}
