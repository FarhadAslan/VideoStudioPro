// Video Studio Pro — the account gate (main process side).
// It talks to the central Supabase project with the public anon key only and never ships any
// owner/service key. The server decides who may open the app: without an "allowed" account the
// program does not start, so a copied folder is useless on its own.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

let CFG = null;         // { url, key }
let SESSION_FILE = '';  // where the current login is remembered

// license.json holds the Supabase project URL and the public anon key. A copy in the shared home
// folder overrides the one shipped in the app, so one build can be pointed at another project.
function config(appDir, homeDir) {
  if (CFG) return CFG;
  for (const p of [path.join(homeDir, 'license.json'), path.join(appDir, 'license.json')]) {
    try {
      const j = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (j.url && j.anonKey && !/YOUR_|xxxx/i.test(j.url + j.anonKey)) {
        CFG = { url: String(j.url).replace(/\/+$/, ''), key: String(j.anonKey) };
        return CFG;
      }
    } catch {}
  }
  return null;
}

function setSessionFile(p) { SESSION_FILE = p; }

// A stable id for this computer: the Windows MachineGuid, hashed so the raw value never leaves the PC.
let DEVICE = '';
function deviceId() {
  if (DEVICE) return DEVICE;
  let raw = '';
  try {
    const out = execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { encoding: 'utf8', windowsHide: true });
    const m = out.match(/MachineGuid\s+REG_SZ\s+([\w-]+)/i);
    if (m) raw = m[1];
  } catch {}
  if (!raw) { try { raw = os.hostname() + '|' + os.userInfo().username; } catch { raw = os.hostname(); } }
  DEVICE = crypto.createHash('sha256').update('vspro:' + raw).digest('hex').slice(0, 32);
  return DEVICE;
}
function deviceLabel() { try { return os.hostname(); } catch { return 'PC'; } }

async function rpc(fn, body, ms = 12000) {
  if (!CFG) return { ok: false, error: 'no_config' };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(`${CFG.url}/rest/v1/rpc/${fn}`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', apikey: CFG.key, Authorization: 'Bearer ' + CFG.key },
      body: JSON.stringify(body),
    });
    if (!r.ok) return { ok: false, error: 'net' };
    return await r.json();
  } catch { return { ok: false, error: 'net' }; }
  finally { clearTimeout(timer); }
}

function session() { try { return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8')); } catch { return null; } }
function save(s) { try { fs.mkdirSync(path.dirname(SESSION_FILE), { recursive: true }); fs.writeFileSync(SESSION_FILE, JSON.stringify(s)); } catch {} }
function clear() { try { fs.rmSync(SESSION_FILE, { force: true }); } catch {} }

async function register(email, pass) { return rpc('vs_register', { p_email: email, p_pass: pass }); }

async function login(email, pass) {
  const r = await rpc('vs_login', { p_email: email, p_pass: pass, p_device: deviceId(), p_label: deviceLabel() });
  if (r.ok) save({ email: String(email).toLowerCase().trim(), token: r.token });
  return r;
}

// at launch and on a timer: is this session still allowed on this computer?
async function check() {
  const s = session();
  if (!s) return { ok: false, error: 'session' };
  return rpc('vs_check', { p_email: s.email, p_token: s.token, p_device: deviceId() });
}

module.exports = { config, setSessionFile, deviceId, register, login, check, session, clear };
