"""The instruments of the score: short recordings of real strings, brass and drums (Fluid R3, MIT licence) with a dark hall round them.
Usage: python score.py WORKDIR. Writes WORKDIR/music.npz, make.py packs it. src/music.js plays them."""
import sys, os, struct, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
W = sys.argv[1]; SF = os.environ.get('SOUNDFONT', '/usr/share/sounds/sf2/FluidR3_GM.sf2'); SR = 44100; rng = np.random.default_rng(7)
def var(n):
    o = [n & 127]
    while n > 127: n >>= 7; o.insert(0, 128 | n & 127)
    return bytes(o)
def play(prog, notes, secs, drums=False):
    """notes: (start, length, key, velocity). One instrument, dry, mono"""
    ev = []
    for s, l, k, v in notes: ev += [(s, 1, k, v), (s + l, 0, k, 0)]
    ch = 9 if drums else 0; tr = bytes([0, 0xC0 | ch, prog]); last = 0
    for t, on, k, v in sorted(ev): n = int(t * 960); tr += var(n - last) + bytes([(0x90 if on else 0x80) | ch, k, v]); last = n
    tr += var(int(secs * 960) - last if secs * 960 > last else 0) + b'\xff\x2f\0'; f = tempfile.mktemp('.mid'); open(f, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 480) + b'MTrk' + struct.pack('>I', len(tr)) + tr); r = f + '.raw'
    subprocess.run(['fluidsynth', '-ni', '-g', '.8', '-R', '0', '-C', '0', '-r', str(SR), '-O', 'float', '-T', 'raw', '-F', r, SF, f], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = np.fromfile(r, np.float32).reshape(-1, 2).mean(1).astype(float); n = int(secs * SR); os.remove(f); os.remove(r); return np.pad(x, (0, max(0, n - len(x))))[:n]
F = lambda x, f, t='low', o=2: sosfilt(butter(o, f, t, fs=SR, output='sos'), x)
def hall(x, wet, secs=1.6, dark=2600):
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / secs); ir = F(F(ir, dark), 140, 'high'); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); return x + fftconvolve(x, ir)[:len(x)] * wet
def env(x, a, r):
    n = len(x); e = np.ones(n); a = int(a * SR); r = int(r * SR); e[:a] = np.linspace(0, 1, a) ** 1.5; e[n - r:] *= np.linspace(1, 0, r) ** 1.5; return x * e
def swell(x, up=.45): n = len(x); t = np.linspace(0, 1, n); return x * np.where(t < up, (t / up) ** 1.6, np.cos((t - up) / (1 - up) * np.pi / 2) ** 1.2)
def norm(x): return x / np.abs(x).max() * .9
mix = lambda *a: sum(x[:min(map(len, a))] for x in a)
O = {}
for name, k in (('spicA', 40), ('spicB', 47), ('spicC', 52)): # short, hard bow strokes of the whole low section
    x = mix(play(42, [(0, .13, k, 120)], .95), .8 * play(43, [(0, .13, k, 118)], .95), .7 * play(48, [(0, .11, k, 122)], .95), .35 * play(48, [(.008, .1, k + 12, 105)], .95)); t = np.arange(len(x)) / SR; x = x * np.exp(-np.maximum(0, t - .09) * 13); x += F(rng.standard_normal(len(x)), [900, 4200], 'band') * np.exp(-t * 55) * np.abs(x).max() * .5; O[name] = env(hall(np.tanh(norm(x) * 1.6), .35, 1), .002, .15)
for name, k in (('lowA', 28), ('lowB', 33)): O[name] = swell(hall(mix(play(43, [(0, 7, k + 12, 90)], 7.5), .8 * play(48, [(0, 7, k + 12, 80)], 7.5), .9 * play(43, [(0, 7, k, 100)], 7.5)), .5), .4)
for name, k in (('strA', 40), ('strB', 47), ('strC', 54)): O[name] = swell(hall(F(mix(play(48, [(0, 7, k, 80)], 7.5), .6 * play(42, [(0, 7, k, 70)], 7.5)), 2600), .7, 2), .42)
O['trem'] = swell(hall(play(44, [(0, 5.6, 64, 90), (0, 5.6, 65, 80), (0, 5.6, 71, 70)], 6), .6, 2, 4500), .7)
O['braam'] = env(hall(np.tanh(norm(mix(play(57, [(0, 1.9, 40, 127), (0, 1.9, 28, 127)], 3.6), play(58, [(0, 1.9, 28, 127)], 3.6), .7 * play(60, [(0, 1.9, 47, 127), (0, 1.9, 40, 120)], 3.6), .8 * play(43, [(0, 1.9, 28, 127)], 3.6))) * 3) * np.exp(-np.arange(int(3.6 * SR)) / SR * .5), .6, 2), .004, 1.2)
O['horn'] = swell(hall(play(60, [(0, 3, 52, 96)], 3.6), .8, 2), .35)
for name, k in (('pnoA', 28), ('pnoB', 52)): O[name] = env(hall(F(mix(play(0, [(0, 3.5, k, 78)], 4.5), .5 * play(0, [(0, 3.5, k + 12, 50)], 4.5) if k < 40 else np.zeros(int(4.5 * SR))), 3000), .8, 2.2), .002, 1.5)
x = mix(play(28, [(0, .16, 40, 120)], .7), play(28, [(0, .16, 47, 115)], .7), .8 * play(30, [(0, .12, 40, 90)], .7), .8 * play(33, [(0, .14, 28, 120)], .7)); O['chug'] = env(hall(F(np.tanh(norm(x) * 4), 3400), .22, .8), .001, .2) # a low, muted electric guitar
O['taiko'] = env(hall(np.tanh(norm(mix(play(116, [(0, 1, 40, 127)], 1.6), .7 * play(116, [(.004, 1, 45, 115)], 1.6), .5 * play(48, [(0, 1, 36, 120)], 1.6, True))) * 1.8), .5, 1.6), .001, .5)
O['tom'] = env(hall(mix(play(117, [(0, .6, 43, 115)], .9), .7 * play(116, [(0, .6, 52, 110)], .9)), .4, 1), .001, .3)
O['timp'] = env(hall(play(47, [(0, 1.8, 40, 118)], 2.4), .5, 2), .001, .9)
O['roll'] = env(hall(play(47, [(i * .075, .1, 40, int(40 + 80 * i / 39)) for i in range(40)], 3.3), .5, 1.6), .3, .25)
O['cym'] = env(hall(play(49, [(0, 1, 57, 1)], 3) * 0 + np.flip(play(0, [(0, 2.9, 49, 118)], 3, True)), .3, 1.5, 7000), .6, .03)
z = {}
for n, x in O.items():
    x = resample_poly(norm(x), 320, 441) # 32 kHz is plenty on an iPad speaker
    if n[:3] in ('spi', 'chu', 'tai', 'tom', 'tim', 'pno', 'bra'): i = np.argmax(np.abs(x) > .06); x = x[max(0, i - 48):]
    z[n] = (x / np.abs(x).max() * .9).astype(np.float32)
np.savez(W + '/music.npz', **z); print({n: (round(len(x) / 32000, 2), round(float(np.sqrt((x ** 2).mean())), 3)) for n, x in z.items()}, sum(map(len, z.values())) / 32000)
