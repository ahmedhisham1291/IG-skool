// The project side: the content-publish function of a Supabase project, called with the key of
// this run, and the Mux direct upload. Answers are checked with the shared schemas. No address,
// key or upload URL is ever printed.
import { readFile } from 'node:fs/promises';
import { contentPublishResponse } from '@ig-skool/shared';

export class ProjectError extends Error {
  constructor(code, message) {
    super(`${code}: ${message}`);
    this.code = code;
  }
}

export class FunctionProject {
  constructor({ url, key, fetchFn = fetch }) {
    this.endpoint = `${url.replace(/\/+$/, '')}/functions/v1/content-publish`;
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

  /** PUTs the file to a Mux direct upload URL. */
  async upload(uploadUrl, file) {
    const res = await this.fetch(uploadUrl, {
      method: 'PUT',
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
    this.calls = [];
    this.uploads = [];
    this.n = 0;
  }

  async call(body) {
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
            .map((k) => ({ ...this.rows.get(k) })),
        };
      case 'import': {
        const created = !row;
        const next = row ?? {
          source_key: body.source_key,
          lesson_id: id(),
          video_hash: null,
          captions_hash: null,
          lesson_status: 'draft',
          video: null,
        };
        this.rows.set(body.source_key, { ...next, pack_hash: body.pack_hash });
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
      case 'captions': {
        const r = need();
        Object.assign(r, { captions_hash: body.captions_hash, video: { ...r.video, tracks: 1 } });
        return { kind: 'captions', lesson_id: r.lesson_id, track_id: 'track1' };
      }
      default: {
        const r = need();
        r.lesson_status = body.kind === 'publish' ? 'published' : 'draft';
        return { kind: body.kind, lesson_id: r.lesson_id, status: r.lesson_status };
      }
    }
  }

  async upload(_url, file) {
    this.uploads.push(file);
  }
}
