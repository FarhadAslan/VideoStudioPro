# The studio's own small sound bank, behind the call the master-animated-shorts mixer makes:
#   from earshot.forge import bank;  y, meta = bank.render("mallet/glock", pitch="G5")
# Every sound is synthesised here (48 kHz mono), so nothing needs a licence. Names are "family/variant": the family
# picks the sound, the variant its colour. `python -m earshot.forge.bank` lists them and checks each one.
import re, sys, zlib
import numpy as np

SR = 48000
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def hz(p, default):
    if p is None: return default
    if isinstance(p, (int, float)): return float(p)
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', p)
    if not m: raise ValueError(f'pitch {p!r}: write it like G5 or F#4')
    n = NOTE[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
    return 440.0 * 2 ** ((n - 69) / 12)


def axis(d): return np.arange(int(d * SR)) / SR
def noise(r, t, lo, hi):
    f = np.fft.rfftfreq(len(t), 1 / SR); s = np.fft.rfft(r.standard_normal(len(t)))
    s *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    y = np.fft.irfft(s, len(t)); return y / (np.abs(y).max() + 1e-9)
def tones(t, f, parts): return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) for k, a, d in parts)
def slide(t, a, b, d): return np.sin(2 * np.pi * np.cumsum(b + (a - b) * np.exp(-t / d)) / SR)
def bump(t, d, at=0.5, p=1.5):
    u = t / d; return np.where(u < at, u / at, np.maximum(0, 1 - u) / (1 - at)) ** p


MALLET = {'glock': ([(1, 1, .7), (2.76, .35, .25), (5.4, .15, .09)], 'G5'), 'celesta': ([(1, 1, .8), (2, .25, .4), (4, .12, .12)], 'G5'),
          'marimba': ([(1, 1, .28), (3.9, .3, .06)], 'G3'), 'pluck': ([(1, 1, .3), (2, .45, .16), (3, .2, .09)], 'G4')}
PLUCK = [(1, 1, .5), (2, .3, .2), (5.8, .12, .05)]
KNOCK = {'wood': (320, .05), 'desk': (210, .06), 'plastic': (620, .03), 'double': (300, .05)}
IMPACT = {'blast': (48, .5, 1800), 'metal': (70, .12, 5000), 'thud': (62, .16, 700)}


def make(fam, var, f, d, r):
    if fam == 'mallet':
        parts, _ = MALLET.get(var, MALLET['glock']); return tones(axis(d or 1.6), f, parts)
    if fam == 'pluck':
        t = axis(d or 1.1); y = tones(t, f, PLUCK); return y if 'soft' in var else y + .12 * noise(r, t, 1500, 6000) * np.exp(-t / .008)
    if fam in ('shimmer', 'pro_shimmer'):
        t = axis(d or 1.4); return sum(np.sin(2 * np.pi * f * k * t + r.uniform(0, 6)) * np.exp(-np.maximum(0, t - i * .06) / .4) * (t > i * .06) for i, k in enumerate((1, 1.5, 2, 3, 4)))
    if fam in ('knock', 'tap'):
        t = axis(d or .25); b, q = KNOCK.get(var, (f, .025)); b = f if f != 300 else b
        y = tones(t, b, [(1, 1, q), (2.3, .4, q / 2)]) + .4 * noise(r, t, 500, 5000) * np.exp(-t / .006)
        return y + np.roll(y, int(.11 * SR)) * (t > .11) if var == 'double' else y
    if fam in ('click', 'toggle', 'pro_hover_tick'):
        t = axis(d or .08); return noise(r, t, 900 if 'soft' in var else 2000, 9000) * np.exp(-t / .005) + .3 * tones(t, 2600, [(1, 1, .012)])
    if fam in ('pop', 'pro_pop', 'drip'):
        t = axis(d or .16); up = fam == 'drip'; return slide(t, f * (.7 if up else 2), f * (2 if up else .8), .03) * np.exp(-t / .04)
    if fam in ('swish', 'swipe'):
        L = d or .28; t = axis(L); return noise(r, t, 700 if 'soft' in var or 'velvet' in var else 1400, 7000) * bump(t, L, .4)
    if fam in ('whoosh_fast', 'whoosh_big', 'whoosh'):
        big = fam == 'whoosh_big'; L = d or (.9 if big else .4); t = axis(L); e = bump(t, L, .55, 2)
        return noise(r, t, 120 if big else 400, 1200 if big else 3500) * e + .5 * noise(r, t, 800, 5000) * e ** 2
    if fam == 'pro_zip':
        t = axis(d or .3); return slide(t, 500, 2600, .1) * bump(t, d or .3, .6) * .5 + noise(r, t, 2000, 8000) * bump(t, d or .3, .6) * .4
    if fam == 'reverse_swell':
        L = d or 1.4; t = axis(L); return (noise(r, t, 150 if var == 'dark' else 500, 900 if var == 'dark' else 4000) + .4 * np.sin(2 * np.pi * f * t)) * (t / L) ** 3
    if fam in ('impact', 'cut_hit', 'thud'):
        b, q, hi = IMPACT.get(var, (55, .14, 900)); t = axis(d or q * 5)
        y = slide(t, b * 2.4, b, .04) * np.exp(-t / q) + .5 * noise(r, t, 60, hi) * np.exp(-t / (q * .5))
        return y + .5 * tones(t, 410, [(1, 1, .3), (2.7, .7, .2), (4.3, .5, .12)]) if var == 'metal' else y
    if fam == 'sub_drop':
        L = d or 1.2; t = axis(L); return slide(t, 110, 32, .35) * np.exp(-t / (L * .5))
    raise KeyError(f'no sound family {fam!r}; there are: ' + ', '.join(FAMILIES))


FAMILIES = dict(mallet='glock celesta marimba pluck', pluck='kalimba kalimba_soft', shimmer='m1 m2', pro_shimmer='m1', knock='wood desk plastic double',
                tap='glass knuckle table', click='snap soft', toggle='latch micro', pro_hover_tick='glass', pop='1 2', pro_pop='bloop thup',
                drip='bloop bubble tiny', swish='flick soft stick', swipe='cloth glide paper velvet', whoosh_fast='tight sleeve whip', whoosh_big='deep',
                whoosh='any', pro_zip='up', reverse_swell='breath dark', impact='blast metal thud', cut_hit='kick sub', thud='soft', sub_drop='long')
BASE = dict(mallet='G5', pluck='G4', shimmer='G6', pro_shimmer='G6', knock=300, tap=900, pop=420, pro_pop=380, drip=600, reverse_swell='D3')


def render(sid, seed=None, dur=None, pitch=None, peak_db=-1.0, checks=False):
    fam, _, var = sid.partition('/')
    base = MALLET.get(var, (0, 'G5'))[1] if fam == 'mallet' else BASE.get(fam, 440)
    r = np.random.default_rng(zlib.crc32(sid.encode()) if seed is None else seed)
    y = np.asarray(make(fam, var, hz(pitch, hz(base, 440)), dur, r), float)
    n = min(len(y) // 4, int(.004 * SR)); y[-n:] *= np.linspace(1, 0, n)      # no click at the end
    y *= 10 ** (peak_db / 20) / (np.abs(y).max() + 1e-9)
    return y, {'id': sid, 'sr': SR, 'dur': len(y) / SR}


if __name__ == '__main__':
    for fam, vs in FAMILIES.items():
        for v in vs.split():
            y, m = render(f'{fam}/{v}'); y2, _ = render(f'{fam}/{v}')
            assert np.isfinite(y).all() and .8 < np.abs(y).max() < .9 and abs(y[-1]) < .01 and (y == y2).all(), m
            print(f"{m['id']:22s} {m['dur']:.2f} s")
    f = np.fft.rfft(render('mallet/celesta', pitch='A4')[0]); assert abs(np.abs(f).argmax() / 1.6 - 440) < 2
