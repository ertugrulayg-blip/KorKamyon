// Oyun benzetimi: yalnız oda sahibinde çalışır. Kamyon, oyuncular, tanker, polis, yük, yangın, haydut.
import { TRAMP, SAL, SEZ, BOY, zeminY, DIREKSIYON, DIR_EGIM, DIR_R, CEP, cepGen, DOK, tesisYakin, kesit, karK, koyK, sagBanket, solBanket, ARKA, DAG, DKAYA, DTAS, HARITA, KENAR, NORMAL, egim, haritaSec, yH, ASAMA, BOX, BUMP, BUMP_V, DONGU, HZ, INLET, LEN, OBS, PER, SONSUZ, PK, PK2, POLZ, RAIN, SEAT, SEAT_T, TK, WHEEL, box, clamp, cx, rnd } from './world.js';

export let cpc = 1, cps = 0, tX = 0, tZ = 0; // cpc/cps: kabin açısının cos/sin'i
export const toCab = (x, z) => { tX = x * cpc - (z - HZ) * cps; tZ = HZ + x * cps + (z - HZ) * cpc; }, fromCab = (x, z) => { tX = x * cpc + (z - HZ) * cps; tZ = HZ - x * cps + (z - HZ) * cpc; };

// ---------- oyun durumu (yalnız oda sahibinde) ----------
export const players = new Map();
export const T = { engel: [], durT: 0, durBek: 0, tok: 100, erzak: { muz: 4, portakal: 3, et: 2 }, izg: [], tesisKasa: 0, X: 0, Z: 0, th: 0, v: 0, steer: 0, fuel: 100, flat: [0, 0, 0, 0], rep: [0, 0, 0, 0], pax: 0, paz: 0, state: 'lobby', t: 0, nextFlat: 30, lv: 1, hedef: 100, ol: {}, egitim: -1, egT: 0, yildiz: 0, dmg: [0, 0, 0, 0], hitCd: 0, phi: 0, oilCd: 0, autoT: 0, heat: 0, stall: false, rain: 0, wipeT: 0, nFire: 60, nBot: 50, ej: [0, 0, 0], ejT: [0, 0, 0], msg: '', msgT: 0, why: '', gas: 0, br: 0, sig: 0 };
export const TKS = { st: 0, x: 3.3, z: -50, valve: 0, vp: 0, t: 0 };
export const NZ = { p: [0, -5, 0], holder: null, hand: 0, dock: false };
export const AIR = [0, 1.8, ARKA + 0.45], AH = { p: AIR.slice(), holder: null, hand: 0 }; // basınç hortumu: kasanın arkasındaki kompresörden alınır, patlak lastiğe yaklaştırılır
export const BARR = 9.5, BLIM = BARR - 2.05; // bariyerin yol eksenine uzaklığı; kamyon merkezi eksenden en çok BLIM kadar açılabilir
export const DRL = [-0.95, 1.8, ARKA + 0.45], DH = { p: DRL.slice(), holder: null, hand: 0 }; // tamir matkabı: kompresörün yanındaki sarı kutudan kabloyla çekilir, hasarlı yere tutulur
export const SPOT = [[1.48, 1.6, -1.2, 'sol ön yan'], [-1.48, 1.6, -1.2, 'sağ ön yan'], [1.48, 1.6, -2.8, 'sol arka yan'], [-1.48, 1.6, -2.8, 'sağ arka yan']]; // hasar alan yerler
export const PC = { st: 0, x: 0, z: -45, hp: 100, t: 0, ram: 5, slip: 0, used: [] }; // polis: 0 yok, 1 yaklaşıyor, 2 kovalıyor, 3 saf dışı
export const POMPA_SAP = 0.22; // pompa gövdesinin üstünden sapa
export const KOL = [-1.22, 1.3, 2.7], KOL_BOY = 0.95, KOL_T = 0.9, POMPA = [-0.4, 1.86, 2.42]; // yolcunun yağ kolu (taban, boy, çekme süresi) ve soğutma pompası (yolcunun önünde, yerden çıkan ayağın üstünde)
export const kolAci = () => Math.sin(Math.min(1, (T.kolT || 0) / KOL_T) * Math.PI) * 0.95; // kolun geriye yatma açısı
export const TAHTA = [-1.08, 1.3, -4.6]; // tahta yığını (sağ kenar boyunca): kırık kenara çakılacak tahtalar buradan alınır
export const OIL = []; // yola dökülen yağlar (dünya koordinatı); yağ yalnız yolcunun koluyla, kamyonun arkasından dökülür
// ---------- erzak ----------
// Ekip acıkır (T.tok: ortak tokluk). Kasanın arkasındaki erzak deposundan meyve yenir, et barbeküde kızartılır.
// Tesiste kamyon durunca satıcı arabası yanaşır: üstündeki tezgâhtan kasa alınıp depoya taşınır.
export const DEPO = [0.95, 1.8, ARKA + 0.45], BARBEKU = [1.05, 1.8, ARKA + 2.0], TEZGAH = [-3.6, 1.8, -3.2];
export const YIYECEK = { muz: 10, portakal: 15, et: 45 }, DUR_SURE = 20; // tokluk katkısı; kamyon durunca tanınan süre (sn)
const erzakVar = () => T.erzak.muz + T.erzak.portakal + T.erzak.et;
export const CR = [[0.6, -1.0], [-0.6, -1.0], [0.6, -3.0], [-0.6, -3.0]].map(([x, z]) => ({ x, z, x0: x, z0: z, vx: 0, vz: 0, lost: false, b: box(-0.3, 0.3, 1.3, 1.9, -0.3, 0.3, 'crate', 0xb07a3a) })); // yük sandıkları: sert sürüşte kayar, korkuluğu aşarsa düşer
export const EXT = [-1.2, 1.75, 0.55], EX = { p: EXT.slice(), holder: null, hand: 0 }; // yangın söndürücü (kasanın sağ ön köşesi)
export const FIRE = { on: false, x: 0, z: 0, hp: 0, t: 0 }, FSPOT = [[0.5, -2.0], [-0.5, -0.3], [0, -4.0], [-0.6, -3.3], [0.4, -5.6]];
export const RAD = [0, 1.9, 2.95]; // radyatör kapağı: kabinde, koltukların arasında
export let BOT = null; // haydut
// Toplam gidilen yol (sonsuz yolda her döngü 2000 m ekler) ve 0..1 ilerleme. Sonsuz yolda 5 km'de en zor hale gelir.
export const toplam = () => T.Z + (T.tur || 0) * PER;
const ilerleme = () => clamp(toplam() / (T.sonsuz ? 5000 : T.hedef || LEN), 0, 1);
export const diff = () => 1.25 - (T.sonsuz ? 0.8 : 0.6) * ilerleme(); // yol ilerledikçe olaylar sıklaşır
export const tutan = (c) => { for (const p of players.values()) if (p.tasi === c || (p.pin[0] && p.pin[0].b === c.b) || (p.pin[1] && p.pin[1].b === c.b)) return p; return null; };
export const held = (c) => !!tutan(c);
export const jolt = (vx, vz) => { for (const c of CR) if (!c.lost && !held(c)) { const k = 0.4 + Math.random() * 0.35; c.vx += vx * k; c.vz += vz * k; } if (Math.abs(vx) + Math.abs(vz) > 1.4) for (const p of players.values()) if (p.sez) sezFirla(p, vx, vz); }; // her sandık biraz farklı savrulur
export const loseCrate = (c, m) => { c.lost = true; c.b.on = false; say(m); };
// Kasa kenarı kırılır (sd: 1 sol, -1 sağ, 0 fark etmez; z: darbenin yeri). Aynı anda en çok 3 kırık; kırık yerden düşülür.
export function kenarKir(sd, z) {
  if (T.state !== 'run' || !(T.ol.kenar || (T.sonsuz && toplam() > 1500)) || KENAR.filter((k) => k.kirik).length >= 3) return; // kenar kırılması sonraki aşamalarda (yeni başlayanlar her şeyle bir anda uğraşmasın)
  const aday = KENAR.filter((k) => !k.kirik && (!sd || k.s === sd)).sort((a, b) => Math.abs(a.z - z) - Math.abs(b.z - z))[0];
  if (!aday) return; aday.kirik = true; aday.b.on = false; say('kenarKirik', aday.s > 0 ? 1 : 2);
}
const kirikMi = (s, z) => KENAR.some((k) => k.kirik && k.s === s && z > k.z0 - 0.2 && z < k.z1 + 0.2);
// Kamyon hasarı: her darbe HASAR_CARPAN ile küçülür; yayın uzun sürsün diye kamyon eskisinden ~3 kat dayanıklı (2026-12-16).
// Yayında seyirci çoğaldıkça hasar ve yakıt harcaması artar (T.zor, 1–2; seyirci.js izleyici() ayarlar).
const HASAR_CARPAN = 0.525; // 2026-12-18: 0,35'ten 1,5 katı (heyecan)
export const zor = () => T.zor || 1;
export const hasar = (w, n) => { T.dmg[w] += n * HASAR_CARPAN * zor(); };
// ---------- tahta çakma ----------
// Kırık kenarın yanında F basılı: CAK_SURE sn'de çakılır. Bu sürede levye CAK_VURUS kez iner (hud.js sesi de buna göre çalar).
export const CAK_SURE = 2.2, CAK_VURUS = 6, KENAR_Y = 1.55;
// Çakan oyuncunun el hedefi (kamyon çerçevesinde). h 0: sol el tahtayı kenara bastırır; h 1: sağ el levyeyle kalkar, hızla iner.
function cakEl(pl, h) {
  const k = pl.cakK, z = clamp(pl.P[5], k.z0 + 0.25, k.z1 - 0.25), ic = k.s * 1.32; // kenarın iç yüzü
  if (!h) return [ic, KENAR_Y - 0.05, z + 0.28];
  const u = ((pl.cakT || 0) * CAK_VURUS / CAK_SURE) % 1, kalk = u < 0.65 ? u / 0.65 : 1 - (u - 0.65) / 0.35; // yavaş kalkar, hızlı iner
  return [ic - k.s * (0.06 + 0.22 * kalk), KENAR_Y + 0.02 + 0.42 * kalk * BOY / 0.7, z - 0.12];
}
export const chase = () => PC.st === 1 || PC.st === 2;
export const run0 = () => T.state === 'run';
// Oyun mesajı: kod (ve isteğe bağlı parametre) olarak gönderilir; her oyuncu kendi dilinde görür (dil.js).
// ---------- aşama ve puan ----------
// oyun: oda sahibinin seçtiği aşama ve açılmış en yüksek aşama (tarayıcıda saklanır)
const LASTIK_MIN = 35, LASTIK_MAX = 70, LASTIK_UST = 2; // kendi giden kamyonda patlak aralığı (sn) ve aynı anda en çok patlak
export const REKOR_BASLANGIC = 2000; // ilk rekor (m): geçilene dek ekranda bu yazar (2026-12-16)
export const oyun = { lv: 1, acik: (() => { try { return Math.max(1, Math.min(NORMAL - 1, +localStorage.getItem('kk-acik') || 1)); } catch (e) { return 1; } })(),
  rekor: (() => { try { return Math.max(REKOR_BASLANGIC, +localStorage.getItem('kk-rekor') || 0); } catch (e) { return REKOR_BASLANGIC; } })(), // sonsuz yolda en uzun mesafe (m); en az REKOR_BASLANGIC
  oto: (() => { try { return localStorage.getItem('kk-oto') === '1'; } catch (e) { return false; } })() }; // şoför koltuğu boşken kamyon kendi gitsin (TikTok yayınında hep açık)
oyun.lv = SONSUZ; // aşama yok: oyun hep sonsuz yolda başlar (aşamalar yalnız deneme/test için asamaSec ile seçilir)
export function asamaSec(lv) { if (T.state === 'lobby' && lv >= 0 && (lv <= oyun.acik || ASAMA[lv].sonsuz || ASAMA[lv].dag) && lv < ASAMA.length) oyun.lv = lv; } // sonsuz ve dağ yolu hep açık // sonsuz yol hep açık
// Puan: her oyuncuya ayrı. k verilirse final tablosundaki sayaç da artar.
export function puan(pl, n, k) { if (!pl || pl.bot || pl.yd || T.state !== 'run') return; /* haydut ve seyirci yardımcıları puan almaz */ pl.puan = (pl.puan || 0) + n; if (k) pl.ist[k] = (pl.ist[k] || 0) + 1; }
const surucu = () => [...players.values()].find((p) => p.seat === 1);
function carpti(ceza = 30) { const d = surucu(); if (d) { puan(d, -ceza, 'carpma'); d.sure.temiz = 0; } }
export const sayDinle = []; // ekran mesajlarını dinleyenler (ör. seslendirme, konus.js)
export const say = (kod, a) => { T.msg = a === undefined ? kod : kod + '|' + a; T.msgT = 3.5; for (const f of sayDinle) f(T.msg); };

export const R = [0.25, 0.3, 0.25, 0.13, 0.13, 0.15, 0.15].map((r) => r * BOY); // kalça, göğüs, kafa, sol el, sağ el, sol ayak, sağ ayak
export const OFF = [[0, 0, 0], [0, 0.4, 0], [0, 0.76, 0], [0.35, 0.2, 0], [-0.35, 0.2, 0], [0.15, -0.5, 0], [-0.15, -0.5, 0]].map((o) => o.map((v) => v * BOY));
export function place(pl, x, y, z) { for (let k = 0; k < 7; k++) { pl.P[k * 3] = x + OFF[k][0]; pl.P[k * 3 + 1] = y + OFF[k][1]; pl.P[k * 3 + 2] = z + OFF[k][2]; } pl.Q.set(pl.P); pl.pin = [null, null]; pl.offT = 0; }
export function mkPlayer(id, name) {
  const used = [...players.values()].map((p) => p.ci);
  const pl = { puan: 0, ist: {}, sure: { surus: 0, yolcu: 0, temiz: 0, enTemiz: 0 }, id, name, ci: [0, 1, 2, 3].find((i) => !used.includes(i)) ?? 0, P: new Float32Array(21), Q: new Float32Array(21), seat: 0, yaw: 0, can: 100, inp: {}, pin: [null, null], arm: 0.7 * BOY, gndT: 0, jumpT: 0, stun: 0, punchT: 0, punchCd: 0, punchH: 0, hitDone: true, phase: 0, dead: 0, offT: 0, seatT: 0, seatCd: 0, oilT: 0, onPol: false, lw: 0, lp: 0, ls: 0, lc: 0, lj: false };
  place(pl, rnd(-0.8, 0.8), 1.95, rnd(-5.5, -1.5)); players.set(id, pl); return pl;
}
let OTUR_Y = 0.08, OTUR_Z = 0.25, EGIL = 0.02; export const oturAyar = (y, z, e) => { OTUR_Y = y; OTUR_Z = z; EGIL = e; }; // ayarlayıcı: denemeler için // kalça minderden yüksekliği, şoförün öne oturuşu, öne eğilme (eller direksiyonun iki yanına yetişsin)
export function poseSeat(pl) {
  const s = SEAT[pl.seat], P = pl.P, d = pl.seat === 1, set = (k, x, y, z) => { P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; };
  const b = BOY, y0 = s[1] + OTUR_Y, z0 = s[2] + OTUR_Z; // kalça minderin üstünde; şoför koltuğun önüne oturur
  set(0, s[0], y0, z0); set(1, s[0], y0 + 0.4 * b, z0 + EGIL * b); set(2, s[0], y0 + 0.76 * b, z0 + EGIL * 2 * b); /* ikisi de öne oturur: şoför direksiyona, yolcu pompaya yetişir */ /* şoför direksiyona doğru hafif öne eğik */
  set(3, s[0] + 0.22 * b, y0 + 0.25 * b, z0 + 0.45 * b); set(4, s[0] - 0.22 * b, y0 + 0.25 * b, z0 + 0.45 * b);
  set(5, s[0] + 0.15 * b, 1.45, z0 + 0.6 * b); set(6, s[0] - 0.15 * b, 1.45, z0 + 0.6 * b);
  if (d) for (const k of [3, 4]) { // şoför: eller jantta (saat 10 ve 2), direksiyonla birlikte döner
    const a = (k === 3 ? 0 : Math.PI) - T.steer * 2.2, x = Math.cos(a) * DIR_R, y = Math.sin(a) * DIR_R;
    set(k, DIREKSIYON[0] + x, DIREKSIYON[1] + y * Math.cos(DIR_EGIM), DIREKSIYON[2] + y * Math.sin(DIR_EGIM) - 0.04); }
  if (!d) { // yolcu: sağ eli yağ kolunu tutup çeker, sol eli soğutma pompasını çalıştırır
    if (T.kolT > 0) { const a = kolAci(); set(4, KOL[0], KOL[1] + Math.cos(a) * KOL_BOY, KOL[2] - Math.sin(a) * KOL_BOY); }
    if (T.pompaT > 0) set(3, POMPA[0], POMPA[1] + POMPA_SAP + Math.sin(T.t * 14) * 0.08, POMPA[2]); } // el sapı tutar, kol elle birlikte iner kalkar
  for (let i = 0; i < 21; i += 3) { fromCab(P[i], P[i + 2]); P[i] = tX; P[i + 2] = tZ; } pl.Q.set(P); pl.yaw = T.phi;
}
export const d3 = (A, i, B, j) => Math.hypot(A[i] - B[j], A[i + 1] - B[j + 1], A[i + 2] - B[j + 2]);
export function stick(P, a, b, L, wa, rope) {
  const i = a * 3, j = b * 3, dx = P[j] - P[i], dy = P[j + 1] - P[i + 1], dz = P[j + 2] - P[i + 2], d = Math.hypot(dx, dy, dz) || 1e-6;
  if (rope && d <= L) return; const k = (d - L) / d, wb = 1 - wa;
  P[i] += dx * k * wa; P[i + 1] += dy * k * wa; P[i + 2] += dz * k * wa; P[j] -= dx * k * wb; P[j + 1] -= dy * k * wb; P[j + 2] -= dz * k * wb;
}
export const N = [0, 0, 0];
export function collide(P, i, r) {
  let hit = null;
  for (const b of BOX) {
    if (!b.on) continue;
    const ax = b.a[0] + b.o[0], bx = b.b[0] + b.o[0], ay = b.a[1] + b.o[1], by = b.b[1] + b.o[1], az = b.a[2] + b.o[2], bz = b.b[2] + b.o[2];
    let x = P[i], y = P[i + 1], z = P[i + 2]; if (b.cab) { toCab(x, z); x = tX; z = tZ; }
    const qx = clamp(x, ax, bx), qy = clamp(y, ay, by), qz = clamp(z, az, bz), dx = x - qx, dy = y - qy, dz = z - qz, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; x += dx * k; y += dy * k; z += dz * k; N[0] = dx / d; N[1] = dy / d; N[2] = dz / d; }
    else {
      const pen = [x - ax, bx - x, y - ay, by - y, z - az, bz - z]; let m = 0; for (let k = 1; k < 6; k++) if (pen[k] < pen[m]) m = k;
      N[0] = N[1] = N[2] = 0;
      if (m === 0) { x = ax - r; N[0] = -1; } else if (m === 1) { x = bx + r; N[0] = 1; } else if (m === 2) { y = ay - r; N[1] = -1; } else if (m === 3) { y = by + r; N[1] = 1; } else if (m === 4) { z = az - r; N[2] = -1; } else { z = bz + r; N[2] = 1; }
    }
    if (b.cab) { fromCab(x, z); x = tX; z = tZ; const n0 = N[0] * cpc + N[2] * cps; N[2] = -N[0] * cps + N[2] * cpc; N[0] = n0; }
    P[i] = x; P[i + 1] = y; P[i + 2] = z;
    hit = b;
  }
  return hit;
}
export function dropNozzle() {
  const h = players.get(NZ.holder); NZ.holder = null;
  if (TKS.st === 2 && Math.hypot(NZ.p[0] - INLET[0], NZ.p[1] - INLET[1], NZ.p[2] - INLET[2]) < 0.9) { NZ.dock = true; say('hortumTak'); puan(h, 30, 'yakit'); }
}
// ---------- şezlong ----------
// Uzanan oyuncunun elleri yanlarda durur, canı hızlı dolar. Sert sarsıntıda ya da darbede şezlongdan fırlar.
const SEZ_Y = 1.58; // minderin üstü
export const sezYakin = (pl) => SEZ.findIndex((z, i) => Math.hypot(pl.P[3] - z.x, pl.P[5] - z.z) < 0.85 && pl.P[1] > 1.2 && ![...players.values()].some((q) => q.sez === i + 1));
export function sezUzan(pl, i) { pl.sez = i + 1; pl.tahta = 0; pl.kasa = 0; eldenBirak(pl); pl.pin = [null, null]; if (NZ.holder === pl.id) dropNozzle(); say('sezlong', pl.name); }
// ---------- salıncak ----------
// Açı T.salA[i] (rad, + = oturak geriye); binen varsa geniş, boşsa rüzgârda hafif sallanır. Binen oturur, ipleri tutar, ayak sallar.
const SAL_GENLIK = 0.62, SAL_BOS = 0.07; // binen varken ve boşken salınım genliği (rad)
T.salA = SAL.map(() => 0); const salFaz = SAL.map((s, i) => i * 1.7), salGen = SAL.map(() => SAL_BOS);
function salAdim(dt) {
  SAL.forEach((s, i) => {
    const dolu = [...players.values()].some((p) => p.sal === i + 1);
    salGen[i] += ((dolu ? SAL_GENLIK : SAL_BOS) - salGen[i]) * Math.min(1, dt * 0.6); // yavaş yavaş açılır, yavaş yavaş durur
    salFaz[i] += dt * Math.sqrt(9.8 / s.ip); T.salA[i] = salGen[i] * Math.sin(salFaz[i]);
  });
}
export const salBos = (i) => ![...players.values()].some((p) => p.sal === i + 1);
export function salBin(pl, i) { pl.sal = i + 1; pl.sez = 0; pl.tahta = 0; pl.kasa = 0; eldenBirak(pl); pl.pin = [null, null]; if (NZ.holder === pl.id) dropNozzle(); }
export function salIn(pl) { const s = SAL[pl.sal - 1]; pl.sal = 0; if (s) place(pl, s.s * 0.95, 2.0, s.z); } // kasaya geri atlar
function poseSal(pl) {
  const i = pl.sal - 1, s = SAL[i], P = pl.P, b = BOY, a = T.salA[i], c = Math.cos(a), si = Math.sin(a);
  // yerel: x yana, y oturağın üstünden yukarı, z arkaya (karakter -z'ye, kameraya bakar; solu -x). İp bağlantısı etrafında a kadar döner.
  const set = (k, x, y, z) => { const yy = y - s.ip; P[k * 3] = s.x + x; P[k * 3 + 1] = s.ust + yy * c - z * si; P[k * 3 + 2] = s.z + yy * si + z * c; };
  const tekme = Math.sin(salFaz[i]) * 0.07; // öne sallanırken bacaklar uzanır
  set(0, 0, 0.12 * b, 0.04); set(1, 0, 0.52 * b, 0.06); set(2, 0, 0.88 * b, 0.07);
  set(3, -0.24, 0.5 * b, 0.02); set(4, 0.24, 0.5 * b, 0.02); // eller iplerde
  set(5, -0.1, -0.06 + tekme, -0.3 - tekme); set(6, 0.1, -0.06 + tekme, -0.3 - tekme);
  pl.Q.set(P); pl.yaw = Math.PI;
}
// ---------- tramplen ----------
// Binen sürekli zıplar: her zıplayış TR_PERIYOT sn (minderde TR_TEMAS kadarı), her TR_TAKLA'ncı zıplayışta ters takla atar.
// T.tramp: tramplen görünür mü (seyirci.js ayarlar); T.trCok: minderin çökmesi (çizim).
const TR_PERIYOT = 1.2, TR_TEMAS = 0.2, TR_YUKSEK = 1.6, TR_TAKLA = 3;
T.tramp = 0; T.trCok = 0;
export function trBin(pl) { pl.tr = 1; pl.trF = 0; pl.sez = 0; pl.sal = 0; pl.tahta = 0; pl.kasa = 0; eldenBirak(pl); pl.pin = [null, null]; if (NZ.holder === pl.id) dropNozzle(); }
export function trIn(pl) { pl.tr = 0; place(pl, TRAMP.x + TRAMP.r + 0.35, 2.0, TRAMP.z); } // tramplenin yanına atlar
function poseTr(pl, dt) {
  pl.trF = (pl.trF || 0) + dt / TR_PERIYOT;
  const P = pl.P, b = BOY, n = Math.floor(pl.trF), u = pl.trF - n;
  const temas = u < TR_TEMAS, v = temas ? 0 : (u - TR_TEMAS) / (1 - TR_TEMAS);
  const cok = temas ? Math.sin((Math.PI * u) / TR_TEMAS) : 0; // minder ve dizler çöker
  const takla = !temas && n % TR_TAKLA === TR_TAKLA - 1, a = takla ? v * Math.PI * 2 : 0, top = takla ? Math.sin(v * Math.PI) : 0; // top: takla sırasında toplanır
  const kol = temas ? 0.15 : Math.min(1, v * 3) * (1 - top); // havada kollar yukarı
  const hipY = TRAMP.y - cok * 0.14 + 0.5 * b * (1 - 0.35 * cok) + TR_YUKSEK * 4 * v * (1 - v);
  // yerel: x yana, y yukarı, z arkaya (karakter -z'ye, kameraya bakar). Takla göğüs hizası etrafında geriye döner.
  const m = 0.15 * b, c = Math.cos(a), si = Math.sin(a);
  const set = (k, x, y, z) => { const yy = y - m; P[k * 3] = TRAMP.x + x; P[k * 3 + 1] = hipY + m + yy * c - z * si; P[k * 3 + 2] = TRAMP.z + yy * si + z * c; };
  set(0, 0, 0, 0); set(1, 0, 0.4 * b, 0.02 * top); set(2, 0, 0.76 * b, 0.05 * top);
  for (const [k, sd] of [[3, -1], [4, 1]]) set(k, sd * (0.3 - 0.1 * kol - 0.12 * top), (0.05 + 0.7 * kol) * b - 0.15 * b * top, -0.25 * top);
  for (const [k, sd] of [[5, -1], [6, 1]]) set(k, sd * 0.1, -0.5 * b * (1 - 0.35 * cok) + 0.28 * b * top, -0.28 * top);
  pl.Q.set(P); pl.yaw = Math.PI;
  if (temas) T.trCok = Math.max(T.trCok, cok);
}
// Seyirci yardımcısı hediyeyle şoför koltuğuna geçer: kamyon kendi gitmeyi sürdürür ama TURBO_HIZ'la (seyirci.js BINEK).
export const TURBO_HIZ = 14;
export function soforBin(pl) { pl.seat = 1; pl.seatT = 0; pl.sez = 0; pl.sal = 0; pl.tr = 0; pl.tahta = 0; pl.kasa = 0; eldenBirak(pl); pl.pin = [null, null]; if (NZ.holder === pl.id) dropNozzle(); }
export function sezKalk(pl) { const z = SEZ[pl.sez - 1]; pl.sez = 0; if (z) place(pl, z.x + (z.x > 0 ? -0.6 : 0.6), 1.95, z.z); } // kasanın ortasına doğru kalkar
function sezFirla(pl, vx, vz) { const z = SEZ[pl.sez - 1]; pl.sez = 0; if (!z) return; place(pl, z.x, 2.0, z.z); for (let i = 0; i < 21; i += 3) { pl.Q[i] -= (vx || (Math.random() - 0.5) * 2) * 0.05; pl.Q[i + 1] -= 0.12; pl.Q[i + 2] -= vz * 0.05; } pl.stun = 0.8; say('sezlongUcti', pl.name); }
function poseSez(pl) {
  const z = SEZ[pl.sez - 1], P = pl.P, b = BOY, set = (k, x, y, zz) => { P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = zz; };
  const f = z.yon, hz = z.z - 0.05 * f, hy = SEZ_Y + 0.12 * b, yat = 0.65; // f: ayakların yönü; kalça; gövde arkalığa ~37° yaslı
  const cy = Math.sin(yat), cz = -Math.cos(yat) * f, nefes = Math.sin(T.t * 1.6) * 0.01, sol = f * b; // sol: karakterin solu (+x ileriye bakınca)
  set(0, z.x, hy, hz); set(1, z.x, hy + 0.4 * b * cy + nefes, hz + 0.4 * b * cz); set(2, z.x, hy + 0.76 * b * cy, hz + 0.76 * b * cz);
  set(3, z.x + 0.34 * sol, SEZ_Y + 0.1, hz + 0.08 * f); set(4, z.x - 0.34 * sol, SEZ_Y + 0.1, hz + 0.08 * f); // eller kalçanın yanında, şezlongun kenarında
  set(5, z.x + 0.12 * sol, SEZ_Y + 0.05, hz + 0.55 * b * f); set(6, z.x - 0.1 * sol, SEZ_Y + 0.08, hz + (0.5 * b + Math.sin(T.t * 2.2) * 0.03) * f); // bacaklar uzanık, biri keyifle sallanır
  pl.Q.set(P); pl.yaw = f > 0 ? 0 : Math.PI;
}
export function unseat(q) { const s = SEAT[q.seat]; q.kalkS = q.seat; q.seat = 0; place(q, s[0], 2.1, 0.5); q.seatCd = Math.max(q.seatCd, KOLTUK_BEKLE); } // kalktığı koltuğa 5 sn oturamaz (öbür koltuğa oturabilir)
const KOLTUK_BEKLE = 5;
export function eject(q) { const s = q.seat; T.ej[s]++; T.ejT[s] = 3.9; unseat(q); for (let i = 0; i < 21; i += 3) { q.P[i + 1] += 0.5; q.Q[i] = q.P[i]; q.Q[i + 1] = q.P[i + 1] - 0.13; q.Q[i + 2] = q.P[i + 2] + 0.045; } q.stun = 1.2; puan(q, -10, 'firlama'); /* koltuk yerine düşünce (3,9 sn) herkes oturabilir */ say('firladi', q.name); }
export function pourOil(pl) { T.oilCd = 6; const z = ARKA - 2.5; OIL.push([r2(T.X + z * Math.sin(T.th)), r2(T.Z + z * Math.cos(T.th))]); if (OIL.length > 5) OIL.shift();
  if (PC.st === 2 && PC.slip <= 0) { PC.slip = 3; PC.hp -= 35; PC.ram = 4.5; PC.son = pl; puan(pl, 40, 'polis'); say('yagKaydi', pl.name); } else say('yag', pl.name); }
// Erzak elde: kutudan alınan ürün oyuncunun elinde durur (pl.elde). F: meyveyi ye, çiğ eti ızgaraya koy, pişmiş eti ye, yanığı at.
// Izgara (T.izg): en çok 2 et; 60 sn'de pişer, 180 sn'de yanar.
export const PISME = 60, YANMA = 180, IZG_YER = 2;
function erzakAl(pl, k) {
  if (!T.ol.erzak || T.state !== 'run' || pl.seat || pl.elde || pl.kasa || !(T.erzak[k] > 0)) return;
  if (Math.hypot(pl.P[3] - DEPO[0], pl.P[5] - DEPO[2]) > 1.8) return;
  T.erzak[k]--; pl.elde = k; say('eldeAldi', pl.name + '|' + k);
}
export function eldenBirak(pl) { if (pl.elde === 'muz' || pl.elde === 'portakal' || pl.elde === 'et') T.erzak[pl.elde]++; pl.elde = ''; } // düşen/oturan oyuncunun çiğ ürünü kutuya döner
function elIs(pl, yak) {
  if (pl.kasa && yak(DEPO, 1.3)) { pl.kasa = 0; T.erzak.muz += 2; T.erzak.portakal += 1; T.erzak.et += 1; puan(pl, 25, 'erzak'); say('erzakGeldi', pl.name); return; }
  const e = pl.elde, izgarada = yak(BARBEKU, 1.4), izgaraDahaYakin = izgarada && Math.hypot(pl.P[3] - BARBEKU[0], pl.P[5] - BARBEKU[2]) < Math.hypot(pl.P[3] - DEPO[0], pl.P[5] - DEPO[2]);
  if (e === 'muz' || e === 'portakal') {
    if (T.tok >= 97) { say('tokuz'); return; }
    T.tok = Math.min(100, T.tok + YIYECEK[e]); pl.can = Math.min(100, pl.can + (e === 'muz' ? 15 : 20)); pl.elde = ''; puan(pl, 5); say(e === 'muz' ? 'yediMuz' : 'yediPortakal', pl.name); return;
  }
  if (e === 'et') {
    if (!izgarada) { say('etCig'); return; }
    if (T.izg.length >= IZG_YER) { say('izgaraDolu'); return; }
    T.izg.push({ t: 0, yandi: false }); pl.elde = ''; say('etIzgarada', pl.name); return;
  }
  if (e === 'pismis') { T.tok = Math.min(100, T.tok + YIYECEK.et); for (const q of players.values()) if (!q.bot) q.can = Math.min(100, q.can + 30); pl.elde = ''; puan(pl, 20, 'izgara'); say('etPisti', pl.name); return; } // pişmiş et herkesin canını doldurur
  if (e === 'yanik') { pl.elde = ''; say('yanikAtti', pl.name); return; }
  if (!e && izgaraDahaYakin && T.izg.length) { // ızgaradan en çok pişmiş eti al
    let en = 0; T.izg.forEach((s, i) => { if (s.t > T.izg[en].t) en = i; });
    const s = T.izg[en];
    if (s.t < PISME) { say('pismedi', Math.ceil(PISME - s.t)); return; }
    T.izg.splice(en, 1); pl.elde = s.t >= YANMA ? 'yanik' : 'pismis';
  }
}
function izgaraAdim(dt) {
  for (const s of T.izg) { s.t += dt; if (s.t >= YANMA && !s.yandi) { s.yandi = true; say('etYandi'); } }
  T.izgara = T.izg.length ? 0.3 : 0;
}
// Oyuncuların canı yok (sahibinin isteği, 2026-12-16): darbeler savurur, sersemletir ama kimse bayılmaz.
export const yarala = () => {};
export function hitPlayer(a, q, fx, fz) {
  if (q.sez) sezFirla(q, fx * 2, fz * 2); // şezlongdakine vurulursa fırlar
  if (q.sal) salIn(q); if (q.tr) trIn(q); // salıncaktakine vurulursa kasaya düşer
  if (a.bot && q.seat) return;
  if (!q.bot) yarala(q, a.bot ? 6 : 10); // levye darbesi: oyuncular haydut'tan güçlü (haydut 6, oyuncu 10)
  if (q.bot) { if (q.tasi) { q.tasi = null; say('haydutBirakti', a.name); } /* vurulunca sandığı bırakır */ q.hits++; puan(a, 5); if (q.hits === HAYDUT_VURUS) puan(a, 50, 'haydut'); for (let i = 0; i < 21; i += 3) { q.Q[i] -= fx * 0.05; q.Q[i + 1] -= 0.03; q.Q[i + 2] -= fz * 0.05; } /* her şaplakta biraz savrulur (kasadan uçmasın) */ q.stun = HAYDUT_SERSEM; q.stealT = Math.max(0, q.stealT - 2); q.pin = [null, null]; if (q.hits >= HAYDUT_VURUS && !(q.outT > 0)) { for (let i = 0; i < 21; i += 3) { q.Q[i] -= fx * 0.2; q.Q[i + 1] -= 0.14; q.Q[i + 2] -= fz * 0.2; } q.outT = 1.3; say('haydutUctu'); } return; } // her şaplakta daha uzağa savrulur
  if (q.seat) { const was = q.seat; unseat(q); q.stun = 0.9; if (was === 1) { if (NZ.holder === a.id) dropNozzle(); a.seat = 1; a.seatT = 0; a.pin = [null, null]; say('direksiyon', a.name); } return; }
  const sv = a.bot ? 0.8 : 1; /* haydut darbesi biraz daha az savurur, daha kısa sersemletir */ q.Q[6] -= fx * 0.22 * sv; q.Q[8] -= fz * 0.22 * sv; q.Q[7] -= 0.05 * sv; q.Q[3] -= fx * 0.1 * sv; q.Q[5] -= fz * 0.1 * sv; q.stun = a.bot ? 0.6 : 0.7; q.pin = [null, null]; if (NZ.holder === q.id) dropNozzle();
}
export function stepPlayer(pl, dt) {
  const P = pl.P, Q = pl.Q, I = pl.inp;
  if (pl.dead > 0) { pl.dead -= dt; if (pl.dead <= 0) { place(pl, rnd(-0.8, 0.8), 4, rnd(-4.5, -1.5)); pl.can = Math.max(pl.can, 60); } return; }
  if (I.s !== undefined && I.s !== pl.ls) {
    pl.ls = I.s;
    if (pl.seat) unseat(pl);
    else if (pl.sez) sezKalk(pl);
    else if (sezYakin(pl) >= 0) sezUzan(pl, sezYakin(pl));
    else { // en yakın boş koltuğa oturur (yolcu koltuğunun yanındayken şoför koltuğuna atlamaz)
      let en = 0, enD = 1.25;
      for (const s of [1, 2]) { fromCab(SEAT[s][0], SEAT[s][2]); const d = Math.hypot(P[0] - tX, P[2] - tZ);
        if (d < enD && !(T.ejT[s] > 0) && !(pl.seatCd > 0 && pl.kalkS === s) && ![...players.values()].some((q) => q.seat === s) && P[1] > 1.2) { en = s; enD = d; } }
      if (en) { pl.seat = en; pl.seatT = 0; pl.tahta = 0; pl.kasa = 0; eldenBirak(pl); pl.pin = [null, null]; if (NZ.holder === pl.id) dropNozzle(); }
    }
  }
  pl.seatCd -= dt;
  // yolcunun yağ kolu: koltukta F'ye basınca (polis peşteyken) yola yağ döker
  if (pl.seat === 2 && I.sp && T.state === 'run') { T.pompaT = 0.25; T.heat = Math.max(0, T.heat - dt * 12); T.sogutan = pl; T.coolT = 0.3; } // yolcu: soğutma pompası (basılı tut)
  if (pl.seat === 2 && I.u && !pl.kolU && T.state === 'run') { T.kolT = KOL_T; if (T.oilCd > 0) say('yagBekle', Math.ceil(T.oilCd)); else if (PC.st === 1 || PC.st === 2) { pourOil(pl); say('yagKol', pl.name); } else say('yagPolisYok'); }
  pl.kolU = !!I.u;
  if (pl.sez) { poseSez(pl); return; } // şezlongda keyif
  if (pl.sal) { poseSal(pl); return; } // salıncakta
  if (pl.tr) { poseTr(pl, dt); return; } // tramplende
  if (pl.seat) { if (T.state === 'run' && !(T.cd > 0) && !chase()) pl.seatT += dt; if (pl.seatT >= SEAT_T) eject(pl); else { poseSeat(pl); return; } } // koltukta 30 saniyeden fazla kalan fırlar
  const st = pl.stun > 0; pl.stun -= dt; pl.gndT -= dt; pl.jumpT -= dt; pl.punchCd -= dt; pl.punchT -= dt;
  const mx = st ? 0 : I.mx || 0, mz = st ? 0 : I.mz || 0, ml = Math.min(1, Math.hypot(mx, mz));
  if (I.yw !== undefined) { let d = I.yw - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); pl.yaw += d * 0.5; } // birinci şahıs: baktığı yöne döner
  else if (ml > 0.1) { let d = Math.atan2(mx, mz) - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); pl.yaw += d * 0.25; }
  if (pl.cakK) { let d = pl.cakK.s * Math.PI / 2 - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); pl.yaw += d * 0.2; } // çakarken yüzü kenara döner
  const fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), lx = fz, lz = -fx;
  if (!I.g || st) { pl.pin[0] = pl.pin[1] = null; if (NZ.holder === pl.id) dropNozzle(); }
  const pinned = pl.pin[0] || pl.pin[1], gnd = pl.gndT > 0, stand = gnd && !st && pl.jumpT <= 0;
  for (let i = 0; i < 21; i += 3) {
    const vx = (P[i] - Q[i]) * 0.99, vy = (P[i + 1] - Q[i + 1]) * 0.995, vz = (P[i + 2] - Q[i + 2]) * 0.99;
    Q[i] = P[i]; Q[i + 1] = P[i + 1]; Q[i + 2] = P[i + 2];
    P[i] += vx + T.pax * dt * dt; P[i + 1] += vy - 22 * dt * dt; P[i + 2] += vz + T.paz * dt * dt;
  }
  const tutDuvar = (k) => pl.pin[k] && pl.pin[k].b && pl.pin[k].b.tag !== 'crate', hold = stand && (tutDuvar(0) || tutDuvar(1)) ? 0 : 1; // kasaya tutunup ayakta duran yürümez; sandık tutan taşıyarak yürür
  const g = stand ? 0.25 : pinned ? 0.04 : 0.02, tv = 4.3 * dt * hold * (T.ol.erzak && T.tok <= 0 && !pl.bot ? 0.55 : 1) * (pl.kasa ? 0.8 : 1) * (pl.tasi ? HAYDUT_TASI_HIZ : 1); // aç ekip, kasa taşıyan ve sandıklı haydut yavaş yürür
  for (const i of [0, 3]) { P[i] += (mx * tv - (P[i] - Q[i])) * g; P[i + 2] += (mz * tv - (P[i + 2] - Q[i + 2])) * g; }
  if (stand) {
    const wd = -Math.cos(pl.phase) * 0.14 * BOY * ml * hold; // yalpa: gövde basan ayağın üstüne yatar
    { const c = (Math.min(P[16], P[19]) + 0.5 * BOY - P[1]) * 0.3; P[1] += c; Q[1] += c * 0.65; } // Q'ya da uygula: yay enerji pompalamasın (inişte zıplatıyordu)
    P[3] += (P[0] + mx * 0.1 + lx * wd - P[3]) * 0.15; { const c = (P[1] + 0.4 * BOY - P[4]) * 0.3; P[4] += c; Q[4] += c * 0.65; } P[5] += (P[2] + mz * 0.1 + lz * wd - P[5]) * 0.15;
    P[6] += (P[3] - P[6]) * 0.12; { const c = (P[4] + 0.36 * BOY - P[7]) * 0.3; P[7] += c; Q[7] += c * 0.65; } P[8] += (P[5] - P[8]) * 0.12;
    pl.phase += ml * hold * dt * 9;
    for (let s = 0; s < 2; s++) {
      const i = 15 + s * 3, sd = s ? -1 : 1, ph = pl.phase + s * Math.PI, sw = Math.sin(ph) * 0.28 * BOY * ml * hold;
      P[i] += (P[0] + lx * sd * 0.17 * BOY + fx * sw - P[i]) * 0.35; P[i + 2] += (P[2] + lz * sd * 0.17 * BOY + fz * sw - P[i + 2]) * 0.35;
      const up = Math.cos(ph); if (ml * hold > 0.1 && up > 0) { const c = (P[34 - i] + up * 0.16 * BOY - P[i + 1]) * 0.4; P[i + 1] += c; Q[i + 1] += c; } // kalkan ayak: konum düzeltmesi, hız eklemez (eskiden zıplatıyordu)
    }
    if (I.j && !pl.lj) { for (let i = 1; i < 21; i += 3) Q[i] = P[i] - 6.6 * dt; pl.jumpT = 0.3; pl.gndT = 0; }
  }
  pl.lj = !!I.j;
  if (I.p !== undefined && I.p !== pl.lp) { pl.lp = I.p; if (pl.punchCd <= 0 && !st) { pl.punchT = 0.16; pl.punchCd = 0.4; pl.punchH = 1; /* levye sağ elde: hep onunla vurur */ pl.hitDone = false; } }
  const climb = pinned && I.j; pl.arm += ((climb ? 0.2 : 0.7) * BOY - pl.arm) * 0.12;
  for (let h = 0; h < 2; h++) {
    if (pl.pin[h]) continue; const i = 9 + h * 3, sd = h ? -1 : 1; let tx, ty, tz, k;
    if (pl.cakK && !st) { [tx, ty, tz] = cakEl(pl, h); k = h ? 0.55 : 0.4; } // tahta çakma: sol el tahtayı tutar, sağ el levyeyle vurur
    else if (pl.tasi && !st) { const c = pl.tasi; tx = c.x + lx * sd * 0.32; ty = P[4] - 0.05 * BOY; tz = c.z + lz * sd * 0.32; k = 0.5; } // haydut sandığı iki eliyle tutar
    else if (pl.punchT > 0 && h === pl.punchH) { tx = P[3] + fx * 0.95 * BOY; ty = P[4] + 0.05 * BOY; tz = P[5] + fz * 0.95 * BOY; k = 0.6; }
    else if (I.g && !st) { const up = (gnd ? -0.6 : 0.5) * BOY; tx = P[3] + (fx * 0.5 + lx * sd * 0.2) * BOY; ty = P[4] + up; tz = P[5] + (fz * 0.5 + lz * sd * 0.2) * BOY; k = 0.3; }
    else if (I.fp) { tx = P[3] + (fx * 0.5 + lx * sd * 0.3) * BOY; ty = P[4] + 0.04 * BOY; tz = P[5] + (fz * 0.5 + lz * sd * 0.3) * BOY; k = 0.1; } // birinci şahıs: eller önde, göz önünde
    else { tx = P[3] + lx * sd * 0.64 * BOY; ty = P[4] - 0.36 * BOY; tz = P[5] + lz * sd * 0.64 * BOY; k = 0.1; } // boştaki kollar gövdeden açık durur (tombul gövdeye yapışmasın)
    P[i] += (tx - P[i]) * k; P[i + 1] += (ty - P[i + 1]) * k; P[i + 2] += (tz - P[i + 2]) * k;
  }
  if (climb) { const h = pl.pin[0] ? 9 : 12; P[4] += (P[h + 1] + 0.45 * BOY - P[4]) * 0.07; }
  let fg = false;
  for (let it = 0; it < 4; it++) {
    stick(P, 0, 1, 0.4 * BOY, 0.5, 0); stick(P, 1, 2, 0.36 * BOY, 0.3, 0);
    for (let h = 0; h < 2; h++) {
      const pin = pl.pin[h], j = 3 + h, ji = j * 3;
      if (!pin) { stick(P, 1, j, 0.7 * BOY, 0.15, 1); continue; }
      if (pin.b) { tX = pin.b.o[0] + pin.p[0]; tZ = pin.b.o[2] + pin.p[2]; if (pin.b.cab) fromCab(tX, tZ); P[ji] = tX; P[ji + 1] = pin.b.o[1] + pin.p[1]; P[ji + 2] = tZ; stick(P, 1, j, pl.arm, 1, 1); }
      else {
        const qP = pin.q.P, qi = pin.k * 3, dx = qP[qi] - P[3], dy = qP[qi + 1] - P[4], dz = qP[qi + 2] - P[5], d = Math.hypot(dx, dy, dz) || 1e-6;
        if (d > pl.arm) { const k = ((d - pl.arm) / d) * 0.5; P[3] += dx * k; P[4] += dy * k; P[5] += dz * k; qP[qi] -= dx * k; qP[qi + 1] -= dy * k; qP[qi + 2] -= dz * k; }
        P[ji] = qP[qi]; P[ji + 1] = qP[qi + 1]; P[ji + 2] = qP[qi + 2];
      }
      Q[ji] = P[ji]; Q[ji + 1] = P[ji + 1]; Q[ji + 2] = P[ji + 2];
    }
    stick(P, 0, 5, 0.52 * BOY, 0.3, 1); stick(P, 0, 6, 0.52 * BOY, 0.3, 1);
    for (let k = 0; k < 7; k++) {
      const i = k * 3, isHand = k === 3 || k === 4;
      if (isHand && pl.pin[k - 3]) continue;
      const ox = P[i], oy = P[i + 1], oz = P[i + 2], b = collide(P, i, R[k]);
      if (b) {
        // derin iç içe geçmede itme hıza dönüşmesin (tanker kenarına inince fırlatıyordu)
        const ex = P[i] - ox, ey = P[i + 1] - oy, ez = P[i + 2] - oz, el = Math.hypot(ex, ey, ez);
        if (el > 0.04) { const f = 1 - 0.04 / el; Q[i] += ex * f; Q[i + 1] += ey * f; Q[i + 2] += ez * f; }
        if (N[1] > 0.5) { if (k >= 5 || k === 0) fg = true; Q[i] += (P[i] - Q[i]) * 0.12; Q[i + 2] += (P[i + 2] - Q[i + 2]) * 0.12; }
        if (it === 3 && isHand && I.g && !st && pl.punchT <= 0 && NZ.holder !== pl.id && AH.holder !== pl.id && DH.holder !== pl.id && EX.holder !== pl.id) { if (b.cab) toCab(P[i], P[i + 2]); else { tX = P[i]; tZ = P[i + 2]; } pl.pin[k - 3] = { b, p: [tX - b.o[0], P[i + 1] - b.o[1], tZ - b.o[2]] }; }
      }
      if (P[i + 1] < R[k]) { P[i + 1] = R[k]; P[i + 2] -= T.v * dt * 0.15; Q[i] += (P[i] - Q[i]) * 0.1; }
    }
  }
  if (fg) pl.gndT = 0.12;
  if (I.g && !st && pl.punchT <= 0) for (let h = 0; h < 2; h++) {
    if (pl.pin[h]) continue; const i = 9 + h * 3;
    if (NZ.holder == null && TKS.st === 2 && d3(P, i, NZ.p, 0) < 0.55) { NZ.holder = pl.id; NZ.hand = h; NZ.dock = false; continue; }
    if (NZ.holder === pl.id) continue;
    const hasT = AH.holder === pl.id || DH.holder === pl.id || EX.holder === pl.id;
    if (!hasT && AH.holder == null && d3(P, i, AH.p, 0) < 0.65) { AH.holder = pl.id; AH.hand = h; continue; }
    if (!hasT && DH.holder == null && d3(P, i, DH.p, 0) < 0.65) { DH.holder = pl.id; DH.hand = h; continue; }
    if (!hasT && EX.holder == null && d3(P, i, EX.p, 0) < 0.65) { EX.holder = pl.id; EX.hand = h; continue; }
    if (hasT) continue;
    // sandık: elin yakınındaysa yakalanır (fizik eli kutudan ittiği için çarpışmayı beklemeden)
    { const x = P[i], y = P[i + 1], z = P[i + 2]; let al = null;
      for (const c of CR) { if (c.lost) continue; const b = c.b, dx = x - clamp(x, b.a[0] + b.o[0], b.b[0] + b.o[0]), dy = y - clamp(y, b.a[1] + b.o[1], b.b[1] + b.o[1]), dz = z - clamp(z, b.a[2] + b.o[2], b.b[2] + b.o[2]); if (Math.hypot(dx, dy, dz) < R[3] + 0.16) { al = b; break; } }
      if (al) { pl.pin[h] = { b: al, p: [x - al.o[0], y - al.o[1], z - al.o[2]] }; continue; } }
    for (const q of players.values()) { if (q === pl || q.seat || q.dead > 0) continue; for (const k of [1, 0, 2]) if (d3(P, i, q.P, k * 3) < R[k] + 0.2) { pl.pin[h] = { q, k }; break; } if (pl.pin[h]) break; }
  }
  for (let h = 0; h < 2; h++) { const pin = pl.pin[h]; if (pin && (d3(P, 3, P, 9 + h * 3) > 1.35 || (pin.b && !pin.b.on) || (pin.q && (pin.q.seat || pin.q.dead > 0)))) pl.pin[h] = null; }
  if (pl.punchT > 0 && !pl.hitDone) { const i = 9 + pl.punchH * 3; for (const q of players.values()) if (q !== pl && q.dead <= 0 && d3(P, i, q.P, 6) < 0.62 * BOY) { pl.hitDone = true; hitPlayer(pl, q, fx, fz); break; } }
  // tahta: yığının yanında F ile alınır, kırık kenarın yanında F basılı tutularak çakılır
  if (I.u && !pl.luT && !st && !pl.tahta && T.state === 'run' && KENAR.some((k) => k.kirik) && Math.hypot(P[3] - TAHTA[0], P[5] - TAHTA[2]) < 1.2) pl.tahta = 1;
  { const k = pl.tahta && I.u && !st ? KENAR.find((k) => k.kirik && Math.sign(P[3]) === k.s && Math.abs(P[3]) > 0.7 && P[5] > k.z0 - 0.5 && P[5] < k.z1 + 0.5) : null;
    pl.cakK = k;
    if (k) { pl.cakT = (pl.cakT || 0) + dt; if (pl.cakT >= CAK_SURE) { k.kirik = false; k.b.on = true; pl.tahta = 0; pl.cakT = 0; pl.cakK = null; puan(pl, 40, 'tahta'); say('kenarTamir', pl.name); } }
    else pl.cakT = Math.max(0, (pl.cakT || 0) - dt * 2); }
  pl.luT = !!I.u;
  if (T.ol.erzak && !st && T.state === 'run') { // erzak: depo (ye / kasa bırak), barbekü (et kızart), satıcı tezgâhı (kasa al)
    const yak = (N, r) => Math.hypot(P[3] - N[0], P[5] - N[2]) < r, bas = I.u && !pl.luE;
    if (bas) elIs(pl, yak);
    if (bas && DOK.on && !pl.kasa && T.tesisKasa > 0 && yak(TEZGAH, 1.4)) { pl.kasa = 1; T.tesisKasa--; say('kasaAldi', pl.name); }
  }
  pl.luE = !!I.u;
  if (I.al && I.al !== pl.lal) { pl.lal = I.al; erzakAl(pl, I.al.split(':')[1]); } // erzak kutusu penceresinden seçilen ürün
  if (I.u && !st) { fromCab(RAD[0], RAD[2]); if (Math.hypot(P[3] - tX, P[5] - tZ) < 1.7) { T.heat = Math.max(0, T.heat - dt * 30); T.sogutan = pl; T.coolT = 0.3; } }
  if (I.u && !st) {
    if (TKS.st === 2 && Math.hypot(P[3] - TKS.x, P[4] - 2.3, P[5] - (TKS.z - 2)) < 1.4) { TKS.vp += dt / 1.2; if (TKS.vp >= 1) { TKS.vp = 0; TKS.valve = 25; say('vanaAcildi'); puan(pl, 30, 'yakit'); } }
  }
  pl.offT = P[1] < 0.7 ? pl.offT + dt : 0;
  // kasanın dışına taşmış ama düşmemiş (ayağı korkuluğa takılmış): tutunmuyorsa kısa sürede düşmüş sayılır ve kasaya geri gelir
  const tankerde = TK.on && Math.abs(P[0] - TKS.x) < 1.5 && P[2] > TKS.z - 3.9 && P[2] < TKS.z + 5.4 && P[1] > 1.2; // tankerin üstünde durmak serbest (vana)
  const dokta = DOK.on && P[0] < -1.4 && P[0] > DOK.a[0] - 0.15 && P[2] > DOK.a[2] - 0.15 && P[2] < DOK.b[2] + 0.15 && P[1] > 1.2; // satıcı arabasının üstünde
  const disari = (Math.abs(P[0]) > 1.62 || P[2] < ARKA - 0.25 || P[2] > 5.6) && !tankerde && !dokta, tutunuyor = pl.pin[0] || pl.pin[1];
  pl.disT = disari && !tutunuyor && !pl.seat && !pl.onPol ? (pl.disT || 0) + dt : 0; if (pl.disT > 1.2) pl.offT = 99;
  if (pl.offT > 2.5 || P[2] < (pl.onPol ? -18 : -16) || P[2] > 14 || Math.abs(P[0]) > 12) { pl.dead = 2; pl.sez = 0; pl.sal = 0; pl.tr = 0; pl.tahta = 0; pl.kasa = 0; eldenBirak(pl); pl.pin = [null, null]; if (NZ.holder === pl.id) dropNozzle(); if (T.state === 'run' && !T.dus) { say('dustu', pl.name); puan(pl, -25, 'dusme'); } } // kamyonla birlikte uçurumdan düşen cezalı sayılmaz
}
export function stepAir(dt) {
  const h = AH.holder && players.get(AH.holder);
  if (AH.holder && (!h || h.dead > 0 || h.seat || h.stun > 0 || !h.inp.g)) AH.holder = null; // TUT bırakılınca hortum da bırakılır
  if (AH.holder) { const i = 9 + AH.hand * 3; AH.p = [h.P[i], h.P[i + 1], h.P[i + 2]]; if (Math.hypot(AH.p[0] - AIR[0], AH.p[2] - AIR[2]) > 9.5) { AH.holder = null; say('havaKurtuldu'); } }
  else for (let k = 0; k < 3; k++) AH.p[k] += (AIR[k] - AH.p[k]) * Math.min(1, dt * 5); // makaraya geri sarar
  if (AH.holder && T.state === 'run') for (let w = 0; w < 4; w++) if (T.flat[w] && Math.hypot(AH.p[0] - WHEEL[w][0], AH.p[2] - WHEEL[w][2]) < 2.0) { T.rep[w] += dt / 5; if (T.rep[w] >= 1) { T.flat[w] = 0; T.rep[w] = 0; say('lastikSisirdi', h.name); puan(h, 50, 'lastik'); } }
  const dh = DH.holder && players.get(DH.holder);
  if (DH.holder && (!dh || dh.dead > 0 || dh.seat || dh.stun > 0 || !dh.inp.g)) DH.holder = null;
  if (DH.holder) { const i = 9 + DH.hand * 3; DH.p = [dh.P[i], dh.P[i + 1], dh.P[i + 2]]; if (Math.hypot(DH.p[0] - DRL[0], DH.p[2] - DRL[2]) > 9.5) { DH.holder = null; say('matkapKurtuldu'); } }
  else for (let k = 0; k < 3; k++) DH.p[k] += (DRL[k] - DH.p[k]) * Math.min(1, dt * 5); // kablo geri sarar
  if (DH.holder && T.state === 'run') for (let w = 0; w < 4; w++) if (T.dmg[w] > 0 && Math.hypot(DH.p[0] - SPOT[w][0], DH.p[2] - SPOT[w][2]) < 1.5) { T.dmg[w] = Math.max(0, T.dmg[w] - dt * 7); if (!T.dmg[w]) { say('hasarOnardi', dh.name); puan(dh, 40, 'hasar'); } }
}
export function yanginCikar() { const f = FSPOT[(Math.random() * FSPOT.length) | 0]; Object.assign(FIRE, { on: true, x: f[0], z: f[1], hp: 100, t: 0 }); say('yangin'); }
// Haydudun gücü (2026-12-18: bir iki kişiyle dövüşebilsin). Eskiden 2 şaplakta kaçıyor, her şaplakta 1 sn sersemliyor, 2,8 sn'de bir vuruyordu.
export const HAYDUT_VURUS = 5; // kaç şaplakta kaçar
const HAYDUT_SERSEM = 0.45; // şaplak yiyince kaç sn sersemler (kısa: iki kişi de onu kilitleyemez)
const HAYDUT_ARA = 1.3; // yakınındakine kaç sn'de bir levye savurur
const HAYDUT_KALDIR = 3; // sandığın başında bu kadar sn durunca kaldırır
const HAYDUT_TASI_HIZ = 0.18; // sandık taşırken yürüme hızı (oyuncunun 0,18 katı: çok yavaş)
const HAYDUT_ATLA = 5; // sandıkla kasanın kenarında bu kadar sn uğraşınca atlayıp kaçar (bu arada vurulursa sandığı bırakır)
// Sandıklı haydut: kasanın bir yanına (B.yan) doğru ağır ağır yürür; sandık kenara dayanınca korkuluktan atlamaya uğraşır.
function haydutTasi(B, dt) {
  const c = B.tasi, kenarda = Math.abs(c.x) >= 0.98 && Math.sign(c.x) === B.yan;
  const disarda = B.P[1] < 1.1 || Math.abs(B.P[0]) > 1.6; // korkuluğu aştı ya da yere düştü: sandıkla kaçtı sayılır
  B.inp = { mx: kenarda ? B.yan * 0.3 : B.yan, mz: 0, p: B.pc };
  if (!kenarda && !disarda) { B.atlaT = 0; return; }
  B.atlaT += dt;
  B.inp.j = B.atlaT % 0.9 < 0.2 ? 1 : 0; // zıplaya zıplaya korkuluğu aşmaya çalışır
  if (B.atlaT < HAYDUT_ATLA && !disarda) return;
  B.tasi = null; loseCrate(c, 'haydutKacti'); // atladı: sandıkla yola indi
  B.outT = 1.3; for (let i = 0; i < 21; i += 3) { B.Q[i] -= B.yan * 0.09; B.Q[i + 1] -= 0.12; }
}
export function haydutGetir() { if (BOT) return; BOT = mkPlayer('haydut', 'HAYDUT'); Object.assign(BOT, { bot: true, ci: 5, stealT: 0, pt: 1, pc: 0, hits: 0, tasi: null, atlaT: 0, yan: 1 }); place(BOT, rnd(-0.6, 0.6), 3.2, -4.5); say('haydutGeldi'); }
export const haydutVar = () => !!BOT;
export function stepExtras(dt) {
  const run = T.state === 'run' && !(T.cd > 0);
  // söndürücü
  const eh = EX.holder && players.get(EX.holder);
  if (EX.holder && (!eh || eh.dead > 0 || eh.seat || eh.stun > 0 || !eh.inp.g)) EX.holder = null;
  if (EX.holder) { const i = 9 + EX.hand * 3; EX.p = [eh.P[i], eh.P[i + 1], eh.P[i + 2]]; } else for (let k = 0; k < 3; k++) EX.p[k] += (EXT[k] - EX.p[k]) * Math.min(1, dt * 5);
  // yangın
  if (FIRE.on) { FIRE.t += dt; const w = (FIRE.x > 0 ? 0 : 1) + (FIRE.z < -2 ? 2 : 0); if (run) hasar(w, dt * 1.3);
    if (FIRE.t > 22) { FIRE.t = 8; const c = CR.filter((c) => !c.lost).sort((a, b) => Math.hypot(a.x - FIRE.x, a.z - FIRE.z) - Math.hypot(b.x - FIRE.x, b.z - FIRE.z))[0]; if (c && run) loseCrate(c, 'sandikYandi'); }
    if (EX.holder && Math.hypot(EX.p[0] - FIRE.x, EX.p[2] - FIRE.z) < 1.8) { FIRE.hp -= dt * 34; if (FIRE.hp <= 0) { FIRE.on = false; T.nFire = rnd(35, 55) * diff(); say('yanginSondu', eh.name); puan(eh, 60, 'yangin'); } }
    if (!run) FIRE.on = false; }
  else if (run && T.ol.yangin && !BOT && !chase() && !T.stall) { T.nFire -= dt; if (T.nFire <= 0) { yanginCikar(); } }
  // yük sandıkları
  const mu = T.rain ? 2.7 : 3.6; // sürtünme: sandıklar ağır, kolay kaymaz (oyuncular daha çok savrulur, sandıklar daha az)
  for (const c of CR) { if (c.lost) continue;
    const ta = tutan(c);
    if (ta && !ta.seat && ta.dead <= 0) { // taşınıyor: oyuncunun önünde, biraz yukarıda
      const tx = ta.P[3] + Math.sin(ta.yaw) * 0.78, tz = ta.P[5] + Math.cos(ta.yaw) * 0.78, k = Math.min(1, dt * 9);
      puan(ta, dt); c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; c.lift = Math.min(0.35, (c.lift || 0) + dt * 1.5); c.vx = c.vz = 0;
    } else c.lift = Math.max(0, (c.lift || 0) - dt * 2.5); // bırakılınca yere iner
    if (ta || !run) c.vx = c.vz = 0;
    else { const ax = clamp(T.pax * 0.75, -4, 4), az = clamp(T.paz * 0.75, -4, 4), // ani sıçramalar yükü tümden savurmasın
      sp = Math.hypot(c.vx, c.vz); if (sp < 0.05 && Math.hypot(ax, az) < mu) c.vx = c.vz = 0; else { c.vx += ax * dt; c.vz += az * dt; const s2 = Math.hypot(c.vx, c.vz), f = Math.min(s2, mu * 0.85 * dt); if (s2 > 0) { c.vx -= (c.vx / s2) * f; c.vz -= (c.vz / s2) * f; } } }
    c.x += c.vx * dt; c.z += c.vz * dt;
    for (const o of CR) if (o !== c && !o.lost && Math.abs(o.x - c.x) < 0.62 && Math.abs(o.z - c.z) < 0.62) { if (Math.abs(o.x - c.x) > Math.abs(o.z - c.z)) { c.x = o.x + Math.sign(c.x - o.x || 1) * 0.62; c.vx *= 0.3; } else { c.z = o.z + Math.sign(c.z - o.z || 1) * 0.62; c.vz *= 0.3; } }
    if (c.z < ARKA + 1.2) { c.z = ARKA + 1.2; c.vz = 0; } if (c.z > 0.55) { c.z = 0.55; c.vz = 0; }
    if (Math.abs(c.x) > 1.05) { if (Math.abs(c.vx) > 3.6 || kirikMi(Math.sign(c.x), c.z)) loseCrate(c, 'sandikDustu'); else { c.x = Math.sign(c.x) * 1.05; c.vx *= -0.25; } } // korkuluğa yavaş çarpan sandık geri seker
    c.b.o[0] = c.x; c.b.o[1] = c.lift || 0; c.b.o[2] = c.z; c.b.on = !c.lost; }
  if (run && T.egitim < 0 && !CR.some((c) => !c.lost)) { T.state = 'over'; T.why = 'yukDokuldu'; }
  // haydut: kasaya atlar, sandıkları aşağı atar; şaplakla kovulur
  if (BOT && (BOT.dead > 0 || !run)) { players.delete(BOT.id); BOT = null; T.nBot = rnd(35, 50) * diff(); }
  if (!BOT) { if (run && T.ol.haydut && !chase() && !FIRE.on) { T.nBot -= dt; if (T.nBot <= 0 && CR.some((c) => !c.lost)) { haydutGetir(); } } }
  else if (BOT.outT > 0) { BOT.outT -= dt; BOT.stun = 1; BOT.inp = {}; if (BOT.outT <= 0) BOT.dead = 1; }
  else { const B = BOT, c = CR.filter((c) => !c.lost).sort((a, b) => Math.hypot(a.x - B.P[0], a.z - B.P[2]) - Math.hypot(b.x - B.P[0], b.z - B.P[2]))[0]; B.pt -= dt;
    if (B.tasi && B.tasi.lost) B.tasi = null;
    if (B.tasi) haydutTasi(B, dt); // sandığı kaldırdı: yavaş yavaş kenara götürür, atlamaya çalışır
    else {
      let tx = c ? c.x : 3, tz = c ? c.z : B.P[2], near = 0.8;
      const v = [...players.values()].find((q) => q !== B && !q.seat && q.dead <= 0 && Math.hypot(q.P[0] - B.P[0], q.P[2] - B.P[2]) < 1.1);
      if (v && B.pt <= 0.5) { tx = v.P[0]; tz = v.P[2]; near = 0.3; if (B.pt <= 0) { B.pc++; B.pt = HAYDUT_ARA; } }
      const dx = tx - B.P[0], dz = tz - B.P[2], d = Math.hypot(dx, dz) || 1; B.inp = { mx: d > near ? dx / d : dx / d * 0.05, mz: d > near ? dz / d : dz / d * 0.05, p: B.pc };
      // sandığın başında bir süre kimse onu durdurmazsa sandığı kaldırır
      if (c && Math.hypot(c.x - B.P[0], c.z - B.P[2]) < 1.0 && B.stun <= 0) {
        B.stealT += dt;
        if (B.stealT > HAYDUT_KALDIR && !tutan(c)) { B.stealT = 0; B.tasi = c; B.atlaT = 0; B.yan = Math.sign(c.x || Math.random() - 0.5); say('haydutKaldirdi'); }
      } else B.stealT = Math.max(0, B.stealT - dt);
    }
    if (T.ol.erzak && B.stun <= 0 && erzakVar() > 0) { B.erzT = (B.erzT || 0) + dt; if (B.erzT > 9) { B.erzT = 0; const L = ['et', 'portakal', 'muz'].filter((k) => T.erzak[k] > 0), k = L[(Math.random() * L.length) | 0]; T.erzak[k] = Math.max(0, T.erzak[k] - 2); say('erzakCaldi'); } } } // haydut erzak da çalar
}
// Seyirci yardımcısı (takip eden) tavanda polisi daha az yıpratır: tek takipçi yetmez, birkaç kişi gerekir (2026-12-18).
// Gerçek oyuncunun tavanı: 5/sn + her inişte 12. Polisin canı 100.
export const POLIS_YD_TAVAN = 0.3, POLIS_YD_ATLA = 1.2; // tek takipçi 30 sn'de ~%25 (2026-12-18 ölçüm: 0,2/0,8 ile 10 sn'de %11, beş takipçi birlikte 37 sn)
// Polis kovalamacası bu kadar sn'den uzun sürerse pes eder (yayında kimse takip etmezse kovalamaca sonsuza gitmesin).
export const POLIS_PES = 120;
export function stepPolice(dt) {
  const S = PC, run = T.state === 'run' && !(T.cd > 0), px = S.x, pz = S.z; T.oilCd -= dt; T.kolT = Math.max(0, (T.kolT || 0) - dt); if (T.state === 'run') izgaraAdim(dt); T.pompaT = Math.max(0, (T.pompaT || 0) - dt); T.ejT[1] -= dt; T.ejT[2] -= dt;
  if (run && T.ol.polis && S.st === 0) for (let i = 0; i < POLZ.length; i++) if (!S.used[i] && T.Z > POLZ[i] - 8 && T.Z < POLZ[i] + 5) { S.used[i] = 1; /* hız fark etmez; ama her noktada değil: yarı yarıya, iki kovalamaca arası en az 2 dk */ if (!T.polisZorla && (Math.random() > 0.5 || T.t - (T.sonPolis ?? -999) < 120)) break; T.polisZorla = false; T.sonPolis = T.t; Object.assign(S, { st: 1, x: -2.5, z: -45, hp: 100, t: 0, ram: 5, slip: 0, geri: 0, darbe: 0 }); say('polisGeldi'); break; }
  if (S.st === 1) { S.z += dt * 9; S.x -= S.x * Math.min(1, dt); if (S.z >= -9.4) { S.z = -9.4; S.st = 2; say('polisArkada'); } }
  else if (S.st === 2) { S.t += dt; S.geri = Math.max(0, S.geri - dt * 1.2); S.darbe = Math.max(0, S.darbe - dt * 2.2); // darbe: üstüne atlanınca araç çöker, yavaşlayıp geride kalır
    if (S.slip > 0) { S.slip -= dt; S.z += (-24 - S.z) * Math.min(1, dt * 2.5); } // yağda kayıp geride kalır
    else { const lunge = S.ram < 0.35; S.z += (-9.4 - S.geri + (lunge ? 1.25 : 0) - S.z) * Math.min(1, dt * (lunge ? 9 : 2.2)); S.x += (Math.sin(S.t * 0.7) * 1.3 - S.x) * Math.min(1, dt * 2); S.ram -= dt;
      if (S.ram <= 0 && S.z > ARKA - 2.5) { S.ram = rnd(5, 8); hasar(S.x > 0 ? 2 : 3, 6); say('polisVurdu'); if (Math.random() < 0.6) kenarKir(S.x > 0 ? 1 : -1, ARKA); jolt(0, -1.3); for (const p of players.values()) if (!p.seat) { yarala(p, 8); for (let i = 2; i < 21; i += 3) p.Q[i] += 0.06; } } }
    for (const p of players.values()) { const inB = !p.seat && p.dead <= 0 && Math.abs(p.P[0] - px) < 1.3 && Math.abs(p.P[2] - pz) < 2.5 && p.P[2] < ARKA - 0.3 && p.P[1] > 1.3 && p.P[1] < 3.6, on = inB && p.gndT > 0;
      if (inB && S.slip <= 0) for (let i = 0; i < 21; i += 3) { p.P[i] += S.x - px; p.Q[i] += S.x - px; p.P[i + 2] += S.z - pz; p.Q[i + 2] += S.z - pz; } // üstündeki oyuncuyu taşır (yağda kayarken taşımaz: düşer)
      if (on) { const yd = !!p.yd; S.hp -= dt * (yd ? POLIS_YD_TAVAN : 5); S.geri = Math.max(S.geri, 1.2); if (p.airT > 0.2) { S.hp -= yd ? POLIS_YD_ATLA : 12; S.geri = Math.min(5.5, S.geri + 3); /* en çok ~-15 m: tavandaki düşmüş sayılmasın */ S.darbe = 1; S.ram = Math.max(S.ram, 2.5); say('polisAtladi', p.name); PC.son = p; puan(p, 25, 'polis'); } } // üstünde biri varken ağırlaşır, atlayınca frenler
      p.airT = p.gndT > 0 ? 0 : (p.airT || 0) + dt; p.onPol = on; }
    if (S.hp <= 0 || !run || S.t > POLIS_PES) { S.st = 3; T.autoT = Math.max(T.autoT, 12); for (const p of players.values()) p.onPol = false; /* tavandaki bayrağı kalmasın */ if (run) { if (S.hp <= 0) { say('polisBitti'); puan(S.son, 50); } else say('polisPes'); } } }
  else if (S.st === 3) { S.z -= dt * 10; if (S.z < -60) S.st = 0; }
  PK.on = PK2.on = S.st > 0; PK.o[0] = PK2.o[0] = S.x; PK.o[2] = PK2.o[2] = S.z;
}
export function stepTanker(dt) {
  const S = TKS;
  if (S.st === 1) { S.z += dt * 7; if (S.z >= 0) { S.z = 0; S.st = 2; S.t = 0; say('tankerGeldi'); } }
  else if (S.st === 2) { S.t += dt; S.z = Math.sin(S.t * 0.5) * 0.5; S.x = 3.3; S.valve -= dt; if (NZ.dock && S.valve > 0) T.fuel = Math.min(100, T.fuel + 14 * dt); if (T.fuel >= 100 || S.t > 75) { S.st = 3; NZ.dock = false; NZ.holder = null; say('tankerGidiyor'); } }
  else if (S.st === 3) { S.z -= dt * 6; if (S.z < -50) S.st = 0; }
  TK.on = S.st > 0; TK.o[0] = S.x; TK.o[2] = S.z;
  const h = NZ.holder && players.get(NZ.holder);
  if (NZ.holder) {
    if (!h || h.dead > 0 || h.seat || S.st !== 2) NZ.holder = null;
    else { const i = 9 + NZ.hand * 3; NZ.p = [h.P[i], h.P[i + 1], h.P[i + 2]]; if (Math.hypot(NZ.p[0] - S.x, NZ.p[1] - 2, NZ.p[2] - (S.z + 1)) > 7.5) { NZ.holder = null; say('yakitKurtuldu'); } }
  }
  if (!NZ.holder) NZ.p = NZ.dock ? INLET.slice() : [S.x - 1.3, 2.2, S.z + 1];
}
// ---------- dağ yolu: taşlar, kayalar, uçurumdan düşüş ----------
// Tekerlek bir taşın üstünden geçince sarsar; hızlıysa o tekerlek patlayabilir. Önde ve arkada aks, iki yanda tekerlek.
function dagTaslari(oz, auto) {
  for (const [aks, tek] of [[WHEEL[0][2], [0, 1]], [WHEEL[2][2], [2, 3]]]) {
    const z0 = oz + aks, z1 = T.Z + aks;
    for (const t of DTAS) {
      if (t.z < z0) continue; if (t.z >= z1) break;
      const dx = cx(t.z) + t.x - T.X;
      for (const w of tek) if (Math.abs(dx - WHEEL[w][0]) < 0.35 + t.r) {
        jolt((Math.random() - 0.5) * 0.9, 0.3); for (const p of players.values()) if (!p.seat) for (let i = 1; i < 21; i += 3) p.Q[i] -= T.v > BUMP_V ? 0.1 : 0.04;
        if (!auto && T.v > BUMP_V && !T.flat[w] && Math.random() < 0.3) { T.flat[w] = 1; say('tasPat', w); carpti(10); }
      }
    }
  }
  kayaCarp();
}
// Yan aynalar kabinden ~1 m dışarı taşar: yamaç ayna yüksekliğine çıkan yere girerse kamyon yoldan içeri itilir.
const AYNA = [[2.45, 3.28], [-2.45, 3.28]], AYNA_Y = 2.4; // kabin çerçevesinde (x, z); aynanın alt kenarı (m)
function aynaDuvar() {
  const a = T.th + T.phi, s = Math.sin(a), c = Math.cos(a), pX = T.X + Math.sin(T.th) * HZ, pZ = T.Z + Math.cos(T.th) * HZ;
  for (const [ax, az] of AYNA) {
    const yon = ax > 0 ? -1 : 1; // içeri (yolun ortasına) doğru
    let itme = 0;
    for (let n = 0; n < 40; n++) {
      const x = pX + ax * c + (az - HZ) * s + itme, z = pZ - ax * s + (az - HZ) * c;
      if (kesit(z).u > 0.5 && ax < 0) break; // uçurum tarafında yamaç yok
      if (zeminY(x, z) - yH(z) < AYNA_Y) break;
      itme += yon * 0.05;
    }
    if (itme) { T.X += itme; T.v *= 0.99; }
  }
}
// Büyük kayalar: kamyon iki dikdörtgen (dorse ve kabin), kaya bir daire. Kamyon yalnızca gömüldüğü kadar geri itilir
// (eskiden kaya hizasındaki bütün kamyon birden kayanın kenarına atılıyordu). Önden çarpınca durur, yandan sürterse yavaşlar.
const KG = 1.45; // kamyonun yarı genişliği (m)
function kayaCarp() {
  const cs = Math.sin(T.th + T.phi), cc = Math.cos(T.th + T.phi), ts = Math.sin(T.th), tc = Math.cos(T.th);
  const pX = T.X + ts * HZ, pZ = T.Z + tc * HZ; // mafsal
  const govdeler = [
    { x: T.X, z: T.Z, s: ts, c: tc, z0: ARKA, z1: HZ }, // dorse (kendi çerçevesi T.X, T.Z'de)
    { x: pX, z: pZ, s: cs, c: cc, z0: 0, z1: 4.6 }, // kabin (mafsaldan ileri)
  ];
  for (const k of DKAYA) {
    if (Math.abs(k.z - T.Z) > 14) continue;
    const kx = cx(k.z) + k.x, R = k.r * 1.08;
    for (const g of govdeler) {
      const dx = kx - g.x, dz = k.z - g.z;
      const yan = dx * g.c - dz * g.s, ileri = dx * g.s + dz * g.c; // kayanın gövdeye göre konumu (+yan: sol)
      const ey = clamp(yan, -KG, KG), ei = clamp(ileri, g.z0, g.z1); // gövdenin kayaya en yakın noktası
      const ay = yan - ey, ai = ileri - ei, mesafe = Math.hypot(ay, ai);
      let gom, ny, ni; // gömülme ve itme yönü (gövde çerçevesinde, kayadan gövdeye)
      if (mesafe > 1e-4) { gom = R - mesafe; ny = -ay / mesafe; ni = -ai / mesafe; }
      else { gom = R + KG - Math.abs(yan); ny = yan > 0 ? -1 : 1; ni = 0; } // merkez gövdenin içinde: yana çık
      if (gom <= 0) continue;
      const onden = ni < -0.7; // kaya gövdenin önünde
      if (onden) { T.Z += ni * gom * tc; T.X += ni * gom * ts; } // geri it (ileri yönde)
      else { T.X += (ny * g.c) * gom; } // yandan: yalnız yana, gömüldüğü kadar
      const hiz = Math.abs(T.v);
      if (onden && T.v > 0) T.v = 0; else T.v *= 0.97;
      if (hiz > 2 && (!k.vurdu || T.t - k.vurdu > 1.5 || T.t < k.vurdu)) { k.vurdu = T.t; hasar(k.x > 0 ? 0 : 1, Math.round(4 + hiz * (onden ? 2 : 0.8))); jolt(-Math.sign(yan) * Math.min(1.5, 0.4 + hiz * 0.12), onden ? 1.2 : 0.3); carpti(); say('kaya'); }
    }
  }
}
// Uçurumdan düşüş: kamyon yer çekimiyle düşer ve yana devrilir; kasadakiler havaya savrulur. 3 sn sonra oyun biter.
function dususBasla() {
  if (T.dus) return;
  T.dus = { t: 0, y: 0, vy: -1.2, r: 0, vx: -4.5 - T.v * 0.2 }; // kenardan dışa savrulur, önce hafifçe sıçrar
  say('ucurumDus');
  for (const p of players.values()) if (!p.seat) for (let i = 0; i < 21; i += 3) { p.Q[i + 1] = p.P[i + 1] - 0.1; p.Q[i] = p.P[i] - 0.03; } // kasadakiler havalanır
}
function dususAdim(dt) {
  const D = T.dus; D.t += dt; D.vy += 9.8 * dt; D.y += D.vy * dt; D.r = Math.min(1.9, D.r + dt * (0.7 + D.t * 0.6));
  T.X += D.vx * dt; T.Z += Math.cos(T.th) * T.v * dt; T.v *= 0.97;
  T.pax = 0; T.paz = 0;
  for (const p of players.values()) if (!p.seat) for (let i = 1; i < 21; i += 3) p.P[i] += 18 * dt * dt; // kamyonla birlikte düşerken ağırlıksız gibi süzülürler
  const dip = yH(T.Z) - (-22) - 1; if (D.y >= dip) { D.y = dip; D.vy = 0; if (!D.carpti) { D.carpti = true; jolt(3, -2); } } // vadi tabanına çakılır
  if (D.t > 3.2) { T.state = 'over'; T.why = 'ucurum'; }
}
export function stepTruck(dt) {
  const y = [...players.values()].find((p) => p.seat === 2), yi = y ? y.inp : null; // yolcunun şoföre işareti: 1 sol, 2 sağ, 3 yavaş
  T.sig = 0; // yolcunun yol tarifi kapalı (şoför yolu görüyor)
  if (0) T.sig = yi ? yi.sg || ((yi.mx || 0) > 0.5 ? 1 : (yi.mx || 0) < -0.5 ? 2 : (yi.mz || 0) < -0.5 ? 3 : (yi.mz || 0) > 0.5 ? 4 : 0) : 0; // 1 sol, 2 sağ, 3 yavaş, 4 hızlan
  if (T.state === 'lobby') { T.v = 0; T.pax = T.paz = 0; return; }
  if (T.dus) return dususAdim(dt);
  if (T.state === 'run' && T.cd > 0) { T.cd -= dt; T.v = 0; T.pax = T.paz = 0; T.gas = T.br = 0; if (T.cd > 0) return; T.cd = 0; T.v = 8; say('yolaCiktiniz'); } // başlangıç geri sayımı: kamyon bekler
  T.t += dt; T.msgT -= dt; T.wipeT -= dt; T.rain = run0() && !HARITA && RAIN.some(([a, b]) => T.Z > a && T.Z < b) ? 1 : 0;
  const d = [...players.values()].find((p) => p.seat === 1), run = T.state === 'run';
  if (run && !(T.cd > 0)) { // süre puanları: sürüş (2/sn), yolculuk (1/sn), en uzun çarpmasız sürüş
    if (d && T.v > 2) { d.sure.surus += dt; d.sure.temiz += dt; d.sure.enTemiz = Math.max(d.sure.enTemiz, d.sure.temiz); puan(d, dt * 2); }
    const y = [...players.values()].find((p) => p.seat === 2); if (y) { y.sure.yolcu += dt; puan(y, dt); } }
  let si = d ? clamp(d.inp.mx || 0, -1, 1) : 0, gas = d && run ? Math.max(0, d.inp.mz || 0) : 0, br = d ? Math.max(0, -(d.inp.mz || 0)) : run ? 0 : 1;
  // kamyon kendi gider: polis kovalarken; kovalamaca bitince şoför koltuğa dönene dek (en çok 12 sn);
  // şoför koltuğu boşken de yayında (yayıncı kasada koşturur) ya da ayarlardan "kamyon kendi gitsin" açıksa
  T.autoT -= dt; const otoSofor = !d || !!d.yd, auto = run && (chase() || (T.autoT > 0 && !d) || otoSofor);
  // polis kovalarken kamyon kendi gider: yolu izler, engelden kaçar
  if (auto) { const ob = !HARITA && OBS.find((o) => !o.hit && o.z > T.Z + 3 && o.z < T.Z + 70), ky = HARITA && DKAYA.find((k) => k.z > T.Z - 8 && k.z < T.Z + 55), off = ob ? (ob.x - cx(ob.z) > 0 ? -3.6 : 3.6) : ky ? -Math.sign(ky.x) * 2.4 : 0;
    si = clamp((Math.atan2(cx(T.Z + 16) + off - T.X, 16) - T.th - T.phi) * 3, -1, 1); const vt = chase() ? 13 : d && d.yd ? TURBO_HIZ : 8; gas = T.v < vt ? 1 : 0; br = T.v > vt + 2 ? 0.6 : 0; }
  T.steer += (si - T.steer) * Math.min(1, dt * 3.5);
  let bias = 0, vmax = 20; for (let w = 0; w < 4; w++) if (T.flat[w]) { vmax -= 6; bias += Math.sign(WHEEL[w][0]) * 0.2 + Math.sin(T.t * 7) * 0.05; }
  if (run) { T.heat = clamp(T.heat + dt * (0.5 + gas * 1.1 + (HARITA ? Math.max(0, egim(T.Z)) * gas * 6 : 0)) * (1 + 0.6 * ilerleme()) * (T.ol.isi || 0), 0, 100); if (T.heat >= 70) T.isiUyari = true; if (T.isiUyari && T.heat < 40) { T.isiUyari = false; puan(T.sogutan, 30, 'su'); } if (T.heat >= 100 && !T.stall) { T.stall = true; say('motorStop'); } if (T.stall && T.heat < 55) { T.stall = false; say('motorCalisti'); } if (T.stall) gas = 0; }
  if (T.fuel <= 0) gas = 0; T.gas = gas; T.br = br;
  const off = HARITA ? Math.abs(T.X - cx(T.Z)) > DAG.yol && !(T.X < cx(T.Z) && cepGen(1, T.Z) > 1) : T.X - cx(T.Z) > 7 || T.X - cx(T.Z) < -(7 + cepGen(0, T.Z)); // tesis cebi asfalt: yavaşlatmaz
  const slow = T.v < 8.4; // ~30 km/s altı: kendi kendine neredeyse hiç yavaşlamaz, fren yumuşak
  let a = gas * 3.2 - br * (slow ? 2.5 : 7) - (slow ? 0.06 : 0.5 + T.v * 0.02) - (off ? (slow ? 1 : 5) : 0) - (T.v > vmax ? 4 : 0); if (!run) a = -6;
  const yokus = HARITA ? egim(T.Z) : 0; if (run) a -= 9.8 * yokus * 0.55; // dağ yolu: yokuşta kamyon zorlanır
  if (run && br > 0.5) a = Math.min(a, -2.5 * br); // fren basılıyken inişte de kamyon durabilsin
  const ov = T.v;
  // geri vites: kamyon durmuşken fren basılı tutulursa geri gider (en çok ~13 km/s); gaz ya da fren bırakılınca durur
  if (run && T.t >= 6 && !auto && (T.v < 0 || (T.v <= 0.3 && br > 0.5 && !gas))) {
    if (br > 0.5 && !gas) T.v = Math.max(-3.6, T.v - 2.4 * br * dt); else T.v = Math.min(0, T.v + (gas * 6 + 2) * dt);
    T.geri = T.v < -0.05 ? 1 : 0;
  } else { T.v = Math.max(0, T.v + a * dt); T.geri = 0; }
  if (run && T.t < 6) T.v = Math.max(T.v, 7);
  const LT = 5, omt = (T.v / LT) * Math.sin(T.phi), thc = T.th + T.phi; // dorse çekicinin peşinden gecikmeli döner
  const kar = HARITA ? karK(T.Z) * (1 - koyK(T.Z)) : 0; if (kar > 0.3 && !T.karUyari && run) { T.karUyari = true; say('karYol'); }
  const om = (T.steer + bias) * T.v * 0.05 * (12 / (12 + T.v)) * (1 - 0.45 * kar) + Math.sin(T.t * 1.9) * kar * 0.035 * Math.min(1, T.v / 6); // hız arttıkça direksiyon yumuşar; karda kamyon geç döner ve hafif kayar
  if (T.sonsuz && T.Z > DONGU) donguBasa();
  const oz = T.Z; T.X += (Math.sin(thc) * T.v - omt * Math.cos(T.th) * HZ) * dt; T.Z += (Math.cos(thc) * T.v + omt * Math.sin(T.th) * HZ) * dt; T.th += omt * dt; T.phi = clamp(T.phi + (om - omt) * dt, -0.7, 0.7);
  { const c = cx(T.Z), e = T.X - c; T.hitCd -= dt; // yol kenarı bariyerleri: kamyon dışarı çıkamaz, çarptıkça hasar alır
    // dağda: solda kaya duvarı (ormanda ağaçlar); sağda kesite göre uçurum (düşer), yamaç ya da orman (ağaçlara kadar sürülebilir)
    const ucurum = HARITA && kesit(T.Z).u > 0.5, lim = HARITA ? (e > 0 ? DAG.yol - 1.55 + solBanket(T.Z) : ucurum ? 1e9 : DAG.yol - 1.55 + sagBanket(T.Z)) : e > 0 ? BLIM : BLIM + cepGen(0, T.Z); // düz yolda sağda tesis cebine girilir
    if (ucurum && run && e < -(DAG.yol + 0.3 + sagBanket(T.Z))) { dususBasla(); return; } // uçurumdan yuvarlanır (birkaç saniye düşer)
    if (HARITA && run) { // kamyonun ucu ve sonu da kontrol edilir (virajda dorse ya da burun kayaya gömülmesin)
      const bas = [T.X + Math.sin(T.th) * HZ + Math.sin(T.th + T.phi) * 4.6, T.Z + Math.cos(T.th) * HZ + Math.cos(T.th + T.phi) * 4.6], son = [T.X + Math.sin(T.th) * ARKA, T.Z + Math.cos(T.th) * ARKA];
      for (const [px, pz] of [bas, son]) { const ep = px - cx(pz), sol = DAG.yol - 1.45 + solBanket(pz), sag = kesit(pz).u > 0.5 ? 1e9 : DAG.yol - 1.45 + sagBanket(pz);
        const it = ep > sol ? sol - ep : ep < -sag ? -sag - ep : 0;
        if (it) { T.X += it; T.v *= 0.985; if (Math.abs(it) > 0.25 && T.hitCd <= 0) { T.hitCd = 0.9; hasar(it < 0 ? 0 : 1, 4); jolt(Math.sign(it) * 1.1, 0); say(it < 0 && kesit(pz).o < 0.5 ? 'duvar' : 'agac'); } } }
      aynaDuvar(); }
    if (Math.abs(e) > lim) { const sd = Math.sign(e), rd = Math.atan2(cx(T.Z + 1) - cx(T.Z - 1), 2), hc = T.th + T.phi, lat = Math.max(0, Math.sin(hc - rd) * T.v * sd);
      T.X = c + sd * lim; if (sd * (hc - rd) > 0) T.phi -= (hc - rd) * 0.6; // bariyer boyunca sıyırır
      if (run && T.hitCd <= 0) { T.hitCd = 0.9; const c2 = [0, 1, 2, 3].filter((w) => Math.sign(SPOT[w][0]) === sd), w = c2[T.dmg[c2[0]] <= T.dmg[c2[1]] ? 0 : 1]; hasar(w, clamp(8 + lat * 4, 8, 28)); T.v *= 0.75; carpti(); jolt(sd * clamp(1.3 + lat * 0.35, 1.3, 3.1), 0); /* sert girişte yük daha çok savrulur */ say(HARITA ? (sd > 0 && kesit(T.Z).o < 0.5 ? 'duvar' : 'agac') : 'bariyer', w); if (Math.random() < 0.5) kenarKir(sd, rnd(ARKA, 0)); if (T.ol.lastik && Math.random() < 0.35) { const yan = [0, 1, 2, 3].filter((k) => !T.flat[k] && Math.sign(WHEEL[k][0]) === sd); if (yan.length) { const k = yan[(Math.random() * yan.length) | 0]; T.flat[k] = 1; say('lastikPat', k); } } /* bariyere sürtünen yandaki lastik patlayabilir */ for (const p of players.values()) if (!p.seat) for (let i = 0; i < 21; i += 3) p.Q[i] -= sd * 0.08; } } }
  T.pax = -T.v * omt * 0.75 + (off ? Math.sin(T.t * 23) * 3 : 0); T.paz = -((T.v - ov) / dt) * 0.6;
  if (HARITA) { T.pax += Math.sin(T.t * 13.7) * Math.sin(T.t * 4.1) * T.v * 0.14 * (1 - koyK(T.Z)); /* asfaltta sarsmaz */ T.paz -= 9.8 * yokus * 0.45; } // dağ: toprak yol sarsar, yokuş kasadakileri geriye iter
  if (!run) return;
  { // yakıt: eskisinin yarı hızında biter (2026-12-16); azaldıkça uyarı
    const once = T.fuel, harcama = (0.45 + gas * 0.75 + Math.max(0, HARITA ? egim(T.Z) : 0) * gas * 4) * YAKIT_CARPAN * zor();
    T.fuel = Math.max(0, T.fuel - dt * harcama);
    for (const e of [40, 25, 10]) if (once > e && T.fuel <= e) say('yakitAz', e);
  }
  engelAdim(); // seyircinin yola koyduğu engeller
  salAdim(dt); T.trCok = 0; // her adım binen yeniden yazar
  if (!HARITA) for (const o of OBS) if (!o.hit && o.z - T.Z > ARKA && o.z - T.Z < 5.6 && Math.abs(o.x - T.X) < (o.w || 1.5) + 1) { o.hit = true; jolt(0, 2.2); carpti(); if (Math.random() < 0.5) kenarKir(o.x > T.X ? 1 : -1, rnd(ARKA, 0)); if (o.gate) { T.v *= 0.3; hasar(o.x > T.X ? 0 : 1, 18); say('kapaliSerit'); } else { T.v *= 0.4; say('engel'); } for (const p of players.values()) if (!p.seat) for (let i = 2; i < 21; i += 3) p.Q[i] -= 0.1; }
  if (HARITA) dagTaslari(oz, auto);
  if (!HARITA) for (const b of BUMP) if (oz < b && T.Z >= b && Math.abs(T.X - cx(b)) < 7) {
    for (const p of players.values()) if (!p.seat) { if (T.v > BUMP_V) yarala(p, 6); for (let i = 1; i < 21; i += 3) p.Q[i] -= T.v > BUMP_V ? 0.14 : 0.05; } // hızlı tümsek: kasadakiler sarsılıp hırpalanır
    if (auto) {} else if (T.v > BUMP_V) { jolt((Math.random() < 0.5 ? -1 : 1) * 1.7, 0); const c = [0, 1, 2, 3].filter((w) => !T.flat[w]); if (c.length) { const w = c.includes(0) || c.includes(1) ? c.filter((w) => w < 2)[(Math.random() * c.filter((w) => w < 2).length) | 0] : c[0]; T.flat[w] = 1; say('tumsekPat', w); carpti(20); } }
  }
  // Kamyon kendi giderken (yayında hep öyle) taş/tümsek patlatmaz; onun yerine arada bir yolda çivi/cam lastiği patlatır.
  // Aynı anda en çok LASTIK_UST patlak olur; seyirci yardımcıları ya da beğeniler onarır.
  if (run && auto && T.ol.lastik && !T.geri) {
    T.nextFlat -= dt;
    if (T.nextFlat <= 0) {
      T.nextFlat = rnd(LASTIK_MIN, LASTIK_MAX);
      const saglam = [0, 1, 2, 3].filter((w) => !T.flat[w]);
      if (4 - saglam.length < LASTIK_UST) { const w = saglam[(Math.random() * saglam.length) | 0]; T.flat[w] = 1; say('tasPat', w); jolt((Math.random() < 0.5 ? -1 : 1) * 1.2, 0); }
    }
  }
  // elle sürüşte lastik yalnız bariyere çarpınca ya da tümsekten hızlı geçince patlar (aşağıda ve tümsek kodunda)
  if (T.egitim >= 0) {}
  else if (T.dmg[0] + T.dmg[1] + T.dmg[2] + T.dmg[3] >= 100) { T.state = 'over'; T.why = 'hurda'; }
  else if (T.Z >= T.hedef && T.egitim < 0) bitir();
  else if (T.t > 6 && Math.abs(T.v) < 0.4 && (T.durBek = T.br > 0.5 ? 0 : (T.durBek || 0) + dt) >= 2) { T.durT += dt; /* vites değiştirirken (fren basılı) ya da bir anlık sıfırda sayma başlamaz */ if (T.durT >= DUR_SURE) { T.state = 'over'; T.why = T.fuel <= 0 ? 'yakitBitti' : 'durdu'; } } // durunca 20 sn pay: tamir, erzak
  if (Math.abs(T.v) >= 0.4) T.durBek = 0;
  if (Math.abs(T.v) > 1.5) T.durT = 0;
  // tesis: kamyon tesisin önünde durunca satıcı arabası yanaşır (korkuluğun o yanı açılır); kalkınca gider
  { const cepte = T.state === 'run' && Math.abs(T.v) < 0.4 && T.t > 6 && T.X - cx(T.Z) < -(HARITA ? DAG.yol + 2.5 : 10.5) ? tesisYakin(HARITA, T.Z) : undefined; // kamyon cebin içinde durmuş olmalı
    if (cepte !== undefined && T.fuel < 100) { if (!T.benzinlik) say('benzinlik'); T.benzinlik = 1; T.fuel = Math.min(100, T.fuel + dt * 8); T.durT = 0; } else T.benzinlik = 0; // tesiste benzin alınır (durma sayacı işlemez)
    const t = T.ol.erzak ? cepte : undefined;
    if (t !== undefined && !DOK.on) { DOK.on = true; if (T.tesisSon !== t + (T.tur || 0) * 1e4) { T.tesisSon = t + (T.tur || 0) * 1e4; T.tesisKasa = 3; } say('saticiGeldi'); }
    else if (t === undefined && DOK.on) DOK.on = false;
    for (const k of KENAR) if (k.s < 0 && k.z1 > DOK.a[2] && k.z0 < DOK.b[2]) k.b.on = !k.kirik && !DOK.on; }
  // tokluk: zamanla azalır; bitince ekip halsizleşir (yavaş yürür)
  if (T.ol.erzak && T.state === 'run' && !(T.cd > 0)) { const once = T.tok; T.tok = Math.max(0, T.tok - dt * 0.4); for (const e of [50, 25, 0]) if (once > e && T.tok <= e) say(e ? 'acikti' : 'cokAc', e); }
  // rekor: yolda geçilince hemen güncellenir (ekranda canlı), 5 sn'de bir ve oyun bitince kaydedilir
  if (T.sonsuz && T.state === 'run' && toplam() > oyun.rekor) { if (!T.yeniRekor) say('ttRekor', oyun.rekor); oyun.rekor = Math.round(toplam()); T.yeniRekor = true; if (T.t - (T.rekorKayit || 0) > 5) { T.rekorKayit = T.t; rekorKaydet(); } }
  if (T.state === 'over' && T.sonsuz && !T.rekorBak) { // sonsuz yol bitti: rekor kaydı
    T.rekorBak = true; if (T.yeniRekor) rekorKaydet();
  }
}
// ---------- seyircinin yola koyduğu engeller ----------
// Seyirci yorumla ("engel") kamyonun önüne, gittiği şeride bir engel koyar (yan durmuş araba ve koniler, üstünde adı).
// Kendi giden kamyon engelden kaçmaz: çarpınca sert yavaşlar, sarsılır. Şoför direksiyonla kaçabilir.
export const ENGEL_ILERI = 60, ENGEL_EN = 3; // kamyonun kaç m önüne konur; yarı genişlik (m)
const YAKIT_CARPAN = 0.75; // yakıt harcaması çarpanı (1 eski hız; 2026-12-18: 0,5'ten 1,5 katı)
export function engelKoy(nick) {
  if (T.state !== 'run' || HARITA || T.engel.length >= 3) return false;
  const z = T.Z + ENGEL_ILERI, x = cx(z) + clamp(T.X - cx(T.Z), -5, 5); // kamyonun şu anki şeridinde
  T.engel.push({ x, z, nick, hit: false });
  return true;
}
function engelAdim() {
  for (const e of T.engel) {
    if (e.hit || e.z - T.Z > 5.6 || e.z - T.Z < ARKA) continue;
    if (Math.abs(e.x - T.X) > ENGEL_EN + 1.2) continue;
    e.hit = true; T.v *= 0.3; hasar(e.x > T.X ? 0 : 1, 6); jolt(0, 2.2); carpti();
    for (const p of players.values()) if (!p.seat) for (let i = 2; i < 21; i += 3) p.Q[i] -= 0.1;
    say('ttEngelCarpti', e.nick);
  }
  T.engel = T.engel.filter((e) => e.z > T.Z - 30); // geride kalan engel kalkar
}
// Sonsuz yol: kamyon 2300 m'yi geçince 2000 m geri alınır. Yol aynı olduğu için kimse fark etmez; yoldaki yağ,
// polis noktaları ve çarpılmış engeller de yeni yerlerine taşınır.
function donguBasa() {
  T.Z -= PER; T.tur = (T.tur || 0) + 1;
  for (const o of OIL) o[1] -= PER;
  for (const e of T.engel) e.z -= PER;
  for (const o of OBS) if (o.es === undefined) o.hit = false; // yeni tur: engeller yerinde
  for (const o of OBS) if (o.es !== undefined) { OBS[o.es].hit = o.hit; o.hit = false; } // az önce çarpılan kopya, aslında da çarpılmış kalsın
  const S = PC; S.used = S.used || []; const son = S.used[POLZ.length - 1]; S.used = []; if (son) S.used[0] = 1; // son polis noktası = ilkinin kopyası
}
// Aşama bitti: yıldız, ödül puanı, sonraki aşamanın kilidi
export function bitir() {
  const kalan = CR.filter((c) => !c.lost).length, can = 100 - T.dmg.reduce((a, b) => a + b, 0);
  T.state = 'win'; T.why = 'hedef|' + kalan; T.yildiz = 1 + (kalan === CR.length ? 1 : 0) + (can >= 50 ? 1 : 0);
  for (const p of players.values()) if (!p.bot && !p.yd) p.puan += 100 + kalan * 25;
  if (T.lv >= 1 && T.lv + 1 > oyun.acik && T.lv + 1 < NORMAL) { oyun.acik = T.lv + 1; try { localStorage.setItem('kk-acik', oyun.acik); } catch (e) {} }
  oyun.lv = SONSUZ;
}
export function startGame(lv = oyun.lv) {
  resetGame(); const a = ASAMA[lv]; haritaSec(a.dag ? 1 : 0); Object.assign(T, { state: 'run', v: 0, cd: 5, lv, hedef: a.m, sonsuz: !!a.sonsuz, tur: 0, sonPolis: -999, dus: null, karUyari: false, durT: 0, durBek: 0, tok: 100, erzak: { muz: 4, portakal: 3, et: 2 }, izg: [], tesisKasa: 0, tesisSon: -1, izgara: 0, rekorBak: false, yeniRekor: false, rekorKayit: 0, ol: a.olay, egitim: a.egitim ? 0 : -1, egT: 0, autoT: a.egitim ? 1e9 : 0 });
  for (const p of players.values()) Object.assign(p, { puan: 0, ist: {}, sure: { surus: 0, yolcu: 0, temiz: 0, enTemiz: 0 } });
}
export function resetGame() {
  Object.assign(T, { X: 0, Z: 0, th: 0, v: 0, steer: 0, fuel: 100, flat: [0, 0, 0, 0], rep: [0, 0, 0, 0], state: 'lobby', t: 0, cd: 0, dmg: [0, 0, 0, 0], hitCd: 0, phi: 0, oilCd: 0, autoT: 0, heat: 0, stall: false, rain: 0, wipeT: 0, nFire: rnd(40, 55), nBot: rnd(50, 65), isiUyari: false, sogutan: null, yildiz: 0, egitim: -1, egT: 0, ol: {}, ej: [0, 0, 0], ejT: [0, 0, 0], nextFlat: rnd(25, 40), msg: '', msgT: 0, why: '', sig: 0, sonPolis: undefined, rekorKayit: 0 }); // T.t sıfırlanır: ona göre tutulan zamanlar da
  Object.assign(TKS, { st: 0, z: -50, valve: 0, vp: 0 }); NZ.holder = null; NZ.dock = false; AH.holder = null; AH.p = AIR.slice(); DH.holder = null; DH.p = DRL.slice(); Object.assign(PC, { st: 0, z: -45, hp: 100, slip: 0, used: [], geri: 0, darbe: 0 }); OIL.length = 0; if (BOT) { players.delete(BOT.id); BOT = null; } FIRE.on = false; EX.holder = null; EX.p = EXT.slice(); for (const c of CR) Object.assign(c, { x: c.x0, z: c.z0, vx: 0, vz: 0, lift: 0, lost: false }); for (const p of players.values()) { p.seatT = 0; p.seatCd = 0; p.tahta = 0; p.cakT = 0; } for (const k of KENAR) { k.kirik = false; k.b.on = true; } for (const k of DKAYA) k.vurdu = 0; T.dus = null; DOK.on = false; T.engel = []; T.benzinlik = 0; T.durT = 0; T.tok = 100; T.erzak = { muz: 4, portakal: 3, et: 2 }; T.izg = []; for (const p of players.values()) { p.kasa = 0; p.elde = ''; p.sez = 0; p.izgT = 0; p.kalkS = 0; p.can = 100; } for (const o of OBS) o.hit = false;
}
export function simStep(dt) { stepAir(dt);
  cpc = Math.cos(T.phi); cps = Math.sin(T.phi);
  stepTruck(dt); stepTanker(dt); stepPolice(dt); stepExtras(dt);
  const L = [...players.values()]; for (const p of L) stepPlayer(p, dt);
  // lobide karakter seçimi: istenen karakter boştaysa verilir (aynı karakteri iki kişi alamaz)
  if (T.state === 'lobby') for (const p of L) { const k = p.inp && p.inp.kr; if (p.bot || !(k >= 0 && k < 4) || k === p.ci || L.some((q) => q !== p && !q.bot && q.ci === k)) continue; p.ci = k; }
  for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const p = L[a], q = L[b]; if (p.seat || q.seat || p.dead > 0 || q.dead > 0) continue; for (const k of [0, 1]) { const i = k * 3, dx = q.P[i] - p.P[i], dy = q.P[i + 1] - p.P[i + 1], dz = q.P[i + 2] - p.P[i + 2], d = Math.hypot(dx, dy, dz) || 1e-6; if (d < 0.56) { const s = ((0.56 - d) / d) * 0.5; p.P[i] -= dx * s; p.P[i + 2] -= dz * s; q.P[i] += dx * s; q.P[i + 2] += dz * s; } } }
}
function rekorKaydet() { try { localStorage.setItem('kk-rekor', oyun.rekor); } catch (e) {} }
export const r2 = (v) => Math.round(v * 100) / 100;
export const snap = () => ({ t: 's', T: { tt: T.tt && T.tt.on ? [Math.floor(T.tt.kalp), T.tt.esik, T.tt.akis.map((a) => a.slice(0, 3)), T.tt.gul, T.tt.sez, T.tt.bela, Math.ceil(T.tt.belaT), T.tt.balon, T.tt.guvenli ? 1 : 0] : 0, lv: T.state === 'lobby' ? oyun.lv : T.lv, ac: oyun.acik, hd: T.hedef, gr: T.geri ? 1 : 0, tk: T.ol.erzak ? Math.round(T.tok) : -1, ez: [T.erzak.muz, T.erzak.portakal, T.erzak.et], iz2: T.izg.map((s) => Math.round(s.t)), dr: T.durT > 0 && T.state === 'run' ? Math.ceil(DUR_SURE - T.durT) : 0, dk: DOK.on ? 1 : 0, tks: T.tesisKasa, iz: T.izgara > 0 ? 1 : 0, pm: T.pompaT > 0 ? 1 : 0, hr: HARITA, du: T.dus ? [r2(T.dus.y), r2(T.dus.r)] : 0, kl: r2(T.kolT || 0), kk: KENAR.map((k) => (k.kirik ? 1 : 0)).join(''), sn: T.sonsuz ? 1 : 0, tp: Math.round(toplam()), rk: oyun.rekor, yr: T.yeniRekor ? 1 : 0, yz: T.yildiz, eg: T.egitim, X: T.X, Z: T.Z, th: T.th, v: T.v, st: T.steer, f: T.fuel, fl: T.flat, rp: T.rep, dm: T.dmg.map(Math.ceil), ph: Math.round(T.phi * 1000) / 1000, ht: Math.round(T.heat), sl: T.stall ? 1 : 0, rn: T.rain, wp: T.wipeT > 0 ? 1 : 0, ej: T.ej, s: T.state, cd: Math.ceil(T.cd || 0), m: T.msgT > 0 ? T.msg : '', g: T.gas, b: T.br, why: T.why, sg: T.sig, oh: OBS.map((o, i) => (o.hit ? i : -1)).filter((i) => i >= 0), sa: T.salA.map(r2), tr: T.tramp && T.tt && T.tt.on ? [1, r2(T.trCok)] : 0, en: T.engel.map((e) => [r2(e.x), r2(e.z), e.nick, e.hit ? 1 : 0]) }, k: [TKS.st, TKS.x, TKS.z, TKS.valve > 0 ? 1 : 0, TKS.vp], n: [NZ.p[0], NZ.p[1], NZ.p[2], NZ.dock ? 1 : 0], a: [r2(AH.p[0]), r2(AH.p[1]), r2(AH.p[2]), AH.holder ? 1 : 0], d: [r2(DH.p[0]), r2(DH.p[1]), r2(DH.p[2]), DH.holder ? 1 : 0], q: [PC.st, r2(PC.x), r2(PC.z), Math.max(0, Math.ceil(PC.hp)), PC.slip > 0 ? 1 : 0, PC.used.slice(), T.oilCd > 0 ? Math.ceil(T.oilCd) : 0, r2(PC.darbe || 0)], ol: OIL, cr: CR.map((c) => (c.lost ? 0 : [r2(c.x), r2(c.z), r2(c.lift || 0)])), fr: FIRE.on ? [FIRE.x, FIRE.z, Math.ceil(FIRE.hp)] : 0, x: [r2(EX.p[0]), r2(EX.p[1]), r2(EX.p[2]), EX.holder ? 1 : 0], p: [...players.values()].map((p) => ({ pu: Math.round(p.puan || 0), ...(T.state === 'over' || T.state === 'win' ? { ist: { ...p.ist, surus: Math.round(p.sure.surus), yolcu: Math.round(p.sure.yolcu), temiz: Math.round(p.sure.enTemiz) } } : {}), bt: p.bot ? 1 : 0, ...(p.yd ? { yd: 1, is: p.is || '', gs: Math.ceil(p.gorevT || 0), cs: p.cins || '' } : {}), id: p.id, n: p.name, c: p.ci, s: p.seat, st: p.seat ? Math.max(0, Math.ceil(SEAT_T - p.seatT)) : 0, y: r2(p.yaw), d: p.dead > 0 ? 1 : 0, h: (p.pin[0] ? 1 : 0) | (p.pin[1] ? 2 : 0), th: p.tahta ? 1 : 0, cn: Math.round(p.can ?? 100), kz: p.kasa ? 1 : 0, sz: p.sez || 0, sl: p.sal || 0, tj: p.tr ? 1 : 0, ed: p.elde || '', ig: 0, ck: r2((p.cakT || 0) / CAK_SURE), ...(p.cakK ? { ke: KENAR.indexOf(p.cakK) } : {}), P: Array.from(p.P, r2) })) });
