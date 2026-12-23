const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const limit=10,week=7*86400000;
const key=id=>crypto.createHash('sha256').update(String(id)).digest('hex').slice(0,16);
const stages={
  hud:'HUD detected; awaiting Rating',rating:'Rating detected; reading stats',
  lost:'Capture ended before Rating',stalled:'Capture stalled; reconnecting',
  blank:'Blank window; reconnecting',menu:'Returned to menu without Rating',
  stopped:'Tracking stopped before Rating',review:'Local review needed',
  manual:'Auto-save disabled',reader:'Rating reader failed',cancelled:'Reading cancelled',
  saving:'Saving result',saveError:'Could not save match',saved:'Saved locally',
  busy:'Another match form was open',unavailable:'Upload service unavailable',
  disabled:'Automatic Rating capture disabled'
};
const fields=[['damage','dmg'],['kos','kos'],['survived','surv'],['recovered','rec']];
function summary(rows){
  // Do not retain OCR text, actual image data, or arbitrary renderer fields.
  return rows.slice(0,10).map(r=>{
    const sample={mode:['Ranked','Unranked','Other'].includes(r.mode)?r.mode:'?',win:typeof r.champion==='boolean'?r.champion:'?'};
    if(Array.isArray(r.rows?.support))sample.supportRows=Math.min(8,r.rows.support.length);
    if(Array.isArray(r.rows?.battle))sample.battleRows=Math.min(8,r.rows.battle.length);
    if(r.reread===true)sample.reread=true;
    if(r.modeFrom==='match')sample.modeFrom=r.mode==='Ranked'?'lobby and rank badge':'lobby, no rank badge';
    const points=r.dmgRead?.P;
    if(Number.isSafeInteger(points)&&points>=0&&points<=99999)sample.initialDamagePoints=points;
    for(const [name,prefix] of fields){
      const score=r.scores?.[name];
      if(Number.isSafeInteger(score)&&score>0&&score<=99999)sample[prefix+'ShapePoints']=score;
      const v=r[name];
      const mark=r.zeroed?.includes(name)?'inferred zero':r[prefix+'Fixed']?'corrected':r[prefix+'Ok']?'confirmed':'uncertain';
      sample[name]=Number.isSafeInteger(v)&&v>=0&&v<=999999?v+' '+mark:'unreadable';
    }
    return sample;
  });
}
function create(dir,now=Date.now,version){
  const file=path.join(dir,'recent-games.json');
  let games=[],error=false,evicted;
  function persist(){
    try{
      if(!games.length)fs.rmSync(file,{force:true});
      else{
        fs.writeFileSync(file+'.tmp',JSON.stringify(games,null,2),{mode:0o600});
        fs.renameSync(file+'.tmp',file);
      }
      error=false;
    }catch{error=true}
  }
  function prune(){
    const kept=games.filter(g=>Date.parse(g.started)>now()-week).slice(-limit);
    if(kept.length!==games.length){games=kept;persist()}
  }
  try{
    fs.rmSync(file+'.tmp',{force:true});
    if(fs.existsSync(file)){
      const saved=JSON.parse(fs.readFileSync(file,'utf8'));
      if(Array.isArray(saved))games=saved.filter(g=>g?.started);
      prune();
      for(const g of games)if([stages.hud,stages.rating,stages.saving].includes(g.stage))g.stage='Interrupted: '+g.stage;
      persist();
    }
  }catch{error=true}
  function update(info){
    try{
      if(!info?.id||!(info.stage==='duplicate'||Object.hasOwn(stages,info.stage)))return;
      prune();
      const id=key(info.id);
      let g=games.find(g=>g.id===id);
      if(info.stage==='duplicate'){
        if(g){
          games=games.filter(entry=>entry!==g);
          if(evicted?.by===id&&Date.parse(evicted.game.started)>now()-week)games.unshift(evicted.game);
          evicted=null;persist();
        }
        return;
      }
      if(!g){
        if(!['hud','rating'].includes(info.stage))return;
        g={id,started:new Date(now()).toISOString()};
        if(/^\d+\.\d+\.\d+-community\.\d+$/.test(version))g.version=version;
        games.push(g);
        evicted=games.length>limit?{by:id,game:games.shift()}:null;
      }
      g.stage=stages[info.stage];
      if(!['hud','rating'].includes(info.stage))evicted=null;
      if(info.local)g.match=key(info.local);
      for(const k of ['frames','faces','partial','pairs','lobbyReads','roleMatches','rankChecks','rankReads','rankMatches'])if(Number.isSafeInteger(info[k]))g[k]=info[k];
      if('tier' in info)g.tier=['Beginner','Amateur','Pro','Expert','Ace'].includes(info.tier)?info.tier:null;
      for(const k of ['characterConfirmed','tuningsConfirmed','noTunings','panel'])if(typeof info[k]==='boolean')g[k]=info[k];
      if(['Ranked','Unranked','Other'].includes(info.mode))g.queue=info.mode;
      if(Array.isArray(info.rows)){g.reads=info.rows.length;g.samples=summary(info.rows)}
      for(const k of ['frameWidth','frameHeight']){
        if(Number.isSafeInteger(info[k])&&info[k]>0&&info[k]<=16384)g[k]=info[k];
      }
      if(info.panel===false&&['size','layout','anchors','color-settling','rails','encoding','exception'].includes(info.panelIssue))g.panelIssue=info.panelIssue;
      for(const k of ['captured','samplesSeen','captureMs','totalReadMs']){
        const n=info[k];
        if(Number.isSafeInteger(n)&&n>=0&&n<=(k==='captured'?10:k==='samplesSeen'?25:300000))g[k]=n;
      }
      if(['stalled','blank','lost'].includes(info.stage))g.captureIssue=g.stage;
      persist();
    }catch{error=true}
  }
  function sync(status){
    try{
      prune();
      let changed=false;
      const receipts=new Map(Object.entries(status.receipts).map(([id,text])=>[key(id),text]));
      for(const g of games){
        const text=receipts.get(g.match);
        if(!text||text===g.sharing)continue;
        // Receipts are tracker-generated labels, never raw OCR or server responses.
        if(!/^[a-zA-Z0-9 .:·/()-]{1,150}$/.test(text))continue;
        if(g.sharing?.startsWith('Upload pending'))g.lastRetry=g.sharing;
        g.sharing=text;changed=true;
      }
      if(changed)persist();
    }catch{error=true}
  }
  function status(){prune();return {count:games.length,error}}
  function clear(){games=[];evicted=null;persist();return status()}
  return {file,update,sync,clear,status,prune};
}
function install(dir,ipc,shell,version){
  const log=create(dir,Date.now,version);
  setInterval(log.prune,3600000).unref();
  ipc.on('recent:note',(_,info)=>log.update(info));
  ipc.handle('recent:action',(_,action)=>{
    if(action==='clear')return log.clear();
    const state=log.status();
    if(action==='show'&&state.count&&!state.error)shell.showItemInFolder(log.file);
    return state;
  });
  return log;
}
module.exports={create,install};
