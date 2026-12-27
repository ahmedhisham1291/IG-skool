import { AppError } from '@ig-skool/shared';
import { DetailedError } from '@/lib/functions';
import { strings } from '@/strings';
import * as api from '../api/attachments';
import * as device from '../api/device';
import { addErrorMessage, loadFile, openLink, sendAttachment } from '../hooks/useAttachments';
import { CLASS, LESSON, sampleAttachments, samplePdf } from '../model/samples';
import { startValues } from '../screens/AddAttachmentScreen';

jest.mock('../api/device', () => ({
  pickFile: jest.fn(),
  discardPickedFile: jest.fn(),
  openInBrowser: jest.fn(() => Promise.resolve()),
}));
jest.mock('../api/attachments', () => ({
  fetchAttachments: jest.fn(),
  fetchOpenLink: jest.fn(),
  fetchFileBytes: jest.fn(),
  addLink: jest.fn(),
  addFile: jest.fn(),
  readPickedFile: jest.fn(),
}));

const mocked = {
  api: jest.mocked(api),
  device: jest.mocked(device),
};
const [file, link] = sampleAttachments as [
  (typeof sampleAttachments)[number],
  (typeof sampleAttachments)[number],
];
const PDF = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const scope = { lesson_id: LESSON, class_id: CLASS, kid_id: null };

beforeEach(() => jest.clearAllMocks());

describe('opening', () => {
  it('opens a link in the browser without asking the server', async () => {
    await openLink(link);
    expect(mocked.device.openInBrowser).toHaveBeenCalledWith('https://www.desmos.com/calculator');
    expect(mocked.api.fetchOpenLink).not.toHaveBeenCalled();
  });

  it('refuses a link that is not https', async () => {
    await expect(openLink({ ...link, url: 'javascript:alert(1)' })).rejects.toBeInstanceOf(
      DetailedError,
    );
    expect(mocked.device.openInBrowser).not.toHaveBeenCalled();
  });

  it('asks for a fresh signed link on every load and downloads the file from it', async () => {
    mocked.api.fetchOpenLink.mockResolvedValue('https://x.co/sign/a.pdf?token=t&download=a.pdf');
    mocked.api.fetchFileBytes.mockResolvedValue(PDF);
    await loadFile(file);
    const opened = await loadFile(file);
    expect(mocked.api.fetchOpenLink).toHaveBeenCalledTimes(2);
    expect(mocked.api.fetchOpenLink).toHaveBeenCalledWith(file.id);
    expect(mocked.api.fetchFileBytes).toHaveBeenCalledWith('https://x.co/sign/a.pdf?token=t');
    expect(opened).toEqual({ kind: 'pdf', base64: 'JVBERi0xLjc=' });
    expect(mocked.device.openInBrowser).not.toHaveBeenCalled();
  });

  it('refuses bytes that are not of the stated type', async () => {
    mocked.api.fetchOpenLink.mockResolvedValue('https://x.co/sign/a.pdf?token=t');
    mocked.api.fetchFileBytes.mockResolvedValue(PNG);
    await expect(loadFile(file)).rejects.toBeInstanceOf(DetailedError);
  });

  it('shows an image from memory, as a data URI', async () => {
    mocked.api.fetchOpenLink.mockResolvedValue('https://x.co/sign/b.png?token=t');
    mocked.api.fetchFileBytes.mockResolvedValue(PNG);
    await expect(loadFile({ id: file.id, content_type: 'image/png' })).resolves.toEqual({
      kind: 'image',
      uri: 'data:image/png;base64,iVBORw0KGgo=',
    });
  });
});

describe('adding', () => {
  it('checks the bytes before it asks for an upload link', async () => {
    mocked.api.readPickedFile.mockResolvedValue(PNG);
    const error: unknown = await sendAttachment({
      mode: 'file',
      scope,
      file: samplePdf,
      note: '',
    }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(DetailedError);
    expect(addErrorMessage(error).message).toBe(strings.attachments.form.errors.type);
    expect(mocked.api.addFile).not.toHaveBeenCalled();
  });

  it('sends a checked file with its clean name and type', async () => {
    mocked.api.readPickedFile.mockResolvedValue(PDF);
    mocked.api.addFile.mockResolvedValue(file);
    await sendAttachment({ mode: 'file', scope, file: samplePdf, note: 'Do it' });
    expect(mocked.api.addFile).toHaveBeenCalledWith(
      scope,
      { name: 'Percentages worksheet.pdf', type: 'application/pdf', bytes: PDF },
      'Do it',
    );
  });

  it("deletes the picker's copy only after the file was sent", async () => {
    mocked.api.readPickedFile.mockResolvedValue(PDF);
    mocked.api.addFile.mockResolvedValue(file);
    await sendAttachment({ mode: 'file', scope, file: samplePdf, note: '' });
    expect(mocked.device.discardPickedFile).toHaveBeenCalledWith(samplePdf.uri);
  });

  it('keeps the file after a failed send, so a second try sends it', async () => {
    mocked.api.readPickedFile.mockResolvedValue(PDF);
    mocked.api.addFile.mockRejectedValueOnce(new AppError('network', 'x'));
    await expect(
      sendAttachment({ mode: 'file', scope, file: samplePdf, note: '' }),
    ).rejects.toThrow();
    expect(mocked.device.discardPickedFile).not.toHaveBeenCalled();
    mocked.api.addFile.mockResolvedValue(file);
    await sendAttachment({ mode: 'file', scope, file: samplePdf, note: '' });
    expect(mocked.api.readPickedFile).toHaveBeenCalledTimes(2);
    expect(mocked.device.discardPickedFile).toHaveBeenCalledTimes(1);
  });

  it('keeps a refused file until another one is picked or the screen closes', async () => {
    mocked.api.readPickedFile.mockResolvedValue(PNG);
    await expect(
      sendAttachment({ mode: 'file', scope, file: samplePdf, note: '' }),
    ).rejects.toThrow();
    expect(mocked.device.discardPickedFile).not.toHaveBeenCalled();
  });

  it('sends a link through add_link', async () => {
    mocked.api.addLink.mockResolvedValue(link);
    await sendAttachment({ mode: 'link', scope, url: 'https://desmos.com', note: '' });
    expect(mocked.api.addLink).toHaveBeenCalledWith(scope, 'https://desmos.com', '');
  });

  it('says what went wrong in the teacher’s words', () => {
    const words = strings.attachments.form.errors;
    expect(addErrorMessage(new DetailedError('size')).message).toBe(words.size);
    expect(addErrorMessage(new AppError('rate_limited', 'x')).message).toBe(words.limit);
    expect(addErrorMessage(new AppError('forbidden', 'x')).message).toBe(words.forbidden);
    expect(addErrorMessage(new AppError('network', 'x')).message).toBe(strings.errors.network);
  });
});

describe('route parameters', () => {
  it('starts from well-formed ids only, a kid before a class', () => {
    expect(startValues({ lesson: LESSON, class: CLASS })).toEqual({
      lessonId: LESSON,
      target: { kind: 'class', id: CLASS },
    });
    expect(startValues({ class: 'x;drop', kid: CLASS })).toEqual({
      lessonId: null,
      target: { kind: 'kid', id: CLASS },
    });
    expect(startValues({})).toEqual({ lessonId: null, target: null });
  });
});
