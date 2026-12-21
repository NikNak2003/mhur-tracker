// Electron main-process module. Only the explicitly whitelisted event leaves the device.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sign=(token,value)=>crypto.createHmac('sha256',token).update(value).digest('hex');
const fields=m=>JSON.stringify([m.char,m.mode,m.win,m.kos,m.dmg,m.rec,m.secs,m.est,m.build,m.at]);
// Upload contract version (independent of local UI/reader revisions).
const version='1.5.2-community.4';
function ratingCounts(rows,k){
  const counts=new Map();
  const limit={kos:40,damage:50000,survived:3600,recovered:30000}[k];
  const fixed={kos:'kosFixed',damage:'dmgFixed',survived:'survFixed',recovered:'recFixed'}[k];
  // A legible number votes once per frame, even when its points are unreadable.
  // Only a time reconstructed from points requires an independent cross-check.
  const directTime=k==='survived'?new Set(rows.filter(r=>r.survOk&&!r.survFixed&&!r.survFromPts&&r.survPoints===r.survived*3).map(r=>r.survived)):null;
  for(const r of rows){
    const v=r[k];
    if(v==null)continue;
    if(limit!=null){
      if(!Number.isSafeInteger(v)||v<0||v>limit||k==='survived'&&v===0)continue;
      if((r[fixed]||k==='survived'&&r.survFromPts)&&!(directTime?.has(v)&&r.survPoints===v*3))continue;
      if(r.zeroed?.includes(k)&&(v!==0||!['kos','recovered'].includes(k)||rows.some(t=>t[k]>0)))continue;
    }
    counts.set(v,(counts.get(v)||0)+1);
  }
  return counts;
}
// Only after the buffer runs out: unreadable frames can abstain, not disagree.
// Require at least three complete, point-checked panels and a consistent layout.
function clearPanels(rows){
  if(rows.length<5||rows.length>10)return rows;
  const keys=['mode','champion','damage','kos','survived','recovered'];
  const clean=rows.filter(r=>['Ranked','Unranked'].includes(r.mode)&&typeof r.champion==='boolean'&&
    r.dmgOk&&!r.dmgFixed&&r.survOk&&!r.survFixed&&!r.survFromPts&&r.kosOk&&!r.kosFixed&&r.recOk&&!r.recFixed&&
    r.damage>0&&r.survived>0&&r.survPoints===r.survived*3&&
    (r.dmgRead?.P===Math.floor(r.damage*1.5)||r.scores?.damage===Math.floor(r.damage*1.5))&&
    r.rows?.battle?.length>=2&&Array.isArray(r.rows?.support)&&
    r.battleLines===r.rows.battle.length&&r.supportLines===r.rows.support.length);
  if(clean.length<3||clean.length===rows.length||rows.length-clean.length>2)return rows;
  const ref=clean[0],layout=JSON.stringify(ref.rows);
  if(clean.some(r=>JSON.stringify(r.rows)!==layout))return rows;
  const expected={damage:Math.floor(ref.damage*1.5),survived:ref.survived*3,kos:ref.kos*1000,recovered:ref.recovered};
  for(const r of rows){
    if(keys.some(k=>r[k]!=null&&r[k]!==ref[k]))return rows;
    if(Object.keys(expected).some(k=>r.scores?.[k]!=null&&r.scores[k]!==expected[k]))return rows;
    if(r.dmgRead?.P!=null&&r.dmgRead.P!==expected.damage)return rows;
    if(r.survPoints!=null&&r.survPoints!==expected.survived)return rows;
  }
  for(const key of ['damage','survived','kos','recovered']){
    if(ref[key]===0&&clean.every(r=>r.zeroed?.includes(key)))continue;
    if(clean.filter(r=>r.scores?.[key]===expected[key]).length<2)return rows;
  }
  return clean;
}
function ratingVote(rows,k){
  if(rows.length<5||rows.length>10)return null;
  for(const [v,n] of ratingCounts(rows,k))if(n*5>=rows.length*4)return v;
  // Support rows can animate in late. An inferred zero is not a printed
  // reading. Require unanimous direct reads and independent points evidence.
  if(k==='recovered'&&rows.length===5){
    const seen=rows.filter(r=>r.recovered!=null&&!(r.recovered===0&&r.zeroed?.includes(k)));
    const v=seen[0]?.recovered;
    if(seen.length===3&&Number.isSafeInteger(v)&&v>0&&v<=30000&&
      !rows.some(r=>r.recFixed)&&
      seen.every(r=>r.recovered===v&&r.recOk&&!r.recFixed&&!r.zeroed?.includes(k))&&
      seen.filter(r=>r.scores?.recovered===v).length>=2&&
      rows.every(r=>r.scores?.recovered==null||r.scores.recovered===v))return v;
  }
  return null;
}
function ratingIssue(rows){
  // A repeated contradictory reading in the separate points font calls for
  // review. Missing points and isolated misreads do not veto label consensus.
  for(const [field,name,factor] of [['damage','Damage',1.5],['kos','KOs',1000],['survived','Time alive',3],['recovered','Recovery points',1]]){
    const value=rows.length>=5?ratingVote(rows,field):rows[0]?.[field];
    if(value==null)continue;
    const points=new Map();
    for(const r of rows){
      const p=r.scores?.[field];
      if(!Number.isSafeInteger(p)||p===Math.floor(value*factor))continue;
      const n=(points.get(p)||0)+1;
      if(n>=2&&n*5>=rows.length*4)return name+': '+value+' conflicts with '+p+' points in '+n+' reads.';
      points.set(p,n);
    }
  }
  if(rows.length<5)return '';
  for(const [name,key] of [['Mode','mode'],['Win/loss','champion'],['KOs','kos'],['Damage','damage'],['Time alive','survived'],['Recovery points','recovered']]){
    const counts=ratingCounts(rows,key);
    const best=Math.max(0,...counts.values()),need=Math.ceil(rows.length*4/5);
    if(best<need&&ratingVote(rows,key)==null)return name+': '+best+'/'+rows.length+' matching reads, '+need+' needed.';
  }
  return '';
}
// Only the last confirmed local HUD pair is needed. Never turn a timeline
// point into a synthetic Rating frame or send this proof to the server.
function timelineWitness(draft){
  const pick=draft.labPick,run=draft.performance,at=draft.burstStart;
  if(!draft.captureDone||draft.sharingStopped||!draft.labCrop||!draft.labSource||
     !run?.fields?.[0]||!run.fields[1]||run!==pick?.run||run.char!==draft.char||pick.char!==draft.char||
     run.presence?.locked||run.presence?.dead||pick.spectating||
     pick.source!=='HUD'||!(pick.faces>=5)||!Number.isFinite(at))return;
  const [damage,kos]=run.fields;
  if(![damage,kos].every(f=>Number.isInteger(f.value)&&f.pending==null&&
     f.last<=at&&at-f.last<=60000&&f.repeats>=2))return;
  return {char:run.char,damage:damage.value,kos:kos.value};
}

function timelineResult(rows,witness){
  if(!witness||rows.length<2||rows.length>10)return;
  const first=rows[0],layout=JSON.stringify(first.rows);
  if(!['Ranked','Unranked'].includes(first.mode)||typeof first.champion!=='boolean'||
     !Number.isInteger(first.survived)||first.survived<=0||first.survived>3600||
     !(first.rows?.battle?.length>=2)||!Array.isArray(first.rows.support)||
     ![first.rows.battle,first.rows.support].every(list=>list.every((row,i)=>row===i)))return;
  // Two matching completed panels are the minimum. An animated Support
  // panel, unknown result, or inferred recovery zero cannot be settled by HUD.
  if(!rows.every(r=>r.mode===first.mode&&r.champion===first.champion&&
     (r.champion||r.battleMin!=null&&r.battleMin<2000)&&
     r.survived===first.survived&&r.survOk&&!r.survFromPts&&!r.survFixed&&
     r.survPoints===3*r.survived&&JSON.stringify(r.rows)===layout&&
     r.battleLines===first.rows.battle.length&&r.supportLines===first.rows.support.length))return;
  const result={mode:first.mode,win:first.champion,secs:first.survived,rec:first.recovered};
  if(!Number.isInteger(result.rec)||result.rec<0||result.rec>30000||
     !rows.every(r=>r.recovered===result.rec&&r.recOk&&!r.recFixed&&
       (!r.zeroed?.includes('recovered')||result.rec===0&&rows.length>=3)))return;
  let matched=false;
  for(const [key,field,factor,max] of [['damage','dmg',1.5,50000],['kos','kos',1000,40]]){
    const live=witness[key];
    if(!Number.isInteger(live)||live<0||live>max)return;
    const printed=rows.filter(r=>r[key]!=null&&!r.zeroed?.includes(key));
    const value=printed[0]?.[key]??live;
    if(!Number.isInteger(value)||value<live||value>max||printed.some(r=>r[key]!==value)||
       rows.some(r=>r.zeroed?.includes(key)&&value!==0))return;
    const confirmed=printed.filter(r=>r[field+'Ok']&&!r[field+'Fixed']).length;
    const points=rows.filter(r=>r.scores?.[key]===Math.floor(value*factor)).length;
    // A higher final KO/damage total can arrive after the last HUD sample.
    // Accept that increase only from repeated direct Rating confirmations.
    if(value>live){
      if(confirmed<Math.max(2,Math.ceil(rows.length*.8)))return;
    }else{
      if(!confirmed&&!points&&!(key==='kos'&&value===0&&rows.every(r=>r.zeroed?.includes(key))))return;
      matched=true;
    }
    result[field]=value;
  }
  if(!matched||!result.dmg)return;
  const expected={damage:Math.floor(result.dmg*1.5),kos:result.kos*1000,survived:result.secs*3,recovered:result.rec};
  if(rows.some(r=>Object.keys(expected).some(k=>r.scores?.[k]!=null&&r.scores[k]!==expected[k])||
     r.dmgRead?.P!=null&&r.dmgRead.P!==expected.damage))return;
  return result;
}

function normalResultIssue(m,rows){
  const issue=ratingIssue(rows);
  if(issue)return issue;
  if(ratingVote(rows,'mode')!==m.mode&&rows.some(r=>r.mode!==m.mode))return 'Rating modes did not agree.';
  if(ratingVote(rows,'champion')!==m.win){
    if(rows.some(r=>r.champion==null))return 'Champion status unreadable.';
    if(rows.some(r=>r.champion!==m.win))return 'Champion readings disagreed.';
  }
  const labels={kos:'KOs',dmg:'damage',secs:'time alive',rec:'recovery points'};
  for(const [field,k,ok,fixed] of [['kos','kos','kosOk','kosFixed'],['dmg','damage','dmgOk','dmgFixed'],['secs','survived','survOk','survFixed'],['rec','recovered','recOk','recFixed']]){
    if(!Number.isSafeInteger(m[field])||m[field]<0)return labels[field]+' unreadable.';
    if(ratingVote(rows,k)===m[field])continue;
    if(rows.length>=5)return labels[field]+' differs from the confirmed result.';
    // An absent KO or recovery row is not a printed zero. Ignore that
    // placeholder only for a positive result; still require two direct reads.
    const seen=rows.filter(r=>r[k]!=null&&!(m[field]>0&&r[k]===0&&
      (k==='kos'||k==='recovered')&&r.zeroed?.includes(k)));
    if(seen.some(r=>r[k]!==m[field]))return labels[field]+' readings disagreed.';
    // A corrected value never votes, but other fields in that frame still can.
    const direct=seen.filter(r=>r[ok]&&!r[fixed]&&!r.zeroed?.includes(k));
    const zero=m[field]===0&&seen.filter(r=>r.zeroed?.includes(k)).length>=3;
    if(direct.length<2&&!zero)return labels[field]+': '+direct.length+'/2 confirmed reads.';
  }
}
function resultIssue(m,proof){
  if(!m)return 'saved match not found.';
  if(!proof||!m.char||proof.char!==m.char)return 'character unconfirmed.';
  if(m.est)return 'time alive was estimated.';
  if(!['Ranked','Unranked'].includes(m.mode))return 'unsupported queue.';
  if(typeof m.win!=='boolean')return 'win or loss unconfirmed.';
  const rows=proof.rows;
  if(!Array.isArray(rows)||rows.length<2)return 'fewer than two Rating reads.';
  if(rows.length>10)return 'too many Rating reads.';
  if(proof.witness){
    const result=proof.witness.char===m.char&&proof.crop?.length&&timelineResult(rows,proof.witness);
    if(!result||Object.keys(result).some(k=>m[k]!==result[k]))return 'timeline and Rating do not agree.';
  }else{
    const issue=normalResultIssue(m,rows);
    if(issue)return issue;
  }
  if(proof.noTunings===true&&!proof.build&&!m.build&&proof.hud?.length)return null;
  const pair=proof.build&&proof.build===m.build&&m.build.startsWith(m.char+'|')?m.build.split('|')[1].split('+'):[];
  if(pair.length!==2||pair[0]===pair[1]||pair.some(x=>!x||x.startsWith('x-')))return 'tuning pair unconfirmed.';
  return null;
}
function event(m,key,proof){
  if(resultIssue(m,proof))return;
  const id=sign(key,m.id),pair=proof.noTunings&&!m.build?[]:m.build.split('|')[1].split('+');
  return {id,at:Math.floor(m.at/86400000),character:m.char,mode:m.mode,win:m.win,kos:m.kos,damage:m.dmg,
    recovery:m.rec,seconds:m.secs,pair:pair.sort(),duration:null,client:version,quality:'auto-consensus',
    ...(Number.isInteger(proof.deaths)&&Number.isInteger(proof.revives)&&m.performance?.char===m.char&&
      proof.deaths===m.performance.deaths&&proof.revives===m.performance.revives&&proof.deaths<=40&&proof.revives>=0&&
      [0,1].includes(proof.deaths-proof.revives)?{deaths:proof.deaths,revives:proof.revives}:{}),
    ...(Number.isInteger(proof.koAssists)&&proof.koAssists===m.koAssists?{koAssists:proof.koAssists}:{}),
    ...(Array.isArray(proof.trace)&&proof.trace.length&&proof.trace.length<=602?{trace:proof.trace}:{}),
    ...(Array.isArray(proof.timeline)&&proof.timeline.length&&proof.timeline.length<=61?{timeline:proof.timeline}:{}),
    ...(m.mode==='Ranked'&&proof.tier?{tier:proof.tier}:{}),
    ...(m.mode==='Unranked'&&proof.teamSize?{teamSize:proof.teamSize}:{})};
}
const origin='https://mhur-tracker.rumble-stats.workers.dev';
function uploader(dir,send,vault,diagnostics){
  const file=path.join(dir,'community-public-v3.json');
  const state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{
    enabled:true,images:true,items:{},message:'Connecting for automatic sharing...',account:null
  };
  // Never reinterpret a stats-only installation as consent to publish images.
  if(!state.images)state.enabled=false;
  if(state.message==='Connected. Sharing automatic results.')state.message='Waiting for verified results.';
  state.images=state.enabled;
  state.receipts??={};
  function receipt(local,text){
    if(local)state.receipts[local]=text;
  }
  for(const item of Object.values(state.items)){
    if(item.action==='POST'&&(!state.enabled||!item.image||item.body.client!==version)){
      item.action='DELETE';item.body={id:item.body.id};delete item.image;delete item.hud;
    }
  }
  let active=false;
  let key;
  function save(){
    fs.writeFileSync(file+'.tmp',JSON.stringify(state),{mode:0o600});
    fs.renameSync(file+'.tmp',file);
    if(diagnostics)diagnostics.sync(status());
  }
  function status(){
    const receipts={...state.receipts};
    const uploaded=[];
    let pending=0;
    for(const item of Object.values(state.items)){
      if(item.action)pending++;
      else if(!item.edited)uploaded.push(item.local);
      receipts[item.local]=item.action==='DELETE'?'Withdrawal pending':
        item.action==='POST'?(retryAt>Date.now()?'Upload pending · '+state.message:'Uploading to community...'):
        item.edited?'Local edits · original uploaded':'Uploaded to community';
    }
    return {origin,uploaded,enabled:state.enabled,images:state.images,connected:!!state.account,
      message:state.message,pending,receipts};
  }
  function configure({enabled}){
    state.images=enabled===true;
    state.enabled=enabled===true;
    for(const [id,item] of Object.entries(state.items)){
      if(!state.enabled){delete item.image;delete item.hud;delete item.hudId}
      if(!state.enabled&&item.action==='POST'){
        // Opting out cancels unsent results, including retries already in flight.
        item.action='DELETE';item.body={id};
      }
    }
    state.message=state.enabled?(state.account?'Automatic sharing on.':'Not connected.'):'Sharing off.';
    save();return status();
  }
  function reconcile(matches,proof){
    if(!Array.isArray(matches))return;
    const rows=new Map(matches.map(m=>[m.id,m]));
    let changed=false;
    for(const local of Object.keys(state.receipts))if(!rows.has(local)){
      delete state.receipts[local];changed=true;
    }
    for(const item of Object.values(state.items)){
      if(item.action==='DELETE')continue;
      const m=rows.get(item.local);
      // Never turn an edit into a withdrawal or replace the captured payload.
      if(!m){
        item.action='DELETE';item.body={id:item.body.id};delete item.image;delete item.hud;delete item.hudId;changed=true;
      }else{
        const edited=fields(m)!==item.snapshot;
        if(!!item.edited!==edited){item.edited=edited;changed=true;}
      }
    }
    if(proof&&state.enabled&&state.account){
      const m=rows.get(proof.local),body=m&&event(m,state.account,proof);
      if(body&&!state.items[body.id]){
        const image=state.images&&proof.crop instanceof Uint8Array&&proof.crop.byteLength>=32&&proof.crop.byteLength<=220000
          ?Buffer.from(proof.crop).toString('base64'):undefined;
        if(image){
          state.items[body.id]={local:m.id,body,snapshot:fields(m),action:'POST',image};
          if(proof.hud instanceof Uint8Array&&proof.hud.byteLength>=32&&proof.hud.byteLength<=32768)
            state.items[body.id].hud=Buffer.from(proof.hud).toString('base64');
          state.message='Sending stats and panels...';
        }else state.message='Local only: no verified result panels.';
      }else if(!body)state.message=proof.reason||'Local only: '+resultIssue(m,proof);
      if(!body||!state.items[body.id])receipt(proof.local,state.message);
      changed=true;
    }else if(proof){
      receipt(proof.local,state.enabled?'Local only: not connected.':'Local only: sharing off.');
      changed=true;
    }
    if(changed)save();
  }
  async function request(path,method='GET',body){
    const binary=method==='PUT';
    if(!key&&state.device)key=vault.decryptString(Buffer.from(state.device,'base64'));
    if(!key&&path!=='device')throw Error('Connect first.');
    return send(origin+'/api/'+path,{method,credentials:'include',redirect:'error',cache:'no-store',
      signal:AbortSignal.timeout(12000),headers:{...(key?{authorization:'Bearer '+key}:{}),'x-rumble-lab':'1','x-lab-version':version,
      'content-type':binary?'image/webp':'application/json'},body:binary?body:JSON.stringify(body)});
  }
  async function connect(quiet=false){
    if(!state.device){
      if(!vault.isEncryptionAvailable())throw Error('Windows encryption unavailable.');
      const created=await request('device','POST',{});
      if(!created.ok)throw Error('Could not pair. Please retry in a minute.');
      key=(await created.json()).token;
      if(!/^[0-9a-f]{64}$/.test(key))throw Error('Invalid response');
      state.device=vault.encryptString(key).toString('base64');
      save();
    }
    const r=await request('version');
    if(!r.ok)throw Error('Connection failed.');
    const info=await r.json();
    if(info.version!==version)throw Error('Sharing blocked: update MHUR Tracker Community.');
    if(!/^[a-f0-9]{64}$/.test(info.account)||state.account&&state.account!==info.account)
      throw Error('Device identity mismatch.');
    state.account=info.account;
    if(!quiet)state.message=state.enabled?'Ready for verified results.':'Sharing off.';
    save();return status();
  }
  let retryAt=0,failures=0;
  async function flush(){
    if(Date.now()<retryAt&&!Object.values(state.items).some(i=>i.action==='DELETE'))return;
    if(!state.account||active||!Object.values(state.items).some(i=>i.action||i.hudId))return;
    active=true;
    try{
      await connect(true);
      for(const [id,item] of Object.entries(state.items)){
        const action=item.action;
        if(!action||(!state.enabled&&action!=='DELETE'))continue;
        const res=await request('v1/matches',action,item.body);
        if(action!==item.action)continue;
        if(!res.ok&&![409,410,422].includes(res.status)){
          state.message=res.status===403?'Sharing restricted. Contact a moderator.':'Sync blocked: '+res.status;
          retryAt=Date.now()+Math.min(1800000,30000*2**++failures);save();break;
        }
        failures=retryAt=0;
        if(!res.ok||action==='DELETE'){
          delete state.items[id];state.message=res.ok?'Result withdrawn.':'Result declined.';
          receipt(item.local,item.rejected||('Local only: '+(res.ok?'withdrawn.':'server declined this result.')));
          save();continue;
        }
        const result=await res.json();
        if(!state.enabled||!item.image||!/^[a-f0-9]{64}$/.test(result.id))throw Error('Invalid upload');
        const r=await request('proof/'+result.id,'PUT',Buffer.from(item.image,'base64'));
        if(item.action!==action)continue;
        if([410,415,422].includes(r.status)){
          item.action='DELETE';item.body={id};delete item.image;delete item.hud;
          state.message=item.rejected='Local only: panel rejected.';save();continue;
        }
        if(!r.ok)throw Error('Crop upload pending.');
        delete item.image;item.action=null;item.body={id};
        if(item.hud)item.hudId=result.id;
        state.message='Published with result panels.';save();
      }
      // Optional moderation evidence retries independently of the public receipt.
      for(const item of Object.values(state.items)){
        if(!state.enabled||item.action||!item.hudId||!item.hud)continue;
        const res=await request('hud/'+item.hudId,'PUT',Buffer.from(item.hud,'base64'));
        if(res.ok||[403,404,409,410,413,415,422].includes(res.status)){
          delete item.hud;delete item.hudId;save();
        }else throw Error('HUD upload pending');
      }
    }catch(e){retryAt=Date.now()+Math.min(1800000,30000*2**++failures);state.message=e.message.includes('update MHUR')?e.message:'Sync pending. Check connection.';save()}
    finally{active=false}
  }
  function adopt({local,id,snapshot}){
    if(!state.account||typeof local!=='string'||sign(state.account,local)!==id)return;
    if(state.items[id])return;
    state.items[id]={local,body:{id},snapshot,action:null,recovered:true};
    state.message='Published with result panels.';
    save();
  }
  return {status,configure,reconcile,flush,connect,adopt};
}
function install(dir,ipcMain,_vault,readMatches,diagnostics){
  const season=require('./roster.cjs').reader(dir,origin);
  ipcMain.handle('season:roster',(_,local)=>season(local===true));
  const api=uploader(dir,(...args)=>fetch(...args),_vault,diagnostics);
  const flush=()=>api.flush().catch(()=>console.warn('[lab] sync paused'));
  const rows=readMatches();
  // An administrator-recovered panel has no pending upload but must remain withdrawable.
  const recovered=path.join(dir,'recovered-receipt.json');
  if(fs.existsSync(recovered)&&Array.isArray(rows)){
    const record=JSON.parse(fs.readFileSync(recovered,'utf8'));
    api.adopt(record);
    fs.unlinkSync(recovered);
  }
  if(Array.isArray(rows))api.reconcile(rows);
  diagnostics?.sync(api.status());
  let pairing;
  const pair=()=>pairing??=api.connect().then(s=>{flush();return s}).finally(()=>{pairing=null});
  let retryAt=0,failures=0,warning='';
  const status=()=>{
    const s=api.status();
    return s.enabled&&!s.connected&&warning?{...s,message:warning}:s;
  };
  const tick=()=>{
    const s=status();
    if(!s.enabled||s.connected)return flush();
    if(!pairing&&Date.now()>=retryAt)pair().catch(e=>{
      warning=e.message.includes('update MHUR')?e.message:'Not connected. Retrying automatically.';
      retryAt=Date.now()+Math.min(1800000,30000*2**failures++);
    });
  };
  tick();
  setInterval(tick,30000).unref();
  ipcMain.handle('lab:login',()=>{warning='';retryAt=0;api.configure({enabled:true});tick();return status()});
  ipcMain.handle('lab:verify',pair);
  ipcMain.handle('lab:status',status);
  ipcMain.handle('lab:settings',(_,settings)=>{const r=api.configure(settings);flush();return r});
  ipcMain.handle('lab:withdraw',()=>{api.reconcile([]);flush();return api.status()});
  return (matches,proof)=>{api.reconcile(matches,proof);flush();return status()};
}
module.exports={install,uploader,event,version,resultIssue,ratingVote,ratingCounts,ratingIssue,clearPanels};
