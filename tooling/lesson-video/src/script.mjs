// Reads a lesson's video/script.md: numbered scenes with Narration, On screen and Duration.

const SCENE = /^##\s+Scene\s+(\d+)\s*[:—–-]\s*(.*)$/gm;

function section(body, label, next) {
  const start = body.indexOf(`**${label}:**`);
  if (start < 0) return '';
  const from = start + label.length + 5;
  const end = next.map((n) => body.indexOf(`**${n}:**`, from)).filter((i) => i >= 0);
  return body.slice(from, end.length ? Math.min(...end) : undefined);
}

export function parseScript(markdown) {
  const heads = [...markdown.matchAll(SCENE)];
  if (heads.length === 0) throw new Error('script_has_no_scenes');
  return heads.map((h, i) => {
    const body = markdown.slice(
      h.index + h[0].length,
      i + 1 < heads.length ? heads[i + 1].index : undefined,
    );
    const narration = section(body, 'Narration', ['On screen', 'Duration'])
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^"(.*)"$/s, '$1')
      .trim();
    const dur = /\*\*Duration:\*\*\s*([\d.]+)\s*s/.exec(body);
    if (!dur) throw new Error(`scene_${h[1]}_has_no_duration`);
    if (!narration) throw new Error(`scene_${h[1]}_has_no_narration`);
    return { number: Number(h[1]), title: h[2].trim(), narration, duration: Number(dur[1]) };
  });
}
