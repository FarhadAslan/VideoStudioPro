// Video Studio Pro - the Windows desktop shell.
// It does three things around the unchanged local server (app/server.mjs):
//   1. finds the shared home folder (runtime, data, work) the same way setup/install.ps1 does;
//   2. on the first start (or when something is missing) shows the setup window and runs setup/install.ps1,
//      which downloads Node.js, ffmpeg, Git Bash, Python + faster-whisper, Claude Code, the engines and Whisper;
//   3. starts the server with the bundled runtime node, shows its UI in the app window, and stops it on exit.
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { spawn, spawnSync } = require('node:child_process');
const { autoUpdater } = require('electron-updater');
const auth = require('./auth.cjs');

const PORT = 4747;
const URL = `http://127.0.0.1:${PORT}`;
// app/, skill/ and setup/ are shipped next to the app (resources/) so PowerShell and node can read them as files
const RES = app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..');
const ICON = path.join(__dirname, 'icon.ico');

// --- the shared home folder (same rule as setup/install.ps1) ---------------------------------------------------------
const plain = p => !!p && !/[^\x21-\x7E\\:]/.test(p);
function homeDir() {
  if (process.env.VIDEOSTUDIO_HOME) return process.env.VIDEOSTUDIO_HOME.trim();
  const local = path.join(process.env.LOCALAPPDATA || app.getPath('appData'), 'VideoStudio');
  if (plain(local)) return local;
  return path.join(process.env.SystemDrive || 'C:', 'VideoStudioData');
}
const HOME = homeDir();
const RT = path.join(HOME, 'runtime');
const LOGS = path.join(HOME, 'data', 'logs');

// everything setup/install.ps1 makes; any missing part sends the user to the setup window
function missing() {
  const need = {
    'Node.js': path.join(RT, 'node', 'node.exe'),
    'ffmpeg': path.join(RT, 'ffmpeg', 'bin', 'ffmpeg.exe'),
    'Git Bash': path.join(RT, 'git', 'bin', 'bash.exe'),
    'Python': path.join(RT, 'py', 'Scripts', 'python.exe'),
    'Claude Code': path.join(RT, 'claude', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe'),
    'Video mühərriki': path.join(HOME, 'work', 'ys', 'engine', 'node_modules', 'puppeteer-core'),
    'Kartun stili': path.join(HOME, 'work', 'ma', 'node_modules', '@remotion', 'cli', 'remotion-cli.js'),
    '2D/3D stilinin kompilyatoru': path.join(RT, 'llvm', 'bin', 'x86_64-w64-mingw32-clang++.exe'),
    'Siluet stili': path.join(HOME, 'work', 'si', 'engine', 'node_modules', 'puppeteer-core'),
    'Whisper modeli': path.join(HOME, 'data', 'whisper', 'small', 'model.bin'),
  };
  return Object.entries(need).filter(([, f]) => !fs.existsSync(f)).map(([n]) => n);
}

let win = null, server = null, quitting = false, setupProc = null;

function log(line) {
  try { fs.mkdirSync(LOGS, { recursive: true }); fs.appendFileSync(path.join(LOGS, 'desktop.log'), `[${new Date().toISOString()}] ${line}\n`); } catch {}
}

function get(p, ms = 1500) {
  return new Promise(resolve => {
    const req = http.get(URL + p, { timeout: ms }, res => { let b = ''; res.on('data', d => b += d); res.on('end', () => resolve({ status: res.statusCode, body: b })); });
    req.on('error', () => resolve(null)); req.on('timeout', () => { req.destroy(); resolve(null); });
  });
}

// --- the window --------------------------------------------------------------------------------------------------------
function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 900, minWidth: 900, minHeight: 600, show: false, icon: ICON,
    title: 'Video Studio', backgroundColor: '#0f0b1a', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false },
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());
  // links to other sites (elevenlabs.io, sources) open in the user's browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(URL) && !url.startsWith('file:')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });
  // F12 opens the developer tools (for troubleshooting), F5 / Ctrl+R reload
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F12') win.webContents.toggleDevTools();
    if (i.key === 'F5' || (i.control && i.key.toLowerCase() === 'r')) win.webContents.reload();
  });
  win.on('close', async e => {
    if (quitting) return;
    e.preventDefault();
    if (await confirmQuit()) { quitting = true; app.quit(); }
  });
}

async function busyJobs() {
  const r = server ? await get('/api/jobs') : null;
  try { return JSON.parse(r?.body || '[]').filter(j => ['queued', 'working', 'checking', 'reviewing', 'rendering'].includes(j.status)).length; } catch { return 0; }
}

// closing while a video is being made stops it: ask first
async function confirmQuit() {
  if (setupProc) {
    const r = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Bağla', 'Ləğv et'], defaultId: 1, cancelId: 1, title: 'Video Studio',
      message: 'Quraşdırma davam edir.', detail: 'Bağlasanız, növbəti açılışda qaldığı yerdən davam edəcək.' });
    return r.response === 0;
  }
  const busy = await busyJobs();
  if (!busy) return true;
  const r = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Bağla və dayandır', 'Ləğv et'], defaultId: 1, cancelId: 1, title: 'Video Studio',
    message: `${busy} video hazırlanır.`, detail: 'Proqramı bağlasanız iş dayanacaq. Sonra "Davam et" ilə qaldığı yerdən davam etdirə bilərsiniz.' });
  return r.response === 0;
}

// --- setup (first run) -------------------------------------------------------------------------------------------------
function runSetup() {
  win.loadFile(path.join(__dirname, 'setup.html'));
  win.webContents.once('did-finish-load', () => win.webContents.send('setup:info', { home: HOME, missing: missing() }));
}

ipcMain.on('setup:start', () => {
  if (setupProc) return;
  const ps = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const script = path.join(RES, 'setup', 'install.ps1');
  log(`setup start: ${script}`);
  setupProc = spawn(ps, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], {
    env: { ...process.env, VIDEOSTUDIO_HOME: HOME, VIDEOSTUDIO_APP: '1' }, windowsHide: true,
  });
  const out = d => {
    const text = d.toString();
    fs.mkdirSync(LOGS, { recursive: true }); fs.appendFileSync(path.join(LOGS, 'setup.log'), text);
    win?.webContents.send('setup:out', text);
  };
  setupProc.stdout.on('data', out); setupProc.stderr.on('data', out);
  setupProc.on('close', code => {
    setupProc = null; log(`setup exit ${code}`);
    const left = missing();
    if (code === 0 && !left.length) { win?.webContents.send('setup:done'); setTimeout(startServer, 1200); }
    else win?.webContents.send('setup:fail', { code, missing: left, log: path.join(LOGS, 'setup.log') });
  });
});
ipcMain.on('setup:log', () => shell.openPath(path.join(LOGS, 'setup.log')));
ipcMain.on('app:quit', () => { quitting = true; app.quit(); });

// --- the server --------------------------------------------------------------------------------------------------------
function showMessage(title, text, retry) {
  win.loadFile(path.join(__dirname, 'message.html'));
  win.webContents.once('did-finish-load', () => win.webContents.send('msg', { title, text, retry }));
}
ipcMain.on('msg:retry', () => gate());

async function startServer() {
  // another Video Studio (for example the old BASLAT.bat version) already holds the port: both would share the same
  // jobs file, so do not start a second one
  const other = await get('/api/styles');
  if (other) return showMessage('Video Studio artıq açıqdır', 'Başqa bir Video Studio pəncərəsi (məsələn, köhnə BASLAT.bat versiyası) işləyir və eyni məlumatları istifadə edir. Onu bağlayın, sonra "Yenidən yoxla" düyməsini basın.', true);
  const node = path.join(RT, 'node', 'node.exe');
  const extra = ['node', 'py\\Scripts', 'ffmpeg\\bin', 'git\\cmd'].map(p => path.join(RT, p));
  const env = { ...process.env, VIDEOSTUDIO_HOME: HOME, YS_NO_BROWSER: '1', YS_PORT: String(PORT) };
  // pass the signed-in session so the server can re-check the account with the central project
  const c = auth.config(__dirname, HOME), s = auth.session();
  if (c && s) { env.VSPRO_SUPA_URL = c.url; env.VSPRO_SUPA_KEY = c.key; env.VSPRO_EMAIL = s.email; env.VSPRO_TOKEN = s.token; env.VSPRO_DEVICE = auth.deviceId(); }
  const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH') || 'PATH';
  env[key] = [...extra, env[key] || ''].join(';');
  fs.mkdirSync(LOGS, { recursive: true });
  const logFile = fs.createWriteStream(path.join(LOGS, 'server.log'), { flags: 'a' });
  log('server start');
  server = spawn(node, [path.join(RES, 'app', 'server.mjs')], { cwd: RES, env, windowsHide: true });
  server.stdout.pipe(logFile); server.stderr.pipe(logFile);
  server.on('exit', code => {
    log(`server exit ${code}`); server = null;
    if (!quitting && win) showMessage('Server dayandı', `Video Studio serveri gözlənilmədən dayandı (kod ${code}). Təfərrüat: ${path.join(LOGS, 'server.log')}`, true);
  });
  for (let i = 0; i < 60; i++) {
    if (!server) return;
    if (await get('/api/styles')) { await win.webContents.session.clearCache(); win.loadURL(URL); return; }   // pictures are cached for a day: an update must show the new ones
    await new Promise(r => setTimeout(r, 500));
  }
  showMessage('Server açılmadı', `Server 30 saniyədə cavab vermədi. Təfərrüat: ${path.join(LOGS, 'server.log')}`, true);
}

function stopServer() {
  if (!server) return;
  // the server starts Claude, node and ffmpeg children: stop the whole tree
  try { spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { windowsHide: true }); } catch {}
  server = null;
}

function boot() {
  if (missing().length) return runSetup();
  win.loadFile(path.join(__dirname, 'loading.html'));
  startServer();
}

// --- the account gate ------------------------------------------------------------------------------------------------
// The central Supabase project decides who may open the app. Nothing starts until an "allowed"
// account signs in from this computer, and a periodic re-check locks the app the moment you block it.
let heart = null;
function startHeartbeat() {
  clearInterval(heart);
  heart = setInterval(async () => {
    const r = await auth.check();
    if (!r.ok && r.error !== 'net') { clearInterval(heart); stopServer(); lock(r.error); }
  }, 5 * 60 * 1000);
}
function lock(reason) {
  clearInterval(heart);
  win.loadFile(path.join(__dirname, 'locked.html'));
  win.webContents.once('did-finish-load', () => win.webContents.send('locked:info', { reason }));
}
function showLogin() { win.loadFile(path.join(__dirname, 'login.html')); }

async function gate() {
  if (!auth.config(__dirname, HOME)) {
    return showMessage('Lisenziya qurulmayıb', 'license.json faylında Supabase URL və anon açarı yoxdur. Sahibə müraciət edin.', false);
  }
  auth.setSessionFile(path.join(app.getPath('userData'), 'session.json'));
  if (auth.session()) {
    const r = await auth.check();
    if (r.ok) { boot(); startHeartbeat(); return; }
    if (r.error === 'net') return lock('net');   // central control: no internet, no access
  }
  showLogin();
}
ipcMain.handle('auth:login', async (_e, { email, pass }) => {
  const r = await auth.login(email, pass);
  if (r.ok) setTimeout(() => { boot(); startHeartbeat(); }, 400);
  return r;
});
ipcMain.handle('auth:register', async (_e, { email, pass }) => auth.register(email, pass));
ipcMain.on('auth:logout', () => { clearInterval(heart); auth.clear(); stopServer(); showLogin(); });
ipcMain.on('auth:retry', () => gate());

// --- updates -----------------------------------------------------------------------------------------------------------
// New versions come from the release page set in package.json (build.publish). They download in the background and are
// never installed while the first setup, a video or an upload is running. The page shows them under the bell ("Bildirişlər");
// an update the user does not start there installs on the next quit.
let update = { state: 'none' };
function setUpdate(u) { update = u; if (win && !win.isDestroyed()) win.webContents.send('update', u); }
// Checked at start, every 30 minutes and when the bell is opened. It goes on after a download: a version released since
// then replaces the waiting one, so "Yenilə" always gives the newest.
let lastCheck = 0;
function checkUpdates() {
  if (!app.isPackaged || quitting || update.state === 'loading' || Date.now() - lastCheck < 60000) return;
  lastCheck = Date.now();
  autoUpdater.checkForUpdates().catch(() => {});   // no internet: the next check tries again
}
function startUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.logger = null; autoUpdater.autoDownload = false;
  autoUpdater.on('error', e => { log(`update error: ${e.message}`); if (update.state === 'loading') setUpdate({ ...update, state: 'failed' }); });
  autoUpdater.on('update-available', ({ version }) => {
    if (update.state === 'loading' || (update.state === 'ready' && update.version === version)) return;
    setUpdate({ state: 'loading', version }); autoUpdater.downloadUpdate().catch(() => {});   // 'error' reports it
  });
  autoUpdater.on('update-downloaded', ({ version }) => { log(`update ready: ${version}`); setUpdate({ state: 'ready', version }); });
  setInterval(checkUpdates, 30 * 60 * 1000);
  checkUpdates();
}
ipcMain.on('update:check', checkUpdates);
ipcMain.handle('update:get', () => update);
ipcMain.handle('update:install', async () => {
  if (update.state !== 'ready' || quitting) return;
  const posting = async p => { const r = server ? await get(p) : null; try { return JSON.parse(r?.body || '{}').busy; } catch { return false; } };
  if (await posting('/api/instagram') || await posting('/api/tiktok')) return 'Video paylaşılır. Paylaşım bitəndən sonra yenilə.';
  if (!await confirmQuit()) return;
  quitting = true; stopServer(); autoUpdater.quitAndInstall(true, true);
});

// --- app life ----------------------------------------------------------------------------------------------------------
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.setAppUserModelId('az.videostudio.pro');
  app.whenReady().then(() => { createWindow(); gate(); startUpdates(); });
  app.on('before-quit', () => { quitting = true; if (setupProc) { try { spawnSync('taskkill', ['/pid', String(setupProc.pid), '/T', '/F'], { windowsHide: true }); } catch {} } stopServer(); });
  app.on('window-all-closed', () => app.quit());
}
