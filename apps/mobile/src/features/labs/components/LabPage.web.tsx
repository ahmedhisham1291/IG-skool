// The web export (gallery and screenshots) shows the same page in a sandboxed frame: scripts run,
// with an opaque origin and the same policy as on the phone. Progress messages only exist in the
// app's WebView, so the gallery passes progress as a prop.
import { createElement, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/ui';
import { withLabPolicy } from '../model/page';
import type { LabPageProps } from './LabPage';

export type { LabPageProps };

export function LabPage({ html, title, tasks, onLoaded }: LabPageProps) {
  const srcDoc = useMemo(() => withLabPolicy(html, tasks), [html, tasks]);
  return (
    <View style={styles.web}>
      {createElement('iframe', {
        srcDoc,
        sandbox: 'allow-scripts',
        referrerPolicy: 'no-referrer',
        title,
        onLoad: onLoaded,
        style: { border: 0, width: '100%', height: '100%', background: colors.paper },
      })}
    </View>
  );
}

const styles = StyleSheet.create({ web: { flex: 1, backgroundColor: colors.paper } });
