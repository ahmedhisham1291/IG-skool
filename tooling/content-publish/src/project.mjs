// The project side: the content-publish function of a Supabase project, called with the key of
// this run, and the Mux direct upload. Answers are checked with the shared schemas. No address,
// key or upload URL is ever printed.
import { readFile } from 'node:fs/promises';
import { contentPublishRequest, contentPublishResponse } from '@ig-skool/shared';
import { checkedUrl } from './provided.mjs';

/** Mux direct uploads are served from mux.com hosts. */
export const MUX_UPLOAD_HOST = /^https:\/\/([a-z0-9-]+\.)*mux\.com\//;

export class ProjectError extends Error {
  constructor(code, message) {
    super(`${code}: ${message}`);
    this.code = code;
  }
}

export class FunctionProject {
  constructor({ url, key, fetchFn = fetch }) {
    this.endpoint = `${url.replace(/\/+$/, '')}/functions/v1/content-publish`;
    /** The project's own host: kept recordings are read from and written to it only. */
    this.storageHost = new URL(url).host;
    this.key = key;
    this.fetch = fetchFn;
  }

  async call(body) {
    const res = await this.fetch(this.endpoint, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.key}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    let json = null;
    try {
      json = await res.json();
    } catch {
      throw new ProjectError(
        `http_${res.status}`,
        'the function did not answer JSON (is content-publish deployed?)',
      );
    }
    if (json?.error)
      throw new ProjectError(json.error.code ?? `http_${res.status}`, json.error.message ?? '');
    return contentPublishResponse.parse(json.data);
  }

  /** PUTs the file to the Mux direct upload URL the function issued for this run. */
  async upload(uploadUrl, file) {
    const res = await this.fetch(checkedUrl(uploadUrl, MUX_UPLOAD_HOST, 'video.upload'), {
      method: 'PUT',
      redirect: 'error',
      headers: { 'content-type': 'video/mp4' },
      body: await readFile(file),
    });
    if (!res.ok) throw new ProjectError(`upload_http_${res.status}`, 'Mux refused the upload');
  }
}

/** In memory, for tests and the dry run: videos turn ready at once. */
export class MockProject {
  constructor({ videoEnabled = true } = {}) {
    this.videoEnabled = videoEnabled;
    this.rows = new Map();
    /** Subjects made by imports, by slug: { year, title, position }, as the server keeps them. */
    this.subjects = new Map();
    /** Where each imported lesson was put: its unit and the other units it is shown in (W181). */
    this.places = new Map();
    /** Unit tests by unit key: { assessment_id, test_hash, published, request }. */
    this.unitTests = new Map();
    /** Units whose lessons are not all published (publish waits), by unit key: the count. */
    this.unitWaiting = new Map();
    /** The test_hash last live, by unit key (content_unit_tests.published_test_hash). */
    this.unitPublished = new Map();
    /** Unit keys whose section or subject staff hid after it was live (ever_published). */
    this.hiddenUnits = new Set();
    this.calls = [];
    this.uploads = [];
    /** Recordings kept, by `<key>/<hash>`, and handed over, by key: { hash, url }. */
    this.kept = new Set();
    this.handovers = new Map();
    /** The pack and video hashes last published, by key (content_sources.published_*_hash). */
    this.published = new Map();
    this.storageHost = 'kept.example.com';
    this.n = 0;
  }

  unitTest(body, id) {
    const known = this.unitTests.get(body.unit_key);
    const changed = known?.test_hash !== body.test_hash;
    const next = known ?? { assessment_id: id(), published: false };
    const waiting = this.unitWaiting.get(body.unit_key) ?? 0;
    // Like publish_unit_test: a hidden test whose file is the one last live stays hidden.
    const keptHidden =
      body.publish &&
      waiting === 0 &&
      !next.published &&
      this.unitPublished.get(body.unit_key) === body.test_hash;
    const published = next.published || (body.publish && waiting === 0 && !keptHidden);
    if (published && body.publish) this.unitPublished.set(body.unit_key, body.test_hash);
    // Imported without its marker: no longer withdrawn (adr 0129).
    this.unitTests.set(body.unit_key, {
      assessment_id: next.assessment_id,
      withdrawn: null,
      test_hash: body.test_hash,
      published,
      request: body,
    });
    return {
      kind: 'unit_test',
      assessment_id: next.assessment_id,
      created: !known,
      changed,
      published,
      lessons_waiting: body.publish ? waiting : 0,
      kept_hidden: keptHidden,
    };
  }

  async call(body) {
    // Like the function: a request its strict schema refuses changes nothing.
    if (!contentPublishRequest.safeParse(body).success)
      throw new ProjectError('bad_request', 'The request is not valid.');
    this.calls.push(body.kind);
    const id = () => `00000000-0000-4000-8000-${String(++this.n).padStart(12, '0')}`;
    const row = this.rows.get(body.source_key);
    const need = () => {
      if (!row) throw new ProjectError('not_found', 'not imported');
      return row;
    };
    switch (body.kind) {
      case 'state':
        return {
          kind: 'state',
          video_enabled: this.videoEnabled,
          sources: body.sources
            .filter((k) => this.rows.has(k))
            .map((k) => ({ ...this.rows.get(k), published_current: this.publishedIsCurrent(k) })),
        };
      case 'unit_test_state':
        return {
          kind: 'unit_test_state',
          units: body.units
            .filter((k) => this.unitTests.has(k))
            .map((k) => {
              const { request: _request, ...state } = this.unitTests.get(k);
              return { unit_key: k, ...state };
            }),
        };
      case 'unit_test':
        return this.unitTest(body, id);
      case 'unit_test_withdraw': {
        const test = this.unitTests.get(body.unit_key);
        if (!test) throw new ProjectError('not_found', 'not imported');
        Object.assign(test, { published: false, withdrawn: body.withdrawn });
        this.unitPublished.delete(body.unit_key);
        return { kind: 'unit_test_withdraw', assessment_id: test.assessment_id, changed: true };
      }
      case 'withdraw': {
        const r = need();
        Object.assign(r, { lesson_status: 'draft', withdrawn: body.withdrawn });
        this.published.delete(body.source_key);
        return { kind: 'withdraw', lesson_id: r.lesson_id, changed: true };
      }
      case 'import': {
        const subject = this.subjects.get(body.subject.slug);
        if (subject && subject.year !== body.school_year)
          throw new ProjectError('conflict', 'The subject slug belongs to another year.');
        if (!subject)
          this.subjects.set(body.subject.slug, {
            year: body.school_year,
            title: body.subject.title,
            position: body.subject.position ?? this.subjects.size + 1,
          });
        const created = !row;
        const next = row ?? {
          source_key: body.source_key,
          lesson_id: id(),
          video_hash: null,
          captions_hash: null,
          lesson_status: 'draft',
          video: null,
        };
        this.rows.set(body.source_key, { ...next, pack_hash: body.pack_hash, withdrawn: null });
        this.places.set(body.source_key, {
          section: body.section,
          position: body.position,
          also: body.also ?? [],
        });
        return { kind: 'import', lesson_id: next.lesson_id, created };
      }
      case 'video': {
        if (!this.videoEnabled) throw new ProjectError('not_configured', 'Video is not set up.');
        const r = need();
        return {
          kind: 'video',
          lesson_id: r.lesson_id,
          upload_id: `up${++this.n}`,
          upload_url: 'https://upload.example.com/x',
          replacing: r.video !== null,
        };
      }
      case 'video_done': {
        const r = need();
        Object.assign(r, {
          video_hash: body.video_hash,
          captions_hash: null,
          video: { status: 'ready', replacing: false, tracks: 0, source: 'pipeline' },
        });
        return { kind: 'video_done', lesson_id: r.lesson_id };
      }
      case 'tracks': {
        // Like the server: a pipeline video keeps no (English) track; others are kept, settled.
        const r = need();
        const removed = r.video?.source === 'pipeline' ? r.video.tracks : 0;
        if (r.video) r.video = { ...r.video, tracks: r.video.tracks - removed };
        const kept = Array.from({ length: r.video?.tracks ?? 0 }, () => ({
          name: 'English',
          status: 'ready',
          tries: 1,
          error_message: null,
        }));
        return {
          kind: 'tracks',
          lesson_id: r.lesson_id,
          outcome: 'settled',
          removed,
          tracks: kept,
        };
      }
      case 'narration':
        return {
          kind: 'narration',
          items: body.items.map((i) => ({
            ...i,
            cached_url: this.kept.has(`${i.source_key}/${i.narration_hash}`)
              ? 'https://kept.example.com/a.mp3'
              : null,
            handover:
              this.handovers.get(i.source_key)?.hash === i.narration_hash
                ? { url: this.handovers.get(i.source_key).url, edits: [] }
                : null,
            kept_any: [...this.kept].some((k) => k.startsWith(`${i.source_key}/`)),
            handover_out_of_date: Boolean(
              this.handovers.get(i.source_key) &&
              this.handovers.get(i.source_key).hash !== i.narration_hash,
            ),
          })),
        };
      case 'narration_upload':
        return { kind: 'narration_upload', upload_url: 'https://kept.example.com/upload' };
      case 'narration_cached':
        this.kept.add(`${body.source_key}/${body.narration_hash}`);
        this.handovers.delete(body.source_key);
        return { kind: 'narration_cached', source_key: body.source_key };
      default: {
        const r = need();
        const outcome = body.kind === 'publish' ? this.publish(r) : 'unpublished';
        if (outcome === 'unpublished') r.lesson_status = 'draft';
        const unit = r.source_key.split('/').slice(0, 2).join('/');
        return {
          kind: body.kind,
          lesson_id: r.lesson_id,
          status: r.lesson_status,
          outcome,
          unit_hidden: outcome === 'published' && this.hiddenUnits.has(unit),
        };
      }
    }
  }

  async upload(_url, file) {
    this.uploads.push(file);
  }

  publishedIsCurrent(key) {
    const r = this.rows.get(key);
    const last = this.published.get(key);
    return Boolean(last?.pack) && last.pack === r.pack_hash && last.video === r.video_hash;
  }

  /** Like publish_content_lesson: a hidden lesson whose hashes are the published ones stays hidden. */
  publish(r) {
    if (r.withdrawn) return 'withdrawn';
    if (r.lesson_status === 'draft' && this.publishedIsCurrent(r.source_key)) return 'kept_hidden';
    r.lesson_status = 'published';
    this.published.set(r.source_key, { pack: r.pack_hash, video: r.video_hash });
    return 'published';
  }
}
