// The only bridge between the app window and the rest of the PC.
const { contextBridge, ipcRenderer } = require('electron');
const call = (ch, ...a) => ipcRenderer.invoke(ch, ...a);
const on = (ch, cb) => { const f = (_e, ...a) => cb(...a); ipcRenderer.on(ch, f); return () => ipcRenderer.removeListener(ch, f) };

contextBridge.exposeInMainWorld('mhur', {
  load: () => call('store:load'),
  save: (key, value) => call('store:save', key, value),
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
