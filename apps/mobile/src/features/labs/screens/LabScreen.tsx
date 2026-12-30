// A lesson's lab, full screen: a close control, the lab's title and "x of N done", then the
// bundled page. Loading, failed and missing states; progress stays in this session only.
// The X is the way out: the route has no back swipe, and Android back asks first (docs/adr/0082).
import type { LabProgress } from '@ig-skool/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PackageX } from '@/ui/icons';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import {
  Arc,
  Button,
  EmptyState,
  ErrorState,
  HeaderButton,
  Sheet,
  Skeleton,
  SkeletonGroup,
  Text,
  colors,
  layout,
  space,
} from '@/ui';
import { LabPage } from '../components/LabPage';
import { useLabBack } from '../hooks/useLabBack';
import { useLabProgress, useLabProgressStore } from '../hooks/useLabProgress';
import { labPage, labTitle } from '../model/page';

export type LabStatus = 'loading' | 'ready' | 'failed';

export interface LabViewProps {
  /** The bundled page; null when the app does not carry this lab. */
  html: string | null;
  status: LabStatus;
  progress: LabProgress | null;
  onClose: () => void;
  onRetry: () => void;
  onProgress: (progress: LabProgress) => void;
  onLoaded: () => void;
  onFailed: () => void;
  /** Changes to start the page afresh after a failure. */
  attempt?: number;
  /** Android back was pressed: ask before leaving. */
  leaving?: boolean;
  onStay?: () => void;
}

const words = strings.labs;
const noop = () => undefined;

function LabHeader({
  title,
  progress,
  onClose,
  available,
}: Pick<LabViewProps, 'progress' | 'onClose'> & { title: string; available: boolean }) {
  const value = progress ? words.progress(progress.done, progress.total) : words.notStarted;
  return (
    <View style={styles.bar}>
      <HeaderButton kind="close" onPress={onClose} accessibilityLabel={words.close} />
      <View style={styles.titles}>
        <Text variant="heading" numberOfLines={1}>
          {title}
        </Text>
        {available ? (
          <Text
            variant="caption"
            tone="textMuted"
            accessibilityLiveRegion="polite"
            testID="lab-progress"
          >
            {value}
          </Text>
        ) : null}
      </View>
      {progress ? (
        <Arc
          progress={progress.done / progress.total}
          size={32}
          accessibilityLabel={words.progressLabel}
          accessibilityValueText={value}
        />
      ) : null}
    </View>
  );
}

export function LabView(props: LabViewProps) {
  const { html, status, progress, onClose, onRetry } = props;
  const insets = useSafeAreaInsets();
  const title = (html && labTitle(html)) ?? words.title;
  const stay = props.onStay ?? noop;
  return (
    <View style={[styles.root, { paddingTop: insets.top }]} testID="lab-screen">
      <LabHeader
        title={title}
        progress={html ? progress : null}
        onClose={onClose}
        available={html !== null}
      />
      <View style={[styles.body, { paddingBottom: insets.bottom }]}>
        {html === null ? (
          <View style={styles.state}>
            <EmptyState
              icon={PackageX}
              title={words.missing.title}
              body={words.missing.body}
              actionLabel={words.close}
              onAction={onClose}
            />
          </View>
        ) : status === 'failed' ? (
          <View style={styles.state}>
            <ErrorState message={words.failed} onRetry={onRetry} />
          </View>
        ) : (
          <LabPage
            key={props.attempt ?? 0}
            html={html}
            title={title}
            onProgress={props.onProgress}
            onLoaded={props.onLoaded}
            onFailed={props.onFailed}
          />
        )}
        {html !== null && status === 'loading' ? (
          <View
            style={styles.loading}
            accessible
            accessibilityLabel={words.loading}
            testID="lab-loading"
          >
            <SkeletonGroup>
              <Skeleton width="60%" height={24} />
              <Skeleton height={160} />
              <Skeleton height={52} />
            </SkeletonGroup>
          </View>
        ) : null}
      </View>
      <Sheet
        visible={props.leaving === true}
        onClose={stay}
        title={words.leave.title}
        description={words.leave.body}
      >
        <View style={styles.actions}>
          <Button label={words.leave.stay} onPress={stay} />
          <Button label={words.leave.confirm} variant="secondary" onPress={onClose} />
        </View>
      </Sheet>
    </View>
  );
}

export function LabScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const html = useMemo(() => labPage(slug), [slug]);
  const progress = useLabProgress(slug);
  const report = useLabProgressStore((state) => state.report);
  const [status, setStatus] = useState<LabStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const ask = useCallback(() => setLeaving(true), []);
  useLabBack(ask);

  return (
    <LabView
      html={html}
      status={status}
      progress={progress}
      attempt={attempt}
      leaving={leaving}
      onStay={() => setLeaving(false)}
      onClose={() => {
        setLeaving(false);
        if (router.canGoBack()) router.back();
        else router.replace('/kid');
      }}
      onRetry={() => {
        setStatus('loading');
        setAttempt((n) => n + 1);
      }}
      onProgress={(next) => report(slug, next)}
      onLoaded={() => setStatus((s) => (s === 'loading' ? 'ready' : s))}
      onFailed={() => setStatus('failed')}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    minHeight: 64,
    paddingHorizontal: layout.screenPadding,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.line,
  },
  titles: { flex: 1 },
  actions: { gap: space(3) },
  body: { flex: 1 },
  state: { flex: 1, justifyContent: 'center', paddingHorizontal: layout.screenPadding },
  loading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.paper,
    padding: layout.screenPadding,
  },
});
