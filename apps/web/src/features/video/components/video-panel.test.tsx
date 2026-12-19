// @vitest-environment jsdom
import type { LessonVideoRow } from '@ig-skool/shared';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import type { UploadFile, VideoActions } from '../model/types';
import { VideoPanel } from './video-panel';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.video;
const lessonId = '20000000-0000-4000-8000-000000000003';
const ready: LessonVideoRow = {
  lesson_id: lessonId,
  status: 'ready',
  duration_s: 754,
  mux_playback_id: 'play1',
  error_message: null,
  next_status: null,
  next_error_message: null,
  text_tracks: [
    {
      id: 'track1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'ready',
      storage_path: null,
    },
  ],
  updated_at: '2026-12-07T10:00:00Z',
};

function actionsMock(overrides: Partial<VideoActions> = {}): VideoActions {
  return {
    refresh: vi.fn(async () => ({ ok: true as const, data: ready })),
    startUpload: vi.fn(async () => ({
      ok: true as const,
      data: { uploadUrl: 'https://upload.example/one', replacing: false },
    })),
    addCaptions: vi.fn(async () => ({ ok: true as const, data: ready })),
    removeCaptions: vi.fn(async () => ({ ok: true as const, data: { ...ready, text_tracks: [] } })),
    playback: vi.fn(async () => ({ ok: false as const, code: 'not_configured' as const })),
    ...overrides,
  };
}

const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);
const choose = (label: string, file: File) =>
  fireEvent.change(screen.getByLabelText(label), { target: { files: [file] } });
const video = new File(['frames'], 'lesson.mp4', { type: 'video/mp4' });

describe('VideoPanel', () => {
  it('uploads a first video straight to the upload URL with progress', async () => {
    let report: (fraction: number) => void = () => {};
    let finish: () => void = () => {};
    const uploadFile = vi.fn<UploadFile>(
      (_url, _file, { onProgress }) =>
        new Promise<void>((resolve) => {
          report = onProgress;
          finish = resolve;
        }),
    );
    const actions = actionsMock();
    wrap(
      <VideoPanel lessonId={lessonId} initial={null} actions={actions} uploadFile={uploadFile} />,
    );
    expect(screen.getByText(t.none)).toBeTruthy();

    choose(t.fileLabel, video);
    await waitFor(() => expect(uploadFile).toHaveBeenCalled());
    expect(actions.startUpload).toHaveBeenCalledWith(lessonId);
    expect(uploadFile.mock.calls[0]?.[0]).toBe('https://upload.example/one');

    report(0.5);
    expect(await screen.findByText(t.progress(50))).toBeTruthy();
    finish();
    expect(await screen.findByText(t.processing)).toBeTruthy();
  });

  // E-15: "All files" passes the browser's accept="video/*"; the panel says why nothing happens.
  it('refuses a file that is not a video, says so, and starts no upload', async () => {
    const actions = actionsMock();
    const uploadFile = vi.fn<UploadFile>();
    wrap(
      <VideoPanel lessonId={lessonId} initial={null} actions={actions} uploadFile={uploadFile} />,
    );
    choose(t.fileLabel, new File(['%PDF'], 'worksheet.pdf', { type: 'application/pdf' }));
    expect(await screen.findByText(t.notVideo)).toBeTruthy();
    expect(actions.startUpload).not.toHaveBeenCalled();
    expect(uploadFile).not.toHaveBeenCalled();

    choose(t.fileLabel, video);
    await waitFor(() => expect(uploadFile).toHaveBeenCalled());
    expect(screen.queryByText(t.notVideo)).toBeNull();
  });

  it('says clearly when Mux is not set up, and hides the upload button', async () => {
    const actions = actionsMock({
      startUpload: vi.fn(async () => ({ ok: false as const, code: 'not_configured' as const })),
    });
    const uploadFile = vi.fn<UploadFile>();
    wrap(
      <VideoPanel lessonId={lessonId} initial={null} actions={actions} uploadFile={uploadFile} />,
    );
    choose(t.fileLabel, video);
    expect(await screen.findByText(t.notConfigured)).toBeTruthy();
    expect(screen.queryByRole('button', { name: t.choose })).toBeNull();
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it('cancels an upload', async () => {
    const uploadFile = vi.fn<UploadFile>(
      (_url, _file, { signal }) =>
        new Promise<void>((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    wrap(
      <VideoPanel
        lessonId={lessonId}
        initial={null}
        actions={actionsMock()}
        uploadFile={uploadFile}
      />,
    );
    choose(t.fileLabel, video);
    fireEvent.click(await screen.findByRole('button', { name: t.cancel }));
    expect(await screen.findByText(t.cancelled)).toBeTruthy();
  });

  it('keeps Replace available while a replacement sent elsewhere or abandoned is pending', () => {
    wrap(
      <VideoPanel
        lessonId={lessonId}
        initial={{ ...ready, next_status: 'uploading' }}
        actions={actionsMock()}
      />,
    );
    expect(screen.getByText(t.replacementPending)).toBeTruthy();
    expect(screen.getByRole('button', { name: t.replace })).toHaveProperty('disabled', false);
  });

  it('says this page is replacing while it starts its upload over a pending one', async () => {
    const actions = actionsMock({ startUpload: vi.fn(() => new Promise<never>(() => {})) });
    wrap(
      <VideoPanel
        lessonId={lessonId}
        initial={{ ...ready, next_status: 'uploading' }}
        actions={actions}
      />,
    );
    choose(t.fileLabel, video);
    expect(await screen.findByText(t.replacing)).toBeTruthy();
    expect(screen.queryByText(t.replacementPending)).toBeNull();
  });

  it('starts a pending replacement over, with Replace off only while this page sends', async () => {
    let finish: () => void = () => {};
    const uploadFile = vi.fn<UploadFile>(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const actions = actionsMock({
      startUpload: vi.fn(async () => ({
        ok: true as const,
        data: { uploadUrl: 'https://upload.example/two', replacing: true },
      })),
    });
    wrap(
      <VideoPanel
        lessonId={lessonId}
        initial={{ ...ready, next_status: 'uploading' }}
        actions={actions}
        uploadFile={uploadFile}
      />,
    );
    choose(t.fileLabel, video);
    await waitFor(() => expect(uploadFile).toHaveBeenCalled());
    expect(actions.startUpload).toHaveBeenCalledWith(lessonId);
    expect(screen.getByRole('button', { name: t.replace })).toHaveProperty('disabled', true);
    expect(screen.getByText(t.replacing)).toBeTruthy();
    finish();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: t.replace })).toHaveProperty('disabled', false),
    );
    expect(screen.getByText(t.replacing)).toBeTruthy();
  });

  it('adds a .vtt and refuses other files before sending', async () => {
    const actions = actionsMock();
    wrap(<VideoPanel lessonId={lessonId} initial={ready} actions={actions} />);
    choose(t.captions.fileLabel, new File(['x'], 'notes.srt'));
    expect(await screen.findByText(t.captions.wrongFile)).toBeTruthy();
    expect(actions.addCaptions).not.toHaveBeenCalled();

    choose(t.captions.fileLabel, new File(['WEBVTT'], 'lesson.vtt', { type: 'text/vtt' }));
    await waitFor(() => expect(actions.addCaptions).toHaveBeenCalled());
    const form = vi.mocked(actions.addCaptions).mock.calls[0]?.[0];
    expect(form?.get('lessonId')).toBe(lessonId);
  });

  it('removes a caption track after asking once', async () => {
    const actions = actionsMock();
    wrap(<VideoPanel lessonId={lessonId} initial={ready} actions={actions} />);
    fireEvent.click(screen.getByRole('button', { name: t.captions.remove('English') }));
    const confirm = await screen.findAllByRole('button', { name: t.captions.remove('English') });
    fireEvent.click(confirm[confirm.length - 1]!);
    await waitFor(() =>
      expect(actions.removeCaptions).toHaveBeenCalledWith({ lessonId, trackId: 'track1' }),
    );
    expect(await screen.findByText(t.captions.none)).toBeTruthy();
  });
});
