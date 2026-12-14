// Full screen of our own: the native one would cover the username. The app is portrait, so on a
// portrait window the video is turned a quarter to fill the screen in landscape. The one video
// view moves here from the lesson (the inline one is unmounted) and shows no native controls:
// our controls (FullScreenControls) are the only thing above the picture that takes touches, so
// the way out never depends on the native player. Ways out: the worded "Exit full screen" pill,
// always shown inside the safe area; the end of the video; Android's back button; the screen
// reader's escape gesture (docs/adr/0069).
import { StatusBar } from 'expo-status-bar';
import { VideoView, type VideoPlayer } from 'expo-video';
import type { ReactNode } from 'react';
import { Modal, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { colors } from '@/ui';
import { useFullScreenPlayer, type FullScreenPlayer } from '../hooks/useFullScreenPlayer';
import { exitArea, type Insets } from '../model/fullscreen';
import { FullScreenControls } from './FullScreenControls';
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
        {visible ? <Playing player={player} watermark={watermark} onClose={onClose} /> : null}
      </View>
    </Modal>
  );
}

/** Mounted only while full screen is open, so its listeners and timers live no longer. */
function Playing({ player, watermark, onClose }: Omit<FullScreenVideoProps, 'visible'>) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const state = useFullScreenPlayer(player, onClose);
  return (
    <>
      <StatusBar hidden />
      <FullScreenStage
        window={window}
        insets={insets}
        watermark={watermark}
        onClose={onClose}
        state={state}
        video={
          <VideoView
            player={player}
            style={styles.video}
            nativeControls={false}
            contentFit="contain"
            fullscreenOptions={{ enable: false }}
            allowsPictureInPicture={false}
            accessibilityLabel={strings.learn.video.label}
            testID="full-screen-video"
          />
        }
      />
    </>
  );
}

export interface FullScreenStageProps {
  window: Size;
  insets: Insets;
  watermark: string;
  video: ReactNode;
  onClose: () => void;
  state: FullScreenPlayer;
  /** The gallery keeps the name still. */
  moving?: boolean;
}

/** The turned stage: the video, the name over it, and our controls above both. */
export function FullScreenStage(props: FullScreenStageProps) {
  const { window, insets, watermark, video, onClose, state, moving } = props;
  const stage = stageFor(window.width, window.height);
  const exit = exitArea(insets, stage.rotate !== '0deg');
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
      <Watermark text={watermark} avoid={[exit]} moving={moving} />
      <FullScreenControls state={state} exit={exit} onExit={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.inkDeep },
  stage: { position: 'absolute' },
  video: { flex: 1 },
});
