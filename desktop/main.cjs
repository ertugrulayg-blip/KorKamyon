// Masaüstü sürümü (Electron): oyunu yerel bir sunucudan pencerede açar. Çalıştırma: npm run desktop
const { app, BrowserWindow, session, Menu, ipcMain, screen } = require('electron'), http = require('http'), fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..');
const steam = require('./steam.cjs'); // Steam varsa lobi ve Steam üzerinden bağlantı; yoksa PeerJS
steam.arayuzAc();
const tiktok = require('./tiktok.cjs'); // TikTok canlı yayın: hediye ve kalpler oyuna gelir
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
// ES modülleri file:// üzerinden yüklenemediği için dosyalar yalnız bu bilgisayardan erişilen bir sunucuyla verilir
const sunucu = http.createServer((q, r) => {
  const yol = decodeURIComponent(q.url.split('?')[0]), f = path.join(KOK, yol === '/' ? 'index.html' : yol);
  if (!f.startsWith(KOK + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TUR[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((wc, izin, cb) => cb(izin === 'media')); // sesli sohbet için mikrofon
  sunucu.listen(0, '127.0.0.1', () => {
    const w = new BrowserWindow({ width: 1280, height: 720, minWidth: 800, minHeight: 500, backgroundColor: '#101418', title: 'Road Hogs', autoHideMenuBar: true, webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.cjs') } });
    steam.baslat(w); tiktok.baslat(w);
    w.loadURL(`http://localhost:${sunucu.address().port}/`);
    w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  });
});
// TikTok yayını için pencereyi dikey (9:16, telefon ekranı gibi) ya da yatay (16:9) yapar.
ipcMain.handle('pencere:yon', (e, dikey) => {
  const w = BrowserWindow.fromWebContents(e.sender); if (!w) return false;
  if (w.isFullScreen()) w.setFullScreen(false);
  if (w.isMaximized()) w.unmaximize();
  const alan = screen.getDisplayMatching(w.getBounds()).workArea;
  if (dikey) {
    const yukseklik = Math.round(alan.height * 0.92); // başlık çubuğuna yer kalsın
    w.setMinimumSize(360, 500); w.setContentSize(Math.round((yukseklik * 9) / 16), yukseklik);
  } else { w.setMinimumSize(800, 500); w.setContentSize(1280, 720); }
  w.center(); return true;
});
app.on('window-all-closed', () => app.quit());
