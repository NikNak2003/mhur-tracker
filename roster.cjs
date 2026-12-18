const fs=require('node:fs/promises'),path=require('node:path');
const labels=/^[\p{L}\p{N}][\p{L}\p{N} .:!,'()+&/-]{0,69}$/u;
function validate(m){
  if(m?.schema!==1||!Array.isArray(m.entries)||m.entries.length>300||!Number.isSafeInteger(m.checked))throw Error('Invalid roster');
  const seen=new Set();
  for(const r of m.entries){
    const id=r.id;
    if(typeof id!=='string'||seen.has(id)||!Number.isSafeInteger(r.release))throw Error('Bad roster ID');
    seen.add(id);
    if(id==='yaoyorozu-emc')continue;
    if(!/^ur-[1-9]\d{0,3}(-[1-9]\d?)?$/.test(id)||typeof r.name!=='string'||!labels.test(r.name)||
      typeof r.style!=='string'||!labels.test(r.style)||!['H','V'].includes(r.side)||
      !['Assault','Strike','Rapid','Support','Technical'].includes(r.role)||
      (r.art&&r.art!==id)||(r.hud&&r.hud!==id+'-hud')||(r.icon&&r.icon!==id+'-skill')||
      (r.skill&&(!r.icon||r.skill!==r.icon||typeof r.tuning!=='string'||!labels.test(r.tuning))))throw Error('Bad roster row');
  }
  return m;
}
function reader(dir,origin,request=fetch){
  const root=path.join(dir,'roster-v1'),file=path.join(root,'manifest.json');
  let pending;
  async function download(suffix,max){
    const response=await request(origin+'/api/roster'+suffix,{redirect:'error',signal:AbortSignal.timeout(9000)});
    if(!response.ok)throw Error('Roster unavailable');
    const chunks=[];
    let size=0;
    for await(const chunk of response.body){
      if((size+=chunk.length)>max)throw Error('Roster too large');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
  async function save(name,data){
    await fs.writeFile(name+'.part',data);
    await fs.rename(name+'.part',name);
  }
  async function refresh(local){
    await fs.mkdir(root,{recursive:true});
    let manifest,offline=false;
    try{manifest=validate(JSON.parse(await fs.readFile(file,'utf8')))}catch{}
    if(!local)try{
      const next=validate(JSON.parse((await download('',200000)).toString()));
      if(manifest?.entries.some(r=>!next.entries.some(t=>t.id===r.id)))throw Error('Incomplete update');
      await save(file,JSON.stringify(next));
      manifest=next;
    }catch{offline=true}
    if(!manifest)return {entries:[],offline};
    const images={};
    let missing=false;
    for(const r of manifest.entries){
      if(r.id==='yaoyorozu-emc')continue;
      for(const id of [r.art,r.hud,r.icon].filter(Boolean)){
        const target=path.join(root,id+'.png');
        try{
          let buf=await fs.readFile(target).catch(()=>null);
          if(!buf&&!local&&!offline){
            buf=await download('/'+id,400000);
            if(buf.readUInt32BE(0)!==0x89504e47||buf.readUInt32BE(16)>1024||buf.readUInt32BE(20)>1024)throw Error();
            await save(target,buf);
          }
          if(buf)images[id]='data:image/png;base64,'+buf.toString('base64');
          else missing=true;
        }catch{missing=true}
      }
    }
    return {...manifest,images,offline,missing};
  }
  return local=>pending??=refresh(local).finally(()=>{pending=null});
}
module.exports={reader,validate};
