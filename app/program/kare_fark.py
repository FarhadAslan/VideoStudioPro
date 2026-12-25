# kare_fark.py — Video Studio: which frames of a video changed since the reviewer last looked at it.
# The quality check renders the same seconds of the whole video every time. This tool cuts its contact sheets into
# frames, compares each frame with the same second of the last reviewed check (the baseline) and builds contact sheets
# of only the frames that changed, so the reviewer judges every changed frame (wherever it is) and is not asked to look
# again at frames it has already passed. It changes nothing else and costs no Claude tokens.
#
#   python kare_fark.py compare <spec.json>   -> writes spec["out"] (JSON) and the changed-frame sheets
#   python kare_fark.py save <spec.json>      -> stores the sheets' frames as the new baseline
#
# spec: {"tile": [w, h], "cols": 8, "sheets": [{"file": "...jpg", "times": [0, 0.5, ...]}, ...],
#        "baseline": ".../frames.npz", "out": ".../diff.json", "sheet": ".../qa_degisen_%d.jpg", "extra": [seconds]}
# "extra": seconds that are reviewed again even if they did not change (the last review's open defects).
import json, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
DOWN = 4            # frames are compared at 1/4 size: JPEG noise averages out, real changes do not
PIX_DIFF = 12       # a pixel counts as changed above this difference (0-255, mean of R, G, B)
PIX_SHARE = .002    # a frame counts as changed when more than 0.2 % of its pixels changed …
MEAN_DIFF = 1.0     # … or when the whole frame shifted by more than this on average (a light or colour change)
PER_SHEET = 32      # frames per changed-frame sheet


def find_ffmpeg():
    exe = 'ffmpeg.exe' if os.name == 'nt' else 'ffmpeg'
    for c in (os.environ.get('YS_FFMPEG'), shutil.which('ffmpeg'), Path(__file__).resolve().parents[2] / 'runtime' / 'ffmpeg' / 'bin' / exe):
        if c and Path(c).is_file(): return str(c)
    sys.exit('kare_fark.py: ffmpeg tapılmadı.')


FFMPEG = find_ffmpeg()


def load(path):
    raw = subprocess.run([FFMPEG, '-v', 'error', '-i', path, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'ppm', '-'], capture_output=True, check=True).stdout
    parts, pos = [], 0
    while len(parts) < 4:
        while raw[pos:pos + 1].isspace(): pos += 1
        end = pos
        while not raw[end:end + 1].isspace(): end += 1
        parts.append(raw[pos:end]); pos = end
    w, h = int(parts[1]), int(parts[2])
    return np.frombuffer(raw, np.uint8, count=w * h * 3, offset=pos + 1).reshape(h, w, 3)


def save_jpg(img, path):
    h, w = img.shape[:2]
    subprocess.run([FFMPEG, '-y', '-v', 'error', '-f', 'image2pipe', '-vcodec', 'ppm', '-i', '-', '-q:v', '3', path],
                   input=b'P6\n%d %d\n255\n' % (w, h) + img.tobytes(), check=True)


key = lambda t: f'{float(t):.2f}'


def frames(spec):
    # {second: full-size tile} from the spec's sheets
    tw, th = spec['tile']; cols = spec['cols']; out = {}
    for s in spec['sheets']:
        img = load(s['file'])
        for i, t in enumerate(s['times']):
            r, c = divmod(i, cols)
            tile = img[r * th:(r + 1) * th, c * tw:(c + 1) * tw]
            if tile.shape[0] == th and tile.shape[1] == tw: out[key(t)] = tile
    return out


def small(tile):
    h, w = tile.shape[0] // DOWN * DOWN, tile.shape[1] // DOWN * DOWN
    return tile[:h, :w].reshape(h // DOWN, DOWN, w // DOWN, DOWN, 3).mean((1, 3)).astype(np.float32)


def changed(a, b):
    if a.shape != b.shape: return True, 999.0, 1.0
    d = np.abs(a - b).mean(2)
    share, mean = float((d > PIX_DIFF).mean()), float(d.mean())
    return share > PIX_SHARE or mean > MEAN_DIFF, round(mean, 2), round(share, 4)


def compare(spec):
    cur = frames(spec)
    base = {}
    if os.path.exists(spec['baseline']):
        with np.load(spec['baseline']) as z: base = {k: z[k] for k in z.files}
    times = sorted(cur, key=float)
    res = {'baseline': bool(base), 'total': len(times), 'changed': [], 'scores': {}}
    for k in times:
        if k not in base: res['changed'].append(float(k)); continue
        ch, mean, share = changed(small(cur[k]), base[k])
        res['scores'][k] = [mean, share]
        if ch: res['changed'].append(float(k))
    # the open defects of the last review: the nearest checked second to each is looked at again
    extra = set()
    for t in spec.get('extra', []):
        if times: extra.add(min(times, key=lambda k: abs(float(k) - float(t))))
    review = sorted({key(t) for t in res['changed']} | extra, key=float)
    res['review'] = [float(k) for k in review]
    # sheets of the frames to review, in time order
    tw, th = spec['tile']; cols = spec['cols']; res['sheets'] = []
    for n in range(0, len(review), PER_SHEET):
        part = review[n:n + PER_SHEET]; rows = -(-len(part) // cols); c = min(cols, len(part))
        img = np.zeros((rows * th, c * tw, 3), np.uint8)
        for i, k in enumerate(part):
            r, cc = divmod(i, cols); img[r * th:(r + 1) * th, cc * tw:(cc + 1) * tw] = cur[k]
        f = spec['sheet'] % (n // PER_SHEET + 1); save_jpg(img, f)
        res['sheets'].append({'file': f, 'times': [float(k) for k in part]})
    with open(spec['out'], 'w', encoding='utf-8') as fh: json.dump(res, fh, indent=1)
    print(f"{len(res['changed'])}/{len(times)} kadr dəyişib" + ('' if base else ' (əvvəlki yoxlama yoxdur)') + f", yoxlayıcıya {len(review)} kadr")


def save(spec):
    cur = frames(spec)
    os.makedirs(os.path.dirname(spec['baseline']), exist_ok=True)
    tmp = spec['baseline'] + '.tmp.npz'
    np.savez_compressed(tmp, **{k: small(v) for k, v in cur.items()})
    os.replace(tmp, spec['baseline'])
    print(f'{len(cur)} kadr yadda saxlandı')


if __name__ == '__main__':
    mode, spec_file = sys.argv[1], sys.argv[2]
    with open(spec_file, encoding='utf-8') as fh: spec = json.load(fh)
    {'compare': compare, 'save': save}[mode](spec)
