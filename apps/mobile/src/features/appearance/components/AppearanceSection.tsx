// "Appearance" in the settings of every role: the phone's look, light or dark (docs/adr/0166, 0169).
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { APPEARANCES, readAppearance, type Appearance } from '@/lib/appearance';
import { strings } from '@/strings';
import { Notice, Segmented, Text, space } from '@/ui';
import { useChangeAppearance } from '../hooks/useAppearance';

const words = strings.appearance;

export interface AppearanceViewProps {
  value: Appearance;
  onChange: (next: Appearance) => void;
  failed: boolean;
}

export function AppearanceView({ value, onChange, failed }: AppearanceViewProps) {
  return (
    <View style={styles.section}>
      <Text variant="label" tone="textMuted">
        {words.title}
      </Text>
      <Segmented
        options={APPEARANCES.map((a) => ({ value: a, label: words[a] }))}
        value={value}
        onChange={onChange}
        accessibilityLabel={words.title}
      />
      <Text variant="caption" tone="textMuted">
        {words.hint}
      </Text>
      {failed ? <Notice tone="danger" message={words.failed} /> : null}
    </View>
  );
}

export function AppearanceSection() {
  const change = useChangeAppearance();
  const [kept] = useState(readAppearance);
  return (
    <AppearanceView
      value={change.isError ? kept : (change.variables ?? kept)}
      onChange={(next) => change.mutate(next)}
      failed={change.isError}
    />
  );
}

const styles = StyleSheet.create({ section: { gap: space(2) } });
