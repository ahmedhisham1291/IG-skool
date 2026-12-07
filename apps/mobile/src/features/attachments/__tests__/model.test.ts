import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENT_FILE_NAME } from '@ig-skool/shared';
import {
  attachmentLook,
  attachmentTitle,
  checkFileBytes,
  checkPickedFile,
  cleanFileName,
  formatSize,
  linkHost,
  pickedType,
  safeLink,
  viewerUrl,
} from '../model/files';
import { attachErrors, emptyAttachValues, normaliseLink, toAttachRequest } from '../model/form';
import {
  lessonLabel,
  parseTargetKey,
  targetChoices,
  targetKey,
  targetLabel,
} from '../model/options';
import { CLASS, KID, LESSON, sampleClasses, sampleLessons, samplePdf } from '../model/samples';

const PDF = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('picked files', () => {
  it('reads the type from the MIME type, else the extension', () => {
    expect(pickedType({ name: 'a.bin', mimeType: 'application/pdf' })).toBe('application/pdf');
    expect(pickedType({ name: 'photo.JPEG', mimeType: null })).toBe('image/jpeg');
    expect(pickedType({ name: 'photo', mimeType: 'image/jpg' })).toBe('image/jpeg');
    expect(pickedType({ name: 'notes.docx', mimeType: 'application/msword' })).toBeNull();
    expect(pickedType({ name: 'clip.gif', mimeType: 'image/gif' })).toBeNull();
  });

  it('refuses other types, files over 20 MB and empty files', () => {
    expect(checkPickedFile(samplePdf)).toEqual({
      ok: true,
      type: 'application/pdf',
      name: 'Percentages worksheet.pdf',
    });
    expect(checkPickedFile({ ...samplePdf, size: MAX_ATTACHMENT_BYTES + 1 })).toEqual({
      ok: false,
      problem: 'size',
    });
    expect(checkPickedFile({ ...samplePdf, size: 0 })).toEqual({ ok: false, problem: 'empty' });
    expect(checkPickedFile({ ...samplePdf, name: 'a.txt', mimeType: 'text/plain' })).toEqual({
      ok: false,
      problem: 'type',
    });
    expect(checkPickedFile({ ...samplePdf, size: null }).ok).toBe(true);
  });

  it('cleans names: no folders or control characters, short, extension kept', () => {
    expect(cleanFileName('../maths/sheet\u0007.pdf', 'application/pdf')).toBe(
      '.. maths sheet .pdf',
    );
    expect(cleanFileName('   ', 'image/png')).toBe('file.png');
    const long = cleanFileName(`${'a'.repeat(300)}.pdf`, 'application/pdf');
    expect(long).toHaveLength(MAX_ATTACHMENT_FILE_NAME);
    expect(long.endsWith('.pdf')).toBe(true);
  });

  it('checks the first bytes against the type', () => {
    expect(checkFileBytes(PDF, 'application/pdf')).toBeNull();
    expect(checkFileBytes(PNG, 'application/pdf')).toBe('type');
    expect(checkFileBytes(new Uint8Array(0), 'image/png')).toBe('empty');
  });
});

describe('how attachments read', () => {
  it('formats sizes', () => {
    expect(formatSize(846_000)).toBe('826 KB');
    expect(formatSize(1_240_000)).toBe('1.2 MB');
    expect(formatSize(15 * 1024 * 1024)).toBe('15 MB');
    expect(formatSize(10)).toBe('1 KB');
  });

  it('names files by file name and links by host', () => {
    expect(linkHost('https://www.Desmos.com/calculator?x=1')).toBe('desmos.com');
    expect(
      attachmentTitle({ kind: 'link', file_name: null, url: 'https://geogebra.org/m/1' }),
    ).toBe('geogebra.org');
    expect(attachmentTitle({ kind: 'file', file_name: 'Sheet.pdf', url: null })).toBe('Sheet.pdf');
    expect(attachmentLook({ kind: 'file', content_type: 'image/png' })).toBe('image');
    expect(attachmentLook({ kind: 'file', content_type: 'application/pdf' })).toBe('pdf');
    expect(attachmentLook({ kind: 'link', content_type: null })).toBe('link');
  });

  it('opens only https links', () => {
    expect(safeLink('https://desmos.com')).toBe('https://desmos.com');
    expect(safeLink('http://desmos.com')).toBeNull();
    expect(safeLink('javascript:alert(1)')).toBeNull();
    expect(safeLink('https://user:pw@desmos.com')).toBeNull();
    expect(safeLink(null)).toBeNull();
  });

  it('shows a signed file without the download parameter, and keeps the token', () => {
    const signed =
      'https://x.supabase.co/storage/v1/object/sign/attachments/a/b/c.pdf?token=t.k.n&download=Sheet.pdf';
    expect(viewerUrl(signed)).toBe(
      'https://x.supabase.co/storage/v1/object/sign/attachments/a/b/c.pdf?token=t.k.n',
    );
    expect(viewerUrl('https://x.co/f?download=&token=abc#p')).toBe('https://x.co/f?token=abc#p');
    expect(viewerUrl('https://x.co/f')).toBe('https://x.co/f');
    expect(viewerUrl('http://x.co/f?token=a')).toBeNull();
    expect(viewerUrl('file:///etc/hosts')).toBeNull();
  });
});

describe('the add form', () => {
  const ready = emptyAttachValues({
    file: samplePdf,
    lessonId: LESSON,
    target: { kind: 'class', id: CLASS },
    note: '  Questions 1 to 8  ',
  });

  it('asks for a file, a lesson and who sees it', () => {
    expect(attachErrors(emptyAttachValues())).toEqual({
      file: 'noFile',
      lesson: 'lesson',
      target: 'target',
    });
    expect(attachErrors(ready)).toEqual({});
    expect(attachErrors({ ...ready, note: 'x'.repeat(1001) })).toEqual({ note: 'note' });
    expect(
      attachErrors({ ...ready, file: { ...samplePdf, size: MAX_ATTACHMENT_BYTES + 1 } }),
    ).toEqual({
      file: 'size',
    });
  });

  it('sends a class or one kid, never both, with the note trimmed', () => {
    expect(toAttachRequest(ready)).toEqual({
      mode: 'file',
      scope: { lesson_id: LESSON, class_id: CLASS, kid_id: null },
      file: samplePdf,
      note: 'Questions 1 to 8',
    });
    const kid = toAttachRequest({ ...ready, target: { kind: 'kid', id: KID } });
    expect(kid?.scope).toEqual({ lesson_id: LESSON, class_id: null, kid_id: KID });
    expect(toAttachRequest({ ...ready, lessonId: null })).toBeNull();
  });

  it('takes a link with or without https://, and refuses other schemes', () => {
    expect(normaliseLink(' desmos.com/calculator ')).toBe('https://desmos.com/calculator');
    expect(normaliseLink('http://desmos.com')).toBe('http://desmos.com');
    const link = { ...ready, mode: 'link' as const, url: 'desmos.com/calculator' };
    expect(toAttachRequest(link)).toMatchObject({
      mode: 'link',
      url: 'https://desmos.com/calculator',
    });
    expect(attachErrors({ ...link, url: 'http://desmos.com' })).toEqual({ url: 'url' });
    expect(attachErrors({ ...link, url: '' })).toEqual({ url: 'url' });
  });
});

describe('choices', () => {
  const words = {
    everyone: (c: string) => `Everyone in ${c}`,
    kidIn: (k: string, c: string) => `${k}, ${c}`,
    kidCount: (n: number) => `${n} kids`,
  };

  it('lists each class first, then its kids by name', () => {
    const [blue] = targetChoices(sampleClasses, words);
    expect(blue?.options.map((o) => o.label)).toEqual([
      'Everyone in Year 10 Blue',
      'Laila',
      'Omar',
      'Youssef',
    ]);
    expect(blue?.options[0]?.detail).toBe('3 kids');
  });

  it('names the chosen lesson and target, and reads keys back', () => {
    expect(lessonLabel(sampleLessons, LESSON)).toBe('Percentages');
    expect(lessonLabel(sampleLessons, 'nope')).toBeNull();
    expect(targetLabel(sampleClasses, { kind: 'kid', id: KID }, words)).toBe('Omar, Year 10 Blue');
    expect(targetLabel(sampleClasses, { kind: 'class', id: CLASS }, words)).toBe(
      'Everyone in Year 10 Blue',
    );
    expect(parseTargetKey(targetKey({ kind: 'kid', id: KID }))).toEqual({ kind: 'kid', id: KID });
    expect(parseTargetKey('admin:x')).toBeNull();
  });
});
