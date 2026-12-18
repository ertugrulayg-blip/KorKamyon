// Ayarlar paneli (ses seviyeleri, oyuncular, oyuncu çıkarma) ve tuş rehberi.
import { net, sesKaydet, sesSeviye, ui } from './state.js';
import { DIL, L, dilDegisince, dilSec, sayfayiCevir } from './dil.js';
import { mikKipi, mikSec, mikrofonlar, sesModu, sesleriUygula } from './sohbet.js';
import { kaliteUygula } from './scene.js';
import { $, COL } from './world.js';
import { TOUCH } from './input.js';
import { oyun } from './sim.js';
import { guvenli, guvenliKip } from './seyirci.js';
import { KM, kumandaAnahtar, kumandaBaslat, kumandaDegisince, kumandaLinki, kumandaYenile } from './kumanda.js';
import { konusAyar, konusKaydet, konusVar, sesler as konusSesleri, soyle } from './konus.js';
import { TIKFINITY, TT, baglan, deneme, kayitli, kes, masaustu, ttDegisince } from './tiktok.js';
const kullaniciKaydi = () => (/^wss?:/i.test(kayitli()) ? '' : kayitli());

let getV = () => null, kickFn = null;
const acik = (id) => !$(id).classList.contains('kapali');
export const panelAcik = () => acik('ayar') || acik('tuslar');

// Oyuncuların sesli sohbet ses seviyesini <audio> öğelerine uygular.

function kaydirici(etiket, deger, degisti) {
  const s = document.createElement('label'); s.className = 'kay';
  s.innerHTML = `<span>${etiket}</span><input type="range" min="0" max="100" step="5"><b></b>`;
  const g = s.querySelector('input'), y = s.querySelector('b');
  g.value = Math.round(deger * 100); y.textContent = g.value;
  g.oninput = () => { y.textContent = g.value; degisti(g.value / 100); };
  return s;
}

// Oyuncu listesi: ses seviyesi ve (oda sahibi için, lobide) çıkarma düğmesi
let listeIz = '';
function oyuncuListesi() {
  const V = getV(), el = $('oyuncular'); if (!V) return;
  const lobide = V.T.s === 'lobby', iz = DIL + V.p.map((p) => p.id + p.n).join() + lobide + net.isHost;
  if (iz === listeIz) return; listeIz = iz; el.innerHTML = '';
  for (const p of V.p) {
    if (p.bt || p.yd) continue; // haydut ve seyirci yardımcıları listede yok
    const sat = document.createElement('div'); sat.className = 'oyuncu';
    const ad = document.createElement('span'); ad.className = 'ad'; ad.textContent = p.n + (p.id === net.myId ? L('sen') : ''); ad.style.color = '#' + COL[p.c % 4].toString(16).padStart(6, '0'); sat.appendChild(ad);
    if (p.id !== net.myId) {
      sat.appendChild(kaydirici('🔊', ui.ses.kisi[p.id] ?? 1, (v) => { ui.ses.kisi[p.id] = v; sesleriUygula(); }));
      if (net.isHost) {
        const b = document.createElement('button'); b.textContent = L('cikar'); b.className = 'cikar';
        if (lobide) b.onclick = () => { if (confirm(L('cikarSor', p.n))) kickFn(p.id); }; else { b.disabled = true; b.title = L('yalnizLobi'); }
        sat.appendChild(b);
      }
    }
    el.appendChild(sat);
  }
  if (net.isHost && !lobide) { const n = document.createElement('div'); n.className = 'not'; n.textContent = L('cikarNot'); el.appendChild(n); }
}

// TikTok canlı yayın: kullanıcı adı (masaüstü) ya da TikFinity adresi, bağlan/kes, deneme düğmeleri. Yalnız oda sahibi bağlar.
function tiktokPaneli() {
  const el = $('ttayar'); el.innerHTML = '';
  if (!net.isHost) { el.innerHTML = `<div class="not">${L('ttSahip')}</div>`; return; }
  const sat = document.createElement('div'); sat.className = 'ttsat';
  sat.innerHTML = `<input type="text" spellcheck="false"><button class="ttbag"></button>`; el.appendChild(sat);
  const g = sat.querySelector('input'), b = sat.querySelector('button');
  g.placeholder = masaustu() ? L('ttYerTutucu') : TIKFINITY; g.value = kayitli() || (masaustu() ? '' : TIKFINITY);
  g.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') b.click(); }; // oyun tuşlarına gitmesin
  const bagli = TT.durum === 'bagli' || TT.durum === 'baglaniyor';
  b.textContent = L(bagli ? 'ttKes' : 'ttBaglan'); b.onclick = () => (bagli ? kes() : baglan(g.value));
  const d = document.createElement('div'); d.className = 'ttdurum ' + TT.durum; d.textContent = L('tt_' + TT.durum) + (TT.durum === 'hata' ? ' — ' + (L('tth_' + TT.hata) ?? TT.hata) : ''); el.appendChild(d);
  const k = document.createElement('div'); k.className = 'kay'; k.innerHTML = `<span>${L('ttDeneme')}</span><div class="kip"></div>`; el.appendChild(k);
  for (const t of ['hediye', 'buyuk', 'kalp', 'takip', 'paylas', 'sezlong', 'yak', 'polis']) { const x = document.createElement('button'); x.textContent = L('ttd_' + t); x.onclick = () => deneme(t); k.lastChild.appendChild(x); }
  // masaüstünde pencere yönü: TikTok dikey yayını için 9:16
  if (masaustu() && typeof window.tiktok.pencere === 'function') {
    const p = document.createElement('div'); p.className = 'kay'; p.innerHTML = `<span>${L('ttPencere')}</span><div class="kip"></div>`; el.appendChild(p);
    for (const dikey of [true, false]) { const x = document.createElement('button'); x.textContent = L(dikey ? 'ttDikey' : 'ttYatay'); x.onclick = () => window.tiktok.pencere(dikey); p.lastChild.appendChild(x); }
  }
  // güvenli yayın: takip/beğeni/paylaşım ödülsüz (seyirci.js guvenliKip)
  const gy = satir(el, L('guvenliBaslik'));
  dugme(gy, L('guvenliAcik'), () => { guvenliKip(true); tiktokPaneli(); }, guvenli());
  dugme(gy, L('guvenliKapali'), () => { guvenliKip(false); tiktokPaneli(); }, !guvenli());
  const gn = document.createElement('div'); gn.className = 'not'; gn.textContent = L('guvenliNot'); el.appendChild(gn);
  const n = document.createElement('div'); n.className = 'not'; n.innerHTML = L(masaustu() ? 'ttNotMasa' : 'ttNotWeb'); el.appendChild(n);
  kumandaPaneli(el); konusPaneli(el);
}

const bolum = (el, baslik) => { const h = document.createElement('h4'); h.className = 'altbaslik'; h.textContent = baslik; el.appendChild(h); };
const satir = (el, etiket) => { const k = document.createElement('div'); k.className = 'kay'; k.innerHTML = `<span>${etiket}</span><div class="kip"></div>`; el.appendChild(k); return k.lastChild; };
const dugme = (yer, metin, f, secili = false) => { const b = document.createElement('button'); b.textContent = metin; b.className = secili ? 'secili' : ''; b.onclick = f; yer.appendChild(b); return b; };

// Telefon kumandası: link oluştur / kopyala / yenile, bağlı kumanda sayısı
function kumandaPaneli(el) {
  bolum(el, L('kmBaslik'));
  if (!kumandaAnahtar()) { dugme(satir(el, ''), L('kmOlustur'), () => { kumandaBaslat(); tiktokPaneli(); }); }
  else {
    const link = kumandaLinki(), g = document.createElement('input'); g.type = 'text'; g.readOnly = true; g.value = link; g.className = 'kmlink'; g.onclick = () => g.select(); el.appendChild(g);
    const yer = satir(el, KM.bagli ? L('kmBagli', KM.bagli) : L('km_' + KM.durum));
    dugme(yer, L('kmKopyala'), (e) => { const b = e.target; const bitti = () => { b.textContent = L('kmKopyalandi'); }; if (navigator.clipboard) navigator.clipboard.writeText(link).then(bitti, () => { g.select(); document.execCommand('copy'); bitti(); }); else { g.select(); document.execCommand('copy'); bitti(); } });
    dugme(yer, L('kmYenile'), () => { if (confirm(L('kmYenileSor'))) { kumandaYenile(); tiktokPaneli(); } });
  }
  const n = document.createElement('div'); n.className = 'not'; n.textContent = L('kmNot'); el.appendChild(n);
}

// Seslendirme: olayları oku açık/kapalı, ses seçimi, deneme
function konusPaneli(el) {
  bolum(el, L('konusBaslik'));
  if (!konusVar()) { const n = document.createElement('div'); n.className = 'not'; n.textContent = L('konusYok'); el.appendChild(n); return; }
  const yer = satir(el, L('konusOlay'));
  for (const v of [true, false]) dugme(yer, L(v ? 'acik' : 'kapali'), () => { konusAyar.acik = v; konusKaydet(); tiktokPaneli(); }, konusAyar.acik === v);
  const sy = satir(el, L('konusSes')), sec = document.createElement('select'); sy.appendChild(sec);
  const doldur = () => { sec.innerHTML = ''; const o = document.createElement('option'); o.value = ''; o.textContent = L('konusOtomatik'); sec.appendChild(o);
    for (const v of konusSesleri()) { const x = document.createElement('option'); x.value = v.name; x.textContent = v.name + ' (' + v.lang + ')'; sec.appendChild(x); } sec.value = konusAyar.ses; };
  doldur(); if (konusSesleri().length === 0 && 'onvoiceschanged' in speechSynthesis) speechSynthesis.addEventListener('voiceschanged', doldur, { once: true });
  sec.onchange = () => { konusAyar.ses = sec.value; konusKaydet(); };
  dugme(sy, L('konusDene'), () => soyle(L('konusDeneMetin'), true));
  const n = document.createElement('div'); n.className = 'not'; n.textContent = L('konusNot'); el.appendChild(n);
}

export function ayarAc(ac = !acik('ayar')) { $('ayar').classList.toggle('kapali', !ac); if (ac) { $('tuslar').classList.add('kapali'); listeIz = ''; oyuncuListesi(); tiktokPaneli(); } }
export function tuslarAc(ac = !acik('tuslar')) { $('tuslar').classList.toggle('kapali', !ac); if (ac) $('ayar').classList.add('kapali'); }

export function initPanel(opts) {
  getV = opts.getV; kickFn = opts.kick;
  const sesler = () => { const s = $('sesler'); s.innerHTML = '';
    s.appendChild(kaydirici(L('muzik'), ui.ses.muzik, (v) => { ui.ses.muzik = v; sesKaydet(); }));
    s.appendChild(kaydirici(L('efekt'), ui.ses.efekt, (v) => { ui.ses.efekt = v; sesKaydet(); }));
    s.appendChild(kaydirici(L('oyuncuSes'), ui.ses.oyuncu, (v) => { ui.ses.oyuncu = v; sesKaydet(); sesleriUygula(); }));
    // sesli sohbet kipi
    const k = document.createElement('div'); k.className = 'kay'; k.innerHTML = `<span>${L('ses_mod')}</span><div class="kip"></div>`; s.appendChild(k);
    for (const m of ['kapali', 'acik', 'bas']) { const b = document.createElement('button'); b.textContent = L('mod_' + m); b.className = mikKipi() === m ? 'secili' : ''; b.onclick = async () => { await sesModu(m); sesler(); }; k.lastChild.appendChild(b); }
    // hangi mikrofon (adlar izin verildikten sonra görünür)
    const m = document.createElement('div'); m.className = 'kay'; m.innerHTML = `<span>${L('mikrofon')}</span><select class="mikSec"><option value="">${L('varsayilan')}</option></select>`; s.appendChild(m);
    const sec = m.querySelector('select'); mikrofonlar().then((L2) => { L2.forEach((d, i) => { const o = document.createElement('option'); o.value = d.deviceId; o.textContent = d.label || L('mikrofon') + ' ' + (i + 1); sec.appendChild(o); }); sec.value = ui.ses.mik || ''; });
    sec.onchange = () => mikSec(sec.value);
    // grafik kalitesi
    const g = document.createElement('div'); g.className = 'kay'; g.innerHTML = `<span>${L('grafik')}</span><div class="kip"></div>`; s.appendChild(g);
    for (const k of [0, 1, 2]) { const b = document.createElement('button'); b.textContent = L('kalite' + k); b.className = ui.kalite === k ? 'secili' : ''; b.onclick = () => { kaliteUygula(k); sesler(); }; g.lastChild.appendChild(b); }
    const n = document.createElement('div'); n.className = 'not'; n.textContent = L('grafikNot'); s.appendChild(n);
    // kamyon kendi gitsin ayarı kalktı: şoför koltuğu boşken kamyon hep kendi gider (2026-12-16)
  };
  sesler(); tiktokPaneli(); ttDegisince(tiktokPaneli); kumandaDegisince(() => { if (acik('ayar') && !$('ttayar').contains(document.activeElement)) tiktokPaneli(); }); dilDegisince(() => { sesler(); tiktokPaneli(); listeIz = ''; if (acik('ayar')) oyuncuListesi(); });
  $('ayarBtn').onclick = () => ayarAc(); $('tusBtn').onclick = () => tuslarAc();
  for (const b of document.querySelectorAll('.pkapat')) b.onclick = () => { ayarAc(false); tuslarAc(false); };
  if (TOUCH) $('tusBtn').style.display = 'none'; // tuş rehberi yalnız klavye için
  setInterval(() => acik('ayar') && oyuncuListesi(), 500);
  addEventListener('keydown', (e) => {
    if (e.repeat || $('menu').style.display !== 'none' || e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
    if (e.code === 'KeyH') tuslarAc(); else if (e.code === 'KeyO') ayarAc(); else if (e.code === 'Escape' && panelAcik()) { ayarAc(false); tuslarAc(false); }
  });
  // tuş rehberi kendiliğinden açılmaz: Ayarlar'daki düğmeyle ya da H tuşuyla açılır
  // Masaüstünde açılış menüsünde TikTok kullanıcı adı: bir kez yazılır, kaydedilir; oyun her açılışta kendiliğinden bağlanır.
  { const el = $('ttAd'); if (masaustu()) { el.style.display = ''; el.value = kullaniciKaydi(); el.onchange = () => { if (el.value.trim()) baglan(el.value); }; } }
  // ⚙ köşesindeki nokta: TikTok bağlantısı (yeşil bağlı, sarı bağlanıyor, kırmızı yok). Yalnız oda sahibinde.
  const nokta = () => { const n = $('ttNokta'); n.style.display = net.isHost && $('menu').style.display === 'none' ? 'block' : 'none'; n.className = TT.durum === 'bagli' ? 'bagli' : TT.durum === 'baglaniyor' ? 'baglaniyor' : ''; n.parentElement.title = 'O · TikTok: ' + (TT.durum === 'bagli' ? (TT.kaynak === 'ws' ? 'TikFinity' : '@' + kullaniciKaydi()) : TT.durum + (TT.hata ? ' (' + TT.hata + ')' : '')); };
  ttDegisince(nokta); setInterval(nokta, 1000);
}
