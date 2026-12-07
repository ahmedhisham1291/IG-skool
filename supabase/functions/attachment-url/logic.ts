// attachment-url: the actions on lesson attachments.
// - upload: a signed link to upload one PDF, PNG or JPEG of at most 20 MB to the private bucket,
//   at `<lesson>/<caller>/<random>.<ext>`, after the scope check. Nothing is attached yet.
// - add_file: the uploaded file becomes an attachment, after the scope check is made again and the
//   stored file is checked: its size, its stored type and its first bytes. A file that fails is
//   deleted.
// - add_link: an https link becomes an attachment.
// - open: a signed read link of ATTACHMENT_READ_URL_TTL_S for a file, or the link itself.
// - remove: deletes the row, then the file.
// The rules (attachment_may_* in SQL) answer who may do what; an attachment the caller may not
// read is answered as not found.
import type { z } from 'zod';
import {
  AppError,
  ATTACHMENT_READ_URL_TTL_S,
  ATTACHMENT_SNIFF_BYTES,
  ATTACHMENT_TYPES,
  ATTACHMENT_UPLOAD_URL_TTL_S,
  type AttachmentContentType,
  attachmentContentTypeSchema,
  attachmentPath,
  MAX_ATTACHMENT_BYTES,
  MAX_UPLOAD_LINKS_PER_DAY,
  parseAttachmentPath,
  type Role,
  sniffAttachmentType,
} from '@ig-skool/shared';
import type {
  AttachmentDeps,
  AttachmentRecord,
  AttachmentScope,
} from '../_shared/attachment_ports.ts';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;
type Action<A extends Input['action']> = Extract<Input, { action: A }>;

const STAFF: readonly Role[] = ['teacher', 'editor', 'admin'];
const NOT_FOUND = 'No such attachment.';

function scopeOf(body: AttachmentScope): AttachmentScope {
  return { lesson_id: body.lesson_id, class_id: body.class_id, kid_id: body.kid_id };
}

/** The public row: the storage path stays inside the functions. */
function publicRow({ storage_path: _path, ...row }: AttachmentRecord) {
  return row;
}

async function requireMayAdd(ctx: Ctx, a: AttachmentDeps, scope: AttachmentScope): Promise<void> {
  if (!STAFF.includes(ctx.caller.role)) throw new AppError('forbidden');
  if (!(await a.attachments.mayAdd(ctx.caller.id, scope)))
    throw new AppError('forbidden', 'You cannot add attachments here.');
}

async function upload(ctx: Ctx, a: AttachmentDeps, body: Action<'upload'>): Promise<Output> {
  await requireMayAdd(ctx, a, scopeOf(body));
  await enforceRateLimit(ctx.store, `attachments:upload:${ctx.caller.id}`, [
    { max: MAX_UPLOAD_LINKS_PER_DAY, windowS: 86400 },
  ]);
  const path = attachmentPath(body.lesson_id, ctx.caller.id, a.newId(), body.content_type);
  const signed = await a.files.signedUpload(path);
  return {
    action: 'upload',
    storage_path: path,
    token: signed.token,
    upload_url: signed.url,
    expires_at: new Date(ctx.now().getTime() + ATTACHMENT_UPLOAD_URL_TTL_S * 1000).toISOString(),
  };
}

/** The checked type of the stored file; deletes the file and throws when it is not acceptable. */
async function checkedFile(
  ctx: Ctx,
  a: AttachmentDeps,
  path: string,
): Promise<{ type: AttachmentContentType; size: number }> {
  const file = await a.files.inspect(path, ATTACHMENT_SNIFF_BYTES);
  if (!file) throw new AppError('not_found', 'Upload the file first.');
  const sniffed = sniffAttachmentType(file.head);
  const stored = attachmentContentTypeSchema.safeParse(file.contentType);
  const ok =
    sniffed !== null &&
    stored.success &&
    stored.data === sniffed &&
    path.endsWith(`.${ATTACHMENT_TYPES[sniffed]}`) &&
    file.size > 0 &&
    file.size <= MAX_ATTACHMENT_BYTES;
  if (!ok || sniffed === null) {
    await removeFile(ctx, a, path);
    throw new AppError('bad_request', 'Attach a PDF, PNG or JPEG of at most 20 MB.');
  }
  return { type: sniffed, size: file.size };
}

async function addFile(ctx: Ctx, a: AttachmentDeps, body: Action<'add_file'>): Promise<Output> {
  const scope = scopeOf(body);
  await requireMayAdd(ctx, a, scope);
  const parts = parseAttachmentPath(body.storage_path);
  if (parts?.lessonId !== body.lesson_id || parts.uploaderId !== ctx.caller.id)
    throw new AppError('bad_request', 'Use the path given by the upload action.');
  const file = await checkedFile(ctx, a, body.storage_path);
  const row = await a.attachments.insert({
    ...scope,
    created_by: ctx.caller.id,
    note: body.note,
    kind: 'file',
    storage_path: body.storage_path,
    file_name: body.file_name,
    content_type: file.type,
    size_bytes: file.size,
  });
  await audit(ctx.store, ctx.caller, 'attachment.added', 'attachment', row.id, {
    kind: 'file',
    lesson_id: row.lesson_id,
    class_id: row.class_id,
    kid_id: row.kid_id,
    content_type: file.type,
    size_bytes: file.size,
  });
  return { action: 'add_file', attachment: publicRow(row) };
}

async function addLink(ctx: Ctx, a: AttachmentDeps, body: Action<'add_link'>): Promise<Output> {
  const scope = scopeOf(body);
  await requireMayAdd(ctx, a, scope);
  const row = await a.attachments.insert({
    ...scope,
    created_by: ctx.caller.id,
    note: body.note,
    kind: 'link',
    url: body.url,
  });
  await audit(ctx.store, ctx.caller, 'attachment.added', 'attachment', row.id, {
    kind: 'link',
    lesson_id: row.lesson_id,
    class_id: row.class_id,
    kid_id: row.kid_id,
  });
  return { action: 'add_link', attachment: publicRow(row) };
}

/** The row when the caller may read it; not_found otherwise, so ids reveal nothing. */
async function readable(ctx: Ctx, a: AttachmentDeps, id: string): Promise<AttachmentRecord> {
  const row = await a.attachments.get(id);
  if (!row || !(await a.attachments.mayRead(ctx.caller.id, row)))
    throw new AppError('not_found', NOT_FOUND);
  return row;
}

async function open(ctx: Ctx, a: AttachmentDeps, body: Action<'open'>): Promise<Output> {
  const row = await readable(ctx, a, body.attachment_id);
  if (row.kind === 'link' && row.url)
    return { action: 'open', attachment_id: row.id, kind: 'link', url: row.url, expires_at: null };
  const url =
    row.storage_path &&
    (await a.files.signedUrl(
      row.storage_path,
      ATTACHMENT_READ_URL_TTL_S,
      row.file_name ?? 'attachment',
    ));
  if (!url) throw new AppError('not_found', NOT_FOUND);
  return {
    action: 'open',
    attachment_id: row.id,
    kind: 'file',
    url,
    expires_at: new Date(ctx.now().getTime() + ATTACHMENT_READ_URL_TTL_S * 1000).toISOString(),
  };
}

async function removeFile(ctx: Ctx, a: AttachmentDeps, path: string): Promise<void> {
  try {
    await a.files.remove(path);
  } catch {
    ctx.log.error('attachment-url.file_remove_failed', { code: 'storage' });
  }
}

async function remove(ctx: Ctx, a: AttachmentDeps, body: Action<'remove'>): Promise<Output> {
  if (!STAFF.includes(ctx.caller.role)) throw new AppError('forbidden');
  const row = await readable(ctx, a, body.attachment_id);
  if (!(await a.attachments.mayRemove(ctx.caller.id, row)))
    throw new AppError('forbidden', 'Only its author or an admin can remove this attachment.');
  if (!(await a.attachments.delete(row.id))) throw new AppError('not_found', NOT_FOUND);
  if (row.storage_path) await removeFile(ctx, a, row.storage_path);
  await audit(ctx.store, ctx.caller, 'attachment.removed', 'attachment', row.id, {
    kind: row.kind,
    lesson_id: row.lesson_id,
    created_by: row.created_by,
  });
  return { action: 'remove', attachment_id: row.id };
}

export function makeSpec(getDeps: () => AttachmentDeps): FunctionSpec<typeof input, Output> {
  return {
    name: 'attachment-url',
    guard: { roles: ['kid', 'parent', 'teacher', 'editor', 'admin'] },
    input,
    rateLimit: [
      { max: 30, windowS: 60 },
      { max: 300, windowS: 3600 },
    ],
    run(ctx, body) {
      const a = getDeps();
      switch (body.action) {
        case 'upload':
          return upload(ctx, a, body);
        case 'add_file':
          return addFile(ctx, a, body);
        case 'add_link':
          return addLink(ctx, a, body);
        case 'open':
          return open(ctx, a, body);
        case 'remove':
          return remove(ctx, a, body);
      }
    },
  };
}
