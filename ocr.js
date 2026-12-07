// Reads text from the cleaned-up screenshot strips the app window sends over.
// Runs Tesseract (the open-source OCR engine) on this PC: nothing is uploaded.
const path = require('path');
const fs = require('fs');

let workerP = null;

function bundledLang() {
  try {
    const dir = path.join(path.dirname(require.resolve('@tesseract.js-data/eng/package.json')), '4.0.0_best_int');
    if (fs.existsSync(path.join(dir, 'eng.traineddata.gz'))) return dir;
  } catch (e) { /* not installed: tesseract.js downloads it once instead */ }
  return null;
}

async function make(cachePath) {
  const { createWorker, PSM } = require('tesseract.js');
  fs.mkdirSync(cachePath, { recursive: true });
  const base = { cachePath, errorHandler: e => console.error('[ocr]', e) };
  const local = bundledLang();
  let w;
  try { w = await createWorker('eng', 1, local ? { ...base, langPath: local } : base) }
  catch (e) {
    if (!local) throw e;
    console.warn('[ocr] bundled language data failed, downloading instead:', e && e.message);
    w = await createWorker('eng', 1, base);
  }
  await w.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
  return w;
}

function worker(cachePath) {
  if (!workerP) workerP = make(cachePath).catch(e => { workerP = null; throw e });
  return workerP;
}

// images: array of PNG bytes (or null). Returns one string per image.
async function read(cachePath, images) {
  const w = await worker(cachePath);
  const out = [];
  for (const img of images) {
    if (!img || !img.length) { out.push(''); continue }
    const { data } = await w.recognize(Buffer.from(img));
    out.push((data && data.text) || '');
  }
  return out;
}

async function stop() {
  if (!workerP) return;
  try { (await workerP).terminate() } catch (e) { }
  workerP = null;
}

module.exports = { read, warm: c => worker(c).then(() => true, () => false), stop };
