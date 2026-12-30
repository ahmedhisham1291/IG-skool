// The lesson player on expo-video: the signed stream from playback-token, started by itself when
// the lesson opens (docs/adr/0151), resume from the saved position, tokens renewed before they expire, the progress heartbeat, speed, captions, and a
// full screen of our own so the username stays over the video. A stream that fails gives way to a
// message with Retry, which goes on from the same place. Picture-in-picture is off. The
// player pauses when the lesson screen loses focus or the video gives way to an error. In mini
// mode (docs/adr/0073) the same view shows in a small window with its own controls; the toolbar
// and the way into full screen are hidden there. The username keeps clear of the window's
// controls at whatever size the kid makes it (W130).
import { isAppError } from '@ig-skool/shared';
import { useIsFocused } from 'expo-router';
import { useVideoPlayer, VideoView, type SubtitleTrack, type VideoPlayer } from 'expo-video';
import { Clock, Lock, VideoOff } from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { showError } from '@/lib/errors';
import { formatClock } from '@/lib/format';
import { useHeartbeat } from '../hooks/useHeartbeat';
import type { MiniVideo } from '../hooks/useMiniPlayer';
import { usePauseWhenHidden } from '../hooks/usePauseWhenHidden';
import { useVideoActivity } from '../hooks/useVideoActivity';
import { useVideoSource, type Resume } from '../hooks/useVideoSource';
import { playbackBlocked, usePlayback } from '../hooks/usePlayback';
import { miniControlBoxes } from '../model/miniPlayer';
import { nextCaption, nextSpeed, speedLabel } from '../model/playback';
import { FullScreenVideo } from './FullScreenVideo';
import { MiniControls } from './MiniControls';
import { PlayerToolbar } from './PlayerToolbar';
import { VideoFrame, VideoLoading, VideoMessage } from './VideoFrame';
import { Watermark } from './Watermark';

export interface LessonVideoProps {
  lessonId: string;
  /** The video is ready on the server. */
  ready: boolean;
  /** Lessons are locked (no free period): the server refuses the tokens. */
  locked: boolean;
  durationS: number | null;
  lastPositionS: number;
  /** The mini player's state from the lesson screen; left out, the video stays in the page. */
  floating?: MiniVideo;
}

// expo-video is driven by setting properties on the player object.
function setRate(player: VideoPlayer, rate: number) {
  player.playbackRate = rate;
}

function selectTrack(player: VideoPlayer, track: SubtitleTrack | null) {
  player.subtitleTrack = track;
}

function useTracks(player: VideoPlayer) {
  const [tracks, setTracks] = useState<SubtitleTrack[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  useEffect(() => {
    const sub = player.addListener('availableSubtitleTracksChange', (e) => {
      setTracks(e.availableSubtitleTracks);
    });
    return () => sub.remove();
  }, [player]);
  const cycle = () => {
    const next = nextCaption(tracks.length, index);
    setIndex(next);
    selectTrack(player, next === null ? null : (tracks[next] ?? null));
  };
  return { tracks, index, cycle };
}

export function LessonVideo(props: LessonVideoProps) {
  const { lessonId, ready, locked, durationS, lastPositionS } = props;
  const words = strings.learn.video;
  const playback = usePlayback(lessonId, ready && !locked);
  const watermark = playback.data?.watermark ?? '';
  const player = useVideoPlayer(null, (p) => {
    p.timeUpdateEventInterval = 1;
    p.staysActiveInBackground = false;
    p.showNowPlayingNotification = false;
    p.allowsExternalPlayback = false;
    // Android starts once one second is there, in place of two; iOS decides for itself.
    p.bufferOptions = { minBufferForPlayback: 1 };
  });
  // The saved position when the screen opened; later saves must not move the player.
  const [resume] = useState<Resume>(() => ({ lastPositionS, durationS }));
  const source = useVideoSource(player, playback, resume);
  const captions = useTracks(player);
  const [speed, setSpeed] = useState(1);
  const [full, setFull] = useState(false);
  const flush = useHeartbeat(player, {
    lessonId,
    durationS,
    enabled: source.loaded,
    positionOf: source.position,
  });
  const focused = useIsFocused();
  const blocked = playbackBlocked(playback);
  const stopped = blocked || source.failure !== null;
  usePauseWhenHidden(player, !focused || stopped, () => {
    // An error frame hides the video too, but the kid is still here and waits for it.
    if (!focused) source.stayPaused();
    flush();
  });
  const activity = useVideoActivity(player);
  const onActiveChange = props.floating?.onActiveChange;
  const canFloat = activity.started && !stopped && !locked && ready && !full;
  useEffect(() => {
    onActiveChange?.(canFloat);
  }, [onActiveChange, canFloat]);
  const mini = props.floating?.mini ?? null;

  if (locked) return <Framed message={<VideoMessage icon={Lock} message={words.locked} />} />;
  if (!ready) return <Framed message={<VideoMessage icon={Clock} message={words.noVideo} />} />;
  if (playback.isPending) return <Framed message={<VideoLoading />} />;
  if (blocked || !playback.data) {
    const code = isAppError(playback.error) ? playback.error.code : 'internal';
    const known =
      code === 'not_configured' ? words.notSetUp : code === 'forbidden' ? words.locked : null;
    return (
      <Framed
        message={
          <VideoMessage
            icon={VideoOff}
            message={showError(playback.error, {
              message: known ?? (code === 'conflict' ? words.noVideo : words.failed),
            })}
            onRetry={known || code === 'conflict' ? undefined : () => void playback.refetch()}
            retrying={playback.isFetching}
          />
        }
      />
    );
  }

  if (source.failure) {
    return (
      <Framed
        message={
          <VideoMessage
            icon={VideoOff}
            message={showError(source.failure, { message: words.failed })}
            onRetry={source.retry}
            retrying={playback.isFetching}
          />
        }
      />
    );
  }

  const track = captions.index === null ? null : captions.tracks[captions.index];
  const toolbar = mini ? null : (
    <PlayerToolbar
      speed={speedLabel(speed)}
      onSpeed={() => {
        const next = nextSpeed(speed);
        setRate(player, next);
        setSpeed(next);
      }}
      captions={
        captions.tracks.length === 0
          ? null
          : track
            ? words.captionsOn(track.label)
            : words.captionsOff
      }
      captionsOn={track !== null && track !== undefined}
      onCaptions={captions.cycle}
      onFullScreen={() => setFull(true)}
      length={durationS ? words.duration(formatClock(durationS)) : undefined}
    />
  );

  return (
    <>
      <VideoFrame testID="lesson-video">
        {full ? null : (
          <VideoView
            player={player}
            style={styles.view}
            nativeControls={!mini}
            contentFit="contain"
            fullscreenOptions={{ enable: false }}
            allowsPictureInPicture={false}
            accessibilityLabel={words.label}
          />
        )}
        {mini && props.floating ? (
          <MiniControls
            playing={activity.playing}
            onToggle={() => (activity.playing ? player.pause() : player.play())}
            touch={props.floating.touch}
            onClose={() => {
              player.pause();
              flush();
              props.floating?.onCloseMini();
            }}
          />
        ) : null}
        <Watermark text={watermark} avoid={mini ? miniControlBoxes : undefined} />
      </VideoFrame>
      {toolbar}
      <FullScreenVideo
        visible={full}
        player={player}
        watermark={watermark}
        onClose={() => setFull(false)}
      />
    </>
  );
}

function Framed({ message }: { message: ReactNode }) {
  return <VideoFrame>{message}</VideoFrame>;
}

const styles = StyleSheet.create({ view: { flex: 1 } });
