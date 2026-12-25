# elevenlabs_tts.py — voice a script with the ElevenLabs API (no extra libraries).
#   python tools/elevenlabs_tts.py <voice/elevenlabs.txt | voice/script.txt> <out.mp3> [voice_id] [model_id]
# Reads ELEVENLABS_API_KEY from the environment; voice and model default to ELEVENLABS_VOICE_ID / ELEVENLABS_MODEL
# (model default eleven_v3).
# elevenlabs.txt is the voicing version: the same words as script.txt, one sentence per line, with a few Eleven v3
# emotion/intonation tags like [curious]. It is used only if its words (tags removed) match script.txt exactly, so the
# word timings of the skill's voice step still line up; otherwise script.txt is voiced and a warning is printed.
# Models other than eleven_v3 do not understand tags, so the tags are removed for them.
import json, os, re, sys, unicodedata, urllib.request, urllib.error

src, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else os.environ.get('ELEVENLABS_VOICE_ID')
model = sys.argv[4] if len(sys.argv) > 4 else os.environ.get('ELEVENLABS_MODEL', 'eleven_v3')
key = os.environ.get('ELEVENLABS_API_KEY')
if not key:
    sys.exit('ELEVENLABS_API_KEY is not set')
if not voice:
    sys.exit('no voice id (argument or ELEVENLABS_VOICE_ID)')

TAG = re.compile(r'\[[^\]\n]{1,40}\]')


def words(t):
    t = unicodedata.normalize('NFC', TAG.sub(' ', t)).replace('İ', 'i').replace('I', 'ı').lower()
    return re.findall(r'[^\W_]+', t)


text = open(src, encoding='utf-8').read().strip()
plain = os.path.join(os.path.dirname(os.path.abspath(src)), 'script.txt')
if os.path.basename(src) != 'script.txt' and os.path.isfile(plain):
    ref = open(plain, encoding='utf-8').read().strip()
    if words(text) != words(ref):
        print('WARNING: elevenlabs.txt does not have exactly the words of script.txt; voicing script.txt instead.')
        text = ref
if model != 'eleven_v3':
    text = re.sub(r'[ \t]{2,}', ' ', TAG.sub('', text)).strip()

body = {'text': text, 'model_id': model}
if model != 'eleven_v3':
    body['voice_settings'] = {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.35, 'use_speaker_boost': True}
req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_192',
                             data=json.dumps(body).encode('utf-8'), method='POST',
                             headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
try:
    with urllib.request.urlopen(req, timeout=300) as r, open(out, 'wb') as f:
        f.write(r.read())
except urllib.error.HTTPError as e:
    msg = e.read().decode('utf-8', 'replace')[:600]
    sys.exit(f'ElevenLabs error {e.code}: {msg}')
except urllib.error.URLError as e:
    sys.exit(f'ElevenLabs could not be reached: {e.reason}')
print('OK', out, os.path.getsize(out), 'bytes,', len(text), 'chars, voice', voice, 'model', model,
      '| tags:', len(TAG.findall(text)))
