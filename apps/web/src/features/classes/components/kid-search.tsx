'use client';

import * as React from 'react';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { useAction } from '@/ui/use-action';
import { SEARCH_MAX, SEARCH_MIN } from '../model/schemas';
import type { KidMatch } from '../model/types';
import { kidLabel } from '../model/names';

// Find kids by username or by their parent's email, and add them one by one.

const t = strings.classes.admin;

interface KidSearchProps {
  memberIds: ReadonlySet<string>;
  find: (input: { query: string }) => Promise<ActionResult<KidMatch[]>>;
  onAdd: (kid: KidMatch) => Promise<void>;
  addingId: string | null;
  /** Gallery and tests: start with these results. */
  initial?: { query: string; matches: KidMatch[] };
}

function KidSearch({ memberIds, find, onAdd, addingId, initial }: KidSearchProps) {
  const [query, setQuery] = React.useState(initial?.query ?? '');
  const [error, setError] = React.useState<string>();
  const [matches, setMatches] = React.useState<KidMatch[] | null>(initial?.matches ?? null);
  const search = useAction(find, { failure: strings.classes.toasts.searchFailed });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (query.trim().length < SEARCH_MIN) {
      setError(t.searchTooShort);
      return;
    }
    setError(undefined);
    const result = await search.run({ query: query.trim() });
    if (result?.ok) setMatches(result.data);
  }

  return (
    <section aria-labelledby="add-students" className="flex flex-col gap-4">
      <h2 id="add-students" className="text-ink type-heading">
        {t.addHeading}
      </h2>
      <form
        noValidate
        onSubmit={submit}
        className="flex max-w-[640px] items-start gap-3"
        role="search"
      >
        <TextField
          fieldClassName="flex-1"
          label={t.search}
          hint={t.searchHint}
          error={error}
          type="search"
          autoComplete="off"
          spellCheck={false}
          maxLength={SEARCH_MAX}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button type="submit" variant="secondary" loading={search.pending} className="mt-7 h-12">
          {t.searchButton}
        </Button>
      </form>
      {matches === null ? null : matches.length === 0 ? (
        <p className="text-text-muted type-body" role="status">
          {t.noMatches}
        </p>
      ) : (
        <ul className="max-w-[640px] divide-y divide-line rounded-card border border-line bg-surface">
          {matches.map((kid) => {
            const name = kidLabel(kid);
            const inClass = memberIds.has(kid.kidId);
            return (
              <li key={kid.kidId} className="flex min-h-16 items-center gap-4 px-5 py-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-ink type-body">{name}</span>
                  <span className="truncate text-text-muted type-caption">
                    @{kid.username}
                    {kid.parentName ? ` · ${t.parent(kid.parentName)}` : ''}
                  </span>
                </div>
                {inClass ? (
                  <span className="text-text-muted type-label">{t.inClass}</span>
                ) : (
                  <Button
                    variant="secondary"
                    aria-label={t.addLabel(name)}
                    loading={addingId === kid.kidId}
                    onClick={() => void onAdd(kid)}
                  >
                    {t.addMember}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export { KidSearch };
