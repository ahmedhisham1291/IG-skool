import { AppError } from '@ig-skool/shared';
import { DetailedError } from '@/lib/functions';
import { strings } from '@/strings';
import * as api from '../api/attachments';
import * as device from '../api/device';
import { addErrorMessage, openAttachment, sendAttachment } from '../hooks/useAttachments';
import { CLASS, LESSON, sampleAttachments, samplePdf } from '../model/samples';
import { startValues } from '../screens/AddAttachmentScreen';

jest.mock('../api/device', () => ({
  pickFile: jest.fn(),
  showInViewer: jest.fn(() => Promise.resolve()),
  openInBrowser: jest.fn(() => Promise.resolve()),
}));
jest.mock('../api/attachments', () => ({
  fetchAttachments: jest.fn(),
  fetchOpenLink: jest.fn(),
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
    await openAttachment(link);
    expect(mocked.device.openInBrowser).toHaveBeenCalledWith('https://www.desmos.com/calculator');
    expect(mocked.api.fetchOpenLink).not.toHaveBeenCalled();
  });

  it('refuses a link that is not https', async () => {
    await expect(openAttachment({ ...link, url: 'javascript:alert(1)' })).rejects.toBeInstanceOf(
      DetailedError,
    );
    expect(mocked.device.openInBrowser).not.toHaveBeenCalled();
  });

  it('asks for a fresh signed link on every open and shows it in the viewer', async () => {
    mocked.api.fetchOpenLink.mockResolvedValue('https://x.co/sign/a.pdf?token=t&download=a.pdf');
    await openAttachment(file);
    await openAttachment(file);
    expect(mocked.api.fetchOpenLink).toHaveBeenCalledTimes(2);
    expect(mocked.api.fetchOpenLink).toHaveBeenCalledWith(file.id);
    expect(mocked.device.showInViewer).toHaveBeenCalledWith('https://x.co/sign/a.pdf?token=t');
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
    expect(addErrorMessage(error)).toBe(strings.attachments.form.errors.type);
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

  it('sends a link through add_link', async () => {
    mocked.api.addLink.mockResolvedValue(link);
    await sendAttachment({ mode: 'link', scope, url: 'https://desmos.com', note: '' });
    expect(mocked.api.addLink).toHaveBeenCalledWith(scope, 'https://desmos.com', '');
  });

  it('says what went wrong in the teacher’s words', () => {
    const words = strings.attachments.form.errors;
    expect(addErrorMessage(new DetailedError('size'))).toBe(words.size);
    expect(addErrorMessage(new AppError('rate_limited', 'x'))).toBe(words.limit);
    expect(addErrorMessage(new AppError('forbidden', 'x'))).toBe(words.forbidden);
    expect(addErrorMessage(new AppError('network', 'x'))).toBe(strings.errors.network);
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
