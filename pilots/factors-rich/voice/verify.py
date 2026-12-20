# Checks that the voice track is the take untouched: every piece equals the take's samples, and
# everything between the pieces is silence. Usage: verify.py voice.wav take.wav sentence-times.json
import json, sys, wave, numpy as np
def read(p):
  w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16), w.getframerate()
v, sr = read(sys.argv[1]); t, sr2 = read(sys.argv[2]); plan = json.load(open(sys.argv[3]))
assert sr == sr2 == plan['sample_rate']
mask = np.zeros(len(v), bool); covered = 0
for p in plan['pieces']:
  (i0, i1), d0 = p['take_samples'], p['at_sample']
  assert np.array_equal(v[d0:d0 + i1 - i0], t[i0:i1]), p
  mask[d0:d0 + i1 - i0] = True; covered += i1 - i0
print('pieces identical to the take: yes; take used', round(covered / sr, 3), 'of', round(len(t) / sr, 3), 's; silence elsewhere:', not v[~mask].any())
