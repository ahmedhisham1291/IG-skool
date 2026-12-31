// "Badges" (docs/adr/0175): what is earned, and the next ones. A finished chapter opens its certificate.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useCurrentName } from '@/features/auth';
import { useOutline } from '@/features/learn';
import { CertificateView, latest, useStreak, type CertificateData } from '@/features/rewards';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { ErrorState, Screen, SkeletonGroup, SkeletonRow, Text } from '@/ui';
import { BadgeRow } from '../components/BadgeRow';
import { badgesOf, type Badge, type Badges } from '../model/badges';
import { progressRoutes } from '../model/routes';

const words = strings.progress.badges;

export interface BadgesViewProps {
  state: ViewState<Badges>;
  name: string;
  onRetry: () => void;
  onBack: () => void;
}

function certificateOf(badge: Badge, name: string): CertificateData | null {
  if (badge.kind !== 'chapter') return null;
  const { section } = badge;
  const finishedAt = latest(section.lessons.map((l) => l.completedAt));
  return finishedAt === null
    ? null
    : {
        name,
        chapter: strings.learn.chapter(section.number, section.title),
        book: section.book,
        finishedAt,
        examPct: section.avgGradePct,
      };
}

export function BadgesView({ state, name, onRetry, onBack }: BadgesViewProps) {
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  return (
    <Screen title={words.title} onBack={onBack} testID="badges-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && state.data.earned.length > 0 ? (
        <View>
          <Text variant="label">{words.earned}</Text>
          {state.data.earned.map((badge, i) => {
            const paper = certificateOf(badge, name);
            return (
              <BadgeRow
                key={badge.id}
                badge={badge}
                onPress={paper ? () => setCertificate(paper) : undefined}
                last={i === state.data.earned.length - 1}
              />
            );
          })}
        </View>
      ) : null}
      {state.status === 'ready' && state.data.next.length > 0 ? (
        <View>
          <Text variant="label">{words.next}</Text>
          {state.data.next.map(({ badge, progress }, i) => (
            <BadgeRow
              key={badge.id}
              badge={badge}
              progress={progress}
              last={i === state.data.next.length - 1}
            />
          ))}
        </View>
      ) : null}
      <CertificateView data={certificate} onClose={() => setCertificate(null)} />
    </Screen>
  );
}

export function BadgesScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const outline = useOutline();
  const streak = useStreak();
  const name = useCurrentName();
  const data = outline.data && streak.data ? badgesOf(outline.data, streak.data.best) : undefined;
  return (
    <BadgesView
      state={toViewState({
        data,
        error: outline.error ?? streak.error,
        isFetching: outline.isFetching || streak.isFetching,
      })}
      name={name ?? ''}
      onRetry={() => {
        void outline.refetch();
        void streak.refetch();
      }}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(progressRoutes.home))}
    />
  );
}
