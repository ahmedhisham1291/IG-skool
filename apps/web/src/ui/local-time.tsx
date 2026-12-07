'use client';

import { useSyncExternalStore } from 'react';

import { formatDate, formatDateTime } from '@/lib/dates';

const noopSubscribe = () => () => {};

/** A time in the device's time zone. The server does not know that zone, so it renders nothing. */
function LocalTime({
  iso,
  format,
  mode = 'datetime',
}: {
  iso: string;
  format?: (text: string) => string;
  /** `datetime`: "6 Dec, 14:20". `date`: "6 Dec 2026". */
  mode?: 'datetime' | 'date';
}) {
  const text = useSyncExternalStore(
    noopSubscribe,
    () => (mode === 'date' ? formatDate(iso) : formatDateTime(iso)),
    () => '',
  );
  if (!text) return null;
  return <time dateTime={iso}>{format ? format(text) : text}</time>;
}

export { LocalTime };
