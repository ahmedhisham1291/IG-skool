// A revision card drawn by its parts (docs/adr/0112): the formula box and the "Watch out" warning
// card, by the one rule of packages/shared (`cardParts`). Each part's text stays untrusted Markdown
// and goes through the same renderer as any notes; only the frame around it is drawn here.
import { CARD_HEADINGS, plainMarkdown, type CardPart } from '@ig-skool/shared';
import { AlertTriangle, Sigma } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, radius, space } from '@/ui';

const words = strings.learn.notesCard;

function Framed({
  part,
  body,
}: {
  part: CardPart & { look: 'formula' | 'warning' };
  body: ReactNode;
}) {
  const warning = part.look === 'warning';
  const heading = part.heading ?? CARD_HEADINGS.remember;
  return (
    <View
      style={warning ? styles.warning : styles.formula}
      accessibilityLabel={warning ? words.watchOut : words.formula(heading)}
      testID={warning ? 'notes-watch-out' : 'notes-formula'}
    >
      <View style={styles.head}>
        <Icon icon={warning ? AlertTriangle : Sigma} tone={warning ? 'danger' : 'text'} size={20} />
        <Text variant="label" tone={warning ? 'danger' : 'text'} accessibilityRole="header">
          {heading}
        </Text>
      </View>
      {body}
    </View>
  );
}

/** The card's parts in order; `render` draws one part's Markdown (pictures included). */
export function NotesCard({
  parts,
  render,
}: {
  parts: readonly CardPart[];
  render: (md: string, key: number) => ReactNode;
}) {
  return (
    <View style={styles.card} testID="lesson-notes">
      {parts.map((part, i) =>
        part.look === 'plain' ? (
          <View key={i}>{render(plainMarkdown(part), i)}</View>
        ) : (
          <Framed key={i} part={{ ...part, look: part.look }} body={render(part.md, i)} />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space(6) },
  head: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  formula: {
    gap: space(2),
    padding: space(4),
    backgroundColor: colors.formulaSurface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.formulaLine,
    borderRadius: radius.control,
  },
  warning: {
    gap: space(2),
    padding: space(4),
    backgroundColor: colors.warningSurface,
    borderLeftWidth: 3,
    borderLeftColor: colors.warningLine,
    borderRadius: radius.control,
  },
});
