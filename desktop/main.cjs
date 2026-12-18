// Masaüstü sürümü (Electron): oyunu yerel bir sunucudan pencerede açar. Çalıştırma: npm run desktop
const { app, BrowserWindow, session, Menu, ipcMain, screen } = require('electron'), http = require('http'), fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..');
const steam = require('./steam.cjs'); // Steam varsa lobi ve Steam üzerinden bağlantı; yoksa PeerJS
steam.arayuzAc();
const tiktok = require('./tiktok.cjs'); // TikTok canlı yayın: hediye ve kalpler oyuna gelir
// Yayın sürerken oyun hep çizilsin: Chromium başka pencerelerin altında kalan ya da arka plandaki pencereyi
// "gizli" sayıp çizmeyi ve zamanlayıcıları durdurur; o zaman TikTok LIVE Studio'daki görüntü donar.
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
// ES modülleri file:// üzerinden yüklenemediği için dosyalar yalnız bu bilgisayardan erişilen bir sunucuyla verilir
const sunucu = http.createServer((q, r) => {
  const yol = decodeURIComponent(q.url.split('?')[0]), f = path.join(KOK, yol === '/' ? 'index.html' : yol);
  if (!f.startsWith(KOK + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TUR[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((wc, izin, cb) => cb(['media', 'pointerLock', 'fullscreen'].includes(izin))); // mikrofon (sesli sohbet); fare kilidi (kamera tam tur dönsün, imleç ekran kenarına takılmasın); tam ekran
  sunucu.listen(0, '127.0.0.1', () => {
    const dikey = dikeyMi(), olcu = pencereOlcusu(dikey, screen.getPrimaryDisplay().workArea); // ilk açılış dikey (TikTok yayını); son seçim hatırlanır
    const w = new BrowserWindow({ width: olcu.w, height: olcu.h, useContentSize: true, minWidth: olcu.minW, minHeight: 500, backgroundColor: '#101418', title: 'Road Hogs', autoHideMenuBar: true, webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.cjs'), backgroundThrottling: false } });
    steam.baslat(w); tiktok.baslat(w);
    w.loadURL(`http://localhost:${sunucu.address().port}/`);
    w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    // Küçültülen pencereyi Windows hiç çizmez, yayındaki görüntü donar. Bu yüzden küçültünce pencere küçülmez,
    // öteki pencerelerin arkasına geçer: oyun arkada çizilmeye devam eder, yayın akar (2026-12-17).
    w.on('minimize', () => { w.restore(); w.blur(); });
  });
});
// TikTok yayını için pencereyi dikey (9:16, telefon ekranı gibi) ya da yatay (16:9) yapar.
ipcMain.handle('pencere:yon', (e, dikey) => {
  const w = BrowserWindow.fromWebContents(e.sender); if (!w) return false;
  if (w.isFullScreen()) w.setFullScreen(false);
  if (w.isMaximized()) w.unmaximize();
  const o = pencereOlcusu(!!dikey, screen.getDisplayMatching(w.getBounds()).workArea);
  w.setMinimumSize(o.minW, 500); w.setContentSize(o.w, o.h); w.center();
  try { fs.writeFileSync(AYAR, JSON.stringify({ dikey: !!dikey })); } catch (e) {} // sonraki açılışta aynı yönde başlar
  return true;
});
// Pencere yönü kullanıcı klasöründe saklanır; kayıt yoksa dikey açılır.
const AYAR = path.join(app.getPath('userData'), 'pencere.json');
function dikeyMi() { try { return JSON.parse(fs.readFileSync(AYAR, 'utf8')).dikey !== false; } catch (e) { return true; } }
function pencereOlcusu(dikey, alan) {
  if (!dikey) return { w: 1280, h: 720, minW: 800 };
  const h = Math.round(alan.height * 0.92); // başlık çubuğuna yer kalsın
  return { w: Math.round((h * 9) / 16), h, minW: 360 };
}
app.on('window-all-closed', () => app.quit());
