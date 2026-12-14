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

/**
 * The renderer's own code, and the code that times a recording for it (`timingFiles`, absolute
 * paths): a change to any of them renders every video again.
 */
export function rendererHash(rendererDir, timingFiles = []) {
  const files = [
    'render.mjs',
    ...readdirSync(path.join(rendererDir, 'src'))
      .sort()
      .map((f) => `src/${f}`),
  ].map((f) => [f, path.join(rendererDir, f)]);
  for (const f of timingFiles) files.push([path.basename(f), f]);
  return hashOf(files.map(([name, file]) => [name, sha256(readFileSync(file))]));
}
