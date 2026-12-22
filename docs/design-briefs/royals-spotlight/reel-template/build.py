"""Royals Spotlight reel: frames + stereo mix -> mp4 (v5 audio: continuous music, sidechain ducking, VO chain, real SFX).
usage: python3 build.py data/<slug>.json <916|45> music.mp3 out.mp4 [vo_dir]   (run render.mjs first)
Mix rules: the music never mutes (smooth duck under each VO line, a filter dip for the 'turn' beat, a riser into the
chase), crossfades on every edit, stereo throughout, sub tamed, master at -14 LUFS integrated and <= -1 dBTP."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
data = json.load(open(sys.argv[1])); asp, music, out = sys.argv[2], sys.argv[3], sys.argv[4]
vodir = sys.argv[5] if len(sys.argv) > 5 else None
fr = f"{HERE}/frames/{data['slug']}_{asp}"; C = json.load(open(f'{fr}/cues.json'))
T = C['T']; N = int(T * SR); SCN = C['SCN']; STAMP = C['stamp']; WIN = C['win']; t = np.arange(N) / SR
TMP = f'{HERE}/tmp'; os.makedirs(TMP, exist_ok=True)
def run(c): subprocess.run(c, check=True)
def load(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def hpf(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def lpf(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def shelf(x, f, g):   # RBJ low shelf, g dB
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; a = np.sin(w) / 2 * np.sqrt(2); c = np.cos(w)
    b = [A * ((A + 1) - (A - 1) * c + 2 * np.sqrt(A) * a), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - 2 * np.sqrt(A) * a)]
    aa = [(A + 1) + (A - 1) * c + 2 * np.sqrt(A) * a, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - 2 * np.sqrt(A) * a]
    return lfilter(np.array(b) / aa[0], np.array(aa) / aa[0], x, axis=0).astype(np.float32)
def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
def norm(x, db): return x * 10 ** ((db - rms_db(x)) / 20)          # set a sound's RMS level
def fades(x, fi=0.01, fo=0.05):
    x = x.copy(); a = int(fi * SR); b = int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None] ** 2
    return x
def smooth(g, att, rel):   # one-pole gain smoother, separate attack (gain going down) and release
    ka, kr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); y = np.empty_like(g); s = g[0]
    for i in range(len(g)):
        k = ka if g[i] < s else kr; s = k * s + (1 - k) * g[i]; y[i] = s
    return y
def lufs(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
SFX = lambda k: f'{HERE}/sfx/{k}.mp3'
bus = {k: np.zeros((N, 2), np.float32) for k in ('music', 'crowd', 'fx', 'vo')}
def put(b, sig, at, fo=0.0):
    s = fades(sig, 0.004, fo) if fo else sig; i = int(round(at * SR)); j0 = max(0, -i); i = max(0, i); n = min(len(s) - j0, N - i)
    if n > 0: bus[b][i:i + n] += s[j0:j0 + n]
# ---------- VO: HPF, de-ess, compress, presence, plus a short stereo room ----------
rng = np.random.default_rng(7); L = int(0.45 * SR); env = np.exp(-np.arange(L) / (0.09 * SR))
ir = np.stack([rng.standard_normal(L) * env, rng.standard_normal(L) * env], 1).astype(np.float32); ir[:int(0.012 * SR)] = 0; ir /= np.abs(ir).sum(0) ** 0.5 * 6
vo_on = np.zeros(N, np.float32)
VOF = 'highpass=f=90:p=2,deesser=i=0.5:m=0.5:f=0.5,acompressor=threshold=0.1:ratio=3:attack=6:release=120:makeup=2,equalizer=f=3200:t=q:w=1.0:g=3,equalizer=f=280:t=q:w=1.2:g=-2,alimiter=limit=0.95:level=disabled'
for v in data.get('vo', []):
    p = vodir and f'{vodir}/{v["id"]}.mp3'
    if not p or not os.path.exists(p): continue
    dry = load(p, VOF); m = np.abs(dry).max(1); nz = np.where(m > 0.01)[0]
    dry = dry[max(0, nz[0] - int(0.03 * SR)):nz[-1] + int(0.12 * SR)]; at = v['t'] + max(0, nz[0] - int(0.03 * SR)) / SR
    dry = fades(norm(dry, -19.5 if v['id'] in data.get('vohush', []) else -17), 0.008, 0.08)
    wet = np.stack([fftconvolve(dry.mean(1), ir[:, 0]), fftconvolve(dry.mean(1), ir[:, 1])], 1).astype(np.float32) * 10 ** (-15 / 20)
    sig = np.zeros((len(wet), 2), np.float32); sig[:len(dry)] += dry; sig += wet; put('vo', sig, at)
    i = int(at * SR); vo_on[i:i + len(dry)] = 1
# ---------- MUSIC: one continuous stereo bed ----------
MS = data.get('musicStart', 0.0); mm = load(music)
mm = mm[int(MS * SR):] if MS >= 0 else np.concatenate([np.zeros((int(-MS * SR), 2), np.float32), mm])
mus = np.zeros((N, 2), np.float32); n = min(N, len(mm)); mus[:n] = mm[:n]
mus = shelf(hpf(mus, 32), 80, -7)
mus[:int(0.5 * SR)] *= np.linspace(0, 1, int(0.5 * SR))[:, None] ** 2
# the turn: dip to a soft, filtered pad, then re-enter on the chase downbeat
t0, t1 = SCN['turn'][0], SCN['chase'][0]
dip = np.clip(np.minimum((t - t0 + 0.25) / 0.25, (t1 - t) / 0.06), 0, 1).astype(np.float32)
soft = lpf(mus, 650, 2) * 0.55
mus = mus * (1 - dip[:, None]) + soft * dip[:, None]
# the build before the hat-trick ball: strip back to a low filtered pulse that opens up, a short suck, then the full drop
if data.get('build'):
    b0, b1 = data['build']; u = np.clip((t - b0) / (b1 - b0), 0, 1).astype(np.float32)
    inb = np.clip(np.minimum((t - b0 + 0.4) / 0.4, (b1 - t) / 0.03), 0, 1).astype(np.float32)
    lo, md = lpf(mus, 380, 2), lpf(mus, 1500, 2)
    sw = (lo * (1 - u[:, None]) + md * u[:, None]) * (0.6 + 0.35 * u[:, None])
    suck = 1 - 0.55 * np.clip(1 - np.abs(t - (b1 - 0.12)) / 0.12, 0, 1).astype(np.float32)
    mus = (mus * (1 - inb[:, None]) + sw * inb[:, None]) * suck[:, None]
# end: music hands over to the sting under the end card
e0 = SCN['end'][0]; out_g = np.clip(1 - (t - (e0 + 0.1)) / 1.6, 0, 1).astype(np.float32) ** 2; mus *= out_g[:, None]
# sidechain duck under the VO: -7 dB, attack ~100 ms, release ~400 ms, never a mute
duck = smooth(1 - vo_on * (1 - 10 ** (-7 / 20)), 0.1, 0.42)
bus['music'] = norm(mus, -17) * duck[:, None] if rms_db(mus) > -80 else mus
# ---------- CROWD bed + swells ----------
bed = load(SFX('crowdbed')); a0, a1 = SCN['over'][0] - 0.4, e0 + 0.6; Lb = int((a1 - a0) * SR); cb = np.zeros((Lb, 2), np.float32); xf = int(0.8 * SR); p = 0
while p < Lb:
    seg = bed.copy(); seg[:xf] *= np.linspace(0, 1, xf)[:, None]; seg[-xf:] *= np.linspace(1, 0, xf)[:, None]; k = min(len(seg), Lb - p); cb[p:p + k] += seg[:k]; p += len(seg) - xf
cb = fades(hpf(cb, 120), 0.8, 1.0)
if data.get('build'):   # the crowd hushes to an expectant murmur, then builds back up to the ball
    b0, b1 = data['build']; tt = a0 + np.arange(len(cb)) / SR
    hg = 1 - 0.6 * np.clip(np.minimum((tt - b0) / 0.6, 1 - (tt - b0 - 0.6) / (b1 - b0 - 0.6)), 0, 1)
    cb *= hg[:, None].astype(np.float32)
put('crowd', norm(cb, -29) * duck[int(a0 * SR):int(a0 * SR) + len(cb), None] ** 0.5, a0)
# ---------- SFX (ElevenLabs), all high-passed so nothing booms ----------
fx = {k: hpf(load(SFX(k)), f) for k, f in (('roar_huge', 140), ('riser_long', 120), ('crowdhush', 120), ('heartbeat', 60), ('swell', 150), ('roar_big', 150), ('stumps', 120), ('catch', 120), ('batpad', 90), ('whoosh', 150), ('riser', 120), ('sting', 40), ('boom', 55))}
fx['boom'] = shelf(fx['boom'], 80, -6)
for ts in data.get('sweeps', [SCN[k][0] for k in ('name', 'over', 'figures', 'chase')]): put('fx', norm(fx['whoosh'], -31), ts - 0.32)
for b in C['balls']:
    if b['mark'] != 'W': put('fx', norm(fx['batpad'], -30), b['t'] - 0.02); continue
    put('fx', norm(fx['stumps'] if b.get('sfx') == 'stumps' else fx['catch'], -22), b['t'] - 0.03)
    if b['t'] != C['balls'][-1]['t']: put('fx', norm(fx['swell'][:int(2.2 * SR)], -24), b['t'] + 0.02, 0.6)
if data.get('build'):
    b0, b1 = data['build']
    put('fx', norm(fx['crowdhush'], -33), b0 + 0.3, 1.0)
    hb = shelf(fx['heartbeat'], 90, -3); k = 0
    while b0 + 0.4 + k * len(hb) / SR < b1 - 0.3:
        put('fx', norm(hb, -34 + 2.5 * k) [:int((b1 - 0.25 - (b0 + 0.4 + k * len(hb) / SR)) * SR)], b0 + 0.4 + k * len(hb) / SR, 0.08); k += 1
    rl = fx['riser_long']; put('fx', norm(rl, -28)[-int((b1 - b0 - 0.6) * SR):], b0 + 0.6, 0.0)
put('fx', norm(fx['boom'], -23), C['balls'][-1]['t'] - 0.02); put('fx', norm(fx['roar_huge'][int(0.05 * SR):int(4.6 * SR)], -20), C['balls'][-1]['t'] - 0.03, 1.4)
put('fx', norm(fx['riser'], -27), t1 - len(fx['riser']) / SR)
put('fx', norm(fx['boom'], -25), WIN - 0.02); put('fx', norm(fx['roar_big'][int(0.25 * SR):int(2.8 * SR)], -23), WIN - 0.04, 0.9)
put('fx', norm(fx['sting'], -18), e0 - 0.02)
# the open: the spotlight swings on (whoosh) and a riser carries into the music's first downbeat, so the first second isn't empty
oh = data.get('openHit', 2.3); rl = norm(fx['riser_long'], -27)[-int((oh - 0.25) * SR):]; rl[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))[:, None]; put('fx', rl, 0.25)
put('fx', norm(fx['whoosh'], -29), 0.12)
# ---------- master ----------
mix = bus['music'] + bus['crowd'] + bus['fx'] + bus['vo']
mix = shelf(hpf(mix, 30, 4), 60, -2)
fo = int(0.35 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
raw = f'{TMP}/{data["slug"]}_{asp}_raw.wav'; sf.write(raw, mix, SR, subtype='FLOAT')
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14.3:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
J = json.loads(e[e.rindex('{'):e.rindex('}') + 1])
wav = f'{TMP}/{data["slug"]}_{asp}.wav'
run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', raw, '-af',
     f"loudnorm=I=-14.3:TP=-2:LRA=11:measured_I={J['input_i']}:measured_TP={J['input_tp']}:measured_LRA={J['input_lra']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true,"
     "alimiter=limit=0.79:attack=2:release=50:level=disabled", '-ar', '48000', '-c:a', 'pcm_s24le', wav])
print('mix', lufs(wav))
run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-framerate', '24', '-i', f'{fr}/%05d.png', '-i', wav, '-map', '0:v', '-map', '1:a', '-t', f'{T:.3f}',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '24',
     '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-map_metadata', '-1', '-movflags', '+faststart', out])
for k, b in bus.items(): sf.write(f'{TMP}/stem_{k}.wav', b, SR, subtype='FLOAT')
print('FINAL', out, lufs(out))
