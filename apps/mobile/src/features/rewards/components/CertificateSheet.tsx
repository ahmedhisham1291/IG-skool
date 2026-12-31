// A certificate to look at. A parent can send it; a kid cannot, because the app sends nothing of a
// child outside without the parent.
import { AppError } from '@ig-skool/shared';
import { useMutation } from '@tanstack/react-query';
import { useRef, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import type Svg from 'react-native-svg';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Button, Notice, Sheet, Text, space, type ErrorWords } from '@/ui';
import { sharePicture } from '../api/share';
import type { CertificateData } from '../model/certificate';
import { Certificate } from './Certificate';

const words = strings.rewards.certificate;

export interface CertificateViewProps {
  data: CertificateData | null;
  onClose: () => void;
  /** Left out for a kid. */
  share?: { onShare: () => void; sharing: boolean; error: ErrorWords | null };
  picture?: Ref<Svg>;
}

export function CertificateView({ data, onClose, share, picture }: CertificateViewProps) {
  return (
    <Sheet visible={data !== null} onClose={onClose} title={words.title}>
      {data ? (
        <View style={styles.body}>
          <Certificate ref={picture} data={data} />
          {share?.error ? <Notice tone="danger" message={share.error} /> : null}
          {share ? (
            <Button label={words.share} onPress={share.onShare} loading={share.sharing} />
          ) : (
            <Text variant="body" tone="textMuted">
              {words.askParent}
            </Text>
          )}
        </View>
      ) : null}
    </Sheet>
  );
}

/** For a parent: with the way to send it. */
export function CertificateSheet({
  data,
  onClose,
}: Pick<CertificateViewProps, 'data' | 'onClose'>) {
  const picture = useRef<Svg>(null);
  const share = useMutation({
    mutationFn: async () => {
      if (!picture.current) throw new AppError('internal', 'no picture to share');
      await sharePicture(picture.current, words.title);
    },
  });
  return (
    <CertificateView
      data={data}
      onClose={onClose}
      picture={picture}
      share={{
        onShare: () => share.mutate(),
        sharing: share.isPending,
        error: share.error ? showError(share.error, { message: words.failed }) : null,
      }}
    />
  );
}

const styles = StyleSheet.create({ body: { gap: space(4) } });
