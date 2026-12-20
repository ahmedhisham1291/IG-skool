import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { assertPinned, ChecksumError, readPin, sha256OfFile } from '../chrome-checksum.mjs';

const RICH = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(RICH, 'chrome-checksum.mjs');
const HEX = 'c'.repeat(64);

function scratch(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'rich-chrome-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function pinDir(t, version, pin) {
  const dir = scratch(t);
  writeFileSync(path.join(dir, 'chromium.json'), JSON.stringify({ version }));
  if (pin !== undefined) writeFileSync(path.join(dir, 'chromium-sha256.json'), JSON.stringify(pin));
  return dir;
}

test('the repository pins a version and its 64-hex sha256', () => {
  const { version, sha256 } = readPin(RICH);
  assert.match(version, /^[0-9]+(\.[0-9]+){3}$/);
  assert.match(sha256, /^[0-9a-f]{64}$/);
});

test('a pin that is missing, malformed or for another version is refused', (t) => {
  assert.throws(() => readPin(pinDir(t, '1.2.3.4')), ChecksumError);
  assert.throws(() => readPin(pinDir(t, '1.2.3.4', { version: '1.2.3.4' })), ChecksumError);
  const short = { version: '1.2.3.4', linux64: 'abc' };
  assert.throws(() => readPin(pinDir(t, '1.2.3.4', short)), ChecksumError);
  const other = { version: '1.2.3.5', linux64: HEX };
  assert.throws(() => readPin(pinDir(t, '1.2.3.4', other)), /no checksum for version 1\.2\.3\.4/);
  assert.throws(
    () => readPin(pinDir(t, 'latest', { version: 'latest', linux64: HEX })),
    ChecksumError,
  );
  assert.deepEqual(readPin(pinDir(t, '1.2.3.4', { version: '1.2.3.4', linux64: HEX })), {
    version: '1.2.3.4',
    sha256: HEX,
  });
});

test('a file whose sha256 matches is accepted and one that differs is refused', async (t) => {
  const dir = scratch(t);
  const good = path.join(dir, 'good.zip');
  const bad = path.join(dir, 'bad.zip');
  writeFileSync(good, 'the pinned bytes');
  writeFileSync(bad, 'some other bytes');
  const pinned = createHash('sha256').update(readFileSync(good)).digest('hex');
  assert.equal(await sha256OfFile(good), pinned);
  assert.doesNotThrow(() => assertPinned(pinned, pinned));
  const other = await sha256OfFile(bad);
  assert.throws(() => assertPinned(other, pinned), /is not the pinned/);
});

test('the command fails with an error line on a download that is not the pinned one', (t) => {
  const file = path.join(scratch(t), 'chrome.zip');
  writeFileSync(file, 'not chrome');
  const run = spawnSync(process.execPath, [SCRIPT, file], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^rich chrome \S+ sha256 [0-9a-f]{64}$/m);
  assert.match(run.stdout, /^::error::rich chrome: sha256 [0-9a-f]{64} is not the pinned/m);
  const missing = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /^::error::/m);
});
