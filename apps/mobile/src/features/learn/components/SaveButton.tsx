// The bookmark beside a lesson's title (docs/adr/0162).
import { Alert, Pressable, StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { Icon, haptics, layout, radius } from '@/ui';
import { Bookmark, BookmarkCheck } from '@/ui/icons';
import { useSaveLesson, useSavedIds } from '../hooks/useSaved';

const words = strings.learn.saved;

export function SaveButtonView({ saved, onPress }: { saved: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={saved ? words.remove : words.save}
      accessibilityState={{ selected: saved }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      testID="save-lesson"
    >
      <Icon icon={saved ? BookmarkCheck : Bookmark} tone={saved ? 'text' : 'textMuted'} />
    </Pressable>
  );
}

export function SaveButton({ lessonId }: { lessonId: string }) {
  const { data } = useSavedIds();
  const save = useSaveLesson(lessonId);
  // Until the list is known the bookmark could say the wrong thing, so it waits.
  if (!data) return null;
  const saved = data.includes(lessonId);
  const toggle = () => {
    if (save.isPending) return;
    haptics.selection();
    save.mutate(!saved, { onError: () => Alert.alert(words.failed) });
  };
  return <SaveButtonView saved={saved} onPress={toggle} />;
}

const styles = StyleSheet.create({
  button: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  pressed: { opacity: 0.6 },
});
