'use client';

import * as React from 'react';

import type { ContentResult } from '../model/result';
import { missingLinks } from '../model/pictures';

export type SignPictures = (input: {
  lessonId: string;
  names: string[];
}) => Promise<ContentResult<Record<string, string>>>;

/**
 * Signed links for the pictures the notes name, asked for when a new name appears and again when
 * a picture fails to load (its link lasts 10 minutes). A name that the server cannot sign is
 * remembered as missing, so it is not asked for again until the picture is renamed.
 */
export function useLessonPictures(lessonId: string, notes: string, sign: SignPictures) {
  const [links, setLinks] = React.useState<Record<string, string>>({});
  const [missing, setMissing] = React.useState<ReadonlySet<string>>(new Set());
  const wanted = missingLinks(notes, links).filter((n) => !missing.has(n));
  const key = wanted.join(',');

  const fetchLinks = React.useCallback(
    (names: string[]) =>
      sign({ lessonId, names }).then((result) => {
        if (!result.ok) return;
        setLinks((old) => ({ ...old, ...result.data }));
        const absent = names.filter((n) => !(n in result.data));
        if (absent.length > 0) setMissing((old) => new Set([...old, ...absent]));
      }),
    [lessonId, sign],
  );

  React.useEffect(() => {
    if (key) fetchLinks(key.split(',')).catch(() => undefined);
  }, [key, fetchLinks]);

  const add = React.useCallback((name: string, url: string) => {
    setLinks((old) => ({ ...old, [name]: url }));
  }, []);
  const refresh = React.useCallback(
    (name: string) => void fetchLinks([name]).catch(() => undefined),
    [fetchLinks],
  );

  return { links, missing, add, refresh };
}
