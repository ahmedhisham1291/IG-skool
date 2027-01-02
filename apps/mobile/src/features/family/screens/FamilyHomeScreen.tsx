// The parent's home: a short summary of the family, then one card per child.
import { MAX_KIDS_PER_FAMILY, type KidSummaryRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { Plus, Users } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { useCurrentName } from '@/features/auth';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  EmptyState,
  ErrorState,
  Notice,
  Screen,
  Skeleton,
  SkeletonGroup,
  TourTarget,
  space,
} from '@/ui';
import { FamilyStats } from '../components/FamilyStats';
import { KidRow } from '../components/KidRow';
import { SectionHead } from '../components/SectionHead';
import { useKids } from '../hooks/useFamily';
import { familyRoutes } from '../model/routes';
import { familyTotals, isFamilyFull } from '../model/summary';

const words = strings.family.home;

export interface FamilyHomeViewProps {
  title: string;
  state: ViewState<KidSummaryRow[]>;
  now: Date;
  onRetry: () => void;
  onOpenKid: (kidId: string) => void;
  onAdd: () => void;
  onManage: () => void;
}

function Loading() {
  return (
    <SkeletonGroup>
      <Skeleton height={104} radius={20} />
      <Skeleton width="45%" height={20} />
      <Skeleton height={104} radius={20} />
      <Skeleton height={104} radius={20} />
    </SkeletonGroup>
  );
}

function Kids({
  kids,
  now,
  onOpenKid,
  onAdd,
  onManage,
}: Omit<FamilyHomeViewProps, 'title' | 'state' | 'onRetry'> & { kids: KidSummaryRow[] }) {
  if (kids.length === 0) {
    return (
      <TourTarget id="family.add">
        <EmptyState
          icon={Users}
          title={words.empty.title}
          body={words.empty.body}
          actionLabel={words.add}
          onAction={onAdd}
          primary
        />
      </TourTarget>
    );
  }
  const totals = familyTotals(kids);
  const full = isFamilyFull(kids);
  return (
    <>
      <TourTarget id="family.figures">
        <FamilyStats totals={totals} />
      </TourTarget>
      <View style={styles.group}>
        <SectionHead title={words.children} action={words.manage} onAction={onManage} />
        <View>
          {kids.map((kid, i) => (
            <TourTarget key={kid.kid_id} id={i === 0 ? 'family.kid' : undefined}>
              <KidRow
                kid={kid}
                now={now}
                onPress={() => onOpenKid(kid.kid_id)}
                last={i === kids.length - 1}
              />
            </TourTarget>
          ))}
        </View>
      </View>
      {full ? <Notice message={strings.family.list.full(MAX_KIDS_PER_FAMILY)} /> : null}
      <TourTarget id="family.add">
        <Button label={words.add} variant="secondary" icon={Plus} onPress={onAdd} disabled={full} />
      </TourTarget>
    </>
  );
}

export function FamilyHomeView(props: FamilyHomeViewProps) {
  const { state } = props;
  const subtitle =
    state.status === 'ready' && state.data.length > 0
      ? words.summary(state.data.length, familyTotals(state.data).lessonsCompleted)
      : undefined;
  return (
    <Screen testID="family-home" title={props.title} subtitle={subtitle}>
      {state.status === 'loading' ? <Loading /> : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.message}
          offline={state.offline}
          onRetry={props.onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' ? <Kids {...props} kids={state.data} /> : null}
    </Screen>
  );
}

export function FamilyHomeScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const name = useCurrentName();
  const kids = useKids();
  return (
    <FamilyHomeView
      title={strings.home.greeting(name, new Date().getHours())}
      state={toViewState(kids)}
      now={new Date()}
      onRetry={() => void kids.refetch()}
      onOpenKid={(kidId) => router.push(familyRoutes.kid(kidId))}
      onAdd={() => router.push(familyRoutes.addKid)}
      onManage={() => router.push(familyRoutes.kids)}
    />
  );
}

const styles = StyleSheet.create({ group: { gap: space(3) } });
