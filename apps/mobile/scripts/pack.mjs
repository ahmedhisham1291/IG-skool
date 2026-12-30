// Packs a large text for the app's bundle, as src/lib/packed.ts unpacks it (docs/adr/0152): gzip in
// base64. fflate and not node:zlib, whose output changes with the Node version: the committed files
// are compared with a fresh build in CI. No time in the header, for the same reason.
import { Buffer } from 'node:buffer';
import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate';

export const pack = (text) =>
  Buffer.from(gzipSync(strToU8(text), { level: 9, mtime: 0 })).toString('base64');

export const unpack = (packed) => strFromU8(gunzipSync(Buffer.from(packed, 'base64')));
