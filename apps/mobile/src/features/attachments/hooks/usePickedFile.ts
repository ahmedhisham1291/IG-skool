// The add-file screen's picker: it keeps the picker's copy of the file while it is the one picked,
// and deletes it when another file replaces it or the screen closes. A sent file's copy is deleted
// by sendAttachment; a failed send keeps it, so Add can try again (docs/adr/0084).
import { useCallback, useEffect, useRef } from 'react';
import { discardPickedFile, pickFile } from '../api/device';
import type { PickedFile } from '../model/files';

export function usePickedFile(): () => Promise<PickedFile | null> {
  const current = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (current.current) discardPickedFile(current.current);
    },
    [],
  );
  return useCallback(async () => {
    const file = await pickFile();
    if (file) {
      if (current.current && current.current !== file.uri) discardPickedFile(current.current);
      current.current = file.uri;
    }
    return file;
  }, []);
}
