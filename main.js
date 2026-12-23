// My Hero Ultra Rumble Tracker: desktop app (Electron main process).
// Local career data and portraits are JSON files in the
// app's data folder, and screenshots are read with on-device OCR.
const { app, BrowserWindow, ipcMain: rawIPC, Notification, dialog, shell, clipboard, ClipboardItem, Menu, desktopCapturer, session, net } = require('electron');
const os = require('os');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const { execFile, spawn } = require('child_process');
const ocr = require('./ocr');
const { createUpdater } = require('./updater');
const policy=require('./desktop-policy.cjs');
const versions=require('./versions.cjs');
const ipcMain=policy.guard(rawIPC,()=>win);

const MHUR_STEAM_APPID = '1607250';
const ICON = path.join(__dirname, 'build', 'icon.ico');

// More than one copy on this PC: the newest one is the one that starts with Windows.
const me = { path: process.execPath, version: app.getVersion(), installed: installed() };
const newest = app.isPackaged && process.platform === 'win32'
  ? versions.newest(path.join(app.getPath('userData'), 'newest-version.json'), me, app.getPath('temp')) : { ...me, mine: true };
function openCopy(file, args) {
  const p = spawn(file, args, { detached: true, stdio: 'ignore', cwd: path.dirname(file) });
  p.on('error', e => console.warn('[start]', e.message)); p.unref();
}
if (process.argv.includes('--tray') && !newest.mine && !newest.temporary && versions.compare(newest.version, me.version) > 0) {
  openCopy(newest.path, ['--tray']); app.quit(); return;
}
if (!app.requestSingleInstanceLock(me)) { app.quit(); return }
if (app.isPackaged) app.setAppUserModelId('com.mhurtracker.app');

let win = null, tray = null, switchTo = null;
const userDir = () => app.getPath('userData');
const dataDir = () => path.join(userDir(), 'data');

/* ---------------- window ---------------- */
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 900, minWidth: 420, minHeight: 520,
    backgroundColor: '#101218', title: 'My Hero Ultra Rumble Tracker', icon: ICON,
    autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, devTools: false, spellcheck: false, backgroundThrottling: false }
  });
  policy.protect(win,shell);
  if(app.isPackaged)policy.taskbar(win,ICON);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  tray=require('./tray.cjs').install(require('electron'),win,ICON,focusWin,ipcMain,updatedInTray(),newest);
  win.on('focus', () => win.flashFrame(false));
  win.on('closed', () => { win = null });
}
function focusWin() { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus() }

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [
      { label: 'Open data folder', click: () => shell.openPath(dataDir()) },
      { type: 'separator' },
      { label: 'Check for updates', click: manualCheck },
      { label: 'Update automatically', type: 'checkbox', checked: updPrefs.auto, click: m => setAutoUpdate(m.checked) },
      { type: 'separator' }, { role: 'quit' }] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] }
  ]));
}

/* ---------------- saved data ---------------- */
const KEYS = ['matches', 'state', 'portraits', 'builds'];   // builds: since 1.5.0
const fileOf = k => path.join(dataDir(), k + '.json');
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { return undefined } }
const chains = {};
let share=null;
function save(k, v) {
  const body = JSON.stringify(v);
  chains[k] = (chains[k] || Promise.resolve()).catch(()=>{}).then(async () => {
    const f = fileOf(k), tmp = f + '.tmp';
    await fsp.mkdir(dataDir(), { recursive: true });
    await fsp.writeFile(tmp, body);
    try { await fsp.copyFile(f, f + '.bak') } catch (e) { }
    await fsp.rename(tmp, f);
  });
  return chains[k];
}
function dailyBackup() {
  try {
    const src = fileOf('matches'); if (!fs.existsSync(src)) return;
    const dir = path.join(userDir(), 'backups'); fs.mkdirSync(dir, { recursive: true });
    const day = new Date().toISOString().slice(0, 10), dst = path.join(dir, `matches-${day}.json`);
    if (!fs.existsSync(dst)) fs.copyFileSync(src, dst);
    const old = fs.readdirSync(dir).filter(n => /^matches-\d{4}-\d\d-\d\d\.json$/.test(n)).sort().reverse().slice(14);
    for (const n of old) fs.unlinkSync(path.join(dir, n));
  } catch (e) { console.error('[backup]', e) }
}
ipcMain.handle('store:load', () => {
  const out = {};
  for (const k of KEYS) { const v = readJson(fileOf(k)); out[k] = v !== undefined ? v : (readJson(fileOf(k) + '.bak') ?? null) }
  return out;
});
ipcMain.handle('store:save', async (e,k,v,proof)=>{
    if(!KEYS.includes(k))throw new Error('bad key');
    await save(k,v);
    if(k==='matches'&&share)try{return share(v,proof)}catch(err){console.warn('[community]',err.message)}
  });

/* ---------------- notifications ---------------- */
ipcMain.handle('notify', (e, body) => {
  if (!Notification.isSupported()) return false;
  const n = new Notification({ title: 'MHUR Tracker', body: String(body || '').slice(0, 300), icon: ICON });
  n.on('click', focusWin); n.show(); return true;
});
ipcMain.handle('app:focus', () => focusWin());

/* ---------------- screenshots folder ---------------- */
const IMG = /\.(png|jpe?g|webp)$/i;
let watch = null;            // { dir, known:Set, timer, busy, missing }
const allowed = new Set();   // screenshot paths the window may read

async function listImages(dir) {
  let ents; try { ents = await fsp.readdir(dir, { withFileTypes: true }) } catch (e) { return null }
  const out = [];
  for (const e of ents) {
    if (e.isFile() && IMG.test(e.name)) out.push(path.join(dir, e.name));
    else if (e.isDirectory() && !/^thumbnails$/i.test(e.name)) {
      try { for (const f of await fsp.readdir(path.join(dir, e.name), { withFileTypes: true })) if (f.isFile() && IMG.test(f.name)) out.push(path.join(dir, e.name, f.name)) } catch (_) { }
    }
  }
  return out;
}
async function settled(f) {
  let size = -1;
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 350));
    let st; try { st = await fsp.stat(f) } catch (e) { return false }
    if (st.size > 0 && st.size === size) return true;
    size = st.size;
  }
  return size > 0;
}
function sendState() { win && win.webContents.send('shots:state', watch ? { dir: watch.dir, missing: watch.missing } : null) }
async function poll() {
  if (!watch || watch.busy) return; watch.busy = true; const w = watch;
  try {
    const list = await listImages(w.dir);
    const missing = list === null;
    if (missing !== w.missing) { w.missing = missing; sendState() }
    for (const f of list || []) {
      if (w.known.has(f)) continue;
      w.known.add(f);
      if (!(await settled(f)) || watch !== w) continue;
      allowed.add(f);
      win && win.webContents.send('shots:new', { path: f, name: path.basename(f) });
    }
  } finally { w.busy = false }
}
ipcMain.handle('shots:watch', async (e, dir) => {
  if (watch) { clearInterval(watch.timer); watch = null }
  if (!dir) { sendState(); return null }
  if(typeof dir!=='string'||!(/^[A-Za-z]:[\\/]/.test(dir)))throw Error('Choose a local folder');
  dir = path.resolve(dir);
  const list = await listImages(dir);
  watch = { dir, known: new Set(list || []), busy: false, missing: list === null };
  watch.timer = setInterval(poll, 2000);
  sendState();
  return { dir, missing: watch.missing };
});
ipcMain.handle('shots:read', async (e, f) => {
  if (!allowed.has(f)) throw new Error('not a watched screenshot');
  return new Uint8Array(await fsp.readFile(f));
});
ipcMain.handle('shots:pick', async (e, start) => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose your screenshots folder', defaultPath: start || app.getPath('pictures'), properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0] || null;
});
ipcMain.handle('shots:windows', () => {
  const pics = app.getPath('pictures');
  for (const d of [path.join(pics, 'Screenshots'), path.join(app.getPath('home'), 'OneDrive', 'Pictures', 'Screenshots')]) if (fs.existsSync(d)) return d;
  return path.join(pics, 'Screenshots');
});
// Steam keeps F12 screenshots in <Steam>\userdata\<account>\760\remote\<game id>\screenshots
function regSteamPath() {
  return new Promise(ok => {
    if (process.platform !== 'win32') return ok(null);
    execFile(path.join(process.env.SystemRoot,'System32','reg.exe'), ['query', 'HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'], { windowsHide: true }, (err, out) => {
      const m = !err && String(out).match(/SteamPath\s+REG_SZ\s+(.+)/); ok(m ? path.normalize(m[1].trim()) : null);
    });
  });
}
ipcMain.handle('shots:steam', async () => {
  const roots = [...new Set([await regSteamPath(), 'C:\\Program Files (x86)\\Steam', 'C:\\Program Files\\Steam'].filter(Boolean))];
  const found = [];
  for (const r of roots) {
    const ud = path.join(r, 'userdata');
    let users = []; try { users = fs.readdirSync(ud, { withFileTypes: true }).filter(d => d.isDirectory() && /^\d+$/.test(d.name)) } catch (e) { continue }
    for (const u of users) {
      const dir = path.join(ud, u.name, '760', 'remote', MHUR_STEAM_APPID, 'screenshots');
      let rank = 0, exists = false;
      try { rank = fs.statSync(dir).mtimeMs; exists = true } catch (e) { try { rank = fs.statSync(path.join(ud, u.name)).mtimeMs / 1e3 } catch (_) { } }
      found.push({ dir, exists, rank });
    }
  }
  found.sort((a, b) => (b.exists - a.exists) || (b.rank - a.rank));
  return found.length ? { dir: found[0].dir, exists: found[0].exists } : null;
});

/* ---------------- auto-detect (beta): watch the game window ---------------- */
// The app window asks for a capture with getDisplayMedia(); this hands it the
// game window the user picked, with no system picker. Frames stay in memory in
// the app window and are never saved.
let capId = null;
// The game's own window is called "MHUR" (with trailing spaces). Match the whole name only, so a
// browser tab or chat about the game never counts as the game.
const GAME = /^\s*(mhur|my hero ultra rumble)\s*$/i;
async function sources() {
  const list = await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 0, height: 0 }, fetchWindowIcons: false });
  return list.filter(s => s.name && !/my hero ultra rumble tracker/i.test(s.name) && (!win || s.id !== win.getMediaSourceId()));
}
ipcMain.handle('cap:list', async () => (await sources()).map(s => ({ id: s.id, name: s.name, screen: s.id.startsWith('screen:') })));
ipcMain.handle('cap:find', async (e, want) => {
  const list = await sources();
  const w = list.filter(s => !s.id.startsWith('screen:'));
  const hit = (want && (w.find(s => s.name === want) || list.find(s => s.name === want))) || w.find(s => GAME.test(s.name));
  // (If the picked window isn't open, only the game itself can stand in for it.)
  return hit ? { id: hit.id, name: hit.name, screen: hit.id.startsWith('screen:') } : null;
});
ipcMain.handle('cap:use', (e, id) => { capId = typeof id === 'string' ? id : null; return true });
// Flash the taskbar icon when a match needs checking; it stops when the tracker is opened.
ipcMain.handle('app:attention', (e, on) => { if (win && !win.isDestroyed()) win.flashFrame(!!on && !win.isFocused()); return true });
ipcMain.handle('app:cpu', () => {
  // Same idea as Task Manager: share of the whole CPU used by all of the tracker's processes.
  const cores = os.cpus().length || 1;
  const sum = app.getAppMetrics().reduce((a, m) => a + (m.cpu && m.cpu.percentCPUUsage || 0), 0);
  return { pct: sum / cores, cores };
});

/* ---------------- reading screenshots ---------------- */
ipcMain.handle('ocr:read', (e, imgs) => ocr.read(path.join(userDir(), 'ocr'), Array.isArray(imgs) ? imgs.slice(0, 12) : []));

const savedFiles=new Set();
ipcMain.handle('file:save', async (e, o) => {
  const name = String(o && o.name || 'file').replace(/[\\/:*?"<>|]+/g, '-');
  const where = /\.(png|jpe?g)$/i.test(name) ? 'pictures' : 'documents';
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath(where), name), filters: o.filters || [] });
  if (r.canceled || !r.filePath) return null;
  await fsp.writeFile(r.filePath, typeof o.data === 'string' ? o.data : Buffer.from(o.data));
  savedFiles.add(r.filePath);return r.filePath;
});
ipcMain.handle('file:open', async (e, o) => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: (o && o.filters) || [] });
  if (r.canceled || !r.filePaths[0]) return null;
  const f = r.filePaths[0], st = await fsp.stat(f);
  if (st.size > 300 * 1024 * 1024) throw new Error('too big');
  return { name: path.basename(f), text: await fsp.readFile(f, 'utf8') };
});
ipcMain.handle('file:show', (e, f) => { if (savedFiles.has(f)) shell.showItemInFolder(f) });
ipcMain.handle('clip:image', (e, png) => { return clipboard.write([new ClipboardItem({ 'image/png': new Blob([new Uint8Array(png)], {type:'image/png'}) })]).then(()=>true) });
ipcMain.handle('clip:text', (e, t) => { clipboard.writeText(String(t)); return true });
ipcMain.handle('app:info', () => ({ version: app.getVersion(), dataDir: dataDir() }));
ipcMain.handle('app:openData', () => shell.openPath(dataDir()));

/* ---------------- updates ---------------- */
// Checks GitHub for a newer release a few seconds after start and every 6 hours,
// downloads the installer in the background, then installs it when you click
// "Restart to update", quit the tracker, or leave it in the tray with the game closed.
// Turn it off in File > Update automatically.
const updFile = () => path.join(userDir(), 'updates.json');
const updPrefs = { auto: true };
let updater = null, updTimer = null, updRetry = null, updRestart = false;
// Set right before an update that runs from the tray, so the new version starts there too.
const trayMark = () => path.join(userDir(), 'updated-in-tray');
function updatedInTray() {
  try { const at = fs.statSync(trayMark()).mtimeMs; fs.unlinkSync(trayMark()); return process.argv.includes('--updated') && Date.now() - at < 15 * 60000 } catch (e) { return false }
}
// The installer leaves its uninstaller next to the app. An unzipped copy has none and can't replace itself.
function installed() {
  try { return app.isPackaged && fs.readdirSync(path.dirname(process.execPath)).some(n => /^uninstall .*\.exe$/i.test(n)) } catch (e) { return false }
}
function sendUpd(s) { win && !win.isDestroyed() && win.webContents.send('update:state', s) }
function loadUpdPrefs() { const v = readJson(updFile()); if (v && typeof v.auto === 'boolean') updPrefs.auto = v.auto }
function startUpdates() {
  updater = createUpdater({
    version: app.getVersion(),
    fetch: (u, o) => net.fetch(u, o),
    dir: path.join(app.getPath('temp'), 'mhur-tracker-update'),
    packaged: installed(),
    launch: (f, args) => { const p = spawn(f, args, { detached: true, stdio: 'ignore' }); p.on('error', e => console.warn('[update]', e.message)); p.unref() },
    onState: updChanged,
    log: (...a) => console.log(...a)
  });
  if (updPrefs.auto) autoChecks(true);
  setInterval(() => {
    if (!updPrefs.auto || updRestart || updater.state().status !== 'ready' || !tray?.idle()) return;
    try { fs.writeFileSync(trayMark(), '') } catch (e) { return }
    updRestart = true; app.quit();
  }, 60000);
}
function updChanged(s) {
  sendUpd(s);
  // No internet right after Windows starts is common. Try again soon, not in 6 hours.
  if (s.status === 'error' && updPrefs.auto) { clearTimeout(updRetry); updRetry = setTimeout(() => updPrefs.auto && updater.check(), 10 * 60000) }
}
function autoChecks(on) {
  clearTimeout(updTimer); clearInterval(updTimer); updTimer = null;
  if (!on) return;
  updTimer = setTimeout(() => { updater.check(); updTimer = setInterval(() => updater.check(), 6 * 3600 * 1000) }, 8000);
}
function setAutoUpdate(on) {
  updPrefs.auto = !!on;
  fsp.writeFile(updFile(), JSON.stringify(updPrefs)).catch(() => {});
  autoChecks(updPrefs.auto);
}
async function manualCheck() {
  if (!updater) return;
  const started = updater.check();
  // Don't wait for a whole download before saying anything.
  while (updater.state().status === 'checking') await new Promise(r => setTimeout(r, 150));
  let s = updater.state();
  if (!['downloading', 'ready'].includes(s.status)) s = await started;
  if (!win) return;
  if (s.status === 'latest') dialog.showMessageBox(win, { type: 'info', message: "You're up to date", detail: `Version ${app.getVersion()} is the newest version.` });
  else if (s.status === 'available') {
    const r = await dialog.showMessageBox(win, { type: 'info', message: `Version ${s.version} is out`, detail: 'Download it from the release page.', buttons: ['Open download page', 'Later'], defaultId: 0, cancelId: 1 });
    if (r.response === 0) shell.openExternal(s.page);
  } else if (s.status === 'error') dialog.showMessageBox(win, { type: 'warning', message: "Couldn't check for updates", detail: `${s.error}. Check your internet connection, or download the newest version from the GitHub page.` });
  else {
    sendUpd({ ...s, show: true });
    if (s.status === 'ready') {
      const r = await dialog.showMessageBox(win, { type: 'info', message: `Version ${s.version} is ready`, detail: 'The tracker closes for a moment while it installs.', buttons: ['Restart to update', 'Later'], defaultId: 0, cancelId: 1 });
      if (r.response === 0) { updRestart = true; app.quit() }
    } else dialog.showMessageBox(win, { type: 'info', message: `Version ${s.version} is downloading`, detail: "You'll see a bar at the top of the tracker when it's ready." });
  }
}
ipcMain.handle('update:state', () => updater && updater.state());
ipcMain.handle('update:check', () => updater ? updater.check() : null);
ipcMain.handle('update:page', () => shell.openExternal(updater ? updater.state().page : 'https://github.com/NikNak2003/mhur-tracker/releases/latest'));
ipcMain.handle('update:install', () => {
  if (!updater || updater.state().status !== 'ready') return false;
  updRestart = true; setTimeout(() => app.quit(), 150); return true;
});

/* ---------------- lifecycle ---------------- */
app.on('second-instance', (_, argv, cwd, other) => {
  // Opening a newer copy while this one sits in the tray switches over to it, unless a game is on.
  if (app.isPackaged && other && typeof other.path === 'string' && /\.exe$/i.test(other.path) && !versions.samePath(other.path, me.path) &&
      versions.compare(other.version, me.version) > 0 && fs.existsSync(other.path) && tray && !tray.busy()) {
    switchTo = { path: other.path, args: argv.includes('--tray') ? ['--tray'] : [] };
    app.quit(); return;
  }
  if (!argv.includes('--tray')) focusWin();
});
app.whenReady().then(() => {
  fs.mkdirSync(dataDir(), { recursive: true });
  dailyBackup();
  const diagnostics=require('./diagnostics.cjs').install(userDir(),ipcMain,shell,app.getVersion());
  try{
    share=require('./community.cjs').install(userDir(),ipcMain,require('electron').safeStorage,()=>readJson(fileOf('matches')),diagnostics);
  }catch(e){console.warn('[community]',e.message)}
  const seasons=require('./seasons.cjs').reader(userDir(),(u,o)=>net.fetch(u,o));
  ipcMain.handle('app:seasons',(_,online)=>seasons(online===true));
  loadUpdPrefs();
  buildMenu();
  session.defaultSession.setDisplayMediaRequestHandler(async (req, cb) => {
    try {
      if(!policy.trusted(win,req.frame)||req.audioRequested)return cb({});
      const s = capId && (await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 0, height: 0 } })).find(x => x.id === capId);
      if (s) cb({ video: s }); else cb({});
    } catch (e) { cb({}) }
  });
  createWindow();
  setTimeout(() => ocr.warm(path.join(userDir(), 'ocr')), 4000); // load the reader early so the first read is quick
  startUpdates();
});
app.on('will-quit', () => {
  ocr.stop();
  if (switchTo) { app.releaseSingleInstanceLock(); openCopy(switchTo.path, switchTo.args); return }
  // A downloaded update installs on the way out: right away after "Restart to update",
  // or quietly when you close the tracker (if updating automatically is on).
  if (updater && (updRestart || updPrefs.auto)) updater.install(updRestart);
});
app.on('window-all-closed', () => app.quit());
