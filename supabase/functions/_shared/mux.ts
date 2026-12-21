// The Mux Video API behind one small interface: the REST API with basic auth in production, a
// mock in tests. Only the calls the video functions make.
import type { MuxEnv } from './env.ts';
import { refusalType, ServiceRefusal } from './log_safe.ts';
import { type AssetState, assetState } from './mux_asset.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export interface NewUpload {
  /** Ties the asset back to the lesson: `igskool:lesson:<lesson id>`. */
  passthrough: string;
  corsOrigin: string;
  timeoutS: number;
}

export interface NewTextTrack {
  url: string;
  languageCode: string;
  name: string;
  closedCaptions: boolean;
  passthrough: string;
}

/** A direct upload as Mux holds it now (E-13). */
export interface UploadState {
  /** `waiting`, `asset_created`, `errored`, `cancelled`, `timed_out`, or UPLOAD_NOT_FOUND. */
  status: string;
  /** Set once the status is `asset_created`. */
  assetId: string | null;
}

/**
 * The state of an upload Mux does not know (it answers 404), as after a change of its
 * environment or tokens: a dead upload with no asset.
 */
export const UPLOAD_NOT_FOUND = 'not_found';

export interface MuxClient {
  /** A direct upload whose asset gets a signed playback id only. */
  createUpload(upload: NewUpload): Promise<{ id: string; url: string }>;
  /** Mux refuses it (403) once the upload has left `waiting`. */
  cancelUpload(uploadId: string): Promise<void>;
  /** A 404 is UPLOAD_NOT_FOUND; every other refusal or failure throws. */
  uploadState(uploadId: string): Promise<UploadState>;
  /** The asset as Mux holds it now; null when Mux does not know it (404). */
  assetState(assetId: string): Promise<AssetState | null>;
  deleteAsset(assetId: string): Promise<void>;
  createTextTrack(assetId: string, track: NewTextTrack): Promise<{ id: string; status: string }>;
  deleteTrack(assetId: string, trackId: string): Promise<void>;
  /** The asset's text tracks as Mux holds them now: track id to status (W49). */
  textTracks(assetId: string): Promise<Map<string, string>>;
}

const API = 'https://api.mux.com/video/v1';

/** A refused Mux call; logged as `mux.<call>`, its status and Mux's `error.type` (log_safe.ts). */
export class MuxApiError extends ServiceRefusal {
  constructor(status: number, what: string, type?: unknown) {
    super(`mux.${what.replaceAll(' ', '_')}`, status, type);
    this.name = 'MuxApiError';
  }
}

/** Mux answers a refusal with `{ error: { type, messages } }`; only the type is read. */
const muxErrorType = (body: Record<string, unknown>): unknown =>
  (body.error as { type?: unknown } | null | undefined)?.type;

export class MuxRestClient implements MuxClient {
  readonly #auth: string;
  readonly #fetch: FetchFn;

  constructor(
    env: Pick<MuxEnv, 'tokenId' | 'tokenSecret'>,
    fetchFn: FetchFn = fetch,
    timeLimitMs: number = TIME_LIMIT_MS.mux,
  ) {
    this.#auth = `Basic ${btoa(`${env.tokenId}:${env.tokenSecret}`)}`;
    this.#fetch = withTimeLimit(fetchFn, timeLimitMs);
  }

  async #call(
    what: string,
    method: string,
    path: string,
    body?: unknown,
  ): Promise<Record<string, unknown>> {
    const res = await this.#fetch(`${API}${path}`, {
      method,
      headers: { authorization: this.#auth, 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) throw new MuxApiError(res.status, what, await refusalType(res, muxErrorType));
    if (res.status === 204) return {};
    const json = (await res.json()) as { data?: Record<string, unknown> };
    return json.data ?? {};
  }

  async createUpload(upload: NewUpload): Promise<{ id: string; url: string }> {
    const data = await this.#call('create upload', 'POST', '/uploads', {
      cors_origin: upload.corsOrigin,
      timeout: upload.timeoutS,
      new_asset_settings: {
        playback_policies: ['signed'],
        passthrough: upload.passthrough,
      },
    });
    if (typeof data.id !== 'string' || typeof data.url !== 'string')
      throw new Error('Mux create upload answered without an id or url');
    return { id: data.id, url: data.url };
  }

  async cancelUpload(uploadId: string): Promise<void> {
    await this.#call('cancel upload', 'PUT', `/uploads/${encodeURIComponent(uploadId)}/cancel`);
  }

  async uploadState(uploadId: string): Promise<UploadState> {
    let data: Record<string, unknown>;
    try {
      data = await this.#call('get upload', 'GET', `/uploads/${encodeURIComponent(uploadId)}`);
    } catch (error) {
      if (error instanceof MuxApiError && error.status === 404)
        return { status: UPLOAD_NOT_FOUND, assetId: null };
      throw error;
    }
    if (typeof data.status !== 'string')
      throw new Error('Mux get upload answered without a status');
    return {
      status: data.status,
      assetId: typeof data.asset_id === 'string' ? data.asset_id : null,
    };
  }

  async assetState(assetId: string): Promise<AssetState | null> {
    let data: Record<string, unknown>;
    try {
      data = await this.#call('get asset', 'GET', `/assets/${encodeURIComponent(assetId)}`);
    } catch (error) {
      if (error instanceof MuxApiError && error.status === 404) return null;
      throw error;
    }
    const parsed = assetState.safeParse(data);
    if (!parsed.success) throw new Error('Mux get asset answered without an id or status');
    return parsed.data;
  }

  async deleteAsset(assetId: string): Promise<void> {
    try {
      await this.#call('delete asset', 'DELETE', `/assets/${encodeURIComponent(assetId)}`);
    } catch (error) {
      if (!(error instanceof MuxApiError && error.status === 404)) throw error;
    }
  }

  async createTextTrack(
    assetId: string,
    track: NewTextTrack,
  ): Promise<{ id: string; status: string }> {
    const data = await this.#call(
      'create track',
      'POST',
      `/assets/${encodeURIComponent(assetId)}/tracks`,
      {
        url: track.url,
        type: 'text',
        text_type: 'subtitles',
        language_code: track.languageCode,
        name: track.name,
        closed_captions: track.closedCaptions,
        passthrough: track.passthrough,
      },
    );
    if (typeof data.id !== 'string') throw new Error('Mux create track answered without an id');
    return { id: data.id, status: typeof data.status === 'string' ? data.status : 'preparing' };
  }

  async deleteTrack(assetId: string, trackId: string): Promise<void> {
    try {
      await this.#call(
        'delete track',
        'DELETE',
        `/assets/${encodeURIComponent(assetId)}/tracks/${encodeURIComponent(trackId)}`,
      );
    } catch (error) {
      if (!(error instanceof MuxApiError && error.status === 404)) throw error;
    }
  }

  async textTracks(assetId: string): Promise<Map<string, string>> {
    const data = await this.#call('get asset', 'GET', `/assets/${encodeURIComponent(assetId)}`);
    const tracks = Array.isArray(data.tracks) ? (data.tracks as Record<string, unknown>[]) : [];
    const found = new Map<string, string>();
    for (const t of tracks) {
      if (t.type === 'text' && typeof t.id === 'string')
        found.set(t.id, typeof t.status === 'string' ? t.status : 'preparing');
    }
    return found;
  }
}

/** Records every call; ids are predictable (`upload-1`, `track-1`, ...). */
export class MockMuxClient implements MuxClient {
  readonly uploads: (NewUpload & { id: string })[] = [];
  readonly cancelledUploads: string[] = [];
  readonly deletedAssets: string[] = [];
  readonly tracks: (NewTextTrack & { id: string; assetId: string })[] = [];
  readonly deletedTracks: { assetId: string; trackId: string }[] = [];
  /** What Mux says of a track it has; `preparing` when not set. */
  readonly trackStates = new Map<string, string>();
  /** Tracks Mux has lost, as if the add had failed on Mux's side. */
  readonly lostTracks = new Set<string>();
  /** Set to make every call fail, as when Mux is down. */
  failing = false;
  /** What Mux says of an upload; `waiting` (or `cancelled` once cancelled) when not set. */
  readonly uploadStates = new Map<string, UploadState>();
  /** Uploads Mux no longer knows, as after a change of its environment or tokens. */
  readonly forgottenUploads = new Set<string>();
  /** Every upload id asked about, in order. */
  readonly askedUploads: string[] = [];
  /** What Mux says of an asset; `preparing` when not set. */
  readonly assetStates = new Map<string, AssetState>();
  /** Assets Mux no longer knows, as after someone deleted them there. */
  readonly goneAssets = new Set<string>();
  /** Every asset id asked about, in order. */
  readonly askedAssets: string[] = [];
  /** Set to make only the creation of a text track fail. */
  failingTrackCreate = false;
  #n = 0;

  #check(): void {
    if (this.failing) throw new MuxApiError(503, 'mock');
  }

  createUpload(upload: NewUpload) {
    this.#check();
    const id = `upload${++this.#n}`;
    this.uploads.push({ ...upload, id });
    return Promise.resolve({ id, url: `https://storage.example.com/upload/${id}` });
  }
  cancelUpload(uploadId: string) {
    this.#check();
    const known = this.uploadStates.get(uploadId);
    if (known && known.status !== 'waiting') throw new MuxApiError(403, 'cancel upload');
    this.cancelledUploads.push(uploadId);
    this.uploadStates.set(uploadId, { status: 'cancelled', assetId: null });
    return Promise.resolve();
  }
  /** As Mux: an id it never gave out, or has forgotten, is not found. */
  uploadState(uploadId: string): Promise<UploadState> {
    this.#check();
    this.askedUploads.push(uploadId);
    const known = this.uploadStates.has(uploadId) || this.uploads.some((u) => u.id === uploadId);
    if (!known || this.forgottenUploads.has(uploadId))
      return Promise.resolve({ status: UPLOAD_NOT_FOUND, assetId: null });
    return Promise.resolve(this.uploadStates.get(uploadId) ?? { status: 'waiting', assetId: null });
  }
  assetState(assetId: string): Promise<AssetState | null> {
    this.#check();
    this.askedAssets.push(assetId);
    if (this.goneAssets.has(assetId)) return Promise.resolve(null);
    return Promise.resolve(this.assetStates.get(assetId) ?? { id: assetId, status: 'preparing' });
  }
  deleteAsset(assetId: string) {
    this.#check();
    this.deletedAssets.push(assetId);
    return Promise.resolve();
  }
  createTextTrack(assetId: string, track: NewTextTrack) {
    this.#check();
    if (this.failingTrackCreate) throw new MuxApiError(503, 'mock');
    const id = `track${++this.#n}`;
    this.tracks.push({ ...track, id, assetId });
    return Promise.resolve({ id, status: 'preparing' });
  }
  deleteTrack(assetId: string, trackId: string) {
    this.#check();
    this.deletedTracks.push({ assetId, trackId });
    return Promise.resolve();
  }
  textTracks(assetId: string) {
    this.#check();
    const gone = new Set(this.deletedTracks.map((d) => d.trackId));
    const found = new Map<string, string>();
    for (const t of this.tracks) {
      if (t.assetId === assetId && !gone.has(t.id) && !this.lostTracks.has(t.id))
        found.set(t.id, this.trackStates.get(t.id) ?? 'preparing');
    }
    return Promise.resolve(found);
  }
}
