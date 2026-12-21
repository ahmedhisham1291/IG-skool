// In-memory VideoStore and CaptionFiles for the video tests, with a mocked Mux client and a real
// RS256 signer on a key made for the test run. LEARN.lesson1 has a ready video; LEARN.lesson2
// (a draft) has one too; NEW_LESSON exists without a video.
import { generateKeyPairSync } from 'node:crypto';
import type { TextTrack } from '@ig-skool/shared';
import { MockMuxClient } from '../mux.ts';
import { MuxSigner } from '../mux_crypto.ts';
import {
  EMPTY_VIDEO,
  type CaptionFiles,
  type VideoDeps,
  type VideoMatch,
  type VideoPatch,
  type VideoRecord,
  type VideoStore,
} from '../video_ports.ts';
import { LEARN } from './fake_learning.ts';

export const NEW_LESSON = '50000000-0000-4000-8000-0000000000a1';
export const SIGNING_KEY_ID = 'testkey1';
export const WEBHOOK_SECRET = 'test-webhook-secret';

export class FakeVideoStore implements VideoStore, CaptionFiles {
  lessons = new Set<string>([LEARN.lesson1, LEARN.lesson2, NEW_LESSON]);
  rows = new Map<string, VideoRecord>([
    [LEARN.lesson1, ready(LEARN.lesson1, 'upl1', 'asset1', 'play1', 600)],
    [LEARN.lesson2, ready(LEARN.lesson2, 'upl2', 'asset2', 'play2', 300)],
  ]);
  /** Files in the captions bucket. */
  files = new Set<string>();
  signed: { path: string; expiresInS: number }[] = [];

  lessonExists(lessonId: string) {
    return Promise.resolve(this.lessons.has(lessonId));
  }
  #find(pred: (r: VideoRecord) => boolean): Promise<VideoRecord | null> {
    const row = [...this.rows.values()].find(pred);
    return Promise.resolve(row ? structuredClone(row) : null);
  }
  getVideo(lessonId: string) {
    return this.#find((r) => r.lesson_id === lessonId);
  }
  findByUpload(uploadId: string) {
    return this.#find((r) => r.mux_upload_id === uploadId || r.next_upload_id === uploadId);
  }
  findByAsset(assetId: string) {
    return this.#find((r) => r.mux_asset_id === assetId || r.next_asset_id === assetId);
  }
  findByTrack(trackId: string) {
    return this.#find((r) => r.text_tracks.some((t) => t.id === trackId));
  }
  insertVideo(row: VideoRecord) {
    if (this.rows.has(row.lesson_id)) return Promise.resolve(false);
    this.rows.set(row.lesson_id, structuredClone(row));
    return Promise.resolve(true);
  }
  /** Runs once, just before the next update: another writer that gets in between (W40 tests). */
  beforeUpdate: (() => Promise<void>) | null = null;

  async updateVideo(lessonId: string, match: VideoMatch, patch: VideoPatch): Promise<boolean> {
    const between = this.beforeUpdate;
    this.beforeUpdate = null;
    if (between) await between();
    return this.applyUpdate(lessonId, match, patch);
  }

  private applyUpdate(lessonId: string, match: VideoMatch, patch: VideoPatch) {
    const row = this.rows.get(lessonId);
    if (!row) return false;
    for (const [key, value] of Object.entries(match))
      if (row[key as keyof VideoMatch] !== value) return false;
    this.rows.set(lessonId, { ...row, ...structuredClone(patch) });
    return true;
  }
  waitingUploads(startedBefore: string, limit: number) {
    const waits = (r: VideoRecord) =>
      (r.status === 'uploading' && r.mux_upload_id !== null) ||
      (r.next_status === 'uploading' && r.next_upload_id !== null);
    const rows = [...this.rows.values()]
      .filter(
        (r) => r.upload_started_at !== null && r.upload_started_at < startedBefore && waits(r),
      )
      .sort((a, b) => (a.upload_started_at ?? '').localeCompare(b.upload_started_at ?? ''));
    return Promise.resolve(structuredClone(rows.slice(0, limit)));
  }
  signedUrl(path: string, expiresInS: number) {
    this.signed.push({ path, expiresInS });
    return Promise.resolve(
      this.files.has(path) ? `https://storage.example.com/sign/captions/${path}?t=x` : null,
    );
  }
}

export function ready(
  lessonId: string,
  upload: string,
  asset: string,
  playback: string,
  duration: number,
  tracks: TextTrack[] = [],
): VideoRecord {
  return {
    lesson_id: lessonId,
    ...EMPTY_VIDEO,
    mux_upload_id: upload,
    mux_asset_id: asset,
    mux_playback_id: playback,
    duration_s: duration,
    status: 'ready',
    text_tracks: tracks,
  };
}

/** An RSA key pair as Mux hands it out: base64 of a PKCS#1 PEM. Made fresh for each test run. */
export function testSigningKey(): { privateKeyBase64: string; publicKeyPem: string } {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });
  return { privateKeyBase64: btoa(privateKey), publicKeyPem: publicKey };
}

let key: ReturnType<typeof testSigningKey> | null = null;

export function sharedTestKey(): ReturnType<typeof testSigningKey> {
  key ??= testSigningKey();
  return key;
}

export interface VideoEnv {
  store: FakeVideoStore;
  mux: MockMuxClient;
  deps: VideoDeps;
}

export function setupVideo(options: { mux?: boolean } = {}): VideoEnv {
  const store = new FakeVideoStore();
  const mux = new MockMuxClient();
  const on = options.mux !== false;
  return {
    store,
    mux,
    deps: {
      videos: store,
      captions: store,
      mux: on ? mux : null,
      signer: on ? new MuxSigner(SIGNING_KEY_ID, sharedTestKey().privateKeyBase64) : null,
      webhookSecret: on ? WEBHOOK_SECRET : null,
      uploadCorsOrigin: 'https://panel.example.com',
    },
  };
}
