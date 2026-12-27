import assert from 'node:assert/strict';
import { contentPublishResponse } from '@ig-skool/shared';
import { createPipelineHandler, tokenHash } from '../_shared/pipeline.ts';
import { FakeContentStore } from '../_shared/testing/fake_content.ts';
import { FakeUnitTestStore } from '../_shared/testing/fake_unit_tests.ts';
import { ready, setupVideo, type VideoEnv } from '../_shared/testing/fake_video.ts';
import type { AuditEntry } from '../_shared/ports.ts';
import type { PublishDeps } from './deps.ts';
import { spec } from './logic.ts';

const KEY = 'a1'.repeat(32);
const SOURCE = 'year-8/01-integers/1-1-factors-multiples-primes';
const HASH = 'f'.repeat(64);
const PNG = btoa(String.fromCharCode(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3));

function pack(title = 'Factors', stem = 'What is 2 + 2?', picture = 'tree.png') {
  return JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title, notes_md: `Notes\n\n![A factor tree](diagrams/${picture})` },
    questions: [
      { ref: 'q1', type: 'numeric', stem_md: stem, answer_key: { value: 4 } },
      { ref: 'q2', type: 'numeric', stem_md: 'What is 3 + 3?', answer_key: { value: 6 } },
    ],
    exam: { title: 'Exam', questions: [{ ref: 'q1' }] },
  });
}

function importBody(overrides: Record<string, unknown> = {}) {
  return {
    kind: 'import',
    source_key: SOURCE,
    school_year: 8,
    subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
    section: { title: 'Integers', position: 1 },
    position: 0,
    pack_hash: HASH,
    pack_text: pack(),
    pictures: [{ file: 'tree.png', data_base64: PNG }],
    ...overrides,
  };
}

interface World {
  content: FakeContentStore;
  video: VideoEnv;
  audits: AuditEntry[];
  limited: boolean;
  handler: (req: Request) => Promise<Response>;
}

async function world(options: { mux?: boolean } = {}): Promise<World> {
  const content = new FakeContentStore();
  content.tokens.set(await tokenHash(KEY), new Date('2026-12-14T11:00:00Z'));
  const video = setupVideo(options);
  const w = { content, video, audits: [] as AuditEntry[], limited: false } as World;
  const deps: PublishDeps = {
    content,
    unitTests: new FakeUnitTestStore(),
    video: video.deps,
    store: { audit: (e) => (w.audits.push(e), Promise.resolve()) },
    publishTokenLive: (h) => content.publishTokenLive(h),
    rateLimit: () => Promise.resolve(!w.limited),
    now: content.now,
    log: { error: () => {} },
  };
  w.handler = createPipelineHandler(spec, () => deps);
  return w;
}

async function send(w: World, body: unknown, token: string | null = KEY, method = 'POST') {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await w.handler(
    new Request('http://localhost/content-publish', {
      method,
      headers,
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    }),
  );
  const json = await res.json();
  return { status: res.status, body: json, code: json.error?.code as string | undefined };
}

async function imported(w: World, body = importBody()) {
  const res = await send(w, body);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const data = contentPublishResponse.parse(res.body.data);
  assert.equal(data.kind, 'import');
  return data.kind === 'import' ? data : assert.fail();
}

// The caller --------------------------------------------------------------------------------------

Deno.test('content-publish: only the live key of a run gets in', async () => {
  const w = await world();
  const state = { kind: 'state', sources: [SOURCE] };
  assert.equal((await send(w, state, null)).code, 'unauthenticated');
  assert.equal((await send(w, state, 'b2'.repeat(32))).code, 'unauthenticated');
  assert.equal((await send(w, state, 'eyJhbGciOiJIUzI1NiJ9.e30.x')).code, 'unauthenticated');
  w.content.now = () => new Date('2026-12-14T12:00:00Z');
  assert.equal((await send(w, state)).code, 'unauthenticated', 'an expired key');
  w.content.now = () => new Date('2026-12-14T10:00:00Z');
  assert.equal((await send(w, state)).status, 200);
  assert.equal((await send(w, state, KEY, 'GET')).code, 'bad_request');
  w.limited = true;
  assert.equal((await send(w, state)).code, 'rate_limited');
});

Deno.test(
  'content-publish: unknown fields, bad keys and oversized bodies are refused',
  async () => {
    const w = await world();
    for (const body of [
      { kind: 'state', sources: [SOURCE], lesson_id: HASH },
      { kind: 'publish', source_key: 'year-8/../../etc' },
      importBody({ school_year: 13 }),
      importBody({ pictures: [{ file: 'tree.png', data_base64: '%%%' }] }),
    ]) {
      assert.equal((await send(w, body)).code, 'bad_request', JSON.stringify(body).slice(0, 80));
    }
    const huge = importBody({ pack_text: 'x'.repeat(5 * 1024 * 1024) });
    assert.equal((await send(w, huge)).code, 'bad_request');
    assert.equal(w.content.lessons.size, 0, 'nothing was written');
  },
);

// Import -----------------------------------------------------------------------------------------

Deno.test('content-publish: a new folder is imported with its pictures and recorded', async () => {
  const w = await world();
  const data = await imported(w);
  assert.equal(data.created, true);
  const lesson = w.content.lessons.get(data.lesson_id)!;
  assert.equal(lesson.status, 'draft');
  assert.equal(lesson.position, 0);
  const [picture] = [...w.content.pictures.get(data.lesson_id)!];
  assert.match(lesson.notes, new RegExp(`lesson-image:${picture}`));
  const row = w.content.rows.get(SOURCE)!;
  assert.equal(row.pack_hash, HASH);
  assert.deepEqual(Object.keys(row.question_refs), ['q1', 'q2']);
  assert.deepEqual(w.audits.at(-1), {
    actor_id: null,
    action: 'content.pack_published',
    entity: 'lesson',
    entity_id: data.lesson_id,
    data: { source: SOURCE, created: true },
  });
});

Deno.test('content-publish: a changed pack updates the same lesson and questions', async () => {
  const w = await world();
  const first = await imported(w);
  const refs = { ...w.content.rows.get(SOURCE)!.question_refs };
  const [oldPicture] = [...w.content.pictures.get(first.lesson_id)!];
  const second = await imported(
    w,
    importBody({
      pack_text: pack('Factors and primes', 'What is 2 + 3?', 'venn.png'),
      pictures: [{ file: 'venn.png', data_base64: PNG }],
      pack_hash: 'e'.repeat(64),
    }),
  );
  assert.equal(second.created, false);
  assert.equal(second.lesson_id, first.lesson_id);
  assert.deepEqual(w.content.rows.get(SOURCE)!.question_refs, refs, 'the same question ids');
  assert.equal(w.content.lessons.get(first.lesson_id)!.title, 'Factors and primes');
  const pictures = [...w.content.pictures.get(first.lesson_id)!];
  assert.equal(pictures.length, 1);
  assert.notEqual(pictures[0], oldPicture, 'the old picture is removed');
  assert.match(w.content.lessons.get(first.lesson_id)!.notes, new RegExp(pictures[0]!));
});

Deno.test('content-publish: a wrong pack or a missing picture writes nothing', async () => {
  const w = await world();
  assert.equal((await send(w, importBody({ pack_text: '{"format":"x"}' }))).code, 'bad_request');
  assert.equal((await send(w, importBody({ pictures: [] }))).code, 'bad_request');
  assert.equal(
    (await send(w, importBody({ pictures: [{ file: 'tree.png', data_base64: btoa('GIF89a') }] })))
      .code,
    'bad_request',
  );
  assert.equal(w.content.lessons.size, 0);
  assert.equal(w.content.rows.size, 0);
});

Deno.test(
  'content-publish: a picture that fails leaves a draft the next run finishes',
  async () => {
    const w = await world();
    w.content.refusePicture = 1;
    assert.equal((await send(w, importBody())).code, 'internal');
    const row = w.content.rows.get(SOURCE)!;
    assert.equal(row.pack_hash, null, 'recorded as unfinished');
    assert.equal(w.content.lessons.get(row.lesson_id)!.status, 'draft');
    assert.equal((await send(w, { kind: 'publish', source_key: SOURCE })).code, 'conflict');
    const again = await imported(w);
    assert.equal(again.lesson_id, row.lesson_id, 'the same lesson is finished');
    assert.equal(w.content.rows.get(SOURCE)!.pack_hash, HASH);
  },
);

Deno.test(
  'content-publish: a failed update keeps the old pictures and removes the new',
  async () => {
    const w = await world();
    const first = await imported(w);
    const before = [...w.content.pictures.get(first.lesson_id)!];
    w.content.failSync = true;
    assert.equal((await send(w, importBody({ pack_hash: 'e'.repeat(64) }))).code, 'internal');
    assert.deepEqual([...w.content.pictures.get(first.lesson_id)!], before);
    assert.equal(w.content.rows.get(SOURCE)!.pack_hash, HASH, 'the old hash stays');
  },
);

Deno.test(
  'content-publish: a failure after the sync keeps the pictures the stored notes point at',
  async () => {
    const w = await world();
    const first = await imported(w);
    w.content.failPlace = true;
    const changed = importBody({
      pack_text: pack('Factors and primes', 'What is 2 + 3?', 'venn.png'),
      pictures: [{ file: 'venn.png', data_base64: PNG }],
      pack_hash: 'e'.repeat(64),
    });
    assert.equal((await send(w, changed)).code, 'internal');
    const notes = w.content.lessons.get(first.lesson_id)!.notes;
    const named = (text: string) => [...text.matchAll(/lesson-image:([^)\s]+)/g)].map((m) => m[1]!);
    assert.equal(named(notes).length, 1);
    const stored = w.content.pictures.get(first.lesson_id)!;
    for (const name of named(notes)) assert.ok(stored.has(name), `the notes' ${name} is kept`);
    assert.equal(w.content.rows.get(SOURCE)!.pack_hash, HASH, 'the next run imports it again');

    // The next run clears the extra pictures: only the ones its notes name are left.
    w.content.failPlace = false;
    await imported(w, changed);
    const after = named(w.content.lessons.get(first.lesson_id)!.notes);
    assert.deepEqual([...w.content.pictures.get(first.lesson_id)!], after);
  },
);

Deno.test('content-publish: a subject slug of another year is refused', async () => {
  const w = await world();
  w.content.subjects.set('mathematics-year-8', { id: 'x', year: 7 });
  assert.equal((await send(w, importBody())).code, 'conflict');
  assert.equal(w.content.lessons.size, 0);
});

Deno.test(
  'content-publish: a second course of a year gets its own subject, title and position',
  async () => {
    const w = await world();
    assert.equal((await send(w, importBody())).code, undefined);
    const bridging = importBody({
      source_key: 'year-8/20-bridging-algebra/b1-1-expressions',
      subject: { slug: 'bridging-to-year-9', title: 'Bridging to Year 9', position: 7 },
      section: { title: 'Bridging algebra', position: 20 },
      pack_text: pack('Expressions'),
    });
    assert.equal((await send(w, bridging)).code, undefined);
    const main = w.content.subjects.get('mathematics-year-8')!;
    const second = w.content.subjects.get('bridging-to-year-9')!;
    assert.equal(main.year, 8);
    assert.deepEqual(
      { year: second.year, title: second.title, position: second.position },
      { year: 8, title: 'Bridging to Year 9', position: 7 },
    );
    assert.notEqual(main.id, second.id);
    assert.ok(w.content.sections.has(`${second.id}/Bridging algebra`));
    assert.ok(!w.content.sections.has(`${main.id}/Bridging algebra`));
    assert.equal(w.content.lessons.size, 2);
  },
);

Deno.test('content-publish: a lesson of the same title made by hand is left alone', async () => {
  const w = await world();
  const first = await imported(w);
  w.content.rows.clear();
  assert.equal((await send(w, importBody())).code, 'conflict');
  assert.equal(w.content.lessons.size, 1, 'no second copy');
  assert.equal(w.content.lessons.get(first.lesson_id)!.title, 'Factors', 'not changed');
});

Deno.test('content-publish: a lesson deleted in the panel is imported anew', async () => {
  const w = await world();
  const first = await imported(w);
  w.content.deleteLesson(first.lesson_id);
  const second = await imported(w);
  assert.equal(second.created, true);
  assert.notEqual(second.lesson_id, first.lesson_id);
});

// Video, captions and publishing -----------------------------------------------------------------

Deno.test('content-publish: the video upload and its hash', async () => {
  const w = await world();
  const { lesson_id: lessonId } = await imported(w);
  w.video.store.lessons.add(lessonId);
  const up = await send(w, { kind: 'video', source_key: SOURCE });
  assert.equal(up.status, 200, JSON.stringify(up.body));
  assert.equal(up.body.data.upload_id, 'upload1');
  assert.equal(w.video.mux.uploads[0]?.passthrough, `igskool:lesson:${lessonId}`);
  const done = { kind: 'video_done', source_key: SOURCE, video_hash: HASH };
  assert.equal((await send(w, { ...done, upload_id: 'other1' })).code, 'conflict');
  assert.equal((await send(w, { ...done, upload_id: 'upload1' })).status, 200);
  assert.equal(w.content.rows.get(SOURCE)!.video_hash, HASH);
  w.video.store.rows.set(lessonId, ready(lessonId, 'upload1', 'asset9', 'play9', 300));

  const state = await send(w, { kind: 'state', sources: [SOURCE, 'year-8/01-integers/none'] });
  const data = contentPublishResponse.parse(state.body.data);
  assert.ok(data.kind === 'state' && data.video_enabled);
  assert.deepEqual(data.kind === 'state' && data.sources.map((s) => s.video), [
    { status: 'ready', replacing: false, tracks: 0, source: 'pipeline' },
  ]);
});

Deno.test('content-publish: tracks removes the English track of a pipeline video', async () => {
  const w = await world();
  const { lesson_id: lessonId } = await imported(w);
  w.video.store.lessons.add(lessonId);
  const up = await send(w, { kind: 'video', source_key: SOURCE });
  const uploadId = up.body.data.upload_id;
  await send(w, { kind: 'video_done', source_key: SOURCE, upload_id: uploadId, video_hash: HASH });
  const tracks = { kind: 'tracks', source_key: SOURCE };
  assert.equal((await send(w, tracks)).body.data.outcome, 'waiting', 'not ready yet');
  // The state of the test project on 14 Dec: an English track stuck at preparing.
  const file = `${lessonId}/English-1797210112461.vtt`;
  const english = {
    id: 'stuck1',
    name: 'English',
    language_code: 'en',
    closed_captions: false,
    status: 'preparing' as const,
    storage_path: file,
  };
  w.video.store.rows.set(lessonId, ready(lessonId, uploadId, 'asset9', 'play9', 245.3, [english]));
  w.content.captions.set(file, 'WEBVTT');
  const res = await send(w, tracks);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(res.body.data, {
    kind: 'tracks',
    lesson_id: lessonId,
    outcome: 'settled',
    removed: 1,
    tracks: [],
  });
  assert.deepEqual(w.video.mux.deletedTracks, [{ assetId: 'asset9', trackId: 'stuck1' }]);
  assert.deepEqual(w.video.store.rows.get(lessonId)!.text_tracks, []);
  assert.equal(w.video.store.rows.get(lessonId)!.status, 'ready', 'the video is untouched');
  assert.equal(w.content.captions.has(file), false);
  assert.equal(w.audits.at(-1)?.action, 'video.captions_settled');
  const again = await send(w, tracks);
  assert.equal(again.body.data.removed, 0, 'a second run changes nothing');
});

Deno.test(
  'content-publish: tracks of a panel video are settled with Mux, not removed',
  async () => {
    const w = await world();
    const { lesson_id: lessonId } = await imported(w);
    w.video.store.lessons.add(lessonId);
    const lost = {
      id: 'lost1',
      name: 'English',
      language_code: 'en',
      closed_captions: false,
      status: 'preparing' as const,
      storage_path: `${lessonId}/English-1.vtt`,
    };
    w.video.store.rows.set(lessonId, ready(lessonId, 'manual1', 'asset7', 'play7', 240, [lost]));
    w.video.store.files.add(lost.storage_path);
    const res = await send(w, { kind: 'tracks', source_key: SOURCE });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual(res.body.data.tracks, [
      { name: 'English', status: 'preparing', tries: 2, error_message: null },
    ]);
    assert.equal(w.video.mux.tracks[0]?.assetId, 'asset7', 'given to Mux again');
    assert.equal(w.video.mux.deletedTracks.length, 0);
  },
);

Deno.test('content-publish: a video uploaded in the panel is kept unless asked', async () => {
  const w = await world();
  const { lesson_id: lessonId } = await imported(w);
  w.video.store.lessons.add(lessonId);
  w.video.store.rows.set(lessonId, ready(lessonId, 'manual1', 'asset7', 'play7', 240));
  const state = await send(w, { kind: 'state', sources: [SOURCE] });
  assert.equal(state.body.data.sources[0].video.source, 'manual');
  assert.equal((await send(w, { kind: 'video', source_key: SOURCE })).code, 'conflict');
  assert.equal(w.video.mux.uploads.length, 0);
  const forced = await send(w, { kind: 'video', source_key: SOURCE, replace_manual: true });
  assert.equal(forced.status, 200);
});

Deno.test('content-publish: without Mux the video steps answer not_configured', async () => {
  const w = await world({ mux: false });
  await imported(w);
  const state = await send(w, { kind: 'state', sources: [SOURCE] });
  assert.equal(state.body.data.video_enabled, false);
  assert.equal((await send(w, { kind: 'video', source_key: SOURCE })).code, 'not_configured');
});

Deno.test('content-publish: publish and unpublish a known lesson only', async () => {
  const w = await world();
  assert.equal((await send(w, { kind: 'publish', source_key: SOURCE })).code, 'not_found');
  const { lesson_id: lessonId } = await imported(w);
  const pub = await send(w, { kind: 'publish', source_key: SOURCE });
  assert.equal(pub.body.data.status, 'published');
  assert.equal(w.content.lessons.get(lessonId)!.status, 'published');
  const repeat = await send(w, { kind: 'publish', source_key: SOURCE });
  assert.equal(repeat.status, 200, 'publishing again is harmless');
  await send(w, { kind: 'unpublish', source_key: SOURCE });
  assert.equal(w.content.lessons.get(lessonId)!.status, 'draft');
  assert.equal(w.audits.at(-1)?.action, 'content.lesson_unpublished');
});

Deno.test(
  'content-publish: a lesson staff hid stays hidden until its pack or video changes',
  async () => {
    const w = await world();
    const { lesson_id: lessonId } = await imported(w);
    const first = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(first.body.data.outcome, 'published');
    // An editor sets the lesson back to draft in the panel.
    w.content.lessons.get(lessonId)!.status = 'draft';
    const kept = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(kept.status, 200, JSON.stringify(kept.body));
    assert.deepEqual(contentPublishResponse.parse(kept.body.data), {
      kind: 'publish',
      lesson_id: lessonId,
      status: 'draft',
      outcome: 'kept_hidden',
      unit_hidden: false,
    });
    assert.equal(w.content.lessons.get(lessonId)!.status, 'draft', 'still hidden');
    assert.equal(w.audits.at(-1)?.action, 'content.lesson_kept_hidden');
    const state = await send(w, { kind: 'state', sources: [SOURCE] });
    assert.equal(state.body.data.sources[0].published_current, true);
    // A changed pack publishes it again.
    await imported(w, importBody({ pack_hash: 'e'.repeat(64) }));
    const stale = await send(w, { kind: 'state', sources: [SOURCE] });
    assert.equal(stale.body.data.sources[0].published_current, false, 'the pack changed');
    const changed = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(changed.body.data.outcome, 'published');
    assert.equal(w.content.lessons.get(lessonId)!.status, 'published');
    // Hidden again, then a changed video publishes it again.
    w.content.lessons.get(lessonId)!.status = 'draft';
    const hidden = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(hidden.body.data.outcome, 'kept_hidden');
    w.content.rows.get(SOURCE)!.video_hash = 'd'.repeat(64);
    const video = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(video.body.data.outcome, 'published');
    assert.equal(w.content.lessons.get(lessonId)!.status, 'published');
  },
);

Deno.test(
  'content-publish: a lesson of a unit staff hid is published inside it, and the answer says the unit stays hidden',
  async () => {
    const w = await world();
    const { lesson_id: lessonId } = await imported(w);
    // Staff hid the unit (or its subject) in the panel after it had been live.
    w.content.hiddenSections.add(w.content.lessons.get(lessonId)!.sectionId);
    const pub = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(pub.status, 200, JSON.stringify(pub.body));
    assert.deepEqual([pub.body.data.outcome, pub.body.data.unit_hidden], ['published', true]);
    assert.deepEqual(w.content.lessons.get(lessonId)!.published, { lesson: true, parents: false });
    w.content.hiddenSections.clear();
    const shown = await send(w, { kind: 'publish', source_key: SOURCE });
    assert.equal(shown.body.data.unit_hidden, false);
  },
);

// Narration handed over ------------------------------------------------------------------------

const N_HASH = 'c'.repeat(64);
const URL_OK = 'https://storage.elevenlabsusercontent.com/a/b.mp3?sig=x';

Deno.test('content-publish: a handed-over recording is offered once, then kept', async () => {
  const w = await world();
  await imported(w);
  w.content.narrationRowsList = [
    {
      lesson_key: SOURCE,
      url: URL_OK,
      narration_hash: N_HASH,
      edits: [{ insert_silence_at_s: 163.5, duration_s: 1 }],
    },
  ];
  const ask = { kind: 'narration', items: [{ source_key: SOURCE, narration_hash: N_HASH }] };
  const first = await send(w, ask);
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.deepEqual(first.body.data.items[0].handover, {
    url: URL_OK,
    edits: [{ insert_silence_at_s: 163.5, duration_s: 1 }],
  });
  assert.equal(first.body.data.items[0].cached_url, null);
  const up = await send(w, {
    kind: 'narration_upload',
    source_key: SOURCE,
    narration_hash: N_HASH,
  });
  assert.match(up.body.data.upload_url, /\/upload\/year-8\/.+\/c{64}\.mp3$/);
  const early = { kind: 'narration_cached', source_key: SOURCE, narration_hash: N_HASH };
  assert.equal((await send(w, early)).code, 'conflict', 'not kept yet');
  w.content.kept.add(`${SOURCE}/${N_HASH}.mp3`);
  assert.equal((await send(w, early)).status, 200);
  assert.equal(w.content.narrationRowsList.length, 0, 'the row with its address is gone');
  const later = await send(w, ask);
  assert.equal(later.body.data.items[0].handover, null);
  assert.match(later.body.data.items[0].cached_url, /sign/);
  assert.equal(later.body.data.items[0].kept_any, true);
});

Deno.test(
  'content-publish: a recording for older text or another host is not offered',
  async () => {
    const w = await world();
    await imported(w);
    w.content.narrationRowsList = [
      { lesson_key: SOURCE, url: URL_OK, narration_hash: 'd'.repeat(64), edits: [] },
    ];
    const ask = { kind: 'narration', items: [{ source_key: SOURCE, narration_hash: N_HASH }] };
    const stale = await send(w, ask);
    assert.equal(stale.body.data.items[0].handover, null);
    assert.equal(stale.body.data.items[0].handover_out_of_date, true);
    w.content.narrationRowsList = [
      { lesson_key: SOURCE, url: 'https://evil.example/x.mp3', narration_hash: N_HASH, edits: [] },
    ];
    assert.equal((await send(w, ask)).body.data.items[0].handover, null);
    const unknown = { kind: 'narration_upload', source_key: 'year-8/a/b', narration_hash: N_HASH };
    assert.equal((await send(w, unknown)).code, 'not_found');
  },
);

// Books (W181, docs/adr/0108) --------------------------------------------------------------------

Deno.test(
  "content-publish: a lesson goes into its book's unit and is also shown in the other book's",
  async () => {
    const w = await world();
    // A unit made before the year had books is taken over by its book, not made twice.
    const first = await imported(w);
    const subject = w.content.subjects.get('mathematics-year-8')!.id;
    const old = w.content.sections.get(`${subject}/Integers`)!;
    const learner9 = {
      title: 'Number and calculation',
      position: 101,
      book: 'Learner 9',
      adopt: false,
    };
    const both = importBody({
      section: { title: 'Integers', position: 1, book: 'Learner 8', adopt: true },
      also: [{ section: learner9, position: 2 }],
      pack_hash: 'e'.repeat(64),
    });
    const again = await imported(w, both);
    assert.equal(again.lesson_id, first.lesson_id, 'the same lesson, never a copy');
    assert.equal(w.content.sections.get(`${subject}/Integers#Learner 8`), old);
    assert.ok(!w.content.sections.has(`${subject}/Integers`));
    const other = w.content.sections.get(`${subject}/Number and calculation#Learner 9`)!;
    assert.deepEqual(w.content.placements.get(first.lesson_id), [
      { sectionId: other, position: 2 },
    ]);
    assert.equal(w.content.lessons.get(first.lesson_id)!.sectionId, old);

    // The same request again changes nothing.
    const sections = new Map(w.content.sections);
    await imported(w, both);
    assert.deepEqual(w.content.sections, sections);
    assert.deepEqual(w.content.placements.get(first.lesson_id), [
      { sectionId: other, position: 2 },
    ]);

    // Moved wholly to the other book: its home is that unit and it is shown nowhere else.
    await imported(w, importBody({ section: learner9, position: 0, pack_hash: 'd'.repeat(64) }));
    assert.equal(w.content.lessons.get(first.lesson_id)!.sectionId, other);
    assert.deepEqual(w.content.placements.get(first.lesson_id), []);
    assert.equal(w.content.lessons.size, 1);
  },
);

Deno.test(
  'content-publish: placements are refused beyond five units or with unknown fields',
  async () => {
    const w = await world();
    const unit = { title: 'Graphs', position: 110, book: 'Learner 9', adopt: false };
    const many = Array.from({ length: 6 }, (_, i) => ({ section: unit, position: i }));
    assert.equal((await send(w, importBody({ also: many }))).code, 'bad_request');
    const extra = [{ section: unit, position: 0, lesson_id: HASH }];
    assert.equal((await send(w, importBody({ also: extra }))).code, 'bad_request');
    assert.equal(w.content.lessons.size, 0);
  },
);

Deno.test(
  'content-publish: a unit made before the year had books goes only to the main book (A-27)',
  async () => {
    const w = await world();
    const first = await imported(w);
    const subject = w.content.subjects.get('mathematics-year-8')!.id;
    const old = w.content.sections.get(`${subject}/Integers`)!;
    // The other book's lesson of a unit of the same title comes first: it gets a unit of its own.
    const other = await imported(
      w,
      importBody({
        source_key: 'year-8/02-more-integers/2-1-integers-again',
        pack_text: pack('Integers again'),
        section: { title: 'Integers', position: 101, book: 'Learner 9', adopt: false },
      }),
    );
    const own = w.content.sections.get(`${subject}/Integers#Learner 9`)!;
    assert.notEqual(own, old);
    assert.equal(w.content.sections.get(`${subject}/Integers`), old, 'the old unit keeps no book');
    assert.equal(w.content.lessons.get(other.lesson_id)!.sectionId, own);
    assert.equal(w.content.lessons.get(first.lesson_id)!.sectionId, old);
    // The main book takes the old unit over, with its lesson.
    const main = { title: 'Integers', position: 1, book: 'Learner 8', adopt: true };
    await imported(w, importBody({ section: main, pack_hash: 'e'.repeat(64) }));
    assert.equal(w.content.sections.get(`${subject}/Integers#Learner 8`), old);
    assert.ok(!w.content.sections.has(`${subject}/Integers`));
    assert.equal(w.content.lessons.get(first.lesson_id)!.sectionId, old);
    assert.equal(w.content.lessons.get(other.lesson_id)!.sectionId, own);
  },
);

Deno.test(
  'content-publish: a book comes with its sign and only with it; a year without books is as before',
  async () => {
    const w = await world();
    // An older publishing tool sends a book without the sign: refused, nothing written.
    const unsigned = { title: 'Integers', position: 1, book: 'Learner 8' };
    assert.equal((await send(w, importBody({ section: unsigned }))).code, 'bad_request');
    const signedAlso = [{ section: { ...unsigned, adopt: true }, position: 0 }];
    const unsignedAlso = [{ section: unsigned, position: 0 }];
    const mixed = importBody({ section: signedAlso[0]!.section, also: unsignedAlso });
    assert.equal((await send(w, mixed)).code, 'bad_request');
    const bookless = { title: 'Integers', position: 1, adopt: true };
    assert.equal((await send(w, importBody({ section: bookless }))).code, 'bad_request');
    assert.equal(w.content.lessons.size, 0);
    assert.equal(w.content.sections.size, 0);

    // Without books: one unit by title, shared by the lessons of that unit.
    const first = await imported(w);
    const second = await imported(
      w,
      importBody({ source_key: 'year-8/01-integers/1-2-other', pack_text: pack('Other') }),
    );
    const subject = w.content.subjects.get('mathematics-year-8')!.id;
    assert.deepEqual([...w.content.sections.keys()], [`${subject}/Integers`]);
    const unit = w.content.sections.get(`${subject}/Integers`);
    assert.equal(w.content.lessons.get(first.lesson_id)!.sectionId, unit);
    assert.equal(w.content.lessons.get(second.lesson_id)!.sectionId, unit);
  },
);

// Recap items (adr 0112) -------------------------------------------------------------------------

function recapPack(covers: string[]) {
  return JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Recap: factors', kind: 'recap', covers },
    questions: [
      { ref: 'r1', type: 'numeric', stem_md: 'What is 5 + 5?', answer_key: { value: 10 } },
    ],
  });
}

Deno.test(
  'content-publish: a recap item covers the imported lessons it names, and only those',
  async () => {
    const w = await world();
    const lesson = await imported(w);
    const recapKey = 'year-8/01-integers/1-2-recap';
    const notYet = 'year-8/01-integers/l8-1-1b-multiples';
    const recap = await imported(
      w,
      importBody({
        source_key: recapKey,
        pack_text: recapPack([SOURCE, notYet]),
        pack_hash: 'c3'.repeat(32),
        pictures: [],
      }),
    );
    assert.deepEqual(
      w.content.covers.get(recap.lesson_id),
      [lesson.lesson_id],
      'a lesson not imported yet waits',
    );
    assert.equal(
      w.content.covers.has(lesson.lesson_id),
      false,
      'a one-topic lesson covers nothing',
    );
  },
);

Deno.test(
  'content-publish: a pack that covers lessons without being a recap is refused',
  async () => {
    const w = await world();
    const text = JSON.parse(pack());
    text.lesson.covers = [SOURCE];
    const res = await send(w, importBody({ pack_text: JSON.stringify(text) }));
    assert.equal(res.code, 'bad_request');
    assert.equal(w.content.covers.size, 0);
  },
);

Deno.test(
  'content-publish: a lesson a folder owns may share a title with a new one (adr 0112)',
  async () => {
    const w = await world();
    await imported(w);
    const beside = await imported(
      w,
      importBody({ source_key: 'year-8/01-integers/1-1-0a-factors', pack_hash: 'd4'.repeat(32) }),
    );
    assert.equal(beside.created, true);
    assert.equal(w.content.lessons.size, 2);
  },
);

// Question figures (adr 0135) --------------------------------------------------------------------

const FIGURE = {
  kind: 'bricks',
  rule: 'add',
  rows: [[null], ['2', '5']],
};
function figurePack(more: Record<string, unknown> = {}) {
  return JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Bricks', notes_md: '![A factor tree](diagrams/tree.png)' },
    questions: [
      {
        ref: 'q1',
        type: 'numeric',
        stem_md: 'What number goes on top?',
        answer_key: { value: 7 },
        figure: FIGURE,
        solution_figure: { ...FIGURE, rows: [['7'], ['2', '5']] },
        figure_check: { measure: 'brick', row: 0, column: 0 },
        ...more,
      },
    ],
  });
}

Deno.test('content-publish: a figure is stored drawn, with its source beside the key', async () => {
  const w = await world();
  w.content.features.add('question_figures');
  await imported(w, importBody({ pack_text: figurePack() }));
  const [first] = w.content.lastQuestions as unknown as Record<string, unknown>[];
  assert.deepEqual(first?.figure, { v: 1, figure: { kind: 'bricks', rows: FIGURE.rows } });
  assert.deepEqual(first?.solution_figure, {
    v: 1,
    figure: { kind: 'bricks', rows: [['7'], ['2', '5']] },
  });
  assert.deepEqual((first?.figure_source as Record<string, unknown>).figure, FIGURE);
  assert.equal('figure_check' in first!, false, 'the check is only in the source');
  // The same through an update, and a pack without the figure sends none.
  await imported(w, importBody({ pack_text: figurePack(), pack_hash: 'e'.repeat(64) }));
  assert.ok((w.content.lastQuestions[0] as unknown as Record<string, unknown>).figure_source);
  await imported(w, importBody({ pack_hash: 'd'.repeat(64) }));
  for (const q of w.content.lastQuestions) assert.equal('figure' in q, false);
});

Deno.test(
  'content-publish: a figure that gives the answer away is refused, and nothing is written',
  async () => {
    const w = await world();
    w.content.features.add('question_figures');
    const bad = [
      { figure: { ...FIGURE, rows: [['7'], ['2', '5']] } },
      { figure: { ...FIGURE, note: 'seven' } },
      { figure_check: undefined },
      { figure: { ...FIGURE, rows: [[null], ['2', '<b>5</b>']] } },
    ];
    for (const more of bad) {
      const res = await send(w, importBody({ pack_text: figurePack(more) }));
      assert.equal(res.code, 'bad_request', JSON.stringify(more));
    }
    assert.equal(w.content.lessons.size, 0);
  },
);

Deno.test(
  'content-publish: while the switch is off a pack with a figure is refused by name',
  async () => {
    const w = await world();
    const more = [{}, { figure: undefined, figure_check: undefined }];
    for (const m of more) {
      const res = await send(w, importBody({ pack_text: figurePack(m) }));
      assert.equal(res.code, 'feature_off');
      assert.match(res.body.error.message, /feature\.question_figures is off/);
    }
    assert.equal(w.content.lessons.size, 0, 'nothing was written');
    assert.equal((await send(w, importBody())).status, 200, 'a pack without one is imported');
  },
);

Deno.test('content-publish: a sketch is drawn anew at random each time it is stored', async () => {
  const w = await world();
  w.content.features.add('question_figures');
  const sectors = [
    { name: 'Tea', value: 150, show: 'angle' },
    { name: 'Juice', value: 120, text: 'x' },
    { name: 'Milk', value: 90, show: 'angle' },
  ];
  const sketch = {
    answer_key: { value: 120 },
    figure: { kind: 'pie', scale: 'sketch', sectors },
    solution_figure: undefined,
    figure_check: { measure: 'sector_angle', of: 'Juice' },
  };
  const seen = new Set<number>();
  for (let i = 0; i < 12; i++) {
    await imported(w, importBody({ pack_text: figurePack(sketch) }));
    const [q] = w.content.lastQuestions as unknown as {
      figure: { figure: { sectors: { sweep: number }[] } };
    }[];
    const sweep = q!.figure.figure.sectors[1]!.sweep;
    assert.ok(Math.abs(sweep - 120) >= 9.8, `drawn ${sweep}`);
    seen.add(sweep);
  }
  assert.ok(seen.size > 6, 'not the same picture each time');
});
