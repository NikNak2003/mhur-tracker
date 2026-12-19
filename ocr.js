// Reads text from the cleaned-up screenshot strips the app window sends over.
// Runs Tesseract (the open-source OCR engine) on this PC: nothing is uploaded.
const path = require('path');
const fs = require('fs');



function bundledLang() {
  try {
    const dir = path.join(path.dirname(require.resolve('@tesseract.js-data/eng/package.json')), '4.0.0_best_int');
    if (fs.existsSync(path.join(dir, 'eng.traineddata.gz'))) return dir;
  } catch (e) { }
  return null;
}

async function make(cachePath) {
  const { createWorker, PSM } = require('tesseract.js');
  fs.mkdirSync(cachePath, { recursive: true });
  const base = { cachePath, errorHandler: e => console.error('[ocr]', e) };
  const local = bundledLang();
  if(!local)throw Error('Missing OCR language pack. Extract the full tracker archive.');
  const w=await createWorker('eng',1,{...base,langPath:local,cacheMethod:'none'});
  await w.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
  return w;
}

// Preserve input order even if Support finishes before Battle. Only start a
// second engine for multi-strip reads on PCs with CPU and memory to spare.
const os=require('node:os');
const parallel=os.availableParallelism()>=6&&os.totalmem()>=7.75*1024**3;
const workers=[];
let queue=Promise.resolve(),retryAfter=0;

function worker(cachePath,slot){
  return workers[slot]??=make(cachePath).catch(err=>{
    workers[slot]=null;
    throw err;
  });
}
async function warm(cachePath){
  try{await worker(cachePath,0);return true}catch{return false}
}
async function batch(cachePath,images){
  const result=images.map(()=>'');
  const jobs=images.flatMap((img,i)=>img?.length?[i]:[]);
  if(!jobs.length)return result;
  const primary=await worker(cachePath,0);
  async function consume(engine){
    while(jobs.length){
      const i=jobs.shift();
      try{
        const {data}=await engine.recognize(Buffer.from(images[i]));
        result[i]=data?.text||'';
      }catch(err){
        if(engine===primary)throw err;
        jobs.unshift(i);
        throw err;
      }
    }
  }
  const useSecond=parallel&&jobs.length>1&&Date.now()>=retryAfter&&os.freemem()>768*1024**2;
  const first=consume(primary);
  if(!useSecond){await first;return result}
  const second=worker(cachePath,1).then(consume);
  const [a,b]=await Promise.allSettled([first,second]);
  if(b.status==='rejected'){
    retryAfter=Date.now()+60000;
    const failed=workers[1];workers[1]=null;
    try{await (await failed)?.terminate()}catch{}
  }
  if(a.status==='rejected')throw a.reason;
  if(jobs.length)await consume(primary);
  return result;
}
function read(cachePath,images){
  const work=queue.then(()=>batch(cachePath,images));
  queue=work.catch(()=>{});
  return work;
}
async function stop(){
  await queue;
  await Promise.allSettled(workers.splice(0).map(async w=>(await w)?.terminate()));
}
module.exports = { read, warm, stop };
