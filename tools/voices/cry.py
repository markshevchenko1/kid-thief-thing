"""A child crying, built from a recorded vowel: the sound of a small throat, with the pitch, breath and rhythm of sobbing put on top.
Usage: python cry.py WORKDIR. Writes WORKDIR/cry.npz, make.py packs it."""
import sys, warnings
warnings.filterwarnings('ignore')
import numpy as np, pyworld as pw, make as m
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]; SR = m.SR; FP = .005; rng = np.random.default_rng(11)
def vowel(sid, text, size): # the middle of a long vowel: its spectrum, moved up to a child's throat
    x = m.tts(sid, text, .7); f0, t = pw.harvest(x, SR, f0_floor=80, f0_ceil=500); sp = pw.cheaptrick(x, f0, t, SR); v = np.where(f0 > 0)[0]; e = np.log(sp[v]).mean(1); v = v[e > np.quantile(e, .55)]; S = np.log(sp[v]); n = S.shape[1]; k = np.clip(np.arange(n) / size, 0, n - 1); S = np.stack([np.interp(k, np.arange(n), r) for r in S]); return S - S.mean()
def smooth(n, k): x = np.convolve(rng.standard_normal(n + k), np.ones(k) / k, 'same')[:n]; return x / (x.std() + 1e-9)
def cry(A, O, plan, base, breath=.22, tremble=.035):
    """plan: (kind, seconds, pitch at start, top, end, loudness). wail: a long cry, sob: a short push of voice, in: a breath in, rest"""
    f, amp, op, br = [], [], [], []
    for kind, d, a, top, z, v in plan:
        n = max(4, int(d / FP)); q = np.linspace(0, 1, n)
        if kind == 'rest': f += [0] * n; amp += [0] * n; op += [.5] * n; br += [1] * n; continue
        if kind == 'in': f += [0] * n; amp += list(v * np.sin(q * np.pi) ** .7); op += [.3] * n; br += [1] * n; continue
        c = np.where(q < .28, a + (top - a) * np.sin(q / .28 * np.pi / 2), top + (z - top) * ((q - .28) / .72) ** 1.3); c = c * base; shake = q ** .6 * (tremble if kind == 'wail' else tremble / 3); c *= 1 + shake * np.sin(2 * np.pi * (5.6 + rng.random()) * np.arange(n) * FP + rng.random() * 6) + .012 * smooth(n, 5) + .02 * smooth(n, 30)
        e = np.minimum(1, q / .07) * np.minimum(1, (1 - q) / (.35 if kind == 'wail' else .5)) ** .8; e *= 1 + .13 * smooth(n, 9) * (q > .25); f += list(c); amp += list(v * np.clip(e, 0, 1.4)); op += list(np.clip(np.sin(q * np.pi) ** .5 * v ** .3, 0, 1)); br += list(breath + .5 * (1 - e.clip(0, 1)) + .1 * rng.random())
    f, amp, op, br = map(np.array, (f, amp, op, br)); n = len(f); pick = lambda S: S[np.abs((np.arange(n) * .6 % (2 * len(S) - 2)) - (len(S) - 1)).astype(int)]
    L = pick(A) * op[:, None] + pick(O) * (1 - op[:, None]); sp = np.exp(L); hz = np.linspace(0, SR / 2, sp.shape[1]); sp *= (1 + 1.5 * np.exp(-((hz - 3300) / 900) ** 2))[None]; sp *= (amp[:, None] ** 2 + 1e-9); un = f == 0; sp[un] *= (1 + (hz / 1600) ** 2)[None] * .35
    ap = np.clip(br[:, None] * (.25 + .75 * np.clip(hz / 5500, 0, 1))[None], .001, .999); ap[un] = .999; x = pw.synthesize(f.astype(np.float64), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, FP * 1000)
    ir = rng.standard_normal(int(.5 * SR)) * np.exp(-np.arange(int(.5 * SR)) / SR * 11); ir /= np.sqrt((ir ** 2).sum()); x = np.pad(x, (0, 6000)); x = x + fftconvolve(x, ir)[:len(x)] * .16; x = sosfilt(butter(2, 220, 'high', fs=SR, output='sos'), x); x = np.tanh(x / np.abs(x).max() * 1.5); x[:200] *= np.linspace(0, 1, 200); x[-3000:] *= np.linspace(1, 0, 3000); return (x / np.sqrt((x[np.abs(x) > .05] ** 2).mean()) * .16).clip(-.95, .95).astype(np.float32)
sobs = lambda k, p, v: [y for i in range(k) for y in (('sob', .15 + .05 * rng.random(), p * (1 - .03 * i), p * (1.1 - .035 * i), p * (.86 - .03 * i), v * (1 - .11 * i)), ('rest', .055 + .03 * rng.random(), 0, 0, 0, 0))]
PLANS = [
  [('wail', 1.05, .82, 1.18, .78, 1), ('in', .26, 0, 0, 0, .3), *sobs(4, 1, .85), ('in', .3, 0, 0, 0, .28), ('wail', .85, .85, 1.1, .74, .8), ('in', .22, 0, 0, 0, .2), *sobs(3, .92, .55)],
  [*sobs(2, 1.02, .8), ('wail', 1.3, .88, 1.25, .72, 1), ('in', .32, 0, 0, 0, .34), ('wail', .7, .84, 1.08, .8, .75), ('in', .24, 0, 0, 0, .25), *sobs(4, .94, .6)],
  [('wail', .8, .8, 1.12, .84, .95), ('rest', .1, 0, 0, 0, 0), ('wail', 1.0, .88, 1.2, .72, 1), ('in', .3, 0, 0, 0, .3), *sobs(5, .98, .75)]]
SEEDS = {'boy': [3, 1, 3], 'girl': [10, 10, 2]} # the best takes
if __name__ == '__main__':
    O = {}
    for who, sid, size, base, breath, tremble in (('boy', 4, 1.26, 421, .06, .016), ('girl', 2, 1.27, 494, .29, .036)):
        A = vowel(sid, 'Ah! Ma! Spa! Ah! Far!', size); U = vowel(sid, 'Mother, uh, uh, mud.', size)
        for i, p in enumerate(PLANS): rng = np.random.default_rng(SEEDS[who][i]); O[f'cry {who} {i + 1}'] = cry(A, U, p, base, breath, tremble)
    np.savez(W + '/cry.npz', **O); print({k: round(len(x) / SR, 1) for k, x in O.items()})
