// The lesson player on expo-video: the signed stream from playback-token, resume from the saved
// position, tokens renewed before they expire, the progress heartbeat, speed, captions, and a
// full screen of our own so the username stays over the video. Picture-in-picture is off. The
// player pauses when the lesson screen loses focus or the video gives way to an error. In mini
// mode (docs/adr/0073) the same view shows in a small window with its own controls; the toolbar
// and the way into full screen are hidden there.
import { isAppError } from '@ig-skool/shared';
import { useIsFocused } from 'expo-router';
import { useVideoPlayer, VideoView, type SubtitleTrack, type VideoPlayer } from 'expo-video';
import { Clock, Lock, VideoOff } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { MiniFrame } from '../model/miniPlayer';
import { StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { formatClock } from '@/lib/format';
import { useHeartbeat } from '../hooks/useHeartbeat';
import type { MiniVideo } from '../hooks/useMiniPlayer';
import { usePauseWhenHidden } from '../hooks/usePauseWhenHidden';
import { useVideoActivity } from '../hooks/useVideoActivity';
import { playbackBlocked, usePlayback } from '../hooks/usePlayback';
import { miniControlBoxes } from '../model/miniPlayer';
import { nextCaption, nextSpeed, planSource, speedLabel, type SourcePlan } from '../model/playback';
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

interface Resume {
  lastPositionS: number;
  durationS: number | null;
}

/** Loads each stream URL that arrives: the first resumes, a renewed one carries on. */
function useSource(player: VideoPlayer, url: string | undefined, resume: Resume) {
  const pending = useRef<SourcePlan | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status }) => {
      const plan = pending.current;
      if (status !== 'readyToPlay' || !plan) return;
      pending.current = null;
      if (plan.seekTo > 0) player.currentTime = plan.seekTo;
      if (plan.play) player.play();
    });
    return () => sub.remove();
  }, [player]);

  useEffect(() => {
    if (!url) return;
    pending.current = planSource({
      first: !loaded.current,
      lastPositionS: resume.lastPositionS,
      durationS: resume.durationS,
      currentTime: player.currentTime,
      playing: player.playing,
    });
    loaded.current = true;
    player.replaceAsync({ uri: url, contentType: 'hls' }).catch(() => undefined);
  }, [player, url, resume]);

  return url !== undefined;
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
  });
  // The saved position when the screen opened; later saves must not move the player.
  const [resume] = useState<Resume>(() => ({ lastPositionS, durationS }));
  const hasSource = useSource(player, playback.data?.stream_url, resume);
  const captions = useTracks(player);
  const [speed, setSpeed] = useState(1);
  const [full, setFull] = useState(false);
  const flush = useHeartbeat(player, { lessonId, durationS, enabled: hasSource });
  const focused = useIsFocused();
  const blocked = playbackBlocked(playback);
  usePauseWhenHidden(player, !focused || blocked, flush);
  const activity = useVideoActivity(player);
  const onActiveChange = props.floating?.onActiveChange;
  const canFloat = activity.started && !blocked && !locked && ready && !full;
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
            message={known ?? (code === 'conflict' ? words.noVideo : words.failed)}
            onRetry={known || code === 'conflict' ? undefined : () => void playback.refetch()}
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
            onExpand={props.floating.onExpand}
            onClose={() => {
              player.pause();
              flush();
              props.floating?.onCloseMini();
            }}
          />
        ) : null}
        <Watermark text={watermark} avoid={miniAvoid(mini)} />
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

const NO_AREAS: ReturnType<typeof miniControlBoxes> = [];

/** In the mini window the username keeps clear of its two controls. */
function miniAvoid(mini: MiniFrame | null) {
  return mini ? miniControlBoxes(mini) : NO_AREAS;
}

function Framed({ message }: { message: ReactNode }) {
  return <VideoFrame>{message}</VideoFrame>;
}

const styles = StyleSheet.create({ view: { flex: 1 } });
