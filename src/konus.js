// Seslendirme (TTS): yayında seyirci olaylarını ("Ayşe gül attı") ve kumandadan gelen sözleri bilgisayarın kendi
// sesiyle okur. Tarayıcının speechSynthesis'i kullanılır: bedava, internet istemez (Windows'ta yüklü sesler).
// Türkçe ses yoksa Windows Ayarlar → Zaman ve dil → Konuşma'dan Türkçe ses eklenebilir.
import { DIL, mesaj } from './dil.js';
import { ui } from './state.js';
import { T, sayDinle } from './sim.js';

const oku = (k, v) => { try { const x = localStorage.getItem(k); return x === null ? v : x; } catch (e) { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// acik: yayındaki olaylar kendiliğinden okunsun mu; ses: seçilen sesin adı ('' = dile uygun ilk ses); hiz: okuma hızı
export const konusAyar = { acik: oku('kk-konus', '1') !== '0', ses: oku('kk-konus-ses', ''), hiz: +oku('kk-konus-hiz', '1') || 1 };
export function konusKaydet() { yaz('kk-konus', konusAyar.acik ? '1' : '0'); yaz('kk-konus-ses', konusAyar.ses); yaz('kk-konus-hiz', String(konusAyar.hiz)); }

export const konusVar = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const sesler = () => (konusVar() ? speechSynthesis.getVoices() : []);
const dilKodu = () => (DIL === 'tr' ? 'tr' : 'en');
function sesSec() {
  const v = sesler();
  return v.find((x) => x.name === konusAyar.ses) || v.find((x) => x.lang.toLowerCase().startsWith(dilKodu())) || null;
}

// Okunacak metni sadeleştirir: emoji ve simgeler atılır, "+%5" "yüzde 5" olur.
export function temizle(s) {
  return String(s || '')
    .replace(/\+?%(\d+)/g, DIL === 'tr' ? 'yüzde $1' : '$1 percent')
    .replace(/\+(\d+)%/g, '$1 percent')
    .replace(/[\p{Extended_Pictographic}‍️⃣]/gu, '')
    .replace(/[+|_*#<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220);
}

// Sıra çok uzarsa (hediye yağmuru) yenileri atlanır: yayın saniyelerce geriden konuşmasın.
let sirada = 0;
const EN_COK = 3;
export function soyle(metin, zorla = false) {
  if (!konusVar()) return false;
  const m = temizle(metin); if (!m) return false;
  if (sirada >= EN_COK && !zorla) return false;
  const u = new SpeechSynthesisUtterance(m), v = sesSec();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = DIL === 'tr' ? 'tr-TR' : 'en-US';
  u.rate = konusAyar.hiz; u.volume = Math.max(0, Math.min(1, ui.ses.efekt ?? 1));
  sirada++; u.onend = u.onerror = () => { sirada = Math.max(0, sirada - 1); };
  speechSynthesis.speak(u);
  return true;
}
export function sustur() { if (konusVar()) speechSynthesis.cancel(); sirada = 0; }

// Sıradan olaylar okunmaz (2026-12-18, sahibinin isteği): yardımcının gelişi, görevini bitirip gidişi, şezlong sırası.
// Seyircinin yaptıkları (hediye, takip, paylaşım, bela, kurtarış) ve kalplerin etkisi okunur.
const SUSKUN = new Set(['ttYardimci', 'ttGorevBitti', 'ttSezBitti', 'ttSezSira', 'ttPaylasimBos']);
const ADSIZ = new Set(['ttRekor']); // ilk değeri seyirci adı olmayan mesajlar

// ---------- okunacak ad ----------
// Uzun ya da çok parçalı adlar kısaltılır: "Abdülaziz Ali" → "Abdül", "hard 012" → "hard", "SuperGamer_34" → "Super".
// Küfürlü adlar hiç okunmaz, yerine "Biri" denir.
const AD_UZUN = 8, AD_KISA = 5;
const sade = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, (c) => 'cgiosuai'['çğıöşüâî'.indexOf(c)]);
const KUFUR_TAM = ['aq', 'amk', 'mk', 'mq', 'amq', 'aw', 'oc', 'sg', 'sik', 'pic', 'got', 'fck', 'sex', 'amc', 'anan']; // parça tam buysa
const KUFUR_ICINDE = ['amina', 'aminak', 'amcik', 'amkc', 'siktir', 'sikerim', 'sikis', 'sikim', 'yarak', 'yarrak', 'orospu', 'orspu', 'pezevenk', 'kahpe', 'gavat', 'ibne', 'gotver', 'ananis', 'ananiz', 'fuck', 'bitch', 'shit', 'pussy', 'dick', 'porn', 'seks']; // adın içinde geçerse
export function kufurlu(ad) {
  const parcalar = sade(ad).split(/[^a-z]+/).filter(Boolean).map((w) => w.replace(/(.)\1+/g, '$1')); // "amkkk" → "amk"
  const bitisik = parcalar.join('');
  return parcalar.some((w) => KUFUR_TAM.includes(w)) || KUFUR_ICINDE.some((k) => bitisik.includes(k));
}
export function okunurAd(ad) {
  const biri = DIL === 'tr' ? 'Biri' : 'Someone';
  if (kufurlu(ad)) return biri;
  const parca = String(ad || '').replace(/([a-zçğıöşü])([A-ZÇĞİÖŞÜ])/g, '$1 $2') // "SuperGamer" → "Super Gamer"
    .split(/[^\p{L}]+/u).find((w) => w.length >= 2);
  if (!parca) return biri;
  return parca.length > AD_UZUN ? parca.slice(0, AD_KISA) : parca;
}

// Yayın kipindeyken seyirci mesajları (tt ile başlayan kodlar) kendiliğinden okunur. say() yalnız oda sahibinde çalışır.
sayDinle.push((msg) => {
  if (!konusAyar.acik || !T.tt || !T.tt.on || !msg.startsWith('tt')) return;
  const [kod, ad, ...geri] = msg.split('|');
  if (SUSKUN.has(kod)) return;
  soyle(mesaj(ad === undefined || ADSIZ.has(kod) ? msg : [kod, okunurAd(ad), ...geri].join('|')));
});
if (konusVar()) speechSynthesis.getVoices(); // Chrome sesleri geç yükler: ilk çağrı listeyi doldurmaya başlar
