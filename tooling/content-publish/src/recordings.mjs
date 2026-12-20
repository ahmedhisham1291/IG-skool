// Provided narration (docs/CONTENT_PIPELINE.md, "Narration"): for each lesson, the recording of
// its current text, from the project's private narration bucket or, the first time, from the
// address handed over in content_narration_sources (fetched, checked, edited, then kept in the
// bucket, after which the handed-over row is deleted). Addresses are never printed.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { narrationHash } from '../narration-text.mjs';
import {
  checkedUrl,
  fetchRecording,
  looksLikeMp3,
  MAX_RECORDING_BYTES,
  readCapped,
} from './provided.mjs';
import { richVoiceHash } from './rich.mjs';
import { readScenes } from './video.mjs';

/** What the project holds of each lesson's recording: Map key -> { hash, item }. */
export async function recordingsFor(lessons, project) {
  const map = new Map();
  const items = [];
  for (const l of lessons) {
    // A rich lesson's take is named by its voice.json (adr 0116), a scene video's by its text.
    const hash = l.rich ? await richVoiceHash(l.dir) : narrationHash(await readScenes(l.dir));
    map.set(l.key, { hash });
    items.push({ source_key: l.key, narration_hash: hash });
  }
  if (items.length === 0) return map;
  const answer = await project.call({ kind: 'narration', items });
  for (const item of answer.items) map.get(item.source_key).item = item;
  return map;
}

/**
 * The recording as a local file, or null when the project has none for this text. A recording
 * handed over again for the same text (for example with a silence edit) replaces the kept one.
 */
export async function obtainRecording(l, entry, { project, audio, fetchFn = fetch }, work) {
  const { hash } = entry;
  let { item } = entry;
  if (item?.cached_url || item?.handover) {
    // The links of recordingsFor are signed for 10 minutes at the start of the run; a long run
    // (every video after a renderer change) reaches later lessons after that. Ask again now.
    const answer = await project.call({
      kind: 'narration',
      items: [{ source_key: l.key, narration_hash: hash }],
    });
    item = answer.items?.find((i) => i.source_key === l.key);
    if (!item?.cached_url && !item?.handover) throw new Error('narration.gone');
  }
  const file = path.join(work, 'recording.mp3');
  if (item?.cached_url && !item.handover) {
    // Only from the project's own Storage, at an address the function signed just now.
    const address = checkedUrl(item.cached_url, project.storageHost, 'narration.kept');
    const res = await fetchFn(address, { redirect: 'error' });
    if (!res.ok) throw new Error(`narration.cache_http_${res.status}`);
    const bytes = await readCapped(res, MAX_RECORDING_BYTES);
    if (!looksLikeMp3(bytes)) throw new Error('narration.kept_not_mp3');
    await writeFile(file, bytes);
    return { file, from: 'kept' };
  }
  if (!item?.handover) return null;
  const raw = path.join(work, 'handover.mp3');
  await fetchRecording(item.handover.url, raw, { fetchFn });
  if (item.handover.edits.length > 0) await audio.insertSilences(raw, item.handover.edits, file);
  else await writeFile(file, await readFile(raw));
  const { upload_url: uploadUrl } = await project.call({
    kind: 'narration_upload',
    source_key: l.key,
    narration_hash: hash,
  });
  const put = await fetchFn(checkedUrl(uploadUrl, project.storageHost, 'narration.keep'), {
    redirect: 'error',
    method: 'PUT',
    headers: { 'content-type': 'audio/mpeg', 'x-upsert': 'true' },
    body: await readFile(file),
  });
  if (!put.ok) throw new Error(`narration.keep_http_${put.status}`);
  await project.call({ kind: 'narration_cached', source_key: l.key, narration_hash: hash });
  return { file, from: 'handed_over' };
}
