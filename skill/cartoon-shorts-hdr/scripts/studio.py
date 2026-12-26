"""Video Studio Pro's side of this skill: python studio.py <story folder> words | preview | render

words    voice/raw.wav + voice/script.txt -> voice/words.json, captions.inc (the C++ caption list story.cpp includes)
preview  checks story.cpp against format.json, then writes qa/qa_sheet_N.jpg and qa/sheets.json for the reviewer
render   full size film + sounds.json + voice -> out/<slug>.mp4
"""
import json, os, re, subprocess, sys
from pathlib import Path

SHORT = Path(__file__).with_name("short.py")
WORK = Path(__file__).resolve().parents[2]
SR, FPS = 48000, 30


def die(text):
    sys.exit(" | ".join(l.strip() for l in text.splitlines() if l.strip())[:1500])  # the program shows only the last lines: keep it on one


def short(*args, each=None):
    p = subprocess.Popen([sys.executable, str(SHORT), *map(str, args)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
    lines = []
    for l in p.stdout:
        lines.append(l.rstrip())
        if each:
            each(l)
    if p.wait():
        die("\n".join(l for l in lines if not l.startswith(("Building the engine", "Built "))))
    return lines


def caption_lines(words, seconds):
    """[{word,start,end}] -> [(text, from, to)]: one word at a time, no gap up to the next one unless the voice pauses."""
    out = []
    words = [dict(w, word=re.sub(r'["\\\s]', "", w["word"]).strip(".,;:…«»“”()[]")) for w in words]
    words = [w for w in words if re.search(r"\w", w["word"])]
    for i, w in enumerate(words):
        a = max(w["start"], out[-1][2] if out else 0)
        nxt = words[i + 1]["start"] if i + 1 < len(words) else seconds
        b = min(nxt if nxt - w["end"] < 0.5 else w["end"] + 0.3, seconds)
        if b - a < 0.12 and out:                         # too quick to read: shares the picture with the word before
            out[-1] = (out[-1][0] + " " + w["word"], out[-1][1], max(b, out[-1][2]))
        else:
            out.append((w["word"], a, max(b, a + 0.04)))
    return out


def words(d, fmt):
    v = d / "voice"
    times = v / "words.json"
    src = max((v / n).stat().st_mtime for n in ("raw.wav", "script.txt"))
    if not times.exists() or times.stat().st_mtime < src:
        r = subprocess.run([sys.executable, str(WORK / "ys/tools/kelime_saat.py"), str(v / "raw.wav"), str(v / "script.txt"), str(times), fmt.get("language", "azerbaijani")], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode:
            die(r.stderr[-1200:])
    rows = caption_lines(json.loads(times.read_text(encoding="utf-8"))["words"], fmt["seconds"])
    (d / "captions.inc").write_text("".join(f'{{"{t}", {a:.3f}, {b:.3f}}},\n' for t, a, b in rows), encoding="utf-8")


def scene(d, fmt):
    src = d / "story.cpp"
    if not src.exists():
        die("story.cpp is missing")
    if fmt.get("voice") and "captions.inc" not in src.read_text(encoding="utf-8"):
        die('The film has a voice: story.cpp must set f.captions = {\n#include "captions.inc"\n};')
    rows = [m for m in (re.match(r"\s+(\S+)\s+([\d.]+) to\s+([\d.]+) s", l) for l in short("shots", src)) if m]
    total = float(rows[-1][3]) if rows else 0
    if abs(total - fmt["seconds"]) > 0.05:
        die(f"The shots add up to {total:.2f} s, the film must be {fmt['seconds']:.2f} s: change the shot lengths in RK_SCENE(story)")
    return src, len(rows)


def sheets(d, fmt):
    src, _ = scene(d, fmt)
    qa, stills = d / "qa", d / "out/story/stills"
    qa.mkdir(exist_ok=True)
    for p in stills.glob("*.png"):
        p.unlink()
    n = round(fmt["seconds"] * FPS)
    times, t = [], 0.0
    while t < fmt["seconds"]:
        times.append(round(t, 2)); t += 0.5 if t < 5 else 1
    last = round((n - 1) / FPS, 2)
    if last - times[-1] > 0.05:
        times.append(last)
    made = [l for l in short("stills", src, ",".join(map(str, times))) if l.endswith(".png")]
    if len(made) != len(times):
        die(f"{len(made)} of {len(times)} pictures were rendered")
    for p in qa.glob("qa_sheet_*.jpg"):
        p.unlink()
    meta, cols, cell = [], *((4, "480:270") if fmt["orientation"] == "landscape" else (6, "270:480"))
    for i in range(0, len(times), 24):
        ts, name = times[i:i + 24], f"qa_sheet_{i // 24 + 1}.jpg"
        rows, inputs = -(-len(ts) // cols), qa / "frames.txt"
        inputs.write_text("".join(f"file '{Path(p).as_posix()}'\nduration 1\n" for p in made[i:i + 24]).replace("'\\''", "'"), encoding="utf-8")
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-r", "1", "-i", str(inputs), "-vf", f"scale={cell},tile={cols}x{rows}", "-frames:v", "1", "-update", "1", "-q:v", "3", str(qa / name)], capture_output=True, text=True)
        inputs.unlink()
        if r.returncode:
            die(r.stderr)
        meta.append({"name": name, "cols": cols, "rows": rows, "times": ts})
    (qa / "sheets.json").write_text(json.dumps(meta))


def sound(d, seconds):
    """sounds.json: [{"t": second, "id": "family/variant", "gain": 0..1, "pitch": "G5"}] from the program's own bank."""
    import numpy as np
    from earshot.forge import bank
    y, f = np.zeros(round(seconds * SR), np.float32), d / "sounds.json"
    for s in json.loads(f.read_text(encoding="utf-8")) if f.exists() else []:
        try:
            one, _ = bank.render(s["id"], pitch=s.get("pitch"), dur=s.get("dur"))
            at = round(float(s["t"]) * SR)
            if not 0 <= at < len(y):
                raise ValueError(f"second {s['t']} is outside the film")
            one = one[:len(y) - at]
            y[at:at + len(one)] += one * min(1, max(0, float(s.get("gain", 0.4))))
        except (KeyError, ValueError, TypeError) as e:
            die(f"sounds.json {s}: {e}")
    return y


def render(d, fmt):
    y = sound(d, fmt["seconds"])                          # first: a mistake here should not cost a render
    src, count = scene(d, fmt)
    done = 0

    def each(line):
        nonlocal done
        if re.search(r"rendered in|unchanged, kept", line):
            done += 1
            print(f"frame {done}/{count}", flush=True)
    short("film", src, each=each)
    pcm, part, out = d / "qa/sound.f32", d / "out/part_story.mp4", d / f"out/{d.name}.mp4"
    pcm.parent.mkdir(exist_ok=True)
    y.tofile(pcm)
    voice = ["-i", str(d / "voice/raw.wav")] if fmt.get("voice") else []
    mix = "[1:a]volume=0.4[s];[2:a][s]amix=inputs=2:duration=longest:normalize=0,asoftclip=type=hard:threshold=0.95[a]" if voice else "[1:a]asoftclip=type=hard:threshold=0.95[a]"
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(d / "out/story/story.mp4"), "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(pcm), *voice, "-filter_complex", mix,
                        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{fmt['seconds']:.4f}", "-movflags", "+faststart", str(part)], capture_output=True, text=True)
    pcm.unlink()
    if r.returncode:
        die(r.stderr)
    os.replace(part, out)


if __name__ == "__main__":
    if sys.argv[1:] == ["test"]:
        c = caption_lines([{"word": "Bir,", "start": 0, "end": .3}, {"word": "gün", "start": .35, "end": .6}, {"word": "o", "start": .62, "end": .66}, {"word": "“getdi”", "start": .7, "end": 1}, {"word": "—", "start": 1, "end": 1.1}, {"word": "sonra", "start": 2.5, "end": 2.9}], 4)
        assert [x[0] for x in c] == ["Bir", "gün o", "getdi", "sonra"], c
        assert all(a[2] <= b[1] and a[1] < a[2] for a, b in zip(c, c[1:])) and abs(c[2][2] - 1.3) < 1e-6, c
        sys.exit("ok")
    folder, mode = Path(sys.argv[1]).resolve(), sys.argv[2]
    spec = json.loads((folder / "format.json").read_text(encoding="utf-8"))
    {"words": words, "preview": sheets, "render": render}[mode](folder, spec)
