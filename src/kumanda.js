// Yayın kumandası, oyun tarafı: telefondan açılan kumanda.html bu bilgisayardaki oyuna PeerJS ile bağlanır.
// Kumandadan sahte seyirci olayları (gül, takip, beğeni, bela...), seslendirilecek sözler ve deneme işleri gelir.
// Bağlantı gizli bir anahtarla kurulur (kk-kumanda, localStorage): link bir kez kopyalanır, oyun her açılışta aynı
// adreste bekler. "Yeni bağlantı" eski linki geçersiz kılar. Olaylar yalnız oda sahibinde oyuna işlenir.
import { net } from './state.js';
import { FIRE, PC, BOT, T, players, say } from './sim.js';
import { balonGoster } from './seyirci.js';
import { olay } from './tiktok.js';
import { konusAyar, konusKaydet, soyle, sustur } from './konus.js';

const KAYIT = 'kk-kumanda', ON_EK = 'kk-kumanda-';
const SAYFA = 'https://ertugrulayg-blip.github.io/KorKamyon/kumanda.html'; // telefon bu bilgisayardaki yerel sunucuya erişemez: herkese açık sayfa
export const KM = { durum: 'kapali', bagli: 0 }; // durum: kapali | baglaniyor | hazir | hata | baska (aynı anahtar başka pencerede açık)

const dinleyici = [];
export const kumandaDegisince = (f) => dinleyici.push(f);
const bildir = () => { for (const f of dinleyici) f(); };

export const kumandaAnahtar = () => { try { return localStorage.getItem(KAYIT) || ''; } catch (e) { return ''; } };
export const kumandaLinki = () => {
  const a = kumandaAnahtar(); if (!a) return '';
  const burada = /github\.io$/.test(location.hostname) ? new URL('kumanda.html', location.href).href.split('#')[0] : SAYFA;
  return burada + '#' + a + (location.search.includes('yerel') ? '&yerel' : '');
};
function yeniAnahtar() {
  const b = new Uint8Array(9); crypto.getRandomValues(b);
  const a = Array.from(b, (x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
  try { localStorage.setItem(KAYIT, a); } catch (e) {}
  return a;
}

let peer = null, tekrarT = 0;
const baglar = new Set();
function durumYaz(d) { KM.durum = d; KM.bagli = [...baglar].filter((c) => c.open).length; bildir(); }

export function kumandaBaslat() {
  if (peer || typeof Peer === 'undefined') return;
  const a = kumandaAnahtar() || yeniAnahtar();
  const PO = location.search.includes('yerel') ? { host: 'localhost', port: 9000, path: '/kk', secure: false } : {};
  durumYaz('baglaniyor');
  const p = (peer = new Peer(ON_EK + a, PO));
  p.on('open', () => durumYaz('hazir'));
  p.on('connection', (c) => {
    baglar.add(c);
    c.on('open', () => { durumYaz(KM.durum); durumGonder(c); });
    c.on('data', (d) => isle(d, c));
    c.on('close', () => { baglar.delete(c); durumYaz(KM.durum); });
  });
  p.on('disconnected', () => { if (peer === p) try { p.reconnect(); } catch (e) {} });
  p.on('error', (e) => {
    if (peer !== p) return;
    if (e.type === 'unavailable-id') { durumYaz('baska'); kapat(); tekrarT = setTimeout(kumandaBaslat, 8000); } // öbür pencere kapanınca devralır
    else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { durumYaz('hata'); kapat(); tekrarT = setTimeout(kumandaBaslat, 5000); }
  });
}
function kapat() { const p = peer; peer = null; for (const c of baglar) try { c.close(); } catch (e) {} baglar.clear(); if (p) try { p.destroy(); } catch (e) {} }
export function kumandaYenile() { clearTimeout(tekrarT); kapat(); yeniAnahtar(); kumandaBaslat(); } // eski link artık çalışmaz

// ---------- kumandadan gelenler ----------
const ad = (s) => String(s || '').replace(/[|\u0000-\u001f]/g, '').trim().slice(0, 14) || '?';
// Kumandadaki hediyeler TikTok'taki adları ve kimlikleriyle gönderilir: seyirci.js gerçeğinden ayırt etmez.
const HEDIYE = {
  gul: { giftId: 5655, ad: 'Rose', elmas: 1, tip: 1 },
  buyuk: { giftId: 0, ad: 'Galaxy', elmas: 1000, tip: 2 },
  dondurma: { giftId: 5827, ad: 'Ice Cream Cone', elmas: 1, tip: 1 },
  donut: { giftId: 5879, ad: 'Doughnut', elmas: 30, tip: 2 },
  gg: { giftId: 6064, ad: 'GG', elmas: 1, tip: 1 },
  parmak: { giftId: 5487, ad: 'Finger Heart', elmas: 5, tip: 1 },
};
function isle(d, c) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'soyle') { soyle(String(d.metin || ''), true); return; } // seslendirme oyun sürmese de çalışır
  if (d.t === 'sus') { sustur(); return; }
  if (d.t === 'konus') { konusAyar.acik = !!d.acik; konusKaydet(); bildir(); durumGonder(c); return; }
  if (!net.isHost) { c.send({ t: 'uyari', k: 'sahipDegil' }); return; }
  const user = { nickname: ad(d.ad) };
  if (d.t === 'hediye' && HEDIYE[d.h]) {
    const h = HEDIYE[d.h], adet = Math.max(1, Math.min(99, d.adet | 0 || 1));
    olay('gift', { user, giftId: h.giftId, giftDetails: { giftName: h.ad, diamondCount: h.elmas, giftType: h.tip }, repeatCount: adet, repeatEnd: true });
  } else if (d.t === 'begeni') olay('like', { user, likeCount: Math.max(1, Math.min(1000, d.adet | 0 || 1)) });
  else if (d.t === 'takip') olay('follow', { user });
  else if (d.t === 'paylas') olay('share', { user });
  else if (d.t === 'yorum') olay('chat', { user, comment: String(d.metin || '').slice(0, 60) });
  else if (d.t === 'dene') deneme(d.is);
  else if (d.t === 'balon') balonGoster(String(d.k || '')); // yayıncının baloncuğu: "ekrana tıklayın"
  if (T.state !== 'run') c.send({ t: 'uyari', k: 'oyunYok' });
}
// Deneme: yardımcıların işini görmek için kamyona bilerek iş açar.
function deneme(is) {
  if (T.state !== 'run' || T.cd > 0) return;
  if (is === 'hasar') { const w = (Math.random() * 4) | 0; T.dmg[w] = Math.min(60, T.dmg[w] + 20); say('kmHasar'); }
  else if (is === 'lastik') { const s = [0, 1, 2, 3].filter((k) => !T.flat[k]); if (s.length) { const k = s[(Math.random() * s.length) | 0]; T.flat[k] = 1; say('lastikPat', k); } }
}

// ---------- kumandaya durum (saniyede bir) ----------
function durum() {
  const run = net.isHost && T.state === 'run';
  return {
    t: 'd', s: net.isHost ? T.state : 'yok', konus: konusAyar.acik,
    ...(run ? {
      f: Math.round(T.fuel), h: Math.round(T.dmg.reduce((a, b) => a + b, 0)), l: T.flat.filter(Boolean).length,
      y: FIRE.on ? 1 : 0, p: PC.st === 1 || PC.st === 2 ? 1 : 0, b: BOT && !(BOT.outT > 0) ? 1 : 0, m: Math.round(T.Z), hd: T.hedef,
      yd: [...players.values()].filter((p) => p.yd && p.name && p.gorevT > 0).map((p) => p.name),
    } : {}),
  };
}
function durumGonder(c) { try { if (c.open) c.send(durum()); } catch (e) {} }
setInterval(() => { if (baglar.size) { const d = durum(); for (const c of baglar) if (c.open) try { c.send(d); } catch (e) {} } }, 1000);

if (kumandaAnahtar()) kumandaBaslat(); // bir kez oluşturulduysa oyun her açılışta bekler
