// The guardian consent kept for this child: who gave it and when, and its words on request.
// A child IG-Skool added at the parent's request says so (docs/adr/0128).
import type { KidConsent as Consent } from '@ig-skool/shared';
import { ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { formatDay } from '@/lib/format';
import { strings } from '@/strings';
import { Card, Icon, Row, Text, space } from '@/ui';
import { consentParagraphs } from '../model/consent';
import { SectionHead } from './SectionHead';

const words = strings.family.kid.consent;

export interface KidConsentProps {
  consent: Consent;
  /** Show the words at once (gallery). */
  open?: boolean;
}

export function KidConsent({ consent, open = false }: KidConsentProps) {
  const [shown, setShown] = useState(open);
  const day = formatDay(consent.accepted_at);
  return (
    <View>
      <SectionHead title={words.title} />
      <Row
        title={consent.recorded_by_admin ? words.recorded(day) : words.accepted(day)}
        subtitle={shown ? words.hide : words.show}
        icon={ShieldCheck}
        trailing={<Icon icon={shown ? ChevronUp : ChevronDown} tone="textMuted" size={20} />}
        last
        onPress={() => setShown(!shown)}
      />
      {shown ? (
        <Card>
          <View style={styles.words}>
            {consentParagraphs(consent.words).map((paragraph, i) => (
              <Text key={i} variant="body">
                {paragraph}
              </Text>
            ))}
            <Text variant="caption" tone="textMuted">
              {strings.family.consent.version(consent.version)}
            </Text>
          </View>
        </Card>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ words: { gap: space(3) } });
