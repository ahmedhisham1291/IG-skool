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

  it("takes a unit's book and the other units a lesson is also shown in (W181)", () => {
    const unit = { title: 'Graphs', position: 110, book: 'Learner 9', adopt: false };
    const body = {
      kind: 'import',
      source_key: 'year-8/11-graphs/11-1-functions',
      school_year: 8,
      subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
      section: { title: 'Graphs', position: 11, book: 'Learner 8', adopt: true },
      also: [{ section: unit, position: 0 }],
      position: 0,
      pack_hash: HASH,
      pack_text: '{}',
      pictures: [],
    };
    expect(contentPublishRequest.safeParse(body).success).toBe(true);
    const many = {
      ...body,
      also: Array.from({ length: 6 }, (_, i) => ({ section: unit, position: i })),
    };
    expect(contentPublishRequest.safeParse(many).success).toBe(false);
    const noTitle = { ...body, section: { ...body.section, book: ' ' } };
    expect(contentPublishRequest.safeParse(noTitle).success).toBe(false);
    const extra = { ...body, also: [{ section: { ...unit, colour: 'red' }, position: 0 }] };
    expect(contentPublishRequest.safeParse(extra).success).toBe(false);
  });

  it('takes the main-book sign with a book only, never one without the other (A-27)', () => {
    const body = {
      kind: 'import',
      source_key: 'year-8/11-graphs/11-1-functions',
      school_year: 8,
      subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
      section: { title: 'Graphs', position: 11, book: 'Learner 8' },
      position: 0,
      pack_hash: HASH,
      pack_text: '{}',
      pictures: [],
    };
    const parse = (section: object) => contentPublishRequest.safeParse({ ...body, section });
    expect(parse(body.section).success).toBe(false);
    expect(parse({ ...body.section, adopt: 'yes' }).success).toBe(false);
    expect(parse({ title: 'Graphs', position: 11, adopt: false }).success).toBe(false);
    expect(parse({ title: 'Graphs', position: 11 }).success).toBe(true);
    expect(parse({ ...body.section, adopt: true }).success).toBe(true);
    const unsignedAlso = { ...body, section: { ...body.section, adopt: true } };
    const also = [{ section: { title: 'Graphs', position: 110, book: 'Learner 9' }, position: 0 }];
    expect(contentPublishRequest.safeParse({ ...unsignedAlso, also }).success).toBe(false);
  });
});
