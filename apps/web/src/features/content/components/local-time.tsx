'use client';

import { useSyncExternalStore } from 'react';

import { formatDateTime } from '../model/format';

const noopSubscribe = () => () => {};

/** A time in the device's time zone. The server does not know that zone, so it renders nothing. */
function LocalTime({ iso, format }: { iso: string; format?: (text: string) => string }) {
  const text = useSyncExternalStore(
    noopSubscribe,
    () => formatDateTime(iso),
    () => '',
  );
  if (!text) return null;
  return <time dateTime={iso}>{format ? format(text) : text}</time>;
}

export { LocalTime };
