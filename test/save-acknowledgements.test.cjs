const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');

const source=readFileSync(require.resolve('../app/app.js'),'utf8');
const match={id:'before',char:'deku',mode:'Ranked',win:true,at:1000};
const backup={app:'mhur-tracker',matches:[{...match,id:'new',at:200000}],state:{custom:[{id:'c-1',name:'Extra'}]},
  portraits:{deku:'data:image/png;base64,AAAA'},builds:{builds:[{char:'deku',sp:[]}]}};
const noop=()=>{};

// Run the renderer and its normal load path without Electron, timers or live services.
async function tracker(disk={matches:[match]},input={name:'backup.json',text:JSON.stringify(backup)}){
  const status={classList:{toggle:noop},append(button){this.retry=button}};
  const elements={'#saveStatus':status},messages=[];
  const element=id=>elements[id]??={hidden:true,addEventListener:noop};
  const api={
    shots:{onState:noop,onNew:noop},openFile:async()=>input,
    load:async()=>structuredClone(disk),
    save:async(key,value)=>{
      const copy=structuredClone(value);
      if(key===api.fail)throw new Error('disk full');
      disk[key]=copy;
    }
  };
  const window={mhur:api,addEventListener:noop,notify:(text,action)=>messages.push({text,action})};
  await runInNewContext(source.replace(/^boot\(\);/m,`
    render=renderPicker=close=route=updateDrop=renderAuto=labInit=detStart=()=>{};
    toast=window.notify;
    Object.assign(window,{S,clearAll,ensureBuild,savePortrait});
    boot();`),{
    window,location:{},MutationObserver:class{observe(){}},setInterval:noop,
    HTMLElement:class{},customElements:{define:noop},
    document:{createElement:()=>({}),querySelector:element,getElementById:element,addEventListener:noop}
  });
  return {element,ensureBuild:window.ensureBuild,savePortrait:window.savePortrait,
    api,disk,status,messages,state:window.S,clear:window.clearAll,importFile:element('#impBtn').onclick};
}

function failed(messages){
  assert.match(messages.at(-1).text,/disk full/);
  assert.doesNotMatch(messages.map(m=>m.text).join(' '),/Added|already here|cleared|are back/);
  messages.pop();
}

for(const key of ['matches','state','builds','portraits']){
  test('backup import can retry a failed '+key+' save',async()=>{
    const app=await tracker();
    app.api.fail=key;await app.importFile();
    failed(app.messages);
    assert.equal(app.state.matches.length,1);
    assert.deepEqual(app.disk.matches,[match]);
    app.api.fail=null;await app.importFile();
    assert.match(app.messages.pop().text,/Added 1 match/);
    const {state}=await tracker(app.disk);
    assert.deepEqual(Array.from(state.matches,m=>m.id),['before','new']);
    assert.equal(state.custom[0].name,'Extra');
    assert.equal(state.builds[0].id,'deku|none');
    assert.deepEqual({...state.portraits},backup.portraits);
    await app.importFile();
    assert.match(app.messages.pop().text,/already here/);
  });
}

test('CSV import waits for the build save and can retry it',async()=>{
  const app=await tracker(undefined,{name:'history.csv',text:'character,champion,build,costume\ndeku,no,Extra,Blue'});
  let release;
  const save=app.api.save,promise=new Promise(resolve=>release=resolve);
  app.api.fail='builds';
  app.api.save=async(k,v)=>{if(k==='builds')await promise;return save(k,v)};
  const importing=app.importFile();
  await new Promise(setImmediate);
  assert.equal(app.messages.length,0);
  release();
  await importing;
  failed(app.messages);
  app.api.fail=null;await app.importFile();
  const {state}=await tracker(app.disk);
  assert.equal(state.matches[1].build,'deku|x-extra');
  assert.equal(state.builds[0].costume,'Blue');
});

test('clear preserves history and allows retry after a save error',async()=>{
  const app=await tracker();
  app.api.fail='matches';await app.clear();
  failed(app.messages);
  assert.equal(app.state.matches[0].id,match.id);
  assert.deepEqual(app.disk.matches,[match]);
  app.api.fail=null;await app.clear();
  assert.equal((await tracker(app.disk)).state.matches.length,0);
});

test('Undo can retry restoring matches after a save error',async()=>{
  const app=await tracker();await app.clear();
  const undo=app.messages.pop();
  assert.match(undo.text,/cleared/);
  app.api.fail='matches';await undo.action.fn();
  failed(app.messages);
  assert.equal((await tracker(app.disk)).state.matches.length,0);
  assert.equal(app.state.matches.length,0);
  assert.match(app.status.textContent,/Undo failed/);
  assert.equal(app.status.retry.textContent,'Retry Undo');
  app.state.matches=[{...match,id:'after'}];
  app.api.fail=null;
  await app.status.retry.onclick();
  assert.match(app.status.textContent,/Saved on this PC/);
  assert.match(app.messages.pop().text,/are back/);
  const {state}=await tracker(app.disk);
  assert.deepEqual(Array.from(state.matches,m=>m.id),['before','after']);
});

// The main process serializes writes to each file. Hold one queue open.
function hold(api,key){
  let release;
  let writes=new Promise(resolve=>release=resolve);
  const save=api.save;
  api.save=(k,v)=>{
    if(k!==key)return save(k,v);
    const copy=structuredClone(v);
    return writes=writes.catch(noop).then(()=>save(k,copy));
  };
  return ()=>{release();return writes.catch(noop)};   // the caller handles any save error
}

test('an import started during Undo skips the match being restored',async()=>{
  const app=await tracker(undefined,{name:'old.json',text:JSON.stringify({app:backup.app,matches:[match]})});
  await app.clear();
  const release=hold(app.api,'matches');
  const undo=app.messages.pop().action.fn(),importing=app.importFile();
  await new Promise(setImmediate);
  await release();
  await Promise.all([undo,importing]);
  assert.equal(app.state.matches.length,1);
  assert.equal((await tracker(app.disk)).state.matches.length,1);
  assert.ok(app.messages.some(m=>/already here/.test(m.text)));
});

for(const key of ['state','builds','portraits']){
  test('import preserves a concurrent '+key+' edit',async()=>{
    const app=await tracker(),$=app.element;
    const release=hold(app.api,key),importing=app.importFile();
    await new Promise(setImmediate);
    if(key==='state'){
      $('#cName').value='Manual';$('#cAlt').value='';$('#cRole').value='A';
      $('#cAdd').onclick();
    }else if(key==='builds')app.ensureBuild('other',[],'auto');
    else app.savePortrait('other',backup.portraits.deku,true);
    await release();await importing;
    for(const state of [app.state,(await tracker(app.disk)).state]){
      if(key==='state')assert.deepEqual(Array.from(state.custom,c=>c.name).sort(),['Extra','Manual']);
      if(key==='builds')assert.deepEqual(Array.from(state.builds,b=>b.char).sort(),['deku','other']);
      if(key==='portraits')assert.deepEqual(Object.keys(state.portraits).sort(),['deku','other']);
    }
  });
}

test('import keeps a hidden build that was equipped again during the save',async()=>{
  const app=await tracker({matches:[match],builds:{builds:[{char:'other',sp:[],hide:true}]}});
  const release=hold(app.api,'builds'),importing=app.importFile();
  await new Promise(setImmediate);
  app.ensureBuild('other',[],'auto');
  await release();await importing;
  for(const state of [app.state,(await tracker(app.disk)).state]){
    assert.deepEqual(Array.from(state.builds,b=>[b.char,b.hide]).sort(),[['deku',false],['other',false]]);
  }
});

test('a failed import cannot overwrite a match being restored by Undo',async()=>{
  const file={name:'new.json',text:JSON.stringify({app:backup.app,matches:backup.matches})};
  const app=await tracker(undefined,file);
  await app.clear();
  const save=app.api.save;
  app.api.save=async(k,v)=>{
    if(k==='matches'&&v.length>1)throw new Error('disk full');
    return save(k,v);
  };
  const release=hold(app.api,'matches');
  const undo=app.messages.pop().action.fn(),importing=app.importFile();
  await new Promise(setImmediate);
  await release();
  await Promise.all([undo,importing]);
  assert.ok(app.messages.some(m=>/disk full/.test(m.text)));
  assert.ok(app.messages.some(m=>/are back/.test(m.text)));
  assert.doesNotMatch(app.messages.map(m=>m.text).join(' '),/Added/);
  for(const state of [app.state,(await tracker(app.disk)).state]){
    assert.deepEqual(Array.from(state.matches,m=>m.id),[match.id]);
  }
  app.api.save=save;
  await app.importFile();
  assert.deepEqual(app.disk.matches.map(m=>m.id),[match.id,'new']);
});
