// Çizim döngüsü ve ekran yazıları: oda sahibinden gelen durumu (V) ekrana yansıtır.
import * as THREE from 'three';
import { DIL, L, mesaj, mesajKod } from './dil.js';
import { net, ui } from './state.js';
import { SEZ, BOY, $, ASAMA, BUMP, BUMP_V, COL, DOK, TESIS, zeminY, DAG, dagSag, dagSol, DKAYA, DTAS, DTBOLGE, GATE, HARITA, HZ, KENAR, LEN, POLZ, WHEEL, cx, egim, haritaSec, yH } from './world.js';
import { PISME, YANMA, POMPA, POMPA_SAP, BARBEKU, DEPO, KOL_T, RAD, SPOT, TAHTA, TEZGAH, asamaSec } from './sim.js';
import { barbeku, izgaraEt, koz, satici, saticiKasa, pompaKol, vites, aynaKam, aynaM, aynaRT, ibreHiz, ibreIsi, kabinIc, kabinSus, SIS, dagG, dagKur, haritaIsik, kirikM, tahtaRenk, telsizM, yagKolu } from './scene.js';
import { BG, CG, GRAY, M, SG, SKY, UP, add, airA, airHose, airTip, bitis, cabG, cabIn, cam, cam2, crM, dmgDent, dmgMark, dmgTag, drA, drBit, drCable, drill, exM, fireG, flames, fogS, glass, hoseMat, hpTag, koltuk, marks, needle, nozzle, obsMesh, oilM, pedB, pedG, pivot, pol, polL, polPark, rainP, ren, scene, steam, swheel, tanker, truck, v1, v2, valve, wheels, world } from './scene.js';
import { BACA } from './detail.js';
import { makeRig, poseRig } from './rig.js';
import { drawBar, limbV, playerMesh, pm, qY } from './bar.js';
import { sfx, sm } from './audio.js';
import { TOUCH, cnt, hostStart, joy, key, tb } from './input.js';

export let rainK = 0; export let hose = null;
const RK = new THREE.Vector3(); // iskeletin çizilen kalça noktası
const RH = { lh: new THREE.Vector3(), rh: new THREE.Vector3(), lf: new THREE.Vector3(), rf: new THREE.Vector3() }; // iskelet hedefleri: eller ve ayaklar
const duman = Array.from({ length: 14 }, () => { const m = add(scene, SG, new THREE.MeshBasicMaterial({ color: 0x4a4a4e, transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, 0, 0.15); m.visible = false; return m; });
// oyuncunun başının üstündeki isim
function isimEtiketi(ad, renk) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = '900 36px system-ui,Arial'; { const w = g.measureText(ad).width; if (w > 236) g.font = '900 ' + Math.floor((36 * 236) / w) + 'px system-ui,Arial'; } /* uzun ad sığsın */ g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText(ad, 128, 34); g.fillStyle = renk; g.fillText(ad, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false })); s.scale.set(1.5, 0.375, 1); s.renderOrder = 6; return s; }
// başın üstündeki yazı: haydut, seyirci yardımcısı (hediye atanın adı ve yaptığı iş) ya da oyuncunun adı
const etiketYazi = (p) => (p.bt ? (p.n && p.n !== 'HAYDUT' ? '🥷 ' + p.n : L('haydutAd')) : p.yd ? (p.n ? '🎁 ' + p.n + (p.is ? ' ' + p.is : '') : '') : p.n);
const etiketRenk = (p) => (p.bt ? '#ff5a5f' : p.yd ? (p.n ? '#ff5c8a' : '#8fe9ff') : '#' + COL[p.c % 4].toString(16).padStart(6, '0'));
// TikTok yayın kipi: bela çıkınca üst ortada uyarı (kim çıkardı, beğeni ya da takiple nasıl biter, beğeni çubuğu).
// Benzin %50 altına inince beğeni çağrısı. Sorun yokken tek satırlık ipucu döner. Hediyeler ekranda anlatılmaz.
let ttIz = '';
function ttUyarilar(V) {
  const t = V.T, [kalp, esik, , , , bela = ['', '', '']] = t.tt, u = [], fiil = L('ttc_kurtar');
  if (t.s !== 'run') return u;
  const kurtar = (tur, baslik, kim) => u.push({ tur, baslik, kim, eylem: L('ttc_kurtarE', fiil[tur]), dolu: kalp / esik });
  if (V.fr) kurtar('yangin', L('ttc_yangin'), bela[0]);
  if (V.p.some((p) => p.bt && !p.d)) kurtar('haydut', L('ttc_haydut'), bela[2]);
  if (V.q[0] === 1 || V.q[0] === 2) kurtar('polis', L('ttc_polis'), bela[1]);
  if (t.f < 50) u.push({ tur: 'benzin', baslik: L('ttc_benzin', Math.max(0, Math.round(t.f))), eylem: L('ttc_benzinE') });
  return u.slice(0, 2);
}
function ttCiz(V) {
  const t = V.T.tt, el = $('tt'), acik = !!t && V.T.s !== 'lobby';
  document.body.classList.toggle('yayin', acik && V.T.s === 'run'); // yayın düzeni yalnız oyun sürerken (sonuç tablosu yerinde kalsın)
  if (!acik) { if (ttIz) { ttIz = ''; el.style.display = 'none'; } return; }
  const sez = t[4], belaT = t[6] || 0, kac = (s) => String(s).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';'); // seyirci adları HTML olarak yorumlanmasın
  const uyari = ttUyarilar(V);
  let h = '';
  for (const c of uyari) {
    const kim = c.kim ? ` <small>${L('ttc_kim', kac(c.kim))}</small>` : '';
    const bar = c.dolu === undefined ? '' : `<i><b style="width:${Math.round(Math.min(1, c.dolu) * 100)}%"></b></i>`;
    h += `<div class="cagri ${c.tur}"><div class="bas">${c.baslik}${kim}</div><div class="ey">${c.eylem}</div>${bar}</div>`;
  }
  if (!uyari.length) { // sorun yok: ipucu 7 sn'de bir değişir; bela ipucunda bekleme süresi
    const ip = L('ttc_ipucu'), i = Math.floor(performance.now() / 7000) % ip.length;
    h += `<div class="ipucu">${ip[i]}${i === 0 && belaT > 0 ? L('ttc_bekle', belaT) : ''}</div>`;
  }
  if (sez) h += `<div class="ipucu">${L('ttSezDurum', kac(sez[0]), sez[1], sez[2].map(kac).join(', '), sez[3])}</div>`;
  if (h !== ttIz) { ttIz = h; el.innerHTML = h; el.style.display = 'block'; }
}
// polis aracı darbe alınca: yaylar çöker, burnu dalar, sarsılır, kıvılcım saçar; hasarlıysa kaputtan duman tüter
const kivilcim = Array.from({ length: 14 }, () => { const m = add(scene, SG, new THREE.MeshBasicMaterial({ color: 0xffd23f }), 0, 0, 0, 0.05); m.visible = false; return m; });
const polDuman = Array.from({ length: 16 }, () => { const m = add(scene, SG, new THREE.MeshBasicMaterial({ color: 0x55575c, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0, 0.2); m.visible = false; return m; });
const pd = { son: 0, acc: 0, i: 0 };
function polDarbe(qs, qd, hp, dt) {
  pol.scale.set(1, 1 - 0.18 * qd, 1); pol.rotation.x = 0.14 * qd; pol.rotation.z = Math.sin(performance.now() / 35) * 0.06 * qd; pol.position.y = -0.08 * qd;
  if (qd > pd.son + 0.5) for (const k of kivilcim) { k.visible = true; k.userData = { t: 0, v: new THREE.Vector3((Math.random() - 0.5) * 6, 3 + Math.random() * 3, (Math.random() - 0.5) * 6) }; k.position.set(pol.position.x + (Math.random() - 0.5) * 1.2, 1.95, pol.position.z + (Math.random() - 0.5) * 1.6); }
  pd.son = qd;
  for (const k of kivilcim) if (k.visible) { const u = k.userData; u.t += dt; if (u.t > 0.5) { k.visible = false; continue; } u.v.y -= 14 * dt; k.position.addScaledVector(u.v, dt); }
  pd.acc += pol.visible && qs === 2 && hp < 70 ? dt * (70 - hp) * 0.25 : 0;
  while (pd.acc > 1) { pd.acc -= 1; const m = polDuman[pd.i++ % polDuman.length]; m.visible = true; m.userData.t = 0; m.position.set(pol.position.x + (Math.random() - 0.5) * 0.6, 1.3, pol.position.z + 1.5); m.material.color.setHex(hp < 35 ? 0x26272a : 0x6a6c70); }
  for (const m of polDuman) if (m.visible) { const u = (m.userData.t += dt) / 1.1; if (u >= 1) { m.visible = false; continue; } m.position.y += dt * 1.8; m.position.z -= dt * 6; m.scale.setScalar(0.2 + u * 0.7); m.material.opacity = 0.5 * (1 - u); }
}
// eylem yerleri: yanıp sönen işaretler (radyatör, yağ varili, tanker vanası)
const isaretMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false });
const radIsaret = add(cabIn, CG, isaretMat(0x3fa7ff), RAD[0], 1.33, RAD[2], 0.55, 0.03, 0.55), depoIsaret = add(truck, CG, isaretMat(0x7bd389), DEPO[0] - 0.05, 1.32, DEPO[2] + 0.6, 0.5, 0.03, 0.5), izgIsaret = add(truck, CG, isaretMat(0xff8a3d), BARBEKU[0] - 0.55, 1.32, BARBEKU[2], 0.45, 0.03, 0.45), vanaIsaret = add(tanker, CG, isaretMat(0xff5a5f), 0, 2.03, -2, 0.6, 0.03, 0.6);
// dağda yoldan çıkınca kamyon zeminin eğimini izler (yamaçta hafifçe alçalır)
const yanY = () => { if (!HARITA) return 0; const e = cT.X - cx(cT.Z); return e > DAG.yol ? dagSol(cT.Z, e - DAG.yol) : e < -DAG.yol ? Math.max(-1.2, dagSag(cT.Z, -e - DAG.yol)) : 0; };
let aynaSira = 0;
// Levye: karakterin sağ el kemiğine takılır, yumruğun içinden geçer (parmaklara ve avuca dik), ucu ileri bakar.
const LEVYE_M = M(0x8e1d1d), LEVYE_C = M(0x5d6670);
function levyeTak(r) {
  const e = r.el && r.el[1], el = r.B.RightHand; if (!e) return;
  const g = new THREE.Group(), boy = 0.78; // model biriminde (oyunda BOY ile küçülür)
  add(g, CG, LEVYE_M, 0, boy * 0.3, 0, 0.032, boy, 0.032); // gövde (tutulan yer alttan çeyrek)
  const kanca = add(g, CG, LEVYE_C, 0.045, boy * 0.8 + 0.02, 0, 0.03, 0.16, 0.03); kanca.rotation.z = -0.9; // üst uç: kanca
  add(g, BG, LEVYE_C, -0.02, -boy * 0.2 - 0.01, 0, 0.07, 0.05, 0.025).rotation.z = 0.5; // alt uç: yassı pençe
  const eksen = new THREE.Vector3().crossVectors(e.parmak, e.avuc).normalize();
  r.root.updateMatrixWorld(true);
  const ileri = new THREE.Vector3(0, 0, 1).applyQuaternion(el.getWorldQuaternion(new THREE.Quaternion()).invert());
  if (eksen.dot(ileri) < 0) eksen.negate();
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), eksen);
  g.position.copy(e.parmak).multiplyScalar((e.uzun / (r.s || 1)) * 0.75).addScaledVector(e.avuc, 0.03);
  el.add(g); r.levye = g;
}
// Kan: sıçrayan damlalar (yer çekimiyle) ve düştükleri yerde solan lekeler.
const KAN_M = new THREE.MeshLambertMaterial({ color: 0xa3121b }), damla = [], leke = [];
for (let i = 0; i < 48; i++) { const m = add(scene, BG, KAN_M, 0, -50, 0, 0.05, 0.05, 0.05); m.visible = false; damla.push({ m, v: new THREE.Vector3(), t: 9 }); }
for (let i = 0; i < 16; i++) { const m = add(scene, new THREE.CircleGeometry(0.16, 10), new THREE.MeshBasicMaterial({ color: 0x8a0f17, transparent: true, depthWrite: false }), 0, -50, 0); m.rotation.x = -Math.PI / 2; m.visible = false; leke.push({ m, t: 99 }); }
let kanSon = 0, damlaI = 0, lekeI = 0;
function kanCiz(kn, dt) {
  for (const k of kn || []) {
    if (k[0] <= kanSon) continue; kanSon = k[0];
    if (!ui.kan) continue;
    for (let i = 0; i < 12; i++) { const d = damla[damlaI++ % damla.length]; d.t = 0; d.yer = k[6]; d.m.position.set(k[1], k[2], k[3]); d.m.visible = true;
      d.v.set(k[4] * 1.8 + (Math.random() - 0.5) * 2.2, 1.2 + Math.random() * 2.2, k[5] * 1.8 + (Math.random() - 0.5) * 2.2); d.m.scale.setScalar(0.05 * (0.5 + Math.random() * 0.9)); }
    const l = leke[lekeI++ % leke.length]; l.t = 0; l.m.position.set(k[1] + k[4] * 0.3, k[6] + 0.015, k[3] + k[5] * 0.3); l.m.scale.setScalar(0.7 + Math.random() * 0.6); l.m.rotation.z = Math.random() * 6; l.m.visible = true;
  }
  for (const d of damla) { if (!d.m.visible) continue; d.t += dt; d.v.y -= 14 * dt; d.m.position.addScaledVector(d.v, dt); if (d.m.position.y < d.yer || d.t > 1.2) d.m.visible = false; }
  for (const l of leke) { if (!l.m.visible) continue; l.t += dt; l.m.material.opacity = 0.85 * Math.min(1, (9 - l.t) / 2); if (l.t < 0.25) l.m.scale.multiplyScalar(1 + dt * 2); if (l.t > 9) l.m.visible = false; } // leke yayılır, 7 sn sonra solar
}
// Kamera ile bakılan nokta arasındaki çizgi zeminin (kaya, yamaç) altına giriyorsa kamera yükseltilir.
const ZK = new THREE.Vector3(), ZH = new THREE.Vector3();
function zeminUstu(kam, hedef) {
  pivot.updateMatrixWorld(true); let yuksel = 0;
  for (let i = 1; i <= 12; i++) { const u = i / 12; ZK.copy(hedef).lerp(kam, u); world.worldToLocal(ZK); const eksik = zeminY(ZK.x, ZK.z) + 1.6 - ZK.y; if (eksik > 0) yuksel = Math.max(yuksel, eksik / u); }
  if (yuksel <= 0) return; ZK.copy(kam); world.worldToLocal(ZK); ZK.y += Math.min(yuksel, 40); world.localToWorld(ZK); kam.copy(ZK);
}
// uzak kamerayı hedefin (kamyonun) çevresinde döndürür: fareyle sağa sola (orbY), yukarı aşağı (orbP)
function orbit() { if (!ui.orbY && !ui.orbP) return; v1.sub(v2); const u = Math.hypot(v1.x, v1.z), el = Math.max(0.12, Math.min(1.35, Math.atan2(v1.y, u) + ui.orbP)), R = v1.length(); v1.set(0, Math.sin(el) * R, -Math.cos(el) * R).applyAxisAngle(UP, ui.orbY).add(v2); }
const DUS = { z: 0, p: new THREE.Vector3() }, EV = new THREE.Vector3(), EY = { tut: 0 }, GOZ = { p: new THREE.Vector3(), hedef: new THREE.Vector3(), ilk: true };
// Yangın tüpü: tutan kişi yangının yanındayken tüpün ağzından yangına doğru köpük fışkırır
const KOPUK = Array.from({ length: 48 }, () => { const m = add(scene, SG, new THREE.MeshBasicMaterial({ color: 0xf2f6ff, transparent: true, depthWrite: false }), 0, -9, 0, 0.06); m.visible = false; m.userData = { t: 1, v: new THREE.Vector3() }; return m; });
let kopukSira = 0, kopukBirikim = 0;
function tupKopuk(V, dt) {
  const fr = V.fr, x = V.x, sikiyor = fr && x[3] && Math.hypot(x[0] - fr[0], x[2] - fr[1]) < 1.8;
  if (sikiyor) {
    kopukBirikim += dt * 70; // saniyede ~70 parça
    while (kopukBirikim >= 1) { kopukBirikim -= 1;
      const m = KOPUK[kopukSira++ % KOPUK.length], u = m.userData; u.t = 0;
      m.position.set(x[0], x[1] + 0.25, x[2]); // tüpün ağzı
      u.v.set(fr[0] - x[0], 0.9 - x[1] - 0.25 + 1.3, fr[1] - x[2]).normalize().multiplyScalar(4.2).add(new THREE.Vector3((Math.random() - 0.5) * 1.4, (Math.random() - 0.3) * 1.2, (Math.random() - 0.5) * 1.4));
      m.visible = true; }
  }
  for (const m of KOPUK) { const u = m.userData; if (!m.visible) continue; u.t += dt / 0.45; if (u.t >= 1) { m.visible = false; continue; }
    m.position.addScaledVector(u.v, dt); u.v.y -= dt * 3; m.scale.setScalar(0.07 + u.t * 0.3); m.material.opacity = 0.9 * (1 - u.t); }
}
// ---------- aşama seçimi, eğitim, puan, final ----------
function asamaPanel(t, V) {
  const el = $('asama'), goster = t.s === 'lobby';
  if (!goster) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
  const iz = [t.lv, t.ac, t.rk, net.isHost, DIL, V.p.map((p) => p.id + ':' + p.c).join()].join(); if (el.dataset.iz === iz && el.style.display === 'block') return; el.dataset.iz = iz; el.style.display = 'block';
  // karakter seçimi: herkes kendi karakterini seçer, başkasının aldığı seçilemez
  let h = `<div class="baslik">${L('karakterSec')}</div><div class="kutular karakterler">`;
  for (let c = 0; c < 4; c++) {
    const sahip = V.p.find((p) => !p.bt && !p.yd && p.c === c), ben = sahip && sahip.id === net.myId, renk = '#' + COL[c].toString(16).padStart(6, '0');
    h += `<button data-kr="${c}" class="${ben ? 'secili' : ''}" ${sahip && !ben ? 'disabled' : ''} style="border-color:${renk}${ben ? ';background:' + renk + '55' : ''}"><b style="color:${renk}">●</b><span>${sahip ? sahip.n + (ben ? ' ✓' : '') : L('bos')}</span></button>`;
  }
  h += `</div><div class="baslik">${L(net.isHost ? 'asamaSec' : 'sadeceSahip')}</div><div class="kutular">`;
  ASAMA.forEach((a, i) => { const kilit = i > t.ac && !a.sonsuz && !a.dag; /* sonsuz ve dağ yolu hep açık */ h += `<button data-lv="${i}" class="${i === t.lv ? 'secili' : ''}${kilit ? ' kilitli' : ''}${a.sonsuz || a.dag ? ' sonsuz' : ''}" ${!net.isHost || kilit ? 'disabled' : ''}><b>${a.sonsuz ? '∞' : a.dag ? '⛰' : i || '🎓'}</b><span>${kilit ? '🔒' : a.dag ? L('dagKisa') : a.sonsuz ? L('sonsuzKisa') + (t.rk ? '<br><small>' + L('rekor', t.rk) + '</small>' : '') : i ? a.m + ' m' : L('egitimKisa')}</span></button>`; });
  h += '</div>' + (t.ac <= 1 ? `<div class="ipucu">${L('ilkKez')}</div>` : '') + (net.isHost ? `<button class="basla">${L('basla')}</button>` : '');
  el.innerHTML = h;
  for (const b of el.querySelectorAll('button[data-lv]')) b.onclick = () => asamaSec(+b.dataset.lv);
  for (const b of el.querySelectorAll('button[data-kr]')) b.onclick = () => { ui.karakter = +b.dataset.kr; try { localStorage.setItem('kk-karakter', b.dataset.kr); } catch (e) {} };
  const bb = el.querySelector('.basla'); if (bb) bb.onclick = () => hostStart();
}
// Yolcunun telsizi: T ile açılır; ekrandaki 3 haneli frekans 1-4 tuşlarıyla girilince tanker çağrılır.
// Yolcu değilse T eskisi gibi çağrı gönderir (oda sahibi "yalnız yolcu çağırabilir" der).
const TZ = { acik: false, kod: '', girilen: '', kapanT: 0 };
// ---------- erzak kutusu ----------
// Depoya yakınken F (ya da dokunmatikte KULLAN) kutuyu açar: ürünler sayılarıyla görünür, tıklanan (ya da 1-3) ele geçer.
// Seçim oda sahibine girdiyle gider (ui.erzakAl, her seçimde artan numarayla).
const EZ = { acik: false, f: false, n: 0, imza: '', sonEd: '' };
const URUN = [['muz', '🍌'], ['portakal', '🍊'], ['et', '🥩']];
const izgaraYakin = (mp) => { const dI = Math.hypot(mp[3] - BARBEKU[0], mp[5] - BARBEKU[2]), dD = Math.hypot(mp[3] - DEPO[0], mp[5] - DEPO[2]); return dI < 1.4 && dI < dD; };
function erzakKapat() { EZ.acik = false; EZ.imza = ''; $('erzakPen').style.display = 'none'; }
function erzakSec(k) { ui.erzakAl = ++EZ.n + ':' + k; erzakKapat(); }
addEventListener('keydown', (e) => { if (EZ.acik && e.code === 'Escape') { e.stopPropagation(); erzakKapat(); } }, true);
function erzakPenceresi(t, me, mp) {
  const kenar = ui.fBasti || (!!tb.u && !EZ.f); ui.fBasti = false; EZ.f = !!tb.u; // klavyede basış olayı, dokunmatikte KULLAN tuşunun inişi
  const dD = mp ? Math.hypot(mp[3] - DEPO[0], mp[5] - DEPO[2]) : 99;
  const eldeVardi = EZ.sonEd; EZ.sonEd = me ? me.ed : ''; // F ile yenen yiyecek oda sahibinde aynı karede gider: o basış kutuyu açmasın
  const acilir = t.s === 'run' && t.tk >= 0 && me && !me.s && !me.ed && !eldeVardi && !me.kz && dD < 1.3 && !(izgaraYakin(mp) && (t.iz2 || []).length); // ızgarada et varken ve ızgaraya daha yakınken F eti alır
  if (kenar) { if (EZ.acik) { erzakKapat(); return; } if (acilir) { EZ.acik = true; if (document.pointerLockElement) document.exitPointerLock(); } }
  if (!EZ.acik) { ui.rakam = 0; return; }
  if (!me || dD > 1.8 || me.ed || me.s) { erzakKapat(); return; } // uzaklaştı ya da eline bir şey aldı
  const ez = t.ez || [0, 0, 0];
  if (ui.rakam) { const i = ui.rakam - 1; ui.rakam = 0; if (URUN[i] && ez[i] > 0) { erzakSec(URUN[i][0]); return; } }
  const el = $('erzakPen'), imza = ez.join(',') + DIL;
  if (EZ.imza !== imza) { EZ.imza = imza;
    el.querySelector('.ust').textContent = L('ezBaslik'); el.querySelector('.alt').textContent = TOUCH ? '' : L('ezKapat');
    el.querySelector('.bos').textContent = ez[0] + ez[1] + ez[2] ? '' : L('ezBos');
    const u = el.querySelector('.urunler'); u.innerHTML = '';
    URUN.forEach(([k, ik], i) => { const b = document.createElement('div'); b.className = 'urun' + (ez[i] > 0 ? '' : ' yok');
      b.innerHTML = `<span class="no">${TOUCH ? '' : i + 1}</span><div class="ik">${ik}</div><div class="ad">${L('u_' + k)}</div><div class="adet">${L('ezAdet', ez[i])}</div><div class="ac">${L('ud_' + k)}</div>`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (ez[i] > 0) erzakSec(k); }); u.appendChild(b); }); }
  el.style.display = '';
}
// Elde tutulan yiyecek: kocaman muz, portakal ya da but (çiğ kırmızı, pişmiş kahverengi, yanık kara). Sol elde durur.
const YEMEK_RENK = { et: 0xc0473f, pismis: 0x8a4a1f, yanik: 0x231a15 };
function yemekYap(k) {
  const g = new THREE.Group();
  if (k === 'muz') { const m = add(g, new THREE.TorusGeometry(0.2, 0.05, 8, 16, 1.9), M(0xf5d33b), 0, 0, 0); m.rotation.z = -0.4; m.scale.set(1, 1, 0.9);
    add(g, CG, M(0x5a4126), Math.cos(1.5) * 0.2, Math.sin(1.5) * 0.2 + 0.02, 0, 0.03, 0.06, 0.03); }
  else if (k === 'portakal') { add(g, new THREE.SphereGeometry(0.13, 14, 10), M(0xf58a1f), 0, 0, 0); add(g, BG, M(0x3f8a3a), 0.02, 0.13, 0, 0.06, 0.02, 0.04); }
  else { const et = add(g, new THREE.SphereGeometry(0.15, 12, 9), M(YEMEK_RENK[k]), 0, 0.12, 0); et.scale.set(1, 1.25, 0.9); // but: et ve kemik
    add(g, CG, M(k === 'yanik' ? 0x5a5550 : 0xf1ead8), 0, -0.08, 0, 0.045, 0.2, 0.045); add(g, new THREE.SphereGeometry(0.04, 8, 6), M(k === 'yanik' ? 0x5a5550 : 0xf1ead8), 0.025, -0.19, 0); add(g, new THREE.SphereGeometry(0.04, 8, 6), M(k === 'yanik' ? 0x5a5550 : 0xf1ead8), -0.025, -0.19, 0); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(g); return g;
}
function eldeCiz(o, p, P) {
  const k = !p.d && p.ed ? p.ed : '';
  if (o.yemekTur !== k) { if (o.yemek) { scene.remove(o.yemek); o.yemek = null; } o.yemekTur = k; if (k) o.yemek = yemekYap(k); }
  if (o.yemek) { o.yemek.position.set(P[9], P[10] + 0.08, P[11]); o.yemek.rotation.set(0.25, p.y, 0.15); }
}
// Izgara: üstünde en çok 2 et (çiğ → pişmiş → yanık renk geçişi); pişerken duman, yanınca kara duman.
const izgEt = [-0.13, 0.13].map((x) => { const m = add(barbeku, BG, M(0x9c2f2a), x, 0.69, 0, 0.2, 0.06, 0.15); m.visible = false; return m; });
const ER = [new THREE.Color(0x9c2f2a), new THREE.Color(0x7a4421), new THREE.Color(0x1e1612)];
const izgDuman = []; for (let i = 0; i < 14; i++) { const m = add(barbeku, new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8d8d8, transparent: true, opacity: 0, depthWrite: false }), 0, 0.8, 0); m.visible = false; izgDuman.push({ m, t: i / 14 }); }
function izgaraCiz(t, dt) {
  const iz = t.s === 'run' ? t.iz2 || [] : [];
  izgEt.forEach((m, i) => { const s = iz[i]; m.visible = s !== undefined; if (s === undefined) return;
    if (s < PISME) m.material.color.copy(ER[0]).lerp(ER[1], s / PISME); else if (s < YANMA) m.material.color.copy(ER[1]).lerp(ER[2], Math.max(0, (s - YANMA + 30) / 30)); else m.material.color.copy(ER[2]); });
  const yanik = iz.some((s) => s >= YANMA), on = iz.length > 0, hiz = yanik ? 1.6 : 1;
  for (const d of izgDuman) { d.m.visible = on; if (!on) continue; d.t = (d.t + dt * 0.45 * hiz) % 1; const u = d.t, a = d.m.position;
    a.set(Math.sin(u * 9 + d.t * 40) * 0.08, 0.78 + u * 1.6, -u * 0.9); d.m.scale.setScalar(0.5 + u * 1.8 * (yanik ? 1.4 : 1));
    d.m.material.color.setHex(yanik ? 0x2a2522 : 0xdcdcdc); d.m.material.opacity = (yanik ? 0.7 : 0.45) * Math.sin(u * Math.PI); }
}
function telsizPanel(t, me, dt) {
  const el = $('telsiz'), yolcu = me && me.s === 2 && t.s === 'run' && !t.cd;
  if (!el.dataset.kur) { el.dataset.kur = 1; for (const b of el.querySelectorAll('b[data-n]')) b.addEventListener('pointerdown', (e) => { e.preventDefault(); ui.telsizTus = +b.dataset.n; }); }
  if (ui.telsizAc) {
    ui.telsizAc = false;
    if (!yolcu) cnt.c++;
    else if (TZ.acik) TZ.acik = false;
    else { TZ.acik = true; TZ.girilen = ''; TZ.kapanT = 0; TZ.kod = Array.from({ length: 3 }, () => 1 + ((Math.random() * 4) | 0)).join(''); }
  }
  if (!yolcu) TZ.acik = false;
  if (TZ.acik && ui.telsizTus && !TZ.kapanT) {
    const n = String(ui.telsizTus); ui.telsizTus = 0;
    if (TZ.kod[TZ.girilen.length] === n) { TZ.girilen += n; if (TZ.girilen === TZ.kod) { cnt.c++; TZ.kapanT = 1.1; } }
    else { TZ.girilen = ''; el.classList.remove('yanlis'); void el.offsetWidth; el.classList.add('yanlis'); }
  }
  ui.telsizTus = 0;
  if (TZ.kapanT) { TZ.kapanT -= dt; if (TZ.kapanT <= 0) { TZ.kapanT = 0; TZ.acik = false; } }
  el.style.display = TZ.acik ? 'block' : 'none'; if (!TZ.acik) return;
  const kod = [...TZ.kod].map((c, i) => (i < TZ.girilen.length ? c : '·')).join(' ');
  const ic = `${L('telsizBaslik')}|${TZ.kod.split('').join(' · ')}|${TZ.kapanT ? L('telsizTamam') : kod}|${L('telsizAlt')}`;
  if (el.dataset.ic !== ic) { el.dataset.ic = ic; const p = ic.split('|'); el.querySelector('.ust span').textContent = p[0] + ': ' + p[1]; el.querySelector('.kod').textContent = p[2]; el.querySelector('.alt').textContent = p[3]; }
}
function egitimYazi(t) {
  const el = $('egitim'), on = t.s === 'run' && t.eg >= 0 && !t.cd, metin = on ? `<b>${L('egBaslik', t.eg + 1, L('eg').length)}</b>${L('eg')[t.eg]}` : '';
  if (el.dataset.m !== metin + DIL) { el.dataset.m = metin + DIL; el.innerHTML = metin; el.style.display = on ? 'block' : 'none'; document.body.classList.toggle('egitimde', on); }
}
let sonPuan = null;
function puanBalon(t, me) { // puan değişince "+50" balonu (sürüşteki küçük artışlar için değil)
  if (!me || t.s !== 'run') { sonPuan = null; return; }
  const p = me.pu || 0; if (sonPuan === null) sonPuan = p; const d = p - sonPuan; sonPuan = p;
  if (Math.abs(d) < 5) return;
  const b = document.createElement('div'); b.className = 'balon ' + (d > 0 ? 'arti' : 'eksi'); b.textContent = (d > 0 ? '+' : '−') + Math.abs(d); $('hud').appendChild(b); setTimeout(() => b.remove(), 1600);
}
let sonDurumKonfeti = '';
function konfeti(t) {
  if (t.s === sonDurumKonfeti) return; sonDurumKonfeti = t.s; if (t.s !== 'win') return;
  const r = ['#ffd23f', '#ff6a3d', '#3fa7ff', '#7bd389', '#ff5a5f', '#ffffff'];
  for (let i = 0; i < 110; i++) { const k = document.createElement('i'); k.className = 'konfeti'; k.style.left = Math.random() * 100 + 'vw'; k.style.background = r[i % r.length]; k.style.animationDelay = Math.random() * 1.2 + 's'; k.style.animationDuration = 2.4 + Math.random() * 1.6 + 's'; document.body.appendChild(k); setTimeout(() => k.remove(), 4500); }
}
const NEG = ['carpma', 'dusme', 'firlama', 'ceza', 'bayilma'], SIRA = ['surus', 'yolcu', 'temiz', 'lastik', 'hasar', 'tahta', 'erzak', 'izgara', 'yangin', 'su', 'yakit', 'haydut', 'polis', 'carpma', 'dusme', 'firlama', 'bayilma', 'ceza'];
function sonEkran(t, V) {
  const win = t.s === 'win', yaz = L('ist');
  let h = `<div class="buyuk">${win ? (t.lv === 0 ? L('egitimTamam') : L('asamaTamam', t.lv)) : L('oyunBitti')}</div>`;
  if (t.sn) h += `<div class="yildiz" style="font-size:30px">${L('sonsuzBitti', t.tp)}</div><div class="uyari">${t.yr ? L('yeniRekor') : L('rekor', t.rk)}</div>`; // sonsuz yol: gidilen mesafe
  if (win && t.lv > 0) h += `<div class="yildiz">${'★'.repeat(t.yz || 1)}<i>${'★'.repeat(3 - (t.yz || 1))}</i></div>`;
  h += `<div>${mesaj(t.why)}</div>`;
  if (win && t.lv > 0 && t.ac === t.lv + 1 && !ASAMA[t.lv + 1].sonsuz) h += `<div class="uyari">${L('yeniAsama', ASAMA[t.lv + 1].m)}</div>`;
  const oy = V.p.filter((p) => !p.bt && !p.yd).sort((a, b) => (b.pu || 0) - (a.pu || 0));
  h += '<table class="tablo">' + oy.map((p, i) => {
    const ist = p.ist || {}, cip = SIRA.filter((k) => ist[k] > 0 && (k !== 'temiz' || ist[k] >= 5)).map((k) => `<span class="${NEG.includes(k) ? 'neg' : ''}">${yaz[k](ist[k])}</span>`).join('');
    return `<tr><td class="sira">${['🥇', '🥈', '🥉'][i] || i + 1 + '.'}</td><td class="ad" style="color:#${COL[p.c % 4].toString(16).padStart(6, '0')}">${p.n}</td><td class="pu">${p.pu || 0} <small>${L('puanAd')}</small></td><td class="cip">${cip}</td></tr>`;
  }).join('') + '</table>';
  return h + `<div style="font-size:18px">${net.isHost ? (win ? L('sonraki') : L('enterYeniden')) : ''}</div>`;
}
const SARS = ['duvar', 'agac', 'kaya', 'bariyer', 'kapaliSerit', 'engel', 'tumsekPat', 'lastikPat', 'polisVurdu', 'polisAtladi']; // ekranı sarsan olaylar
const fx = { m: '', shake: 0, acc: 0, i: 0, eg: 0, j: 0 }, dust = Array.from({ length: 28 }, () => { const m = add(scene, SG, new THREE.MeshBasicMaterial({ color: 0xb9b2a6, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0, 0.2); m.visible = false; return m; }); // darbe sarsıntısı, teker tozu
// Pürüzsüz hareket: karakterler iki durum arasında doğrusal ara değerle çizilir (yoksa titrer).
// Oda sahibinde: son iki benzetim adımı arası (ekran 60 Hz'den hızlıysa kareler eşit ilerlesin).
// İstemcide: son iki paket arası (oda sahibi 20 Hz yollar); paket aralığı ölçülür, karakter bir aralık geriden gelir.
let sonAdim = -1, sonV = null, paketT = 0, paketAra = 0.05; const kamA = { X: 0, Z: 0, th: 0, ok: 0 }, kamS = { X: 0, Z: 0, th: 0 }; // kamyonun önceki ve son adımdaki yeri
let akisV = null, akis = null;
function durumAkisi(V) { // her karede bir kez hesaplanır (aynı V ile ikinci çağrı aynı sonucu alır)
  if (V === akisV) return akis; akisV = V; return (akis = akisHesap(V));
}
function akisHesap(V) {
  const simdi = performance.now() / 1000;
  if (net.isHost) { const yeni = ui.simAdim !== sonAdim; sonAdim = ui.simAdim; return { yeni, oran: Math.min(1, ui.simA) }; }
  const yeni = V !== sonV; sonV = V;
  if (yeni) { if (paketT) paketAra += (Math.min(0.2, simdi - paketT) - paketAra) * 0.1; paketT = simdi; }
  return { yeni, oran: Math.min(1, (simdi - paketT) / paketAra) };
}
function araDeger(o, p, P, yeni, oran) {
  if (!o.aP) { o.aP = Float32Array.from(p.P); o.sP = Float32Array.from(p.P); }
  if (yeni) { o.aP.set(net.isHost ? o.sP : P); o.sP.set(p.P); } // istemcide çizilen yerden başlar: paket geç gelse de sıçramaz
  for (let i = 0; i < 21; i++) {
    const a = o.aP[i], s = o.sP[i];
    P[i] = p.s || Math.abs(s - a) > 3 ? s : a + (s - a) * oran; // koltukta ya da ışınlanınca doğrudan
  }
}
export const RP = {}, cT = { X: 0, Z: 0, th: 0 }, camP = new THREE.Vector3(0, 10.2, -12.2), camL = new THREE.Vector3(0, 1.5, -1.8); export let hudT = 0, lastHud = '', cpD = 1, spD = 0, camM = '', camB = 0;
export const cabPt = (v, x, y, z) => v.set(x * cpD + (z - HZ) * spD, y, HZ - x * spD + (z - HZ) * cpD); // kabin içindeki nokta → kamyon çerçevesi
// Harita değişimi: dağ yolunda düz yolun nesneleri gizlenir, dağ sahnesi (ilk seferde kurulur) görünür.
let gosterilen = -1; // şu an çizilen harita (oda sahibinde benzetim haritayı önceden değiştirir)
function haritaGoster(h) {
  haritaSec(h); gosterilen = h; if (h) dagKur(); haritaIsik(h);
  for (const c of world.children) { if (c === dagG) c.visible = !!h; else if (c !== bitis && !oilM.includes(c)) c.visible = !h; }
}
export function draw(V, dt) {
  if ((V.T.hr | 0) !== gosterilen) haritaGoster(V.T.hr | 0);
  ttCiz(V);
  const t = V.T, [qs, qx, qz, qhp, qsl, qu, qo, qd = 0] = V.q, ch = t.s === 'run' && (qs === 1 || qs === 2); sfx(V, dt);
  { const hd = t.hd || LEN; bitis.visible = !t.sn; bitis.position.set(cx(hd), yH(hd), hd); bitis.rotation.y = Math.atan2(cx(hd + 1) - cx(hd - 1), 2); } // sonsuz yolda bitiş yok
  cabG.rotation.y = t.ph; cpD = Math.cos(t.ph); spD = Math.sin(t.ph);
  pol.visible = qs > 0 && t.s !== 'lobby'; pol.position.set(qx, 0, qz); pol.rotation.y = qsl ? pol.rotation.y + dt * 7 : qs === 3 ? 0.6 : 0;
  polDarbe(qs, qd, qhp, dt); { const f = Math.sin(performance.now() / 90) > 0; polL[0].visible = f; polL[1].visible = !f; }
  crM.forEach((g, i) => { const c = V.cr[i]; g.visible = !!c; if (c) g.position.set(c[0], c[2] || 0, c[1]); });
  exM.position.set(V.x[0], V.x[1], V.x[2]); exM.rotation.x = V.x[3] ? 1.2 : 0;
  tupKopuk(V, dt);
  fireG.visible = !!V.fr; if (V.fr) { fireG.position.set(V.fr[0], 0, V.fr[1]); const k = 0.45 + V.fr[2] / 180; flames.forEach((f, i) => { const s = k * (0.75 + 0.35 * Math.sin(performance.now() / (70 + i * 23) + i * 2)); f.scale.set(s, s * (1.1 + 0.3 * Math.sin(performance.now() / 50 + i)), s); f.position.y = 1.3 + 0.45 * f.scale.y; }); }
  steam.forEach((m, i) => { const on = t.ht > 70 && t.s === 'run'; m.visible = on; if (on) { const u = (performance.now() / 1400 + i / 6) % 1; m.position.set(Math.sin(i * 2.3) * 0.5, 2.2 + u * 2.6, 4.5 - u * 1.2); m.scale.setScalar(0.2 + u * 0.55); m.material.opacity = 0.55 * (1 - u) * Math.min(1, (t.ht - 70) / 15); } });
  rainK += ((t.rn && t.s === 'run' ? 1 : 0) - rainK) * 0.04; scene.fog.color.copy(SIS.renk).lerp(GRAY, rainK); scene.background.copy(SIS.gok).lerp(GRAY, rainK); scene.fog.near = SIS.near - 45 * rainK; scene.fog.far = SIS.far - 140 * rainK; // haritanın sisi (dağda gün batımı pusu)
  rainP.visible = rainK > 0.1; if (rainP.visible) { const a = rainP.geometry.attributes.position; for (let i = 1; i < a.array.length; i += 3) { a.array[i] -= dt * 26; if (a.array[i] < 0) a.array[i] += 16; } a.needsUpdate = true; }
  polPark.forEach((g, i) => (g.visible = !qu[i])); oilM.forEach((m, i) => { const o = V.ol[i]; m.visible = !!o; if (o) m.position.set(o[0], 0.03, o[1]); });
  if (net.isHost) { const { yeni, oran } = durumAkisi(V); if (yeni || !kamA.ok) { Object.assign(kamA, kamS, { ok: 1 }); Object.assign(kamS, { X: t.X, Z: t.Z, th: t.th }); } if (Math.abs(kamS.Z - kamA.Z) > 5) Object.assign(kamA, kamS); /* sonsuz yol başa sardı */ cT.X = kamA.X + (kamS.X - kamA.X) * oran; cT.Z = kamA.Z + (kamS.Z - kamA.Z) * oran; cT.th = kamA.th + (kamS.th - kamA.th) * oran; } else { cT.th += (t.th - cT.th) * 0.25; cT.X += Math.sin(cT.th) * t.v * dt; cT.Z += Math.cos(cT.th) * t.v * dt; cT.X += (t.X - cT.X) * 0.15; cT.Z += (t.Z - cT.Z) * 0.15; if (Math.abs(t.Z - cT.Z) > 30) { cT.X = t.X; cT.Z = t.Z; } }
  pivot.rotation.y = -cT.th; world.position.set(-cT.X, -yH(cT.Z) - yanY(), -cT.Z); pivot.rotation.x = HARITA ? Math.atan((yH(cT.Z + 4.5) - yH(cT.Z - 6.5)) / 11) : 0; /* yokuş: dünya kamyona göre düzleşir (kamyon ön ve arka tekerleriyle yola basar) */
  pivot.rotation.order = 'ZXY'; pivot.rotation.z = t.du ? -t.du[1] : 0; if (t.du) world.position.y += t.du[0]; // uçurumdan düşüş: kamyon devrilir ve dünyanın dikeyinde düşer (dünya ters yönde yükselir) // dağ: dünya yükselir, yokuşta burun yukarı
  wheels.forEach((w, i) => { w.rotation.x += t.v * dt / 0.55; w.scale.x = w.scale.z = t.fl[i] ? 0.42 : 0.55; w.position.y = t.fl[i] ? 0.42 : 0.55; w.material.color.setHex(t.fl[i] ? 0x8a2a1e : 0x222222); });
  marks.forEach((m, i) => { m.visible = !!t.fl[i] && t.s === 'run'; m.material.opacity = 0.55 + 0.4 * Math.sin(performance.now() / 150); });
  if (V.a) { airTip.position.set(V.a[0], V.a[1], V.a[2]); v2.copy(airTip.position); limbV(airHose, airA, v2, 0.035); }
  if (V.d) { drill.position.set(V.d[0], V.d[1], V.d[2]); drill.rotation.y = V.d[3] ? Math.atan2(V.d[0], 0.6) : 0; v2.copy(drill.position); limbV(drCable, drA, v2, 0.022); if (sm.drl > 0) drBit.rotation.y += dt * 40; }
  SPOT.forEach((p, i) => { const d = t.dm[i], on = d > 0 && t.s === 'run', g = dmgTag[i]; dmgDent[i].visible = d > 0; dmgMark[i].visible = on; dmgMark[i].material.opacity = 0.55 + 0.4 * Math.sin(performance.now() / 150); g.sp.visible = on; if (!on) return; g.sp.material.opacity = 0.65 + 0.35 * Math.sin(performance.now() / 120);
    if (d !== g.v) { g.v = d; const x = g.c.getContext('2d'); x.clearRect(0, 0, 128, 64); x.font = '900 44px system-ui,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText('-' + d, 64, 34); x.fillStyle = '#ff7a4a'; x.fillText('-' + d, 64, 34); g.tx.needsUpdate = true; } });
  hpTag.forEach((g, i) => { const on = !!t.fl[i] && t.s === 'run'; g.sp.visible = on; if (!on) return; const p = Math.floor(t.rp[i] * 100); g.sp.material.opacity = 0.65 + 0.35 * Math.sin(performance.now() / 120);
    if (p !== g.v) { g.v = p; const x = g.c.getContext('2d'); x.clearRect(0, 0, 128, 64); x.font = '900 44px system-ui,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText(L('yuzde', p), 64, 34); x.fillStyle = p < 35 ? '#ff5a5f' : p < 70 ? '#ffd23f' : '#7bd389'; x.fillText(L('yuzde', p), 64, 34); g.tx.needsUpdate = true; } });
  swheel.rotation.z = -t.st * 2.2; pedG.position.z = 3.1 + t.g * 0.06; pedB.position.z = 3.1 + t.b * 0.06; needle.rotation.z = (t.f / 100 - 0.5) * -2.4;
  obsMesh.forEach((m, i) => (m.visible = !t.hr && !t.oh.includes(i))); // dağ yolunda düz yolun engelleri yok
  const [ks, kx, kz, kv] = V.k; tanker.visible = ks > 0; tanker.position.set(kx, 0, kz); valve.rotation.z += kv ? dt * 4 : 0;
  nozzle.visible = ks > 0; nozzle.position.set(V.n[0], V.n[1], V.n[2]);
  if (hose) { scene.remove(hose); hose.geometry.dispose(); hose = null; }
  if (ks > 0) { const a = new THREE.Vector3(kx, 2, kz + 1), b = nozzle.position, pts = []; const sag = Math.max(0.1, (7.5 - a.distanceTo(b)) * 0.18); for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(a.clone().lerp(b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * sag, 0))); } hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.06, 6), hoseMat); scene.add(hose); }
  const me = V.p.find((p) => p.id === net.myId), seen = new Set(), { yeni, oran } = durumAkisi(V);
  for (const p of V.p) {
    seen.add(p.id); let o = pm.get(p.id); if (o && o.c !== p.c) { scene.remove(o.g); if (o.rig) scene.remove(o.rig.root); pm.delete(p.id); delete RP[p.id]; o = null; } /* lobide karakter değişti */ if (!o) { o = playerMesh(p.c); o.c = p.c; pm.set(p.id, o); o.body.visible = false; o.s.forEach((m) => (m.visible = false)); o.l.forEach((m) => (m.visible = false)); /* model yüklenene dek eski kutu karakter görünmesin */ if (p.bt) { add(o.body, SG, M(0x111111), 0, 1.03, 0.01, 0.265, 0.3, 0.265); add(o.body, BG, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 1.07, 0.25, 0.26, 0.05, 0.05); } makeRig(p.c, scene, p.bt ? 'haydut' : p.yd ? 'seyirci' : null, BOY).then((r) => { if (!r) { o.body.visible = true; o.s.forEach((m) => (m.visible = true)); o.l.forEach((m) => (m.visible = true)); return; } /* model yüklenemezse kutu karakter */ if (pm.get(p.id) !== o) { scene.remove(r.root); return; } levyeTak(r); o.rig = r; o.body.visible = false; o.s.forEach((m) => (m.visible = false)); o.l.forEach((m) => (m.visible = false)); }); o.tagAd = etiketYazi(p); o.tag = isimEtiketi(o.tagAd, etiketRenk(p)); if (p.yd) o.tag.scale.set(2.1, 0.525, 1); /* yayında okunsun: seyirci adı büyük */ o.g.add(o.tag); RP[p.id] = Float32Array.from(p.P); }
    const P = RP[p.id]; araDeger(o, p, P, yeni, oran);
    o.g.visible = !p.d;
    const B = o.body; B.position.set(P[0], P[1], P[2]); v1.set(P[6] - P[0], P[7] - P[1], P[8] - P[2]); if (v1.lengthSq() < 1e-6) v1.set(0, 1, 0); B.quaternion.setFromUnitVectors(UP, v1.normalize()).multiply(qY.setFromAxisAngle(UP, p.y));
    o.s.forEach((m, k) => m.position.set(P[9 + k * 3], P[10 + k * 3], P[11 + k * 3])); o.s[2].rotation.y = o.s[3].rotation.y = p.y;
    if (p.yd && o.tagAd !== etiketYazi(p)) { o.g.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); o.tagAd = etiketYazi(p); o.tag = isimEtiketi(o.tagAd, etiketRenk(p)); if (p.yd) o.tag.scale.set(2.1, 0.525, 1); /* yayında okunsun: seyirci adı büyük */ o.g.add(o.tag); } // seyirci yardımcısı: hediye atanın adı
    o.tag.position.set(P[6], P[7] + 0.62, P[8]);
    if (p.kz && !o.kasaM) { o.kasaM = add(scene, BG, M(0xb07a3a), 0, 0, 0, 0.5, 0.3, 0.5); } if (o.kasaM) { o.kasaM.visible = !!p.kz && !p.d; if (p.kz) { o.kasaM.position.set((P[9] + P[12]) / 2, (P[10] + P[13]) / 2 + 0.1, (P[11] + P[14]) / 2); o.kasaM.rotation.y = p.y; } } // elindeki erzak kasası
    eldeCiz(o, p, P);
    if (p.th && !o.tahta) { o.tahta = add(scene, BG, tahtaRenk, 0, 0, 0, 0.26, 0.05, 1.3); } if (o.tahta) { o.tahta.visible = !!p.th && !p.d; if (p.th) { o.tahta.position.set((P[9] + P[12]) / 2, (P[10] + P[13]) / 2 + 0.05, (P[11] + P[14]) / 2); o.tahta.rotation.set(0, p.y + Math.PI / 2, 0.15); } } // elindeki tahta (kollar arasında, yana doğru)
    if (o.rig) { const icde = p === me && (camM === 's' || camM === 'y' || camM === 'b'); o.rig.root.visible = !p.d && !icde; o.tag.visible = !icde; if (o.rig.levye) o.rig.levye.visible = !p.s && !p.sz; /* koltuktayken levye görünmez (direksiyon ve pompa elde) */
      const eller = p === me && (camM === 'b' || camM === 's' || camM === 'y') && !p.d; /* koltukta da kendi ellerin görünür: direksiyon, yağ kolu, pompa */ for (const k of [0, 1]) { o.s[k].visible = eller; if (eller) { o.s[k].material = o.elMat || (o.elMat = M(COL[p.c % 4])); o.s[k].scale.setScalar(0.075 * BOY); } } /* birinci şahısta kendi eldivenlerin görünür */ /* koltuktan bakan kendini görmez */ if (!p.d) {
        // Fizik bedeni kısa bacaklı (kalça ayaktan 0,5 m yukarıda); uzun bacaklı modeller çömelik durmasın diye
        // ayakta dik dururken çizilen gövde kaldırılır. Ayaklar ve tutunan eller fizikteki yerinde kalır, boştaki eller gövdeyle kalkar.
        const ayak = Math.min(P[16], P[19]), dik = v1.set(P[6] - P[0], P[7] - P[1], P[8] - P[2]).normalize().y;
        const ister = !p.s && dik > 0.75 && ayak < P[1] ? Math.min(0.45, Math.max(-0.3, o.rig.bacakBoy * 0.95 - (P[1] - ayak))) : 0; // kısa bacaklı gövde aşağı iner
        o.kalk = (o.kalk || 0) + (ister - (o.kalk || 0)) * 0.25; const k = o.kalk;
        RK.copy(B.position); RK.y += k; o.tag.position.y += k; // isim de başın üstünde kalsın
        RH.lh.set(P[9], P[10] + (p.h & 1 ? 0 : k), P[11]); RH.rh.set(P[12], P[13] + (p.h & 2 ? 0 : k), P[14]); RH.lf.set(P[15], P[16], P[17]); RH.rf.set(P[18], P[19], P[20]);
        poseRig(o.rig, RK, B.quaternion, RH);
      } }
    for (let k = 0; k < 4; k++) { const sd = k % 2 ? -1 : 1; v1.set(sd * (k < 2 ? 0.38 : 0.15), k < 2 ? 0.62 : -0.04, 0).applyQuaternion(B.quaternion).add(B.position); v2.set(P[9 + k * 3], P[10 + k * 3], P[11 + k * 3]); limbV(o.l[k], v1, v2, k < 2 ? 0.1 : 0.115); }
  }
  for (const [id, o] of pm) if (!seen.has(id)) { scene.remove(o.g); if (o.tahta) scene.remove(o.tahta); if (o.kasaM) scene.remove(o.kasaM); if (o.rig) scene.remove(o.rig.root); pm.delete(id); delete RP[id]; }
  const seat = ui.camMode >= 0 ? ui.camMode : me ? me.s : 0;
  ui.koltukta = !!(me && me.s && t.s === 'run'); if (!ui.koltukta) ui.koltukUzak = false;
  const kS = ui.koltukUzak ? 0 : seat; // kamera için koltuk: C ile uzaktan bakışa geçilmişse kasadaki gibi
  const fp = ui.kamera > 0 && !ch && seat === 0 && t.s === 'run' && me && !me.d && RP[me.id]; ui.fpAktif = !!fp; // kasada birinci / üçüncü şahıs
  if (fp && ui.bakisIlk) { ui.bakisIlk = false; ui.bakis = me.y || 0; }
  if (!fp) GOZ.ilk = true;
  { const k = !t.du && (kS === 1 || kS === 2) && t.s === 'run' && ui.camMode < 0; if (k && !ui.koltukAktif) ui.sBakis = ui.sEgim = 0; ui.koltukAktif = k; } // koltuğa oturunca baş öne döner
  if (!t.du) DUS.z = 0;
  if (!fp && !ui.koltukAktif && document.pointerLockElement) document.exitPointerLock();
  if (t.du) { // uçurumdan düşüş: kamera yol kenarında sabit kalır, düşen kamyonu izler
    if (!DUS.z) { DUS.z = cT.Z; DUS.p.set(cx(cT.Z) - 15, yH(cT.Z) - 3, cT.Z - 12); } // vadinin üstünde, boşlukta: yamaç ve düşen kamyon birlikte görünür
    pivot.updateMatrixWorld(true); v1.copy(DUS.p); world.localToWorld(v1); v2.set(0, 0.5, -1.5);
  }
  else if (ch && !(kS && t.s === 'run')) { v1.set(0, 14, -26.5); v2.set(0, 1, -7); orbit(); } // kovalamaca kamerası yalnız kasadakilere; koltuktakiler aynadan izler // kovalamaca: kamera uzaklaşır, kamyon ve polis birlikte görünür
  else if (kS === 1 && t.s === 'run') { cabPt(v1, 0.7, 2.95, 2.0); const c = Math.cos(ui.sEgim - 0.02) * 30; cabPt(v2, 0.7 + Math.sin(ui.sBakis) * c, 2.95 + Math.sin(ui.sEgim - 0.02) * 30, 2.0 + Math.cos(ui.sBakis) * c); } // şoför: kendi koltuğundan; fareyle başını çevirir
  else if (kS === 2 && t.s === 'run') { cabPt(v1, -0.7, 2.95, 2.0); const c = Math.cos(ui.sEgim - 0.025) * 30; cabPt(v2, -0.7 + Math.sin(ui.sBakis) * c, 3.0 + Math.sin(ui.sEgim - 0.025) * 30, 2.0 + Math.cos(ui.sBakis) * c); } // yolcu: kendi koltuğundan yolu net görür // şoför: boyu kısa, göz tablonun hizasında — gökyüzü ve ağaç tepeleri görünür, yol görünmez
  else if (fp) { // birinci / üçüncü şahıs: göz noktası kalçadan alınıp yumuşatılır (jöle gövdenin sallanması kameraya geçmesin)
    const P = RP[me.id]; GOZ.hedef.set(P[0], P[1] + 0.72 * BOY + (pm.get(me.id)?.kalk || 0), P[2]);
    if (GOZ.ilk) { GOZ.p.copy(GOZ.hedef); GOZ.ilk = false; } else { GOZ.p.x += (GOZ.hedef.x - GOZ.p.x) * Math.min(1, dt * 9); GOZ.p.z += (GOZ.hedef.z - GOZ.p.z) * Math.min(1, dt * 9); GOZ.p.y += (GOZ.hedef.y - GOZ.p.y) * Math.min(1, dt * 4); }
    const c = Math.cos(ui.egim), dx = Math.sin(ui.bakis), dz = Math.cos(ui.bakis);
    if (ui.kamera === 1) { v1.copy(GOZ.p); v2.set(v1.x + dx * c, v1.y + Math.sin(ui.egim), v1.z + dz * c); }
    else { const u = 2.9; v1.set(GOZ.p.x - dx * u * c, GOZ.p.y + 0.6 - Math.sin(ui.egim) * u, GOZ.p.z - dz * u * c); v2.set(GOZ.p.x + dx * 2, GOZ.p.y + 0.1 + Math.sin(ui.egim) * 2, GOZ.p.z + dz * 2); } }
  else { v1.set(0, 10.2, -12.2); v2.set(0, 1.5, -1.8); orbit(); } // diğerleri yukarıdan bakar (kasa uzun); yolcunun ileri penceresi var
  ui.uzakAktif = t.s === 'run' && !t.du && !fp && !(kS && t.s === 'run');
  if (HARITA && !t.du && !((kS === 1 || kS === 2) && t.s === 'run') && !(fp && ui.kamera === 1)) zeminUstu(v1, v2); // dağda: kamera kayanın içine girmesin
  { const m = t.du ? 'd' : kS === 1 && t.s === 'run' ? 's' : kS === 2 && t.s === 'run' ? 'y' : ch ? 'c' : fp ? (ui.kamera === 1 ? 'b' : 'u') : 'n'; if (m !== camM) { if (camM && (m === 'c' || camM === 'c')) camB = 1.6; camM = m; } const k = camB > 0 ? 0.07 : 1; camB -= dt; if (m === 's' || m === 'y' || m === 'b' || m === 'u' || m === 'd') { camP.copy(v1); camL.copy(v2); } camP.lerp(v1, k); camL.lerp(v2, k); if (t.du) cam.up.set(0, 1, 0).applyQuaternion(pivot.quaternion); else cam.up.set(0, 1, 0); /* düşerken ufuk dünyaya göre düz kalsın */ cam.position.copy(camP); cam.lookAt(camL); }
  // koltuk fırlatma: koltuk yerinden fırlar, takla atar, birkaç saniye sonra yerine düşer
  for (const s of [1, 2]) { const g = koltuk[s], u = g.userData, e = t.ej ? t.ej[s] : 0;
    if (u.son === undefined) u.son = e; if (e !== u.son) { u.son = e; u.t = 0; }
    if (u.t !== undefined) { u.t += dt; const a = u.t, ev = u.ev;
      if (a < 2.2) { g.position.set(ev.x + a * 1.4 * Math.sign(ev.x), ev.y + 10 * a - 4.5 * a * a, ev.z - a * 2.6); g.rotation.set(-a * 6, a * 2.5, a * 3.5); g.visible = true; } // yaylanıp 5 m yükselir, takla atar
      else if (a < 3.4) g.visible = false;
      else if (a < 3.9) { const k = (a - 3.4) / 0.5; g.visible = true; g.position.set(ev.x, ev.y + 3 * (1 - k) * (1 - k), ev.z); g.rotation.set(0, (1 - k) * 2, 0); }
      else { g.position.copy(ev); g.rotation.set(0, 0, 0); g.visible = true; delete u.t; } } } // yeni koltuk yukarıdan yerine düşer
  // darbe sarsıntısı ve teker tozu
  if (t.m !== fx.m) { fx.m = t.m; if (SARS.includes(mesajKod(t.m))) fx.shake = 0.55; }
  if (fx.shake > 0) { fx.shake = Math.max(0, fx.shake - dt * 1.6); cam.position.x += (Math.random() - 0.5) * fx.shake; cam.position.y += (Math.random() - 0.5) * fx.shake * 0.7; }
  { const run = t.s === 'run' && !t.cd, off = Math.abs(t.X - cx(t.Z)) > 6.3; fx.acc += run ? dt * t.v * (off ? 3.2 : 0.55) : 0;
    while (fx.acc > 1) { fx.acc -= 1; const d = dust[fx.i++ % dust.length], w = WHEEL[2 + (fx.i & 1)]; d.visible = true; d.userData.t = 0; d.userData.L = off ? 0.9 : 0.5; d.userData.s = off ? 1 : 0.45; d.position.set(w[0] * 0.97 + (Math.random() - 0.5) * 0.3, 0.15, w[2] - 0.5); d.userData.vx = (Math.random() - 0.5) * 1.2 + Math.sign(w[0]) * 0.5; d.userData.vz = -t.v * 0.55; d.material.color.setHex(off ? 0x8a7350 : 0xb9b2a6); }
    // egzoz dumanı: bacalardan çıkar, geriye savrulur
    fx.eg += run ? dt * (2.5 + t.g * 9) : 0;
    while (fx.eg > 1) { fx.eg -= 1; const d = duman[fx.j++ % duman.length], b = BACA[fx.j & 1]; cabPt(d.position, b[0], b[1], b[2]); d.visible = true; d.userData.t = 0; d.userData.vz = -t.v * 0.35 - 0.3; }
    for (const d of duman) if (d.visible) { const u = (d.userData.t += dt) / 0.9; if (u >= 1) { d.visible = false; continue; } d.position.y += dt * 1.6; d.position.z += d.userData.vz * dt; d.scale.setScalar(0.12 + u * 0.4); d.material.opacity = 0.42 * (1 - u); }
    for (const d of dust) if (d.visible) { const u = (d.userData.t += dt) / d.userData.L; if (u >= 1) { d.visible = false; continue; } d.position.x += d.userData.vx * dt; d.position.y += dt * 1.1; d.position.z += d.userData.vz * dt; d.scale.setScalar((0.18 + u * 0.75) * d.userData.s); d.material.opacity = (d.userData.s < 1 ? 0.3 : 0.5) * (1 - u); } }
  fogS.visible = false; glass.visible = camM === 's' && !!t.rn; // yağmurda şoförün camı buğulanır
  // şoför mahalli: göstergeler, tavan (yalnız içeriden), aynalar (kare başına biri yenilenir)
  { const ic = camM === 's' || camM === 'y'; kabinIc.visible = ic;
    ibreHiz.rotation.z = -(0.75 - Math.min(1, (Math.abs(t.v) * 3.6) / 80) * 1.5) * Math.PI; ibreIsi.rotation.z = -(0.75 - Math.min(1, t.ht / 100) * 1.5) * Math.PI;
    kabinSus.rotation.z += (-(t.st || 0) * 0.5 - kabinSus.rotation.z) * 0.06; kabinSus.rotation.x = Math.sin(performance.now() / 300) * 0.06;
    if (ic && t.s !== 'lobby') { const i = aynaSira++ % 3; for (const m of aynaM) m.visible = false; kabinIc.visible = false;
      ren.setRenderTarget(aynaRT[i]); ren.render(scene, aynaKam[i]); ren.setRenderTarget(null); for (const m of aynaM) m.visible = true; kabinIc.visible = true; } }
  if (t.s === 'lobby') drawBar(V, dt); else ren.render(scene, cam);
  { const pip = false, el = $('ileri'); if (pip) { const W = innerWidth, H = innerHeight, w = Math.round(Math.min(340, W * 0.34)), h = Math.round(w * 0.62), x = 12, y = TOUCH ? 150 : 175; fogS.visible = false;
      ren.setScissorTest(true); ren.setViewport(x, H - y - h, w, h); ren.setScissor(x, H - y - h, w, h); cam2.aspect = w / h; cam2.updateProjectionMatrix(); ren.render(scene, cam2); ren.setScissorTest(false); ren.setViewport(0, 0, W, H);
      if (el.style.display !== 'block') el.style.display = 'block'; el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.top = y + 'px'; } else if (el.style.display !== 'none') el.style.display = 'none'; }
  // yakındaki eylem: ipucu ve işaretler
  { const nabiz = 0.45 + 0.4 * Math.sin(performance.now() / 140), run = t.s === 'run' && !t.cd, mp = me && !me.s && !me.d ? (RP[me.id] || me.P) : null;
    const kirikVar = run && (t.kk || '').includes('1');
    if (DOK.mesh) DOK.mesh.visible = !!t.dk; satici.visible = !!t.dk; saticiKasa.forEach((g, i) => (g.visible = i < (t.tks || 0)));
    koz.material.color.setHex(t.iz ? (Math.sin(performance.now() / 60) > 0 ? 0xff5a1f : 0xff8a3d) : 0x4a1a0a); izgaraEt.visible = false;
    KENAR.forEach((k, i) => { const kr = (t.kk || '')[i] === '1' || !!(t.dk && k.s < 0 && k.z1 > DOK.a[2] && k.z0 < DOK.b[2]); /* !!: three.js yalnız tam false'u gizler, 0 çizilir */ if (k.b.mesh) k.b.mesh.visible = !kr; if (kr && (t.kk || '')[i] !== '1') { kirikM[i].visible = false; return; } kirikM[i].visible = kr; kirikM[i].userData.isaret.material.opacity = nabiz; });
    const suGerek = run && (t.ht >= 60 || t.sl), erz = t.tk >= 0, ez = t.ez || [0, 0, 0], vanaGerek = run && ks === 2 && V.n[3] && !kv;
    radIsaret.visible = !!suGerek; depoIsaret.visible = run && erz && (t.tk < 50 && ez[0] + ez[1] > 0 || V.p.some((p) => p.kz)); izgIsaret.visible = run && erz && (V.p.some((p) => p.ed === 'et') || (t.iz2 || []).some((s) => s >= PISME)); vanaIsaret.visible = !!vanaGerek; /* !!: 0 gelirse three.js gizlemez */ for (const m of [radIsaret, depoIsaret, izgIsaret, vanaIsaret]) m.material.opacity = nabiz;
    let ey = '', dol = -1, tus = 'F'; // dol: F basılı tutulan işin ilerlemesi (0..1), -1 halka yok; tus: ipucundaki tuş
    erzakPenceresi(t, me, mp);
    const basili = !!(key.KeyF || tb.u); EY.tut = basili ? EY.tut + dt : 0;
    if (mp) { const yak = (x, z, r) => Math.hypot(mp[3] - x, mp[5] - z) < r;
      if (suGerek && (cabPt(EV, RAD[0], 0, RAD[2]), yak(EV.x, EV.z, 1.7))) { ey = L('ey_su'); dol = basili ? 1 - t.ht / 100 : 0; }
      else if (me.sz) { ey = L('ey_sezKalk'); tus = 'E'; }
      else if (!me.s && !me.ed && !me.kz && SEZ.some((z, i) => Math.hypot(mp[3] - z.x, mp[5] - z.z) < 0.85 && !V.p.some((q) => q.sz === i + 1))) { ey = L('ey_sez'); tus = 'E'; }
      else if (erz && me.kz && yak(DEPO[0], DEPO[2], 1.3)) ey = L('ey_birak');
      else if (erz && me.ed) ey = me.ed === 'et' ? L(yak(BARBEKU[0], BARBEKU[2], 1.4) ? 'ey_izgaraKoy' : 'ey_izgaraGotur') : L('ey_yeEl', me.ed);
      else if (erz && izgaraYakin(mp) && (t.iz2 || []).length) { const m = Math.max(...t.iz2); ey = m >= PISME ? L('ey_etAl', m >= YANMA) : L('ey_pisiyor', Math.ceil(PISME - m)); dol = m < PISME ? m / PISME : -1; }
      else if (erz && !EZ.acik && yak(DEPO[0], DEPO[2], 1.3)) ey = L('ey_kutu');
      else if (t.dk && t.tks > 0 && !me.kz && yak(TEZGAH[0], TEZGAH[2], 1.4)) ey = L('ey_kasa', t.tks);
      else if (vanaGerek && Math.hypot(mp[3] - kx, mp[4] - 2.3, mp[5] - (kz - 2)) < 1.4) { ey = L('ey_vana'); dol = V.k[4] || 0; }
      else if (kirikVar && !me.th && yak(TAHTA[0], TAHTA[2], 1.2)) ey = L('ey_tahta');
      else if (me.th) { const i = KENAR.findIndex((k, i) => t.kk[i] === '1' && Math.sign(mp[3]) === k.s && Math.abs(mp[3]) > 0.7 && mp[5] > k.z0 - 0.5 && mp[5] < k.z1 + 0.5); ey = i >= 0 ? L('ey_cak', Math.round((me.ck || 0) * 100)) : ''; dol = i >= 0 ? me.ck || 0 : -1; } }
    // F tuşunun çevresinde dolan halka: basılı tutulan işin ilerlemesi
    const el = $('eylem'), metin = ey ? `<kbd class="${dol >= 0 ? 'halka' : ''}">${TOUCH ? L(tus === 'E' ? 'b_otur' : 'b_kullan') : tus}</kbd>${ey}` : ''; if (el.dataset.m !== metin) { el.dataset.m = metin; el.innerHTML = metin; el.style.display = ey ? 'block' : 'none'; }
    if (ey && dol >= 0) el.firstChild.style.setProperty('--p', Math.round(Math.min(1, dol) * 100) + '%'); }
  kanCiz(t.kn, dt); if (EZ.acik && t.s !== 'run') erzakKapat();
  izgaraCiz(t, dt);
  asamaPanel(t, V); telsizPanel(t, me, dt); yagKolu.rotation.x = -Math.sin(Math.min(1, (t.kl || 0) / KOL_T) * Math.PI) * 0.95; { const y = V.p.find((q) => q.s === 2), P = y && RP[y.id]; pompaKol.position.y = POMPA[1] + (t.pm && P ? Math.max(-0.1, Math.min(0.1, P[10] - POMPA[1] - POMPA_SAP)) : 0); } /* sap yolcunun eliyle iner kalkar */ { const vg = Math.min(3, (t.v / 5) | 0); vites.rotation.x += ((vg % 2 ? 0.28 : -0.28) - vites.rotation.x) * 0.2; vites.rotation.z += ((vg < 2 ? 0.16 : -0.16) - vites.rotation.z) * 0.2; } telsizM.rotation.z = TZ.acik ? Math.sin(performance.now() / 120) * 0.05 : 0; egitimYazi(t); puanBalon(t, me); konfeti(t);
  if ((hudT -= dt) > 0) return; hudT = 0.1;
  const dk = $('dok'), pr = t.s === 'lobby' ? 'L' : String(seat); if (dk.dataset.r !== pr) { dk.dataset.r = pr; joy.x = joy.y = 0; for (const k in tb) tb[k] = 0; }
  { const nb = t.hr ? (DTBOLGE.find((b) => b.z1 > t.Z - 1) || {}).z0 : BUMP.find((z) => z > t.Z - 1), d = nb === undefined ? 1e9 : nb - t.Z, el = $('tumsek'), on = t.s === 'run' && seat !== 1 && d < 110 && !ch;
    el.style.display = on ? 'block' : 'none'; if (on) { const hz = t.v > BUMP_V; el.className = hz ? 'hizli' : ''; el.textContent = L(t.hr ? 'taslar' : 'tumsek', Math.max(0, Math.round(d)), hz, Math.round(BUMP_V * 3.6)); } }
  { const el = $('isaret'), sg = t.s === 'run' ? t.sg : 0; el.style.display = sg ? 'block' : 'none'; el.className = seat === 1 ? 'sofor' : ''; el.textContent = L('isaret')[sg || 0]; }
  const rol = t.s === 'lobby' ? L('rolBar') : seat === 1 ? L('rolSofor') : seat === 2 ? L('rolYolcu') : L('rolKasa');
  let af = '';
  if (t.s === 'lobby') af += `<div class="uyari">${ASAMA[t.lv].dag ? L('dagAd') : ASAMA[t.lv].sonsuz ? L('sonsuzAd') : L('asamaAd', t.lv, ASAMA[t.lv].m)}</div><div>${L('odaKodu')}: <span class="uyari">${net.odaKodu}</span> · ${V.p.length}/4 ${L('kisi')}</div><div style="font-size:18px">${net.isHost ? L('baslatHost') : L('baslatBekle')}</div><div style="font-size:16px">${L('lobiIpucu')}</div>`;
  if (t.s === 'run' && t.cd) af += `<div class="buyuk">${t.cd}</div><div>${L('geriSayim')}</div>`;
  if (t.s === 'over' || t.s === 'win') af += sonEkran(t, V);
  if (t.dr && t.s === 'run') af += `<div class="buyuk" style="color:${t.dr <= 7 ? '#ff5a5f' : '#ffe14d'}">${L('durdu', t.dr)}</div>`;
  if (t.m) af += `<div>${mesaj(t.m)}</div>`;
  let gv = ''; // görev listesi: sağda, kısa satırlar
  if (t.s === 'run' && !t.cd) { const hy = V.p.some((p) => p.bt);
    if (ch) gv += `<div class="k">${L('g_polis', qhp)}</div>`;
    else if (seat !== 1 && !t.hr) { const i = POLZ.findIndex((z, i) => !qu[i] && z > t.Z - 5), d = i < 0 ? 1e9 : POLZ[i] - t.Z; if (d < 170) gv += `<div class="k">${L('g_radar', Math.max(0, Math.round(d)))}</div>`; }
    if (seat === 2 && !ch && !t.hr) { const g = GATE.find((g) => g.z > t.Z + 4 && g.z < t.Z + 230); if (g) gv += `<div>${L('g_ayrim', Math.round(g.z - t.Z), g.open > 0)}</div>`; }
    if (t.tk >= 0) { const ts = TESIS[t.hr | 0].find((z) => z > t.Z - 20), d = ts === undefined ? 1e9 : ts - t.Z; if (d < 260 && !t.dk) gv += `<div>${L('tesisVar', Math.max(0, Math.round(d)))}</div>`; if (t.tk < 50) gv += `<div class="${t.tk < 25 ? 'k' : ''}">${L('tokYazi', t.tk)}</div>`; }
    if (t.sl) gv += `<div class="k">${L('g_motor')}</div>`; else if (t.ht >= 70) gv += `<div>${L('g_hararet', t.ht)}</div>`;
    if (V.fr) gv += `<div class="k">${L('g_yangin')}</div>`;
    if (hy) gv += `<div class="k">${L('g_haydut')}</div>`;
    if (t.rn) gv += `<div>${L('g_yagmur')}</div>`;
    if (t.f < 25) gv += `<div class="k">${L('g_yakit')}</div>`;
    if (ks === 2) gv += `<div>⛽ ${V.n[3] ? (kv ? L('g_doluyor') : L('g_vana')) : L('g_hortum')}${V.k[4] > 0 ? ' ' + L('yuzde', Math.round(V.k[4] * 100)) : ''}</div>`;
    t.fl.forEach((f, i) => { if (f) gv += `<div>${L('g_lastik', i)}</div>`; });
    t.dm.forEach((d, i) => { if (d) gv += `<div>${L('g_hasar', i, d)}</div>`; }); }
  const hp = Math.max(0, 100 - t.dm.reduce((a, b) => a + b, 0)), sl = me && me.st && t.s === 'run' && !t.cd ? me.st : 0, h = DIL + (me ? me.pu : 0) + rol + af + gv + hp + sl + t.ht + V.cr.join() + Math.round(t.f) + Math.round(t.Z / 10) + Math.round((t.tp || 0) / 10) + Math.round(t.v) + (me ? me.cn : 0) + t.gr + t.tk + (t.ez || []).join() + t.dr;
  if (h !== lastHud) { lastHud = h; $('rol').innerHTML = (TOUCH ? rol.split('<br>').slice(0, 2).join('<br>') : rol) + (sl ? `<br><span style="color:${sl <= 15 ? '#ff5a5f' : '#ffe14d'}">${L('koltukSure', ((sl / 60) | 0) + ':' + String(sl % 60).padStart(2, '0'))}</span>` : '') + (TOUCH ? '' : '<br>' + L('muzikTus')); $('afis').innerHTML = af; $('gorev').innerHTML = gv; $('afis').className = t.s === 'lobby' ? 'alt' : t.s !== 'run' || t.cd ? 'orta' : ''; $('yakit').firstChild.style.width = t.f + '%'; $('yakit').firstChild.style.background = t.f < 25 ? '#ff5a5f' : t.f < 50 ? '#ffd23f' : '#7bd389'; $('yakit').lastChild.textContent = L('yakitYazi', Math.round(t.f)); $('yakit').classList.toggle('az', t.f < 25 && t.s === 'run'); $('can').lastChild.textContent = L('canYazi', Math.round(hp)); { const cn = me && !me.bt ? me.cn ?? 100 : 100, el = $('saglik'); el.style.display = me && t.s === 'run' ? '' : 'none'; el.firstChild.style.width = cn + '%'; el.firstChild.style.background = cn < 30 ? '#ff5a5f' : cn < 60 ? '#ffb13d' : '#e0457b'; el.lastChild.textContent = L('canYazi2', cn); } /* oyuncunun kendi canı */ $('can').firstChild.style.width = hp + '%'; $('can').firstChild.style.background = hp < 35 ? '#ff5a5f' : '#3fa7ff'; $('bilgi').innerHTML = `🔧${L('yuzde', hp)} 🌡${L('yuzde', t.ht)} 📦${V.cr.filter((c) => c).length}/4${t.tk >= 0 ? ` · 🍗${L('yuzde', t.tk)} 🍌${(t.ez || [])[0]} 🍊${(t.ez || [])[1]} 🥩${(t.ez || [])[2]}` : ''}<br>${t.sn ? L('gidilen', t.tp) : Math.max(0, Math.round((t.hd || LEN) - t.Z)) + ' m'} · ⭐${me ? me.pu || 0 : 0} · ${t.gr ? L('geriVites') + ' ' : ''}${Math.round(Math.abs(t.v) * 3.6)} ${L('kmh')}`; $('oda').textContent = L('oda') + ' ' + net.odaKodu; }
}
export const fit = () => { ren.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < innerHeight ? 80 : 62; cam.updateProjectionMatrix(); }; addEventListener('resize', fit); fit();
