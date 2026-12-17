// TikTok canlı yayın bağlantısı (Electron ana süreci). Tarayıcı TikTok'a doğrudan bağlanamadığı için
// masaüstü sürümünde bağlantıyı burası kurar: tiktok-live-connector (MIT) kullanıcı adıyla yayına bağlanır,
// hediye / kalp / takip / paylaşım olaylarını sadeleştirip oyun sayfasına yollar (preload.cjs → window.tiktok).
// Kütüphane imzalamayı Euler Stream'in ücretsiz sunucusuyla yapar; anahtar gerekmez (yoğun kullanımda
// ROADHOGS_EULER_KEY ortam değişkeniyle anahtar verilebilir).
const { ipcMain } = require('electron');

let pencere = null, baglanti = null, sira = 0;
const gonder = (o) => { if (pencere && !pencere.isDestroyed()) pencere.webContents.send('tiktok:olay', o); };

// Olayın yalnız oyunun kullandığı alanları (IPC'den BigInt ya da protobuf nesnesi geçmesin)
function sade(d) {
  const u = d.user || d, g = d.giftDetails || {}, x = d.extendedGiftInfo || {};
  const sayi = (v) => (v === undefined || v === null ? undefined : Number(v));
  return {
    uniqueId: u.uniqueId, nickname: u.nickname,
    giftId: sayi(d.giftId), giftName: g.giftName || x.name || d.giftName, diamondCount: sayi(g.diamondCount ?? x.diamond_count ?? d.diamondCount), giftType: sayi(g.giftType ?? d.giftType),
    repeatCount: sayi(d.repeatCount), repeatEnd: d.repeatEnd === undefined ? undefined : !!d.repeatEnd, likeCount: sayi(d.likeCount), viewerCount: sayi(d.viewerCount ?? d.total), comment: typeof d.comment === 'string' ? d.comment.slice(0, 200) : undefined,
  };
}

async function kes() {
  sira++;
  const c = baglanti; baglanti = null;
  if (c) try { await c.disconnect(); } catch (e) {}
}

async function baglan(ad) {
  await kes(); const benim = ++sira;
  let kutuphane;
  try { kutuphane = await import('tiktok-live-connector'); } catch (e) { console.log('TikTok kütüphanesi yok:', e && e.message); return { ok: false, hata: 'kutuphane' }; }
  const { TikTokLiveConnection } = kutuphane;
  const c = new TikTokLiveConnection(ad, { enableExtendedGiftInfo: true, processInitialData: false, ...(process.env.ROADHOGS_EULER_KEY ? { apiKey: process.env.ROADHOGS_EULER_KEY } : {}) });
  for (const t of ['gift', 'like', 'follow', 'share', 'chat', 'roomUser']) c.on(t, (d) => { if (baglanti === c) gonder({ t, d: sade(d) }); });
  c.on('disconnected', () => { if (baglanti === c) { baglanti = null; gonder({ t: 'durum', durum: 'hata', hata: 'koptu' }); } });
  c.on('streamEnd', () => { if (baglanti === c) { baglanti = null; gonder({ t: 'durum', durum: 'kapali' }); } });
  c.on('error', (e) => console.log('TikTok hata:', e && (e.message || e.info)));
  try {
    await c.connect();
    if (benim !== sira) { try { await c.disconnect(); } catch (e) {} return { ok: false, hata: 'iptal' };} // bu arada kesildi ya da yeniden bağlanıldı
    baglanti = c; return { ok: true };
  } catch (e) {
    const m = String((e && (e.message || e.name)) || e);
    console.log('TikTok bağlanamadı:', m);
    return { ok: false, hata: /offline|not live|UserOffline/i.test(m) ? 'cevrimdisi' : m.slice(0, 120) };
  }
}

function baslat(w) {
  pencere = w;
  ipcMain.handle('tiktok:baglan', (e, ad) => baglan(String(ad || '').replace(/^@/, '').trim()));
  ipcMain.handle('tiktok:kes', () => kes());
}

module.exports = { baslat };
