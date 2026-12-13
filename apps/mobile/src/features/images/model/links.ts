// Pure parts of the picture links: their query keys and when they are renewed.
import { IMAGE_LINK_SECONDS, type ImageUrlRequest, type ImageUrlResponse } from '@ig-skool/shared';

export const imageKeys = {
  all: ['images'] as const,
  of: (request: ImageUrlRequest | null) =>
    [
      'images',
      request?.kind ?? 'none',
      request ? (request.kind === 'lesson' ? request.lesson_id : request.attempt_id) : '',
    ] as const,
};

/** Refresh a minute before the links stop working. */
export const IMAGE_REFRESH_MS = (IMAGE_LINK_SECONDS - 60) * 1000;

/** When the links in `initial` were handed out, by the expiry the server gave. */
export function issuedAt(initial: ImageUrlResponse): number {
  return Date.parse(initial.expires_at) - IMAGE_LINK_SECONDS * 1000;
}

export interface ImageLinks {
  /** The current link of a picture, or null while there is none. */
  url: (ref: string) => string | null;
  /** Asks for fresh links, such as after a picture failed to load. */
  refresh: () => void;
  loading: boolean;
  failed: boolean;
}
