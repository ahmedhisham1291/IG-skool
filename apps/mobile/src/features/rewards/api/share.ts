// Sends a picture through the phone's own share sheet.
import { AppError } from '@ig-skool/shared';
import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import type Svg from 'react-native-svg';

const PICTURE = { width: 1600, height: 1133 };
/** A drawing that never answers must not leave the button turning. */
const DRAW_MS = 5000;

function pngOf(svg: Svg): Promise<string> {
  return new Promise((resolve, reject) => {
    const late = setTimeout(() => reject(new AppError('internal', 'picture not drawn')), DRAW_MS);
    svg.toDataURL((base64) => {
      clearTimeout(late);
      resolve(base64);
    }, PICTURE);
  });
}

/** The file is in the cache folder and is written over by the next one. */
export async function sharePicture(svg: Svg, title: string): Promise<void> {
  if (!(await isAvailableAsync())) throw new AppError('internal', 'sharing not available');
  const png = await pngOf(svg);
  const file = new File(Paths.cache, 'certificate.png');
  file.create({ overwrite: true });
  await file.write(png, { encoding: 'base64' });
  await shareAsync(file.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
}
