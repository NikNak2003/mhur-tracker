// Run with node --test tests/backup-roundtrip.test.cjs. No Electron or game needed.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = fs.readFileSync(path.join(__dirname, '..', 'app', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const lines = source.split('\n');

// The renderer is a single script. Load its backup handler and helpers in isolation.
function indexOfLine(prefix) {
  const matches = lines.flatMap((line,i) => line.startsWith(prefix) ? [i] : []);
  assert.equal(matches.length, 1, 'Expected a single line starting with ' + prefix);
  return matches[0];
}
function block(start, end) {
  const first = indexOfLine(start), last = indexOfLine(end);
  assert(first < last);
  return lines.slice(first,last).join('\n');
}
const renderer = [
  'const ROSTER=[];',
  ...['const ROLES=', 'const modeName=', 'let S=', 'const all=', 'const byId=',
    'const valid=', 'const norm=', 'const okImg=', 'function newId()',
    'const pad2=', 'const stamp=', 'const today=', 'const intOrNull=', 'const dupe='].map(prefix => lines[indexOfLine(prefix)]),
  block("$('#bakBtn').onclick=", 'function parseCsv('),
  block('function importBackup(', "$('#impBtn').onclick="),
  block('function validMinutes(', 'function averageKOs('),
  block('function start(char)', 'function presence('),
  block('function advance(f,v,i,now)', 'function finalAssists('),
  block('function matchTrace(', 'function showReviewGraph('),
  'globalThis.harness={S, importBackup, validMinutes, validTrace, start, observe, finish, matchTrace};'
].join('\n');
function createContext() {
  const button = {};
  let saved;
  const context = vm.createContext({
    $: id => {assert.equal(id, '#bakBtn'); return button;},
    toast: () => {},
    API: {saveFile: async value => { saved = value; return null; }}
  }, {codeGeneration:{strings:false,wasm:false}});
  vm.runInContext(renderer, context, {filename:'backup-renderer.js', timeout:1000});
  return {h: context.harness, exportBackup: async () => {
    await button.onclick();
    assert(saved && typeof saved.data === 'string');
    return JSON.parse(saved.data);
  }};
}
const clone = x => JSON.parse(JSON.stringify(x));
const makeMatch = h => {
  const match = {
    id:'synthetic-001', char:'synthetic-character', mode:'Ranked',
    win:true, kos:3, dmg:1450, rec:127, secs:241, est:false,
    at:Date.parse('2025-02-01T09:00:00Z'), shots:0, build:null, koAssists:2
  };
  const run = {
    char:match.char, fields:[{value:1450},{value:3},{value:2}],
    minutes:[[0,null,0,0],[1,200,1,null],[2,700,1,1],[3,1100,2,2],[4,1450,3,2]],
    initial:[[0,0,0],[0,1,0],[0,2,0]],
    changes:[[51,0,200],[53,1,1],[99,0,700],[104,2,1],[151,0,1100],[158,1,2],[171,2,2],[232,0,1450],[233,1,3]],
    deaths:1, revives:1
  };
  match.performance = clone(h.finish(run, match));
  return match;
};
async function makeBackup() {
  const {h, exportBackup} = createContext();
  const match = makeMatch(h);
  h.S.matches = [match];
  const backup = await exportBackup();
  assert.deepEqual(backup.matches[0], match);
  assert.equal(h.validMinutes(match.performance.minutes,match.dmg,match.kos,match.koAssists),true);
  assert.equal(h.validTrace(h.matchTrace(match),match.dmg,match.kos),true);
  return {backup,match};
}

test('export includes a valid timeline and KO assists', async () => {
  const {backup,match} = await makeBackup();
  assert.deepEqual(backup.matches[0].performance,match.performance);
  assert.equal(backup.matches[0].koAssists,2);
});
test('backup round trip preserves the entire match, including its performance timeline', async () => {
  const {backup,match}=await makeBackup();
  const {h}=createContext();
  const restored=clone(h.importBackup(backup));
  assert.equal(restored.ms.length,1);
  assert.equal(restored.skipped,0);
  assert.deepEqual(restored.ms[0],match);
});
test('backup round trip preserves KO assists without a timeline', async () => {
  const {backup}=await makeBackup();
  delete backup.matches[0].performance;
  const {h}=createContext();
  const restored=clone(h.importBackup(backup));
  assert.equal(restored.ms[0].koAssists,2);
});

test('a timeline match without a final result keeps its flags and build',async()=>{
  const {h,exportBackup}=createContext();
  const m=makeMatch(h);
  Object.assign(m,{win:false,noResult:true,timeline:true,build:m.char+'|none',rec:null,est:true});
  h.S.matches=[m];
  const restored=clone(createContext().h.importBackup(await exportBackup()));
  assert.deepEqual(restored.ms,[m]);
});
test('older backup without timeline or assists remains importable', async () => {
  const {backup,match}=await makeBackup();
  const old=clone(match);
  delete old.performance; delete old.koAssists; delete old.win; old.place=1;
  const {h}=createContext();
  const r=clone(h.importBackup({...backup,matches:[old]}));
  assert.equal(r.ms.length,1);
  assert.equal(r.ms[0].win,true);
  assert.equal(r.ms[0].dmg,1450);
  assert.equal(Object.hasOwn(r.ms[0],'performance'),false);
  assert.equal(Object.hasOwn(r.ms[0],'koAssists'),false);
});
test('an existing match with the same ID is skipped even if its timestamp differs',async()=>{
  const {backup,match}=await makeBackup();
  const {h}=createContext();
  for(const at of [match.at,match.at+120000]){
    h.S.matches=[{...match,at}];
    const r=h.importBackup(backup);
    assert.equal(r.ms.length,0);
    assert.equal(r.skipped,1);
  }
});
test('a repeated record in the same backup is skipped', async () => {
  const {backup,match}=await makeBackup();
  const {h}=createContext();
  const r=clone(h.importBackup({...backup,matches:[match,clone(match)]}));
  assert.equal(r.ms.length,1);
  assert.equal(r.skipped,1);
});

function importOne(match) {
  const {h}=createContext();
  const r=clone(h.importBackup({app:'mhur-tracker',v:1,matches:[match]}));
  assert.equal(r.ms.length,1);
  assert.equal(r.skipped,0);
  return r.ms[0];
}
function without(obj,...keys) {
  const copy=clone(obj);
  for(const k of keys)delete copy[k];
  return copy;
}
test('known zero KO assists and zero observations are not missing',()=>{
  const m=makeMatch(createContext().h);
  m.koAssists=0;
  m.performance={
    char:m.char,minutes:[[0,null,0,0]],changes:[],
    initial:[[0,1,0],[0,2,0]],deaths:0,revives:0,lastAssists:0
  };
  const r=importOne(m);
  assert.equal(r.koAssists,0);
  assert.deepEqual(r.performance,m.performance);
});
test('missing or unknown KO assists are never fabricated from the last HUD reading',()=>{
  const m=makeMatch(createContext().h);
  delete m.koAssists;
  for(const value of [undefined,null]){
    const row=clone(m);
    if(value!==undefined)row.koAssists=value;
    const r=importOne(row);
    assert.equal(Object.hasOwn(r,'koAssists'),false);
    assert.deepEqual(r.performance,m.performance);
    assert.equal(r.performance.lastAssists,2);
  }
});
test('invalid KO assists are ignored, valid performance stays intact',()=>{
  const m=makeMatch(createContext().h);
  for(const value of [-1,100,1.25,'2',true,{},[]]){
    const r=importOne({...m,koAssists:value});
    assert.equal(Object.hasOwn(r,'koAssists'),false);
    assert.deepEqual(r.performance,m.performance);
    assert.equal(r.dmg,m.dmg);
  }
});
test('legacy optional telemetry fields can be missing',()=>{
  const m=makeMatch(createContext().h);
  m.performance=without(m.performance,'initial','deaths','revives','lastAssists');
  delete m.koAssists;
  const r=importOne(m);
  assert.deepEqual(r.performance,m.performance);
  assert.equal(Object.hasOwn(r,'koAssists'),false);
});
test('empty observation arrays can preserve independently observed death/revive counts',()=>{
  const m=makeMatch(createContext().h);
  m.performance={char:m.char,minutes:[],changes:[],initial:[],deaths:1,revives:0};
  assert.deepEqual(importOne(m).performance,m.performance);
});

test('unexpected performance keys and invalid optional scalar metadata are not copied',()=>{
  const m=makeMatch(createContext().h);
  const expected=without(m.performance,'deaths','revives','lastAssists');
  m.performance={...m.performance,deaths:41,revives:42,lastAssists:999,
    unknownField:{not:'part of the telemetry schema'}};
  const r=importOne(m);
  assert.deepEqual(r.performance,expected);
  assert.equal(r.koAssists,2);
  assert.equal(r.dmg,m.dmg);
});
test('invalid revives do not discard a valid observed death count or timeline',()=>{
  const m=makeMatch(createContext().h);
  const expected=without(m.performance,'revives');
  m.performance.revives=2;
  assert.deepEqual(importOne(m).performance,expected);
});
test('unrecognized match fields and unusable timeline data are ignored',()=>{
  const m=makeMatch(createContext().h);
  for(const performance of [null,[],42,'bad',{}]){
    assert.deepEqual(importOne({...m,performance,extra:true}),without(m,'performance'));
  }
});
test('invalid timeline data is dropped without changing the rest of the match',()=>{
  const m=makeMatch(createContext().h);
  const corruptions=[
    ['wrong character',p=>p.char='other-character'],
    ['missing required minutes',p=>delete p.minutes],
    ['non-array changes',p=>p.changes={}],
    ['oversized minutes',p=>p.minutes=Array.from({length:62},(_,i)=>[i,0,0,0])],
    ['wrong minute row width',p=>p.minutes[0]=[0,0,0]],
    ['negative minute',p=>p.minutes[0][0]=-1],
    ['out-of-range minute',p=>p.minutes.at(-1)[0]=61],
    ['duplicate minute',p=>p.minutes[1][0]=0],
    ['minute all unknown',p=>p.minutes[0]=[0,null,null,null]],
    ['damage exceeds match total',p=>p.minutes.at(-1)[1]=1451],
    ['assist exceeds match total',p=>p.minutes.at(-1)[3]=3],
    ['numeric string',p=>p.minutes[1][1]='200'],
    ['decreasing cumulative minute count',p=>p.minutes.at(-1)[1]=200],
    ['oversized changes',p=>p.changes=Array.from({length:601},(_,i)=>[i+1,0,i+1])],
    ['negative timestamp',p=>p.changes[0][0]=-1],
    ['unsafe timestamp',p=>p.changes.at(-1)[0]=Number.MAX_SAFE_INTEGER+1],
    ['nonfinite timestamp',p=>p.changes.at(-1)[0]=Infinity],
    ['fractional timestamp',p=>p.changes[0][0]=51.5],
    ['malformed tuple',p=>p.changes[0]=[51,0,200,0]],
    ['invalid counter index',p=>p.changes[0][1]=3],
    ['above match damage',p=>p.changes[0][2]=1451],
    ['decreasing change',p=>p.changes[2][2]=100],
    ['repeated counter value',p=>p.changes[2][2]=200],
    ['change equal to initial count',p=>p.changes[0][2]=0],
    ['time out of order',p=>p.changes[1][0]=49],
    ['non-array initial',p=>p.initial='bad'],
    ['missing initial value',p=>p.initial[0]=[0,0]],
    ['duplicate initial counter',p=>p.initial[1]=[0,0,0]],
    ['initial time after change',p=>p.initial[0][0]=52],
    ['initial counter value above change',p=>p.initial[0][2]=500],
    ['oversized initial',p=>p.initial.push([0,2,0])]
  ];
  for(const [name,corrupt] of corruptions){
    const bad=clone(m);
    corrupt(bad.performance);
    const row=importOne(bad);
    assert.deepEqual(row,without(m,'performance'),name);
  }
});

test('matches with equal totals two minutes apart keep their own timelines',async()=>{
  const {backup,match}=await makeBackup();
  const next={...clone(match),id:'synthetic-002',at:match.at+120000};
  next.performance.changes[0][0]=50;
  backup.matches.push(next);
  const restored=clone(createContext().h.importBackup(backup));
  assert.deepEqual(restored.ms,[match,next]);
  assert.equal(restored.skipped,0);
});
test('backup preserves same-second consecutive numeric changes even if the plot rejects them',()=>{
  const m=makeMatch(createContext().h);
  m.performance.changes.splice(1,0,[51,0,300]);
  m.performance.minutes[1][1]=300;
  assert.equal(createContext().h.validTrace(
    [...m.performance.initial,...m.performance.changes].filter(r=>r[1]<2).sort((a,b)=>a[0]-b[0]),
    m.dmg,m.kos),false);
  assert.deepEqual(importOne(m).performance,m.performance);
});
test('legitimate bounds preserve 61 minute samples, 600 changes and time 3600',()=>{
  const m=makeMatch(createContext().h);
  m.secs=3600;
  m.performance={
    char:m.char,minutes:Array.from({length:61},(_,i)=>[i,i*10,0,0]),
    changes:Array.from({length:600},(_,i)=>[(i+1)*6,0,i+1]),
    initial:[[0,0,0],[0,1,0],[0,2,0]],deaths:40,revives:40,lastAssists:2
  };
  assert.deepEqual(importOne(m).performance,m.performance);
});

function observeLongRun(match,readings) {
  const {h}=createContext();
  const run=h.start(match.char);
  const base=1000000; // Synthetic wall-clock origin, positive like Date.now().
  for(const [seconds,values] of readings)h.observe(run,values,base+seconds*1000);
  return clone(h.finish(run,match));
}
test('the maximum KO assist count is kept',()=>{
  const m=makeMatch(createContext().h);
  m.koAssists=99;
  m.performance={char:m.char,minutes:[[0,0,0,99]],changes:[],initial:[[0,2,99]],lastAssists:99};
  assert.deepEqual(importOne(m),m);
});
test('the HUD reader preserves a change after one hour while capping minute rows',()=>{
  const m=makeMatch(createContext().h);
  Object.assign(m,{dmg:130,kos:0,koAssists:0,secs:3600});
  m.performance=observeLongRun(m,[
    [0,[0,0,0]],[1,[0,0,0]],[2,[100,0,0]],[3,[100,0,0]],
    [3601,[100,0,0]],[3602,[130,0,0]],[3603,[130,0,0]]
  ]);
  assert.deepEqual(m.performance.changes,[[2,0,100],[3602,0,130]]);
  assert.deepEqual(m.performance.minutes,[[0,0,0,0],[60,100,0,0]]);
  assert.deepEqual(importOne(m).performance,m.performance);
});
test('the HUD reader preserves a first assist observation after one hour',()=>{
  const m=makeMatch(createContext().h);
  Object.assign(m,{dmg:100,kos:0,koAssists:2,secs:3600});
  m.performance=observeLongRun(m,[
    [0,[0,0,null]],[1,[0,0,null]],[2,[100,0,null]],[3,[100,0,null]],
    [3600,[100,0,null]],[3601,[100,0,2]],[3602,[100,0,2]]
  ]);
  assert.deepEqual(m.performance.initial,[[0,0,0],[0,1,0],[3601,2,2]]);
  assert.deepEqual(m.performance.changes,[[2,0,100]]);
  assert.deepEqual(m.performance.minutes,[[0,0,0,null],[60,100,0,2]]);
  assert.deepEqual(importOne(m).performance,m.performance);
});
