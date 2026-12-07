import { describe, expect, it } from 'vitest';
import {
  attachmentPath,
  attachmentUrlRequest,
  MAX_ATTACHMENT_BYTES,
  parseAttachmentPath,
  sniffAttachmentType,
} from './attachments.ts';

const LESSON = '50000000-0000-4000-8000-000000000001';
const USER = '10000000-0000-4000-8000-000000000003';
const FILE = '60000000-0000-4000-8000-000000000001';
const CLASS = '20000000-0000-4000-8000-000000000008';
const KID = '10000000-0000-4000-8000-000000000007';

const upload = {
  action: 'upload',
  lesson_id: LESSON,
  class_id: CLASS,
  file_name: 'Worksheet 3.pdf',
  content_type: 'application/pdf',
  size_bytes: 1000,
};

describe('attachment-url requests', () => {
  it('accepts each action and fills the defaults', () => {
    expect(attachmentUrlRequest.parse(upload)).toMatchObject({ kid_id: null });
    const link = attachmentUrlRequest.parse({
      action: 'add_link',
      lesson_id: LESSON,
      url: 'https://example.com/notes',
    });
    expect(link).toMatchObject({ class_id: null, kid_id: null, note: '' });
    const path = attachmentPath(LESSON, USER, FILE, 'application/pdf');
    expect(
      attachmentUrlRequest.safeParse({
        action: 'add_file',
        lesson_id: LESSON,
        kid_id: KID,
        storage_path: path,
        file_name: 'a.pdf',
      }).success,
    ).toBe(true);
    for (const action of ['open', 'remove'])
      expect(attachmentUrlRequest.safeParse({ action, attachment_id: FILE }).success).toBe(true);
  });

  it('refuses other file types, oversized files, both scopes and unknown fields', () => {
    for (const body of [
      { ...upload, content_type: 'image/svg+xml' },
      { ...upload, content_type: 'text/html' },
      { ...upload, size_bytes: MAX_ATTACHMENT_BYTES + 1 },
      { ...upload, size_bytes: 0 },
      { ...upload, kid_id: KID },
      { ...upload, file_name: '../etc/passwd' },
      { ...upload, created_by: USER },
      { action: 'open', attachment_id: 'not-an-id' },
      { action: 'delete', attachment_id: FILE },
    ])
      expect(attachmentUrlRequest.safeParse(body).success, JSON.stringify(body)).toBe(false);
  });

  it('accepts https links only, without credentials', () => {
    const link = (url: string) =>
      attachmentUrlRequest.safeParse({ action: 'add_link', lesson_id: LESSON, url }).success;
    expect(link('https://www.example.com/a?b=1')).toBe(true);
    for (const url of [
      'http://example.com',
      'javascript:alert(1)',
      'https://user:pw@example.com',
      'ftp://example.com',
      `https://example.com/${'a'.repeat(2000)}`,
    ])
      expect(link(url), url).toBe(false);
  });
});

describe('file checks', () => {
  it('sniffs PDF, PNG and JPEG and nothing else', () => {
    expect(sniffAttachmentType(new TextEncoder().encode('%PDF-1.7'))).toBe('application/pdf');
    expect(sniffAttachmentType(Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10))).toBe(
      'image/png',
    );
    expect(sniffAttachmentType(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
    expect(sniffAttachmentType(new TextEncoder().encode('<svg xmlns='))).toBeNull();
    expect(sniffAttachmentType(new Uint8Array())).toBeNull();
  });

  it('builds and parses storage paths', () => {
    const path = attachmentPath(LESSON, USER, FILE, 'image/jpeg');
    expect(path).toBe(`${LESSON}/${USER}/${FILE}.jpg`);
    expect(parseAttachmentPath(path)).toEqual({ lessonId: LESSON, uploaderId: USER, ext: 'jpg' });
    expect(parseAttachmentPath(`${LESSON}/../x.pdf`)).toBeNull();
  });
});
