// node ../../tools/words.mjs   voice/words.json (the studio's word times) -> src/words.json (the skill's {w,s,e}),
// and voice/voice.wav -> voice/voice_tight.wav, the name the skill's mixer reads
import fs from 'node:fs';
const v = JSON.parse(fs.readFileSync('voice/words.json', 'utf8')), list = Array.isArray(v) ? v : v.words;
const out = list.map(x => ({ w: x.word ?? x.w, s: x.start ?? x.s, e: x.end ?? x.e }));
if (!out.length || out.some(x => !x.w || !Number.isFinite(x.s) || !Number.isFinite(x.e))) throw Error('voice/words.json has no usable word times');
fs.writeFileSync('src/words.json', JSON.stringify(out));
fs.copyFileSync('voice/voice.wav', 'voice/voice_tight.wav');
console.log(out.length, 'words, last one ends at', out.at(-1).e, 's');
