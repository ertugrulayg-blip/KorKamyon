// Oyun sayfasına köprüler: window.steam ve window.tiktok. Yalnız masaüstü sürümünde vardır.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('steam', {
  durum: () => ipcRenderer.invoke('steam:durum'),
  odaKur: () => ipcRenderer.invoke('steam:kur'),
  odayaGir: (lobi) => ipcRenderer.invoke('steam:gir', lobi),
  davet: () => ipcRenderer.invoke('steam:davet'),
  ayril: () => ipcRenderer.invoke('steam:ayril'),
  gonder: (kime, metin) => ipcRenderer.send('steam:gonder', kime, metin),
  paket: (f) => ipcRenderer.on('steam:paket', (e, kimden, metin) => f(kimden, metin)),
  olay: (f) => ipcRenderer.on('steam:olay', (e, o) => f(o)),
});

// TikTok canlı yayın köprüsü: window.tiktok (bağlantıyı ana süreç kurar, desktop/tiktok.cjs)
contextBridge.exposeInMainWorld('tiktok', {
  baglan: (ad) => ipcRenderer.invoke('tiktok:baglan', ad),
  kes: () => ipcRenderer.invoke('tiktok:kes'),
  olay: (f) => ipcRenderer.on('tiktok:olay', (e, o) => f(o)),
  pencere: (dikey) => ipcRenderer.invoke('pencere:yon', dikey), // dikey yayın penceresi (9:16)
});
