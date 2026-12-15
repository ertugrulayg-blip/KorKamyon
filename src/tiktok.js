// TikTok canlı yayın bağlantısı (yalnız oda sahibinde): yayındaki hediye, kalp, takip ve paylaşımları alır,
// seyirci.js ile oyuna uygular. İki yol var:
//  1) Masaüstü sürümü: TikTok kullanıcı adı yazılır, Electron ana süreci tiktok-live-connector ile bağlanır (desktop/tiktok.cjs).
//  2) Yerel WebSocket köprüsü (web ve masaüstü): TikFinity masaüstü uygulaması açıkken ws://localhost:21213/ adresi.
// Olay biçimleri: tiktok-live-connector 1.x/2.x ve TikFinity ({event, data}) — hepsi cevir() ile tek biçime indirilir.
import { net } from './state.js';
import { hediye, kalp, paylasim, takip, yayinKipi, yorum } from './seyirci.js';

export const TT = { durum: 'kapali', hata: '', kaynak: '' }; // durum: kapali | baglaniyor | bagli | hata
export const TIKFINITY = 'ws://localhost:21213/';
const KAYIT = 'kk-tiktok';
export const kayitli = () => { try { return localStorage.getItem(KAYIT) || ''; } catch (e) { return ''; } };
export const masaustu = () => typeof window !== 'undefined' && !!window.tiktok && typeof window.tiktok.baglan === 'function'; // (sayfadaki id'ler window'da görünür: işlev olduğuna bak)

const dinleyici = [];
export const ttDegisince = (f) => dinleyici.push(f);
function durumYaz(durum, hata = '') { TT.durum = durum; TT.hata = hata; for (const f of dinleyici) f(); }

// Gelen ham olayı ortak biçime çevirip oyuna uygular. Seri hediyeler (gül gibi) seri bitince bir kez sayılır.
export function olay(tur, d) {
  if (!net.isHost || !d) return;
  const u = d.user || d, nick = u.nickname || u.uniqueId || d.nickname || d.uniqueId || '?';
  if (tur === 'gift') {
    const g = d.giftDetails || {}, x = d.extendedGiftInfo || {};
    const tip = g.giftType ?? d.giftType, bitti = d.repeatEnd === undefined || d.repeatEnd === true || d.repeatEnd === 1;
    if (tip === 1 && !bitti) return; // seri sürüyor: sonunu bekle
    hediye({ nick, id: d.giftId, ad: g.giftName || x.name || d.giftName || '', adet: d.repeatCount || 1, elmas: g.diamondCount ?? x.diamond_count ?? d.diamondCount ?? 1 });
  } else if (tur === 'like') kalp(nick, d.likeCount || 1);
  else if (tur === 'follow') takip(nick);
  else if (tur === 'share') paylasim(nick);
  else if (tur === 'chat') yorum(nick, d.comment);
}

// ---------- bağlantı ----------
let ws = null, wsAdres = '';
function wsKapat() { if (ws) { const w = ws; ws = null; w.onclose = null; try { w.close(); } catch (e) {} } }
function wsBaglan(adres) {
  wsKapat(); wsAdres = adres; durumYaz('baglaniyor');
  let w; try { w = new WebSocket(adres); } catch (e) { return durumYaz('hata', 'ws'); }
  ws = w;
  w.onopen = () => { if (ws === w) { yayinKipi(true); durumYaz('bagli'); } };
  w.onmessage = (m) => { let j; try { j = JSON.parse(m.data); } catch (e) { return; } olay(j.event || j.type, j.data || j); };
  w.onerror = () => { if (ws === w && TT.durum !== 'bagli') durumYaz('hata', 'ws'); };
  w.onclose = () => { if (ws !== w) return; ws = null; durumYaz('hata', 'koptu'); setTimeout(() => { if (!ws && TT.durum === 'hata' && wsAdres === adres) wsBaglan(adres); }, 5000); }; // köprü kapanırsa 5 sn'de bir yeniden dener
}

// giris: TikTok kullanıcı adı (@ad ya da yayın adresi; yalnız masaüstü) veya ws:// adresi
export async function baglan(giris) {
  giris = String(giris || '').trim(); if (!giris) return;
  try { localStorage.setItem(KAYIT, giris); } catch (e) {}
  kes(false);
  if (/^wss?:\/\//i.test(giris)) { TT.kaynak = 'ws'; return wsBaglan(giris); }
  if (!masaustu()) return durumYaz('hata', 'web'); // tarayıcı TikTok'a doğrudan bağlanamaz
  TT.kaynak = 'tiktok'; durumYaz('baglaniyor');
  const r = await window.tiktok.baglan(giris.replace(/^.*tiktok\.com\//i, '').replace(/\/live.*$/i, ''));
  if (r && r.ok) { yayinKipi(true); durumYaz('bagli'); } else durumYaz('hata', (r && r.hata) || 'bilinmiyor');
}
export function kes(yaz = true) {
  wsAdres = ''; wsKapat();
  if (masaustu()) window.tiktok.kes();
  if (yaz) durumYaz('kapali');
}
if (masaustu()) window.tiktok.olay((o) => { if (o.t === 'durum') durumYaz(o.durum, o.hata || ''); else olay(o.t, o.d); });

// ---------- deneme (yayın açmadan) ----------
const DENEME = ['Ayşe', 'Mehmet', 'kamyoncu42', 'Zeynep', 'Ali_Reis', 'Elif'];
const rastgele = () => DENEME[(Math.random() * DENEME.length) | 0];
export function deneme(tur) {
  if (!net.isHost) return;
  if (tur === 'hediye') olay('gift', { user: { nickname: rastgele() }, giftDetails: { giftName: 'Rose', diamondCount: 1, giftType: 1 }, repeatCount: 5, repeatEnd: true });
  else if (tur === 'buyuk') olay('gift', { user: { nickname: rastgele() }, giftDetails: { giftName: 'Galaxy', diamondCount: 1000, giftType: 2 }, repeatCount: 1 });
  else if (tur === 'kalp') olay('like', { user: { nickname: rastgele() }, likeCount: 100 });
  else if (tur === 'takip') olay('follow', { user: { nickname: rastgele() } });
  else if (tur === 'paylas') olay('share', { user: { nickname: rastgele() } });
  else if (tur === 'sezlong' || tur === 'yak' || tur === 'polis') olay('chat', { user: { nickname: rastgele() }, comment: { sezlong: 'şezlong!', yak: 'yak', polis: 'polis' }[tur] });
}
