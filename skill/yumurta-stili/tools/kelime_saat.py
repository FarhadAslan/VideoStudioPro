# kelime_saat.py — word timings for a voice file, aligned back onto the exact script words.
#   python kelime_saat.py <voice.wav> <script.txt> <out.json> [language=turkish]
# Whisper hears the words (and may misspell them); we keep the SCRIPT's spelling and take only the times.
# Backend: a local faster-whisper model if one is set up (tools/whisper_kur.sh -> ~/.cache/ys-whisper/small, or
# $YS_WHISPER), so it runs where HuggingFace is blocked; otherwise transformers + whisper-large-v3-turbo.
import sys, os, json, re, difflib, subprocess
import numpy as np

wav, script, out = sys.argv[1], sys.argv[2], sys.argv[3]
lang = sys.argv[4] if len(sys.argv) > 4 else 'turkish'
CODES = {'turkish': 'tr', 'azerbaijani': 'az', 'english': 'en', 'russian': 'ru', 'arabic': 'ar', 'persian': 'fa', 'german': 'de', 'french': 'fr', 'spanish': 'es'}
code = CODES.get(lang.lower(), lang.lower())
NAMES = {v: k for k, v in CODES.items()}
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
y = np.frombuffer(pcm, np.float32).copy()
local = os.environ.get('YS_WHISPER', os.path.expanduser('~/.cache/ys-whisper/small'))
if os.path.isfile(os.path.join(local, 'model.bin')):
    from faster_whisper import WhisperModel
    m = WhisperModel(local, device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 2)
    segs, _ = m.transcribe(y, language=code, word_timestamps=True, beam_size=5, vad_filter=False)
    heard = [{'w': w.word.strip(), 's': w.start, 'e': w.end} for sg in segs for w in sg.words if w.word.strip()]
    print('backend: faster-whisper', local)
else:
    import torch
    from transformers import pipeline
    dev = 'cuda' if torch.cuda.is_available() else 'cpu'
    p = pipeline('automatic-speech-recognition', model='openai/whisper-large-v3-turbo', device=dev,
                 torch_dtype=torch.float16 if dev == 'cuda' else torch.float32)
    r = p({'raw': y, 'sampling_rate': 16000}, return_timestamps='word', chunk_length_s=30,
          generate_kwargs={'language': NAMES.get(code, lang)})
    heard = [{'w': c['text'].strip(), 's': c['timestamp'][0], 'e': c['timestamp'][1]} for c in r['chunks'] if c['text'].strip()]
    print('backend: transformers whisper-large-v3-turbo')

def norm(w): return re.sub(r"[^\wçğıöşüâîûə]", '', w.lower().replace('İ', 'i').replace('I', 'ı'))
words = open(script, encoding='utf-8').read().split()
A, B = [norm(w) for w in words], [norm(h['w']) for h in heard]
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
times = [None] * len(words)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): times[i1 + k] = (heard[j1 + k]['s'], heard[j1 + k]['e'])
    elif j2 > j1:   # replaced span: spread the heard span over the script words
        s, e = heard[j1]['s'], heard[j2 - 1]['e'] or heard[j2 - 1]['s']
        # spread by syllables (vowel count), so "min doqquz yüz qırx beş" heard as "1945" lands word by word
        wts = [max(1, len(re.findall(r'[aeıioöuüəâîû]', A[i]))) for i in range(i1, i2)]
        tot, acc = sum(wts), 0
        for k, wk in enumerate(wts): times[i1 + k] = (s + (e - s) * acc / tot, s + (e - s) * (acc + wk) / tot); acc += wk
# fill gaps (words whisper skipped) by interpolation
for i, t in enumerate(times):
    if t is None:
        prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
        nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev + .3)
        times[i] = (prev, nxt)
res = [{'word': w, 'start': round(float(s), 3), 'end': round(float(e if e is not None else s + .25), 3)}
       for w, (s, e) in zip(words, times)]
json.dump({'words': res, 'duration': round(len(y) / 16000, 3)}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
gaps = [(res[i]['word'], round(res[i + 1]['start'] - res[i]['end'], 2)) for i in range(len(res) - 1) if res[i + 1]['start'] - res[i]['end'] > .35]
same = sum(i2 - i1 for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag == 'equal')
print('heard exactly:', same, '/', len(words), [(' '.join(A[i1:i2]), ' '.join(B[j1:j2])) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != 'equal'])
print('OK', len(res), 'words', res[-1]['end'], 's | gaps>0.35:', gaps)
