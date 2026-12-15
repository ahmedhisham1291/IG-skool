// The add-file screen keeps the picked file until it is sent, replaced or the screen closes; the
// picker's copy is deleted at each of those three moments, and never after a failed send.
import { act, renderHook } from '@testing-library/react-native';
import * as device from '../api/device';
import { usePickedFile } from '../hooks/usePickedFile';
import { samplePdf } from '../model/samples';

jest.mock('../api/device', () => ({ pickFile: jest.fn(), discardPickedFile: jest.fn() }));
const mocked = jest.mocked(device);
const other = { ...samplePdf, uri: 'file:///cache/another-worksheet.pdf' };

beforeEach(() => jest.clearAllMocks());

describe('usePickedFile', () => {
  it('deletes the earlier copy when another file is picked in its place', async () => {
    const { result } = await renderHook(() => usePickedFile());
    mocked.pickFile.mockResolvedValueOnce(samplePdf).mockResolvedValueOnce(other);
    await act(async () => void (await result.current()));
    expect(mocked.discardPickedFile).not.toHaveBeenCalled();
    await act(async () => void (await result.current()));
    expect(mocked.discardPickedFile).toHaveBeenCalledWith(samplePdf.uri);
    expect(mocked.discardPickedFile).not.toHaveBeenCalledWith(other.uri);
  });

  it('keeps the file when the picker is cancelled', async () => {
    const { result } = await renderHook(() => usePickedFile());
    mocked.pickFile.mockResolvedValueOnce(samplePdf).mockResolvedValueOnce(null);
    await act(async () => void (await result.current()));
    await act(async () => void (await result.current()));
    expect(mocked.discardPickedFile).not.toHaveBeenCalled();
  });

  it('deletes the copy when the screen closes', async () => {
    const view = await renderHook(() => usePickedFile());
    mocked.pickFile.mockResolvedValueOnce(samplePdf);
    await act(async () => void (await view.result.current()));
    await view.unmount();
    expect(mocked.discardPickedFile).toHaveBeenCalledWith(samplePdf.uri);
  });
});
