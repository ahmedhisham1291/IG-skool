// The real narrator: ElevenLabs text to speech with character timestamps
// (POST /v1/text-to-speech/{voice_id}/with-timestamps, docs read on 14 Dec 2026). The key goes in
// the xi-api-key header and is never printed. One take per scene; a failed request is retried
// (it is not charged), a finished one never is.
const API = 'https://api.elevenlabs.io';

export class NarrationError extends Error {}

/** The first and last spoken moments of a clip from its character alignment. */
export function speechSpan(alignment) {
  const chars = alignment?.characters ?? [];
  const starts = alignment?.character_start_times_seconds ?? [];
  const ends = alignment?.character_end_times_seconds ?? [];
  let first = chars.findIndex((c) => c.trim() !== '');
  let last = chars.length - 1;
  while (last >= 0 && chars[last].trim() === '') last--;
  if (first < 0 || last < 0) throw new NarrationError('narration.no_alignment');
  return { speechStart: starts[first], speechEnd: ends[last] };
}

export class ElevenLabsNarrator {
  constructor({
    apiKey,
    voice,
    fetchFn = fetch,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  }) {
    this.apiKey = apiKey;
    this.voice = voice;
    this.fetch = fetchFn;
    this.sleep = sleep;
  }

  async #call(pathAndQuery, init = {}) {
    for (let attempt = 1; ; attempt++) {
      const res = await this.fetch(`${API}${pathAndQuery}`, {
        ...init,
        headers: {
          'xi-api-key': this.apiKey,
          'content-type': 'application/json',
          ...(init.headers ?? {}),
        },
      });
      if (res.ok) return res.json();
      if ((res.status === 429 || res.status >= 500) && attempt < 4) {
        await this.sleep(2000 * attempt);
        continue;
      }
      if (res.status === 401 || res.status === 403)
        throw new NarrationError(
          `narration.refused_${res.status} (check ELEVENLABS_API_KEY and its permissions)`,
        );
      throw new NarrationError(`narration.http_${res.status}`);
    }
  }

  /** Checks the configured voice id, or finds the voice by its name. Fails with one clear line. */
  async resolveVoice() {
    const { voice_id: id, voice_name: name } = this.voice;
    if (id) {
      const found = await this.#call(`/v2/voices?voice_ids=${encodeURIComponent(id)}&page_size=1`);
      if ((found.voices ?? []).some((v) => v.voice_id === id)) return id;
    }
    const byName = await this.#call(`/v2/voices?search=${encodeURIComponent(name)}&page_size=20`);
    const matches = (byName.voices ?? []).filter((v) =>
      String(v.name).toLowerCase().startsWith(name.toLowerCase()),
    );
    const ids = [...new Set(matches.map((v) => v.voice_id))];
    if (ids.length !== 1)
      throw new NarrationError(
        `narration.voice_not_found: the voice "${name}" is not in this ElevenLabs account. Add it in ElevenLabs (Voices, Voice library, search "${name}", Add to my voices), then run again.`,
      );
    return ids[0];
  }

  async speak(text) {
    const voiceId = this.voiceId ?? (this.voiceId = await this.resolveVoice());
    const body = await this.#call(
      `/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=${this.voice.output_format}`,
      {
        method: 'POST',
        body: JSON.stringify({
          text,
          model_id: this.voice.model_id,
          voice_settings: this.voice.voice_settings,
        }),
      },
    );
    if (typeof body.audio_base64 !== 'string') throw new NarrationError('narration.no_audio');
    return { audio: Buffer.from(body.audio_base64, 'base64'), ...speechSpan(body.alignment) };
  }
}

/** For tests and dry runs: no network; speech fills the scene's planned length. */
export class SilentNarrator {
  constructor({ audio, workDir }) {
    this.audio = audio;
    this.workDir = workDir;
    this.n = 0;
  }
  async speak(text) {
    const seconds = Math.max(1.5, text.split(/\s+/).length / 2.4);
    const file = `${this.workDir}/silent-${++this.n}.wav`;
    await this.audio.silence(seconds, file);
    const { readFile } = await import('node:fs/promises');
    return { audio: await readFile(file), speechStart: 0.1, speechEnd: seconds - 0.1 };
  }
}
