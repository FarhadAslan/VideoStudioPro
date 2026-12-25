// clash.mjs — finds things that pass through each other across the whole story, without rendering a frame:
// a character card cut by a desk, a wall or a door casing, and tagged furniture inside other furniture (src/clash.js).
//   node clash.mjs <story>                  every 0.1 s  -> stories/<story>/out/clash.json
//   options: --step=0.1 --from=s --to=s --out=path
// Prints one line per clash (a time span, who, what, where) and "CLASH: 0" when the story is clean.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
import { findChrome } from './chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '').split(/=(.*)/s)).map(([k, v]) => [k, v ?? '1']));
const story = process.argv[2] || 'is-odasi';
const SD = path.join(here, '..', 'stories', story);
const out = args.out ? path.resolve(args.out) : path.join(SD, 'out', 'clash.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
const ANGLE = process.platform === 'win32' ? ['--use-angle=d3d11'] : process.platform === 'darwin' ? ['--use-angle=metal'] : [];

const { server, port } = await startServer();
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: 'new', protocolTimeout: 0, args: ['--ignore-gpu-blocklist', ...ANGLE, '--hide-scrollbars', '--window-position=-2400,-2400'] });
const page = await browser.newPage();
let pageErr = '';
page.on('pageerror', e => { pageErr = e.message; console.log('PAGEERROR', e.message); });
await page.goto(`http://127.0.0.1:${port}/engine/clash.html?story=${story}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready || false, { timeout: 120000 }).catch(() => { throw new Error('story did not load: ' + pageErr); });
const meta = await page.evaluate(() => window.__meta);
const step = +(args.step || .1), from = +(args.from || 0), to = Math.min(+(args.to || meta.DUR), meta.DUR);
const times = []; for (let t = from; t < to - 1e-6; t += step) times.push(+t.toFixed(3));

const results = [];
for (let i = 0; i < times.length; i += 40) results.push(...await page.evaluate(ts => ts.map(t => window.check(t)), times.slice(i, i + 40)));
await browser.close(); server.close();

// the same character (or piece of furniture) clashing on neighbouring samples becomes one span, with everything it hit
const spans = [], open = new Map();
for (const r of results) for (const f of r.found) {
  const key = `${f.kind}|${f.id}`;
  const s = open.get(key);
  if (s && r.t - s.to <= step * 1.5) { s.to = r.t; if (!s.what.includes(f.what)) s.what.push(f.what); }
  else { const n = { kind: f.kind, from: r.t, to: r.t, who: f.who, what: [f.what], at: f.at }; spans.push(n); open.set(key, n); }
}
const tagged = Math.max(0, ...results.map(r => r.tagged)), pieces = Math.max(0, ...results.map(r => r.pieces));
const report = { story, step, from, to, samples: results.length, passed: spans.length === 0, taggedFurniture: tagged, furniturePieces: pieces, clashes: spans };
fs.writeFileSync(out, JSON.stringify(report, null, 1));
for (const s of spans) s.to = +(s.to + step).toFixed(3);
for (const s of spans) console.log(`${s.from.toFixed(1)}-${s.to.toFixed(1)} s  ${s.kind === 'card' ? `${s.who} passes through` : `${s.who} overlaps`} ${s.what.join('; ')}  near (${s.at.join(', ')})`);
if (!tagged) console.log(`NOTE: no furniture is tagged with userData.solid; ${pieces} pieces were found from their Groups. Furniture built from loose meshes (not in a Group of its own) is only checked against those.`);
console.log(`CLASH: ${spans.length}  (${results.length} moments checked) -> ${out}`);
