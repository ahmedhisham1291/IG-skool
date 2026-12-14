// Full screen of our own: the native one would cover the username. The app is portrait, so on a
// portrait window the video is turned a quarter to fill the screen in landscape.
import { VideoView, type VideoPlayer } from 'expo-video';
import { X } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { strings } from '@/strings';
import { Icon, colors, layout, radius, space } from '@/ui';
import { stageFor } from '../model/playback';
import type { PictureTone } from '../model/watermark';
import { VIDEO_SURFACE, Watermark } from './Watermark';

export interface FullScreenVideoProps {
  visible: boolean;
  player: VideoPlayer;
  watermark: string;
  /** What is under the name where the platform cannot blend. */
  picture: PictureTone;
  onFirstFrame: () => void;
  onClose: () => void;
}

export function FullScreenVideo(props: FullScreenVideoProps) {
  const { visible, player, watermark, picture, onFirstFrame, onClose } = props;
  const { width, height } = useWindowDimensions();
  const stage = stageFor(width, height);
  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait']}
    >
      <View style={styles.root}>
        {visible ? (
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
          >
            <VideoView
              player={player}
              style={styles.video}
              nativeControls
              contentFit="contain"
              fullscreenOptions={{ enable: false }}
              allowsPictureInPicture={false}
              accessibilityLabel={strings.learn.video.label}
              surfaceType={VIDEO_SURFACE}
              onFirstFrameRender={onFirstFrame}
            />
            <Watermark text={watermark} picture={picture} />
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={strings.learn.video.exitFullScreen}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <Icon icon={X} tone="onInk" />
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.inkDeep },
  stage: { position: 'absolute' },
  video: { flex: 1 },
  close: {
    position: 'absolute',
    top: space(4),
    left: space(4),
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});
