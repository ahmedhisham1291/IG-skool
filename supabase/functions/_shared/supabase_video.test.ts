// W49: the real VideoStore's query for a caption track. On the test project every Mux track
// event failed with "invalid input syntax for type json", because the filter was sent as a
// Postgres array literal. These tests read the request supabase-js builds and check that its
// value is JSON a jsonb column takes.
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { SupabaseVideoStore } from './supabase_video.ts';

function recordingStore(rows: unknown[]) {
  const urls: URL[] = [];
  const fakeFetch = (input: RequestInfo | URL): Promise<Response> => {
    urls.push(new URL(input instanceof Request ? input.url : String(input)));
    return Promise.resolve(
      new Response(JSON.stringify(rows), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
  };
  const db = createClient('http://localhost:54321', 'a test api phrase', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fakeFetch },
  });
  return { store: new SupabaseVideoStore(db), urls };
}

Deno.test('SupabaseVideoStore.findByTrack sends the track filter as jsonb', async () => {
  const { store, urls } = recordingStore([]);
  await store.findByTrack('pkSq5TzfEJufcgghv6eacPgv01lS02GONG9lmGLuKJvhKBXmWjtgdFmw');
  const filter = urls[0]?.searchParams.get('text_tracks') ?? '';
  assert.ok(filter.startsWith('cs.'), filter);
  const value: unknown = JSON.parse(filter.slice(3));
  assert.deepEqual(value, [{ id: 'pkSq5TzfEJufcgghv6eacPgv01lS02GONG9lmGLuKJvhKBXmWjtgdFmw' }]);
});

Deno.test('SupabaseVideoStore.findByTrack answers the row it finds', async () => {
  const track = {
    id: 'track7',
    name: 'English',
    language_code: 'en',
    closed_captions: false,
    status: 'preparing',
    storage_path: null,
  };
  const { store } = recordingStore([
    {
      lesson_id: '07bea144-9bcb-40b3-a86c-e2372af56841',
      mux_upload_id: 'upload7',
      duration_s: '245.300',
      status: 'ready',
      text_tracks: [track],
      tracks_version: 3,
    },
  ]);
  const row = await store.findByTrack('track7');
  assert.equal(row?.duration_s, 245.3);
  assert.equal(row?.tracks_version, 3);
  assert.deepEqual(row?.text_tracks, [track]);
});
