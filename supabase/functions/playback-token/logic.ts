// playback-token: signed Mux tokens for one lesson's video. The shared guard checks the role and
// the strong session (a kid's registered device session, aal2 for adults); can_access_lesson()
// decides the lesson. Kids play; parents, teachers, editors and admins who may see the lesson
// preview it. Both tokens last PLAYBACK_TOKEN_TTL_S (2 hours). No DRM.
import type { z } from 'zod';
import { AppError, PLAYBACK_TOKEN_TTL_S } from '@ig-skool/shared';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { VideoDeps } from '../_shared/video_ports.ts';
import { input, type output } from './schema.ts';

export function streamUrl(playbackId: string, token: string): string {
  return `https://stream.mux.com/${encodeURIComponent(playbackId)}.m3u8?token=${token}`;
}

export function thumbnailUrl(playbackId: string, token: string): string {
  return `https://image.mux.com/${encodeURIComponent(playbackId)}/thumbnail.jpg?token=${token}`;
}

export function makeSpec(
  getVideo: () => VideoDeps,
): FunctionSpec<typeof input, z.infer<typeof output>> {
  return {
    name: 'playback-token',
    guard: { roles: ['kid', 'parent', 'teacher', 'editor', 'admin'] },
    input,
    rateLimit: [
      { max: 30, windowS: 60 },
      { max: 300, windowS: 3600 },
    ],
    async run(ctx, body) {
      const { caller, learning } = ctx;
      const { videos, signer } = getVideo();
      if (!signer) throw new AppError('not_configured', 'Video is not set up.');
      if (!(await learning.canAccessLesson(caller.id, body.lesson_id)))
        throw new AppError('forbidden', 'No access to this lesson.');
      const video = await videos.getVideo(body.lesson_id);
      const playbackId = video?.mux_playback_id;
      if (!video || video.status !== 'ready' || !playbackId)
        throw new AppError('conflict', 'The lesson has no ready video.');

      const expiresAt = new Date(ctx.now().getTime() + PLAYBACK_TOKEN_TTL_S * 1000);
      const [token, thumbnailToken] = await Promise.all([
        signer.sign(playbackId, 'v', expiresAt),
        signer.sign(playbackId, 't', expiresAt),
      ]);
      return {
        lesson_id: body.lesson_id,
        playback_id: playbackId,
        token,
        thumbnail_token: thumbnailToken,
        stream_url: streamUrl(playbackId, token),
        thumbnail_url: thumbnailUrl(playbackId, thumbnailToken),
        expires_at: expiresAt.toISOString(),
        duration_s: video.duration_s,
        captions: video.text_tracks
          .filter((t) => t.status === 'ready')
          .map((t) => ({
            language_code: t.language_code,
            name: t.name,
            closed_captions: t.closed_captions,
          })),
        watermark: (caller.role === 'kid' ? caller.username : caller.displayName) ?? caller.role,
      };
    },
  };
}
