# Measures a finished video: length, silence at every scene join, loudness, and makes its contact sheet.
# python3 measure.py <video.mp4> <video-rich dir> <sheet.jpg> <t1,t2,...> (needs ffmpeg and Pillow)
import array
import math
import os
import re
import subprocess
import sys
import tempfile

from PIL import Image

mp4, rich, out, times = sys.argv[1:5]
voice = open(f'{rich}/lib/voice.js').read()
durs = [float(d) for d in re.findall(r'"?\bdur"?: ?([0-9.]+)', voice)]
length = subprocess.run(
    ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4],
    capture_output=True, text=True, check=True).stdout.strip()
print('length', length, 's; the scenes add up to', round(sum(durs), 3), 's')

RATE = 16000
pcm = array.array('h', subprocess.run(
    ['ffmpeg', '-v', 'error', '-i', mp4, '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'],
    capture_output=True, check=True).stdout)


def level(x, y):
    s = pcm[int(x * RATE) : int(y * RATE)]
    return 20 * math.log10(max(1, math.sqrt(sum(v * v for v in s) / max(1, len(s)))) / 32768)


at, silent = 0, True
for d in durs[:-1]:
    at += d
    db = level(at - 0.05, at + 0.05)
    silent = silent and db < -50
    print(f'join {int(at // 60)}:{at % 60:04.1f}  {db:.1f} dB')
print('all silent' if silent else 'NOT silent at every join')

log = subprocess.run(
    ['ffmpeg', '-nostats', '-i', mp4, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
    capture_output=True, text=True).stderr
print(*re.findall(r'(?m)^ +(?:I|Peak): .*$', log))

with tempfile.TemporaryDirectory() as tmp:
    frames = []
    for i, t in enumerate(times.split(',')):
        png = os.path.join(tmp, f'{i}.png')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', t, '-i', mp4, '-frames:v', '1', png], check=True)
        frames.append(Image.open(png).convert('RGB').resize((960, 540)))
    sheet = Image.new('RGB', (1920, 540 * ((len(frames) + 1) // 2)), 'white')
    for i, f in enumerate(frames):
        sheet.paste(f, ((i % 2) * 960, (i // 2) * 540))
    sheet.save(out, quality=85)
print(out)
