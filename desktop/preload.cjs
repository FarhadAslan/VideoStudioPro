// the setup, message, login and locked pages talk to the desktop shell only through this small bridge
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vs', {
  on: (ch, fn) => { if (['setup:info', 'setup:out', 'setup:done', 'setup:fail', 'msg', 'locked:info'].includes(ch)) ipcRenderer.on(ch, (_e, d) => fn(d)); },
  startSetup: () => ipcRenderer.send('setup:start'),
  openLog: () => ipcRenderer.send('setup:log'),
  retry: () => ipcRenderer.send('msg:retry'),
  quit: () => ipcRenderer.send('app:quit'),
  // updates, shown under the bell
  onUpdate: fn => { ipcRenderer.on('update', (_e, u) => fn(u)); ipcRenderer.invoke('update:get').then(fn); },
  checkUpdate: () => ipcRenderer.send('update:check'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  // account gate
  login: (email, pass) => ipcRenderer.invoke('auth:login', { email, pass }),
  register: (email, pass) => ipcRenderer.invoke('auth:register', { email, pass }),
  logout: () => ipcRenderer.send('auth:logout'),
  recheck: () => ipcRenderer.send('auth:retry'),
});
