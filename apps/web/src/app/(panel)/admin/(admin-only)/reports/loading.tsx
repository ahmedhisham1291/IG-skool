import { UsageScreen } from '@/features/reports';

export default function Loading() {
  return <UsageScreen state={{ kind: 'loading' }} />;
}
