// TikTok yayın kipi, oyun tarafı (yalnız oda sahibinde çalışır).
// Kasada "seyirci yardımcıları" durur. Hediye atan seyircinin adı bir yardımcının başına yazılır ve o yardımcı
// görev süresince kendiliğinden işe koşar: yangın, patlak lastik, hasar, kırık kenar, haydut, hararet, açlık.
// Denge: isteyen seyirci yoruma "yak", "polis", "haydut" yazıp bela çıkarır (BELA_ARA sn'de bir).
// Belayı yardımcılar giderir; polisi takip edenler (tavana atlayarak) ya da Parmak Kalp hediyesi bitirir. Kalpler benzin doldurur.
// Hediyeler ekranda anlatılmaz ama işler: gönderenin adı bir yardımcıya yazılır, güller benzin, bela/kurtarış hediyeleri.
// Bağlantı (TikTok, TikFinity, deneme düğmeleri) tiktok.js'te; buradaki işlevler olayları oyuna uygular.
import { ARKA, KENAR, WHEEL, clamp, rnd } from './world.js';
import { HARITA, SAL, SEZ, TRAMP } from './world.js';
import { HAYDUT_VURUS, oyun, toplam, soforBin, trBin, trIn, unseat, salBin, salBos, salIn, engelKoy, haydutGetir, yanginCikar, sezKalk, sezUzan, AH, AIR, BOT, PC, DEPO, DH, DRL, EX, EXT, FIRE, RAD, SPOT, T, TAHTA, fromCab, mkPlayer, place, players, say, tX, tZ } from './sim.js';

// ---------- ayarlar (oynayıp ayarlanacak) ----------
export const KALP_ESIK = 100; // bu kadar kalpte bir: +%15 benzin ve en çok beğenen kasaya gelir
export const BELA_ARA = 30; // yorumla çıkan iki bela arasında en az bu kadar sn
export const GUL_YAKIT = 5, GUL_YANGIN = 10; // her gül +%5 benzin; 10 gül biriktiğinde yangın söner (yangın yoksa hazır bekler)
const KALP_YAKIT = 0.05; // kalp başına yakıt (%): 1000 kalp = %50
const KASADA = 10; // (2026-12-16: 4 → 6, 2026-12-17: → 10) kasada toplam kişi: gerçek oyuncular (şoför hariç) + yardımcılar
const SURE_TABAN = 20, SURE_ELMAS = 3, SURE_UST = 30; // görev süresi (sn): 20 + elmas × 3, en çok 30 sn (bir seyirci kasada 30 sn'den fazla durmaz)
const BOS_GIT = 6; // işi kalmayan yardımcı bu kadar sn boş bekleyince görevini bitirip kasadan iner
const YORUM_SURE = 15, YORUM_ARA = 20; // yorumla gelen yardımcının görev süresi; aynı seyircinin iki yardım yorumu arası (sn)
// "yardım" yazan, kasada iş olmasa da YORUM_SURE boyunca kalır (BOS_GIT ona işlemez; 2026-12-20)
// Özel hediyeler (TikTok'taki İngilizce adı ya da kimliği). Bela hediyeleri yardımcı vermez, başa iş açar; kurtarış hepsini giderir.
// Değiştirmek için buraya yaz. (Ekrandaki seyirci yazıları oyunda yok; yayıncı TikFinity ile ekler.)
export const OZEL = [
  { is: 'yangin', ad: ['ice cream cone', 'dondurma'], id: 5827, ikon: '🍦' }, // kasayı ateşe verir
  { is: 'polis', ad: ['doughnut', 'donut'], id: 5879, ikon: '🍩' }, // polisi peşe takar
  { is: 'haydut', ad: ['gg'], id: 6064, ikon: '🤝' }, // haydut gönderir (haydutun başında gönderenin adı)
  { is: 'kurtar', ad: ['finger heart', 'parmak kalp'], id: 5487, ikon: '🫰' }, // polis, haydut ve yangın birden gider
  { is: 'tramplen', ad: ['perfume', 'parfüm'], ikon: '🧴' }, // gönderenin yardımcısı tramplende zıplar, takla atar (BINEK)
  { is: 'sofor', ad: ['sunglasses', 'güneş gözlüğü'], ikon: '🕶️' }, // gönderenin yardımcısı şoför koltuğuna geçer, kamyon hızlanır (BINEK)
];
const kucuk = (s) => String(s || '').trim().toLocaleLowerCase('tr').replace(/ı/g, 'i'); // Türkçe küçük harf, ama İngilizce 'I' → 'i' ("Ice" → "ice")
const ozelMi = (o) => OZEL.find((x) => +o.id === x.id || x.ad.map(kucuk).includes(kucuk(o.ad)));
const SEZ_SURE = 20, SEZ_SIRA = 10; // yorumla şezlonga uzanan seyirci ne kadar yatar; sırada en çok kaç kişi bekler
const AKIS_SURE = 12; // hediye akışında bir satırın ekranda kalma süresi (sn)

// Paylaşılan durum: snap() bunu istemcilere yollar (sim.js). on: yayın kipi açık mı.
// bela: [yangını, polisi, haydutu çıkaranın adı] (bela bitince silinir); belaT: yorumla yeni bela için kalan sn.
T.tt = { on: false, kalp: 0, esik: KALP_ESIK, gul: 0, akis: [], sez: 0, bela: ['', '', ''], belaT: 0, balon: null }; // balon: [kod, param, sahip id] (snap → hud.js balonCiz)
const bekleyen = []; // lobideyken gelen hediyeler: oyun başlayınca yardımcılara verilir

export const yardimcilar = () => [...players.values()].filter((p) => p.yd);
const gercekler = () => [...players.values()].filter((p) => !p.bot && !p.yd);
// Seyirci adı: mesajlarda '|' ayraç olduğu için temizlenir, çok uzunsa kısaltılır.
const temizAd = (s) => String(s || '').replace(/[|\u0000-\u001f]/g, '').trim().slice(0, 14) || '?';

// Yayın kipi: TikTok'a bağlanınca (ya da deneme düğmesine basınca) açılır.
export function yayinKipi(acik) { T.tt.on = !!acik; }

// ---------- izleyici sayısı → zorluk ----------
// Yayını izleyen kişi arttıkça kamyon daha çok hasar alır, daha çok benzin yakar (2026-12-17).
// IZ_TABAN kişiye kadar eski hal (1 kat); IZ_TAM kişide ve üstünde en çok ZOR_UST kat. Arası doğrusal.
const IZ_TABAN = 10, IZ_TAM = 200, ZOR_UST = 2;
export function izleyici(n) {
  n = Math.max(0, Number(n) || 0);
  T.tt.izl = n;
  T.zor = 1 + (ZOR_UST - 1) * Math.min(1, Math.max(0, (n - IZ_TABAN) / (IZ_TAM - IZ_TABAN)));
}

// ---------- seyircinin kendi seçtiği gövde ----------
// Yorumda "erkek" / "kadın" yazan seyircinin yardımcısı o gövdeyle görünür (seçmeyenin gövdesi adına göre).
const ERKEK_KELIME = ['erkek', 'adam', 'oglan', 'oğlan', 'male', 'man', 'boy'], KADIN_KELIME = ['kadin', 'kiz', 'bayan', 'female', 'woman', 'girl'];
const CINS_UST = 500; // en çok kaç seyircinin seçimi akılda tutulur
export const cinsiyet = new Map(); // seyirci adı → 'e' | 'k'
export const cinsiyetOf = (nick) => cinsiyet.get(nick) || '';
function cinsiyetYorum(nick, k) {
  const e = varMi(k, ERKEK_KELIME), kz = varMi(k, KADIN_KELIME);
  if (e === kz) return; // ikisi de yok ya da ikisi birden: belirsiz
  cinsiyet.delete(nick); cinsiyet.set(nick, e ? 'e' : 'k');
  if (cinsiyet.size > CINS_UST) cinsiyet.delete(cinsiyet.keys().next().value);
}

function akisEkle(tur, nick, metin = '') {
  T.tt.akis.unshift([tur, nick, metin, AKIS_SURE]);
  if (T.tt.akis.length > 5) T.tt.akis.length = 5;
}

// ---------- seyirci olayları ----------
// Hediye: { nick, ad (hediyenin adı), adet, elmas (tanesinin değeri) }
export function hediye(o) {
  yayinKipi(true);
  const nick = temizAd(o.nick), adet = Math.max(1, o.adet | 0), elmas = Math.max(1, o.elmas | 0), toplam = adet * elmas;
  akisEkle('h', nick, (o.ad || '🎁') + (adet > 1 ? ' ×' + adet : ''));
  const oz = ozelMi(o);
  if (oz) { if (T.state === 'run' && !(T.cd > 0)) ozelHediye(oz.is, nick); return; }
  const sure = Math.min(SURE_UST, SURE_TABAN + toplam * SURE_ELMAS);
  if (T.state !== 'run') { bekleyen.push([nick, sure]); if (bekleyen.length > 8) bekleyen.shift(); return; }
  gorevVer(nick, sure);
  if (gulMu(o)) { // gül: benzin doldurur, biriken güller yangını söndürür
    T.fuel = Math.min(100, T.fuel + adet * GUL_YAKIT);
    T.tt.gul = Math.min(GUL_YANGIN, T.tt.gul + adet);
    say('ttGul', nick + '|' + adet);
  }
}
// Bela ve kurtarış hediyeleri. Olay zaten varsa (ör. yangın sürüyorsa) yeni bela eklenmez.
function ozelHediye(is, nick) {
  if (is === 'yangin') { if (FIRE.on) return say('ttTrolBos', nick); yanginCikar(); T.tt.bela[0] = nick; say('ttTrolYangin', nick); }
  else if (is === 'polis') {
    if (HARITA || PC.st !== 0) return say('ttTrolBos', nick); // dağ yolunda polis yok
    Object.assign(PC, { st: 1, x: -2.5, z: -45, hp: 100, t: 0, ram: 5, slip: 0, geri: 0, darbe: 0 }); T.sonPolis = T.t; T.tt.bela[1] = nick; say('ttTrolPolis', nick);
  } else if (is === 'haydut') {
    if (BOT) return say('ttTrolBos', nick);
    haydutGetir(); if (BOT) { BOT.name = nick; T.tt.bela[2] = nick; } say('ttTrolHaydut', nick);
  } else if (BINEK[is]) binekHediye(is, nick);
  else if (is === 'kurtar') {
    if (polisVar()) polisKov();
    if (haydutVar()) haydutKov();
    if (FIRE.on) yanginBitir();
    say('ttKurtar', nick);
  }
}
// TikTok'ta gülün kimliği 5655; adı dile göre değişebilir.
const gulMu = (o) => +o.id === 5655 || ['rose', 'gül', 'gul'].includes(kucuk(o.ad));
// Kalp (beğeni): her kalp biraz yakıt; sayaç dolunca biraz daha benzin ve en çok beğenen yardıma gelir.
// (2026-12-18'den beri beğeni belayı bitirmez: yangın, haydut, polis, lastik, hasar yardımcıların ve hediyelerin işi.)
// ---------- güvenli yayın ----------
// TikTok takip/beğeni/paylaşım karşılığında ödülü "sahte etkileşim" sayıp yayını kısıtladı (2026-12-18).
// Güvenli kipte (varsayılan açık) takip, beğeni ve paylaşım oyunda hiçbir şey yapmaz, ekranda da istenmez;
// hediyeler ve yorumlar olduğu gibi çalışır. Polise atlamak yorumla olur ("atla"). Ayarlar → TikTok, localStorage kk-guvenli.
let guvenliAcik = (() => { try { return localStorage.getItem('kk-guvenli') !== '0'; } catch (e) { return true; } })();
export const guvenli = () => guvenliAcik;
export function guvenliKip(acik) {
  guvenliAcik = !!acik; T.tt.guvenli = guvenliAcik;
  try { localStorage.setItem('kk-guvenli', guvenliAcik ? '1' : '0'); } catch (e) {}
}
T.tt.guvenli = guvenliAcik;

export function kalp(nick, adet = 1) {
  yayinKipi(true);
  // 2026-12-20: güvenli kipte de beğeni benzin verir (yayıncının isteği; takip ve paylaşım hâlâ ödülsüz)
  if (T.state !== 'run' || T.cd > 0) return;
  adet = Math.max(1, adet | 0); nick = temizAd(nick);
  T.fuel = Math.min(100, T.fuel + adet * KALP_YAKIT);
  begenen.set(nick, (begenen.get(nick) || 0) + adet);
  T.tt.kalp += adet;
  while (T.tt.kalp >= T.tt.esik) { T.tt.kalp -= T.tt.esik; kalpGucu(); enCokBegenen(); }
}
// Kalp sayacı her dolduğunda (KALP_ESIK beğeni) o arada en çok beğeni gönderen kasaya yardıma gelir; sayım baştan başlar.
const begenen = new Map(); // seyirci adı → bu turdaki beğeni sayısı
function enCokBegenen() {
  let en = '', enN = 0;
  for (const [n, k] of begenen) if (k > enN) { en = n; enN = k; }
  begenen.clear();
  if (en && en !== '?') gorevVer(en, SURE_UST);
}
export function takip(nick) {
  yayinKipi(true); nick = temizAd(nick); akisEkle('t', nick);
  if (T.state !== 'run' || guvenliAcik) return; // güvenli kip: takip ödülsüz
  // takip: polis kovalıyorsa takip edenin yardımcısı polisin tavanına atlar (tek kişi yetmez, birkaç takipçi gerekir).
  // Polis yoksa ya da kasada yer yoksa benzin. (2026-12-18'den beri takip yangını ve haydudu anında bitirmez.)
  if (polisVar() && polisAvcisi(nick)) { say('ttTakipPolisAtla', nick); return; }
  T.fuel = Math.min(100, T.fuel + 10);
  say('ttTakip', nick);
}
export function paylasim(nick) {
  yayinKipi(true); nick = temizAd(nick); akisEkle('p', nick);
  if (T.state !== 'run' || guvenliAcik) return; // güvenli kip: paylaşım ödülsüz
  const en = T.dmg.indexOf(Math.max(...T.dmg)); // paylaşım: en hasarlı yer 25 onarılır; hasar yoksa kırık kenar
  if (T.dmg[en] > 0) { T.dmg[en] = Math.max(0, T.dmg[en] - 25); say('ttPaylasim', nick); return; }
  const k = KENAR.find((k) => k.kirik); if (k) { k.kirik = false; k.b.on = true; say('ttPaylasimKenar', nick); return; }
  say('ttPaylasimBos', nick);
}

// ---------- belayı bitirenler (kurtarış hediyesi, güller) ----------
const haydutVar = () => BOT && !(BOT.outT > 0);
const polisVar = () => PC.st === 1 || PC.st === 2;
function yanginBitir() { FIRE.on = false; T.nFire = rnd(35, 55); }
function haydutKov() { BOT.outT = 1.3; BOT.hits = HAYDUT_VURUS; }
function polisKov() { PC.st = 3; T.autoT = Math.max(T.autoT, 12); }

// ---------- yorum komutları ----------
// "şezlong": yazanın adı boştaki bir yardımcıya yazılır, yardımcı şezlonga uzanır (SEZ_SURE sn). Şezlong doluysa sıraya girer.
// "yak" / "polis" / "haydut": yazanın adıyla bela çıkar. Herkes bela çıkarmasın diye iki bela arasında BELA_ARA sn beklenir;
// bela zaten varsa ya da beklerken yazılanlar sessizce geçilir (sohbet mesajla dolmasın).
// Yorum kelimeleri: küçük harf (ı → i: "YARDIM", "Yardım", "yardim" hepsi "yardim"), noktalı İ'nin ayrı yazılan noktası
// atılır, uzatılmış harfler teke iner ("yardımmm", "yaaardım" → "yardim"). Anahtar kelimeler de aynı biçimde karşılaştırılır.
const tekle = (w) => w.replace(/(.)\1+/g, '$1');
const kelimeler = (s) => kucuk(s).replace(/\u0307/g, '').split(/[^a-zçğöşüâî0-9]+/).filter(Boolean).map(tekle);
const varMi = (k, liste) => k.some((w) => liste.some((l) => tekle(l) === w));
const SEZ_KELIME = ['şezlong', 'sezlong', 'şezlon', 'sezlon', 'chair', 'sunbed'];
// "benzin": yazan her seyirci depoya %BENZIN_YORUM ekler (güvenli kipte beğeni benzin vermediği için; 2026-12-18).
// Aynı seyirci BENZIN_ARA sn'de bir (yalnız aynı yorumun iki kez sayılmasına karşı; 2026-12-19'da 2 sn'den indi:
// yayıncı aynı kişinin art arda yazdıklarının da sayılmasını istedi). Seslendirilmez (çok sık gelir).
const BENZIN_KELIME = ['benzin', 'fuel', 'gas'], BENZIN_YORUM = 5, BENZIN_ARA = 0.5; // 2026-12-18: %2 / 3 sn yavaş kaldı
// Bekleme süreleri oyun saatiyle (T.t) değil gerçek saatle tutulur: T.t yeni oyunda sıfırlanır, eski kayıtlar
// yeni oyunda seyirciyi uzun süre engelliyordu (2026-12-20: oyun bitip yeniden başlayınca "yardım" çalışmıyordu).
const saat = () => performance.now() / 1000;
const benzinSon = new Map(); // seyirci adı → son "benzin" yorumunun zamanı (saat)
function benzinYorum(nick) {
  if (T.cd > 0) return;
  if (saat() - (benzinSon.get(nick) ?? -1e9) < BENZIN_ARA) return;
  benzinSon.set(nick, saat()); if (benzinSon.size > 500) benzinSon.clear();
  T.fuel = Math.min(100, T.fuel + BENZIN_YORUM);
}
// "atla": polis kovalarken yazanın yardımcısı polisin tavanına atlar (takibin yerine; seyirci başına ATLA_ARA sn'de bir)
const ATLA_KELIME = ['atla', 'jump'], ATLA_ARA = 20;
const atlaSon = new Map(); // seyirci adı → son "atla" yorumunun zamanı (saat)
function atlaYorum(nick) {
  if (!polisVar() || T.cd > 0) return;
  if (saat() - (atlaSon.get(nick) ?? -1e9) < ATLA_ARA) return;
  atlaSon.set(nick, saat()); if (atlaSon.size > 300) atlaSon.clear();
  if (polisAvcisi(nick)) say('ttTakipPolisAtla', nick);
}
const SAL_KELIME = ['salincak', 'salinca', 'swing'], SAL_SURE = 20; // yorumla salıncağa binen ne kadar sallanır (sn)
const BELA_KELIME = { // kucuk() biçiminde: ı → i
  yangin: ['yak', 'yangin', 'ateş', 'ates', 'fire', 'burn'],
  polis: ['polis', 'police', 'cop', 'cops'],
  haydut: ['haydut', 'hirsiz', 'bandit', 'thief'],
  engel: ['engel', 'barikat', 'koni', 'block', 'roadblock', 'barrier'], // yola engel koyar (sim.js engelKoy)
};
const belaOlur = (is) => (is === 'yangin' ? !FIRE.on : is === 'polis' ? !HARITA && PC.st === 0 : is === 'engel' ? !HARITA : !BOT); // dağ yolunda polis ve engel yok
const sezSira = []; let sezde = null; // sezde: { h (yardımcı), nick, t (kalan sn), yatti }
// Kasada yalnız görevdeki (adı yazılı) yardımcılar durur: hediye gelince yenisi eklenir, görevi bitince kasadan kalkar.
// En çok kapasite() kadar: tek başına yayın yapan şoförün arkasında KASADA (10), her gerçek oyuncu için bir eksik.
const kapasite = () => (T.tt.on && T.state !== 'lobby' ? Math.max(1, KASADA + 1 - gercekler().length) : 0);
const bosYardimci = () => yardimcilar().find((q) => !q.name && !(sezde && sezde.h === q)) || (yardimcilar().length < kapasite() ? yardimciEkle() : null);
export function yorum(nick, metin) {
  yayinKipi(true); nick = temizAd(nick);
  const k = kelimeler(metin);
  cinsiyetYorum(nick, k); // "erkek" / "kadın": oyun dışında da akılda kalır
  if (T.state !== 'run') return;
  if (varMi(k, SEZ_KELIME)) {
    if ((sezde && sezde.nick === nick) || sezSira.includes(nick) || sezSira.length >= SEZ_SIRA) return;
    sezSira.push(nick); if (sezde || sezSira.length > 1) say('ttSezSira', nick + '|' + sezSira.length);
    return;
  }
  if (varMi(k, SAL_KELIME) || k.some((w) => w.startsWith('salinc'))) { salYorum(nick); return; } // "salıncak", "salıncağa"
  if (varMi(k, YARDIM_KELIME) || k.some((w) => w.startsWith('yardim'))) { yorumYardim(nick); return; } // "yardımcı", "yardımaa" da
  if (varMi(k, BENZIN_KELIME) || k.some((w) => w.startsWith('benzin'))) { benzinYorum(nick); return; } // "benzin", "benzinnn"
  if (varMi(k, ATLA_KELIME) || k.some((w) => w.startsWith('atla'))) { atlaYorum(nick); return; } // "atla", "atlaaa", "atlayın"
  const is = Object.keys(BELA_KELIME).find((b) => varMi(k, BELA_KELIME[b]));
  if (!is || T.tt.belaT > 0 || T.cd > 0 || !belaOlur(is)) return;
  if (is === 'engel') { if (engelKoy(nick)) { T.tt.belaT = BELA_ARA; say('ttEngel', nick); } return; }
  ozelHediye(is, nick); T.tt.belaT = BELA_ARA;
}
// "yardım" yazan seyircinin adı boştaki bir yardımcıya yazılır (YORUM_SURE sn çalışır). Hediyeyle gelenin yerini almaz;
// aynı seyirci YORUM_ARA sn'de bir yazabilir.
const YARDIM_KELIME = ['yardim', 'yardimci', 'yardima', 'imdat', 'help', 'helper'];
const yorumSon = new Map(); // seyirci adı → son yardım yorumunun zamanı (saat)
function yorumYardim(nick) {
  if (T.cd > 0 || yardimcilar().some((q) => q.name === nick)) return;
  if (saat() - (yorumSon.get(nick) ?? -1e9) < YORUM_ARA) return;
  if (!bosYardimci()) return;
  yorumSon.set(nick, saat()); if (yorumSon.size > 200) yorumSon.clear();
  gorevVer(nick, YORUM_SURE, true, true);
}
function sezBitir(kalk = true) {
  const h = sezde.h; sezde = null;
  if (h.sez && kalk) sezKalk(h);
  h.name = '';
}
function sezAdim(dt, Y) {
  if (sezde && !Y.includes(sezde.h)) sezde = null;
  if (sezde) {
    const h = sezde.h;
    if (sezde.yatti && !h.sez) { say('ttSezDustu', sezde.nick); sezBitir(); } // sarsıntıda şezlongdan fırladı: sıra geçer
    else if (sezde.yatti && (sezde.t -= dt) <= 0) { say('ttSezBitti', sezde.nick); sezBitir(); }
    else if (!sezde.yatti && (sezde.yol = (sezde.yol || 0) + dt) > 20) sezBitir(); // şezlonga varamadı
  }
  if (!sezde && sezSira.length && T.state === 'run' && ![...players.values()].some((p) => p.sez)) { // şezlong boş: sıradaki gelir
    const h = bosYardimci();
    if (h) { const nick = sezSira.shift(); sezde = { h, nick, t: SEZ_SURE, yatti: false }; h.name = nick; h.gorevT = 0; h.hedefAd = ''; }
  }
  T.tt.sez = sezde || sezSira.length ? [sezde ? sezde.nick : '', sezde && sezde.yatti ? Math.ceil(sezde.t) : 0, sezSira.slice(0, 3), sezSira.length] : 0;
}
function sezYonet(h, I, dt) {
  if (h.sez) return; // uzanıyor (pozu sim.js verir)
  if (sezde.yatti) return;
  const z = SEZ[0], d = yuru(h, I, z.x - 0.55, z.z, 0.25, dt, 'sez');
  if (d < 0.5 && ![...players.values()].some((p) => p.sez)) { sezUzan(h, 0); sezde.yatti = true; }
}

// Kalp sayacı dolunca: yalnız benzin (bela gidermez).
const KALP_ESIK_YAKIT = 15;
function kalpGucu() {
  T.fuel = Math.min(100, T.fuel + KALP_ESIK_YAKIT);
  say('ttKalpYakit');
}

// Hediye atanın adı bir yardımcıya yazılır. Aynı seyirci yine atarsa süresi uzar; boş yardımcı yoksa süresi en az kalan devredilir.
function gorevVer(nick, sure, soyle = true, kal = false) {
  if (!kapasite()) { bekleyen.push([nick, sure]); return; }
  const Y = yardimcilar();
  const h = Y.find((q) => q.name === nick) || bosYardimci() || Y.filter((q) => (!sezde || q !== sezde.h) && !q.binek).sort((a, b) => a.gorevT - b.gorevT)[0] || Y[0];
  if (!h) { bekleyen.push([nick, sure]); return; }
  if (sezde && sezde.h === h) sezBitir(false); // şezlongdaki yardımcı hediyeyle işe döner
  const ek = h.name === nick ? h.gorevT : 0;
  if (h.name !== nick) balonGelen(nick); // yeni gelen: yayıncı baloncukla karşılar
  h.kal = kal || (h.name === nick && h.kal); // kal: iş olmasa da süresini doldurur
  h.name = nick; h.gorevT = Math.min(SURE_UST, ek + sure); h.hedefAd = '';
  if (soyle) say('ttYardimci', nick);
}

// ---------- yayıncının konuşma baloncuğu ----------
// Yayıncının (oda sahibinin) karakterinin başının üstünde kısa yazılar: gelenleri karşılar, belada seyirciden yardım ister.
// Bir anda tek baloncuk; aynı yazı BALON_TEKRAR sn içinde yinelenmez. Kararı oda sahibi verir, yazı snap ile gider,
// her istemci kendi dilinde gösterir (dil.js b_*). Seslendirilmez.
const BALON_SURE = 4; // bir baloncuğun ekranda kalma süresi (sn)
const BALON_TEKRAR = 45; // aynı yazı en az bu kadar sn arayla
const KARSILA_BEKLE = 1.5; // art arda gelenler tek baloncukta karşılanır (en çok KARSILA_EN ad)
const KARSILA_EN = 3;
const BOS_KASA = 30; // kasada adı yazılı yardımcı yokken bu kadar sn geçince "yardım yazın" der
const REKOR_YAKIN = 500; // rekora bu kadar metre kala "az kaldı"
const KAOS = 2; // aynı anda bu kadar bela varken karşılama yapılmaz (yangın, haydut, polis, patlak lastik, benzin < %20)
// Önem sırası (büyük olan önce): bela > benzin 20 > lastik > kamyon canı 40 > benzin 50 > rekor > karşılama > boş kasa
const ONEM = { b_polis: 9, b_yangin: 9, b_haydut: 9, b_benzin20: 8, b_lastik: 7, b_can40: 6, b_benzin50: 5, b_yeniRekor: 4, b_rekorYakin: 4, b_hosgeldin: 3, b_bos: 2 };
const balon = { t: 0, onem: 0, son: new Map(), aday: [], gelen: [], gelenT: 0, bosT: 0, once: {}, rekorDedi: false };
// Karşılanan adlar: aynı seyirci yalnız ilk gelişinde karşılanır (oyun açık kaldıkça; yeni oyunda da yeniden karşılanmaz).
// Set'te arama anlıktır; çok büyümesin diye en eski adlar silinir.
const KARSILANAN_EN = 5000;
const karsilanan = new Set();
function karsilandi(adlar) {
  for (const n of adlar) { karsilanan.delete(n); karsilanan.add(n); }
  while (karsilanan.size > KARSILANAN_EN) karsilanan.delete(karsilanan.values().next().value);
}
function balonGelen(nick) {
  if (!nick || nick === '?' || karsilanan.has(nick) || balon.gelen.includes(nick)) return;
  balon.gelen.push(nick); balon.gelenT = KARSILA_BEKLE;
}
export function balonSifirla() {
  T.tt.balon = null; balon.son.clear(); balon.t = 0; balon.onem = 0; balon.aday.length = 0; balon.gelen.length = 0; balon.bosT = 0; balon.once = {}; balon.rekorDedi = false;
}
// Kumandadan elle istenen baloncuk (yayıncı seyirciyi yönlendirir; 2026-12-20): sıra beklemez, BALON_TEKRAR'a takılmaz,
// kendiliğinden çıkanlar onu BALON_EL sn boyunca bastıramaz.
const BALON_EL = 5, BALON_KUMANDA = ['b_tikla'];
export function balonGoster(kod) {
  if (!BALON_KUMANDA.includes(kod) || !T.tt.on || T.state !== 'run' || T.cd > 0) return false;
  const sahip = [...players.values()].find((p) => !p.yd && !p.bot);
  if (!sahip) return false;
  T.tt.balon = [kod, '', sahip.id]; balon.t = BALON_EL; balon.onem = 99;
  return true;
}
function balonAday(kod, param = '', adlar = null) { if (!balon.aday.some((a) => a[0] === kod)) balon.aday.push([kod, param, 0, adlar]); }
// Bu adımda süren durumlar (bir şey yeni başladığında baloncuk çıkar)
function balonDurum() {
  const can = 100 - T.dmg.reduce((a, b) => a + b, 0);
  return {
    b_polis: polisVar(), b_yangin: !!FIRE.on, b_haydut: !!haydutVar(), b_lastik: T.flat.some((f) => f),
    b_benzin20: T.fuel < 20, b_benzin50: T.fuel < 50, b_can40: can < 40,
  };
}
const kaosVar = (d) => [d.b_polis, d.b_yangin, d.b_haydut, d.b_lastik, d.b_benzin20].filter(Boolean).length >= KAOS;
function balonAdim(dt, Y) {
  const tt = T.tt;
  if (!tt.on || T.cd > 0) { tt.balon = null; return; }
  const d = balonDurum();
  for (const k in d) { if (d[k] && !balon.once[k]) balonAday(k); balon.once[k] = d[k]; }
  if (d.b_benzin20) balon.aday = balon.aday.filter((a) => a[0] !== 'b_benzin50'); // ikisi birden söylenmez
  // rekor: yaklaşınca bir kez, geçince bir kez
  if (T.sonsuz) {
    const kalan = oyun.rekor - toplam();
    if (!T.yeniRekor && kalan > 0 && kalan <= REKOR_YAKIN && !balon.rekorDedi) { balon.rekorDedi = true; balonAday('b_rekorYakin'); }
    if (T.yeniRekor && !balon.once.yeniRekor) { balon.once.yeniRekor = true; balonAday('b_yeniRekor'); }
  }
  // karşılama: art arda gelenler birlikte; ortalık karışıkken hiç karşılanmaz
  if (balon.gelen.length && (balon.gelenT -= dt) <= 0) {
    const adlar = balon.gelen.filter((n) => !karsilanan.has(n)).slice(0, KARSILA_EN);
    if (adlar.length && !kaosVar(d)) balonAday('b_hosgeldin' + (adlar.length > 1 ? 'Cok' : ''), adlar.join(', '), adlar);
    balon.gelen.length = 0;
  }
  // kimse yok: kasada adı yazılı yardımcı kalmadı
  balon.bosT = Y.some((h) => h.name) ? 0 : balon.bosT + dt;
  if (balon.bosT >= BOS_KASA) { balon.bosT = 0; balonAday('b_bos'); }
  // adaylar birkaç sn bekler; durum geçtiyse ya da yakında söylendiyse düşer
  for (const a of balon.aday) a[2] += dt;
  balon.aday = balon.aday.filter((a) => {
    const k = a[0].startsWith('b_hosgeldin') ? 'b_hosgeldin' : a[0];
    if (a[2] > 6) return false;
    if (k in d && !d[k]) return false; // bela bitti, benzin doldu
    if (k === 'b_hosgeldin' && kaosVar(d)) return false;
    return T.t - (balon.son.get(a[0] + '|' + a[1]) ?? -1e9) >= BALON_TEKRAR;
  });
  if (balon.t > 0) balon.t -= dt;
  const onemOf = (a) => ONEM[a[0].startsWith('b_hosgeldin') ? 'b_hosgeldin' : a[0]] || 0;
  balon.aday.sort((a, b) => onemOf(b) - onemOf(a));
  const en = balon.aday[0];
  if (en && (balon.t <= 0 || onemOf(en) > balon.onem)) { // boşta ya da daha önemlisi geldi: hemen değişir
    balon.aday.shift();
    balon.son.set(en[0] + '|' + en[1], T.t);
    if (en[3]) karsilandi(en[3]); // karşılandı sayılır (kargaşada düşen karşılama sayılmaz: sonraki gelişinde karşılanır)
    balon.t = BALON_SURE; balon.onem = onemOf(en);
    const sahip = [...players.values()].find((p) => !p.yd && !p.bot);
    tt.balon = sahip ? [en[0], en[1], sahip.id] : null;
  }
  if (balon.t <= 0) { tt.balon = null; balon.onem = 0; }
}

// ---------- yardımcıların kasaya eklenmesi ve çıkarılması ----------
let sayac = 0;
function yardimciEkle() {
  const h = mkPlayer('seyirci' + ++sayac, '');
  Object.assign(h, { yd: 1, ci: 6, gorevT: 0, is: '', hedefAd: '', enYakin: 1e9, takilT: 0, vurT: 0, vurNo: 0, alNo: 0, ev: rnd(0, 1) });
  return h;
}
function cikar(h) {
  for (const A of [AH, DH, EX]) if (A.holder === h.id) A.holder = null;
  players.delete(h.id);
}

// ---------- her adım (main.js, simStep'ten sonra) ----------
export function stepSeyirci(dt) {
  const tt = T.tt;
  if (T.state === 'lobby' && Object.values(BINEK).some((B) => B.ak || B.sira.length)) binekSifirla(); // yeni oyunda tramplen ve şoför sırası boş
  if (T.state === 'lobby' && (sezde || sezSira.length)) { sezSira.length = 0; sezde = null; tt.sez = 0; } // yeni oyunda şezlong sırası boş
  for (const a of tt.akis) a[3] -= dt;
  if (tt.belaT > 0) tt.belaT = Math.max(0, tt.belaT - dt);
  if (T.state === 'lobby') tt.belaT = 0;
  if (!FIRE.on) tt.bela[0] = ''; // bela bitince çıkaranın adı ekrandan kalkar
  if (!polisVar()) tt.bela[1] = '';
  if (!haydutVar()) tt.bela[2] = '';
  if (FIRE.on && tt.gul >= GUL_YANGIN && T.state === 'run') { yanginBitir(); tt.gul = 0; say('ttGulYangin'); } // biriken güller yangını söndürür
  tt.akis = tt.akis.filter((a) => a[3] > 0);
  // görevi biten (adı silinen) yardımcı kasadan kalkar; kapasite düşerse (yeni oyuncu geldi) görevi en az kalan gider
  const ust = kapasite();
  for (const h of yardimcilar()) if (!h.name && !(sezde && sezde.h === h)) cikar(h);
  let Y = yardimcilar();
  for (const h of Y) h.cins = h.name ? cinsiyetOf(h.name) : ''; // seyircinin seçtiği gövde (snap → hud.js govdeSec)
  while (Y.length > ust) { const h = Y.slice().sort((a, b) => a.gorevT - b.gorevT)[0]; if (sezde && sezde.h === h) sezde = null; cikar(h); Y = yardimcilar(); }
  if (T.state !== 'run') { for (const h of Y) h.inp = {}; balonSifirla(); return; }
  while (bekleyen.length && Y.length < ust) { const [n, s] = bekleyen.shift(); gorevVer(n, s); Y = yardimcilar(); }
  sezAdim(dt, Y);
  binekAdim(dt);
  balonAdim(dt, Y);
  const alinan = new Map(); // bu adımda yardımcıların üstlendiği aletler ve işler (kaç kişi)
  for (const h of Y) yonet(h, dt, alinan);
}

// ---------- yardımcının aklı ----------
// Yapılacak işler, önem sırasıyla. arac: elle tutulan alet (hortum, matkap, söndürücü); yer: aletin durduğu yer.
function isler(h) {
  const L = [];
  const benim = (A) => A.holder == null || A.holder === h.id; // alet boşta ya da zaten bende (gerçek oyuncu tutuyorsa ona bırak)
  if (FIRE.on && benim(EX)) L.push({ k: 'yangin', ikon: '🧯', arac: EX, yer: EXT, hedef: [FIRE.x, FIRE.z], yakin: 0.75 });
  for (let w = 0; w < 4; w++) if (T.flat[w] && benim(AH)) L.push({ k: 'lastik', ikon: '🛞', arac: AH, yer: AIR, hedef: [Math.sign(WHEEL[w][0]) * 1.15, clamp(WHEEL[w][2], ARKA + 0.9, 1.2)], yakin: 0.3 });
  const hasar = [0, 1, 2, 3].filter((w) => T.dmg[w] > 0).sort((a, b) => T.dmg[b] - T.dmg[a]);
  for (const w of hasar) if (benim(DH)) L.push({ k: 'hasar', ikon: '🔧', arac: DH, yer: DRL, hedef: [Math.sign(SPOT[w][0]) * 1.05, SPOT[w][2]], yakin: 0.3 });
  const kenar = KENAR.find((k) => k.kirik);
  if (kenar) L.push({ k: 'kenar', ikon: '🔨', kenar });
  if (BOT && !(BOT.outT > 0)) L.push({ k: 'haydut', ikon: '🥷', coklu: 3 }); // en çok 3 yardımcı birden dövüşür
  if (T.heat >= 45 || T.stall || (T.heat > 10 && h.is === '🌡')) L.push({ k: 'su', ikon: '🌡' }); // başlayan iyice soğutur
  return L;
}

function yonet(h, dt, alinan) {
  const I = {};
  h.can = 100; // yardımcılar bayılmaz
  if (sezde && sezde.h === h) { sezYonet(h, I, dt); h.inp = I; return; }
  if (h.binek) { if (binekYonet(h, I, dt)) { h.inp = I; return; } }
  if (h.polisAv) { if (polisAdim(h, I, dt)) { h.inp = I; return; } }
  if (h.sal || h.salHedef != null) { if (salYonet(h, I, dt)) { h.inp = I; return; } }
  if (h.gorevT > 0) { h.gorevT -= dt; if (h.gorevT <= 0) { h.gorevT = 0; say('ttGorevBitti', h.name); h.name = ''; } }
  let is = null;
  if (h.gorevT > 0 && h.dead <= 0) for (const c of isler(h)) { // her aleti bir yardımcı alır; haydutu en çok iki yardımcı döver
    const kaynak = c.arac || c.k, n = alinan.get(kaynak) || 0;
    if (n >= (c.coklu || 1)) continue;
    alinan.set(kaynak, n + 1); is = c; break;
  }
  h.is = is ? is.ikon : '';
  // işi kalmayan yardımcı biraz bekler, sonra görevini bitirip kasadan iner (kimse 30 sn'yi doldurmak zorunda değil)
  h.bosT = is || h.polisAv ? 0 : (h.bosT || 0) + dt;
  if (h.gorevT > 0 && h.bosT > BOS_GIT && !h.kal) { h.gorevT = 0; say('ttGorevBitti', h.name); h.name = ''; }
  if (h.dead > 0 || h.stun > 0) { h.inp = I; return; }
  if (!is) { bosta(h, I, dt); h.inp = I; return; }

  if (is.arac) { // aleti al, işin yanına götür, tut
    if (is.arac.holder !== h.id) {
      yuru(h, I, is.yer[0] * 0.7, clamp(is.yer[2], ARKA + 1.0, 0.2), 0.3, dt, is.k + 'alet'); // aletin kasa içi tarafında durur
      if (Math.hypot(h.P[3] - is.yer[0], h.P[5] - is.yer[2]) < 1.05) { is.arac.holder = h.id; is.arac.hand = 1; I.g = 1; }
    } else { I.g = 1; yuru(h, I, is.hedef[0], is.hedef[1], is.yakin, dt, is.k); }
  } else if (is.k === 'kenar') { // tahta al, kırık kenara çak
    const k = is.kenar;
    if (!h.tahta) { const d = yuru(h, I, TAHTA[0] + 0.35, TAHTA[2], 0.3, dt, 'tahta'); if (d < 0.8) I.u = (h.uTik = !h.uTik) ? 1 : 0; } // F'ye basıp bırakır: tahta alınır
    else { const d = yuru(h, I, k.s * 1.0, (k.z0 + k.z1) / 2, 0.25, dt, 'kenar'); if (d < 0.7) I.u = 1; }
  } else if (is.k === 'haydut') { // haydutun yanına git, levyeyle vur
    const d = yuru(h, I, BOT.P[0], BOT.P[2], 0.45, dt, 'haydut');
    if (d < 0.85) { h.vurT -= dt; if (h.vurT <= 0) { h.vurT = 0.5; h.vurNo++; } }
    I.p = h.vurNo;
  } else if (is.k === 'su') { // kabinde koltukların arasına git, F basılı
    fromCab(RAD[0], RAD[2]); const x = tX, z = tZ;
    yuru(h, I, x, z - 0.7, 0.3, dt, 'su');
    if (Math.hypot(h.P[3] - x, h.P[5] - z) < 1.6) I.u = 1;
  }
  h.inp = I;
}

// Hedefe yürür; takılırsa zıplar, uzun süre takılırsa hedefin yanına "ışınlanır" (yayında yardımcı boşa dönmesin).
// Döndürdüğü: kalçanın hedefe yatay uzaklığı.
function yuru(h, I, x, z, yakin, dt, ad) {
  const dx = x - h.P[0], dz = z - h.P[2], d = Math.hypot(dx, dz) || 1e-6;
  if (h.hedefAd !== ad) { h.hedefAd = ad; h.enYakin = 1e9; h.takilT = 0; }
  if (d > yakin) { I.mx = dx / d; I.mz = dz / d; } else I.yw = Math.atan2(dx, dz); // varınca yürümez, yalnız hedefe döner (küçük itme ileri-geri kıpırdatıyordu)
  if (d <= yakin + 0.2 || d < h.enYakin - 0.12) { h.enYakin = Math.min(h.enYakin, d); h.takilT = 0; }
  else h.takilT += dt;
  if (h.takilT > 1.4) { I.j = h.takilT % 0.7 < 0.35 ? 1 : 0; I.mx += (-dz / d) * 0.6; I.mz += (dx / d) * 0.6; } // sandığa takıldı: zıpla, yana kay
  if (h.takilT > 5) { const ux = x - (dx / d) * 0.7, uz = z - (dz / d) * 0.7; place(h, clamp(ux, -1.2, 1.2), 2.3, clamp(uz, ARKA + 0.7, 3.2)); h.takilT = 0; h.enYakin = 1e9; }
  return d;
}
// ---------- takip edenin polis avı ----------
// Polis kovalarken takip eden seyirci kasanın arka ucuna koşar, polis arabasının tavanına atlar ve tavanda kaldıkça zıplar:
// tavanda durmak ve her iniş polisi yıpratır (sim.js stepPolice). Yere düşerse vazgeçer; polis pes edince kasaya döner.
const POLIS_GOREV = SURE_UST; // takip edenin görev süresi (sn); polis bitince olağan işlerine geçer
const POLIS_EN_GERI = -14.5; // araba bundan geride kalınca zıplamaz, bekler (oyuncu -16'nın gerisinde düşmüş sayılır)
function polisAvcisi(nick) {
  gorevVer(nick, POLIS_GOREV, false);
  const h = yardimcilar().find((q) => q.name === nick);
  if (!h) return false;
  Object.assign(h, { polisAv: true, polisUcus: 0, yerT: 0 });
  return true;
}
// true: bu adımı polis avı yönetti; false: av bitti, yardımcı olağan işine döner
function polisAdim(h, I, dt) {
  const P = h.P, kasada = P[2] > ARKA - 0.2 && P[1] > 1.5;
  if (!polisVar()) { // polis gitti: arabadaysa kasaya geri sıçrar
    h.polisAv = false; h.polisUcus = 0;
    if (!kasada && h.dead <= 0) place(h, clamp(P[0], -1, 1), 2.4, ARKA + 0.9);
    return false;
  }
  if (h.dead > 0 || (!kasada && !h.onPol && h.polisUcus <= 0 && P[1] < 1.2)) { h.polisAv = false; return false; } // yere düştü: vazgeçer
  if (kasada && h.polisUcus <= 0) { // arka uca koş, polis yakındaysa atla
    const d = yuru(h, I, clamp(PC.x, -1, 1), ARKA + 0.35, 0.3, dt, 'polis');
    if (d < 0.5 && PC.st === 2 && PC.slip <= 0 && PC.z > POLIS_EN_GERI && h.gndT > 0 && !h.lj) { I.j = 1; I.mx = 0; I.mz = -1; h.polisUcus = 1.1; }
    return true;
  }
  if (h.polisUcus > 0) { // havada: tavanın ortasına doğru süzülür (ıskalamasın)
    h.polisUcus -= dt; I.mz = -1;
    const k = Math.min(1, dt * 5), dx = (PC.x - P[0]) * k, dz = (PC.z - P[2]) * k;
    for (let i = 0; i < 21; i += 3) { P[i] += dx; h.Q[i] += dx; P[i + 2] += dz; h.Q[i + 2] += dz; }
    if (h.onPol) { h.polisUcus = 0; h.yerT = 0; }
    return true;
  }
  // tavanda: ortada dur, araba çok geride değilse indikçe yine zıpla
  yuru(h, I, PC.x, PC.z, 0.3, dt, 'polisTavan');
  h.yerT = h.onPol ? h.yerT + dt : 0;
  if (h.onPol && h.yerT > 0.25 && PC.z > POLIS_EN_GERI && !h.lj) I.j = 1;
  return true;
}

// İşi olmayan yardımcı kendi köşesinde sakince bekler (eskiden zıplıyordu: kasada sürekli titreşim gibi görünüyordu).
// ---------- salıncak ----------
// Yorumda "salıncak" yazan seyircinin yardımcısı boş salıncağa koşar, biner, SAL_SURE sn sallanır.
// İşi olmayan yardımcı da canı sıkılınca boş salıncağa biner; iş çıkınca (yangın, lastik, polis…) atlayıp işe koşar.
const salAlinmis = (i) => !salBos(i) || yardimcilar().some((q) => q.salHedef === i);
// ---------- hediyeyle binilen şeyler: tramplen, şoför koltuğu ----------
// Hediye atanın yardımcısı sırası gelince biner, sure sn kalır (aynı seyirci yine atarsa uzar, en çok SURE_UST).
// Sırada en çok BINEK_SIRA kişi bekler. Tramplen yalnız biri varken (ya da sıra varken) görünür.
const BINEK_SIRA = 10;
const gercekSofor = () => [...players.values()].some((p) => p.seat === 1 && !p.yd);
const BINEK = {
  tramplen: { sure: 20, sira: [], ak: null, soz: 'ttTramplen', hedef: () => [TRAMP.x + TRAMP.r + 0.2, TRAMP.z], uygun: () => true, bin: trBin, in: trIn, binik: (h) => !!h.tr },
  sofor: { sure: 20, sira: [], ak: null, soz: 'ttSofor', hedef: null /* koltuğa atlar */, uygun: () => !gercekSofor(), bin: soforBin, in: unseat, binik: (h) => h.seat === 1 },
};
function binekHediye(ad, nick) {
  const B = BINEK[ad];
  if (B.ak && B.ak.nick === nick) { B.ak.t = Math.min(SURE_UST, B.ak.t + B.sure); return; }
  if (B.sira.includes(nick) || B.sira.length >= BINEK_SIRA) return;
  B.sira.push(nick);
}
function binekBitir(B, in_ = true) {
  const h = B.ak.h; B.ak = null; h.binek = '';
  if (in_ && players.has(h.id) && B.binik(h)) B.in(h);
}
export function binekSifirla() { for (const B of Object.values(BINEK)) { if (B.ak) binekBitir(B); B.sira.length = 0; } T.tramp = 0; }
function binekAdim(dt) {
  for (const ad in BINEK) {
    const B = BINEK[ad];
    if (T.state !== 'run') { if (B.ak) binekBitir(B); B.sira.length = 0; continue; }
    if (B.ak) {
      const h = B.ak.h;
      if (!players.has(h.id) || h.dead > 0) binekBitir(B, false);
      else if (B.ak.bindi && !B.binik(h)) binekBitir(B, false); // düştü, fırladı
      else if (B.ak.bindi && (B.ak.t -= dt) <= 0) binekBitir(B);
      else if (!B.ak.bindi && (B.ak.yol += dt) > 12) binekBitir(B); // varamadı
    }
    if (!B.ak && B.sira.length && B.uygun()) {
      const nick = B.sira.shift();
      gorevVer(nick, B.sure + 6, false);
      const h = yardimcilar().find((q) => q.name === nick);
      if (h) { for (const b of Object.values(BINEK)) if (b.ak && b.ak.h === h) binekBitir(b); B.ak = { h, nick, t: B.sure, yol: 0, bindi: false }; h.binek = ad; say(B.soz, nick); }
    }
  }
  T.tramp = BINEK.tramplen.ak || BINEK.tramplen.sira.length ? 1 : 0;
}
// true: bu adımı binek yönetti
function binekYonet(h, I, dt) {
  const B = BINEK[h.binek];
  if (!B || !B.ak || B.ak.h !== h) { h.binek = ''; return false; }
  h.gorevT = Math.max(h.gorevT, B.ak.t + 3); h.bosT = 0; h.is = '';
  if (B.ak.bindi) return true; // zıplıyor / sürüyor (pozu sim.js verir)
  if (h.sal) salIn(h);
  h.salHedef = null;
  if (B.hedef) { const [x, z] = B.hedef(); if (yuru(h, I, x, z, 0.3, dt, 'binek') > 0.6) return true; }
  B.bin(h); B.ak.bindi = true;
  return true;
}
function salYorum(nick) {
  let i = SAL.findIndex((s, j) => !salAlinmis(j));
  if (i < 0) { // ikisi de dolu: canı sıkıldığı için binmiş bir yardımcı yerini yorum yazana bırakır
    const bos = yardimcilar().find((q) => !q.salYorum && (q.sal || q.salHedef != null));
    if (!bos) return;
    i = bos.sal ? bos.sal - 1 : bos.salHedef;
    if (bos.sal) salIn(bos);
    bos.salHedef = null;
  }
  gorevVer(nick, SAL_SURE, false);
  const h = yardimcilar().find((q) => q.name === nick);
  if (!h) return;
  Object.assign(h, { salHedef: i, salYorum: true, salYol: 0 }); say('ttSal', nick);
}
// true: bu adımı salıncak yönetti; false: salıncak bitti (ya da işe koştu), olağan akış sürer
function salYonet(h, I, dt) {
  const i = h.sal ? h.sal - 1 : h.salHedef;
  const birak = h.gorevT <= dt || h.dead > 0 || (!h.salYorum && (isler(h).length > 0 || polisVar()));
  if (birak) { if (h.sal) salIn(h); h.salHedef = null; h.salYorum = false; return false; } // görevi olağan akış bitirir
  h.gorevT -= dt; h.bosT = 0; h.is = '';
  if (h.sal) return true; // sallanıyor (pozu sim.js verir)
  if (salBos(i) === false) { h.salHedef = null; return false; } // başkası bindi
  const s = SAL[i], d = yuru(h, I, s.s * 1.0, s.z, 0.3, dt, 'sal');
  if (d < 0.55) { salBin(h, i); h.salHedef = null; }
  else if ((h.salYol += dt) > 12) { h.salHedef = null; return false; } // varamadı
  return true;
}

const EVLER = [[0, -2.0], [0.9, -4.3], [-0.9, -4.3], [0, -6.3], [0.9, -6.3], [-0.9, -2.0], [0.9, -2.0], [-0.9, -6.3], [0, -3.2], [0, -5.3]];
function bosta(h, I, dt) {
  if (h.gorevT > 8 && (h.bosT || 0) > 1.5 && Math.random() < dt * 0.6) { // canı sıkıldı: boş salıncak varsa biner
    const i = SAL.findIndex((s, j) => !salAlinmis(j));
    if (i >= 0) Object.assign(h, { salHedef: i, salYorum: false, salYol: 0 });
  }
  const i = yardimcilar().indexOf(h), [x, z] = EVLER[i % EVLER.length];
  yuru(h, I, x + Math.sin(T.t * 0.4 + h.ev * 6) * 0.25, z, 0.35, dt, 'ev');
}
