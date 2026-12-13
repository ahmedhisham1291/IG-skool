// The Lab part of a lesson: what the lab is, how far the kid got in this session, and one button
// that opens it full screen.
import type { LabProgress } from '@ig-skool/shared';
import { FlaskConical } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Button, Icon, Row, Text, space } from '@/ui';
import { useLabProgress } from '../hooks/useLabProgress';
import { labPage, labTitle } from '../model/page';

export interface LabPanelViewProps {
  title: string;
  progress: LabProgress | null;
  onOpen: () => void;
}

const words = strings.labs;

export function LabPanelView({ title, progress, onOpen }: LabPanelViewProps) {
  const value = progress ? words.progress(progress.done, progress.total) : words.notStarted;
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
              progress={progress.done / progress.total}
              size={32}
              accessibilityLabel={words.progressLabel}
              accessibilityValueText={value}
            />
          ) : undefined
        }
        last
      />
      <Text variant="caption" tone="textMuted">
        {words.sessionNote}
      </Text>
      <Button label={progress ? words.openAgain : words.open} onPress={onOpen} testID="open-lab" />
    </View>
  );
}

/** The panel for one bundled lab, with this session's progress. */
export function LabPanel({ slug, onOpen }: { slug: string; onOpen: () => void }) {
  const progress = useLabProgress(slug);
  const html = labPage(slug);
  return (
    <LabPanelView
      title={(html && labTitle(html)) ?? words.title}
      progress={progress}
      onOpen={onOpen}
    />
  );
}

const styles = StyleSheet.create({
  panel: { gap: space(4) },
  kind: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
});
