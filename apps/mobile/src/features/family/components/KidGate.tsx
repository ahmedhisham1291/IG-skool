// The states every page about one child shares: loading, failed, not in this family.
import { AppError, type KidSummaryRow } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { userMessage } from '@/lib/errors';
import { toViewState } from '@/lib/viewState';
import { ErrorState, Screen, Skeleton, SkeletonGroup, SkeletonText } from '@/ui';
import type { useKid } from '../hooks/useFamily';

export interface KidGateProps {
  query: ReturnType<typeof useKid>;
  onBack: () => void;
  children: (kid: KidSummaryRow) => ReactNode;
}

export function KidGate({ query, onBack, children }: KidGateProps) {
  if (query.kid) return <>{children(query.kid)}</>;
  if (query.missing) {
    return (
      <Screen onBack={onBack}>
        <ErrorState message={userMessage(new AppError('not_found'))} onRetry={onBack} />
      </Screen>
    );
  }
  const state = toViewState(query);
  if (state.status === 'error') {
    return (
      <Screen onBack={onBack}>
        <ErrorState
          message={state.message}
          offline={state.offline}
          onRetry={() => void query.refetch()}
          retrying={state.retrying}
        />
      </Screen>
    );
  }
  return (
    <Screen onBack={onBack}>
      <SkeletonGroup>
        <Skeleton width="60%" height={32} />
        <SkeletonText lines={2} />
        <Skeleton height={52} radius={14} />
      </SkeletonGroup>
    </Screen>
  );
}
