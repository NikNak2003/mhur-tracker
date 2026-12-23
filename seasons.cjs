// Seasons and balance patches. app/seasons.json ships with the app, and the same file on GitHub is
// checked once a day, so a new season only needs one new line there, not a new version.
const fs=require('node:fs/promises'),path=require('node:path');
const LIST='https://raw.githubusercontent.com/NikNak2003/mhur-tracker/main/app/seasons.json';
const day=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'T04:00Z'));
const text=v=>typeof v==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} .:!,'()+&/-]{0,39}$/u.test(v);
function validate(list){
  if(!Array.isArray(list)||!list.length||list.length>200)throw Error('Bad season list');
  const ids=new Set();let last='';
  for(const s of list){
    if(!/^[a-z0-9-]{1,20}$/.test(s?.id)||ids.has(s.id)||!text(s.name)||!day(s.from)||s.from<=last||!Array.isArray(s.patches)||s.patches.length>40)throw Error('Bad season');
    let before='';
    for(const p of s.patches){
      if(!Array.isArray(p)||!day(p[0])||!text(p[1])||p[0]<s.from||p[0]<=before)throw Error('Bad patch');
      before=p[0];
    }
    if(ids.size&&list[ids.size-1].patches.some(p=>p[0]>=s.from))throw Error('Patch after its season');
    ids.add(s.id);last=s.from;
  }
  return list.map(({id,name,from,patches})=>({id,name,from,patches:patches.map(p=>[p[0],p[1]])}));
}
const size=l=>l.reduce((n,s)=>n+1+s.patches.length,0);
function reader(dir,request=fetch){
  const cache=path.join(dir,'seasons.json');
  const read=async f=>{try{return validate(JSON.parse(await fs.readFile(f,'utf8')))}catch{return null}};
  return async online=>{
    const own=await read(path.join(__dirname,'app','seasons.json'))||[];
    // A list that lost a season we already know is a mistake, not an update.
    const good=l=>l&&own.every(s=>l.some(t=>t.id===s.id));
    let best=own,saved=await read(cache);
    if(good(saved)&&size(saved)>=size(own))best=saved;
    if(online)try{
      const r=await request(LIST,{redirect:'error',signal:AbortSignal.timeout(9000)});
      const body=r.ok?await r.text():'';
      const next=body&&body.length<60000?validate(JSON.parse(body)):null;
      if(good(next)&&size(next)>=size(own)){
        await fs.writeFile(cache+'.part',JSON.stringify(next));await fs.rename(cache+'.part',cache);
        best=next;
      }
    }catch{}
    return best;
  };
}
module.exports={reader,validate};
