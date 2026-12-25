# kontrol.py — Yumurta Studio quality gate. Measures the stills of a story against the colour and light targets of
# the yumurta-stili skill (STIL_KITABI.md "Örnek videonun ölçümü", definitions in analiz/veri/README.md).
# It reads contact sheets made by `render.mjs --stills ... --cols=N` (tiles of 360x640) and changes nothing.
#   python kontrol.py <report.json> <cols> <sheet.jpg> [<sheet.jpg> ...]
# Same conventions as the skill: brightness 0-1 (Rec.709 luma of the sRGB values), Lab C*, and the caption band
# (60-80 % of the height) left out of every measurement.
import json, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np

sys.stdout.reconfigure(encoding='utf-8', errors='replace')   # the program reads this through a pipe: cp1252 cannot print "ə"
#   options (before the sheets): --tile=640x360 for a landscape story, --band=0.78,0.92 its caption band (16:9)
opts = {a[2:].split('=', 1)[0]: a.split('=', 1)[1] for a in sys.argv[3:] if a.startswith('--') and '=' in a}
out, cols, sheets = sys.argv[1], int(sys.argv[2]), [a for a in sys.argv[3:] if not a.startswith('--')]
TW, TH = (int(v) for v in opts.get('tile', '360x640').split('x'))
BAND = tuple(float(v) for v in opts.get('band', '0.60,0.80').split(','))


def find_ffmpeg():
    # PATH first, then the program's own runtime (<home>/runtime/ffmpeg/bin; this file is <home>/work/tools/kontrol.py),
    # so a PATH that lost the runtime folder on some computer does not stop the check
    exe = 'ffmpeg.exe' if os.name == 'nt' else 'ffmpeg'
    for c in (os.environ.get('YS_FFMPEG'), shutil.which('ffmpeg'), Path(__file__).resolve().parents[2] / 'runtime' / 'ffmpeg' / 'bin' / exe):
        if c and Path(c).is_file(): return str(c)
    sys.exit('kontrol.py: ffmpeg tapılmadı (nə PATH-da, nə runtime/ffmpeg/bin-də). QURASDIR.bat-ı yenidən işə sal.')


FFMPEG = find_ffmpeg()


def load(path):
    # decoded by ffmpeg alone as a PPM (its header gives the size), so ffprobe is not needed
    raw = subprocess.run([FFMPEG, '-v', 'error', '-i', path, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'ppm', '-'], capture_output=True, check=True).stdout
    parts, pos = [], 0
    while len(parts) < 4:                          # P6, width, height, maxval (whitespace-separated, no comments from ffmpeg)
        while raw[pos:pos + 1].isspace(): pos += 1
        end = pos
        while not raw[end:end + 1].isspace(): end += 1
        parts.append(raw[pos:end]); pos = end
    w, h = int(parts[1]), int(parts[2])
    return np.frombuffer(raw, np.uint8, count=w * h * 3, offset=pos + 1).reshape(h, w, 3)


def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    X = (c @ np.array([.4124, .3576, .1805])) / .95047
    Y = c @ np.array([.2126, .7152, .0722])
    Z = (c @ np.array([.0193, .1192, .9505])) / 1.08883
    f = lambda t: np.where(t > .008856, np.cbrt(t), 7.787 * t + 16 / 116)
    fx, fy, fz = f(X), f(Y), f(Z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


keep = np.ones(TH, bool); keep[int(TH * BAND[0]):int(TH * BAND[1])] = False
rows = []
for s in sheets:
    img = load(s)
    for r in range(img.shape[0] // TH):
        for c in range(cols):
            tile = img[r * TH:(r + 1) * TH, c * TW:(c + 1) * TW]
            if tile.shape[1] < TW or tile.mean() < 4: continue          # empty filler tile of the sheet
            reg = tile[keep].reshape(-1, 3).astype(np.float32)
            y = (reg @ np.array([.2126, .7152, .0722], np.float32)) / 255
            L, a, b = lab(reg[::3])
            C = np.hypot(a, b); hue = (np.degrees(np.arctan2(b, a)) + 360) % 360
            sat = C > 15; ns = max(1, sat.sum())
            rows.append(dict(contrast=float(np.percentile(y, 95) - np.percentile(y, 5)), p5=float(np.percentile(y, 5)),
                             dark=float((y < .08).mean() * 100), bright=float((y > .92).mean() * 100), c90=float(np.percentile(C, 90)),
                             warm=float((sat & ((hue < 105) | (hue >= 345))).sum() / ns * 100),
                             cool=float((sat & (hue >= 200) & (hue < 330)).sum() / ns * 100)))
if not rows: sys.exit('no stills found')
med = lambda k: round(float(np.median([r[k] for r in rows])), 3)
checks = []
add = lambda name, v, ok, target: checks.append(dict(name=name, value=v, ok=bool(ok), target=target))
add('Kontrast (p95-p5)', med('contrast'), med('contrast') >= .57, '0,57-0,81')
add('Qaranlıq piksel (<0,08) %', med('dark'), med('dark') <= 15, '0,2-15')
add('Qaranlıq uc (p5)', med('p5'), .04 <= med('p5') <= .21, '0,04-0,21')
add('Parlaq piksel (>0,92) %', med('bright'), .1 <= med('bright') <= 6, '0,1-5,2')
add('Rəng yoğunluğu C* p90', med('c90'), 30 <= med('c90') <= 77, '30-77')
add('İsti rənglərin payı %', med('warm'), 18 <= med('warm') <= 74, '18-74')
add('Soyuq rənglərin payı %', med('cool'), med('cool') >= 17, '26-68 (heç olmasa 1/6)')
rep = dict(stills=len(rows), passed=all(c['ok'] for c in checks), checks=checks)
json.dump(rep, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for c in checks: print('OK  ' if c['ok'] else 'XETA', c['name'], '=', c['value'], '| hədəf', c['target'])
print('NETICE:', 'KECDI' if rep['passed'] else 'KECMEDI', f'({len(rows)} kadr)')
