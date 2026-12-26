"""Records every spoken line of the game. See README.md. Usage: python make.py WORKDIR (needs WORKDIR/list.json from list.js and the Kokoro model)"""
import sys, os, json, re, hashlib, warnings
warnings.filterwarnings('ignore')
import numpy as np
from multiprocessing import Pool
W = sys.argv[1]; M = os.environ.get('KOKORO', W + '/model/kokoro-multi-lang-v1_0') + '/'; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = HERE + '/../..'; SR = 24000
# voice: [speaker number in the model, speed, pitch, size of the throat (above 1 is smaller, a child), muffled by a mask]
V = dict(cop1=[14, 1.05, 1, 1], cop2=[13, 1.05, .96, .97], cop3=[11, 1.05, 1.04, 1], gum=[16, .95, .92, .96], boss=[27, .92, .86, .94], chair=[21, .95, .94, .98],
  kid=[0, .95, 1.3, 1.16], kid1=[4, .95, 1.28, 1.17], kid2=[2, .95, 1.42, 1.2], dispatch=[9, 1.08, 1, 1], control=[24, 1.05, 1, 1],
  oldF=[20, .9, .9, 1], oldM=[26, .88, .95, .97], grownAF=[7, 1.05, 1, 1], grownBF=[8, 1.05, 1.04, 1.02], grownAM=[12, 1.05, 1, 1], grownBM=[19, 1.08, 1.05, 1], youngF=[1, 1.1, 1.08, 1.04], youngM=[18, 1.1, 1.08, 1.03],
  me_sam=[15, 1, .96, 1, 1], me_betty=[10, 1.02, 1, 1, 1], me_bo=[11, .92, .9, .94, 1], me_pockets=[18, 1.05, 1.14, 1.06, 1], me_gus=[14, .92, .78, .88, 1], me_nina=[5, 1, .94, 1, 1], me_rex=[12, 1.1, 1.06, 1.02, 1], me_dana=[3, 1, 1, 1, 1], me_baron=[25, .92, .9, .96, 1], me_phil=[17, .92, .92, .97, 1])
SAY = [(r'\b911\b', 'nine one one'), (r'\bK9\b', 'kay nine'), (r'5:15', 'five fifteen'), (r'\b4B\b', 'four B'), ('FreshCo', 'Fresh Co'), ('Megamall', 'Mega mall'), ('Skyport', 'Sky port'), (r'\bMum\b', 'Mum')]
NUM = 'zero one two three four five six seven eight nine ten eleven twelve'.split(); SAY += [(r'\b88\b', 'eighty eight'), (r'\b(\d|1[0-2])\b', lambda m: NUM[int(m[1])])]
T = {}
def tts(sid, text, speed):
    import sherpa_onnx as S
    gb = 20 <= sid <= 27
    if gb not in T:
        T[gb] = S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(kokoro=S.OfflineTtsKokoroModelConfig(model=M + 'model.onnx', voices=M + 'voices.bin', tokens=M + 'tokens.txt', data_dir=M + 'espeak-ng-data', dict_dir=M + 'dict', lexicon=f'{W}/lexicon-{"gb" if gb else "us"}.txt'), num_threads=1)))
    return np.array(T[gb].generate(text, sid=sid, speed=speed).samples, dtype=np.float64)
def reshape(x, pitch, size, lively=1):
    """pitch and throat size, each on its own (WORLD vocoder)"""
    import pyworld as pw
    f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=520); sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR); n = sp.shape[1]; k = np.clip(np.arange(n) / size, 0, n - 1); i = k.astype(int); j = np.minimum(i + 1, n - 1); q = k - i
    sp = np.ascontiguousarray(sp[:, i] * (1 - q) + sp[:, j] * q); ap = np.ascontiguousarray(ap[:, i] * (1 - q) + ap[:, j] * q); v = f0 > 0
    if v.any(): m = np.exp(np.log(f0[v]).mean()); f0[v] = m * (f0[v] / m) ** lively * pitch
    return pw.synthesize(f0, sp, ap, SR)
def polish(x, rms=.13, mask=False, radio=False):
    from scipy.signal import butter, sosfilt
    x = sosfilt(butter(2, 90, 'high', fs=SR, output='sos'), x)
    if mask: x = x * .45 + sosfilt(butter(2, 3200, 'low', fs=SR, output='sos'), x) * .6
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); on = np.where(e > e.max() * .035)[0]; a, b = max(0, on[0] - 240), min(len(x), on[-1] + (500 if radio else 1500)); x = x[a:b]; e = e[a:b]
    x = x * rms / np.sqrt(np.mean(x[e > e.max() * .15] ** 2)); x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .32 * np.tanh((np.abs(x) - .6) / .32)), x); n = min(len(x) // 4, 240); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
def mp3(x, sr, kbps):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(kbps); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); e.silence(); return bytes(e.encode((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush())
def one(a):
    v, text = a; radio = v.startswith('r_'); n = v[2:] if radio else v; c = V[n]; key = hashlib.sha1(json.dumps([v, text, c, 4] + ['num'] * bool(re.search(r'\d', text)) + ['oi'] * ('Oi!' in text)).encode()).hexdigest()[:20]; f = f'{W}/clips/{key}.npy'
    if os.path.exists(f): return f
    say = text
    for p, r in SAY: say = re.sub(p, r, say)
    if radio and say[-1] not in '.!?,': say += '.'
    x = tts(c[0], say, c[1] * (1.06 if radio else 1) * (1.08 if '!' in text and not n.startswith('me_') else 1)); shout = '!' in text and not radio
    if c[2] != 1 or c[3] != 1 or shout: x = reshape(x, c[2] * (1.07 if shout else 1), c[3], 1.25 if shout else 1)
    np.save(f, polish(x, mask=len(c) > 4, radio=radio).astype(np.float32)); return f
if __name__ == '__main__':
    os.makedirs(W + '/clips', exist_ok=True); own = {l.split(' ', 1)[0]: l for l in open(HERE + '/words.txt')} # the model leaves out words that its lists don't know: words.txt adds them
    for k in ('us', 'gb'):
        lx = open(M + f'lexicon-{k}-en.txt').readlines(); has = {l.split(' ', 1)[0].lower() for l in lx}; open(f'{W}/lexicon-{k}.txt', 'w').writelines(lx + [l for w, l in own.items() if w not in has])
    L = json.load(open(W + '/list.json')); L = [a for a in L if len(sys.argv) < 3 or re.match(sys.argv[2], a[0])]
    with Pool(4) as p: F = p.map(one, sorted(L, key=lambda a: a[0]), chunksize=8)
    if len(sys.argv) > 2: sys.exit(print(len(F), 'clips'))
    D = {}; out = ROOT + '/audio'; os.makedirs(out, exist_ok=True); L = sorted(L, key=lambda a: a[0]); by = {}
    for (v, t), f in zip(L, F): by.setdefault(v, []).append((t, np.load(f)))
    for extra in ('cry', 'music'): # made by cry.py and score.py: a list of [name, sound, rate, kbps]
        if os.path.exists(f'{W}/{extra}.npz'):
            z = np.load(f'{W}/{extra}.npz'); by[extra] = [(n, z[n]) for n in z.files]
    for v, C in by.items():
        blob = b''; I = {}; sr, kb = (32000, 80) if v == 'music' else (SR, 32)
        for t, x in C: b = mp3(x, sr, kb); I[t] = [len(blob), len(b), int(len(x) / sr * 1000)]; blob += b
        name = f'{v}-{hashlib.sha1(blob).hexdigest()[:8]}.mp3'; D[v] = dict(f=name, i=I)
        for o in os.listdir(out):
            if re.fullmatch(re.escape(v) + r'-[0-9a-f]{8}\.mp3', o) and o != name: os.remove(f'{out}/{o}')
        open(f'{out}/{name}', 'wb').write(blob)
    open(ROOT + '/src/voicedata.js', 'w').write('// Made by tools/voices/make.py, do not edit. voice: its file in audio/ and [first byte, bytes, milliseconds] of every line\nconst VOX_DATA = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(len(D), 'files', sum(os.path.getsize(f'{out}/{o}') for o in os.listdir(out)) // 1024, 'KB')
