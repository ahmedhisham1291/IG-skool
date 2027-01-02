// A lesson's lab, full screen: a close control, the lab's title and "x of N done", then the
// bundled page, which goes on where the kid stopped. Loading, failed and missing states.
// The X is the way out: the route has no back swipe, and Android back asks first (docs/adr/0082).
import type { LabProgress } from '@ig-skool/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PackageX } from '@/ui/icons';
import { useCallback, useMemo, useRef, useState } from 'react';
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
import { useKidLabs, useSaveLab } from '../hooks/useLabs';
import { labPage, labTitle } from '../model/page';

export type LabStatus = 'loading' | 'ready' | 'failed';

export interface LabViewProps {
  /** The bundled page; null when the app does not carry this lab. */
  html: string | null;
  /** The questions finished before, as '0110'. */
  tasks?: string | null;
  status: LabStatus;
  progress: LabProgress | null;
  onClose: () => void;
  onRetry: () => void;
  onProgress: (progress: LabProgress) => void;
  onLoaded: () => void;
  onFailed: () => void;
  /** What was finished before is still being read: the page waits for it. */
  waiting?: boolean;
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
        ) : props.waiting ? null : (
          <LabPage
            key={props.attempt ?? 0}
            html={html}
            title={title}
            tasks={props.tasks}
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

/** The lab once it is known what was finished before. */
function OpenLab({
  slug,
  html,
  saved,
}: {
  slug: string;
  html: string | null;
  saved: string | null;
}) {
  const router = useRouter();
  const progress = useLabProgress(slug);
  const report = useLabProgressStore((state) => state.report);
  const save = useSaveLab(slug);
  const [status, setStatus] = useState<LabStatus>('loading');
  // Each start of the page with what it starts from: that stays, whatever is done after.
  const [start, setStart] = useState(() => ({ n: 0, tasks: progress?.tasks ?? saved }));
  const [leaving, setLeaving] = useState(false);
  const ask = useCallback(() => setLeaving(true), []);
  useLabBack(ask);
  // The first report of a page says what it began with: nothing to keep, and after a failed read of
  // what was kept it would write over it.
  const first = useRef(true);
  const onProgress = (next: LabProgress) => {
    report(slug, next);
    if (!first.current) save.mutate(next);
    first.current = false;
  };

  return (
    <LabView
      html={html}
      tasks={start.tasks}
      status={status}
      progress={progress}
      attempt={start.n}
      leaving={leaving}
      onStay={() => setLeaving(false)}
      onClose={() => {
        setLeaving(false);
        leaveLab(router);
      }}
      onRetry={() => {
        first.current = true;
        setStatus('loading');
        setStart(({ n }) => ({ n: n + 1, tasks: progress?.tasks ?? saved }));
      }}
      onProgress={onProgress}
      onLoaded={() => setStatus((s) => (s === 'loading' ? 'ready' : s))}
      onFailed={() => setStatus('failed')}
    />
  );
}

function leaveLab(router: ReturnType<typeof useRouter>) {
  if (router.canGoBack()) router.back();
  else router.replace('/kid');
}

export function LabScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const html = useMemo(() => labPage(slug), [slug]);
  const labs = useKidLabs();
  // Offline, or after an error, the lab opens all the same and begins at the first question.
  if (labs.isLoading)
    return (
      <LabView
        html={html}
        waiting
        status="loading"
        progress={null}
        onClose={() => leaveLab(router)}
        onRetry={noop}
        onProgress={noop}
        onLoaded={noop}
        onFailed={noop}
      />
    );
  const saved = labs.data?.find((row) => row.lab_slug === slug)?.tasks ?? null;
  return <OpenLab key={slug} slug={slug} html={html} saved={saved} />;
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
