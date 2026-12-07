import assert from 'node:assert/strict';
import {
  ATTACHMENT_READ_URL_TTL_S,
  attachmentUrlResponse,
  MAX_ATTACHMENT_BYTES,
  MAX_UPLOAD_LINKS_PER_DAY,
} from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, KID1_SESSION, T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  ATT,
  type AttachmentEnv,
  CLASS1,
  CLASS2,
  KID3_FILE_PATH,
  PDF_HEAD,
  PNG_HEAD,
  setupAttachments,
  SVG_HEAD,
  TEACHER2,
} from '../_shared/testing/fake_attachments.ts';
import { makeSpec } from './logic.ts';

const TEACHER = 'teacher:aal2';
const KID1 = `kid1:session:${KID1_SESSION}`;
const UPLOAD = {
  action: 'upload',
  lesson_id: LEARN.lesson1,
  class_id: CLASS1,
  file_name: 'Worksheet.pdf',
  content_type: 'application/pdf',
  size_bytes: 5000,
};

abuseTests({
  spec: makeSpec(() => setupAttachments().deps2),
  body: UPLOAD,
  goodToken: TEACHER,
  weakToken: 'teacher:aal1',
  wrongRoleTokens: [KID1, 'parent1:aal2'],
});

async function send(e: AttachmentEnv, token: string, body: Record<string, unknown>) {
  return await call(
    makeSpec(() => e.deps2),
    e,
    token,
    body,
  );
}

/** Upload as the teacher, store `head` at the path, then add it. */
async function uploadAndAdd(e: AttachmentEnv, head: Uint8Array, type = 'application/pdf') {
  const up = await send(e, TEACHER, { ...UPLOAD, content_type: type });
  assert.equal(up.status, 200, JSON.stringify(up.body));
  const path = String(up.body.data?.storage_path);
  e.att.files.set(path, { size: 5000, contentType: type, head });
  const add = await send(e, TEACHER, {
    action: 'add_file',
    lesson_id: LEARN.lesson1,
    class_id: CLASS1,
    storage_path: path,
    file_name: 'Worksheet.pdf',
    note: 'Questions 1 to 5',
  });
  return { path, add };
}

Deno.test('attachment-url: a teacher uploads a PDF for their class and attaches it', async () => {
  const e = setupAttachments();
  const { path, add } = await uploadAndAdd(e, PDF_HEAD);
  assert.match(path, new RegExp(`^${LEARN.lesson1}/${IDS.teacher}/[0-9a-f-]{36}\\.pdf$`));
  assert.equal(add.status, 200, JSON.stringify(add.body));
  const data = attachmentUrlResponse.parse(add.body.data);
  assert.ok('attachment' in data);
  assert.equal(data.attachment.kind, 'file');
  assert.equal(data.attachment.class_id, CLASS1);
  assert.equal(data.attachment.content_type, 'application/pdf');
  assert.equal('storage_path' in (add.body.data?.attachment as object), false);
  assert.equal(e.world.auditLog.at(-1)?.action, 'attachment.added');
});

Deno.test('attachment-url: the upload answer carries a signed link and its expiry', async () => {
  const e = setupAttachments();
  const res = await send(e, 'admin:aal2', { ...UPLOAD, class_id: null, kid_id: IDS.kid3 });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const data = attachmentUrlResponse.parse(res.body.data);
  assert.ok('token' in data);
  assert.equal(data.expires_at, new Date(T0.getTime() + 7200 * 1000).toISOString());
});

Deno.test('attachment-url: refuses disallowed types and sizes before any upload', async () => {
  const e = setupAttachments();
  for (const body of [
    { ...UPLOAD, content_type: 'image/svg+xml' },
    { ...UPLOAD, content_type: 'application/zip' },
    { ...UPLOAD, size_bytes: MAX_ATTACHMENT_BYTES + 1 },
  ]) {
    const res = await send(e, TEACHER, body);
    assert.equal(res.body.error?.code, 'bad_request', JSON.stringify(body));
  }
});

Deno.test('attachment-url: a file whose bytes are not the allowed type is deleted', async () => {
  const e = setupAttachments();
  const { path, add } = await uploadAndAdd(e, SVG_HEAD);
  assert.equal(add.body.error?.code, 'bad_request');
  assert.deepEqual(e.att.removed, [path]);
  const mismatch = await uploadAndAdd(e, PNG_HEAD);
  assert.equal(mismatch.add.body.error?.code, 'bad_request', 'a PNG under a .pdf name');
  const big = await send(e, TEACHER, UPLOAD);
  const bigPath = String(big.body.data?.storage_path);
  e.att.files.set(bigPath, {
    size: MAX_ATTACHMENT_BYTES + 1,
    contentType: 'application/pdf',
    head: PDF_HEAD,
  });
  const res = await send(e, TEACHER, {
    action: 'add_file',
    lesson_id: LEARN.lesson1,
    class_id: CLASS1,
    storage_path: bigPath,
    file_name: 'Big.pdf',
  });
  assert.equal(res.body.error?.code, 'bad_request');
  assert.ok(e.att.removed.includes(bigPath));
});

Deno.test(
  "attachment-url: add_file refuses a missing file and another uploader's path",
  async () => {
    const e = setupAttachments();
    const base = {
      action: 'add_file',
      lesson_id: LEARN.lesson1,
      class_id: CLASS1,
      file_name: 'a.pdf',
    };
    const missing = await send(e, TEACHER, {
      ...base,
      storage_path: `${LEARN.lesson1}/${IDS.teacher}/80000000-0000-4000-8000-000000000099.pdf`,
    });
    assert.equal(missing.body.error?.code, 'not_found');
    const other = await send(e, TEACHER, { ...base, storage_path: KID3_FILE_PATH });
    assert.equal(other.body.error?.code, 'bad_request');
    const otherLesson = await send(e, TEACHER, {
      ...base,
      storage_path: `${LEARN.lesson2}/${IDS.teacher}/80000000-0000-4000-8000-000000000099.pdf`,
    });
    assert.equal(otherLesson.body.error?.code, 'bad_request');
  },
);

Deno.test('attachment-url: the scope rules for adding', async () => {
  const e = setupAttachments();
  const link = (scope: Record<string, unknown>, token = TEACHER) =>
    send(e, token, {
      action: 'add_link',
      lesson_id: LEARN.lesson1,
      url: 'https://example.com/a',
      ...scope,
    });
  assert.equal((await link({ class_id: CLASS1 })).status, 200);
  assert.equal((await link({ kid_id: IDS.kid1 })).status, 200);
  assert.equal((await link({ class_id: CLASS2 })).body.error?.code, 'forbidden', 'another class');
  assert.equal(
    (await link({ kid_id: IDS.kid3 })).body.error?.code,
    'forbidden',
    "another class's kid",
  );
  assert.equal(
    (await link({ kid_id: IDS.kid2 })).body.error?.code,
    'forbidden',
    'a kid in no class',
  );
  assert.equal((await link({})).body.error?.code, 'forbidden', 'a teacher cannot address everyone');
  assert.equal(
    (await link({ class_id: CLASS1, lesson_id: LEARN.lesson2 })).body.error?.code,
    'forbidden',
    'a draft lesson',
  );
  assert.equal(
    (await link({ class_id: CLASS1, kid_id: IDS.kid1 })).body.error?.code,
    'bad_request',
  );
  assert.equal((await link({}, 'editor:aal2')).status, 200, 'an editor adds for everyone');
  assert.equal((await link({ class_id: CLASS1 }, 'editor:aal2')).body.error?.code, 'forbidden');
  assert.equal((await link({ kid_id: IDS.kid3 }, 'admin:aal2')).status, 200, 'an admin anywhere');
  assert.equal((await link({ class_id: CLASS1 }, 'parent1:aal2')).body.error?.code, 'forbidden');
  const http = await link({ class_id: CLASS1, url: 'http://example.com/a' });
  assert.equal(http.body.error?.code, 'bad_request', 'https only');
});

Deno.test('attachment-url: who may open what', async () => {
  const e = setupAttachments();
  const open = async (token: string, id: string) =>
    (await send(e, token, { action: 'open', attachment_id: id })).body;
  assert.equal((await open(KID1, ATT.lesson)).data?.url, 'https://example.com/1');
  assert.equal((await open(KID1, ATT.class1)).data?.kind, 'link');
  assert.equal((await open(KID1, ATT.kid3File)).error?.code, 'not_found', "another kid's file");
  assert.equal((await open(KID1, ATT.draft)).error?.code, 'not_found', 'a draft lesson');
  assert.equal((await open('parent1:aal2', ATT.class1)).data?.kind, 'link', "their kid's class");
  assert.equal(
    (await open('parent1:aal2', ATT.kid3File)).error?.code,
    'not_found',
    'another family',
  );
  assert.equal((await open('parent2:aal2', ATT.class1)).error?.code, 'not_found', 'another class');
  assert.equal(
    (await open('teacher:aal2', ATT.kid3File)).error?.code,
    'not_found',
    "another class's kid",
  );
  assert.equal((await open('editor:aal2', ATT.kid3File)).error?.code, 'not_found');
  assert.equal(
    (await open(KID1, '60000000-0000-4000-8000-0000000000ff')).error?.code,
    'not_found',
    'an unknown id looks the same',
  );

  const file = await open('parent2:aal2', ATT.kid3File);
  const data = attachmentUrlResponse.parse(file.data);
  assert.ok('url' in data && data.kind === 'file');
  assert.equal(
    data.expires_at,
    new Date(T0.getTime() + ATTACHMENT_READ_URL_TTL_S * 1000).toISOString(),
  );
  assert.ok(ATTACHMENT_READ_URL_TTL_S <= 600);
  assert.deepEqual(e.att.signed, [
    { path: KID3_FILE_PATH, expiresInS: ATTACHMENT_READ_URL_TTL_S, downloadName: 'Feedback.pdf' },
  ]);
  assert.equal((await open(`${IDS.kid3}:aal2`, ATT.kid3File)).error?.code, 'weak_session');
});

Deno.test(
  'attachment-url: remove deletes the row and the file; only the author or an admin',
  async () => {
    const e = setupAttachments();
    const remove = (token: string, id: string) =>
      send(e, token, { action: 'remove', attachment_id: id });
    assert.equal(
      (await remove(TEACHER, ATT.kid3File)).body.error?.code,
      'not_found',
      'not readable',
    );
    assert.equal((await remove(KID1, ATT.class1)).body.error?.code, 'forbidden');
    assert.equal((await remove('parent1:aal2', ATT.class1)).body.error?.code, 'forbidden');
    assert.equal((await remove(TEACHER, ATT.lesson)).body.error?.code, 'forbidden', "the editor's");
    assert.equal(e.world.auditLog.length, 0);

    const ok = await remove(`${TEACHER2}:aal2`, ATT.kid3File);
    assert.equal(ok.status, 200, JSON.stringify(ok.body));
    assert.equal(e.att.rows.has(ATT.kid3File), false);
    assert.deepEqual(e.att.removed, [KID3_FILE_PATH]);
    assert.equal(e.world.auditLog.at(-1)?.action, 'attachment.removed');
    const again = await remove(`${TEACHER2}:aal2`, ATT.kid3File);
    assert.equal(again.body.error?.code, 'not_found', 'a repeated call');
    assert.equal((await remove('admin:aal2', ATT.class1)).status, 200);
  },
);

Deno.test(
  'attachment-url: a file that cannot be deleted is logged, the row still goes',
  async () => {
    const e = setupAttachments();
    e.att.failRemove = true;
    const res = await send(e, 'admin:aal2', { action: 'remove', attachment_id: ATT.kid3File });
    assert.equal(res.status, 200);
    assert.deepEqual(e.errors, [
      { event: 'attachment-url.file_remove_failed', data: { code: 'storage' } },
    ]);
  },
);

Deno.test('attachment-url: limits per day', async () => {
  const e = setupAttachments();
  const key = `attachments:upload:${IDS.teacher}:86400`;
  e.world.rateCounts.set(key, MAX_UPLOAD_LINKS_PER_DAY - 1);
  assert.equal((await send(e, TEACHER, UPLOAD)).status, 200, 'the last upload link of the day');
  assert.equal((await send(e, TEACHER, UPLOAD)).body.error?.code, 'rate_limited', 'upload links');

  const f = setupAttachments();
  let added = await send(f, 'admin:aal2', {
    action: 'add_link',
    lesson_id: LEARN.lesson1,
    url: 'https://example.com/x',
  });
  for (let i = 0; i < 60 && added.status === 200; i++)
    added = await send(f, 'admin:aal2', {
      action: 'add_link',
      lesson_id: LEARN.lesson1,
      url: 'https://example.com/x',
    });
  assert.equal(added.body.error?.code, 'rate_limited', 'attachments');
});
