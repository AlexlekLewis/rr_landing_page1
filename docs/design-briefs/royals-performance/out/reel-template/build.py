"""A Royals Performance reel: frames + music + sound design -> 9:16 mp4 at -14 LUFS.
usage: python3 build.py data/<slug>.json music.mp3 out.mp4   (run render.mjs first)"""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
data = json.load(open(sys.argv[1])); music, out = sys.argv[2], sys.argv[3]
fr = f"{HERE}/frames/{data['slug']}"; cues = json.load(open(f'{fr}/cues.json'))
T = cues['T']; N = int(T * SR); SCN = cues['SCN']; STAMP = cues['STAMP']
def run(c): subprocess.run(c, check=True)
def lufs(path):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
rng = np.random.default_rng(3)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def noise_lp(n, c):
    x = rng.standard_normal(n).astype(np.float32); y = np.zeros(n, np.float32); s = 0.0
    for i in range(n): s += c * (x[i] - s); y[i] = s
    return y / (np.abs(y).max() + 1e-9)
# self-made sound design (no samples)
def whoosh():
    n = int(0.6 * SR); t = np.arange(n) / n; x = noise_lp(n, 0.08); return (x * np.sin(np.pi * t ** 0.6) ** 2 * 0.5).astype(np.float32)
def tick():
    n = int(0.25 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 1400 * t) * env(n, 0.002, 0.03) * 0.35).astype(np.float32)
def hit():
    n = int(0.6 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 25)) * t) * env(n, 0.002, 0.18)
    snap = noise_lp(n, 0.5) * env(n, 0.001, 0.025)
    return ((body * 0.8 + snap * 0.35)).astype(np.float32)
def boom():
    n = int(2.2 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (42 + 70 * np.exp(-t * 8)) * t) * env(n, 0.003, 0.7)
    crash = noise_lp(n, 0.6) * env(n, 0.002, 0.45)
    return (sub * 0.9 + crash * 0.3).astype(np.float32)
def riser(d):
    n = int(d * SR); t = np.arange(n) / n; x = noise_lp(n, 0.02 + 0.3 * t[-1])
    return (x * t ** 2 * 0.35).astype(np.float32)
fx = np.zeros(N, np.float32)
def put(sig, at, db):
    i = int(at * SR); n = min(len(sig), N - i); fx[i:i + n] += sig[:n] * 10 ** (db / 20)
for k in ('player', 'moment', 'figures', 'chase', 'end'): put(whoosh(), SCN[k][0] - 0.25, -12)
put(hit(), 0.1, -8)
balls = data['moment']['balls']
for i, b in enumerate(balls):
    t0 = 6.9 + 0.9 * i
    put(hit() if b['mark'] == 'W' else tick(), t0, -4 if b['mark'] == 'W' else -6)
put(riser(1.0), STAMP - 1.0, -10); put(boom(), STAMP, -2)
put(hit(), SCN['figures'][0] + 0.2, -6); put(hit(), SCN['chase'][0] + 0.2, -6); put(boom(), SCN['end'][0], -8)
m = subprocess.run(['ffmpeg', '-v', 'error', '-i', music, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
mus = np.zeros(N, np.float32); mm = np.frombuffer(m, np.float32)[:N]; mus[:len(mm)] = mm
t = np.arange(N) / SR
g = np.ones(N, np.float32)
g[(t > STAMP - 0.9) & (t < STAMP)] = 0.45          # pull the bed down before the hat-trick so it lands
k = int(0.08 * SR); g = np.convolve(g, np.ones(k) / k, 'same')
mus *= g; fo = int(1.4 * SR); mus[-fo:] *= np.linspace(1, 0, fo) ** 2; mus[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
mix = mus * 0.55 + fx
os.makedirs(f'{HERE}/tmp', exist_ok=True); raw = f'{HERE}/tmp/{data["slug"]}_raw.wav'; sf.write(raw, mix, SR, subtype='FLOAT')
gain = -14 - lufs(raw)
for it in range(6):
    wav = f'{HERE}/tmp/{data["slug"]}.wav'
    run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', raw, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.89:attack=3:release=60:level=disabled', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', wav])
    F = lufs(wav); print('mix', it, round(gain, 2), F)
    if abs(F + 14) < 0.12: break
    gain += -14 - F
run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-framerate', '24', '-i', f'{fr}/%05d.png', '-i', wav, '-map', '0:v', '-map', '1:a', '-t', f'{T:.3f}',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '24',
     '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-map_metadata', '-1', '-movflags', '+faststart', out])
print('FINAL', out, lufs(out))
