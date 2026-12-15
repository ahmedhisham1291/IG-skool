// The phone's own tools for attachments: the system file picker and the browser, for links only.
// Files are never handed to the system browser: they open in the app's own viewer, under the
// screenshot block (docs/adr/0084).
import { ATTACHMENT_CONTENT_TYPES, toAppError } from '@ig-skool/shared';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { logger } from '@/lib/logger';
import type { PickedFile } from '../model/files';

/** Opens the system picker for one PDF, PNG or JPEG. Null when the person cancels. */
export async function pickFile(): Promise<PickedFile | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [...ATTACHMENT_CONTENT_TYPES],
    copyToCacheDirectory: true,
    multiple: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  return {
    uri: asset.uri,
    name: asset.name,
    size: typeof asset.size === 'number' ? asset.size : null,
    mimeType: asset.mimeType ?? null,
  };
}

/**
 * Deletes the copy of a picked file that the picker made in the app's cache, once its upload
 * has ended. A copy already gone is fine, and a failed delete never fails the upload: the system
 * may clear the cache later. The web picker makes no copy.
 */
export function discardPickedFile(uri: string): void {
  if (Platform.OS === 'web') return;
  try {
    const copy = new File(uri);
    if (copy.exists) copy.delete();
  } catch (error) {
    logger.error('Picked file not deleted', { reason: toAppError(error).code });
  }
}

/** Opens a link in the browser the person uses. */
export async function openInBrowser(url: string): Promise<void> {
  await Linking.openURL(url);
}
