// One child's page: the summary, progress by section, the attempts with their review, and the
// account actions (edit, password, remove).
import type { AttemptHistoryRow, KidSummaryRow, SectionProgressRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KidFiles } from '@/features/attachments';
import { useFeature } from '@/features/auth';
import { StyleSheet, View } from 'react-native';
import { userMessage } from '@/lib/errors';
import { toViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { Screen, Segmented, space, toast } from '@/ui';
import { KidGate } from '../components/KidGate';
import { KidManage } from '../components/KidManage';
import { KidSummaryCard } from '../components/KidSummaryCard';
import { KidTabBody, type KidTabState } from '../components/KidTabBody';
import { useBack } from '../hooks/useBack';
import { useKid, useKidAttempts, useKidSections } from '../hooks/useFamily';
import { useRemoveKid } from '../hooks/useKidActions';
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
  /** Files from teachers for this child; absent while attachments are switched off. */
  files?: ReactNode;
  onDeviceCode: () => void;
  onEdit: () => void;
  onPassword: () => void;
  onRemove: () => void;
  removing: boolean;
  removeError: string | null;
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
      subtitle={`@${props.kid.username}  ·  ${activityLabel(props.kid.last_activity_at, props.now)}`}
      onBack={props.onBack}
    >
      <KidSummaryCard kid={props.kid} onDeviceCode={props.onDeviceCode} />
      <View style={styles.group}>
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
        {props.tab === 'files' ? props.files : <KidTabBody state={props.body} />}
      </View>
      <KidManage
        name={name}
        onEdit={props.onEdit}
        onPassword={props.onPassword}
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

export function KidScreen({ kidId }: { kidId: string }) {
  const router = useRouter();
  const back = useBack(familyRoutes.home);
  const query = useKid(kidId);
  const [tab, setTab] = useState<KidTab>('progress');
  const body = useTabBody(kidId, tab === 'files' ? 'progress' : tab);
  const filesOn = useFeature('attachments');
  const remove = useRemoveKid(kidId);
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <KidView
          kid={kid}
          now={new Date()}
          tab={tab}
          onTab={setTab}
          body={body}
          files={filesOn ? <KidFiles kidId={kidId} /> : undefined}
          onDeviceCode={() => router.push(familyRoutes.deviceCode(kidId))}
          onEdit={() => router.push(familyRoutes.edit(kidId))}
          onPassword={() => router.push(familyRoutes.password(kidId))}
          removing={remove.isPending}
          removeError={remove.error ? userMessage(remove.error) : null}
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
