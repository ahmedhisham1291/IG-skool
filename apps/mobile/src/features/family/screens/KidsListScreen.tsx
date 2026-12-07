// Every child of the family as rows, and "Add a child" while the family has room.
import { MAX_KIDS_PER_FAMILY, type KidSummaryRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { UserRound, Users } from 'lucide-react-native';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  EmptyState,
  ErrorState,
  Notice,
  Row,
  Screen,
  SkeletonGroup,
  SkeletonRow,
} from '@/ui';
import { useKids } from '../hooks/useFamily';
import { familyRoutes } from '../model/routes';
import { kidName } from '../model/summary';

const words = strings.family;

export interface KidsListViewProps {
  state: ViewState<KidSummaryRow[]>;
  onRetry: () => void;
  onOpenKid: (kidId: string) => void;
  onAdd: () => void;
  onBack: () => void;
}

export function KidsListView({ state, onRetry, onOpenKid, onAdd, onBack }: KidsListViewProps) {
  const kids = state.status === 'ready' ? state.data : null;
  const full = kids !== null && kids.length >= MAX_KIDS_PER_FAMILY;
  return (
    <Screen
      testID="kids-list"
      title={words.list.title}
      subtitle={
        kids && kids.length > 0 ? words.list.count(kids.length, MAX_KIDS_PER_FAMILY) : undefined
      }
      onBack={onBack}
      footer={
        kids && kids.length > 0 ? (
          <Button label={words.home.add} onPress={onAdd} disabled={full} />
        ) : undefined
      }
    >
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {kids && kids.length === 0 ? (
        <EmptyState
          icon={Users}
          title={words.home.empty.title}
          body={words.home.empty.body}
          actionLabel={words.home.add}
          onAction={onAdd}
          primary
        />
      ) : null}
      {full ? <Notice message={words.list.full(MAX_KIDS_PER_FAMILY)} /> : null}
      {kids && kids.length > 0 ? (
        <View>
          {kids.map((kid, i) => (
            <Row
              key={kid.kid_id}
              icon={UserRound}
              title={kidName(kid)}
              subtitle={`@${kid.username}`}
              onPress={() => onOpenKid(kid.kid_id)}
              last={i === kids.length - 1}
            />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

export function KidsListScreen() {
  const router = useRouter();
  const kids = useKids();
  return (
    <KidsListView
      state={toViewState(kids)}
      onRetry={() => void kids.refetch()}
      onOpenKid={(kidId) => router.push(familyRoutes.kid(kidId))}
      onAdd={() => router.push(familyRoutes.addKid)}
      onBack={() => router.back()}
    />
  );
}
