const fs=require('node:fs'),path=require('node:path');
function install({app,Menu,Tray,shell,nativeImage,Notification,ipcMain:raw},win,icon,show,ipcMain=raw){
  const file=path.join(app.getPath('userData'),'desktop-preferences.json');
  const login={path:process.execPath,args:['--tray'],name:'MHUR Tracker Community'};
  const canStart=app.isPackaged&&process.platform==='win32';
  let prefs={background:true},fresh=!fs.existsSync(file),quitting=false,tray=null;
  if(!fresh)try{prefs={...prefs,...JSON.parse(fs.readFileSync(file,'utf8'))}}catch{}
  const save=()=>{
    fs.writeFileSync(file+'.tmp',JSON.stringify(prefs));
    fs.renameSync(file+'.tmp',file);
  };
  function registered(){
    if(!canStart)return false;
    const status=app.getLoginItemSettings(login);
    return status.openAtLogin&&status.executableWillLaunchAtLogin;
  }
  function setStartup(enabled){
    if(!canStart)return;
    app.setLoginItemSettings({...login,openAtLogin:enabled,enabled});
    prefs.startup=enabled;
    prefs.path=process.execPath;
    save();
  }
  const ready=()=>tray&&!tray.isDestroyed();
  let status='Starting',tracking=null;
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
  // Only set the default on first launch. Do not undo an external Windows opt-out.
  try{
    if(ready()&&canStart&&(fresh||prefs.startup===true&&prefs.path!==process.execPath)){
      setStartup(true);
    }else if(fresh)save();
  }catch{console.warn('Could not configure Windows startup')}
  win.once('ready-to-show',()=>{
    if(!ready()||!process.argv.includes('--tray'))show();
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
    if(status===title&&tracking===value.tracking)return;
    tracking=value.tracking;status=title;refresh();
  });
}
module.exports={install};
