# Builds voice.json (the slice list), lib/voice.js (word times per scene) and captions.vtt from the take,
# the take text and the transcribed word times. Silence only at scene joins and the 5-second pause.
# python3 build-voice.py <take.mp3> <take-text.txt> <scribe-words.json> <video-rich dir> <generation id> out.
# The last word is the one before the pause ("... and work it out."). docs/LESSON_RULES.md
import json, re, sys, hashlib, subprocess, numpy as np
TAKE, TEXT, WORDS, OUT, GEN, PAUSE_TOKEN = sys.argv[1:7]
SR = 44100; FPS = 30; LEAD = 0.8; TAIL = 2.4; PAUSE = 5.0
take_sha = hashlib.sha256(open(TAKE, 'rb').read()).hexdigest()
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', TAKE, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
dec_sha = hashlib.sha256(pcm).hexdigest()
x = np.frombuffer(pcm, dtype=np.int16).astype(np.float64); N = len(x)
paras = open(TEXT).read().strip().split('\n\n')
NS = len(paras); ids = [f's{i+1}' for i in range(NS)]; PS = next(i for i, p in enumerate(paras) if 'Pause the video now' in p)
W = [w for w in json.load(open(WORDS))['words'] if w['type'] == 'word']
norm = lambda s: re.sub(r"[^a-z0-9'-]", '', s.lower())
toks = []  # (scene, line, text)
for si, p in enumerate(paras):
    for li, l in enumerate(p.split('\n')):
        for t in l.split(): toks.append((si, li, t))
assert len(toks) == len(W), (len(toks), len(W))
for (si, li, t), w in zip(toks, W):
    assert norm(t) == norm(w['text']), (t, w['text'])
_sd = subprocess.run(['ffmpeg', '-nostats', '-i', TAKE, '-af', 'silencedetect=noise=-50dB:d=0.04', '-f', 'null', '-'], capture_output=True, text=True).stderr
SIL = list(zip([float(v) for v in re.findall(r'silence_start: ([0-9.]+)', _sd)], [float(v) for v in re.findall(r'silence_end: ([0-9.]+)', _sd)]))
def quiet_cut(a, b):
    """The middle of the longest real silence (below -50 dBFS) near the gap between two words."""
    near = [(e - s0, s0, e) for s0, e in SIL if e > a - 0.5 and s0 < b + 0.5 and e <= b + 0.15]
    d, s0, e = max(near)
    assert d >= 0.1, (a, b, d)
    return int((s0 + e) / 2 * SR)

# scene cuts: between the last word of a scene and the first of the next
first = {}; last = {}
for k, (si, li, t) in enumerate(toks):
    first.setdefault(si, k); last[si] = k
cuts = [0]
for si in range(1, NS):
    cuts.append(quiet_cut(W[last[si - 1]]['end'], W[first[si]]['start']))
cuts.append(N)
# the pause: after "work it out." in s6
kp = next(k for k, (si, li, t) in enumerate(toks) if si == PS and t == PAUSE_TOKEN and toks[k-1][2] == 'it')
pcut = quiet_cut(W[kp]['end'], W[kp + 1]['start'])
slices = []; scenes = []; T = 0.0
for si in range(NS):
    a, b = cuts[si], cuts[si + 1]
    parts = [(a, pcut), (pcut, b)] if si == PS else [(a, b)]
    start_s = round(T * SR)
    at = start_s + round(LEAD * SR); offs = []
    for j, (p0, p1) in enumerate(parts):
        slices.append({'from': p0, 'to': p1, 'at': at}); offs.append((p0, p1, at))
        at += (p1 - p0) + (round(PAUSE * SR) if j == 0 and len(parts) > 1 else 0)
    end_s = at  # end of speech audio of this scene
    dur = round(((end_s - start_s) / SR + TAIL) * FPS) / FPS
    def local(sec):
        smp = min(max(sec * SR, offs[0][0]), offs[-1][1])
        for p0, p1, at0 in offs:
            if p0 <= smp <= p1: return (at0 + smp - p0 - start_s) / SR
        raise ValueError(sec)
    words = [[round(local(W[k]['start']), 3), round(local(W[k]['end']), 3), toks[k][2], toks[k][1]] for k in range(first[si], last[si] + 1)]
    scenes.append({'id': ids[si], 'dur': dur, 'words': words, 'lines': paras[si].split('\n')})
    T += dur
length = round(T * SR)
assert all(s['at'] + s['to'] - s['from'] <= length for s in slices)
voice = {'format': 'ig-skool/rich-voice', 'version': 1,
         'take': {'generation': GEN, 'sha256': take_sha, 'decoded_sha256': dec_sha, 'samples': N},
         'decode': {'sample_rate': SR, 'sample_format': 's16'}, 'fade': {'samples': 0, 'first': 0},
         'slices': slices, 'length': length, 'gain': None,
         'encode': {'codec': 'aac', 'bitrate': '192k', 'sample_rate': None, 'at': 'mux'}}
open(f'{OUT}/voice.json', 'w').write(json.dumps(voice, indent=2) + '\n')
# caption chunks: sentences, long ones split at commas and colons
def chunks(words):
    out = []; cur = []
    for w in words:
        cur.append(w)
        txt = ' '.join(c[2] for c in cur)
        end_sent = re.search(r'[.?!]$', w[2])
        if end_sent: out.append(cur); cur = []
    if cur: out.append(cur)
    res = []
    for c in out:
        txt = ' '.join(z[2] for z in c)
        if len(txt) <= 70: res.append(c); continue
        # split at the punctuation nearest the middle, recursively
        def split(c):
            txt = ' '.join(z[2] for z in c)
            if len(txt) <= 70: return [c]
            best = None
            for i in range(1, len(c)):
                if re.search(r'[,:]$', c[i - 1][2]):
                    left = len(' '.join(z[2] for z in c[:i]))
                    score = abs(left - len(txt) / 2)
                    if best is None or score < best[0]: best = (score, i)
            if best is None and len(txt) > 78:
                i = min(range(1, len(c)), key=lambda i: abs(len(" ".join(z[2] for z in c[:i])) - len(txt) / 2)); best = (0, i)
            if best is None: return [c]
            return split(c[:best[1]]) + split(c[best[1]:])
        res.extend(split(c))
    return res
def show(t):
    for a, b in [('Year eight', 'Year 8'), ('eight A', '8A'), ('eight B', '8B'), ('Eight A', '8A'), ('Eight B', '8B')]: t = t.replace(a, b)
    return t
vtt = ['WEBVTT', '']; n = 0; T0 = 0.0; js = {}
for s in scenes:
    cs = chunks(s['words']); caps = []
    for i, c in enumerate(cs):
        a = c[0][0]; nxt = cs[i + 1][0][0] if i + 1 < len(cs) else None
        b = c[-1][1] + 0.6 if nxt is None or nxt - c[-1][1] > 1.6 else nxt
        caps.append([round(a, 3), round(b, 3), show(' '.join(z[2] for z in c))])
    for a, b, t in caps:
        n += 1
        f = lambda v: f'{int(v // 3600):02d}:{int(v % 3600 // 60):02d}:{v % 60:06.3f}'
        vtt += [str(n), f'{f(T0 + a)} --> {f(T0 + b)}', t, '']
    js[s['id']] = {'dur': s['dur'], 'words': [w[:3] for w in s['words']], 'caps': caps}
    T0 += s['dur']
open(f'{OUT}/captions.vtt', 'w').write('\n'.join(vtt))
open(f'{OUT}/lib/voice.js', 'w').write('// Generated from the recorded take (its word times): when each word and caption is spoken, in\n// seconds from the scene start. The scenes are timed by it: the picture follows the voice.\nwindow.VOICE = ' + json.dumps(js, separators=(',', ':')) + ';\n')
print('total', round(T, 3), 's', {s['id']: s['dur'] for s in scenes}, 'slices', len(slices))
print('cut gaps (s):', [round((W[first[i]]['start'] - W[last[i-1]]['end']), 2) for i in range(1, NS)])
