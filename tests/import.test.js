const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const source=readFileSync(require.resolve('../app/app.js'),'utf8');

// Run the renderer's real file buttons with in-memory files and no Electron startup.
function tracker(matches=[]){
  const elements={},noop=()=>{},writes=[];
  const get=id=>elements[id]??={addEventListener:noop};
  const document={getElementById:get,querySelector:get,querySelectorAll:()=>[],addEventListener:noop};
  let file;
  const mhur={shots:{onState:noop,onNew:noop},openFile:async()=>file,
    saveFile:async({name,data})=>{file={name,text:data}},
    save:async(k,v)=>{if(k==='matches')writes.push(v.length)}};
  const app=runInNewContext(source.replace('\nboot();','\nrender=toast=noop;({S,importBackup,importCsv,csvText})'),{
    document,window:{mhur,addEventListener:noop},noop,MutationObserver:class{observe(){}},
    HTMLElement:class{},customElements:{define:noop}
  },{filename:'app/app.js'});
  app.S.matches=matches;
  return {...app,writes,async send(button){file=null;await get(button).onclick();assert.ok(file);return file},
    async load(f){file=f;await get('#impBtn').onclick()}};
}

const first={id:'m1',char:'deku',mode:'Unranked',win:false,kos:0,dmg:0,rec:0,secs:45,est:false,at:Date.UTC(2026,5,1,12,0,0,678)};
const second={...first,id:'m2',at:first.at+60000};
const backup=matches=>({app:'mhur-tracker',v:1,matches});

for(const button of ['#bakBtn','#csvBtn']){
  test(button+' keeps both short losses and skips a repeat import',async()=>{
    const source=tracker([first,second]),dest=tracker(),file=await source.send(button);
    await dest.load(file);
    assert.equal(dest.S.matches.length,2);
    assert.equal(dest.S.matches[1].at-dest.S.matches[0].at,60000);
    await dest.load(file);
    await dest.load(await source.send(button==='#bakBtn'?'#csvBtn':'#bakBtn'));
    assert.deepEqual(dest.writes,[2]);
    assert.equal(dest.S.matches.length,2);
  });
}

test('backup IDs distinguish identical results and survive stat edits',()=>{
  const other={...first,id:'m3'},edit={...other,dmg:100};
  const r=tracker([first]).importBackup(backup([other,edit,{...first,kos:2}]));
  assert.deepEqual(Array.from(r.ms,m=>[m.id,m.dmg]),[['m3',0]]);
  assert.equal(r.skipped,2);
});

test('CSV distinguishes same-second stats and skips identical rows',()=>{
  const variants=[{rec:1},{secs:46},{mode:'Ranked'},{est:true},{noResult:true},{koAssists:2}];
  const csv=tracker([first,first,...variants.map(v=>({...first,...v}))]).csvText();
  const r=tracker().importCsv(csv);
  assert.equal(r.ms.length,1+variants.length);
  assert.equal(r.skipped,1);
  assert.equal(tracker(r.ms).importCsv(csv).ms.length,0);
});

test('older backups normalize place and Normal, even without IDs',()=>{
  const old={...first,id:undefined,mode:'Normal',win:undefined,place:2};
  const file=backup([old,old,{...old,at:second.at},null]),r=tracker().importBackup(file);
  assert.equal(r.ms.length,2);
  assert.equal(r.ms[0].mode,'Unranked');
  assert.equal(r.ms[0].win,false);
  assert.equal(tracker(r.ms).importBackup(file).skipped,3);
});

test('different builds distinguish CSV rows and repeat imports keep their tags',async()=>{
  const app=tracker(),csv=tracker([first]).csvText();
  const tagged=csv.split('\r\n')[1].replace('no,,,','no,No special tunings,,');
  const file={name:'matches.csv',text:csv+'\r\n'+tagged};
  await app.load(file);
  await app.load(file);
  assert.deepEqual(app.writes,[2]);
  assert.equal(app.S.matches[1].build,'deku|none');
});

test('legacy CSV skips repeated rows and matches history at whole-second precision',()=>{
  const app=tracker([{...first,koAssists:1,build:'deku|none'}]);
  app.S.builds=[{id:'deku|none',char:'deku',sp:[]}];
  const old=app.csvText().split('\r\n').map(row=>row.split(',').slice(0,11).join(','));
  const csv=[...old,old[1]].join('\r\n');
  assert.equal(tracker().importCsv(csv).skipped,1);
  assert.equal(app.importCsv(csv).skipped,2);
});

test('a backup missing assists still matches its CSV export',async()=>{
  const source=tracker([{...first,koAssists:2}]),dest=tracker();
  await dest.load(await source.send('#bakBtn'));
  await dest.load(await source.send('#csvBtn'));
  assert.deepEqual(dest.writes,[1]);
});

test('an unknown assist count can only stand in for one CSV row',async()=>{
  for(const order of [[1,2],[2,null],[null,2]]){
    const source=tracker(order.map(koAssists=>({...first,koAssists}))),dest=tracker([first]);
    const csv=await source.send('#csvBtn');
    await dest.load(csv);
    await dest.load(csv);
    assert.deepEqual(dest.writes,[2]);
  }
});

test('a backup of a CSV import skips the same CSV but preserves distinct IDs in the backup',async()=>{
  const source=tracker([first]),a=tracker(),b=tracker(),csv=await source.send('#csvBtn');
  await a.load(csv);
  await b.load(csv);
  await b.load(await a.send('#bakBtn'));
  assert.deepEqual(b.writes,[1]);
  const original=b.S.matches[0];
  const r=b.importBackup(backup([first,original,{...first,id:'m3'}]));
  assert.deepEqual(Array.from(r.ms,m=>m.id),['m1','m3']);
});

test('the same CSV after a backup round trip is still a duplicate',async()=>{
  const csv=await tracker([{...first,koAssists:2}]).send('#csvBtn');
  const a=tracker(),b=tracker();
  await a.load(csv);
  await b.load(await a.send('#bakBtn'));
  await b.load(csv);
  assert.deepEqual(b.writes,[1]);
});

test('reimporting a CSV with Power+ and Boost keeps one match',async()=>{
  const build='deku|x-boost+x-power',source=tracker([{...first,build}]),dest=tracker();
  source.S.spCustom=[{id:'x-power',name:'Power+'},{id:'x-boost',name:'Boost'}];
  source.S.builds=[{id:build,char:'deku',sp:['x-power','x-boost']}];
  const csv=await source.send('#csvBtn');
  await dest.load(csv);
  await dest.load(csv);
  assert.deepEqual(dest.writes,[1]);
  assert.equal(dest.S.matches[0].build,build);
});

test('CSV uses the same tuning IDs and two-slot limit as imported builds',async()=>{
  const dest=tracker(),[header,row]=tracker([first]).csvText().split('\r\n');
  const labels=['Power + Boost','boost + POWER!','Power + Boost + Speed','Power + Power','Power','Boost + Speed'];
  const text=[header,...labels.map(b=>row.replace('no,,,','no,'+b+',,'))].join('\r\n');
  await dest.load({name:'builds.csv',text});
  assert.deepEqual(Array.from(dest.S.matches,m=>m.build),['deku|x-boost+x-power','deku|x-power','deku|x-boost+x-speed']);
});

for(const assists of [[2],[1,2]]){
  test('restored CSV matches the original backup for '+assists.length+(assists.length===1?' row':' rows'),async()=>{
    const source=tracker(assists.map((koAssists,i)=>({...first,id:'m'+i,koAssists,build:null})));
    const a=tracker(),b=tracker();
    await a.load(await source.send('#csvBtn'));
    await b.load(await a.send('#bakBtn'));
    await b.load(await source.send('#bakBtn'));
    assert.deepEqual(b.writes,[assists.length]);
  });
}

test('a restored backup still matches CSV history with known assists',async()=>{
  const source=tracker([{...first,koAssists:2}]),a=tracker(),b=tracker();
  await a.load(await source.send('#bakBtn'));
  await b.load(await source.send('#csvBtn'));
  await b.load(await a.send('#bakBtn'));
  await b.load(await a.send('#csvBtn'));
  assert.deepEqual(b.writes,[1]);
});

test('CSV history reserves exact assist counts before matching missing ones',async()=>{
  const source=tracker([{...first,koAssists:2}]),dest=tracker();
  await dest.load(await source.send('#csvBtn'));
  const unknown={...first,id:'m0'},two={...first,id:'m2',koAssists:2},three={...first,id:'m3',koAssists:3};
  const added=rows=>Array.from(dest.importBackup(backup(rows)).ms,m=>m.id);
  assert.deepEqual(added([unknown,two,three]),['m0','m3']);
  assert.deepEqual(added([three]),['m3']);
  delete dest.S.matches[0].koAssists;
  assert.deepEqual(added([two,unknown,three]),['m2','m3']);
  assert.deepEqual(added([two,three]),['m3']);
});
