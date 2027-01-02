// The Lab part of a lesson: what the lab is, how far the kid got, and one button
// that opens it full screen.
import { FlaskConical } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Button, Icon, Row, Text, space } from '@/ui';
import { useLabState } from '../hooks/useLabs';
import { labName } from '../model/page';
import type { LabState } from '../model/state';

export interface LabPanelViewProps {
  title: string;
  progress: LabState | null;
  onOpen: () => void;
}

const words = strings.labs;

export function LabPanelView({ title, progress, onOpen }: LabPanelViewProps) {
  const value = !progress
    ? words.notStarted
    : progress.finished
      ? words.finished
      : words.progress(progress.done, progress.total);
  return (
    <View style={styles.panel} testID="lab-panel">
      <View style={styles.kind}>
        <Icon icon={FlaskConical} tone="textMuted" />
        <Text variant="label" tone="textMuted">
          {words.panelTitle}
        </Text>
      </View>
      <Text variant="heading">{title}</Text>
      <Text variant="body" tone="textMuted">
        {words.panelBody}
      </Text>
      <Row
        title={words.progressLabel}
        value={value}
        trailing={
          progress ? (
            <Arc
              progress={progress.finished ? 1 : progress.done / progress.total}
              size={32}
              accessibilityLabel={words.progressLabel}
              accessibilityValueText={value}
            />
          ) : undefined
        }
        last
      />
      <Text variant="caption" tone="textMuted">
        {words.keptNote}
      </Text>
      <Button
        label={!progress ? words.open : progress.finished ? words.playAgain : words.openAgain}
        onPress={onOpen}
        testID="open-lab"
      />
    </View>
  );
}

/** The panel for one bundled lab. */
export function LabPanel({ slug, onOpen }: { slug: string; onOpen: () => void }) {
  const progress = useLabState(slug);
  return <LabPanelView title={labName(slug) ?? words.title} progress={progress} onOpen={onOpen} />;
}

const styles = StyleSheet.create({
  panel: { gap: space(4) },
  kind: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
});
