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

// Yayın kipindeyken seyirci mesajları (tt ile başlayan kodlar) kendiliğinden okunur. say() yalnız oda sahibinde çalışır.
sayDinle.push((msg) => {
  if (!konusAyar.acik || !T.tt || !T.tt.on || !msg.startsWith('tt')) return;
  soyle(mesaj(msg));
});
if (konusVar()) speechSynthesis.getVoices(); // Chrome sesleri geç yükler: ilk çağrı listeyi doldurmaya başlar
