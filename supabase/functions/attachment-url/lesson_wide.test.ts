// attachment-url for everyone on a lesson (no class, no kid), as the panel's lesson page adds it
// (W52): an admin's file and link, who else may add one, the checks on the file and the link, a
// lesson that does not exist, a repeated add, and who can open the result.
import assert from 'node:assert/strict';
import { ATTACHMENT_READ_URL_TTL_S, attachmentUrlResponse } from '@ig-skool/shared';
import { call, IDS, KID1_SESSION, T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  type AttachmentEnv,
  PDF_HEAD,
  setupAttachments,
  SVG_HEAD,
} from '../_shared/testing/fake_attachments.ts';
import { makeSpec } from './logic.ts';

const ADMIN = 'admin:aal2';
const KID1 = `kid1:session:${KID1_SESSION}`;
const NO_LESSON = '90000000-0000-4000-8000-000000000001';

function send(e: AttachmentEnv, token: string, body: Record<string, unknown>) {
  return call(
    makeSpec(() => e.deps2),
    e,
    token,
    body,
  );
}

/** Upload as `token` for everyone on `lesson`, store `head` there, then add it. */
async function addFile(
  e: AttachmentEnv,
  token: string,
  head: Uint8Array,
  lesson: string = LEARN.lesson1,
) {
  const up = await send(e, token, {
    action: 'upload',
    lesson_id: lesson,
    file_name: 'Ratio.pdf',
    content_type: 'application/pdf',
    size_bytes: 5000,
  });
  assert.equal(up.status, 200, JSON.stringify(up.body));
  const path = String(up.body.data?.storage_path);
  e.att.files.set(path, { size: 5000, contentType: 'application/pdf', head });
  const body = {
    action: 'add_file',
    lesson_id: lesson,
    storage_path: path,
    file_name: 'Ratio.pdf',
  };
  return { path, body, add: await send(e, token, body) };
}

Deno.test(
  'attachment-url: an admin adds a file for everyone on a lesson, a kid opens it',
  async () => {
    const e = setupAttachments();
    const { add, body } = await addFile(e, ADMIN, PDF_HEAD);
    assert.equal(add.status, 200, JSON.stringify(add.body));
    const data = attachmentUrlResponse.parse(add.body.data);
    assert.ok('attachment' in data);
    assert.equal(data.attachment.class_id, null);
    assert.equal(data.attachment.kid_id, null);
    assert.equal(data.attachment.created_by, IDS.admin);
    const logged = e.world.auditLog.at(-1);
    assert.equal(logged?.action, 'attachment.added');
    assert.equal(logged?.actor_id, IDS.admin);

    const opened = await send(e, KID1, { action: 'open', attachment_id: data.attachment.id });
    assert.equal(opened.status, 200, JSON.stringify(opened.body));
    assert.equal(
      opened.body.data?.expires_at,
      new Date(T0.getTime() + ATTACHMENT_READ_URL_TTL_S * 1000).toISOString(),
      'a short signed link',
    );

    const again = await send(e, ADMIN, body);
    assert.equal(again.body.error?.code, 'conflict', 'a repeated add of the same file');
  },
);

Deno.test(
  'attachment-url: a lesson-wide file on a draft lesson is not opened by a kid',
  async () => {
    const e = setupAttachments();
    const { add } = await addFile(e, ADMIN, PDF_HEAD, LEARN.lesson2);
    assert.equal(add.status, 200, JSON.stringify(add.body));
    const id = String((add.body.data?.attachment as { id: string }).id);
    const opened = await send(e, KID1, { action: 'open', attachment_id: id });
    assert.equal(opened.body.error?.code, 'not_found');
  },
);

Deno.test('attachment-url: who may add for everyone, and what is refused', async () => {
  const e = setupAttachments();
  const link = (url: string, token = ADMIN, lesson: string = LEARN.lesson1) =>
    send(e, token, { action: 'add_link', lesson_id: lesson, url, note: 'Read first' });
  assert.equal((await link('https://example.com/r')).status, 200);
  assert.equal((await link('https://example.com/r', 'editor:aal2')).status, 200, 'an editor');
  assert.equal((await link('https://example.com/r', 'teacher:aal2')).body.error?.code, 'forbidden');
  assert.equal((await link('https://example.com/r', 'parent1:aal2')).body.error?.code, 'forbidden');
  assert.equal((await link('https://example.com/r', KID1)).body.error?.code, 'forbidden');
  assert.equal((await link('https://example.com/r', 'admin:aal1')).status, 403, 'a weak session');
  const missing = await link('https://example.com/r', ADMIN, NO_LESSON);
  assert.equal(missing.body.error?.code, 'forbidden', 'a lesson that does not exist');
  for (const url of ['http://example.com', 'javascript:alert(1)', 'data:text/html,x'])
    assert.equal((await link(url)).body.error?.code, 'bad_request', url);
  assert.equal(
    (await link(`https://example.com/${'a'.repeat(2001)}`)).body.error?.code,
    'bad_request',
  );

  const { add } = await addFile(e, ADMIN, SVG_HEAD);
  assert.equal(add.body.error?.code, 'bad_request', 'bytes that are not a PDF');
  const big = await send(e, ADMIN, {
    action: 'upload',
    lesson_id: LEARN.lesson1,
    file_name: 'Big.pdf',
    content_type: 'application/pdf',
    size_bytes: 21 * 1024 * 1024,
  });
  assert.equal(big.body.error?.code, 'bad_request', 'over 20 MB');
});
