// Content without maths is drawn with native text: Inter, the device font size, no WebView.
import { StyleSheet, View } from 'react-native';
import { fonts, space, type ColorToken } from '../theme';
import { Text } from '../components/Text';
import type { Block, Inline } from './markdown';

export type MathVariant = 'body' | 'bodyLarge';

function Runs({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        if (n.t === 'text') return n.v;
        if (n.t === 'math') return n.v;
        if (n.t === 'code')
          return (
            <Text key={i} style={styles.code}>
              {n.v}
            </Text>
          );
        return (
          <Text key={i} style={n.t === 'strong' ? styles.strong : styles.em}>
            <Runs nodes={n.c} />
          </Text>
        );
      })}
    </>
  );
}

export function NativeMarkdown({
  blocks,
  variant,
  tone,
}: {
  blocks: Block[];
  variant: MathVariant;
  tone: ColorToken;
}) {
  return (
    <View style={styles.wrap}>
      {blocks.map((b, i) => {
        if (b.t === 'list') {
          return (
            <View key={i} style={styles.list}>
              {b.items.map((item, j) => (
                <View key={j} style={styles.item}>
                  <Text variant={variant} tone={tone} style={styles.marker}>
                    {b.ordered ? `${j + 1}.` : '•'}
                  </Text>
                  <Text variant={variant} tone={tone} style={styles.flex}>
                    <Runs nodes={item} />
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        if (b.t === 'h') {
          return (
            <Text key={i} variant="heading" tone={tone}>
              <Runs nodes={b.c} />
            </Text>
          );
        }
        if (b.t === 'math') return null;
        return (
          <Text key={i} variant={variant} tone={tone}>
            <Runs nodes={b.c} />
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(3) },
  list: { gap: space(1) },
  item: { flexDirection: 'row', gap: space(2) },
  marker: { minWidth: space(4) },
  flex: { flex: 1 },
  strong: { fontFamily: fonts.interSemiBold },
  em: { fontStyle: 'italic' },
  code: { fontFamily: 'monospace' },
});
