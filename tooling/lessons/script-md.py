# Writes video-rich/script.md from the take text, with each scene's length from lib/voice.js.
# python3 script-md.py <take-text.txt> <video-rich dir> <title> <lesson id> <generation id> <cast index> <kids> <"scene title|scene title|...">
import re
import sys

text, rich, title, lesson, gen, index, kids, titles = sys.argv[1:9]
paras = open(text).read().strip().split('\n\n')
voice = open(f'{rich}/lib/voice.js').read()
durs = [float(d) for d in re.findall(r'"?\bdur"?: ?([0-9.]+)', voice)]
titles = titles.split('|')
assert len(titles) == len(paras) == len(durs), (len(titles), len(paras), len(durs))
out = [
    f'# Narration: {title} ({lesson}, rich look, Year 8 tone)', '',
    'The captions are the narrator\u2019s words, timed by the recorded take (`lib/voice.js`, from its word times). '
    f'One ElevenLabs take, voice "IG Skoool", model eleven_v4, generation {gen}, used untouched: silence only at '
    f'scene joins and the 5-second pause. Kids: `Cast.choose({index}, 3)` = {kids}. Every number is worked out in '
    '`lib/data.js` (the page stops if one differs); `node video-rich/check-numbers.mjs` prints them.', '',
]
for i, (t, p, d) in enumerate(zip(titles, paras, durs)):
    out += [f'## Scene {i + 1}: {t} ({d:.1f} s)', '', ' '.join(p.split('\n')), '']
open(f'{rich}/script.md', 'w').write('\n'.join(out))
