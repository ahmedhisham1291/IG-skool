'use client';

// The version (updated_at) a panel editor saves over (docs/adr/0058, 0070). With cacheComponents,
// Next.js can bring back an earlier state of the editor and hand it fresh page data. A form with
// no unsaved edits then takes that data and its version, so its next save is not refused. A form
// with unsaved edits keeps them and its old version: its save is refused with `conflict`, and the
// editor offers `reload`, which drops the edits on request, loads the latest and refreshes the page.

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Options {
  /** The version of the data the page handed over; null for a new item. */
  loaded: string | null;
  /** The form has unsaved edits. */
  dirty: boolean;
  /** Put the page's data into the form. */
  adopt: () => void;
}

interface State {
  version: string | null;
  /** The page's version last looked at. */
  seen: string | null;
  /** Moves each time the form must take the page's data. */
  adoptions: number;
}

export function useEditorVersion({ loaded, dirty, adopt }: Options) {
  const router = useRouter();
  const [state, setState] = useState<State>({ version: loaded, seen: loaded, adoptions: 0 });
  const adoptLatest = useRef(adopt);
  useEffect(() => {
    adoptLatest.current = adopt;
  });

  // New page data: the version this editor saved already, or one it takes while it is clean.
  if (loaded !== state.seen) {
    if (loaded === state.version) setState({ ...state, seen: loaded });
    else if (!dirty) setState({ version: loaded, seen: loaded, adoptions: state.adoptions + 1 });
  }

  useEffect(() => {
    if (state.adoptions > 0) adoptLatest.current();
  }, [state.adoptions]);

  const reload = useCallback(() => {
    setState((s) => ({ version: loaded, seen: loaded, adoptions: s.adoptions + 1 }));
    router.refresh();
  }, [loaded, router]);

  /** `saved`: the version a save answered. */
  const saved = useCallback((version: string) => setState((s) => ({ ...s, version })), []);

  return { version: state.version, saved, reload };
}
