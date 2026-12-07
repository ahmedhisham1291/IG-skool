// Lesson notes. Until the kit's MathView (W12) is merged, notes show as plain paragraphs;
// then this renders MathView, the one Markdown and LaTeX renderer of the phone app.
import { StyleSheet, View } from 'react-native';
import { Text, space } from '@/ui';

export function NotesBody({ content }: { content: string }) {
  const paragraphs = content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p !== '');
  return (
    <View style={styles.body} testID="lesson-notes">
      {paragraphs.map((p, i) => (
        <Text key={i} variant="bodyLarge">
          {p}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ body: { gap: space(4) } });
