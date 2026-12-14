// Full screen of our own: the native one would cover the username. The app is portrait, so on a
// portrait window the video is turned a quarter to fill the screen in landscape. The way out is
// the close button: on an ink disc with a white ring so it shows over light and dark pictures, inside the safe
// area (clear of the status bar and the sensor housing, which a turned stage would otherwise put
// it under), above everything on the stage, with a generous touch area; Android's back button and the screen reader's escape gesture also close.
import { StatusBar } from 'expo-status-bar';
import { VideoView, type VideoPlayer } from 'expo-video';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { Icon, colors, radius } from '@/ui';
import { CLOSE_HIT_SLOP, CLOSE_RING, closeArea, type Insets } from '../model/fullscreen';
import { stageFor, type Size } from '../model/playback';
import { Watermark } from './Watermark';

export interface FullScreenVideoProps {
  visible: boolean;
  player: VideoPlayer;
  watermark: string;
  onClose: () => void;
}

export function FullScreenVideo(props: FullScreenVideoProps) {
  const { visible, player, watermark, onClose } = props;
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait']}
      testID="full-screen-modal"
    >
      <View style={styles.root}>
        {visible ? (
          <>
            <StatusBar hidden />
            <FullScreenStage
              window={window}
              insets={insets}
              watermark={watermark}
              onClose={onClose}
              video={
                <VideoView
                  player={player}
                  style={styles.video}
                  nativeControls
                  contentFit="contain"
                  fullscreenOptions={{ enable: false }}
                  allowsPictureInPicture={false}
                  accessibilityLabel={strings.learn.video.label}
                />
              }
            />
          </>
        ) : null}
      </View>
    </Modal>
  );
}

export interface FullScreenStageProps {
  window: Size;
  insets: Insets;
  watermark: string;
  video: ReactNode;
  onClose: () => void;
  /** The gallery keeps the name still. */
  moving?: boolean;
}

/** The turned stage: the video, the name over it, and the close button above both. */
export function FullScreenStage(props: FullScreenStageProps) {
  const { window, insets, watermark, video, onClose, moving } = props;
  const stage = stageFor(window.width, window.height);
  const close = closeArea(insets, stage.rotate !== '0deg');
  return (
    <View
      style={[
        styles.stage,
        {
          width: stage.width,
          height: stage.height,
          left: stage.left,
          top: stage.top,
          transform: [{ rotate: stage.rotate }],
        },
      ]}
      onAccessibilityEscape={onClose}
      testID="full-screen-stage"
    >
      {video}
      <Watermark text={watermark} avoid={[close]} moving={moving} />
      <Pressable
        onPress={onClose}
        hitSlop={CLOSE_HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel={strings.learn.video.exitFullScreen}
        style={({ pressed }) => [styles.close, close, pressed && styles.pressed]}
        testID="full-screen-close"
      >
        <Icon icon={X} tone="onInk" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.inkDeep },
  stage: { position: 'absolute' },
  video: { flex: 1 },
  close: {
    position: 'absolute',
    zIndex: 1,
    borderRadius: radius.round,
    backgroundColor: colors.controlOnVideo,
    // The ink disc shows over light frames; the white ring shows over dark ones, where the disc
    // alone melts into the picture.
    borderWidth: CLOSE_RING,
    borderColor: colors.onInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});
