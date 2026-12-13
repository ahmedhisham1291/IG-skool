// Content hashes: what decides that a lesson must be imported, rendered or captioned again.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** A stable hash of a JSON-able value (object keys sorted). */
export function hashOf(value) {
  const sorted = (v) =>
    Array.isArray(v)
      ? v.map(sorted)
      : v && typeof v === 'object'
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, sorted(v[k])]),
          )
        : v;
  return sha256(JSON.stringify(sorted(value)));
}

/** The renderer's own code: a change to it renders every video again. */
export function rendererHash(rendererDir) {
  const files = [
    'render.mjs',
    ...readdirSync(path.join(rendererDir, 'src'))
      .sort()
      .map((f) => `src/${f}`),
  ];
  return hashOf(files.map((f) => [f, sha256(readFileSync(path.join(rendererDir, f)))]));
}
