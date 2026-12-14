// content-publish, the narration kinds (W48): recordings handed over in
// content_narration_sources and kept in the private narration bucket, by lesson folder and the
// hash of the narration text, so a run never needs a handed-over address twice.
import { AppError, narrationEditSchema } from '@ig-skool/shared';
import { z } from 'zod';
import type { PublishDeps } from './deps.ts';
import type { input } from './schema.ts';

type Input = z.infer<typeof input>;
type Of<K extends Input['kind']> = Extract<Input, { kind: K }>;

/** Lifetime of a kept recording's download address. */
export const NARRATION_URL_TTL_S = 600;
const HOST = /^https:\/\/([a-z0-9-]+\.)*elevenlabsusercontent\.com\//;
const edits = z.array(narrationEditSchema).max(20);

export const narrationPath = (key: string, hash: string) => `${key}/${hash}.mp3`;

export async function narration(deps: PublishDeps, body: Of<'narration'>) {
  const rows = await deps.content.narrationRows(body.items.map((i) => i.source_key));
  const items = [];
  for (const item of body.items) {
    const row = rows.find((r) => r.lesson_key === item.source_key);
    const matching = row && row.narration_hash === item.narration_hash && HOST.test(row.url);
    const parsedEdits = matching ? edits.safeParse(row.edits) : null;
    items.push({
      source_key: item.source_key,
      narration_hash: item.narration_hash,
      cached_url: await deps.content.narrationUrl(
        narrationPath(item.source_key, item.narration_hash),
        NARRATION_URL_TTL_S,
      ),
      handover: matching && parsedEdits?.success ? { url: row.url, edits: parsedEdits.data } : null,
      handover_out_of_date: Boolean(row && row.narration_hash !== item.narration_hash),
      kept_any: await deps.content.narrationKeptAny(item.source_key),
    });
  }
  return { kind: 'narration' as const, items };
}

export async function narrationUpload(deps: PublishDeps, body: Of<'narration_upload'>) {
  const [known] = await deps.content.sources([body.source_key]);
  if (!known) throw new AppError('not_found', 'This lesson folder has not been imported.');
  const url = await deps.content.narrationUploadUrl(
    narrationPath(body.source_key, body.narration_hash),
  );
  return { kind: 'narration_upload' as const, upload_url: url };
}

export async function narrationCached(deps: PublishDeps, body: Of<'narration_cached'>) {
  const path = narrationPath(body.source_key, body.narration_hash);
  if (!(await deps.content.narrationUrl(path, 60)))
    throw new AppError('conflict', 'The recording is not kept yet.');
  await deps.content.deleteNarrationRow(body.source_key, body.narration_hash);
  return { kind: 'narration_cached' as const, source_key: body.source_key };
}
