// Sends a video file straight from the browser to its Mux direct upload URL with one PUT, so the
// file never passes through our servers. XMLHttpRequest because fetch reports no upload
// progress. The URL is secret: it is never logged.

import { AppError } from '@ig-skool/shared';

import type { UploadFile } from '../model/types';

export const uploadFile: UploadFile = (url, file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(1);
        resolve();
      } else {
        reject(new AppError('internal', `upload answered ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new AppError('network', 'upload failed'));
    xhr.onabort = () => reject(new DOMException('Upload cancelled', 'AbortError'));
    signal.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(file);
  });
