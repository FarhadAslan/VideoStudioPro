// node ../../tools/check.mjs [--audit [from to]]   (run in the short's folder, ma/shorts/<slug>)
// The master-animated-shorts skill's own checks in one go: cam_check, overlap_check, facecheck and, with --audit, the
// picture audit over every frame (or only from..to). One line per problem, then RESULT: PASS | FAIL (exit code 1).
// audit_keep.json = contacts kept on purpose: [{"id":"sailor","what":"Mesh:...","from":10,"to":40,"why":"hand on the rail"}]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const i = process.argv.indexOf('--audit'), range = i < 0 ? [] : process.argv.slice(i + 1, i + 3), fails = [];
const json = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
fs.mkdirSync('out', { recursive: true });
const node = (...a) => { const r = spawnSync(process.execPath, a, { encoding: 'utf8', maxBuffer: 1 << 28 }); return { ok: r.status === 0, out: `${r.stdout || ''}${r.stderr || ''}`.trim() }; };
const tail = (s, n = 12) => s.split('\n').filter(Boolean).slice(-n).join(' | ');

const voice = json('voice/words.json', null), used = json('src/words.json', []), said = Array.isArray(voice) ? voice : voice?.words;
if (said && (said.length !== used.length || said.some((w, k) => Math.abs((w.start ?? w.s) - used[k].s) > 0.02)))
  fails.push('src/words.json is not the voice: run node ../../tools/words.mjs');
for (const [name, args, good] of [
  ['cam_check', ['tools/run-ts.mjs', 'tools/cam_check.ts'], /CLEAN/],
  ['overlap_check', ['tools/run-ts.mjs', 'tools/overlap_check.ts'], /CLEAN/],
  ['facecheck', ['tools/facecheck.mjs'], /no leaks or frozen heads/],
]) {
  const r = node(...args), pass = r.ok && good.test(r.out);
  console.log(`${pass ? 'ok  ' : 'bad '} ${name}: ${r.out.split('\n').pop()}`);
  if (!pass) fails.push(`${name}: ${tail(r.out)}`);
}
if (i >= 0) {
  fs.rmSync('out/audit.jsonl', { force: true });
  const r = node('tools/audit.mjs', ...range), asked = +(r.out.match(/\((\d+) asked\)/)?.[1] || 0);
  const rows = fs.existsSync('out/audit.jsonl') ? fs.readFileSync('out/audit.jsonl', 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  if (!r.ok || !rows.length || rows.length < asked) fails.push(`audit: ${rows.length} of ${asked || '?'} frames came back: ${tail(r.out, 4)}`);
  const keep = json('audit_keep.json', []), groups = new Map();
  for (const { f, hits, pairs } of rows) for (const h of [...hits, ...pairs.map(p => ({ id: Array.isArray(p) ? p.join(' + ') : [p.a, p.b].filter(Boolean).join(' + ') || JSON.stringify(p), what: 'another card' }))]) {
    if (keep.some(k => k.id === h.id && k.what === h.what && f >= k.from && f <= k.to)) continue;
    const key = `${h.id} in/against ${h.what}`; groups.set(key, [...(groups.get(key) || []), f]);
  }
  console.log(`${groups.size ? 'bad ' : 'ok  '} audit: ${rows.length} frames, ${groups.size} overlaps not named in audit_keep.json`);
  for (const [k, f] of groups) fails.push(`audit: ${k}, frames ${f[0]}-${f.at(-1)} (${f.length} frames, ${(f[0] / 30).toFixed(1)}-${(f.at(-1) / 30).toFixed(1)} s)`);
}
for (const f of fails) console.log('FAIL ' + f);
console.log(`RESULT: ${fails.length ? 'FAIL' : 'PASS'}`);
process.exitCode = fails.length ? 1 : 0;
