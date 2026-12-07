// The phone's own tools for attachments: the system file picker, the in-app viewer (Safari View
// Controller on iPhone, Custom Tabs on Android) and the browser. Nothing is downloaded or kept.
import { ATTACHMENT_CONTENT_TYPES } from '@ig-skool/shared';
import * as DocumentPicker from 'expo-document-picker';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { colors } from '@/ui';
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

/** Shows a file in the in-app viewer; the person closes it to come back. */
export async function showInViewer(url: string): Promise<void> {
  await WebBrowser.openBrowserAsync(url, {
    dismissButtonStyle: 'close',
    readerMode: false,
    controlsColor: colors.ink,
    toolbarColor: colors.surface,
    enableBarCollapsing: true,
    enableDefaultShareMenuItem: false,
    showInRecents: false,
  });
}

/** Opens a link in the browser the person uses. */
export async function openInBrowser(url: string): Promise<void> {
  await Linking.openURL(url);
}
