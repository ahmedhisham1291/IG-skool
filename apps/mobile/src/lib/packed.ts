// Large texts bundled with the app (the labs, the PDF viewer) are kept packed, as gzip in base64, and
// unpacked when they are opened (docs/adr/0154). As plain strings they were most of the app's code:
// the phone's engine keeps a text with one character outside ASCII at two bytes a character.
import { gunzipSync, strFromU8 } from 'fflate';

/** The text that `pack()` of the generating script packed. */
export function unpack(packed: string): string {
  const binary = atob(packed);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return strFromU8(gunzipSync(bytes));
}
