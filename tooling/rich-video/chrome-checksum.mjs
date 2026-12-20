// Checks a downloaded Chrome for Testing zip against the sha256 pinned in chromium-sha256.json
// before the publish workflow unzips or runs it (docs/adr/0116). Usage:
//   node tooling/rich-video/chrome-checksum.mjs <zip>
// Prints `rich chrome <version> sha256 <hex>` (how a new version's value is found) and exits 1
// with an `::error::` line when the pin is missing, malformed, for another version, or differs.
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VERSION = /^[0-9]+(\.[0-9]+){3}$/;
const SHA256 = /^[0-9a-f]{64}$/;

export class ChecksumError extends Error {}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new ChecksumError(`${path.basename(file)}: missing or not JSON`);
  }
}

/** The pinned version and linux64 sha256; both files must name the same version. */
export function readPin(dir = HERE) {
  const { version } = readJson(path.join(dir, 'chromium.json'));
  if (typeof version !== 'string' || !VERSION.test(version)) {
    throw new ChecksumError('chromium.json: not a version');
  }
  const pin = readJson(path.join(dir, 'chromium-sha256.json'));
  if (pin.version !== version) {
    throw new ChecksumError(`chromium-sha256.json: no checksum for version ${version}`);
  }
  if (typeof pin.linux64 !== 'string' || !SHA256.test(pin.linux64)) {
    throw new ChecksumError('chromium-sha256.json: linux64 is not a sha256');
  }
  return { version, sha256: pin.linux64 };
}

export function sha256OfFile(file) {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    createReadStream(file)
      .on('error', () => reject(new ChecksumError('download: not readable')))
      .on('data', (chunk) => hash.update(chunk))
      .on('end', () => resolve(hash.digest('hex')));
  });
}

/** Throws unless the file's sha256 equals the pinned one. */
export function assertPinned(actual, expected) {
  if (actual !== expected) {
    throw new ChecksumError(`sha256 ${actual} is not the pinned ${expected}`);
  }
}

async function main(zip) {
  try {
    if (!zip) throw new ChecksumError('usage: chrome-checksum.mjs <zip>');
    const { version, sha256 } = readPin();
    const actual = await sha256OfFile(zip);
    console.log(`rich chrome ${version} sha256 ${actual}`);
    assertPinned(actual, sha256);
    console.log(`rich chrome ${version} checksum matches the pin`);
  } catch (error) {
    const message = error instanceof ChecksumError ? error.message : 'check failed';
    console.log(`::error::rich chrome: ${message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main(process.argv[2]);
}
