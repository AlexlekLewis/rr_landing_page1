"""Royals Spotlight reel: frames + music + SFX (+ commentary VO if present) -> mp4 at -14 LUFS.
usage: python3 build.py data/<slug>.json <916|45> music.mp3 out.mp4 [vo_dir]   (run render.mjs first)
VO: vo_dir/<id>.mp3 for each data['vo'] line; missing files are skipped, so a VO-less preview still builds."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
data = json.load(open(sys.argv[1])); asp, music, out = sys.argv[2], sys.argv[3], sys.argv[4]
vodir = sys.argv[5] if len(sys.argv) > 5 else None
fr = f"{HERE}/frames/{data['slug']}_{asp}"; C = json.load(open(f'{fr}/cues.json'))
T = C['T']; N = int(T * SR); SCN = C['SCN']; STAMP = C['stamp']; WIN = C['win']
def run(c): subprocess.run(c, check=True)
def lufs(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
def load(p, peak=True):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    return a / (np.abs(a).max() + 1e-9) * 0.7 if peak else a
X = {k: load(f'{HERE}/sfx/{k}.mp3') for k in ('amb', 'catch', 'heartbeat', 'impact', 'roar_big', 'roar_small', 'stumps', 'whoosh')}
def tick():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1400 * t) * np.minimum(1, t / 0.002) * np.exp(-t / 0.03) * 0.5).astype(np.float32)
def boom():
    n = int(2.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (42 + 70 * np.exp(-t * 8)) * t) * np.minimum(1, t / 0.003) * np.exp(-t / 0.7) * 0.8).astype(np.float32)
fx = np.zeros(N, np.float32)
def put(sig, at, db, fade_out=0.0, dur=None):
    s = sig.copy() if dur is None else sig[:int(dur * SR)].copy()
    if fade_out: k = min(len(s), int(fade_out * SR)); s[-k:] *= np.linspace(1, 0, k)
    i = int(at * SR); n = min(len(s), N - i); fx[i:i + n] += s[:n] * 10 ** (db / 20)
# crowd bed for the match scenes (looped, crossfaded)
amb = X['amb']; a0, a1 = 5.6, SCN['end'][0] + 0.4; L = int((a1 - a0) * SR); bed = np.zeros(L, np.float32); xf = int(1.0 * SR); p = 0
while p < L:
    seg = amb.copy(); seg[:xf] *= np.linspace(0, 1, xf); seg[-xf:] *= np.linspace(1, 0, xf); n = min(len(seg), L - p); bed[p:p + n] += seg[:n]; p += len(seg) - xf
bed[:int(0.8 * SR)] *= np.linspace(0, 1, int(0.8 * SR)); bed[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))
# open: heartbeat in the dark, whooshes into each scene
put(X['heartbeat'], 0.15, -8); put(X['heartbeat'], 2.0, -11, 0.6)
for k in ('name', 'over', 'figures', 'chase', 'end'): put(X['whoosh'], SCN[k][0] - 0.35, -14)
put(X['heartbeat'], C['balls'][-1]['t'] - 1.2, -12, 0.4)
for b in C['balls']:
    if b['mark'] != 'W': put(tick(), b['t'], -8); continue
    put(X['impact'], b['t'], -8)
    put(X['stumps'] if b['sfx'] == 'stumps' else X['catch'], b['t'] - 0.02, -4)
    if b['t'] != C['balls'][-1]['t']: put(X['roar_small'], b['t'] + 0.05, -18, 0.9, 1.9)
put(X['roar_big'], STAMP - 0.05, -12, 1.6, 3.4); put(boom(), STAMP, -3); put(X['impact'], STAMP, -4)
put(X['impact'], SCN['figures'][0] + 0.1, -10); put(X['impact'], SCN['chase'][0] + 0.1, -10)
put(X['roar_big'], WIN - 0.05, -13, 1.6, 3.2); put(boom(), WIN, -6); put(X['impact'], SCN['end'][0], -12)
t = np.arange(N) / SR
# silence beat before every wicket, the hat-trick and the win: pull music + crowd right down, then let it go
g = np.ones(N, np.float32)
for h in [b['t'] for b in C['balls'] if b['mark'] == 'W'] + [WIN]: g[(t > h - 0.42) & (t < h - 0.02)] = 0.12
g[(t > SCN['turn'][0] + 0.1) & (t < SCN['turn'][1] - 0.1)] = np.minimum(g[(t > SCN['turn'][0] + 0.1) & (t < SCN['turn'][1] - 0.1)], 0.35)
k = int(0.06 * SR); g = np.convolve(g, np.ones(k) / k, 'same').astype(np.float32)
MS = data.get('musicStart', -0.8)   # >0: start this far into the track; <0: delay the track (its tail then carries the end card)
mm = load(music, peak=False); mus = np.zeros(N, np.float32)
if MS >= 0: mm = mm[int(MS * SR):][:N]; mus[:len(mm)] = mm
else: d0 = int(-MS * SR); mm = mm[:N - d0]; mus[d0:d0 + len(mm)] = mm
mus[:int(0.6 * SR)] *= np.linspace(0, 1, int(0.6 * SR)) ** 2
mus[(t > STAMP - 5.0) & (t < STAMP + 1.4)] *= 0.7   # leave room for the crowd and the wickets
fo = int(1.6 * SR); mus[-fo:] *= np.linspace(1, 0, fo) ** 2
crowd = np.zeros(N, np.float32); i0 = int(a0 * SR); crowd[i0:i0 + len(bed)] = bed[:N - i0]
# commentary VO + duck under it
vo = np.zeros(N, np.float32); duck = np.ones(N, np.float32)
for v in data.get('vo', []):
    pth = vodir and f'{vodir}/{v["id"]}.mp3'
    if not pth or not os.path.exists(pth): continue
    s = load(pth); i = int(v['t'] * SR); n = min(len(s), N - i); vo[i:i + n] += s[:n]
    duck[max(0, i - int(0.1 * SR)):i + n + int(0.15 * SR)] = 0.5
duck = np.convolve(duck, np.ones(int(0.12 * SR)) / int(0.12 * SR), 'same').astype(np.float32)
mix = mus * 1.1 * g * duck + crowd * 0.5 * g * duck + fx * 0.5 + vo * 1.0
os.makedirs(f'{HERE}/tmp', exist_ok=True); raw = f'{HERE}/tmp/{data["slug"]}_{asp}_raw.wav'; sf.write(raw, mix, SR, subtype='FLOAT')
gain = -14 - lufs(raw)
for it in range(6):
    wav = f'{HERE}/tmp/{data["slug"]}_{asp}.wav'
    run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', raw, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.89:attack=3:release=60:level=disabled', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', wav])
    F = lufs(wav); print('mix', it, round(gain, 2), F)
    if abs(F + 14) < 0.12: break
    gain += -14 - F
run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-framerate', '24', '-i', f'{fr}/%05d.png', '-i', wav, '-map', '0:v', '-map', '1:a', '-t', f'{T:.3f}',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '24',
     '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-map_metadata', '-1', '-movflags', '+faststart', out])
print('FINAL', out, lufs(out))
