import { describe, expect, it } from 'vitest';
import { contentPublishRequest, contentSourceKeySchema } from './content-publish.ts';

const KEY = 'year-8/01-integers/1-1-factors-multiples-primes';
const HASH = 'a'.repeat(64);

describe('content-publish requests', () => {
  it('accepts a lesson folder key and refuses anything else', () => {
    expect(contentSourceKeySchema.safeParse(KEY).success).toBe(true);
    for (const bad of ['year-6/a/b', 'year-8/a', 'year-8/../b/c', 'year-8/A/b', `${KEY}/x`]) {
      expect(contentSourceKeySchema.safeParse(bad).success).toBe(false);
    }
  });

  it('accepts each kind and refuses unknown fields', () => {
    const good = [
      { kind: 'state', sources: [KEY] },
      {
        kind: 'import',
        source_key: KEY,
        school_year: 8,
        subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
        section: { title: 'Integers', position: 1 },
        position: 0,
        pack_hash: HASH,
        pack_text: '{}',
        pictures: [{ file: 'tree.png', data_base64: 'iVBORw0KGgo=' }],
      },
      { kind: 'video', source_key: KEY },
      { kind: 'video_done', source_key: KEY, upload_id: 'Upload1', video_hash: HASH },
      { kind: 'tracks', source_key: KEY },
      { kind: 'publish', source_key: KEY },
      { kind: 'unpublish', source_key: KEY },
    ];
    for (const body of good) expect(contentPublishRequest.safeParse(body).success).toBe(true);
    for (const body of [
      { kind: 'publish', source_key: KEY, lesson_id: HASH },
      { kind: 'video_done', source_key: KEY, upload_id: '../x', video_hash: HASH },
      { kind: 'tracks', source_key: KEY, vtt: 'WEBVTT\n\n' },
      { kind: 'captions', source_key: KEY, vtt: 'WEBVTT\n\n', captions_hash: HASH },
      { kind: 'state', sources: [] },
      { kind: 'drop_everything' },
    ]) {
      expect(contentPublishRequest.safeParse(body).success).toBe(false);
    }
  });

  it('takes a subject position only as a whole number (an extra course of a year)', () => {
    const body = {
      kind: 'import',
      source_key: 'year-9/20-bridging-algebra/b1-1-expressions',
      school_year: 9,
      subject: { slug: 'bridging-to-year-10', title: 'Bridging to Year 10', position: 2 },
      section: { title: 'Bridging algebra', position: 20 },
      position: 0,
      pack_hash: HASH,
      pack_text: '{}',
      pictures: [],
    };
    expect(contentPublishRequest.safeParse(body).success).toBe(true);
    const bad = { ...body, subject: { ...body.subject, position: -1 } };
    expect(contentPublishRequest.safeParse(bad).success).toBe(false);
  });
});
