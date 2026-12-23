// The only bridge between the app window and the rest of the PC.
const { contextBridge, ipcRenderer } = require('electron');
const call = (ch, ...a) => ipcRenderer.invoke(ch, ...a);
const on = (ch, cb) => { const f = (_e, ...a) => cb(...a); ipcRenderer.on(ch, f); return () => ipcRenderer.removeListener(ch, f) };

contextBridge.exposeInMainWorld('mhur', {
  load: () => call('store:load'),
  save: (key, value, proof) => call('store:save', key, value, proof),
  seasons:online=>call('app:seasons',online===true),
  roster:local=>call('season:roster',local),
  recent:{note:info=>ipcRenderer.send('recent:note',info),action:name=>call('recent:action',name)},
  desktop:{prefs:value=>call('desktop:prefs',value),hide:()=>call('desktop:hide'),status:value=>ipcRenderer.send('desktop:status',value),onToggle:cb=>on('desktop:toggle',cb)},
  lab: {login:url=>call('lab:login',url),verify:()=>call('lab:verify'),status:()=>call('lab:status'),configure:s=>call('lab:settings',s),withdraw:()=>call('lab:withdraw')},
  notify: body => call('notify', body),
  focus: () => call('app:focus'),
  shots: {
    steam: () => call('shots:steam'),
    windows: () => call('shots:windows'),
    pick: start => call('shots:pick', start),
    watch: dir => call('shots:watch', dir),
    read: p => call('shots:read', p),
    onNew: cb => on('shots:new', cb),
    onState: cb => on('shots:state', cb)
  },
  ocr: images => call('ocr:read', images),
  cap: {
    list: () => call('cap:list'),
    find: want => call('cap:find', want),
    use: id => call('cap:use', id),
    cpu: () => call('app:cpu')
  },
  attention: on => call('app:attention', on),
  saveFile: o => call('file:save', o),
  openFile: o => call('file:open', o),
  showFile: p => call('file:show', p),
  copyImage: png => call('clip:image', png),
  copyText: t => call('clip:text', t),
  update: {
    state: () => call('update:state'),
    check: () => call('update:check'),
    install: () => call('update:install'),
    page: () => call('update:page'),
    onState: cb => on('update:state', cb)
  },
  info: () => call('app:info'),
  openData: () => call('app:openData')
});
