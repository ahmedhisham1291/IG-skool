// The guardian consent, read and accepted once before each child is added.
import { Check, ShieldCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Card, Icon, Screen, Text, colors, layout, space } from '@/ui';

const words = strings.family.consent;

export interface ConsentStepProps {
  accepted: boolean;
  onToggle: () => void;
  onContinue: () => void;
  onBack: () => void;
}

export function ConsentStep({ accepted, onToggle, onContinue, onBack }: ConsentStepProps) {
  return (
    <Screen
      testID="add-kid-consent"
      title={words.title}
      subtitle={words.subtitle}
      onBack={onBack}
      footer={<Button label={words.continue} onPress={onContinue} disabled={!accepted} />}
    >
      <Card>
        {words.points.map((point, i) => (
          <View key={point} style={[styles.point, i > 0 && styles.divider]}>
            <Icon icon={ShieldCheck} tone="brassText" size={20} />
            <Text variant="body" style={styles.flex}>
              {point}
            </Text>
          </View>
        ))}
      </Card>
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        accessibilityLabel={words.accept}
        style={({ pressed }) => [styles.accept, pressed && styles.pressed]}
      >
        <View style={[styles.box, accepted && styles.boxOn]}>
          {accepted ? <Icon icon={Check} tone="onInk" size={16} /> : null}
        </View>
        <Text variant="body" style={styles.flex}>
          {words.accept}
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  point: { flexDirection: 'row', gap: space(3), paddingVertical: space(3) },
  divider: { borderTopWidth: layout.hairline, borderTopColor: colors.line },
  flex: { flex: 1 },
  accept: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(3),
    minHeight: layout.tapTarget,
    paddingVertical: space(1),
  },
  pressed: { opacity: 0.6 },
  box: {
    width: 24,
    height: 24,
    marginTop: -1,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.ink },
});
