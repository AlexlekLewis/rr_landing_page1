#!/usr/bin/env python3
"""Fail any interview cut that does not start and end in a real pause.
Usage: voice_cut_check.py <source audio/video> <cuts.json>
cuts.json: {"name": [start_seconds, end_seconds], ...}
A cut passes when the 50 ms at each edge is at least 18 dB quieter than the line itself."""
import json, subprocess, sys
import numpy as np
SR = 16000
def main(src, cuts):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    db = lambda s, e: 20 * np.log10(np.sqrt((a[int(s * SR):int(e * SR)] ** 2).mean()) + 1e-9)
    bad = 0
    for k, (s, e) in json.load(open(cuts)).items():
        body = db(s, e); i, o = db(s, s + .05) - body, db(e - .05, e) - body
        ok = i <= -18 and o <= -18; bad += not ok
        print(f"{'PASS' if ok else 'FAIL'}  {k:10} {s:9.2f}-{e:9.2f}  start {i:6.1f} dB  end {o:6.1f} dB")
    sys.exit(1 if bad else 0)
main(*sys.argv[1:3])
