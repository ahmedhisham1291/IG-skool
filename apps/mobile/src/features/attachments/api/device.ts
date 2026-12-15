// The phone's own tools for attachments: the system file picker and the browser, for links only.
// Files are never handed to the system browser: they open in the app's own viewer, under the
// screenshot block (docs/adr/0082).
import { ATTACHMENT_CONTENT_TYPES } from '@ig-skool/shared';
import * as DocumentPicker from 'expo-document-picker';
import * as Linking from 'expo-linking';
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

/** Opens a link in the browser the person uses. */
export async function openInBrowser(url: string): Promise<void> {
  await Linking.openURL(url);
}
