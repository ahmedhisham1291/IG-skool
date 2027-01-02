// One child's page: the summary, time spent, progress by section, the attempts with their
// review, the signed-in device, and the account actions (edit, remove).
import type {
  AttemptHistoryRow,
  KidConsent as Consent,
  KidSummaryRow,
  KidTimeSpentRow,
  SectionProgressRow,
} from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ReminderRow } from '@/features/reminder';
import { KidExamRow } from '@/features/learn';
import { GiftRows, KidStreakRow } from '@/features/rewards';
import { useFeature } from '@/lib/featureSwitches';
import { StyleSheet, View } from 'react-native';
import { FileText } from '@/ui/icons';
import { showError } from '@/lib/errors';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Row,
  Screen,
  Segmented,
  Slot,
  TourTarget,
  hasSlot,
  space,
  toast,
  type ErrorWords,
} from '@/ui';
import { KidConsent } from '../components/KidConsent';
import { KidGate } from '../components/KidGate';
import { KidDevice, type KidDeviceState } from '../components/KidDevice';
import { KidManage } from '../components/KidManage';
import { KidCodeRow } from '../components/KidCodeRow';
import { KidSummaryCard } from '../components/KidSummaryCard';
import { KidTabBody, type KidTabState } from '../components/KidTabBody';
import { TimeSpent } from '../components/TimeSpent';
import { WeakTopics } from '../components/WeakTopics';
import { useBack } from '../hooks/useBack';
import {
  useKid,
  useKidAttempts,
  useKidConsent,
  useKidDevice,
  useKidSections,
  useKidTimeSpent,
} from '../hooks/useFamily';
import { useRemoveKid, useSignOutKidDevice } from '../hooks/useKidActions';
import { familyRoutes } from '../model/routes';
import { activityLabel, kidName } from '../model/summary';

const words = strings.family.kid;

export type KidTab = 'progress' | 'attempts' | 'files';

export interface KidViewProps {
  kid: KidSummaryRow;
  now: Date;
  tab: KidTab;
  onTab: (tab: KidTab) => void;
  body: KidTabState;
  /** Video watched and exam time; absent where it is not shown. */
  timeSpent?: ViewState<KidTimeSpentRow>;
  /** Files from teachers for this child; absent while attachments are switched off. */
  files?: ReactNode;
  /** The consent kept for this child; absent until it is read. */
  consent?: Consent | null;
  /** The child's finished exams with their reports (docs/adr/0186); left out, there is no line. */
  onReports?: () => void;
  onDeviceCode: () => void;
  /** The code on show and its countdown. */
  code?: ReactNode;
  onEdit: () => void;
  onRemove: () => void;
  /** Where the child needs help (docs/adr/0165). */
  weak?: ReactNode;
  /** The child's streak and the promised gift, and a school exam ahead (docs/adr/0170, 0171, 0174). */
  rewards?: ReactNode;
  /** When the child is reminded to study (docs/adr/0164). */
  reminder?: ReactNode;
  /** The signed-in device section (KidDevice). */
  device: ReactNode;
  removing: boolean;
  removeError: ErrorWords | null;
  onBack: () => void;
  /** Open the remove confirmation at once (gallery). */
  confirmOpen?: boolean;
}

export function KidView(props: KidViewProps) {
  const name = kidName(props.kid);
  return (
    <Screen
      testID="kid-page"
      title={name}
      subtitle={`@${props.kid.username}\n${activityLabel(props.kid.last_activity_at, props.now)}`}
      onBack={props.onBack}
    >
      <KidSummaryCard kid={props.kid} onDeviceCode={props.onDeviceCode} />
      {props.code}
      {props.onReports ? (
        <TourTarget id="kid.reports">
          <Row
            icon={FileText}
            title={strings.progress.reports.title}
            subtitle={strings.progress.reports.hintFor(name)}
            onPress={props.onReports}
            last
            testID="kid-reports-row"
          />
        </TourTarget>
      ) : null}
      {props.rewards ? <TourTarget id="kid.rewards">{props.rewards}</TourTarget> : null}
      {props.weak}
      {props.timeSpent ? <TimeSpent state={props.timeSpent} /> : null}
      <View style={styles.group}>
        <TourTarget id="kid.views">
          <Segmented
            accessibilityLabel={words.views}
            options={[
              { value: 'progress', label: words.progress },
              { value: 'attempts', label: words.attempts },
              ...(props.files ? [{ value: 'files' as const, label: words.files }] : []),
            ]}
            value={props.tab}
            onChange={props.onTab}
          />
        </TourTarget>
        {props.tab === 'files' ? props.files : <KidTabBody state={props.body} />}
      </View>
      {props.reminder ? <TourTarget id="kid.reminder">{props.reminder}</TourTarget> : null}
      {props.device}
      {props.consent ? <KidConsent consent={props.consent} /> : null}
      <KidManage
        name={name}
        onEdit={props.onEdit}
        onRemove={props.onRemove}
        removing={props.removing}
        error={props.removeError}
        confirmOpen={props.confirmOpen}
      />
    </Screen>
  );
}

function useTabBody(kidId: string, tab: Exclude<KidTab, 'files'>): KidTabState {
  const router = useRouter();
  const sections = useKidSections(kidId);
  const attempts = useKidAttempts(kidId, tab === 'attempts');
  if (tab === 'progress') {
    return {
      tab,
      state: toViewState<SectionProgressRow[]>(sections),
      onRetry: () => void sections.refetch(),
      onOpen: (sectionId) => router.push(familyRoutes.section(kidId, sectionId)),
    };
  }
  const rows: AttemptHistoryRow[] | undefined = attempts.data?.pages.flat();
  return {
    tab,
    state: toViewState({ ...attempts, data: rows }),
    onRetry: () => void attempts.refetch(),
    onOpen: (attemptId) => router.push(familyRoutes.review(kidId, attemptId)),
    hasMore: attempts.hasNextPage,
    loadingMore: attempts.isFetchingNextPage,
    onMore: () => void attempts.fetchNextPage(),
  };
}

function KidDeviceSection({ kidId, name }: { kidId: string; name: string }) {
  const device = useKidDevice(kidId);
  const signOut = useSignOutKidDevice(kidId);
  // A failed refresh keeps what is on screen (null is an answer: no device).
  const state: KidDeviceState =
    device.data !== undefined
      ? { status: 'ready', startedAt: device.data?.startedAt ?? null }
      : device.isError
        ? { status: 'error', onRetry: () => void device.refetch() }
        : { status: 'loading' };
  return (
    <KidDevice
      key={state.status === 'ready' ? String(state.startedAt) : state.status}
      name={name}
      state={state}
      onSignOut={() =>
        signOut.mutate(undefined, {
          onSuccess: () => toast.show(strings.family.kid.device.done, 'success'),
        })
      }
      signingOut={signOut.isPending}
      error={signOut.error ? showError(signOut.error) : null}
    />
  );
}

export function KidScreen({ kidId }: { kidId: string }) {
  const router = useRouter();
  useRefreshOnFocus();
  const back = useBack(familyRoutes.home);
  const query = useKid(kidId);
  const [tab, setTab] = useState<KidTab>('progress');
  const body = useTabBody(kidId, tab === 'files' ? 'progress' : tab);
  const filesOn = useFeature('attachments');
  const remove = useRemoveKid(kidId);
  const timeSpent = useKidTimeSpent(kidId);
  const consent = useKidConsent(kidId);
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <KidView
          kid={kid}
          now={new Date()}
          tab={tab}
          onTab={setTab}
          body={body}
          timeSpent={toViewState(timeSpent)}
          files={
            filesOn && hasSlot('kidFiles') ? (
              <Slot name="kidFiles" kidId={kidId} canAdd={false} />
            ) : undefined
          }
          consent={consent.data}
          onReports={() => router.push(familyRoutes.reports(kidId))}
          onDeviceCode={() => router.push(familyRoutes.deviceCode(kidId))}
          code={
            <KidCodeRow
              kidId={kidId}
              name={kidName(kid)}
              onOpen={() => router.push(familyRoutes.deviceCode(kidId))}
            />
          }
          onEdit={() => router.push(familyRoutes.edit(kidId))}
          rewards={
            <View>
              <KidExamRow kidId={kidId} />
              <KidStreakRow kidId={kidId} />
              <GiftRows kidId={kidId} name={kidName(kid)} />
            </View>
          }
          weak={
            <WeakTopics
              kidId={kidId}
              name={kidName(kid)}
              onOpen={(sectionId) => router.push(familyRoutes.section(kidId, sectionId))}
              onAll={() => router.push(familyRoutes.mistakes(kidId))}
            />
          }
          reminder={<ReminderRow kidId={kidId} name={kidName(kid)} />}
          device={<KidDeviceSection kidId={kidId} name={kidName(kid)} />}
          removing={remove.isPending}
          removeError={remove.error ? showError(remove.error) : null}
          onRemove={() =>
            remove.mutate(undefined, {
              onSuccess: () => {
                toast.show(strings.family.kid.removed(kidName(kid)), 'success');
                router.replace(familyRoutes.home);
              },
            })
          }
          onBack={back}
        />
      )}
    </KidGate>
  );
}

const styles = StyleSheet.create({ group: { gap: space(2) } });
