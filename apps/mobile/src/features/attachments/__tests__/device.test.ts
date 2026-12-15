// The copy the system picker makes in the app's cache is deleted after the upload, and a copy
// that is already gone, or cannot be deleted, never fails the upload.
import { Platform } from 'react-native';
import { logger } from '@/lib/logger';
import { discardPickedFile } from '../api/device';

const mockFiles = new Map<string, { exists: boolean; delete: jest.Mock }>();
jest.mock('expo-file-system', () => ({
  File: jest.fn((uri: string) => mockFiles.get(uri)),
  Paths: { cache: { uri: 'file:///cache/' } },
}));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-linking', () => ({ openURL: jest.fn() }));

const URI = 'file:///cache/DocumentPicker/worksheet.pdf';
const realOS = Platform.OS;

beforeEach(() => mockFiles.clear());
afterEach(() => {
  Platform.OS = realOS;
});

describe('discardPickedFile', () => {
  it('deletes the copy in the app cache', () => {
    const copy = { exists: true, delete: jest.fn() };
    mockFiles.set(URI, copy);
    discardPickedFile(URI);
    expect(copy.delete).toHaveBeenCalledTimes(1);
  });

  it('leaves a copy that is already gone', () => {
    const copy = { exists: false, delete: jest.fn() };
    mockFiles.set(URI, copy);
    discardPickedFile(URI);
    expect(copy.delete).not.toHaveBeenCalled();
  });

  it('logs only an event name when the delete fails, and never throws', () => {
    const log = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
    const copy = {
      exists: true,
      delete: jest.fn(() => {
        throw new Error('a file system refusal');
      }),
    };
    mockFiles.set(URI, copy);
    expect(() => discardPickedFile(URI)).not.toThrow();
    expect(log).toHaveBeenCalledWith('Picked file not deleted', { reason: 'internal' });
    log.mockRestore();
  });

  it('does nothing on the web, where the picker makes no copy', () => {
    Platform.OS = 'web';
    const copy = { exists: true, delete: jest.fn() };
    mockFiles.set(URI, copy);
    discardPickedFile(URI);
    expect(copy.delete).not.toHaveBeenCalled();
  });

  it('never deletes a path outside the app cache', () => {
    for (const uri of [
      'file:///documents/worksheet.pdf',
      'file:///cache-other/worksheet.pdf',
      'file:///cache/../documents/worksheet.pdf',
      'file:///cache/%2E%2E/documents/worksheet.pdf',
      'content://media/external/file/7',
    ]) {
      const copy = { exists: true, delete: jest.fn() };
      mockFiles.set(uri, copy);
      discardPickedFile(uri);
      expect(copy.delete).not.toHaveBeenCalled();
    }
  });
});
