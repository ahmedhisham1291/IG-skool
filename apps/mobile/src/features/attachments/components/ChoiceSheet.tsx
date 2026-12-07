// A bottom sheet with one choice among grouped rows: a lesson by section, a class or a kid.
import { Check } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Sheet, Text, colors, layout, space } from '@/ui';

export interface ChoiceOption {
  key: string;
  label: string;
  detail?: string;
}

export interface ChoiceGroup {
  title: string;
  options: ChoiceOption[];
}

export interface ChoiceSheetProps {
  visible: boolean;
  title: string;
  description?: string;
  groups: ChoiceGroup[];
  selected: string | null;
  onChoose: (key: string) => void;
  onClose: () => void;
}

export function ChoiceSheet(props: ChoiceSheetProps) {
  const { visible, title, description, groups, selected, onChoose, onClose } = props;
  return (
    <Sheet visible={visible} onClose={onClose} title={title} description={description}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.groups}>
        {groups.map((group) => (
          <View key={group.title} accessibilityRole="list">
            <Text variant="label" tone="textMuted" style={styles.heading}>
              {group.title}
            </Text>
            {group.options.map((option, i) => {
              const chosen = option.key === selected;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => onChoose(option.key)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: chosen }}
                  accessibilityLabel={[option.label, option.detail].filter(Boolean).join(', ')}
                  testID={`choice-${option.key}`}
                  style={({ pressed }) => [
                    styles.row,
                    i < group.options.length - 1 && styles.divider,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.text}>
                    <Text variant="bodyLarge">{option.label}</Text>
                    {option.detail ? (
                      <Text variant="body" tone="textMuted">
                        {option.detail}
                      </Text>
                    ) : null}
                  </View>
                  {chosen ? <Icon icon={Check} /> : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  scroll: { maxHeight: 440 },
  groups: { gap: space(6) },
  heading: { paddingBottom: space(1) },
  row: {
    minHeight: 52,
    paddingVertical: space(3),
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
  },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: space(0.5) },
});
