// Updates: asks GitHub whether a newer version of the tracker is out, downloads
// its installer in the background, and runs it when you restart (or close) the app.
// It only downloads. Nothing about you or your matches is sent anywhere.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { Readable, Transform } = require('stream');
const { pipeline } = require('stream/promises');
const { compare } = require('./versions.cjs');

const REPO = 'NikNak2003/mhur-tracker';
const LATEST = `https://api.github.com/repos/${REPO}/releases/latest`;
const PAGE = `https://github.com/${REPO}/releases/latest`;

// "1.3.10" > "1.3.9", "v1.4.0" > "1.3.1", and a release is newer than its own test builds
const newer = (a, b) => compare(a, b) > 0;

// The Windows installer attached to the release, e.g. MHUR-Tracker-Setup-1.3.1.exe
function pickAsset(assets) {
  const exe = (assets || []).filter(a => a && /\.exe$/i.test(a.name) && a.browser_download_url);
  return exe.find(a => /setup/i.test(a.name)) || exe[0] || null;
}

/*
  opts: {
    version      this app's version
    fetch        fetch() to use (Electron's net.fetch in the app)
    dir          folder to keep the downloaded installer in
    packaged     true in the installed app; a dev or unzipped copy can't install itself
    launch(file, args)  starts the installer and lets go of it
    onState(state)      called whenever the state changes
    log
  }
  state: { status: 'idle'|'checking'|'latest'|'downloading'|'ready'|'available'|'error',
           version, page, progress (0..1), error }
*/
function createUpdater(o) {
  const log = o.log || (() => {});
  let st = { status: 'idle', version: null, page: PAGE, progress: 0, error: null };
  let file = null, busy = null, installing = false;
  const set = patch => { st = { ...st, ...patch }; try { o.onState && o.onState(st) } catch (e) { } };
  const headers = { 'User-Agent': `mhur-tracker/${o.version}`, Accept: 'application/vnd.github+json' };

  async function sha256(f) {
    const h = crypto.createHash('sha256');
    await pipeline(fs.createReadStream(f), h);
    return h.digest('hex');
  }
  async function okFile(f, asset) {
    let s; try { s = await fsp.stat(f) } catch (e) { return false }
    if (s.size !== asset.size) return false;
    const want = /^sha256:([0-9a-f]{64})$/i.exec(asset.digest || '');
    return !want || (await sha256(f)) === want[1].toLowerCase();
  }

  // A connection that goes quiet would otherwise leave the check hanging until the next start.
  function quiet(ms) {
    const c = new AbortController(); let t;
    const poke = () => { clearTimeout(t); t = setTimeout(() => c.abort(new Error('the connection timed out')), ms) };
    poke();
    return { signal: c.signal, poke, done: () => clearTimeout(t) };
  }

  async function download(asset, v) {
    await fsp.mkdir(o.dir, { recursive: true });
    // Old installers from earlier updates aren't needed anymore.
    for (const n of await fsp.readdir(o.dir)) if (n !== asset.name) await fsp.rm(path.join(o.dir, n), { force: true }).catch(() => {});
    const f = path.join(o.dir, asset.name);
    if (await okFile(f, asset)) return f;
    set({ status: 'downloading', version: v, progress: 0 });
    const part = f + '.part', line = quiet(o.timeout || 45000);
    let got = 0, last = 0;
    const count = new Transform({
      transform(c, _e, cb) {
        got += c.length; line.poke();
        if (asset.size && got - last > asset.size / 50) { last = got; set({ progress: Math.min(1, got / asset.size) }) }
        cb(null, c);
      }
    });
    try {
      const r = await o.fetch(asset.browser_download_url, { signal: line.signal, headers: { 'User-Agent': headers['User-Agent'], Accept: 'application/octet-stream' } });
      if (!r.ok || !r.body) throw new Error(`download failed (${r.status})`);
      await pipeline(Readable.fromWeb(r.body), count, fs.createWriteStream(part), { signal: line.signal });
    } finally { line.done() }
    if (!(await okFile(part, asset))) { await fsp.rm(part, { force: true }); throw new Error("the download didn't match the release") }
    await fsp.rename(part, f);
    return f;
  }

  async function run() {
    set({ status: 'checking', error: null });
    const line = quiet(o.timeout || 45000); let rel;
    try {
      const r = await o.fetch(LATEST, { headers, signal: line.signal });
      if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
      rel = await r.json();
    } finally { line.done() }
    const v = String(rel.tag_name || rel.name || '').replace(/^v/i, '');
    const page = rel.html_url || PAGE;
    if (rel.draft || rel.prerelease || !v || !newer(v, o.version)) {
      await fsp.rm(o.dir, { recursive: true, force: true }).catch(() => {});   // the installer that got us here
      set({ status: 'latest', version: v || null, page }); return st;
    }
    const asset = pickAsset(rel.assets);
    // A copy run from the source folder, or a release with no installer: just point to the page.
    if (!asset || !o.packaged) { set({ status: 'available', version: v, page }); return st }
    file = await download(asset, v);
    set({ status: 'ready', version: v, page, progress: 1 });
    return st;
  }

  function check() {
    if (st.status === 'ready' || installing) return Promise.resolve(st);
    if (!busy) busy = run().catch(e => { log('[update]', e && e.message); set({ status: 'error', error: (e && e.message) || 'unknown error' }); return st }).finally(() => { busy = null });
    return busy;
  }

  // Runs the installer quietly. It puts the new version where the old one is,
  // keeps your data (that lives in AppData, not the install folder) and, when
  // restart is true, opens the tracker again when it's done.
  function install(restart) {
    if (st.status !== 'ready' || !file || installing || !o.packaged) return false;
    installing = true;
    try { o.launch(file, ['--updated', '/S', ...(restart ? ['--force-run'] : [])]); return true }
    catch (e) { installing = false; log('[update] launch', e && e.message); set({ status: 'error', error: 'could not start the installer' }); return false }
  }

  return { check, install, state: () => st, installing: () => installing };
}

module.exports = { createUpdater, newer, pickAsset, LATEST, PAGE };
