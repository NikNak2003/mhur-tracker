/* My Hero Ultra Rumble Tracker: app window */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
/* ---------- character sound effects scrolling behind the page ---------- */
{
  const W=[['s-deku','SMASH!',1],['s-bakugo','BOOM!'],['s-iida','ZOOM!'],['s-uraraka','FLOAT!'],['s-todoroki','FWOOSH!'],['s-kaminari','BZZZT!',1],['s-tsuyu','RIBBIT!'],['s-allmight','WHAM!'],['s-kirishima','KRAK!'],['s-jiro','THUMP!'],['s-endeavor','FWOOM!'],['s-shigaraki','KRSSH...'],['s-momo','POP!'],['s-hawks','FWIP!'],['s-toya','SCORCH!'],['s-twice','BLAM! BLAM!'],['s-mic','YEAAAH!'],['s-tokoyami','SHRAAA!']];
  const BZ='<svg class="bz l" viewBox="0 0 24 48"><path d="M14 0 2 26h9l-4 22L22 18h-9z"/></svg><svg class="bz r" viewBox="0 0 24 48"><path d="M14 0 2 26h9l-4 22L22 18h-9z"/></svg>';
  const FS=[84,58,72,52,92,62,76,56,86,60,70,54,80],DUR=[95,62,80,54,110,70,88,58,100,66,84,60,92];
  const ang=[-9,6,-4,10,-12,3,-6,8,-2,11,-8,5,-5];
  const row=i=>{let s='';for(let j=0;j<12;j++){const [c,t,b]=W[(i*5+j*7)%W.length];s+=`<span class="${c}" style="--r:${ang[(i+j)%ang.length]}deg;--y:${((j*37+i*13)%22)-11}px">${t}${b?BZ:''}</span>`}return s};
  let html='';for(let i=0;i<13;i++)html+=`<div class="sfxrow" style="top:${-20+i*118}px;--fs:${FS[i]}px;--dur:${DUR[i]}s;--gap:${60+(i%3)*14}px">${row(i)}${row(i)}</div>`;
  document.getElementById('sfx').innerHTML=html;
}
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROLES={A:['Assault','var(--as)'],S:['Strike','var(--st)'],R:['Rapid','var(--ra)'],T:['Technical','var(--te)'],P:['Support','var(--su)']};
const MODES=['Unranked','Ranked','Other'];
// Matches saved before 1.3.1 called unranked matches "Normal".
const modeName=x=>{const t=String(x||'').trim().toLowerCase();return !t||t==='normal'||t==='unranked'||t==='casual'?'Unranked':t==='ranked'?'Ranked':'Other'};
// [id, character, battle style, role, H/V, release note]
const RAW=[
['deku','Izuku Midoriya','','A','H'],['deku-fb','Izuku Midoriya','Full Bullet','S','H'],
['deku-ofa','Izuku Midoriya (OFA)','','R','H'],['deku-ofa-rising','Izuku Midoriya (OFA)','Rising','T','H'],
['bakugo','Katsuki Bakugo','','S','H'],['bakugo-mg','Katsuki Bakugo','Machine Gun','R','H'],['bakugo-cluster','Katsuki Bakugo','Cluster','T','H'],
['uraraka','Ochaco Uraraka','','R','H'],['uraraka-zero','Ochaco Uraraka','Zero Satellites','A','H'],
['iida','Tenya Iida','','R','H'],
['todoroki','Shoto Todoroki','','S','H'],['todoroki-ifwf','Shoto Todoroki','Ice Fang Wind Flame','T','H'],
['todoroki-phosphor','Shoto Todoroki (Phosphor)','','R','H'],
['asui','Tsuyu Asui','','R','H'],['asui-froppy','Tsuyu Asui','Froppy Hopper','S','H'],
['kirishima','Eijiro Kirishima','','A','H'],['kirishima-red','Eijiro Kirishima','Red Drive','S','H'],
['yaoyorozu','Momo Yaoyorozu','','P','H'],['yaoyorozu-emc','Momo Yaoyorozu','Electromagnetic Cannon','S','H','Upcoming'],
['tokoyami','Fumikage Tokoyami','','A','H'],
['kaminari','Denki Kaminari','','S','H'],['kaminari-lightning','Denki Kaminari','Lightning','T','H'],['kaminari-spark','Denki Kaminari','Spark','R','H'],
['jiro','Kyoka Jiro','','A','H'],['shinso','Hitoshi Shinso','','S','H'],['monoma','Neito Monoma','','T','H'],
['kendo','Itsuka Kendo','','A','H'],['kendo-twin','Itsuka Kendo','Twin Palm Strike','S','H'],
['shiozaki','Ibara Shiozaki','','P','H'],
['mirio','Mirio Togata','','R','H'],['mirio-sheer','Mirio Togata','Sheer Counter','T','H'],
['tamaki','Tamaki Amajiki','','S','H'],
['nejire','Nejire Hado','','T','H'],['nejire-fairy','Nejire Hado','Fairy','P','H'],
['allmight','All Might','','A','H'],['allmight-gatling','All Might','Gatling','R','H'],
['armored-am','Armored All Might','','T','H'],
['aizawa','Shota Aizawa','','T','H'],['aizawa-flow','Shota Aizawa','Flow Runner','S','H'],
['mic','Present Mic','','S','H'],['mic-dj','Present Mic','D.J. Board','T','H'],
['cementoss','Cementoss','','P','H'],
['endeavor','Endeavor','','S','H'],['endeavor-flash','Endeavor','Flashfire Fist','A','H'],
['hawks','Hawks','','R','H'],['hawks-slicing','Hawks','Slicing Wind','S','H'],
['mirko','Mirko','','R','H'],['starstripe','Star and Stripe','','S','H'],['mtlady','Mt. Lady','','A','H'],
['shigaraki','Tomura Shigaraki','','S','V'],['shigaraki-cat','Tomura Shigaraki','Catastrophe','A','V'],['shigaraki-thb','Tomura Shigaraki','Thousand-Hand Break','T','V'],
['afo','All For One','','T','V'],['afo-factor','All For One','Factor Fusion','S','V'],
['afo-young','All For One (Young)','','A','V'],
['dabi','Dabi','','T','V'],['dabi-crazy','Dabi','Crazy Torch','S','V'],
['toya','Toya Todoroki','','A','V'],
['toga','Himiko Toga','','T','V'],['toga-sting','Himiko Toga','Sting Dance','R','V'],
['twice','Twice','','R','V'],['twice-smp','Twice',"Sad Man's Parade",'P','V'],
['compress','Mr. Compress','','P','V'],['kurogiri','Kurogiri','','P','V'],['nagant','Lady Nagant','','S','V'],['gentle','Gentle Criminal','','T','V'],
['overhaul','Overhaul','','P','V'],['overhaul-bp','Overhaul','Blighted Precipice','A','V']];
const ALIAS={'Izuku Midoriya':'deku','Izuku Midoriya (OFA)':'deku ofa one for all','Katsuki Bakugo':'kacchan ground zero bakugou','Ochaco Uraraka':'uravity','Tenya Iida':'ingenium','Shoto Todoroki':'shoto','Shoto Todoroki (Phosphor)':'shoto phosphor','Tsuyu Asui':'froppy tsu','Eijiro Kirishima':'red riot','Momo Yaoyorozu':'creati momo','Fumikage Tokoyami':'tsukuyomi dark shadow','Denki Kaminari':'chargebolt','Kyoka Jiro':'earphone jack jirou','Mirio Togata':'lemillion','Tamaki Amajiki':'suneater','Shota Aizawa':'eraser head eraserhead','All Might':'am','Armored All Might':'armored am','Tomura Shigaraki':'shigi shiggy tomura','All For One':'afo','All For One (Young)':'young afo yafo youth','Toya Todoroki':'dabi toya','Dabi':'toya','Overhaul':'chisaki haul','Mt. Lady':'mount lady','Himiko Toga':'toga','Lady Nagant':'nagant','Hitoshi Shinso':'shinsou','Mr. Compress':'compress'};
// How the game spells a name on the character select screen, where it differs from ours.
const GAME_NAME={'afo-young':'All For One <Youth age>','deku-ofa':'Izuku Midoriya OFA','deku-ofa-rising':'Izuku Midoriya OFA'};
const ROSTER=RAW.map(([id,name,alt,role,side,soon])=>({id,name,alt,role,side,soon:soon||'',game:GAME_NAME[id]||''}));

let S={matches:[],last:null,mode:'Unranked',custom:[],portraits:{},builds:[],spCustom:[],cur:{},trackBuilds:true};
const ui={filter:'All',sort:'time',sel:null,hist:'all',histN:25,prole:'All',hrole:'All',heroN:25,bf:{char:null,v:'all'},bsort:'n',bcmp:[],bShow:false,bHidden:false};
let D=null,pickCb=null,readCtl=null,lastFocus=null,view='home',heroId=null;

const all=()=>ROSTER.concat(S.custom);
const byId=id=>all().find(c=>c.id===id);
const label=c=>c?(c.alt?c.name+' · '+c.alt:c.name):'Unknown character';
const chip=c=>c&&ROLES[c.role]?`<span class="chip" style="color:${ROLES[c.role][1]}">${ROLES[c.role][0]}</span>`:'<span class="chip mute">Unknown</span>';
const srch=c=>(c.name+' '+c.alt+' '+(ROLES[c.role]?.[0]||'')+' '+(ALIAS[c.name]||'')+(c.alt?'':' original base')).toLowerCase();
const two=n=>String(n).padStart(2,'0');
const fmtClock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+':'+two(m)+':'+two(x):m+':'+two(x)};
const fmtDur=s=>{const m=Math.round((s||0)/60);if(m<60)return m+'m';return Math.floor(m/60)+'h '+(m%60)+'m'};
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const n1=v=>v==null?'–':(Math.round(v*10)/10).toLocaleString();
const nI=v=>v==null?'–':Math.round(v).toLocaleString();
const avg=p=>p[1]?p[0]/p[1]:null;
const valid=m=>m&&typeof m.char==='string'&&(typeof m.win==='boolean'||Number.isInteger(m.place));
const norm=m=>({...m,mode:modeName(m.mode),win:typeof m.win==='boolean'?m.win:m.place===1});
const fm=()=>ui.filter==='All'?S.matches:S.matches.filter(m=>(m.mode||'Unranked')===ui.filter);
const okImg=u=>typeof u==='string'&&u.length<400000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const initials=c=>((c.name.replace(/\(.*?\)/g,'').match(/\b[A-Za-z]/g)||['?']).slice(0,2).join('')).toUpperCase();
// Pictures that come with the app (portraits.js). Your own pictures win; an empty one hides the built-in picture.
const DEF=window.MHUR_DEFAULT_PORTRAITS||{};
const own=id=>Object.prototype.hasOwnProperty.call(S.portraits,id);
const portraitOf=id=>own(id)?(S.portraits[id]||null):(DEF[id]||null);
function ptInfo(c){if(!c||(own(c.id)&&!S.portraits[c.id]))return null;const id=portraitOf(c.id)?c.id:all().find(x=>x.name===c.name&&portraitOf(x.id))?.id;return id?{src:portraitOf(id)}:null}
const ptSrc=c=>ptInfo(c)?.src||null;
function pt(c,size){
  const inf=ptInfo(c),col=ROLES[c?.role]?.[1]||'var(--mute)';
  return `<span class="pt" style="--rc:${col};--bw:${Math.max(2,Math.round(size/19))}px;width:${size}px;height:${size}px;font-size:${Math.round(size*.4)}px;border-radius:${Math.round(size*.22)}px">${inf?`<img src="${esc(inf.src)}" alt="">`:esc(c?initials(c):'?')}</span>`;
}

function agg(list){
  const a={n:list.length,secs:0,est:0,wins:0,kos:[0,0],dmg:[0,0],rec:[0,0],surv:[0,0],bestK:null,bestD:null,bestR:null};
  for(const m of list){
    a.secs+=m.secs||0;if(m.est)a.est++;else if(m.secs>0){a.surv[0]+=m.secs;a.surv[1]++}if(m.win)a.wins++;
    for(const k of ['kos','dmg','rec'])if(m[k]!=null){a[k][0]+=m[k];a[k][1]++}
    if(m.rec!=null&&(a.bestR==null||m.rec>a.bestR))a.bestR=m.rec;
    if(m.kos!=null&&(a.bestK==null||m.kos>a.bestK))a.bestK=m.kos;
    if(m.dmg!=null&&(a.bestD==null||m.dmg>a.bestD))a.bestD=m.dmg;
  }
  return a;
}
function avgSecs(char){
  const timed=S.matches.filter(m=>!m.est&&m.secs>0);
  const mine=timed.filter(m=>m.char===char);
  const use=mine.length?mine:timed;
  return {secs:use.length?use.reduce((t,m)=>t+m.secs,0)/use.length:600,src:mine.length?'char':use.length?'all':'none'};
}

/* ---------- saving ---------- */
// Saved as JSON files in the app's data folder on this PC (see main.js).
const API=window.mhur;
const stBody=()=>JSON.parse(JSON.stringify({last:S.last,mode:S.mode,custom:S.custom,queue:S.queue||[],cur:S.cur,trackBuilds:S.trackBuilds!==false}));
const saveErr=e=>toast("Couldn't save that: "+(e?.message||'unknown error'));
const put=(k,v)=>API.save(k,v).catch(saveErr);
function saveState(){return put('state',stBody())}
function saveMatches(){return put('matches',S.matches)}
function savePortraits(){return put('portraits',S.portraits)}
function saveBuilds(){return put('builds',{builds:S.builds,spCustom:S.spCustom})}
function persistMatch(){return saveMatches()}
function removeMatch(){return saveMatches()}
function applyState(d){
  d=d||{};
  S.last=typeof d.last==='string'?d.last:null;
  S.mode=modeName(d.mode);
  // Auto-detected matches it wasn't sure about, waiting for a quick check.
  S.queue=Array.isArray(d.queue)?d.queue.filter(q=>q&&typeof q.id==='string'&&typeof q.char==='string').slice(-50).map(q=>({...q,mode:modeName(q.mode)})):[];
  S.custom=Array.isArray(d.custom)?d.custom.filter(c=>c&&c.id&&c.name).map(c=>({id:String(c.id),name:String(c.name),alt:String(c.alt||''),role:ROLES[c.role]?c.role:'A',side:'',soon:'',custom:true})):[];
  // Builds (1.5.0): each character's current build, and whether builds are on at all.
  S.cur={};if(d.cur&&typeof d.cur==='object')for(const [k,v] of Object.entries(d.cur))if(typeof v==='string')S.cur[k]=v;
  S.trackBuilds=d.trackBuilds!==false;
}
function setStatus(t,warn){const el=$('#saveStatus');el.textContent=t;el.classList.toggle('warn',!!warn)}

/* ---------- match panel ---------- */
function renderMatch(){
  const c=byId(S.last);
  $('#whoPt').innerHTML=c?pt(c,124):'';
  $('#whoName').textContent=c?label(c):'Pick a character';
  $('#whoRole').innerHTML=c?chip(c):'';
  $('#whoChange').textContent=c?'Change':'Pick';
  // Builds: your current build, and the one switch that turns builds on or off everywhere.
  const wb=$('#whoBuild'),bb=c&&bOn()?buildOf(curBuild(c.id)):null;
  wb.hidden=bOn()&&!c;
  wb.innerHTML=!bOn()?'<span class="mute">Builds are off.</span><button class="link" type="button" data-a="bOn">Turn on builds</button>'
    :c?`<span class="mute">Build</span>${bb?`${bIcons(bb,60)}<b>${esc(bLabel(bb))}</b>${bCostume(bb,64)}`:'<span class="mute">not set</span>'}<span class="wba"><button class="link" type="button" data-a="bCurMain">${bb?'Change':'Set build'}</button><button class="link boff" type="button" data-a="bOff">Turn off builds</button></span>`:'';
  const shot=auto.detect?(auto.autoSave!==false?'Stay on the Rating tab of the results screen for a few seconds.<small>Auto-detect (beta) reads it and saves the match on its own. After a win, confetti can make it take a few extra seconds. If it isn\'t sure about a number, the tracker\'s taskbar icon flashes so you can check it.</small>'
      :'Stay on the Rating tab of the results screen for a second.<small>Auto-detect (beta) spots it and reads your stats and match time on its own, then you check and save.</small>')
    :auto.on&&watching?`Press ${shotKeys()} on the Rating tab of the results screen.<small>The tracker reads your stats and match time on its own, then you check and save.</small>`
    :'Screenshot the Rating tab of the results screen and paste it here.<small>Or turn on auto screenshots and just press F12.</small>';
  $('#steps').innerHTML=[
    auto.detect&&auto.pickChar!==false
      ?[c?'Check you\'re on the right character.':'Pick your character in the game.',`<small>Auto-detect (beta) picks it up when you choose a character on the game's character select screen${bOn()&&auto.pickBuild!==false?', along with your build (your two special tunings)':''}. If it's ever wrong, change it above.</small>`]
      :[c?'Check you\'re on the right character.':'Pick the character you\'re playing above.','<small>The results screen doesn\'t say who you played, so change it above when you switch.</small>'],
    ['Play your match.','<small>No timer needed: the results show how long you survived.</small>'],
    [shot,'']].map(([t,sm],i)=>`<li><span class="num" aria-hidden="true">${i+1}</span><span class="txt">${t}${sm}</span></li>`).join('');
  renderQueue();
}
function renderQueue(){
  const q=S.queue||[],box=$('#queue');if(!box)return;
  box.hidden=!q.length;if(!q.length){box.innerHTML='';return}
  box.innerHTML=`<p class="qh"><b>${q.length} match${q.length>1?'es':''} to check</b> <span class="mute">Auto-detect wasn't sure about a number, so ${q.length>1?'these weren\'t':'it wasn\'t'} saved yet.</span></p>`+
    q.map(m=>{const c=byId(m.char);return `<div class="qi">${c?pt(c,30):''}<span class="qt"><b>${esc(c?label(c):'Unknown character')}</b> ${m.win===true?'Champion':m.win===false?'Not champion':'?'} · ${m.kos??'?'} KOs · ${m.dmg!=null?m.dmg.toLocaleString():'?'} damage · ${fmtClock(m.secs||0)} · ${esc(m.mode||'Unranked')}</span><button class="btn" type="button" data-a="qOpen:${esc(m.id)}">Check</button><button class="link" type="button" data-a="qDrop:${esc(m.id)}">Discard</button></div>`}).join('');
}
function renderCareer(){
  $('#modeSeg').innerHTML=['All',...MODES].map(m=>`<button type="button" data-mode="${m}" aria-pressed="${ui.filter===m}">${m==='All'?'All modes':m}</button>`).join('');
  const list=fm(),A=agg(list);
  $('#tot').innerHTML=[[fmtDur(A.secs),'Time played'],[A.n.toLocaleString(),'Matches'],[A.wins.toLocaleString(),'Wins'],[pct(A.wins,A.n),'Win rate'],[nI(A.kos[0]),'KOs'],[nI(A.rec[0]),'Teammates recovered']].map(([v,l])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join('');
  const rs={};for(const m of list){const r=byId(m.char)?.role;if(r)rs[r]=(rs[r]||0)+(m.secs||0)}
  const rt=Object.values(rs).reduce((t,v)=>t+v,0);
  $('#roles').innerHTML=rt?Object.keys(ROLES).filter(r=>rs[r]).map(r=>`<i style="width:${rs[r]/rt*100}%;background:${ROLES[r][1]}"></i>`).join(''):'';
  $('#rleg').innerHTML=rt?'<span class="mute">Time by role:</span>'+Object.keys(ROLES).filter(r=>rs[r]).map(r=>`<span><i style="background:${ROLES[r][1]}"></i>${ROLES[r][0]} ${Math.round(rs[r]/rt*100)}%</span>`).join(''):'';
  const by=new Map();for(const m of list){if(!by.has(m.char))by.set(m.char,[]);by.get(m.char).push(m)}
  const rows=[...by].map(([id,ms])=>({id,c:byId(id)||{id,name:'Unknown character',alt:'',role:''},a:agg(ms),ms}));
  const met={time:r=>r.a.secs,surv:r=>avg(r.a.surv)??-1,n:r=>r.a.n,wins:r=>r.a.wins,wr:r=>r.a.wins/r.a.n,kos:r=>avg(r.a.kos)??-1,dmg:r=>avg(r.a.dmg)??-1,rec:r=>avg(r.a.rec)??-1}[ui.sort];
  const show={time:r=>fmtDur(r.a.secs),surv:r=>avg(r.a.surv)!=null?fmtClock(avg(r.a.surv)):'–',n:r=>r.a.n,wins:r=>r.a.wins,wr:r=>pct(r.a.wins,r.a.n),kos:r=>n1(avg(r.a.kos)),dmg:r=>nI(avg(r.a.dmg)),rec:r=>nI(avg(r.a.rec))}[ui.sort];
  rows.sort((x,y)=>met(y)-met(x)||y.a.secs-x.a.secs);
  if(!rows.length){
    $('#bl').innerHTML=`<li class="empty">${S.matches.length?'No matches in this mode yet.':'No matches yet. Start one above and your characters will chart here, ranked by time played.'}</li>`;
    $('#det').innerHTML='<p class="mute">Pick a character on the billboard to see their full stats.</p>';return;
  }
  if(!by.has(ui.sel))ui.sel=rows[0].id;
  const mx=Math.max(...rows.map(r=>Math.max(met(r),0)))||1;
  $('#bl').innerHTML=rows.map((r,i)=>`<li><button type="button" data-sel="${esc(r.id)}" aria-current="${r.id===ui.sel}">
    <span class="rk">${i+1}</span>${pt(r.c,44)}<span class="bn">${esc(r.c.name)}${r.c.alt?` <small>· ${esc(r.c.alt)}</small>`:''}</span><span class="bv">${esc(show(r))}</span>
    <span class="bar"><i style="width:${Math.max(met(r),0)/mx*100}%;background:${ROLES[r.c.role]?.[1]||'var(--mute)'}"></i></span>
    <span class="bs">${r.a.n} ${r.a.n===1?'match':'matches'} · ${pct(r.a.wins,r.a.n)} wins · ${n1(avg(r.a.kos))} KOs a match</span></button></li>`).join('');
  renderDetail(rows.find(r=>r.id===ui.sel));
}
function renderDetail(r){
  const a=r.a,c=r.c,recent=[...r.ms].sort((x,y)=>x.at-y.at).slice(-20);
  const cells=[[a.n,'Matches'],[a.wins,'Champion wins'],[pct(a.wins,a.n),'Win rate'],[n1(avg(a.kos)),'KOs per match'],[nI(a.kos[1]?a.kos[0]:null),'Total KOs'],[nI(a.bestK),'Best KOs'],[nI(avg(a.dmg)),'Damage per match'],[nI(a.dmg[1]?a.dmg[0]:null),'Total damage'],[nI(a.bestD),'Best damage'],[nI(avg(a.rec)),'Teammates recovered per match'],[nI(a.rec[1]?a.rec[0]:null),'Total teammates recovered'],[nI(a.bestR),'Best teammates recovered']];
  $('#det').innerHTML=`<div class="dtop">${pt(c,72)}<div><div class="who">${chip(c)}${c.alt?`<span class="mute">${esc(c.alt)}</span>`:c.role?'<span class="mute">Original</span>':''}</div>
  <h3 class="comic c2" style="margin-top:8px">${esc(c.name)}</h3></div></div>
  <div class="bigt">${fmtDur(a.secs)}</div><div class="lbl">time played${a.est?` · ${a.est} of ${a.n} ${a.n===1?'match':'matches'} estimated`:''}${avg(a.surv)!=null?` · <b style="color:var(--ink)">${fmtClock(avg(a.surv))}</b> survived per match`:''}</div>
  <div class="grid">${cells.map(([v,l])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>
  <span class="lbl">Last ${recent.length} ${recent.length===1?'match':'matches'}, oldest first (yellow = champion)</span>
  <div class="form" role="img" aria-label="${recent.filter(m=>m.win).length} champion wins in the last ${recent.length} matches">${recent.map(m=>`<i class="${m.win?'w':''}" title="${m.win?'Champion':'Not champion'}"></i>`).join('')}</div>
  <div class="dacts"><a class="btn pri" href="#hero-${esc(c.id)}" style="color:var(--accInk)">Open full character page</a></div>`;
}
function renderLast(){
  const box=$('#lastBox'),m=[...S.matches].sort((a,b)=>b.at-a.at)[0];
  if(!m){box.hidden=true;box.innerHTML='';return}
  const c=byId(m.char)||{id:m.char,name:'Unknown character',alt:'',role:''},f=v=>v==null?'–':Number(v).toLocaleString();
  const ago=Date.now()-m.at,when=ago<60000?'just now':ago<3600000?Math.round(ago/60000)+' min ago':ago<43200000?Math.round(ago/3600000)+' h ago':new Date(m.at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  box.hidden=false;
  box.innerHTML=`<span class="lbl mute sm">Last match</span><div class="who">${pt(c,40)}<b>${esc(label(c))}</b>${m.win?'<span class="chip" style="color:var(--acc)">Champion</span>':'<span class="mute sm">Not champion</span>'}</div>
    <div class="lmst"><span><b>${f(m.kos)}</b>KOs</span><span><b>${f(m.dmg)}</b>damage</span><span><b>${f(m.rec)}</b>teammates recovered</span><span><b>${m.est?'~':''}${fmtClock(m.secs)}</b>${esc(m.mode||'Unranked')}</span>${bOn()&&buildOf(m.build)?`<span class="lmb" title="${esc(bLabel(buildOf(m.build)))}">${bIcons(buildOf(m.build),38)}</span>`:''}<span>${esc(when)}</span></div>
    <div class="rowb"><button class="link" type="button" data-edit="${esc(m.id)}">Edit</button><button class="link" type="button" data-del="${esc(m.id)}">Delete</button></div>`;
}
function histTable(list,n,moreAct,showChar,showBuild){
  const f=v=>v==null?'':Number(v).toLocaleString();
  return `<div class="scroll"><table class="stack"><thead><tr><th>When</th>${showChar?'<th>Character</th>':''}${showBuild?'<th>Build</th>':''}<th>Mode</th><th>Result</th><th class="n">KOs</th><th class="n">Damage</th><th class="n">Teammates recovered</th><th class="n">Time</th><th><span class="mute">Edit</span></th></tr></thead><tbody>${list.slice(0,n).map(m=>`<tr>
    <td>${esc(new Date(m.at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</td>
    ${showChar?`<td>${esc(label(byId(m.char)))}</td>`:''}${showBuild?`<td title="${esc(bLabel(buildOf(m.build)))}">${buildOf(m.build)?bIcons(buildOf(m.build),42):'<span class="mute">–</span>'}</td>`:''}<td>${esc(m.mode||'Unranked')}</td>
    <td class="${m.win?'w':'mute'}">${m.win?'Champion':'–'}</td><td class="n">${f(m.kos)}</td><td class="n">${f(m.dmg)}</td><td class="n">${f(m.rec)}</td>
    <td class="n" title="${m.est?'Estimated':''}">${m.est?'~':''}${fmtClock(m.secs)}</td>
    <td><div class="rowb"><button class="link" type="button" data-edit="${esc(m.id)}">Edit</button><button class="link" type="button" data-del="${esc(m.id)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>
    ${list.length>n?(moreAct?`<p class="more"><button class="btn" type="button" data-a="${moreAct}">Show more (${list.length-n} left)</button></p>`:`<p class="sm mute" style="margin-top:10px">Showing your ${n} most recent matches. All ${list.length} still count in every stat above.</p>`):''}
    <p class="sm mute" style="margin-top:10px">A ~ before a time means it's an estimate: your average match length, because no screenshot gave the time.</p>`;
}

/* ---------- characters view ---------- */
function playStats(){const t={},n={};for(const m of S.matches){t[m.char]=(t[m.char]||0)+(m.secs||0);n[m.char]=(n[m.char]||0)+1}return {t,n}}
function renderHeroes(){
  $('#hRole').innerHTML=['All',...Object.keys(ROLES)].map(r=>`<button type="button" data-hrole="${r}" aria-pressed="${ui.hrole===r}">${r==='All'?'All':ROLES[r][0]}</button>`).join('');
  const words=$('#hq').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const {t,n}=playStats(),roster=all(),idx=new Map(roster.map((c,i)=>[c.id,i]));
  const direct=c=>words.every(w=>(c.name+' '+c.alt).toLowerCase().includes(w));
  const list=roster.filter(c=>(ui.hrole==='All'||c.role===ui.hrole)&&words.every(w=>srch(c).includes(w)));
  const sort=$('#hSort').value;
  list.sort((a,b)=>(words.length?direct(b)-direct(a):0)||(sort==='played'?(t[b.id]||0)-(t[a.id]||0)||idx.get(a.id)-idx.get(b.id):sort==='name'?label(a).localeCompare(label(b)):idx.get(a.id)-idx.get(b.id)));
  const withPt=roster.filter(c=>ptSrc(c)).length;
  $('#hvCount').textContent=`${withPt} of ${roster.length} have a portrait. Open a character to add theirs.`;
  $('#hgrid').innerHTML=list.length?list.map(c=>`<a class="hc" href="#hero-${esc(c.id)}">${pt(c,72)}<b>${esc(c.name)}</b><span class="mute">${esc(c.alt||'Original')}</span><span>${chip(c)} <span class="mute">${n[c.id]?`${fmtDur(t[c.id])} · ${n[c.id]} ${n[c.id]===1?'match':'matches'}`:'Not played yet'}</span></span></a>`).join(''):'<p class="empty">Nobody matches that search.</p>';
}

/* ---------- character page ---------- */
function renderHero(id){
  const box=$('#heroBox'),c=byId(id);
  if(!c){box.innerHTML='<a class="back" href="#heroes">← All characters</a><p class="empty">That character isn\'t on your roster.</p>';return}
  document.title=label(c)+' · My Hero Ultra Rumble Tracker';
  const mine=S.matches.filter(m=>m.char===id);
  const byMode=ui.filter==='All'?mine:mine.filter(m=>(m.mode||'Unranked')===ui.filter);
  // Build filter: "All builds" unless you pick one (it resets when you open another character).
  if(ui.bf.char!==id){ui.bf={char:id,v:'all'};ui.bcmp=[];ui.bShow=false;ui.bHidden=false}
  const bon=bOn();if(!bon||(ui.bf.v!=='all'&&ui.bf.v!=='none'&&!buildOf(ui.bf.v)))ui.bf.v='all';
  const bf=ui.bf.v,list=inBuild(byMode,bf),fb=bf==='all'?null:buildOf(bf);
  const a=agg(list),{t}=playStats(),order=Object.keys(t).sort((x,y)=>t[y]-t[x]),rank=order.indexOf(id)+1;
  const cur=S.last,has=!!portraitOf(c.id),cb=buildOf(curBuild(id));
  let h=`<a class="back" href="#heroes">← All characters</a>
  <div class="hh">
    <button class="hpt" type="button" data-a="crop" aria-label="${has?'Change':'Add'} portrait for ${esc(label(c))}">${pt(c,176)}<span class="ed">${has||ptSrc(c)?'Change photo':'Add photo'}</span></button>
    <div>
      <div class="hmeta">${chip(c)}<span class="mute">${esc(c.alt||'Original')}</span>${c.side?`<span class="mute">${c.side==='V'?'Villain':'Hero'}</span>`:''}${c.soon?`<span class="chip" style="color:var(--acc)">${esc(c.soon)}</span>`:''}</div>
      <h2 class="comic">${esc(c.name)}</h2>
      <p class="mute" style="margin-top:8px">${rank?`Your number ${rank} most played character`:'Not played yet'}</p>
      ${bon?`<div class="hbl"><span class="lbl">Current build</span>${cb?`${bIcons(cb,64)}<b>${esc(bLabel(cb))}</b>${bCostume(cb,76)}`:'<span class="mute">Not set</span>'}<button class="link" type="button" data-a="bCur">${cb?'Change':'Set build'}</button></div>`:''}
      <div class="hbtns"><button class="btn pri" type="button" data-a="playas">${cur===id?'Log a match':'Play as '+esc(c.alt||c.name)}</button><button class="btn" type="button" data-a="switchHero">Switch character</button>${list.length?'<button class="btn" type="button" data-a="share">Share stats card</button>':''}</div>
    </div>
  </div>`;
  if(!mine.length){box.innerHTML=h+`<p class="empty">No matches as ${esc(label(c))} yet. Hit "Play as", then screenshot the results of your next match.</p>`+(bon?buildsSection(c,byMode):'');return}
  const recent=[...list].sort((x,y)=>x.at-y.at).slice(-20);
  const cells=[[a.n,'Matches'],[a.wins,'Champion wins'],[pct(a.wins,a.n),'Win rate'],[n1(avg(a.kos)),'KOs per match'],[nI(a.kos[1]?a.kos[0]:null),'Total KOs'],[nI(a.bestK),'Best KOs'],[nI(avg(a.dmg)),'Damage per match'],[nI(a.dmg[1]?a.dmg[0]:null),'Total damage'],[nI(a.bestD),'Best damage'],[nI(avg(a.rec)),'Teammates recovered per match'],[nI(a.rec[1]?a.rec[0]:null),'Total teammates recovered'],[nI(a.bestR),'Best teammates recovered']];
  const bsel=bon?(()=>{const {rows,none}=buildRows(id,byMode);if(!rows.length&&!none)return '';
    if(fb&&!rows.some(r=>r.id===fb.id))rows.push({id:fb.id,b:fb,a:agg(inBuild(byMode,fb.id))});
    return `<label class="sm mute bfil">Build <select id="bFil"><option value="all">All builds (${byMode.length})</option>${rows.map(r=>`<option value="${esc(r.id)}"${bf===r.id?' selected':''}>${esc(bLabel(r.b))}${r.b.costume?' · '+esc(r.b.costume):''} (${r.a.n})</option>`).join('')}${none?`<option value="none"${bf==='none'?' selected':''}>Not tagged (${none.a.n})</option>`:''}</select></label>`})():'';
  h+=`<div class="hrow"><h3 style="font-size:28px">Career stats</h3><div class="hfil">${bsel}<div class="seg" role="group" aria-label="Filter by mode">${['All',...MODES].map(m=>`<button type="button" data-mode="${m}" aria-pressed="${ui.filter===m}">${m==='All'?'All modes':m}</button>`).join('')}</div></div></div>`;
  if(bf!=='all')h+=`<p class="bnote">${bf==='none'?bIcons(null,46)+'Showing only matches that aren\'t tagged with a build.':`${bIcons(fb,46)}Showing only matches with <b>${esc(bLabel(fb))}</b>${fb.costume?' ('+esc(fb.costume)+')':''}.`} <button class="link" type="button" data-a="bAll">Show all builds</button></p>`;
  if(!list.length){box.innerHTML=h+`<p class="empty">No ${ui.filter==='All'?'':esc(ui.filter)+' '}matches ${bf==='all'?'':bf==='none'?'without a build tag ':'with this build '}as ${esc(c.name)} yet.</p>`+(bon?buildsSection(c,byMode):'');return}
  h+=`<div class="hstats"><div class="hbig"><span class="lbl">Time played</span><div class="bigt">${fmtDur(a.secs)}</div>
    <p class="lbl">${a.est?`${a.est} of ${a.n} ${a.n===1?'match':'matches'} estimated`:'No estimated times'}</p>
    <span class="lbl" style="display:block;margin-top:16px">Average time survived</span><div class="midt">${avg(a.surv)!=null?fmtClock(avg(a.surv)):'–'}</div>
    <p class="lbl">${a.surv[1]?`per match, from ${a.surv[1]} ${a.surv[1]===1?'match':'matches'}${a.est?' (estimates left out)':''}`:'Add a results screenshot to see it'}</p>
    <p class="lbl" style="margin-top:18px">Last ${recent.length} ${recent.length===1?'match':'matches'}, oldest first (yellow = champion)</p>
    <div class="form" role="img" aria-label="${recent.filter(m=>m.win).length} champion wins in the last ${recent.length} matches">${recent.map(m=>`<i class="${m.win?'w':''}" title="${m.win?'Champion':'Not champion'}"></i>`).join('')}</div></div>
    <div class="hgrid2">${cells.map(([v,l])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div></div>`;
  if(bon)h+=buildsSection(c,byMode);
  h+=`<div class="hsec"><h3>Matches</h3>${histTable([...list].sort((x,y)=>y.at-x.at),10,null,false,bon)}</div>`;
  box.innerHTML=h;
}

/* ---------- builds (1.5.0) ----------
   A build is the pair of special tunings a character has equipped: the "Equipped" box on the
   game's character select screen. The 10 sub tunings and the tuning levels are left out on
   purpose (only the two specials change how you play). Each match can be tagged with the build
   it was played with, and the character page shows and compares your results per build.
   A build's id is the character plus its two specials, so the same pair in either slot is the
   same build, and a match's tag still says which build it was if the builds file is ever lost.
   Builds are optional: "Turn off builds" on a character page hides all of it. */
const SPX=Array.isArray(window.MHUR_SPECIALS)?window.MHUR_SPECIALS:[];
const BMIN=5;   // a build ranks with the others (and can be "the best") once it has this many matches
const spById=id=>SPX.find(s=>s.id===id)||(S.spCustom||[]).find(s=>s.id===id)||null;
const spName=id=>spById(id)?.name||(/^x-/.test(id)?id.slice(2).replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()):'Unknown special tuning');
const slug=t=>String(t).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const bKey=(char,sp)=>char+'|'+(sp.length?[...sp].sort().join('+'):'none');
const bOn=()=>S.trackBuilds!==false;
const buildOf=id=>id?S.builds.find(b=>b.id===id)||null:null;
const charBuilds=(char,hidden)=>S.builds.filter(b=>b.char===char&&(hidden||!b.hide));
const curBuild=char=>{const id=char&&S.cur[char];return id&&buildOf(id)?id:null};
const bLabel=b=>!b?'Not tagged':b.sp.length?b.sp.map(spName).join(' + '):'No special tunings';
const inBuild=(list,f)=>!f||f==='all'?list:f==='none'?list.filter(m=>!buildOf(m.build)):list.filter(m=>m.build===f);
function spImg(id,size){
  const s=spById(id);
  return s?.icon?`<img class="spi" src="${esc(s.icon)}" alt="" width="${size}" height="${size}" title="${esc(s.name)}">`
    :`<span class="spi spq" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.5)}px" title="${esc(spName(id))}">?</span>`;
}
function bIcons(b,size){
  const none=`<span class="spi spq" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.5)}px">–</span>`;
  return `<span class="bic">${b&&b.sp.length?b.sp.map(id=>spImg(id,size)).join(''):none+none}</span>`;
}
const bCostume=(b,size)=>b&&(b.costume||b.pic)?`<span class="bcos">${b.pic?`<img src="${esc(b.pic)}" alt="" style="height:${size}px">`:''}${esc(b.costume||'')}</span>`:'';
function cleanBuild(b){
  if(!b||typeof b.char!=='string'||!Array.isArray(b.sp))return null;
  const sp=[...new Set(b.sp.filter(x=>typeof x==='string'&&x))].slice(0,2);
  return {id:bKey(b.char,sp),char:b.char,sp,costume:String(b.costume||'').slice(0,80),pic:okImg(b.pic)?b.pic:'',hide:!!b.hide,at:Number(b.at)||Date.now(),src:b.src==='auto'?'auto':'hand'};
}
function applyBuilds(d){
  d=d||{};
  S.spCustom=Array.isArray(d.spCustom)?d.spCustom.filter(s=>s&&typeof s.id==='string'&&/^x-/.test(s.id)&&s.name).map(s=>({id:s.id,name:String(s.name).slice(0,60)})):[];
  const seen=new Set();S.builds=[];
  for(const b of (Array.isArray(d.builds)?d.builds:[]).map(cleanBuild))if(b&&!seen.has(b.id)){seen.add(b.id);S.builds.push(b)}
  // A match tagged with a build the file doesn't have (lost, or from an older backup): its tag says
  // which character and specials it was, so put the build back.
  let fixed=false;
  for(const m of S.matches){
    if(!m.build||buildOf(m.build))continue;
    const i=m.build.lastIndexOf('|'),rest=m.build.slice(i+1);
    if(i<1){m.build=null;continue}
    const b=cleanBuild({char:m.build.slice(0,i),sp:rest==='none'?[]:rest.split('+'),at:m.at});
    if(b&&b.id===m.build){S.builds.push(b);fixed=true}else m.build=null;
  }
  return fixed;
}
// The build for these two specials (made if it's new). src: 'auto' when read from the game.
function ensureBuild(char,sp,src){
  const id=bKey(char,[...new Set(sp)].slice(0,2));
  let b=buildOf(id);
  if(!b){b=cleanBuild({char,sp,src});S.builds=[...S.builds,b];saveBuilds()}
  else if(b.hide&&src==='auto'){b.hide=false;saveBuilds()}   // seen equipped again: show it again
  return b.id;
}
function setCur(char,id){
  if(!char||(S.cur[char]||null)===(id||null))return false;
  const c={...S.cur};if(id)c[char]=id;else delete c[char];S.cur=c;saveState();return true;
}
// Stats per build for one character's matches (already filtered by mode).
function buildRows(char,list){
  const by=new Map();for(const m of list){const k=buildOf(m.build)?m.build:'none';if(!by.has(k))by.set(k,[]);by.get(k).push(m)}
  const ids=new Set([...charBuilds(char,ui.bHidden).map(b=>b.id),...[...by.keys()].filter(k=>k!=='none'&&(ui.bHidden||!buildOf(k)?.hide))]);
  const cur=curBuild(char);if(cur)ids.add(cur);
  const rows=[...ids].map(id=>({id,b:buildOf(id),ms:by.get(id)||[]})).filter(r=>r.b);
  for(const r of rows)r.a=agg(r.ms);
  const none=by.get('none')||[];
  return {rows,none:none.length?{id:'none',b:null,ms:none,a:agg(none)}:null,hidden:charBuilds(char,true).filter(b=>b.hide).length};
}
const BMET={n:['Matches',a=>a.n,a=>a.n.toLocaleString()],wr:['Win rate',a=>a.n?a.wins/a.n:-1,a=>pct(a.wins,a.n)],kos:['KOs per match',a=>avg(a.kos)??-1,a=>n1(avg(a.kos))],
  dmg:['Damage per match',a=>avg(a.dmg)??-1,a=>nI(avg(a.dmg))],rec:['Teammates recovered per match',a=>avg(a.rec)??-1,a=>nI(avg(a.rec))],surv:['Time survived per match',a=>avg(a.surv)??-1,a=>avg(a.surv)!=null?fmtClock(avg(a.surv)):'–']};
const fewNote=n=>n?`only ${n} ${n===1?'match':'matches'}`:'no matches yet';
function buildsSection(c,list){
  const {rows,none,hidden}=buildRows(c.id,list),cur=curBuild(c.id),[,metOf]=BMET[ui.bsort]||BMET.n;
  // Builds with fewer than BMIN matches show their numbers but rank below the rest: one lucky win
  // shouldn't put a brand-new build at the top.
  rows.sort((x,y)=>(y.a.n>=BMIN)-(x.a.n>=BMIN)||metOf(y.a)-metOf(x.a)||y.a.n-x.a.n||(y.id===cur)-(x.id===cur));
  ui.bcmp=ui.bcmp.filter(id=>rows.some(r=>r.id===id));
  const modeTxt=ui.filter==='All'?'':` in ${ui.filter} matches`;
  let h=`<div class="hsec" id="bSec"><div class="hrow"><div><h3>Builds</h3><p class="lbl">Your results with each pair of special tunings${esc(modeTxt)}. Tick two builds to compare them.</p></div>
    <div class="bctl"><label class="sm mute">Sort by <select id="bSort">${Object.entries(BMET).map(([k,[l]])=>`<option value="${k}"${ui.bsort===k?' selected':''}>${l}</option>`).join('')}</select></label>
    <button class="btn" type="button" data-a="bAdd">Add build</button><button class="btn" type="button" data-a="bTag">Tag past matches</button></div></div>`;
  if(!rows.length&&!none){h+=`<p class="empty">No builds yet. ${auto.detect&&auto.pickBuild!==false?'Open the character select screen in the game and the tracker picks up your special tunings, or a':'A'}dd your build here: the two special tunings you have equipped.</p>`}
  else{
    const td=(r,k)=>`<td class="n">${r.a.n?esc(BMET[k][2](r.a)):'–'}</td>`;
    h+=`<div class="scroll"><table class="stack btab"><thead><tr><th><span class="vh">Compare</span></th><th>Build</th>${['n','wr','kos','dmg','rec','surv'].map(k=>`<th class="n">${{n:'Matches',wr:'Win rate',kos:'KOs',dmg:'Damage',rec:'Recovered',surv:'Survived'}[k]}</th>`).join('')}<th><span class="mute">Edit</span></th></tr></thead><tbody>`;
    for(const r of rows){
      const few=r.a.n<BMIN,on=ui.bcmp.includes(r.id);
      h+=`<tr class="${few?'few':''}${ui.bf.v===r.id?' sel':''}"><td><input type="checkbox" class="bchk" data-bcmp="${esc(r.id)}" ${on?'checked':''} aria-label="Compare ${esc(bLabel(r.b))}"></td>
        <td><button class="bname" type="button" data-bview="${esc(r.id)}" title="Show this build's stats">${bIcons(r.b,62)}<span class="bt"><b>${esc(bLabel(r.b))}</b>${bCostume(r.b,66)}<span class="bchips">${r.id===cur?'<span class="chip" style="color:var(--acc)">Current</span>':''}${r.b.hide?'<span class="chip mute">Hidden</span>':''}${few?`<span class="chip mute">${fewNote(r.a.n)}</span>`:''}</span></span></button></td>
        ${['n','wr','kos','dmg','rec','surv'].map(k=>td(r,k)).join('')}<td><div class="rowb"><button class="link" type="button" data-bedit="${esc(r.id)}">Edit</button></div></td></tr>`;
    }
    if(none)h+=`<tr class="few untag"><td></td><td><button class="bname" type="button" data-bview="none">${bIcons(null,62)}<span class="bt"><b>Not tagged</b><span class="sm mute">Matches from before you set a build. Use "Tag past matches" to sort them.</span></span></button></td>${['n','wr','kos','dmg','rec','surv'].map(k=>td(none,k)).join('')}<td></td></tr>`;
    h+='</tbody></table></div>';
  }
  h+=`<div class="bfoot"><button class="btn pri" type="button" data-a="bCmp" ${ui.bcmp.length===2?'':'disabled'}>Compare${ui.bcmp.length===2?'':ui.bcmp.length?' (tick one more)':''}</button>
    ${hidden?`<button class="link" type="button" data-a="bHidden">${ui.bHidden?'Hide':'Show'} hidden builds (${hidden})</button>`:''}
    <span class="sm mute">A build ranks with the others once it has ${BMIN} matches.</span></div>`;
  if(ui.bShow&&ui.bcmp.length===2)h+=compareTable(ui.bcmp.map(id=>rows.find(r=>r.id===id)));
  return h+'</div>';
}
function compareTable([L,R]){
  const lines=[['Matches',a=>a.n,a=>a.n.toLocaleString(),v=>Math.round(v).toLocaleString(),0],['Win rate',a=>a.n?a.wins/a.n*100:null,a=>pct(a.wins,a.n),v=>Math.round(v)+'%',1],
    ['KOs per match',a=>avg(a.kos),a=>n1(avg(a.kos)),v=>n1(v),1],['Damage per match',a=>avg(a.dmg),a=>nI(avg(a.dmg)),v=>nI(v),1],
    ['Teammates recovered per match',a=>avg(a.rec),a=>nI(avg(a.rec)),v=>nI(v),1],['Time survived per match',a=>avg(a.surv),a=>avg(a.surv)!=null?fmtClock(avg(a.surv)):'–',v=>fmtClock(v),1],
    ['Best KOs',a=>a.bestK,a=>nI(a.bestK),v=>nI(v),1],['Best damage',a=>a.bestD,a=>nI(a.bestD),v=>nI(v),1]];
  const few=[L,R].filter(r=>r.a.n<BMIN);
  return `<div class="bcmp" id="bCmpBox"><h3 style="font-size:24px">Compare builds</h3><div class="scroll"><table class="cmp"><thead><tr><th></th>
    ${[L,R].map(r=>`<th><span class="bhd">${bIcons(r.b,54)}<span>${esc(bLabel(r.b))}${r.b.costume?`<small>${esc(r.b.costume)}</small>`:''}</span></span></th>`).join('')}<th>Difference</th></tr></thead><tbody>
    ${lines.map(([l,val,show,fmt,better])=>{const a=val(L.a),b=val(R.a),both=a!=null&&b!=null&&L.a.n&&R.a.n,d=both?b-a:null;
      const win=better&&both&&Math.abs(d)>1e-9?(d>0?1:0):-1;
      const diff=d==null||Math.abs(d)<1e-9?'–':(d>0?'+':'−')+fmt(Math.abs(d));
      return `<tr><td>${l}</td><td class="n${win===0?' w':''}">${esc(show(L.a))}</td><td class="n${win===1?' w':''}">${esc(show(R.a))}</td><td class="n mute">${esc(diff)}</td></tr>`}).join('')}
    </tbody></table></div><p class="sm mute" style="margin-top:8px">Yellow is the better number. Difference is the right-hand build minus the left-hand one${ui.filter==='All'?'':`, ${esc(ui.filter)} matches only`}.</p>
    ${few.length?`<p class="sm" style="color:var(--acc);margin-top:6px">${few.map(r=>esc(bLabel(r.b))+' has '+fewNote(r.a.n)).join(' and ')}, so ${few.length>1?'their':'its'} numbers can still swing a lot.</p>`:''}</div>`;
}

/* Add or edit a build. Adding: pick the two specials (or none). Editing: only the costume,
   picture and hidden flag change; different specials make a different build. */
let BD=null;
function openBuild(o){
  const c=byId(o.char);if(!c)return;
  const b=buildOf(o.id);
  BD={char:c.id,id:b?b.id:null,sp:b?[...b.sp]:[],none:b?!b.sp.length:false,slot:0,pic:b?b.pic:'',cb:o.cb||null};
  $('#buildH').textContent=b?'Edit build':'Add a build';
  $('#bWho').innerHTML=`${pt(c,40)}<b>${esc(label(c))}</b>${chip(c)}`;
  $('#bSpBox').hidden=!!b;$('#bSpFixed').hidden=!b;
  if(b)$('#bSpFixed').innerHTML=`<span class="fl">Special tunings</span><div class="who">${bIcons(b,68)}<b style="font-size:22px">${esc(bLabel(b))}</b></div><p class="sm mute" style="margin-top:6px">To use different special tunings, add a new build.</p>`;
  $('#bNone').checked=BD.none;$('#bq').value='';
  $('#bCos').value=b?b.costume:'';
  $('#bCosList').innerHTML=[...new Set(S.builds.map(x=>x.costume).filter(Boolean))].sort().map(n=>`<option value="${esc(n)}">`).join('');
  $('#bMakeCur').checked=!b||curBuild(c.id)===b.id;
  $('#bHideRow').hidden=!b;$('#bHide').checked=!!b?.hide;
  $('#bDel').hidden=!b;$('#bErr').textContent='';
  renderBuildSlots();renderBuildPic();open('buildOv');
  if(!b)setTimeout(()=>$('#bq').focus(),30);
}
function renderBuildSlots(){
  if(!BD||BD.id)return;
  $('#bSlots').innerHTML=[0,1].map(i=>{const id=BD.sp[i];return `<button type="button" class="bslot" data-bslot="${i}" aria-pressed="${!BD.none&&BD.slot===i}" ${BD.none?'disabled':''}>
    ${id?spImg(id,64):'<span class="spi spq" style="width:40px;height:40px;font-size:20px">+</span>'}<span><span class="sm mute">Special tuning ${i+1}</span><b>${id?esc(spName(id)):'Pick one below'}</b></span>${id?`<span class="bx" data-bclr="${i}" role="button" aria-label="Clear">×</span>`:''}</button>`}).join('');
  $('#bPickArea').hidden=BD.none;
  const words=$('#bq').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const from=s=>{const c=byId(s.from);return c?label(c):''};
  const all=[...SPX,...S.spCustom],used=new Set(S.builds.flatMap(b=>b.sp));
  // Ones you've used in a build before come first, then A to Z.
  const hit=all.filter(s=>words.every(w=>(s.name+' '+from(s)+' '+(ALIAS[byId(s.from)?.name]||'')).toLowerCase().includes(w)))
    .sort((a,b)=>used.has(b.id)-used.has(a.id)||a.name.localeCompare(b.name));
  const typed=$('#bq').value.trim().slice(0,60);
  const exact=typed&&all.some(s=>s.name.toLowerCase()===typed.toLowerCase());
  $('#bSpl').innerHTML=hit.map(s=>`<button type="button" class="spc" data-bsp="${esc(s.id)}" aria-pressed="${BD.sp.includes(s.id)}">${spImg(s.id,54)}<span><b>${esc(s.name)}</b><span class="sm mute">${esc(from(s)||'Added by you')}</span></span></button>`).join('')+
    (!hit.length?'<p class="sm mute">No special tuning matches that.</p>':'')+
    (typed&&!exact?`<button type="button" class="btn" data-bnew="1">Use "${esc(typed)}" (a special tuning that isn't on the list yet)</button>`:'');
}
function renderBuildPic(){
  $('#bPic').innerHTML=BD.pic?`<div class="bpic"><img src="${esc(BD.pic)}" alt="Costume picture"><div class="rowb" style="justify-content:flex-start"><button class="link" type="button" data-a="bPicPick">Use a different picture</button><button class="link" type="button" data-a="bPicDel">Remove</button></div></div>`
    :`<div class="bpdrop" id="bpdrop"><span class="sm">Press <kbd>Ctrl</kbd>+<kbd>V</kbd> to paste a picture, or drop one here.</span><button class="btn" type="button" data-a="bPicPick">Choose picture</button></div>`;
}
// A costume picture, shrunk to fit 240 x 240.
async function buildPic(file){
  if(!BD||!file||!/^image\//.test(file.type))return;
  if(file.size>25e6)return toast('That picture is too large.');
  const url=URL.createObjectURL(file);
  try{
    const img=await imgFrom(url),k=Math.min(1,240/Math.max(img.naturalWidth,img.naturalHeight));
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.naturalWidth*k));cv.height=Math.max(1,Math.round(img.naturalHeight*k));
    const x=cv.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,cv.width,cv.height);
    let u=cv.toDataURL('image/webp',.86);if(!u.startsWith('data:image/webp'))u=cv.toDataURL('image/png');
    if(!BD)return;BD.pic=u;renderBuildPic();
  }catch(e){toast("That picture couldn't be opened. Try a PNG or JPG.")}
  finally{URL.revokeObjectURL(url)}
}
function saveBuild(){
  if(!BD)return;const err=t=>{$('#bErr').textContent=t};
  const costume=$('#bCos').value.trim().slice(0,80);
  let id=BD.id;
  if(!id){
    const sp=BD.none?[]:BD.sp.filter(Boolean);
    if(!BD.none&&sp.length<2)return err(sp.length?'Pick the second special tuning, or tick "No special tunings set yet".':'Pick the two special tunings you have equipped.');
    id=ensureBuild(BD.char,sp,'hand');
  }
  const b=buildOf(id);b.costume=costume;b.pic=okImg(BD.pic)?BD.pic:'';if(BD.id)b.hide=$('#bHide').checked;
  S.builds=[...S.builds];saveBuilds();
  if($('#bMakeCur').checked)setCur(BD.char,id);else if(curBuild(BD.char)===id)setCur(BD.char,null);
  const cb=BD.cb,was=BD.id;close('buildOv');render();
  toast(was?'Build updated':'Build saved: '+bLabel(b));
  if(cb)cb(id);
}
function deleteBuild(){
  if(!BD?.id)return;
  const b=buildOf(BD.id),tagged=S.matches.filter(m=>m.build===b.id).map(m=>m.id),wasCur=curBuild(b.char)===b.id;
  close('buildOv');
  S.builds=S.builds.filter(x=>x.id!==b.id);
  S.matches=S.matches.map(m=>m.build===b.id?{...m,build:null}:m);
  if(wasCur)setCur(b.char,null);
  if(ui.bf.v===b.id)ui.bf.v='all';
  saveBuilds();saveMatches();render();
  toast(`Build deleted${tagged.length?`. ${tagged.length} ${tagged.length===1?'match is':'matches are'} untagged now`:''}.`,{label:'Undo',fn:()=>{
    S.builds=[...S.builds.filter(x=>x.id!==b.id),b];const ids=new Set(tagged);
    S.matches=S.matches.map(m=>ids.has(m.id)?{...m,build:b.id}:m);if(wasCur)setCur(b.char,b.id);
    saveBuilds();saveMatches();render()}});
}
/* Which build do you have on now? (The tracker sets it by itself when it reads the game.) */
let bpickChar=null;
function openBuildPick(char){
  const c=byId(char);if(!c)return;bpickChar=char;
  const cur=curBuild(char),bs=S.builds.filter(b=>b.char===char&&(!b.hide||b.id===cur));
  $('#bpickH').textContent='Build for '+label(c);
  $('#bpickTip').textContent=auto.detect&&auto.pickBuild!==false?'The tracker picks this up by itself when the game\'s character select screen shows your special tunings. Change it here if it\'s ever wrong.':'New matches as this character get tagged with this build until you change it.';
  $('#bpickList').innerHTML=bs.map(b=>`<button class="card" type="button" data-bcur="${esc(b.id)}" aria-current="${b.id===cur}">${bIcons(b,64)}<span class="ct"><b>${esc(bLabel(b))}</b>${b.costume?`<span class="mute">${esc(b.costume)}</span>`:''}${b.id===cur?'<span class="chip" style="color:var(--acc)">Current</span>':''}</span></button>`).join('')+
    `<button class="card" type="button" data-bcur="" aria-current="${!cur}">${bIcons(null,64)}<span class="ct"><b>No build</b><span class="mute">Don't tag new matches</span></span></button>`;
  open('bpickOv');
}
/* Tag past matches: a build, and the dates you played it. */
let tagChar=null;
const dayStr=t=>{const d=new Date(t);return `${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`};
const dayAt=(s,end)=>{const [y,m,d]=String(s||'').split('-').map(Number);return y?new Date(y,m-1,d,end?23:0,end?59:0,end?59:0,end?999:0).getTime():null};
function openTag(char){
  const c=byId(char);if(!c)return;tagChar=char;
  const bs=S.builds.filter(b=>b.char===char),mine=S.matches.filter(m=>m.char===char);
  if(!bs.length)return toast('Add a build first, then tag your past matches with it.');
  $('#tagH').textContent='Tag past matches: '+label(c);
  const cur=curBuild(char);
  $('#tBuild').innerHTML=bs.map(b=>`<option value="${esc(b.id)}"${b.id===(ui.bf.v!=='all'&&ui.bf.v!=='none'?ui.bf.v:cur)?' selected':''}>${esc(bLabel(b))}${b.costume?' · '+esc(b.costume):''}</option>`).join('')+'<option value="">Not tagged (remove the tag)</option>';
  const un=mine.filter(m=>!buildOf(m.build)),src=(un.length?un:mine);
  $('#tFrom').value=dayStr(src.length?Math.min(...src.map(m=>m.at)):Date.now());$('#tTo').value=dayStr(Date.now());
  $('#tOnly').checked=true;tagCount();open('tagOv');
}
function tagPicks(){
  const from=dayAt($('#tFrom').value),to=dayAt($('#tTo').value,true),only=$('#tOnly').checked,b=$('#tBuild').value||null;
  return {b,list:S.matches.filter(m=>m.char===tagChar&&(from==null||m.at>=from)&&(to==null||m.at<=to)&&(!only||!buildOf(m.build))&&(m.build||null)!==b)};
}
function tagCount(){
  const {b,list}=tagPicks(),n=list.length;
  $('#tCount').textContent=n?`${b?'Tags':'Removes the tag from'} ${n} ${n===1?'match':'matches'}.`:'No matches to change with these dates.';
  $('#tGo').disabled=!n;
}
function tagGo(){
  const {b,list}=tagPicks();if(!list.length)return;
  const old=new Map(list.map(m=>[m.id,m.build||null]));
  S.matches=S.matches.map(m=>old.has(m.id)?{...m,build:b}:m);
  close('tagOv');saveMatches();render();
  toast(`${b?'Tagged':'Untagged'} ${old.size} ${old.size===1?'match':'matches'}.`,{label:'Undo',fn:()=>{S.matches=S.matches.map(m=>old.has(m.id)?{...m,build:old.get(m.id)}:m);saveMatches();render()}});
}
function buildsOff(on){
  S.trackBuilds=!!on;saveState();render();
  toast(on?'Builds are on.':'Builds are off everywhere. Your builds and tags are kept, in case you turn them back on.');
}

/* ---------- views ---------- */
function route(){
  const h=decodeURIComponent(location.hash.slice(1)),was=view+heroId;
  if(h==='heroes'){view='heroes';heroId=null}else if(h.startsWith('hero-')){view='hero';heroId=h.slice(5)}else{view='home';heroId=null}
  $('#vHome').hidden=view!=='home';$('#vHeroes').hidden=view!=='heroes';$('#vHero').hidden=view!=='hero';
  for(const a of document.querySelectorAll('.tabs a'))a.setAttribute('aria-current',a.dataset.view===(view==='hero'?'heroes':view)?'page':'false');
  if(view!=='hero')document.title='My Hero Ultra Rumble Tracker';
  if(was!==view+heroId){ui.heroN=25;window.scrollTo(0,0)}
  render();
}
function render(){renderMatch();if(view==='home'){renderCareer();renderLast()}else if(view==='heroes')renderHeroes();else renderHero(heroId)}

/* ---------- character picker ---------- */
function openPicker(cb,title){pickCb=cb;$('#pickH').textContent=title||'Who are you playing?';$('#q').value='';ui.prole='All';renderPicker();open('pickOv');setTimeout(()=>$('#q').focus(),30)}
function renderPicker(){
  $('#roleSeg').innerHTML=['All',...Object.keys(ROLES)].map(r=>`<button type="button" data-role="${r}" aria-pressed="${ui.prole===r}">${r==='All'?'All':ROLES[r][0]}</button>`).join('');
  const words=$('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const direct=c=>words.every(w=>(c.name+' '+c.alt).toLowerCase().includes(w));
  const list=all().filter(c=>(ui.prole==='All'||c.role===ui.prole)&&words.every(w=>srch(c).includes(w))).sort((a,b)=>words.length?direct(b)-direct(a):0);
  const cur=S.last;
  const card=c=>`<button class="card" type="button" data-id="${esc(c.id)}" aria-current="${c.id===cur}">${pt(c,44)}<span class="ct"><b>${esc(c.name)}</b><span class="mute">${esc(c.alt||'Original')}</span><span>${chip(c)}${c.soon?` <span class="chip" style="color:var(--acc)">${esc(c.soon)}</span>`:''}${c.custom?' <span class="chip mute">Added by you</span>':''}</span></span></button>`;
  let html='';
  if(!words.length&&ui.prole==='All'){
    const rec=[];for(const id of [cur,...[...S.matches].sort((a,b)=>b.at-a.at).map(m=>m.char)])if(id&&!rec.includes(id)&&byId(id))rec.push(id);
    if(rec.length)html+='<span class="ghead">Recent</span>'+rec.slice(0,6).map(id=>card(byId(id))).join('')+'<span class="ghead">Everyone</span>';
  }
  html+=list.map(card).join('');
  $('#cards').innerHTML=list.length?html:'<p class="mute">Nobody matches that. If they\'re new, add them below.</p>';
}

/* ---------- log form ---------- */
const estNote=av=>`No time from a screenshot yet, so this is ${av.src==='char'?'your average for this character':av.src==='all'?'your average match length':'a 10-minute placeholder'}. Add your results screenshot or type the real time.`;
function newId(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function openLog(edit){
  $('#fErr').textContent='';
  if(edit){D={...edit,edit:true,shots:[],filled:{},note:''}}
  else{
    const char=S.last||null,av=avgSecs(char);
    D={id:newId(),char,mode:S.mode,win:null,kos:null,dmg:null,rec:null,secs:Math.round(av.secs),est:true,shots:[],filled:{},note:estNote(av),build:bOn()?curBuild(char):null};
  }
  $('#logH').textContent=D.edit?'Edit match':'Log match';
  fillForm();open('logOv');
}
function openQueued(id){
  const q=(S.queue||[]).find(x=>x.id===id);if(!q)return;
  if(!$('#logOv').hidden)return toast('Finish the match that is open first.');
  openLog();
  D={...D,...q,shots:[],filled:q.filled||{},note:'',fromQueue:q.id,at:q.at};
  fillForm();
  const st=$('#fRead');st.className='note';st.textContent=q.note||'Check the highlighted numbers, then save.';
}
function fillForm(){
  const c=byId(D.char);
  $('#fPt').innerHTML=c?pt(c,44):'';$('#fChar').textContent=c?label(c):'Pick a character';$('#fRole').innerHTML=c?chip(c):'';$('#fChange').textContent=c?'Change':'Pick';
  $('#fRes').className='res'+(D.filled.win?' filled':'');
  $('#fRes').innerHTML=`<button type="button" class="win" data-win="1" aria-pressed="${D.win===true}">Champion</button><button type="button" data-win="0" aria-pressed="${D.win===false}">Not champion</button>`;
  for(const [k,id] of [['kos','#fK'],['dmg','#fD'],['rec','#fH']]){const el=$(id);el.value=D[k]??'';el.classList.toggle('filled',!!D.filled[k])}
  $('#fMin').value=Math.floor(D.secs/60);$('#fSec').value=Math.round(D.secs%60);
  $('#fMode').innerHTML=MODES.map(m=>`<button type="button" data-fmode="${m}" aria-pressed="${(D.mode||'Unranked')===m}">${m}</button>`).join('');
  // Build: this character's builds (a hidden one only if it's this match's), or not tagged.
  $('#fBuildBox').hidden=!bOn()||!D.char;
  if(bOn()&&D.char){
    const bs=S.builds.filter(b=>b.char===D.char&&(!b.hide||b.id===D.build));
    $('#fBuild').innerHTML=`<option value="">Not tagged</option>${bs.map(b=>`<option value="${esc(b.id)}"${b.id===D.build?' selected':''}>${esc(bLabel(b))}${b.costume?' · '+esc(b.costume):''}</option>`).join('')}<option value="+">Add a build…</option>`;
    if(!D.build||!bs.some(b=>b.id===D.build))$('#fBuild').value='';
    $('#fBuildIc').innerHTML=bIcons(buildOf(D.build),54);
  }
  $('#fNote').innerHTML=D.note||'';
  $('#fDel').textContent=D.edit?'Delete this match':'';
  $('#fDel').hidden=!D.edit;
  for(const id of ['#fMin','#fSec'])$(id).classList.toggle('filled',!!D.filled.secs);
  renderShots();
}
function renderShots(){
  const box=$('#fShots');
  for(const img of box.querySelectorAll('img'))URL.revokeObjectURL(img.src);
  $('#shotBox').hidden=false;
  box.innerHTML=D.shots.map((f,i)=>`<div class="shot"><img alt="Screenshot ${i+1}"><button type="button" data-rmshot="${i}" aria-label="Remove screenshot ${i+1}">×</button></div>`).join('')+
    `<button class="btn" type="button" data-a="addshot">${D.shots.length?'Add another':'Add screenshot'}</button>`+
    (D.shots.length?' <button class="link" type="button" data-a="reread">Read again</button>':'');
  box.querySelectorAll('img').forEach((img,i)=>img.src=URL.createObjectURL(D.shots[i]));
  if(!D.shots.length&&!readCtl)$('#fRead').textContent='Paste or drop your results screenshot and the numbers fill in for you.';
}
function readNum(id){const t=$(id).value.trim();if(t==='')return null;const n=Number(t.replace(/,/g,''));return Number.isFinite(n)&&n>=0?Math.round(n):NaN}
function syncForm(){
  if(!D)return;
  for(const [k,id] of [['kos','#fK'],['dmg','#fD'],['rec','#fH']]){const v=readNum(id);D[k]=Number.isNaN(v)?null:v}
  const mi=readNum('#fMin')||0,se=readNum('#fSec')||0;D.secs=(Number.isNaN(mi)?0:mi)*60+(Number.isNaN(se)?0:se);
}
async function saveLog(){
  const err=t=>{$('#fErr').textContent=t};
  if(!D.char)return err('Pick the character you played.');
  if(typeof D.win!=='boolean')return err('Pick whether you were champion.');
  const v={};for(const [k,id,n] of [['kos','#fK','KOs'],['dmg','#fD','Damage'],['rec','#fH','Teammates recovered']]){v[k]=readNum(id);if(Number.isNaN(v[k]))return err(n+' has to be a whole number, 0 or more.')}
  const mi=readNum('#fMin'),se=readNum('#fSec');
  if(Number.isNaN(mi)||Number.isNaN(se)||(se??0)>59)return err('Match time needs whole minutes and 0–59 seconds.');
  const secs=(mi||0)*60+(se||0);
  if(!secs)return err('Match time can\'t be zero.');
  const m={id:D.id,char:D.char,mode:D.mode||'Unranked',win:D.win,kos:v.kos,dmg:v.dmg,rec:v.rec,secs,est:!!D.est,at:D.at||Date.now(),shots:(D.shotsN||0)+D.shots.length,
    build:D.build&&buildOf(D.build)?.char===D.char?D.build:null};
  const i=S.matches.findIndex(x=>x.id===m.id);
  S.matches=i>=0?S.matches.map(x=>x.id===m.id?m:x):[...S.matches,m];
  // A new match logged with a build: that's the build this character has on now.
  if(!D.edit){S.last=m.char;S.mode=m.mode;if(m.build&&bOn())S.cur={...S.cur,[m.char]:m.build};saveState()}
  if(D.fromQueue){S.queue=S.queue.filter(q=>q.id!==D.fromQueue);saveState()}
  const was=D.edit;close('logOv');ui.sel=m.char;render();
  toast(was?'Match updated':'Saved to '+label(byId(m.char)));
  persistMatch(m);
}

/* ---------- screenshots: read on this PC (read.js + ocr.js) ---------- */
const MAXSHOTS=3;
async function addShots(files,opt={}){
  const imgs=[...files].filter(f=>/^image\//.test(f.type));
  if(!imgs.length)return;
  const fresh=$('#logOv').hidden;
  if(fresh)openLog();
  if(opt.auto)D.auto=true;
  if(opt.detect){D.detect=true;if(fresh)D.openedByDetect=true}
  for(const f of imgs){
    if(D.shots.length>=MAXSHOTS){toast(`Up to ${MAXSHOTS} screenshots per match.`);break}
    if(f.size>60*1024*1024){toast('That image is too large. Try a PNG or JPG screenshot.');continue}
    D.shots.push(f);
  }
  renderShots();readShots();
}
async function readOne(file,confirm){
  const bmp=(typeof ImageBitmap!=='undefined'&&file instanceof ImageBitmap)?file:await createImageBitmap(file);
  try{
    const s=await MHURReader.prep(bmp);
    const [battle,support,title]=await API.ocr([s.battle,s.support,s.title]);
    const r=MHURReader.parse({battle,support,title});
    MHURReader.fillZeros(r,{battle:s.rows.battle.length,support:s.rows.support.length});
    if(r.damage!=null&&!r.dmgOk){
      // The damage number and its points didn't agree: look at that row again a few different ways.
      let row=r.battleLines===s.rows.battle.length?s.rows.battle[r.dmgLine]:null;
      if(row==null)for(const i of s.rows.battle){const [t]=await API.ocr([await MHURReader.rowPng(bmp,'battle',i)]);if(/d\s*a\s*m/i.test(t)){row=i;break}}
      if(row!=null)MHURReader.recheckDamage(r,await API.ocr(await MHURReader.rowLooks(bmp,row)));
    }
    if(confirm){
      // Auto-detect only saves on its own when every number matches its points. If confetti hid
      // the points on a row, take a few more looks at just that row.
      for(const [f,ok,line,list,n] of [['kos','kosOk','kosLine','battle',r.battleLines],['survived','survOk','survLine','battle',r.battleLines],['recovered','recOk','recLine','support',r.supportLines]]){
        if(r[f]==null||r[ok]||r.zeroed?.includes(f)||r[line]==null||n!==s.rows[list].length)continue;
        MHURReader.confirmRow(r,f,await API.ocr(await MHURReader.rowLooks(bmp,s.rows[list][r[line]],list)));
      }
    }
    r.rows=s.rows;
    return r;
  }finally{bmp.close?.()}
}
const STAT={kos:'KOs',damage:'damage',recovered:'Teammates Recovered'};
const FIXNOTE={damage:'damage number',kos:'K.O. number',recovered:'Teammates Recovered number',survived:'\u0000'};
async function readShots(){
  if(!D||(!D.shots.length&&!D.live))return;
  readCtl?.abort();const ctl=new AbortController();readCtl=ctl;const myD=D;
  const st=$('#fRead');st.className='';st.innerHTML='Reading your screenshot… <button class="link" type="button" data-a="stopread">Stop</button>';
  try{
    const res=[];
    // Auto-detect only saves on its own when it's sure of every number. A number is sure once
    // one read shows it next to points that match (damage x1.5 rounded down, K.O.s x1000,
    // seconds x3, recovered = points). Confetti can hide a row's points, so it keeps looking.
    // Near: the points were just one digit off (the big points font can turn a 7 into a 1).
    // Fixed: the number was worked out from the points. For Teammates Recovered that proves
    // nothing (any number can be its own points: a misread "43" once beat a clear 430), so those
    // looks count toward the most-read number but never make it sure.
    const OK={damage:'dmgOk',kos:'kosOk',recovered:'recOk',survived:'survOk'};
    const NEAR={damage:'dmgNear',kos:'kosNear',recovered:'recNear',survived:'survNear'};
    const FIX={damage:'dmgFixed',kos:'kosFixed',recovered:'recFixed',survived:'survFixed'};
    const cand={damage:new Map(),kos:new Map(),recovered:new Map(),survived:new Map()};
    const rowAt={};  // where each stat's row is on screen, from any read that lined up
    const noteOne=(f,r)=>{const v=r[f];if(v==null)return;const c=cand[f].get(v)||{n:0,ok:false,near:0,zero:false};c.n++;
      // (1.5.2) a number too big for one match counts as read but can never make itself sure
      if(MHURReader.tooBig(f,v)){}else if(r.zeroed?.includes(f)){c.ok=true;c.zero=true}else if(r[OK[f]]){if(!(f==='recovered'&&r.recFixed))c.ok=true}else if(r[NEAR[f]])c.near++;
      cand[f].set(v,c)};
    const note=r=>{
      for(const f in OK)noteOne(f,r);
      if(r.rows){const b=r.battleLines===r.rows.battle.length,s=r.supportLines===r.rows.support.length;
        for(const [f,line,list,ok] of [['damage','dmgLine','battle',b],['kos','kosLine','battle',b],['survived','survLine','battle',b],['recovered','recLine','support',s]])
          if(ok&&r[line]!=null&&rowAt[f]==null)rowAt[f]=[list,r.rows[list][r[line]]]}
    };
    // Sure: a look showed the number next to points that match exactly, and it was read the same
    // at least twice (two different numbers like that: not sure). A 0 for a row that isn't there
    // needs three looks, and no look that saw a number for it (confetti can hide a row). With no
    // exact match, the number most looks read is sure when at least two of them had points one
    // digit off.
    // A look that saw the row (with matching points) outweighs looks that didn't see it at all:
    // while the rows scroll in, or under the rank stamp, a row can be missed for a moment.
    const sureOf=f=>{const all=[...cand[f]],oks=all.filter(([,c])=>c.ok),seen=oks.filter(([,c])=>!c.zero),ok=seen.length?seen:oks;
      if(ok.length){if(ok.length>1)return null;const [v,c]=ok[0];return (c.zero?c.n>=3&&all.length===1:c.n>=2)?v:null}
      const [top,...rest]=all.filter(([,c])=>!c.zero).sort((a,b)=>b[1].n-a[1].n);if(!top)return null;
      const others=rest.reduce((t,[,c])=>t+c.n,0);
      return top[1].near>=2&&top[1].n>=3&&top[1].n>=2*others?top[0]:null};
    // Not sure: the number most looks read (a 0 only if no look saw the row).
    const mostRead=f=>{const all=[...cand[f]].sort((a,b)=>b[1].n-a[1].n),seen=all.find(([,c])=>!c.zero);
      return seen?{v:seen[0]}:all.length?{v:all[0][0],zero:true}:null};
    const allSure=()=>res.length>=2&&res.some(r=>r.mode)&&Object.keys(OK).every(f=>sureOf(f)!=null);
    const live=myD.live;myD.live=null;
    if(live){
      // Straight from the game window (auto-detect): read each picture while the next one is
      // being taken, and look twice a second until every number is sure (up to 15 seconds).
      // The first two looks read the whole screen; after that only the rows still not sure.
      const t0=Date.now();let bmp=live,next=det.nextFrame(LOOK),kept=1;
      try{
        while(bmp){
          if(ctl.signal.aborted||D!==myD){bmp.close?.();break}
          const need=Object.keys(OK).filter(f=>sureOf(f)==null);
          if(res.length<2||!res.some(r=>r.mode)||need.some(f=>!rowAt[f])){
            if(kept<2){keepShot(bmp,myD);kept++}
            const r=await readOne(bmp,true);res.push(r);note(r);
          }else{
            if(!det.extra){det.extra=true;detLine()}
            try{
              const texts=await API.ocr(await Promise.all(need.map(f=>MHURReader.rowPng(bmp,...rowAt[f]))));
              need.forEach((f,i)=>{const t=texts[i]||'',r=MHURReader.parse(rowAt[f][0]==='battle'?{battle:t,support:'',title:''}:{battle:'',support:t,title:''});noteOne(f,r)});
            }finally{bmp.close?.()}
          }
          if(allSure()||Date.now()-t0>=15000||D!==myD||ctl.signal.aborted)break;
          bmp=await next;next=bmp?det.nextFrame(LOOK):null;
        }
      }finally{next?.then(b=>b?.close?.(),()=>{});fastOff();det.extra=false;detLine()}
      if(ctl.signal.aborted)throw {code:'cancelled'};
      if(D!==myD)return;
    }else{
      for(const f of myD.shots){const r=await readOne(f,myD.detect);res.push(r);note(r);if(ctl.signal.aborted)throw {code:'cancelled'};if(myD.detect&&allSure())break}
      if(myD.detect&&!allSure()){
        // Confetti keeps falling on a win. Keep looking twice a second (up to 15 seconds, while the
        // results screen is up). Each look reads only the rows still not sure, so it's quick.
        const t0=Date.now();det.extra=true;detLine();
        try{
          while(Date.now()-t0<15000&&D===myD&&!ctl.signal.aborted&&!allSure()){
            const bmp=await det.nextFrame();if(!bmp)break;
            const need=Object.keys(OK).filter(f=>sureOf(f)==null);
            if(res.length<2||!res.some(r=>r.mode)||need.some(f=>!rowAt[f])){const r=await readOne(bmp,true);res.push(r);note(r);continue}
            try{
              const texts=await API.ocr(await Promise.all(need.map(f=>MHURReader.rowPng(bmp,...rowAt[f]))));
              need.forEach((f,i)=>{const t=texts[i]||'',r=MHURReader.parse(rowAt[f][0]==='battle'?{battle:t,support:'',title:''}:{battle:'',support:t,title:''});noteOne(f,r)});
            }finally{bmp.close?.()}
          }
        }finally{det.extra=false;detLine()}
        if(ctl.signal.aborted)throw {code:'cancelled'};
        if(D!==myD)return;
      }
    }
    if(D!==myD)return;
    syncForm();
    // A number read off the screen beats a 0 filled in because a row was missing.
    // When pictures disagree (confetti over a digit), go with the number most of them agree on.
    const pick=k=>{const n=new Map();for(const r of res){if(r[k]==null||r.zeroed?.includes(k))continue;const key=JSON.stringify(r[k]);n.set(key,(n.get(key)||0)+1+(k==='damage'&&r.dmgOk?.5:0))}
      if(n.size)return {v:JSON.parse([...n.entries()].sort((a,b)=>b[1]-a[1])[0][0])};for(const r of res)if(r[k]!=null)return {v:r[k],zero:true};return null};
    const val=k=>{if(!myD.detect)return pick(k);const v=sureOf(k);return v!=null?{v}:mostRead(k)};
    const found=res.some(r=>r.found);let got=0;const bits=[];
    if(myD.detect&&found){
      // Same numbers as a match auto-detect just read, or one saved in the last 30 minutes:
      // it's the same results screen seen again (say, after a look at the Missions tab), so skip it.
      const sig=[val('kos')?.v,val('damage')?.v,val('recovered')?.v,val('survived')?.v].join('|'),now=Date.now();
      const dup=(sig===det.lastSig&&now-det.lastSigAt<30*60e3)||[...S.matches,...(S.queue||[])].some(m=>now-(m.at||0)<30*60e3&&[m.kos,m.dmg,m.rec,m.secs].join('|')===sig);
      if(dup){if(myD.openedByDetect)close('logOv');else{st.className='mute';st.textContent='These are the same results as a match you already have, so nothing was filled in.'}return}
      det.lastSig=sig;det.lastSigAt=now;
    }
    if(found){
      const champ=res.some(r=>r.champion===true)?true:res.some(r=>r.champion===false)?false:null;
      if(champ!=null){D.win=champ;D.filled.win=true;got++}
      const missing=[],zeroed=[];
      for(const [k,f] of [['kos','kos'],['damage','dmg'],['recovered','rec']]){const p=val(k);if(p){D[f]=p.v;D.filled[f]=true;got++;if(p.zero)zeroed.push(k)}else missing.push(k)}
      const mode=pick('mode')?.v;if(mode&&!myD.edit)D.mode=mode;
      const sv=val('survived')?.v;if(sv>0&&sv<3*3600){D.secs=sv;D.est=false;D.note='';D.filled.secs=true}
      bits.push('Filled in from your screenshot. Check the highlighted numbers, then save.');
      let check;
      if(myD.detect){
        // Only mention numbers it actually went with, and name the ones it couldn't confirm.
        const used={};for(const f in OK)used[f]=val(f)?.v;
        for(const n of new Set(res.flatMap(r=>Object.keys(FIX).filter(f=>r[FIX[f]]&&r[f]===used[f]&&!res.some(o=>o[OK[f]]&&!o[FIX[f]]&&o[f]===used[f])).map(f=>r.notes.find(n=>n.includes(FIXNOTE[f])))).filter(Boolean)))bits.push(n);
        check=['kos','damage','recovered','survived'].filter(f=>used[f]!=null&&sureOf(f)==null).map(f=>({kos:'KOs',damage:'damage',recovered:'Teammates recovered',survived:'match time'}[f]));
      }else{
        for(const n of new Set(res.flatMap(r=>r.notes)))bits.push(n);
        check=[...new Set(res.flatMap(r=>r.check))].map(k=>({kos:'KOs',dmg:'damage',rec:'Teammates recovered',surv:'match time'}[k])).filter(Boolean);
      }
      const big=[['kos','KOs'],['dmg','damage'],['rec','Teammates recovered']].filter(([k])=>MHURReader.tooBig({kos:'kos',dmg:'damage',rec:'recovered'}[k],D[k])).map(([,n])=>n);
      if(big.length)bits.push('The '+big.join(' and ')+' number looks too big for one match, so it wasn\'t saved by itself.');
      if(check.length)bits.push('Double-check '+(check.length>1?check.slice(0,-1).join(', ')+' and '+check[check.length-1]:check[0])+': the screenshot was hard to read there.');
      if(zeroed.length)bits.push('No '+zeroed.map(k=>({kos:'K.O.',recovered:'Teammates Recovered'}[k])).join(' or ')+' row on your results, so '+(zeroed.length>1?'both are':"it's")+' set to 0.');
      if(missing.length)bits.push("Couldn't see "+missing.map(k=>STAT[k]).join(' or ')+'. The list may have scrolled, so type it in.');
    }else bits.push("Couldn't find the stats in that image. Use a full-screen screenshot of the results screen's Rating tab (Steam's F12 or Win+Print Screen), or type them in.");
    fillForm();
    st.className=got?'note':'mute';st.textContent=bits.join(' ');
    if(myD.detect&&myD.openedByDetect){
      // Sure about everything: save quietly (no notification). Not sure: put it on the to-check
      // list, notify once and flash the taskbar icon. Either way, the game isn't interrupted.
      if(auto.autoSave!==false&&D.char&&typeof D.win==='boolean'&&allSure()){saveLog();return}
      if(auto.autoSave!==false){
        syncForm();
        const q={id:D.id,char:D.char,mode:D.mode,win:D.win,kos:D.kos,dmg:D.dmg,rec:D.rec,secs:D.secs,est:D.est,at:Date.now(),filled:D.filled,note:st.textContent,build:D.build||null};
        S.queue=[...(S.queue||[]),q];saveState();close('logOv');
        notify(`A match needs checking: ${label(byId(q.char))} · ${q.kos??'?'} KOs · ${q.dmg!=null?q.dmg.toLocaleString():'?'} damage. Open the tracker to check it.`);
        API.attention?.(true).catch(()=>{});
        return;
      }
    }
    if(myD.auto)notify(got?`${myD.detect?'Results read. ':''}${label(byId(D.char))}: ${D.win===true?'Champion':D.win===false?'Not champion':'result unclear'} · ${D.kos??'?'} KOs · ${D.dmg!=null?D.dmg.toLocaleString():'?'} damage${D.est?'':' · '+fmtClock(D.secs)}. Open the tracker to check and save.`:"Couldn't read stats from that screenshot. Open the tracker to enter them.");
  }catch(e){
    if(D!==myD)return;
    if(e?.code==='cancelled'){st.textContent='Stopped. Enter the numbers by hand, or choose Read again.';st.className='mute';return}
    console.error(e);
    if(myD.auto)notify("Couldn't read that screenshot. Open the tracker to enter your stats.");
    st.textContent="The screenshot reader hit a problem ("+(e?.message||'unknown error').slice(0,120)+"). Choose Read again, or type the numbers in.";
    st.className='mute';
  }finally{if(readCtl===ctl)readCtl=null}
}
function updateDrop(){
  $('#dropTxt').innerHTML='Press <kbd>Ctrl</kbd>+<kbd>V</kbd> to paste it, or drop it here. Reading it fills in your stats and match time for you to check.';
}

/* ---------- overlays, toast ---------- */
const anyOpen=()=>[...document.querySelectorAll('.ov')].some(o=>!o.hidden);
function open(id){if(!anyOpen())lastFocus=document.activeElement;$('#'+id).hidden=false;$('#'+id).querySelector('.x')?.focus()}
function close(id){
  $('#'+id).hidden=true;
  if(id==='logOv'){readCtl?.abort();readCtl=null;for(const img of $('#fShots').querySelectorAll('img'))URL.revokeObjectURL(img.src);$('#fShots').innerHTML='';D=null;renderMatch();if(det.pending){const f=det.pending;det.pending=null;setTimeout(()=>addShots(f,{auto:true,detect:true}),300)}}
  if(id==='pickOv')pickCb=null;
  if(id==='buildOv')BD=null;
  if(id==='bpickOv')bpickChar=null;
  if(id==='cropOv'){CR=null;cropId=null}
  if(id==='shareOv'){shareGen++;const img=$('#shImg');if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);img.removeAttribute('src');shareBlob=null}
  if(!anyOpen()&&lastFocus?.isConnected)lastFocus.focus();
}

/* ---------- portraits ---------- */
const VP=280;let CR=null,cropId=null,drag=null;
function savePortrait(id,url,quiet){
  S.portraits={...S.portraits,[id]:url};
  if(!quiet){render();if(!$('#pickOv').hidden)renderPicker()}
  return savePortraits();
}
function removePortrait(id){
  const p={...S.portraits};
  if(own(id))delete p[id];     // your picture goes (or a hidden built-in one comes back)
  else if(DEF[id])p[id]='';    // hide the built-in picture
  S.portraits=p;render();if(!$('#pickOv').hidden)renderPicker();
  return savePortraits();
}
function portraitUndo(id){const had=own(id),old=S.portraits[id];return()=>{const p={...S.portraits};if(had)p[id]=old;else delete p[id];S.portraits=p;render();savePortraits()}}
function exportPortrait(cv){
  let url=cv.toDataURL('image/webp',.88);
  if(!url.startsWith('data:image/webp'))url=cv.toDataURL('image/png');
  else if(url.length>300000)url=cv.toDataURL('image/webp',.72);
  return url;
}
const imgFrom=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
function setCropImage(img){
  if(!cropId)return;
  CR={img,base:Math.max(VP/img.naturalWidth,VP/img.naturalHeight),zoom:1,ox:0,oy:0};
  $('#cdrop').hidden=true;$('#cv').hidden=false;$('#cZoom').value=1;$('#cZoom').disabled=false;$('#cSave').disabled=false;$('#cOther').hidden=false;
  $('#cHelp').textContent='Drag the picture to frame the face. The slider (or mouse wheel) zooms in, or out to fit the whole character.';
  drawCrop($('#cv'),560);$('#cv').focus();
}
async function openCrop(id){
  const c=byId(id);if(!c)return;cropId=id;CR=null;$('#cv').style.setProperty('--rc',ROLES[c.role]?.[1]||'#56607a');
  $('#cropH').textContent='Portrait: '+label(c);
  $('#cv').hidden=true;$('#cdrop').hidden=false;$('#cZoom').value=1;$('#cZoom').disabled=true;$('#cSave').disabled=true;$('#cOther').hidden=true;
  $('#cHelp').textContent='Once the picture is in, drag it to frame the face and use the slider to zoom. The colored frame shows the role border it will have.';
  $('#cDel').hidden=!portraitOf(id)&&!(own(id)&&DEF[id]);
  $('#cDel').textContent=own(id)&&DEF[id]?(S.portraits[id]?'Go back to the original picture':'Bring back the original picture'):'Remove this portrait';
  const sibs=all().filter(x=>x.name===c.name&&x.id!==id);
  $('#cShare').textContent=sibs.length?`${c.name}'s other battle styles will use this picture too, unless you give them their own.`:'';
  open('cropOv');
  const cur=portraitOf(id);
  if(cur){try{const img=await imgFrom(cur);if(cropId===id&&!CR)setCropImage(img)}catch(e){}}
}
function loadCrop(file){
  if(!file||!/^image\//.test(file.type))return;
  if(file.size>25e6)return toast('That picture is too large.');
  const url=URL.createObjectURL(file);
  imgFrom(url).then(img=>{URL.revokeObjectURL(url);setCropImage(img)},()=>{URL.revokeObjectURL(url);toast("That picture couldn't be opened. Try a PNG or JPG.")});
}
function clampCrop(){const s=CR.base*CR.zoom,mx=Math.abs(CR.img.naturalWidth*s-VP)/2,my=Math.abs(CR.img.naturalHeight*s-VP)/2;CR.ox=Math.min(mx,Math.max(-mx,CR.ox));CR.oy=Math.min(my,Math.max(-my,CR.oy))}
function drawCrop(cv,size){
  const k=size/VP,s=CR.base*CR.zoom*k,w=CR.img.naturalWidth*s,h=CR.img.naturalHeight*s,x=cv.getContext('2d');
  x.clearRect(0,0,size,size);x.imageSmoothingQuality='high';
  x.drawImage(CR.img,size/2+CR.ox*k-w/2,size/2+CR.oy*k-h/2,w,h);
}
function setZoom(z){if(!CR)return;CR.zoom=Math.min(6,Math.max(.4,z));$('#cZoom').value=CR.zoom;clampCrop();drawCrop($('#cv'),560)}
$('#cv').addEventListener('pointerdown',e=>{if(!CR)return;drag={x:e.clientX,y:e.clientY};$('#cv').setPointerCapture(e.pointerId)});
$('#cv').addEventListener('pointermove',e=>{if(!drag||!CR)return;const f=VP/$('#cv').getBoundingClientRect().width;CR.ox+=(e.clientX-drag.x)*f;CR.oy+=(e.clientY-drag.y)*f;drag={x:e.clientX,y:e.clientY};clampCrop();drawCrop($('#cv'),560)});
for(const ev of ['pointerup','pointercancel'])$('#cv').addEventListener(ev,()=>{drag=null});
$('#cv').addEventListener('wheel',e=>{if(!CR)return;e.preventDefault();setZoom(CR.zoom*(e.deltaY<0?1.08:1/1.08))},{passive:false});
$('#cv').addEventListener('keydown',e=>{if(!CR)return;const m={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
  if(m){e.preventDefault();CR.ox+=m[0];CR.oy+=m[1];clampCrop();drawCrop($('#cv'),560)}else if(e.key==='+'||e.key==='=')setZoom(CR.zoom*1.08);else if(e.key==='-')setZoom(CR.zoom/1.08)});
$('#cZoom').addEventListener('input',e=>setZoom(+e.target.value));
$('#cFile').onchange=e=>{loadCrop(e.target.files[0]);e.target.value=''};
$('#cSave').onclick=()=>{
  if(!CR||!cropId)return;
  const out=document.createElement('canvas');out.width=out.height=320;drawCrop(out,320);
  const id=cropId;close('cropOv');savePortrait(id,exportPortrait(out));toast('Portrait saved for '+label(byId(id)));
};
$('#cDel').onclick=()=>{const id=cropId,undo=portraitUndo(id);close('cropOv');removePortrait(id);toast(portraitOf(id)&&DEF[id]&&!own(id)?'Back to the original picture':'Portrait removed',{label:'Undo',fn:undo})};
/* ---------- share card ---------- */
const NAMEK='rumble-career-share-name';let shareBlob=null,shTimer=null,shareGen=0;
function rr(x,X,Y,W,H,R){x.beginPath();x.roundRect?x.roundRect(X,Y,W,H,R):x.rect(X,Y,W,H)}
function fitText(x,t,maxW,weight,size,min,fam){let s=size;for(;s>min;s-=2){x.font=`${weight} ${s}px ${fam}`;if(x.measureText(t).width<=maxW)return s}x.font=`${weight} ${min}px ${fam}`;while(t.length>1&&x.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t}
async function drawCard(id,player){
  const fonts=['400 80px "Lilita One"','400 80px Bangers','700 20px Barlow','600 20px Barlow','500 20px Barlow'];
  await Promise.all(fonts.map(f=>document.fonts.load(f))).catch(()=>{});
  const c=byId(id),byMode=S.matches.filter(m=>m.char===id&&(ui.filter==='All'||(m.mode||'Unranked')===ui.filter));
  // Builds: the card shows the build picked in the Build menu (and only its matches), or with
  // "All builds" the build you've used most (most matches; a tie goes to the more recent one).
  const bf=bOn()&&ui.bf.char===id?ui.bf.v:'all',list=inBuild(byMode,bf),a=agg(list);
  let bline=null;
  if(bOn()){
    if(bf==='none')bline={lab:'Matches without a build',b:null};
    else if(bf!=='all')bline={lab:'Build',b:buildOf(bf)};
    else{const n=new Map(),last=new Map();for(const m of list)if(buildOf(m.build)){n.set(m.build,(n.get(m.build)||0)+1);last.set(m.build,Math.max(last.get(m.build)||0,m.at||0))}
      const top=[...n].sort((p,q)=>q[1]-p[1]||last.get(q[0])-last.get(p[0]))[0];
      if(top)bline={lab:'Most used build',b:buildOf(top[0])}}
  }
  const DW=document.fonts.check('400 20px "Lilita One"')?400:800,SC=2,W=1200,H=675,cv=document.createElement('canvas');cv.width=W*SC;cv.height=H*SC;
  const x=cv.getContext('2d');x.scale(SC,SC);
  const role=ROLES[c.role]||['Unknown','#a7afc0'],rc=getComputedStyle(document.documentElement).getPropertyValue({A:'--as',S:'--st',R:'--ra',T:'--te',P:'--su'}[c.role]||'--mute').trim()||'#a7afc0';
  const D='"Lilita One", "Arial Black", Impact, sans-serif',B='Barlow, system-ui, sans-serif',INK='#eef1f7',MUTE='#a7afc0',ACC='#ffcf2e';
  x.fillStyle='#0f121a';x.fillRect(0,0,W,H);
  x.globalAlpha=.13;x.fillStyle=rc;x.fillRect(0,0,400,H);x.globalAlpha=1;
  x.fillStyle=rc;x.fillRect(400,0,4,H);
  // portrait
  const PX=60,PY=60,PS=280,inf=ptInfo(c);
  rr(x,PX,PY,PS,PS,62);x.save();x.clip();x.fillStyle='#1f2433';x.fillRect(PX,PY,PS,PS);x.globalAlpha=.16;x.fillStyle=rc;x.fillRect(PX,PY,PS,PS);x.globalAlpha=1;
  if(inf){try{const img=await imgFrom(inf.src);x.drawImage(img,PX,PY,PS,PS)}catch(e){}}
  else{x.fillStyle=rc;x.font=`${DW} 120px ${D}`;x.textAlign='center';x.textBaseline='middle';x.fillText(initials(c),PX+PS/2,PY+PS/2+6);x.textAlign='left';x.textBaseline='alphabetic'}
  x.restore();rr(x,PX+6,PY+6,PS-12,PS-12,56);x.lineWidth=12;x.strokeStyle=rc;x.stroke();
  // role pill + style
  x.font=`700 18px ${B}`;const pw=x.measureText(role[0]).width+28;rr(x,PX,380,pw,34,17);x.lineWidth=2;x.strokeStyle=rc;x.stroke();x.fillStyle=rc;x.fillText(role[0],PX+14,403);
  // Style and side next to the pill when they fit; long style names (like Thousand-Hand Break)
  // go on their own lines under it, so nothing runs into the divider at x=400.
  x.fillStyle=MUTE;x.font=`500 18px ${B}`;
  const sub=[c.alt||'Original',c.side==='V'?'Villain':c.side==='H'?'Hero':''].filter(Boolean).join(' · '),EDGE=372;
  if(PX+pw+12+x.measureText(sub).width<=EDGE)x.fillText(sub,PX+pw+12,403);
  else{
    const words=sub.split(' '),lines=[];let cur='';
    for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width<=EDGE-PX||!cur)cur=t;else{lines.push(cur);cur=w}}
    if(cur)lines.push(cur);
    lines.slice(0,2).forEach((l,i)=>{let t=l;if(i===1&&lines.length>2)t+='…';while(x.measureText(t).width>EDGE-PX&&t.length>1)t=t.slice(0,-2)+'…';x.fillText(t,PX,446+i*24)});
  }
  if(player){x.fillStyle=MUTE;x.font=`500 18px ${B}`;x.fillText('Played by',PX,500);const t=fitText(x,player,300,DW,40,22,D);x.fillStyle=INK;x.font=typeof t==='number'?`${DW} ${t}px ${D}`:x.font;x.fillText(typeof t==='number'?player:t+'…',PX,544)}
  x.fillStyle=INK;x.font=`${DW} 19px ${D}`;x.fillText('My Hero Ultra Rumble Tracker',PX,610);
  x.fillStyle=MUTE;x.font=`500 15px ${B}`;x.fillText('Unofficial fan tool · '+new Date().toLocaleDateString([],{month:'long',day:'numeric',year:'numeric'}),PX,634);
  // name + mode
  const RX=448,RW=692;
  const BG=document.fonts.check('400 20px Bangers'),NF=BG?'Bangers, Impact, sans-serif':D,NW=BG?400:DW,nm=c.name.toUpperCase();
  try{x.letterSpacing=BG?'2px':'0px'}catch(_){}
  let ns=74;x.font=`${NW} ${ns}px ${NF}`;while(ns>38&&x.measureText(nm).width>RW-14){ns-=2;x.font=`${NW} ${ns}px ${NF}`}
  const NY=132;
  x.font=`${NW} ${ns}px ${NF}`;try{x.letterSpacing=BG?'2px':'0px'}catch(_){}
  x.fillStyle='#000';x.fillText(nm,RX+9,NY+9);x.fillStyle=ACC;x.fillText(nm,RX+7,NY+7);
  x.lineJoin='round';x.lineWidth=6;x.strokeStyle='#000';x.strokeText(nm,RX,NY);x.fillStyle='#fff';x.fillText(nm,RX,NY);
  try{x.letterSpacing='0px'}catch(_){}
  x.fillStyle=MUTE;x.font=`600 20px ${B}`;x.fillText(ui.filter==='All'?'All modes':ui.filter+' matches',RX,164);
  if(bline){
    // "Most used build  [icon][icon] Bunny Hop + Hyper Regeneration · costume". Too long: the
    // costume goes first, then the text gets a little smaller, then the name is cut.
    const b=bline.b,name=b?bLabel(b):'',IS=58,icons=b?b.sp:[];
    let extra=b?.costume?' · '+b.costume:'',fs=24;
    const width=()=>{x.font=`600 ${fs}px ${B}`;let w=x.measureText(bline.lab+'  ').width+icons.length*(IS+6)+(icons.length?6:0);x.font=`700 ${fs}px ${B}`;w+=x.measureText(name).width;x.font=`500 ${fs}px ${B}`;return w+x.measureText(extra).width};
    if(width()>RW&&b?.costume)extra='';
    while(fs>16&&width()>RW)fs--;
    let bx=RX,by=226;x.fillStyle=MUTE;x.font=`600 ${fs}px ${B}`;x.fillText(bline.lab,bx,by);bx+=x.measureText(bline.lab+'  ').width;
    for(const sid of icons){const sp=spById(sid);let ok=false;
      if(sp?.icon)try{x.drawImage(await imgFrom(sp.icon),bx,by-IS+20,IS,IS);ok=true}catch(e){}
      if(!ok){rr(x,bx,by-IS+20,IS,IS,12);x.fillStyle='#3b4152';x.fill();x.fillStyle=MUTE;x.font=`700 26px ${B}`;x.fillText('?',bx+21,by)}
      bx+=IS+6}
    if(icons.length)bx+=6;
    x.font=`500 ${fs}px ${B}`;const ew=x.measureText(extra).width;
    let nm=name;x.font=`700 ${fs}px ${B}`;while(nm.length>4&&x.measureText(nm).width>RX+RW-bx-ew)nm=nm.slice(0,-2);if(nm!==name)nm=nm.trimEnd()+'…';
    x.fillStyle=INK;x.fillText(nm,bx,by);bx+=x.measureText(nm).width;
    if(extra){x.fillStyle=MUTE;x.font=`500 ${fs}px ${B}`;x.fillText(extra,bx,by)}
  }
  const SH=bline?44:0;   // everything below moves down a little to make room for the build line
  // headline numbers
  const head=[[fmtDur(a.secs),'Time played',ACC],[avg(a.surv)!=null?fmtClock(avg(a.surv)):'–','Survived per match',INK],[pct(a.wins,a.n),'Win rate',INK],[String(a.n),a.n===1?'Match':'Matches',INK]];
  // each column is as wide as its number or its label, whichever is wider
  const colW=(v,l)=>{x.font=`${DW} ${hs}px ${D}`;const vw=x.measureText(v).width;x.font=`500 18px ${B}`;return Math.max(vw,x.measureText(l).width,100)};
  let hs=72,gap=48;const tw=()=>head.reduce((t,[v,l])=>t+colW(v,l),0)+gap*(head.length-1);while(hs>40&&tw()>RW){hs-=4;if(gap>30)gap-=4}
  let hx=RX;for(const [v,l,col] of head){const w=colW(v,l);x.fillStyle=col;x.font=`${DW} ${hs}px ${D}`;x.fillText(v,hx,262+SH);x.fillStyle=MUTE;x.font=`500 18px ${B}`;x.fillText(l,hx,292+SH);hx+=w+gap}
  // stat grid
  const cells=[[nI(a.wins),'Champion wins'],[n1(avg(a.kos)),'KOs per match'],[nI(a.bestK),'Best KOs'],[nI(a.kos[1]?a.kos[0]:null),'Total KOs'],[nI(avg(a.dmg)),'Damage per match'],[nI(a.bestD),'Best damage'],[nI(avg(a.rec)),'Teammates recovered\nper match'],[nI(a.rec[1]?a.rec[0]:null),'Teammates recovered\ntotal']];
  rr(x,RX-20,326+SH,RW+52,230-SH/2,18);x.fillStyle='#171b26';x.fill();
  cells.forEach(([v,l],i)=>{const cx=RX+(i%4)*((RW+16)/4),cy=(i<4?392:490)+SH*(i<4?1:.5);x.fillStyle=INK;x.font=`${DW} 42px ${D}`;x.fillText(v,cx,cy);x.fillStyle=MUTE;x.font=`500 15px ${B}`;l.split('\n').forEach((t,j)=>x.fillText(t,cx,cy+26+j*18))});
  // last 20
  const recent=[...list].sort((p,q)=>p.at-q.at).slice(-20);
  x.fillStyle=MUTE;x.font=`500 16px ${B}`;x.fillText(`Last ${recent.length} · yellow = champion`,RX,592+SH/2);
  recent.forEach((m,i)=>{rr(x,RX+i*26,606+SH/2,20,20,5);x.fillStyle=m.win?ACC:'#3a4258';x.fill()});
  return cv;
}
async function redrawShare(){
  const gen=++shareGen,cv=await drawCard(heroId,$('#shName').value.trim());
  cv.toBlob(b=>{if(gen!==shareGen||!b)return;shareBlob=b;const img=$('#shImg');if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(b)},'image/png');
}
function openShare(){
  const c=byId(heroId);if(!c)return;
  try{$('#shName').value=localStorage.getItem(NAMEK)||''}catch(e){}
  const bf=bOn()&&ui.bf.char===c.id?ui.bf.v:'all',bt=bf==='all'?'':bf==='none'?', matches without a build only':', '+bLabel(buildOf(bf))+' only';
  $('#shNote').textContent=`Shows ${ui.filter==='All'?'all modes':ui.filter+' matches only'}${bt}. Switch the mode${bOn()?' or build':''} on ${c.name}'s page to make a different card.`;
  shareBlob=null;$('#shImg').removeAttribute('src');
  open('shareOv');redrawShare();
}
$('#shName').addEventListener('input',()=>{try{localStorage.setItem(NAMEK,$('#shName').value.trim())}catch(e){}clearTimeout(shTimer);shTimer=setTimeout(redrawShare,250)});
const blobBytes=async b=>new Uint8Array(await b.arrayBuffer());
$('#shCopy').onclick=async()=>{
  if(!shareBlob)return;
  try{await API.copyImage(await blobBytes(shareBlob));toast('Card copied. Paste it into Discord, Reddit or anywhere.')}
  catch(e){toast("Couldn't copy the card. Use Save image instead.")}
};
$('#shSave').onclick=async()=>{
  if(!shareBlob)return;const c=byId(heroId);
  try{
    const f=await API.saveFile({name:label(c).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-stats.png',data:await blobBytes(shareBlob),filters:[{name:'PNG image',extensions:['png']}]});
    if(f)toast('Card saved.',{label:'Show in folder',fn:()=>API.showFile(f)});
  }catch(e){toast("Couldn't save the card ("+(e?.message||'error')+').')}
};
let tT;
function toast(msg,act){
  const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>`+(act?`<button class="link" type="button" id="tAct">${esc(act.label)}</button>`:'');
  t.hidden=false;if(act)$('#tAct').onclick=()=>{t.hidden=true;act.fn()};
  clearTimeout(tT);tT=setTimeout(()=>{t.hidden=true},act?8000:3800);
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const clr=e.target.closest('[data-bclr]');
  if(clr&&BD){BD.sp.splice(+clr.dataset.bclr,1);BD.slot=Math.min(BD.sp.length,1);return renderBuildSlots()}
  const b=e.target.closest('button,[data-close]');
  if(!b){const ov=e.target.classList?.contains('ov')?e.target:null;if(ov)close(ov.id);return}
  const d=b.dataset;
  if(d.close)return close(d.close);
  if(d.a)return act(d.a);
  if(d.id&&pickCb){const cb=pickCb;close('pickOv');return cb(d.id)}
  if(d.role){ui.prole=d.role;return renderPicker()}
  if(d.mode){ui.filter=d.mode;return render()}
  if(d.hrole){ui.hrole=d.hrole;return renderHeroes()}
  if(d.sel){ui.sel=d.sel;renderCareer();if(innerWidth<900)$('#det').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(d.edit){const m=S.matches.find(x=>x.id===d.edit);if(m)openLog({...m,shotsN:m.shots||0});return}
  if(d.del)return delMatch(d.del);
  if(d.win){D.win=d.win==='1';delete D.filled.win;syncForm();return fillForm()}
  if(d.fmode){D.mode=d.fmode;syncForm();return fillForm()}
  if(d.rmshot!=null){readCtl?.abort();D.shots.splice(+d.rmshot,1);return renderShots()}
  // builds
  if(d.bslot!=null&&BD){BD.slot=+d.bslot;renderBuildSlots();return $('#bq').focus()}
  if((d.bsp||d.bnew)&&BD){
    let id=d.bsp;
    if(d.bnew){const name=$('#bq').value.trim().slice(0,60);if(!name)return;id='x-'+slug(name);if(!spById(id)){S.spCustom=[...S.spCustom,{id,name}];saveBuilds()}}
    const at=BD.sp.indexOf(id);
    if(at>=0)BD.sp.splice(at,1);                       // tapping a picked one takes it out again
    else{BD.sp[Math.min(BD.slot,BD.sp.length)]=id;BD.sp=BD.sp.filter(Boolean).slice(0,2)}
    BD.slot=Math.min(BD.sp.length,1);$('#bq').value='';renderBuildSlots();return $('#bq').focus();
  }
  if(d.bview){ui.bf.v=d.bview;render();$('#heroBox .hrow')?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(d.bedit)return openBuild({char:heroId,id:d.bedit});
  if(d.bcur!=null&&bpickChar){const ch=bpickChar;close('bpickOv');setCur(ch,d.bcur||null);render();toast(d.bcur?'Build set: '+bLabel(buildOf(d.bcur)):'No build: new matches won\'t be tagged.');return}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='bFil'){ui.bf.v=t.value;return render()}
  if(t.id==='bSort'){ui.bsort=t.value;return render()}
  if(t.dataset.bcmp){
    // Up to two ticked (a third replaces the oldest). Only the boxes and the Compare button change,
    // so the page doesn't jump and the box you ticked keeps its focus.
    const id=t.dataset.bcmp;ui.bcmp=t.checked?[...ui.bcmp.filter(x=>x!==id),id].slice(-2):ui.bcmp.filter(x=>x!==id);ui.bShow=false;
    for(const c of document.querySelectorAll('.bchk'))c.checked=ui.bcmp.includes(c.dataset.bcmp);
    const btn=$('[data-a=bCmp]');if(btn){btn.disabled=ui.bcmp.length!==2;btn.textContent='Compare'+(ui.bcmp.length===1?' (tick one more)':'')}
    $('#bCmpBox')?.remove();return;
  }
  if(t.id==='bNone'&&BD){BD.none=t.checked;return renderBuildSlots()}
  if(/^(tBuild|tFrom|tTo|tOnly)$/.test(t.id))return tagCount();
  if(t.id==='bPicFile'){buildPic(t.files[0]);t.value=''}
});
$('#bq').addEventListener('input',renderBuildSlots);
$('#bq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const f=$('#bSpl [data-bsp],#bSpl [data-bnew]');if(f&&$('#bq').value.trim())f.click()}});
$('#bSave').onclick=saveBuild;
$('#bDel').onclick=deleteBuild;
$('#tGo').onclick=tagGo;
function act(a){
  if(/^upd/.test(a))return updAct(a);
  if(a==='manual')openLog();
  else if(a==='addshot')$('#file').click();
  else if(a==='reread')readShots();
  else if(a==='stopread')readCtl?.abort();
  else if(/^(autoOn|autoOff|autoDir|autoSteam|autoWin|autoPick)$/.test(a))autoAct(a);
  else if(/^det/.test(a))detAct(a);
  else if(a.startsWith('qOpen:'))openQueued(a.slice(6));
  else if(a.startsWith('qDrop:')){S.queue=S.queue.filter(q=>q.id!==a.slice(6));saveState();renderQueue();toast('Removed that match.')}
  else if(a==='clearGo')clearAll();
  else if(a==='clearCsv')$('#bakBtn').click();
  else if(a==='crop')openCrop(heroId);
  else if(a==='share')openShare();
  else if(a==='cpick')$('#cFile').click();
  else if(a==='switchHero')openPicker(id=>{location.hash='hero-'+id},'Go to character');
  else if(a==='bAdd')openBuild({char:heroId});
  else if(a==='bTag')openTag(heroId);
  else if(a==='bCmp'){ui.bShow=true;render();$('#bCmpBox')?.scrollIntoView({behavior:'smooth',block:'nearest'})}
  else if(a==='bHidden'){ui.bHidden=!ui.bHidden;render()}
  else if(a==='bOff')buildsOff(false);
  else if(a==='bOn')buildsOff(true);
  else if(a==='bAll'){ui.bf.v='all';render()}
  else if(a==='bCur')openBuildPick(heroId);
  else if(a==='bCurMain')openBuildPick(S.last);
  else if(a==='bpickAdd'){const ch=bpickChar;close('bpickOv');openBuild({char:ch,cb:id=>{setCur(ch,id);render()}})}
  else if(a==='bPicPick')$('#bPicFile').click();
  else if(a==='bPicDel'&&BD){BD.pic='';renderBuildPic()}
  else if(a==='playas'){
    if(S.last!==heroId){S.last=heroId;saveState();toast('Playing '+label(byId(heroId)))}
    location.hash='tracker';
  }
}
async function delMatch(id){
  const m=S.matches.find(x=>x.id===id);if(!m)return;
  S.matches=S.matches.filter(x=>x.id!==id);render();
  toast('Match deleted',{label:'Undo',fn:()=>{S.matches=[...S.matches,m];render();persistMatch(m)}});
  removeMatch(id);
}
$('#whoChange').onclick=()=>openPicker(id=>{S.last=id;saveState();renderMatch()});
$('#fChange').onclick=()=>{syncForm();openPicker(id=>{if(!D)return;D.char=id;if(D.est&&!D.edit){const av=avgSecs(id);D.secs=Math.round(av.secs);D.note=estNote(av)}
  // A build belongs to one character: a new match takes the new character's current build.
  if(!D.edit)D.build=bOn()?curBuild(id):null;else if(buildOf(D.build)?.char!==id)D.build=null;
  fillForm()},'Which character was this match?')};
$('#fBuild').onchange=e=>{
  if(!D)return;const v=e.target.value;
  if(v==='+'){syncForm();e.target.value=D.build||'';openBuild({char:D.char,cb:id=>{if(D){D.build=id;fillForm()}}});return}
  D.build=v||null;$('#fBuildIc').innerHTML=bIcons(buildOf(D.build),54);
};
$('#fSave').onclick=saveLog;
$('#fDel').onclick=()=>{
  if(D.edit){const id=D.id;close('logOv');delMatch(id)}
};
for(const id of ['#fMin','#fSec'])$(id).addEventListener('input',()=>{for(const x of ['#fMin','#fSec'])$(x).classList.remove('filled');if(D&&D.est){D.est=false;D.note='';$('#fNote').textContent=''}});
for(const id of ['#fK','#fD','#fH'])$(id).addEventListener('input',e=>e.target.classList.remove('filled'));
$('#q').addEventListener('input',renderPicker);
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&$('#q').value.trim()){e.preventDefault();const f=$('#cards .card');if(f)f.click()}});
$('#sortSel').onchange=e=>{ui.sort=e.target.value;renderCareer()};
$('#hq').addEventListener('input',renderHeroes);
$('#hSort').onchange=renderHeroes;
window.addEventListener('hashchange',route);
$('#pickFile').onclick=()=>$('#file').click();
$('#file').onchange=e=>{addShots(e.target.files);e.target.value=''};
$('#cAdd').onclick=()=>{
  const name=$('#cName').value.trim().slice(0,60),alt=$('#cAlt').value.trim().slice(0,60),role=$('#cRole').value;
  if(!name){$('#cName').focus();return}
  if(all().some(c=>c.name.toLowerCase()===name.toLowerCase()&&c.alt.toLowerCase()===alt.toLowerCase())){toast('They\'re already on the list.');$('#q').value=name;renderPicker();return}
  S.custom=[...S.custom,{id:'c-'+Date.now().toString(36),name,alt,role,side:'',soon:'',custom:true}];
  saveState();$('#cName').value='';$('#cAlt').value='';$('#q').value=name;renderPicker();toast('Added '+label({name,alt}));
};
$('#clearBtn').onclick=()=>{
  const n=S.matches.length;
  if(!n)return toast('There are no matches to clear yet.');
  const li=[`${n} ${n===1?'match':'matches'} and all the stats built from them`];
  $('#clearList').innerHTML=li.map(t=>`<li>${esc(t)}</li>`).join('');
  open('clearOv');
};
let clearing=false;
async function clearAll(){
  if(clearing)return;clearing=true;close('clearOv');
  const snap={matches:S.matches.map(m=>({...m}))};
  S.matches=[];ui.sel=null;
  if(!$('#logOv').hidden)close('logOv');
  location.hash='tracker';render();
  await Promise.all([saveMatches(),saveState()]);
  clearing=false;
  toast('Match data cleared.',{label:'Undo',fn:()=>restoreAll(snap)});
}
async function restoreAll(snap){
  S.matches=snap.matches;render();
  await Promise.all([saveMatches(),saveState()]);
  toast('Your matches are back.');
}

/* ---------- CSV, backups and importing ---------- */
const pad2=n=>String(n).padStart(2,'0');
const stamp=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`};
const today=()=>stamp(Date.now()).slice(0,10);
const CSVH=['date','character','battle_style','role','mode','champion','kos','damage','teammates_recovered','seconds','time_estimated','build','costume'];
function csvText(){
  const rows=[...S.matches].sort((a,b)=>a.at-b.at).map(m=>{const c=byId(m.char)||{},b=buildOf(m.build);return [stamp(m.at),c.name||m.char,c.alt||'',ROLES[c.role]?.[0]||'',m.mode||'Unranked',m.win?'yes':'no',m.kos??'',m.dmg??'',m.rec??'',m.secs,m.est?'yes':'no',b?bLabel(b):'',b?.costume||'']});
  return [CSVH,...rows].map(r=>r.map(v=>{v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
}
$('#csvBtn').onclick=async()=>{
  if(!S.matches.length)return toast('No matches to save yet.');
  try{const f=await API.saveFile({name:`mhur-matches-${today()}.csv`,data:csvText(),filters:[{name:'CSV (spreadsheet)',extensions:['csv']}]});if(f)toast('Saved. Open it in Excel or Google Sheets.',{label:'Show in folder',fn:()=>API.showFile(f)})}
  catch(e){toast("Couldn't save the CSV ("+(e?.message||'error')+').')}
};
$('#bakBtn').onclick=async()=>{
  const body={app:'mhur-tracker',v:1,saved:Date.now(),matches:S.matches,state:{custom:S.custom,last:S.last,mode:S.mode,cur:S.cur,trackBuilds:S.trackBuilds!==false},portraits:S.portraits,builds:{builds:S.builds,spCustom:S.spCustom}};
  try{const f=await API.saveFile({name:`mhur-tracker-backup-${today()}.json`,data:JSON.stringify(body),filters:[{name:'Tracker backup',extensions:['json']}]});if(f)toast('Backup saved: every match, build, portrait and added character.',{label:'Show in folder',fn:()=>API.showFile(f)})}
  catch(e){toast("Couldn't save the backup ("+(e?.message||'error')+').')}
};
function parseCsv(t){
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){
    const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}
    else if(ch==='"')q=true;
    else if(ch===','){row.push(f);f=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}
    else f+=ch;
  }
  if(f!==''||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>r.some(v=>v.trim()!==''));
}
const yes=v=>/^(yes|y|true|1|champion|win)$/i.test(String(v).trim());
const intOrNull=v=>{v=String(v??'').replace(/[,\s]/g,'');if(v==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=0?Math.round(n):null};
function whenOf(v){
  v=String(v||'').trim();if(!v)return null;
  let t=Date.parse(/^\d{4}-\d\d-\d\d \d/.test(v)?v.replace(' ','T'):v);
  return Number.isFinite(t)?t:null;
}
function charFor(name,alt,roleName,added){
  const n=name.trim().toLowerCase(),a=(alt||'').trim().toLowerCase();
  let c=all().concat(added).find(x=>x.name.toLowerCase()===n&&(x.alt||'').toLowerCase()===a);
  if(c)return c.id;
  const byIdMatch=byId(name.trim());if(byIdMatch)return byIdMatch.id;
  const role=Object.keys(ROLES).find(k=>ROLES[k][0].toLowerCase()===String(roleName||'').trim().toLowerCase())||'A';
  c={id:'c-'+Date.now().toString(36)+added.length,name:name.trim().slice(0,60),alt:(alt||'').trim().slice(0,60),role,side:'',soon:'',custom:true};
  added.push(c);return c.id;
}
const dupe=(m,list)=>list.some(x=>x.id===m.id||(x.char===m.char&&Math.abs((x.at||0)-m.at)<90000&&x.kos===m.kos&&x.dmg===m.dmg&&x.win===m.win));
function importCsv(text){
  const rows=parseCsv(text.replace(/^﻿/,''));if(rows.length<2)throw new Error('That CSV has no matches in it.');
  const h=rows[0].map(x=>x.trim().toLowerCase()),col=k=>h.indexOf(k);
  if(col('character')<0||col('champion')<0)throw new Error("That CSV wasn't made by the tracker (it needs character and champion columns).");
  const added=[],ms=[],builds=[];let skipped=0,i=0;
  for(const r of rows.slice(1)){
    const g=k=>col(k)>=0?r[col(k)]??'':'';
    if(!g('character').trim()){skipped++;continue}
    const secs=intOrNull(g('seconds'));
    const m={id:newId()+(i++).toString(36),char:charFor(g('character'),g('battle_style'),g('role'),added),mode:modeName(g('mode')),win:yes(g('champion')),kos:intOrNull(g('kos')),dmg:intOrNull(g('damage')),rec:intOrNull(g('teammates_recovered')),secs:secs||600,est:secs?yes(g('time_estimated')):true,at:whenOf(g('date'))||Date.now(),shots:0};
    const bn=g('build').trim();if(bn)builds.push([m,bn,g('costume').trim()]);
    if(dupe(m,S.matches)||dupe(m,ms)){skipped++;continue}
    ms.push(m);
  }
  return {ms,added,portraits:{},skipped,csvBuilds:builds};
}
// A build written in a CSV ("Bunny Hop + Hyper Regeneration"): its specials by name.
function buildFromCsv(char,text,costume){
  const sp=/^no special tunings$/i.test(text)?[]:text.split(/\s*\+\s*/).filter(Boolean).slice(0,2).map(n=>{
    const k=n.toLowerCase(),s=[...SPX,...S.spCustom].find(x=>x.name.toLowerCase()===k);if(s)return s.id;
    const id='x-'+slug(n);if(!spById(id))S.spCustom=[...S.spCustom,{id,name:n.slice(0,60)}];return id});
  const id=ensureBuild(char,sp,'hand'),b=buildOf(id);
  if(costume&&!b.costume)b.costume=costume.slice(0,80);
  return id;
}
function importBackup(o){
  if(!o||o.app!=='mhur-tracker'||!Array.isArray(o.matches))throw new Error("That file isn't a tracker backup.");
  const added=(o.state?.custom||[]).filter(c=>c&&c.id&&c.name&&!byId(c.id)).map(c=>({id:String(c.id),name:String(c.name).slice(0,60),alt:String(c.alt||'').slice(0,60),role:ROLES[c.role]?c.role:'A',side:'',soon:'',custom:true}));
  const ms=[];let skipped=0;
  for(const m of o.matches.filter(valid).map(norm)){if(dupe(m,S.matches)||dupe(m,ms)){skipped++;continue}ms.push({id:String(m.id||newId()),char:m.char,mode:modeName(m.mode),win:m.win,kos:intOrNull(m.kos),dmg:intOrNull(m.dmg),rec:intOrNull(m.rec),secs:intOrNull(m.secs)||600,est:!!m.est,at:Number(m.at)||Date.now(),shots:Number(m.shots)||0,build:typeof m.build==='string'&&m.build.startsWith(m.char+'|')?m.build:null})}
  const portraits={};for(const [k,v] of Object.entries(o.portraits||{}))if(okImg(v)&&!S.portraits[k])portraits[k]=v;
  const builds=o.builds&&typeof o.builds==='object'?{builds:Array.isArray(o.builds.builds)?o.builds.builds:[],spCustom:Array.isArray(o.builds.spCustom)?o.builds.spCustom:[],cur:o.state?.cur&&typeof o.state.cur==='object'?o.state.cur:{}}:null;
  return {ms,added,portraits,skipped,builds};
}
$('#impBtn').onclick=async()=>{
  let f;try{f=await API.openFile({filters:[{name:'Tracker backup or CSV',extensions:['json','csv']}]})}catch(e){return toast("Couldn't open that file.")}
  if(!f)return;
  let r;
  try{r=/\.json$/i.test(f.name)?importBackup(JSON.parse(f.text)):importCsv(f.text)}
  catch(e){return toast(e instanceof SyntaxError?"That file isn't a tracker backup.":e.message)}
  const np=Object.keys(r.portraits).length;
  if(!r.ms.length&&!np&&!r.added.length&&!(r.builds?.builds||[]).some(b=>b&&!buildOf(cleanBuild(b)?.id)))return toast(r.skipped?`Nothing new: all ${r.skipped} matches are already here.`:'Nothing to add from that file.');
  if(r.added.length){S.custom=[...S.custom,...r.added];saveState()}
  // Builds: tags from a CSV's build column, or the builds a backup file carries.
  let nb=0;
  if(r.csvBuilds?.length){const keep=new Set(r.ms);for(const [m,bn,cos] of r.csvBuilds)if(keep.has(m))m.build=buildFromCsv(m.char,bn,cos);saveBuilds()}
  if(r.builds){
    for(const s of r.builds.spCustom||[])if(s&&/^x-/.test(s.id)&&s.name&&!spById(s.id))S.spCustom=[...S.spCustom,{id:s.id,name:String(s.name).slice(0,60)}];
    for(const b of (r.builds.builds||[]).map(cleanBuild))if(b&&!buildOf(b.id)){S.builds=[...S.builds,b];nb++}
    for(const [k,v] of Object.entries(r.builds.cur||{}))if(!S.cur[k]&&buildOf(v))S.cur={...S.cur,[k]:v};
    saveBuilds();saveState();
  }
  if(r.ms.length){S.matches=[...S.matches,...r.ms];if(applyBuilds({builds:S.builds,spCustom:S.spCustom}))saveBuilds();saveMatches()}
  if(np){S.portraits={...S.portraits,...r.portraits};savePortraits()}
  render();
  const bits=[`Added ${r.ms.length} ${r.ms.length===1?'match':'matches'}`];if(nb)bits.push(`${nb} ${nb===1?'build':'builds'}`);if(np)bits.push(`${np} ${np===1?'portrait':'portraits'}`);if(r.added.length)bits.push(`${r.added.length} added ${r.added.length===1?'character':'characters'}`);
  toast(bits.join(', ')+(r.skipped?`. Skipped ${r.skipped} already here.`:'.'));
};
$('#dataBtn').onclick=()=>API.openData();
API.info?.().then(i=>{if(i&&i.version)$('#verNum').textContent=i.version}).catch(()=>{});
$('#updBtn').onclick=async()=>{
  if(!API.update)return toast("This copy can't check for updates.");
  const b=$('#updBtn');b.disabled=true;b.textContent='Checking…';
  try{
    const s=await API.update.check();updHide=null;renderUpd(s);
    if(!s)toast("Couldn't check for updates.");
    else if(s.status==='latest')toast("You're up to date.");
    else if(s.status==='error')toast("Couldn't check for updates: "+s.error);
  }finally{b.disabled=false;b.textContent='Check for updates'}
};
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const id of ['clearOv','shareOv','cropOv','buildOv','tagOv','bpickOv','pickOv','logOv'])if(!$('#'+id).hidden){close(id);break}});
const cropping=()=>!$('#cropOv').hidden;
const building=()=>!$('#buildOv').hidden;
document.addEventListener('paste',e=>{const fs=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));if(!fs.length)return;e.preventDefault();if(cropping())loadCrop(fs[0]);else if(building())buildPic(fs[0]);else if(!$('#tagOv').hidden||!$('#bpickOv').hidden)return;else addShots(fs)});
const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files');
const dropEl=()=>cropping()?$('#cdrop'):building()?$('#bpdrop')||$('#bPic'):$('#drop');
const unOver=()=>{for(const el of [$('#drop'),$('#cdrop'),$('#bpdrop')])el?.classList.remove('over')};
document.addEventListener('dragover',e=>{if(!hasFiles(e))return;e.preventDefault();dropEl().classList.add('over')});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)unOver()});
document.addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();unOver();if(cropping())loadCrop(e.dataTransfer.files[0]);else if(building())buildPic(e.dataTransfer.files[0]);else if(!$('#tagOv').hidden||!$('#bpickOv').hidden)return;else addShots(e.dataTransfer.files)});

/* ---------- auto screenshots: watch the screenshots folder ---------- */
// Steam saves F12 screenshots for each game in its own folder, so the tracker
// only ever sees My Hero Ultra Rumble screenshots (main.js finds the folder).
const AUTOK='rumble-auto-shots';
let auto={on:false,src:'steam',dir:'',detect:false,detWin:''},dirEdit=false,watching=null,autoMsg='',lastF12=0,lastDet=0;
try{auto={...auto,...JSON.parse(localStorage.getItem(AUTOK)||'{}')}}catch(e){}
if(!['steam','windows','folder'].includes(auto.src))auto.src='steam';
const saveAuto=()=>{try{localStorage.setItem(AUTOK,JSON.stringify(auto))}catch(e){}};
// The game picture's colour change (HDR, brightness, filters), learned from the results screen; kept so
// character select can be read right from the start next time.
MHURReader.learnShift(auto.shift||null);MHURReader.onShift=f=>{auto.shift=f;saveAuto()};
const shotKeys=()=>auto.src==='steam'?'<kbd>F12</kbd>':auto.src==='windows'?'<kbd>Win</kbd>+<kbd>Print Screen</kbd>':'your screenshot key';
async function startWatch(){
  autoMsg='';
  if(!auto.dir){
    if(auto.src==='steam'){const s=await API.shots.steam().catch(()=>null);if(s)auto.dir=s.dir}
    else if(auto.src==='windows')auto.dir=await API.shots.windows().catch(()=>'');
    saveAuto();
  }
  if(!auto.dir){watching=null;dirEdit=true;autoMsg=auto.src==='steam'?"Couldn't find Steam on this PC. Choose your screenshots folder instead.":"Choose your screenshots folder.";renderAuto();keysText();return}
  try{watching=await API.shots.watch(auto.dir)}catch(e){watching=null;autoMsg="Can't watch that folder."}
  renderAuto();keysText();
}
function stopWatch(){watching=null;API.shots.watch(null).catch(()=>{})}
API.shots.onState(st=>{watching=st&&auto.on?st:null;renderAuto();renderMatch()});
API.shots.onNew(async({path,name})=>{
  if(!auto.on)return;
  if(auto.detect&&Date.now()-lastDet<90000)return; // auto-detect already read this match
  lastF12=Date.now();
  let data;try{data=await API.shots.read(path)}catch(e){return}
  const file=new File([data],name,{type:/\.png$/i.test(name)?'image/png':/\.webp$/i.test(name)?'image/webp':'image/jpeg'});
  addShots([file],{auto:true});
});
function renderAuto(){
  const box=$('#autoBox');box.hidden=false;
  let html='<span class="fl" style="margin:0">Auto screenshots</span>';
  if(!auto.on){
    html+=`<p class="sm mute">Press <kbd>F12</kbd> (Steam's screenshot key) on the results screen and the tracker reads your stats and match time on its own. It only looks at My Hero Ultra Rumble's screenshots, and only while the tracker is open.</p>
      <div class="row"><button class="btn pri" type="button" data-a="autoOn">Turn on auto screenshots</button></div>`;
  }else{
    const where=auto.src==='steam'?"Steam's My Hero Ultra Rumble screenshots (F12)":auto.src==='windows'?'your Windows Screenshots folder (Win+Print Screen)':auto.dir;
    html+=watching?`<p class="sm"><span class="on">On</span> · watching ${auto.src==='folder'?`<code>${esc(where)}</code>`:esc(where)}</p>`:'<p class="sm">On, but not watching a folder yet.</p>';
    if(watching?.missing)html+=`<p class="sm mute">${auto.src==='steam'?"Steam makes this folder the first time you press F12 in the game, so you're all set.":"That folder isn't there right now."}</p>`;
    html+=`<div class="row"><button class="link" type="button" data-a="autoDir">Change folder</button><button class="link" type="button" data-a="autoOff">Turn off</button></div>`;
  }
  if(dirEdit)html+=`<p class="sm mute">Where do your screenshots go?</p><div class="row"><button class="btn" type="button" data-a="autoSteam">Steam (F12)</button><button class="btn" type="button" data-a="autoWin">Windows (Win+Print Screen)</button><button class="btn" type="button" data-a="autoPick">Choose a folder…</button></div>`;
  if(autoMsg)html+=`<p class="err">${esc(autoMsg)}</p>`;
  html+=detHtml();
  box.innerHTML=html;
  detLine();
}
async function autoAct(a){
  const use=src=>{auto.on=true;auto.src=src;auto.dir='';dirEdit=false;saveAuto();startWatch()};
  if(a==='autoOn'){auto.on=true;saveAuto();startWatch()}
  else if(a==='autoOff'){auto.on=false;saveAuto();stopWatch();dirEdit=false;autoMsg='';renderAuto();keysText()}
  else if(a==='autoDir'){dirEdit=!dirEdit;renderAuto()}
  else if(a==='autoSteam')use('steam');
  else if(a==='autoWin')use('windows');
  else if(a==='autoPick'){const d=await API.shots.pick(auto.dir).catch(()=>null);if(!d)return;auto.on=true;auto.src='folder';auto.dir=d;dirEdit=false;saveAuto();startWatch()}
}

/* ---------- auto-detect (beta): watch the game window ---------- */
// No key to press: main.js hands this window a capture of the game window, we
// look at it once a second for the results screen's colours (read.js
// isResults, about a millisecond) and only run the number reader once per
// match. Frames stay in memory and are never saved.
const det={phase:'off',src:null,stream:null,cap:null,video:null,fast:null,viaDisplay:false,timer:null,findT:null,cpuT:null,busy:false,hits:0,miss:0,blank:0,cpu:null,msg:'',list:null,pending:null,lastSig:'',lastSigAt:0};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function detHtml(){
  let h='<div class="detBox"><span class="fl" style="margin:0">Auto-detect results <span class="beta">Beta</span></span>';
  if(!auto.detect){
    h+=`<p class="sm mute">No key to press: the tracker watches the game window and reads the Rating tab by itself when the results screen shows up. It looks at the game window once a second while the tracker is open (twice a second on the character select screen, and a few times a second for the moment it's reading the results screen), keeps pictures in memory only, and never saves or uploads them.</p>
      <div class="row"><button class="btn" type="button" data-a="detOn">Try auto-detect</button></div>`;
  }else{
    h+='<p class="sm" id="detLine"></p><p class="sm mute" id="detCpu"></p>';
    if(det.list){
      h+='<p class="sm mute">Which window is the game?</p><div class="row">'+det.list.map((s,i)=>`<button class="btn" type="button" data-a="detUse:${i}">${esc(s.screen?'Whole screen: '+s.name:s.name)}</button>`).join('')+'<button class="link" type="button" data-a="detCancel">Cancel</button></div>';
    }else h+='<div class="row"><button class="link" type="button" data-a="detPick">Pick the game window</button><button class="link" type="button" data-a="detOff">Turn off</button></div>';
    h+=`<label class="chk"><input type="checkbox" id="detSave" ${auto.autoSave!==false?'checked':''}> Save automatically when the numbers check out</label>`;
    h+=`<label class="chk"><input type="checkbox" id="detChar" ${auto.pickChar!==false?'checked':''}> Pick my character from the character select screen</label>`;
    if(bOn())h+=`<label class="chk"><input type="checkbox" id="detBuild" ${auto.pickBuild!==false?'checked':''}> Pick up my build (special tunings) from the character select screen</label>`;
  }
  return h+'</div>';
}
function detLine(){
  const el=$('#detLine');if(!el)return;
  const name=det.src?(det.src.screen?'the whole screen':/^\s*mhur\s*$/i.test(det.src.name)?'My Hero Ultra Rumble':esc(det.src.name.trim())):'';
  el.innerHTML=det.phase==='finding'?`Looking for the game… Start My Hero Ultra Rumble, or pick its window.${det.msg?' '+esc(det.msg):''}`
    :det.phase==='watching'?(det.blank>=15?`<span class="on">On</span> · The game window looks blank to the tracker. If the game is in full screen, switch it to borderless window in its display settings.`
      :`<span class="on"><i class="pulse"></i>Scanning</span> ${name} for the results screen`)
    :det.phase==='reading'?'<span class="on">Results screen found!</span> Reading your stats…'
    :det.extra?'<span class="on">Results screen found!</span> Confetti is in the way, so it\'s taking a few more looks…'
    :det.phase==='cooldown'?'<span class="on">Read this match.</span> Scanning again once you leave the results screen.':'';
  const c=$('#detCpu');if(c)c.textContent=det.cpu==null?'':`Tracker CPU use: ${det.cpu<0.1?'under 0.1':det.cpu.toFixed(1)}% of your PC right now (all of the tracker, updated every 2 seconds).`;
}
function detStopStream(){
  clearTimeout(det.timer);det.timer=null;det.loop++;det.pickFast=false;fastOff();
  try{det.stream?.getTracks().forEach(t=>t.stop())}catch(e){}
  if(det.video){det.video.srcObject=null;det.video=null}
  det.stream=null;det.cap=null;det.src=null;det.hits=0;det.blank=0;
}
function detStop(){detStopStream();clearTimeout(det.findT);clearInterval(det.cpuT);det.findT=det.cpuT=null;det.phase='off';det.cpu=null;det.list=null}
function detStart(){
  detStop();det.phase='finding';det.msg='';
  det.cpuT=setInterval(async()=>{try{det.cpu=(await API.cap.cpu()).pct;detLine()}catch(e){}},2000);
  renderAuto();detFind();
}
async function detFind(){
  clearTimeout(det.findT);det.findT=null;
  if(!auto.detect)return;
  const s=await API.cap.find(auto.detWin||'').catch(()=>null);
  if(!auto.detect)return;
  if(!s){det.phase='finding';detLine();det.findT=setTimeout(detFind,5000);return}
  try{
    await API.cap.use(s.id);
    // Electron's direct way in (no click needed, so it can restart when the game reopens); the newer way as a fallback.
    det.viaDisplay=false;
    try{det.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:s.id,maxFrameRate:1}}})}
    catch(e){det.stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:1,max:1}},audio:false});det.viaDisplay=true}
  }catch(e){det.stream=null;det.phase='finding';det.msg="Couldn't start watching that window.";detLine();det.findT=setTimeout(detFind,5000);return}
  const track=det.stream.getVideoTracks()[0];
  track.onended=()=>{detStopStream();if(auto.detect){det.phase='finding';detLine();det.findT=setTimeout(detFind,3000)}};
  if('ImageCapture' in window)try{det.cap=new ImageCapture(track)}catch(e){det.cap=null}
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=det.stream;v.play().catch(()=>{});det.video=v;
  det.src=s;det.phase='watching';det.hits=0;det.msg='';
  detLoop();
  renderAuto();
}
// Looks at the game once a second, or twice a second while the character select screen is up
// (1.5.1), so a character picked and confirmed quickly isn't missed.
const PICKLOOK=500,PICKFOR=4000;
det.loop=0;
function detLoop(){
  clearTimeout(det.timer);const gen=++det.loop;
  const run=async()=>{
    if(gen!==det.loop||!det.stream)return;
    const t0=Date.now();
    try{await detTick()}catch(e){console.warn('[detect]',e)}
    if(gen!==det.loop||!det.stream)return;
    const gap=(det.pickFast?PICKLOOK:1000)-(Date.now()-t0);
    det.timer=setTimeout(run,Math.max(40,gap));
  };
  det.timer=setTimeout(run,1000);
}
async function grab(){
  if(det.cap){try{return await det.cap.grabFrame()}catch(e){}}
  const v=det.video;if(v&&v.videoWidth)try{return await createImageBitmap(v)}catch(e){}
  return null;
}
async function detTick(){
  if(det.busy||!det.stream)return;det.busy=true;
  try{
    const b=det.pickFast?await grabLook():await grab();if(!b)return;
    const r=MHURReader.isResults(b);
    if(!r.hit&&(auto.pickChar!==false||(bOn()&&auto.pickBuild!==false)))await pickTick(b).catch(e=>console.warn('[pick]',e));
    b.close?.();
    // Back to once a second a few seconds after the character select screen is gone.
    if(det.pickFast&&Date.now()>det.pickUntil){det.pickFast=false;if(det.phase!=='reading')fastOff()}
    det.blank=r.blank?det.blank+1:0;
    if(det.phase==='watching'){if(r.hit){if(++det.hits>=1)await detRead()}else det.hits=0}
    // Only look for a new results screen after this one has been gone for 4 seconds in a row,
    // so staying on it (or a quick look at Missions) never counts as a new match. (Timed, since looks can
    // come twice a second around character select.)
    else if(det.phase==='cooldown'){const now=Date.now();if(r.hit)det.missAt=0;else if(!det.missAt)det.missAt=now;else if(now-det.missAt>=3000){det.phase='watching';det.hits=0}}
  }finally{det.busy=false;detLine()}
}
/* ---------- picking your character from the game ----------
   The character select screen shows a panel with the role, battle style and name of
   whoever you're looking at. We read it each time it changes; the last one you looked
   at is probably who you picked. Back in the lobby, your player card's battle style and
   colour tell us whether you pressed OK (it matches that character) or Close (it still
   matches who you had when you opened the screen).
   Reading takes a moment, so it happens in the background: the once-a-second look at
   the game carries on meanwhile, and a quick trip through the lobby isn't missed. */
const pk={ses:null,seen:0,lastKind:null,selAt:0};
const pickRoster=()=>[...ROSTER,...(S.custom||[])];
async function pickTick(b){
  const sc=MHURReader.charScreen(b),now=Date.now();
  let s=pk.ses;
  if(s&&s.open&&now-pk.seen>20000)s.open=false;         // wandered off somewhere else
  if(!sc)return;
  const prev=pk.lastKind;pk.lastKind=sc.kind;pk.seen=now;
  if(sc.kind==='select'){
    // Twice a second while you're on character select (and a few seconds after), so a quick pick isn't missed.
    det.pickUntil=now+PICKFOR;if(!det.pickFast){det.pickFast=true;fastOn()}
    // Every visit to the select screen starts fresh: it opens on who you have now. A visit is
    // new after the lobby, or after the select screen has been gone a few seconds (in case the
    // lobby went by unseen).
    const back=now-pk.selAt>3500;pk.selAt=now;
    // (A new visit reads everyone's build again too: you may have changed tunings in between.)
    if(!s||!s.open||prev==='lobby'||back){s=pk.ses={open:true,first:null,firstAt:now,cand:null,sig:null,id:undefined,readAt:0,lobbyTries:0,reading:0,lobbyQueued:false};eq.sig=null}
    if(bOn()&&auto.pickBuild!==false)await eqLook(b,sc).catch(e=>console.warn('[build]',e));
    // Same panel as last time: nothing new to read (a failed read is retried every 2 seconds).
    if(MHURReader.sigDiff(sc.sig,s.sig)<6&&(s.id!==null||now-s.readAt<2000))return;
    s.sig=sc.sig;s.id=undefined;s.readAt=now;
    pkQueue({kind:'select',ses:s,sig:sc.sig,role:sc.role,okGrey:sc.okGrey,at:now,pngs:await MHURReader.charPngs(b,'select')});
    return;
  }
  // lobby: settle what the select screen was about, once its reads are in
  if(!s||!s.open||s.lobbyQueued||!(s.cand||s.reading))return;
  s.lobbyQueued=true;
  pkQueue({kind:'lobby',ses:s,role:sc.role,pngs:await MHURReader.charPngs(b,'lobby',sc)});
}
// One read at a time, in order. A panel you've already scrolled past is dropped
// if its read hasn't started yet, so flicking through characters can't pile up work
// (the one the screen opened on is kept: it says who you had).
const pkQ=[];let pkBusy=false;
function pkQueue(j){
  const l=pkQ[pkQ.length-1];
  if(j.kind==='select'&&l&&l.kind==='select'&&l.ses===j.ses&&!l.okGrey)pkQ[pkQ.length-1]=j;
  else{pkQ.push(j);if(j.kind==='select')j.ses.reading++}
  if(!pkBusy)pkRun();
}
async function pkRun(){
  pkBusy=true;
  while(pkQ.length){
    const j=pkQ.shift();
    try{await(j.kind==='select'?pkSelect(j):j.kind==='eq'?eqRun(j):pkLobby(j))}catch(e){console.warn('[pick]',e)}
    if(j.kind==='select')j.ses.reading--;else if(j.kind==='lobby')j.ses.lobbyQueued=false;else eq.busy=false;
  }
  pkBusy=false;
}
async function pkSelect(j){
  const s=j.ses,t=await API.ocr(j.pngs);
  const id=MHURReader.matchChar(pickRoster(),t[1],t[0],j.role);
  if(s.sig===j.sig)s.id=id;
  if(!id)return;
  // The screen opens on the character you have now, with its OK button greyed out:
  // that's who you're playing, whatever the tracker thought.
  if(!s.first&&j.at-s.firstAt<4000&&j.okGrey){s.first=id;autoPick(id)}
  s.cand=id;
  eqApply();
}
async function pkLobby(j){
  const s=j.ses;if(!s.open||!s.cand||!j.pngs[0])return;
  const t=(await API.ocr(j.pngs))[0];
  if(!s.open)return;
  const fits=id=>{const c=byId(id);if(!c)return false;if(j.role&&c.role&&j.role!==c.role)return false;return MHURReader.lobbyFits(t,c.alt)};
  const cf=fits(s.cand),ff=s.first&&s.first!==s.cand?fits(s.first):false;
  if(cf===null||ff===null){if(++s.lobbyTries<8)return}  // couldn't read the card yet; try the next look (about 4 seconds in all)
  s.open=false;
  const id=cf?s.cand:ff?s.first:null;
  if(id)autoPick(id);
}
function autoPick(id){
  if(auto.pickChar===false||!byId(id)||S.last===id)return;
  S.last=id;saveState();renderMatch();
  const b=bOn()?buildOf(curBuild(id)):null;
  toast('Playing '+label(byId(id))+' (picked from the game)'+(b?' · '+bLabel(b):''));
}
/* ---------- picking up your build from the game (1.5.0) ----------
   While the character select screen is up, the "Equipped" box shows the two special tunings of
   whoever the panel shows. Each look reads both names and matches both icons (the icon only shows
   every other second or so, swapping with a face). A slot is settled when two looks in a row agree,
   so a look caught mid-change can't decide it. Once both are settled and the panel's character is
   known, that becomes the character's current build. This happens for every character you look
   at, so the builds of everyone you browse stay up to date. */
const eq={sig:null,gen:0,v:[[],[]],looks:0,done:false,busy:false};
let eqRefs=null,eqRefsP=null;
function eqLoadRefs(){
  if(!eqRefsP)eqRefsP=Promise.all(SPX.map(s=>imgFrom(s.icon).then(img=>({id:s.id,vec:MHURReader.iconRef(img)}),()=>null))).then(r=>{eqRefs=r.filter(Boolean)});
  return eqRefsP;
}
async function eqLook(b,sc){
  if(!eqRefs){eqLoadRefs();return}
  if(MHURReader.sigDiff(sc.sig,eq.sig)>=6){eq.sig=sc.sig;eq.gen++;eq.v=[[],[]];eq.looks=0;eq.done=false}
  if(eq.done||eq.busy||eq.looks>=30||!MHURReader.equipped(b))return;
  eq.looks++;eq.busy=true;
  const icons=[0,1].map(i=>MHURReader.matchIcon(b,i,eqRefs));
  pkQueue({kind:'eq',gen:eq.gen,icons,pngs:await MHURReader.eqPngs(b)});
}
async function eqRun(j){
  if(j.gen!==eq.gen||eq.done)return;
  const t=await API.ocr(j.pngs);
  if(j.gen!==eq.gen||eq.done)return;
  const names=[...SPX,...S.spCustom];
  [0,1].forEach(i=>{
    const n=MHURReader.matchSpecial(names,t[i]||''),ic=j.icons[i],sure=ic&&ic.d<0.18&&ic.d2-ic.d>0.06;
    // The name decides; a clear icon backs it up or, when the name has scrolled out of view, stands in.
    const v=n?.none?'none':n?(sure&&ic.id!==n.id?null:n.id):sure?ic.id:null;
    if(v)eq.v[i].push(v);
  });
  eqApply();
}
function eqApply(){
  const s=pk.ses;
  if(eq.done||!s||!s.id||MHURReader.sigDiff(s.sig,eq.sig)>=6)return;
  const set=eq.v.map(v=>v.length>=2&&v[v.length-1]===v[v.length-2]?v[v.length-1]:null);
  if(!set[0]||!set[1])return;
  eq.done=true;
  const char=s.id,id=ensureBuild(char,set.filter(x=>x!=='none'),'auto');
  if(!setCur(char,id))return;
  if(view==='hero'&&heroId===char||char===S.last)render();
  if(char===S.last)toast('Build: '+bLabel(buildOf(id))+' (picked up from the game)');
}

/* Reading a results screen. Watching for it stays at one picture a second. Once it's found,
   a second, quicker capture of the same window (4 pictures a second) starts, so the tracker
   can look twice a second until it's sure, and stops as soon as the match is read. */
const LOOK=500;    // at most two looks a second while reading
const SETTLE=1000; // the rows scroll into place for about a second after the panels show up
const GONE=2500;   // a rank stamp or heavy confetti can hide the results screen for a moment
async function fastOn(){
  if(det.fast||!det.src||det.viaDisplay)return;
  try{
    const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:det.src.id,maxFrameRate:4}}});
    let cap=null;if('ImageCapture' in window)try{cap=new ImageCapture(s.getVideoTracks()[0])}catch(e){}
    if(!cap||!det.stream){s.getTracks().forEach(t=>t.stop());return}
    det.fast={stream:s,cap};
  }catch(e){det.fast=null}
}
function fastOff(){const f=det.fast;det.fast=null;if(f)try{f.stream.getTracks().forEach(t=>t.stop())}catch(e){}}
// The next picture for reading: from the quick capture while it runs, else the normal one.
async function grabLook(){
  const f=det.fast;
  if(f){
    const p=f.cap.grabFrame();
    try{return await Promise.race([p,sleep(1500).then(()=>{throw new Error('slow')})])}
    catch(e){p.then(b=>b.close?.(),()=>{});if(det.fast===f)fastOff()}
  }
  return grab();
}
// One more picture of the results screen, at least `gap` ms after the last one. Moments when it
// doesn't look like the results screen (the rank stamp flashing over it, heavy confetti) are
// waited out; null once it's been gone for GONE.
det.lookAt=0;
det.nextFrame=async(gap=LOOK)=>{
  let since=0;
  for(;;){
    if(!det.stream)return null;
    const w=det.lookAt+gap-Date.now();if(w>0)await sleep(w);
    const b=await grabLook();det.lookAt=Date.now();if(!b)return null;
    if(MHURReader.isResults(b).hit)return b;
    b.close?.();gap=LOOK;
    if(!since)since=Date.now();else if(Date.now()-since>=GONE)return null;
  }
};
// Keep a picture as a screenshot in the match form (for "Read again"), without holding up the reading.
function keepShot(b,myD){
  const c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);
  c.toBlob(blob=>{if(!blob||D!==myD||D.shots.length>=MAXSHOTS)return;D.shots.push(new File([blob],`results-${D.shots.length+1}.png`,{type:'image/png'}));renderShots()},'image/png');
}
async function toFile(b,i){
  const c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));return blob?new File([blob],`results-${i}.png`,{type:'image/png'}):null;
}
async function detRead(){
  det.phase='reading';det.pickFast=false;detLine();
  if(Date.now()-lastF12<90000){det.phase='cooldown';det.missAt=0;return} // an F12 screenshot already sent this match
  // Start with the first picture where the rows have stopped moving: every check spot matches,
  // or a second has passed (confetti can keep a spot covered). Brief misses are waited out.
  const t0=Date.now();
  await fastOn();
  let b=null,since=0;
  for(;;){
    const x=await grabLook();det.lookAt=Date.now();if(!x)break;
    const r=MHURReader.isResults(x);
    if(r.hit&&(r.full||Date.now()-t0>=SETTLE)){b=x;break}
    x.close?.();
    if(r.hit)since=0;else if(!since)since=Date.now();else if(Date.now()-since>=GONE)break;
    await sleep(200);
  }
  if(!b){fastOff();det.phase='watching';det.hits=0;return}
  det.phase='cooldown';det.missAt=0;
  lastDet=Date.now();
  // A match form is open (maybe one you're checking): keep two pictures and read them once it's closed.
  if(!$('#logOv').hidden){
    const files=[await toFile(b,1)];b.close?.();
    const b2=await det.nextFrame(LOOK);if(b2){files.push(await toFile(b2,2));b2.close?.()}
    fastOff();
    det.pending=files.filter(Boolean);notify('New results found. Save or close the last match in the tracker and this one will be read next.');return;
  }
  openLog();D.auto=true;D.detect=true;D.openedByDetect=true;D.live=b;
  keepShot(b,D);renderShots();readShots();
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='detSave'){auto.autoSave=e.target.checked;saveAuto();renderMatch()}
  if(e.target&&e.target.id==='detChar'){auto.pickChar=e.target.checked;if(pk.ses)pk.ses.open=false;saveAuto();renderMatch()}
  if(e.target&&e.target.id==='detBuild'){auto.pickBuild=e.target.checked;eq.done=false;eq.looks=0;saveAuto()}});
async function detAct(a){
  if(a==='detOn'){auto.detect=true;saveAuto();detStart();renderMatch()}
  else if(a==='detOff'){auto.detect=false;saveAuto();detStop();renderAuto();renderMatch()}
  else if(a==='detPick'){det.list=await API.cap.list().catch(()=>[]);if(!det.list.length){det.list=null;toast("Couldn't list your windows.")}renderAuto()}
  else if(a==='detCancel'){det.list=null;renderAuto()}
  else if(a.startsWith('detUse:')){const s=det.list?.[+a.slice(7)];det.list=null;if(!s)return renderAuto();auto.detWin=s.name;saveAuto();detStart()}
}

/* ---------- notifications ---------- */
const notify=body=>{API.notify(String(body).slice(0,300)).catch(()=>{})};
function keysText(){renderMatch()}

/* ---------- updates ---------- */
// The main process checks GitHub and downloads the new installer; this just shows the result.
let upd=null,updHide=null;
function renderUpd(s){
  if(s)upd=s;
  const el=$('#upd');if(!el)return;
  const v=upd&&upd.version,show=upd&&(upd.status==='ready'||upd.status==='available')&&updHide!==v;
  el.hidden=!show;if(!show)return;
  el.innerHTML=upd.status==='ready'
    ?`<span><b>Update ready:</b> version ${esc(v)} has downloaded. Restart to use it, or it'll install by itself when you close the tracker.</span><span class="ub"><button class="link" type="button" data-a="updPage">What's new</button><button class="btn" type="button" data-a="updLater">Later</button><button class="btn pri" type="button" data-a="updGo">Restart to update</button></span>`
    :`<span><b>Version ${esc(v)} is out.</b> Download it from the release page.</span><span class="ub"><button class="btn" type="button" data-a="updLater">Later</button><button class="btn pri" type="button" data-a="updPage">Download</button></span>`;
}
async function updAct(a){
  if(a==='updLater'){updHide=upd&&upd.version;return renderUpd()}
  if(a==='updPage')return API.update?.page();
  if(a==='updGo'){const ok=await API.update?.install();if(!ok)toast("Couldn't start the update. Try File > Check for updates.")}
}

/* ---------- start ---------- */
async function boot(){
  route();
  try{
    const d=await API.load();
    const raw=(Array.isArray(d.matches)?d.matches:[]).filter(valid);
    S.matches=raw.map(norm);
    // Rewrite matches saved with the old "Normal" mode name once, so the file says Unranked too.
    if(raw.some((m,i)=>m.mode!==S.matches[i].mode))saveMatches();
    applyState(d.state);
    if(applyBuilds(d.builds))saveBuilds();
    const p={};for(const [k,v] of Object.entries(d.portraits||{}))if(okImg(v)||v==='')p[k]=v;S.portraits=p;
    setStatus('Saved on this PC');
  }catch(e){setStatus("Couldn't load your saved stats ("+(e?.message||'error')+').',true)}
  render();
  updateDrop();
  if(auto.on)startWatch();else renderAuto();
  if(auto.detect)detStart();
  if(API.update){API.update.onState(renderUpd);API.update.state().then(renderUpd).catch(()=>{})}
}
boot();
}
