const path=require('node:path');
const {pathToFileURL}=require('node:url');
const home=pathToFileURL(path.join(__dirname,'app','index.html')).href;
const links=new Set(['https://mhur-tracker.rumble-stats.workers.dev/',
  'https://ultrarumble.com/','https://ultrarumble.com/characters','https://discord.gg/9FhGVJVMa']);

function trusted(win,frame){
  return !!win&&!win.isDestroyed()&&!!frame&&frame===win.webContents.mainFrame&&
    frame.url.split('#')[0]===home;
}

function guard(ipc,getWindow){
  return {
    handle(channel,fn){
      ipc.handle(channel,(e,...args)=>{
        const win=getWindow();
        if(!trusted(win,e.senderFrame)||e.sender!==win.webContents)throw Error('Untrusted source');
        return fn(e,...args);
      });
    },
    on(channel,fn){
      ipc.on(channel,(e,...args)=>{
        const win=getWindow();
        if(trusted(win,e.senderFrame)&&e.sender===win.webContents)fn(e,...args);
      });
    }
  };
}

function protect(win,shell){
  const web=win.webContents;
  const visit=url=>{
    if(trusted(win,web.mainFrame)&&links.has(url))shell.openExternal(url).catch(()=>{});
  };
  web.setWindowOpenHandler(({url})=>{visit(url);return {action:'deny'}});
  web.on('will-navigate',(e,url)=>{e.preventDefault();visit(url)});
  web.on('will-frame-navigate',e=>{if(!e.isMainFrame)e.preventDefault()});
  web.on('will-attach-webview',e=>e.preventDefault());
}

function taskbar(win,icon){
  if(process.platform!=='win32')return;
  const apply=()=>{
    win.setAppDetails({appId:'com.mhurtracker.app',appIconPath:process.execPath,
      appIconIndex:0,relaunchCommand:'"'+process.execPath+'"',relaunchDisplayName:'MHUR Tracker'});
    win.setIcon(icon);
  };
  win.setSkipTaskbar(false);
  apply();
  win.on('show',apply);
  win.on('restore',apply);
}
module.exports={trusted,guard,protect,taskbar};
