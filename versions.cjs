// Which copy of the tracker is the newest on this PC. Installed and unzipped copies share one
// data folder, so each one writes down its version and where it is, and only the newest one
// starts with Windows.
const fs=require('node:fs'),path=require('node:path');

// 1.7.1 > 1.7.1-test.2 > 1.7.1-test.1 > 1.7.0
function compare(a,b){
  const parse=v=>{
    const [main,extra='']=String(v||'').trim().replace(/^v/i,'').split('+')[0].split(/-(.*)/);
    return {n:main.split('.').slice(0,3).map(x=>parseInt(x,10)||0),extra:extra?extra.split('.'):[]};
  };
  const x=parse(a),y=parse(b);
  for(let i=0;i<3;i++)if((x.n[i]||0)!==(y.n[i]||0))return (x.n[i]||0)-(y.n[i]||0);
  if(!x.extra.length||!y.extra.length)return y.extra.length-x.extra.length;
  for(let i=0;i<Math.max(x.extra.length,y.extra.length);i++){
    const p=x.extra[i],q=y.extra[i];
    if(p===q)continue;
    if(p===undefined||q===undefined)return p===undefined?-1:1;
    const both=/^\d+$/.test(p)&&/^\d+$/.test(q);
    return both?p-q:p<q?-1:1;
  }
  return 0;
}
const samePath=(a,b)=>path.normalize(String(a||'')).toLowerCase()===path.normalize(String(b||'')).toLowerCase();

// Returns the newest copy that still exists, and whether that's this one.
function newest(file,me,temp){
  let known=null;
  try{
    const v=JSON.parse(fs.readFileSync(file,'utf8'));
    if(typeof v.path==='string'&&typeof v.version==='string'&&/\.exe$/i.test(v.path)&&fs.existsSync(v.path))known=v;
  }catch{}
  // Opened from inside the ZIP, it runs from a temporary folder that Windows clears later.
  if(temp&&path.normalize(me.path).toLowerCase().startsWith(path.normalize(temp+path.sep).toLowerCase()))
    return {...(known||me),mine:false,temporary:true};
  const order=known&&!samePath(known.path,me.path)?compare(me.version,known.version):1;
  if(order>0||order===0&&me.installed&&!known.installed){
    try{
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file+'.tmp',JSON.stringify(me));fs.renameSync(file+'.tmp',file);
    }catch{}
    return {...me,mine:true};
  }
  return {...known,mine:false};
}
module.exports={compare,newest,samePath};
