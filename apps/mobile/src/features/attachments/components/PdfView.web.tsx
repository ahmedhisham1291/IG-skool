// The web export (gallery and screenshots) draws the same bundled page in a sandboxed frame with
// an opaque origin. The app's WebView bridge does not exist there, so a stand-in is put in front
// of the page's policy that passes the page's messages up to this frame.
import { createElement, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { buildPdfPage, parsePdfPageMessage } from '../model/pdfPage';
import type { PdfViewProps } from './PdfView';

export type { PdfViewProps };

const BRIDGE =
  '<script>window.ReactNativeWebView={postMessage:function(m){parent.postMessage(m,"*");}};</script>';

export function PdfView({ base64, label, onShown, onProgress, onFailed }: PdfViewProps) {
  const frame = useRef<{ contentWindow: Window | null } | null>(null);
  const srcDoc = useMemo(
    () => buildPdfPage(base64)?.replace('<head>', `<head>${BRIDGE}`) ?? null,
    [base64],
  );

  useEffect(() => {
    if (srcDoc === null) {
      onFailed();
      return undefined;
    }
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const message = parsePdfPageMessage(event.data);
      if (message?.type === 'shown') onShown(message.pages);
      else if (message?.type === 'progress') onProgress();
      else if (message?.type === 'failed') onFailed();
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [srcDoc, onShown, onProgress, onFailed]);
  if (srcDoc === null) return null;

  return (
    <View style={styles.web}>
      {createElement('iframe', {
        ref: frame,
        srcDoc,
        sandbox: 'allow-scripts',
        referrerPolicy: 'no-referrer',
        title: label,
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}

const styles = StyleSheet.create({ web: { flex: 1 } });
