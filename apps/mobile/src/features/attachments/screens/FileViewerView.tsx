// The in-app file viewer: a close button and the file's name at the top, then the file itself,
// in its loading, error and ready states. A PDF is drawn by the bundled page and shows a still
// skeleton until its pages are drawn; an image is shown in the app's own image view. There is no
// share, save or "open in" control anywhere (docs/adr/0084). Plain props, for the gallery.
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  ErrorState,
  HeaderButton,
  RemoteImage,
  Skeleton,
  Text,
  colors,
  layout,
  radius,
  space,
} from '@/ui';
import { PdfView } from '../components/PdfView';
import { PDF_DRAW_LIMIT_MS, PDF_TOTAL_LIMIT_MS } from '../model/pdfPage';
import type { OpenedFile } from '../model/viewer';

const words = strings.attachments.viewer;

export interface FileViewerViewProps {
  title: string;
  state: ViewState<OpenedFile>;
  onClose: () => void;
  onRetry: () => void;
}

type Drawing = { status: 'drawing' } | { status: 'shown'; pages: number } | { status: 'failed' };

function Loading() {
  return (
    <View style={styles.pad} accessible accessibilityLabel={words.loading}>
      <Skeleton height={440} radius={radius.card} />
    </View>
  );
}

/**
 * The PDF page; Retry after a failed drawing starts a new page with the same bytes. A page that
 * sends nothing for PDF_DRAW_LIMIT_MS counts as failed, so the skeleton never stays for ever; each
 * progress message starts the wait again, but never past PDF_TOTAL_LIMIT_MS in all, and each
 * retry waits once longer, so a file that is only slow opens in the end.
 */
function Pdf({ title, base64 }: { title: string; base64: string }) {
  const [drawing, setDrawing] = useState<Drawing>({ status: 'drawing' });
  const [attempt, setAttempt] = useState(0);
  const [heard, setHeard] = useState(0);
  const waiting = drawing.status === 'drawing';
  useEffect(() => {
    if (!waiting) return undefined;
    const limit = PDF_DRAW_LIMIT_MS * (attempt + 1);
    const timer = setTimeout(() => setDrawing({ status: 'failed' }), limit);
    return () => clearTimeout(timer);
  }, [waiting, attempt, heard]);
  useEffect(() => {
    if (!waiting) return undefined;
    const limit = PDF_TOTAL_LIMIT_MS * (attempt + 1);
    const timer = setTimeout(() => setDrawing({ status: 'failed' }), limit);
    return () => clearTimeout(timer);
  }, [waiting, attempt]);
  if (drawing.status === 'failed') {
    const retry = () => {
      setDrawing({ status: 'drawing' });
      setAttempt((n) => n + 1);
    };
    return (
      <View style={styles.pad}>
        <ErrorState message={strings.attachments.openFailed} onRetry={retry} />
      </View>
    );
  }
  return (
    <View style={styles.flex}>
      {drawing.status === 'shown' ? (
        <Text variant="body" tone="textMuted" style={styles.pages}>
          {words.pages(drawing.pages)}
        </Text>
      ) : null}
      <View style={styles.flex}>
        <PdfView
          key={attempt}
          base64={base64}
          label={words.pdf(title)}
          onShown={(pages) => setDrawing({ status: 'shown', pages })}
          onProgress={() => setHeard((n) => n + 1)}
          onFailed={() => setDrawing({ status: 'failed' })}
        />
        {drawing.status === 'drawing' ? (
          <View style={styles.cover}>
            <Loading />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Body({ title, state, onRetry }: Omit<FileViewerViewProps, 'onClose'>) {
  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') {
    return (
      <View style={styles.pad}>
        <ErrorState
          message={state.message}
          offline={state.offline}
          retrying={state.retrying}
          onRetry={onRetry}
        />
      </View>
    );
  }
  const file = state.data;
  if (file.kind === 'pdf') return <Pdf title={title} base64={file.base64} />;
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.pad}
      maximumZoomScale={4}
      minimumZoomScale={1}
      centerContent
    >
      <RemoteImage uri={file.uri} description={title} onRefresh={onRetry} />
    </ScrollView>
  );
}

export function FileViewerView({ title, state, onClose, onRetry }: FileViewerViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top }]} testID="file-viewer">
      <View style={styles.head}>
        <HeaderButton kind="close" onPress={onClose} accessibilityLabel={words.close} />
        <Text variant="heading" numberOfLines={2} style={styles.flex}>
          {title}
        </Text>
      </View>
      <View style={[styles.flex, { paddingBottom: insets.bottom }]}>
        <Body title={title} state={state} onRetry={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    paddingHorizontal: space(4),
    paddingVertical: space(2),
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.line,
  },
  flex: { flex: 1 },
  pad: { padding: space(6) },
  pages: { paddingHorizontal: space(6), paddingTop: space(3) },
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.paper,
  },
});
