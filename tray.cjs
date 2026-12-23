const fs=require('node:fs'),path=require('node:path');
const {samePath}=require('./versions.cjs');
function install({app,Menu,Tray,shell,nativeImage,Notification,ipcMain:raw},win,icon,show,ipcMain=raw,hidden=false,newest={mine:true}){
  const file=path.join(app.getPath('userData'),'desktop-preferences.json');
  const login={path:process.execPath,args:['--tray'],name:'MHUR Tracker Community'};
  const canStart=app.isPackaged&&process.platform==='win32';
  let prefs={background:true},fresh=!fs.existsSync(file),quitting=false,tray=null;
  if(!fresh)try{prefs={...prefs,...JSON.parse(fs.readFileSync(file,'utf8'))}}catch{}
  const save=()=>{
    fs.writeFileSync(file+'.tmp',JSON.stringify(prefs));
    fs.renameSync(file+'.tmp',file);
  };
  // Windows can report openAtLogin as false while our own entry is there and enabled, so look at
  // the entry itself. It only lists entries for the path you ask about, and all copies share one
  // entry, so ask about every copy we know of.
  function entry(){
    for(const file of new Set([login.path,newest.path,prefs.path])){
      if(typeof file!=='string'||!file)continue;
      const status=app.getLoginItemSettings({...login,path:file});
      const item=(status.launchItems||[]).find(i=>i.name===login.name);
      if(item)return {enabled:item.enabled,path:file};
      if(status.openAtLogin)return {enabled:status.executableWillLaunchAtLogin,path:file};
    }
    return null;
  }
  function registered(){
    return canStart&&!!entry()?.enabled;
  }
  // Always points at the newest copy, even when it's switched on from an older one.
  function setStartup(enabled){
    if(!canStart)return;
    const file=newest.mine||!newest.path?login.path:newest.path;
    app.setLoginItemSettings({...login,path:file,openAtLogin:enabled,enabled});
    prefs.startup=enabled;
    prefs.path=file;
    save();
  }
  const ready=()=>tray&&!tray.isDestroyed();
  let status='Starting',tracking=null,busy=true;
  function snapshot(){
    return {available:!!ready(),canStart,startup:registered(),background:prefs.background};
  }
  function refresh(){
    if(!ready())return;
    tray.setToolTip('MHUR Tracker · '+status);
    tray.setContextMenu(Menu.buildFromTemplate([
      {label:'Open MHUR Tracker',click:show},
      {label:status,enabled:false},
      {label:tracking?'Stop tracking':'Start tracking',enabled:tracking!==null,
        click:()=>win.webContents.send('desktop:toggle')},
      {label:'Open stats website',click:()=>shell.openExternal('https://mhur-tracker.rumble-stats.workers.dev/')},
      {type:'separator'},
      {label:'Quit MHUR Tracker',click:()=>app.quit()}
    ]));
  }
  try{
    tray=new Tray(nativeImage.createFromPath(icon).resize({width:24,height:24}));
    tray.on('click',show);
    refresh();
  }catch{tray?.destroy();tray=null}
  // On by default, also for profiles from before this setting existed. If the entry went missing
  // or points at an older copy, the newest one takes it over. One turned off in Task Manager is
  // still there, just disabled, and stays that way.
  try{
    const now=canStart?entry():null,want=newest.mine||!newest.path?login.path:newest.path;
    if(ready()&&canStart&&!newest.temporary&&(now?now.enabled&&prefs.startup!==false&&!samePath(now.path,want):prefs.startup!==false)){
      setStartup(true);
    }else if(fresh)save();
  }catch{console.warn('Could not configure Windows startup')}
  win.once('ready-to-show',()=>{
    if(!ready()||!hidden&&!process.argv.includes('--tray'))show();
  });
  const quit=()=>{quitting=true};
  app.on('before-quit',quit);
  win.on('query-session-end',quit);
  app.on('will-quit',()=>tray?.destroy());
  win.on('close',e=>{
    if(quitting||!ready()||!prefs.background)return;
    e.preventDefault();win.hide();
    if(!prefs.notified&&Notification.isSupported()){
      prefs.notified=true;
      try{
        save();
        const notice=new Notification({title:'MHUR Tracker',body:'Still running in the system tray. Use Quit MHUR Tracker to exit.',icon});
        notice.on('click',show);notice.show();
      }catch{}
    }
  });
  ipcMain.handle('desktop:prefs',(e,change)=>{
    if(e.sender!==win.webContents)throw Error('Unknown window');
    if(typeof change?.startup==='boolean')setStartup(change.startup);
    if(typeof change?.background==='boolean'){prefs.background=change.background;save()}
    return snapshot();
  });
  ipcMain.handle('desktop:hide',e=>{
    if(e.sender===win.webContents&&ready())win.hide();
  });
  ipcMain.on('desktop:status',(e,value)=>{
    if(e.sender!==win.webContents||typeof value?.tracking!=='boolean'||typeof value.title!=='string')return;
    const title=value.title.slice(0,72);
    busy=value.busy!==false;
    if(status===title&&tracking===value.tracking)return;
    tracking=value.tracking;status=title;refresh();
  });
  // True when the tracker is only sitting in the tray with no game or match open.
  return {busy:()=>busy,idle:()=>!!ready()&&!win.isDestroyed()&&!win.isVisible()&&!busy};
}
module.exports={install};
