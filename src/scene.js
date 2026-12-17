// Sahne: three.js nesneleri (kamyon, dünya, araçlar). Çizim döngüsü hud.js içinde.
import * as THREE from 'three';
import { KENNEY, loadModel, scatter, spawn } from './models.js';
import { ui } from './state.js';
import { TRAMP, SAL, SEZ, DIREKSIYON, DIR_EGIM, BOX, BUMP, CEP, cepGen, DAG, DKAYA, DKOY, DOK, DTAS, KENAR, TESIS, HZ, INLET, LEN, OBS, PER, POLZ, TK, WHEEL, Z0, clamp, cx, dagSag, dagSol, karK, kesit, kopyaZ, koyK, srnd, yH } from './world.js';
import { AIR, BARBEKU, BARR, CR, DEPO, DRL, EXT, KOL, KOL_BOY, POMPA, POMPA_SAP, RAD, SPOT, TAHTA, TEZGAH } from './sim.js';

// ---------- görüntü ----------
export const ren = new THREE.WebGLRenderer({ antialias: true }); ren.setPixelRatio(ui.kalite === 0 ? 1 : ui.kalite === 1 ? Math.min(1.5, devicePixelRatio) : Math.min(2, devicePixelRatio)); document.body.appendChild(ren.domElement);
ren.shadowMap.enabled = ui.kalite > 0; ren.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd4ff); scene.fog = new THREE.Fog(0x9fd4ff, 70, 230);
export const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 400);
scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x7a8a5c, 1.25)); export const sun = new THREE.DirectionalLight(0xfff1d6, 2.0); sun.position.set(9, 20, -7); scene.add(sun);
// güneş gölgesi: kamyon hep sahnenin ortasında olduğu için gölge alanı sabit
sun.castShadow = ui.kalite > 0; sun.shadow.mapSize.set(ui.kalite > 1 ? 2048 : 1024, ui.kalite > 1 ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 30, bottom: -34, near: 1, far: 70 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
export const M = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o }), UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
export const ZEMIN = 0x377e59; // zemin rengi: model karolarının çimiyle aynı olmalı
export const BG = new THREE.BoxGeometry(1, 1, 1), SG = new THREE.SphereGeometry(1, 16, 12), CG = new THREE.CylinderGeometry(1, 1, 1, 10);
export const boxMesh = (b, par) => { const m = new THREE.Mesh(BG, M(b.c)); m.scale.set(b.b[0] - b.a[0], b.b[1] - b.a[1], b.b[2] - b.a[2]); m.position.set((b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2, (b.a[2] + b.b[2]) / 2); m.castShadow = m.receiveShadow = true; par.add(m); b.mesh = m; return m; };
export const add = (par, geo, mat, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = !mat.transparent && !mat.isMeshBasicMaterial; m.receiveShadow = !mat.transparent; par.add(m); return m; };
export const truck = new THREE.Group(); scene.add(truck);
export const cabG = new THREE.Group(); cabG.position.z = HZ; truck.add(cabG); export const cabIn = new THREE.Group(); cabIn.position.z = -HZ; cabG.add(cabIn); // çekici: mafsal etrafında döner
for (const b of BOX) if (b !== TK && b.tag !== 'police' && b.tag !== 'crate' && b.tag !== 'sezlong') boxMesh(b, b.cab ? cabIn : truck);
add(truck, CG, M(0x333333), 0, 0.9, HZ, 0.22, 0.5, 0.22); // mafsal pimi
export const marks = WHEEL.map((w) => add(truck, CG, new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true }), Math.sign(w[0]) * 1.05, 1.32, clamp(w[2], -5.4, 0.55), 0.42, 0.03, 0.42)); // patlak lastik için durulacak yer
export const wheels = WHEEL.map((w, i) => { const par = i < 2 ? cabIn : truck, m = add(par, CG, M(0x222222), w[0], w[1], w[2], 0.55, 0.44, 0.55); m.rotation.z = Math.PI / 2; add(par, CG, M(0x8d8d92), w[0] - Math.sign(w[0]) * 0.12, w[1], w[2], 0.12, 0.3, 0.12).rotation.z = Math.PI / 2; return m; }); // tekerler gövdeden dışarıda, aksla bağlı
// koltuklar: oturak + sırtlık tek grup; koltuk fırlatınca grup havaya uçar (hud.js)
export const koltuk = [null, [0.7], [-0.7]].map((k, s) => { if (!k) return null; // şoför ve yolcu koltuğu aynı
  const g = new THREE.Group(); g.position.set(k[0], 1.3, 1.9); cabIn.add(g); g.userData.ev = g.position.clone();
  const otur = BOX.filter((b) => b.tag === 'seat')[s - 1].mesh; otur.position.sub(g.position); g.add(otur);
  // deri koltuk: minder, yan destekler, yüksek sırtlık, baş dayama, orta şerit, kolçak, yay
  const deri = M(0x5a3d2b), acik = M(0xc9a36a), koyuD = M(0x3b281c); otur.material = koyuD;
  add(g, BG, deri, 0, 0.35, 0.02, 0.74, 0.12, 0.76); add(g, BG, acik, 0, 0.415, 0.02, 0.26, 0.01, 0.7);
  for (const u of [-1, 1]) { add(g, BG, koyuD, u * 0.37, 0.4, 0.02, 0.1, 0.16, 0.74); add(g, BG, koyuD, u * 0.36, 1.0, -0.4, 0.1, 1.1, 0.2); }
  const sirt = add(g, BG, deri, 0, 1.0, -0.44, 0.7, 1.2, 0.14); sirt.rotation.x = -0.06; add(g, BG, acik, 0, 1.0, -0.365, 0.24, 1.05, 0.01).rotation.x = -0.06;
  add(g, BG, koyuD, 0, 1.76, -0.47, 0.4, 0.26, 0.15); add(g, CG, M(0x888888), 0, 1.62, -0.47, 0.025, 0.14, 0.025);
  add(g, BG, koyuD, k[0] > 0 ? -0.46 : 0.46, 0.62, -0.05, 0.08, 0.06, 0.5); add(g, CG, M(0x888888), 0, -0.15, 0, 0.05, 0.3, 0.05);
  return g; });
add(truck, CG, M(0xffd23f), INLET[0], 1.65, INLET[2], 0.09, 0.7, 0.09); add(truck, CG, M(0x222222), INLET[0], 2.0, INLET[2], 0.16, 0.08, 0.16);
export const swheel = new THREE.Group(); swheel.position.set(...DIREKSIYON); swheel.rotation.x = DIR_EGIM; /* kolların yetiştiği yerde */ cabIn.add(swheel);
add(swheel, new THREE.TorusGeometry(0.3, 0.045, 8, 24), M(0x111111), 0, 0, 0); add(swheel, BG, M(0x111111), 0, 0, 0, 0.6, 0.06, 0.04); add(swheel, BG, M(0xd8432f), 0, 0.15, 0, 0.06, 0.3, 0.04);
export const pedG = add(cabIn, BG, M(0x7bd389), 0.5, 1.5, 3.1, 0.16, 0.3, 0.06), pedB = add(cabIn, BG, M(0xff5a5f), 0.85, 1.5, 3.1, 0.2, 0.3, 0.06);
export const gauge = add(cabIn, CG, M(0xf5f0e8), 0.7, 2.45, 3.18, 0.16, 0.02, 0.16); gauge.rotation.x = Math.PI / 2;
export const needle = add(cabIn, BG, M(0xd8432f), 0.7, 2.15, 3.16, 0.02, 0.14, 0.02);
add(truck, BG, M(0x2e6da4), AIR[0], 1.55, AIR[2] - 0.1, 0.6, 0.5, 0.45); add(truck, CG, M(0xd8432f), AIR[0], 1.55, AIR[2] - 0.1, 0.2, 0.62, 0.2).rotation.z = Math.PI / 2; add(truck, CG, M(0xf5f0e8), AIR[0] - 0.18, 1.82, AIR[2] - 0.1, 0.09, 0.03, 0.09).rotation.x = Math.PI / 2; // kompresör
export const airTip = add(scene, CG, M(0xff8a1f), 0, 0, 0, 0.06, 0.3, 0.06), airHose = add(scene, CG, M(0xc0392b), 0, 0, 0, 1), airA = new THREE.Vector3(AIR[0], AIR[1] - 0.1, AIR[2]);
add(truck, BG, M(0xf2b632), DRL[0], 1.55, DRL[2] - 0.1, 0.6, 0.5, 0.45); add(truck, BG, M(0x222222), DRL[0], 1.55, DRL[2] - 0.1, 0.62, 0.12, 0.47); add(truck, CG, M(0x222222), DRL[0] + 0.18, 1.82, DRL[2] - 0.1, 0.09, 0.03, 0.09).rotation.x = Math.PI / 2; // tamir kutusu
export const drill = new THREE.Group(); scene.add(drill); add(drill, BG, M(0xf2b632), 0, 0, 0, 0.13, 0.17, 0.32); add(drill, BG, M(0x222222), 0, -0.17, -0.08, 0.1, 0.22, 0.1); add(drill, CG, M(0x444444), 0, 0, 0.2, 0.05, 0.08, 0.05).rotation.x = Math.PI / 2;
export const drBit = add(drill, CG, M(0xcfd3da), 0, 0, 0.34, 0.018, 0.22, 0.018); drBit.rotation.x = Math.PI / 2; add(drBit, BG, M(0x777777), 0, 0, 0, 2.2, 0.5, 0.6);
export const drCable = add(scene, CG, M(0x111111), 0, 0, 0, 1), drA = new THREE.Vector3(DRL[0], DRL[1] - 0.1, DRL[2]);
export const dmgMark = SPOT.map((p) => add(truck, CG, new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true }), Math.sign(p[0]) * 1.05, 1.32, p[2], 0.42, 0.03, 0.42)); // tamir için durulacak yer
export const dmgDent = SPOT.map((p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); add(g, BG, M(0x1d1a18), 0, 0, 0, 0.16, 0.56, 1.3); add(g, BG, M(0x1d1a18), 0, -0.05, 0.3, 0.2, 0.3, 0.3).rotation.y = 0.5; add(g, BG, M(0x6b3a1a), 0, 0.1, -0.35, 0.19, 0.2, 0.25).rotation.y = -0.4; truck.add(g); return g; });
export const mkTag = (x, y, z) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); sp.position.set(x, y, z); sp.scale.set(1.7, 0.85, 1); sp.visible = false; sp.renderOrder = 5; truck.add(sp); return { sp, c, tx, v: -1 }; };
export const dmgTag = SPOT.map((p) => mkTag(Math.sign(p[0]) * 2.3, 2.5, p[2]));
export const hpTag = WHEEL.map((w) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); sp.position.set(Math.sign(w[0]) * 2.7, 1.7, w[2]); sp.scale.set(1.7, 0.85, 1); sp.visible = false; sp.renderOrder = 5; truck.add(sp); return { sp, c, tx, v: -1 }; });
// buğulu ön cam: yalnız şoför kamerasında görünür, dışarısı hayal meyal seçilir
export const glass = add(cabIn, new THREE.PlaneGeometry(10, 4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = 'rgba(226,234,240,0.92)'; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { const x = srnd() * 256, y = srnd() * 256, r = 18 + srnd() * 46, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }), 0, 3.0, 3.38); glass.scale.set(0.29, 0.155, 1); glass.visible = false; glass.renderOrder = 4;
// erzak deposu (eski yağ varilinin yerinde): ahşap sandık, içinde meyveler; kapağında etiket
{ const g = new THREE.Group(); g.position.set(DEPO[0], 1.3, DEPO[2] - 0.05); truck.add(g); g.visible = false; // erzak kalktı (2026-12-16): depo görünmez
  add(g, BG, M(0x9a6b42), 0, 0.3, 0, 0.75, 0.6, 0.6); add(g, BG, M(0x7a5232), 0, 0.3, 0.305, 0.75, 0.08, 0.01); add(g, BG, M(0x7a5232), 0, 0.1, 0.305, 0.75, 0.08, 0.01);
  for (const [x, z, c] of [[-0.2, 0.1, 0xffd23f], [0.02, 0.12, 0xffd23f], [0.22, 0.05, 0xff8a1f], [-0.1, -0.12, 0xff8a1f], [0.15, -0.14, 0xc0392b]]) add(g, SG, M(c), x, 0.63, z, 0.1); }
// barbekü: ayaklı mangal, ızgara; et kızarırken köz parlar ve duman çıkar (hud.js)
export const barbeku = new THREE.Group(); barbeku.position.set(BARBEKU[0], 1.3, BARBEKU[2]); truck.add(barbeku); barbeku.visible = false; // erzak kalktı: ızgara görünmez
for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) add(barbeku, CG, M(0x333333), x, 0.25, z, 0.02, 0.5, 0.02);
add(barbeku, BG, M(0x23262d), 0, 0.55, 0, 0.6, 0.18, 0.44); export const koz = add(barbeku, BG, new THREE.MeshBasicMaterial({ color: 0x4a1a0a }), 0, 0.645, 0, 0.52, 0.02, 0.36);
for (let i = -2; i <= 2; i++) add(barbeku, BG, M(0x9aa1ab), i * 0.1, 0.67, 0, 0.015, 0.012, 0.4);
export const izgaraEt = add(barbeku, BG, M(0x8a3b2e), 0, 0.7, 0, 0.22, 0.05, 0.16); izgaraEt.visible = false;
// satıcı arabası (DOK kutusunun üstü): tenteli tezgâh, erzak kasaları, tekerlekler — yalnız tesiste dururken görünür
export const satici = new THREE.Group(); satici.visible = false; truck.add(satici);
{ const ox = (DOK.a[0] + DOK.b[0]) / 2, oz = (DOK.a[2] + DOK.b[2]) / 2;
  for (const [x, z] of [[DOK.a[0] + 0.3, DOK.a[2] + 0.4], [DOK.a[0] + 0.3, DOK.b[2] - 0.4]]) add(satici, CG, M(0x222222), x - 0.2, 0.4, z, 0.4, 0.2, 0.4).rotation.z = Math.PI / 2;
  add(satici, BG, M(0xc9a36a), TEZGAH[0] - 0.55, 1.75, TEZGAH[2], 0.7, 0.9, 2.4); // tezgâh
  for (const [x, z] of [[-0.9, -1.2], [-0.9, 1.2], [-0.2, -1.2], [-0.2, 1.2]]) add(satici, CG, M(0x8a8f98), TEZGAH[0] + x, 2.4, TEZGAH[2] + z, 0.03, 2.2, 0.03);
  const tente = add(satici, BG, M(0xd8432f), TEZGAH[0] - 0.55, 3.55, TEZGAH[2], 1.1, 0.06, 2.8); tente.rotation.z = 0.12; for (let i = -1; i <= 1; i++) add(satici, BG, M(0xf4efe2), TEZGAH[0] - 0.55, 3.56, TEZGAH[2] + i * 0.93, 1.1, 0.062, 0.46).rotation.z = 0.12;
  satici.userData.ox = ox; satici.userData.oz = oz; }
export const saticiKasa = [-0.8, 0, 0.8].map((z) => { const g = new THREE.Group(); g.position.set(TEZGAH[0] - 0.45, 2.2, TEZGAH[2] + z); satici.add(g); add(g, BG, M(0xb07a3a), 0, 0.14, 0, 0.5, 0.28, 0.5); for (const [x, c] of [[-0.12, 0xffd23f], [0.1, 0xff8a1f], [0, 0x8a3b2e]]) add(g, SG, M(c), x, 0.33, x * 0.6, 0.09); return g; });

export function mkPolice(g) { const kutu = new THREE.Group(), isik = []; g.add(kutu); // model gelene kadar kutu gövde görünür
  loadModel(KENNEY + 'car/police.glb').then((m) => { if (!m) return; const c = m.clone(); c.scale.setScalar(1.45); g.add(c); kutu.visible = false; isik.forEach((l) => { l.position.set(l.position.x * 0.8, 2.02, -0.25); l.scale.set(0.5, 0.14, 0.26); }); });
  add(kutu, BG, M(0xf2f2f2), 0, 0.875, 0, 2.0, 0.85, 4.4); add(kutu, BG, M(0x1f3a6b), 0, 0.9, 0, 2.03, 0.24, 4.43); add(kutu, BG, M(0x26364f), 0, 1.575, -0.4, 1.7, 0.55, 1.8); add(kutu, BG, M(0x222222), 0, 0.75, 2.26, 1.9, 0.5, 0.14);
  for (const x of [-1, 1]) for (const z of [-1.4, 1.4]) add(kutu, CG, M(0x222222), x, 0.42, z, 0.42, 0.3, 0.42).rotation.z = Math.PI / 2;
  isik.push(add(g, BG, new THREE.MeshBasicMaterial({ color: 0xff2d2d }), 0.36, 1.94, -0.4, 0.62, 0.16, 0.3), add(g, BG, new THREE.MeshBasicMaterial({ color: 0x2d6bff }), -0.36, 1.94, -0.4, 0.62, 0.16, 0.3)); return isik; }
export const pol = new THREE.Group(); pol.visible = false; scene.add(pol); export const polL = mkPolice(pol);
export const crM = CR.map(() => { const g = new THREE.Group(); add(g, BG, M(0xb07a3a), 0, 1.6, 0, 0.6, 0.6, 0.6); add(g, BG, M(0x7a4d28), 0, 1.6, 0, 0.62, 0.1, 0.62); add(g, BG, M(0x7a4d28), 0, 1.6, 0, 0.1, 0.62, 0.62); add(g, BG, M(0x7a4d28), 0, 1.6, 0, 0.62, 0.62, 0.1); truck.add(g); return g; }); // yük sandıkları
export const exM = new THREE.Group(); scene.add(exM); add(exM, CG, M(0xd8232a), 0, 0, 0, 0.1, 0.46, 0.1); add(exM, CG, M(0x222222), 0, 0.27, 0, 0.04, 0.1, 0.04); add(exM, BG, M(0x222222), 0, 0.3, 0.09, 0.04, 0.04, 0.2); add(truck, BG, M(0x555555), EXT[0] - 0.14, EXT[1], EXT[2], 0.05, 0.5, 0.3); // söndürücü + askısı
export const fireG = new THREE.Group(); fireG.visible = false; truck.add(fireG); export const flames = [0xff7a1a, 0xffc21a, 0xff4a1a, 0xffe07a].map((c, i) => add(fireG, new THREE.ConeGeometry(0.28, 0.9, 7), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 }), [0, 0.25, -0.22, 0.05][i], 1.75, [0, 0.15, 0.1, -0.22][i]));
add(cabIn, CG, M(0x555555), RAD[0], 1.6, RAD[2], 0.07, 0.6, 0.07); add(cabIn, CG, M(0x3fa7ff), RAD[0], 1.93, RAD[2], 0.13, 0.08, 0.13); // radyatör su kapağı
export const steam = Array.from({ length: 6 }, () => add(cabIn, SG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), 0, 2.3, 4.5, 0.3));
// şoförün sisi: ilerisini örten yatay sis örtüsü (yalnız şoför kamerasında)
export const fogS = add(scene, new THREE.PlaneGeometry(600, 300), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, map: (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1024; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, 'rgba(214,230,244,0)'); gr.addColorStop(0.009, 'rgba(214,230,244,0.98)'); gr.addColorStop(1, 'rgba(214,230,244,1)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 1024); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }), 0, 2.4, 158); fogS.rotation.x = -Math.PI / 2; fogS.visible = false; fogS.renderOrder = 3;
export const cam2 = new THREE.PerspectiveCamera(50, 1.6, 1, 400); cam2.position.set(0, 46, 8); cam2.lookAt(0, 0, 72); // yolcunun ileri görüş penceresi
export const rainP = (() => { const n = 500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = srnd() * 50 - 25; pos[i * 3 + 1] = srnd() * 16; pos[i * 3 + 2] = srnd() * 60 - 20; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfeaf5, size: 0.09, transparent: true, opacity: 0.7, fog: false })); p.visible = false; scene.add(p); return p; })();
export const SKY = new THREE.Color(0x9fd4ff), GRAY = new THREE.Color(0x76858f);
export const tanker = new THREE.Group(); scene.add(tanker);
// tankerin gövdesi, kabini ve tekerleri detail.js içinde kurulur
export const valve = add(tanker, new THREE.TorusGeometry(0.22, 0.05, 8, 16), M(0xd8432f), 0, 2.3, -2); valve.rotation.x = Math.PI / 2; add(tanker, CG, M(0x555555), 0, 2.15, -2, 0.05, 0.3, 0.05);
export const nozzle = add(scene, CG, M(0xffd23f), 0, -5, 0, 0.08, 0.35, 0.08); export const hoseMat = M(0x222222);
export const pivot = new THREE.Group(), world = new THREE.Group(); pivot.add(world); scene.add(pivot);
{ const zemin = add(world, new THREE.PlaneGeometry(900, LEN + 900), M(ZEMIN), 0, -0.05, LEN / 2); zemin.rotation.x = -Math.PI / 2; zemin.castShadow = false; }
// Yol boyunca uzanan tekrar eden parçaları (çizgi, ray, direk) z'ye göre 200 m'lik dilimlere böler.
// Her dilim ayrı bir InstancedMesh olur; three.js görüş alanı dışındaki dilimleri çizmez.
class Dilimli {
  constructor(geo, mat, { golge = false, boy = 200 } = {}) { this.geo = geo; this.mat = mat; this.golge = golge; this.boy = boy; this.dilim = new Map(); }
  ekle(o) { // o: konumu, dönüşü ve ölçeği ayarlanmış Object3D
    o.updateMatrix(); const k = Math.floor(o.position.z / this.boy);
    if (!this.dilim.has(k)) this.dilim.set(k, []);
    this.dilim.get(k).push(o.matrix.clone());
  }
  bitir(parent) {
    for (const L of this.dilim.values()) {
      const im = new THREE.InstancedMesh(this.geo, this.mat, L.length); L.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = this.golge; im.receiveShadow = true; im.computeBoundingSphere(); parent.add(im);
    }
  }
}
{ const pos = [], idx = []; let n = 0; for (let z = -80; z <= LEN + 120; z += 4, n++) { const c = cx(z); pos.push(c + 6.5, 0, z, c - 6.5, 0, z); if (n) { const a = n * 2; idx.push(a - 2, a, a - 1, a - 1, a, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const yol = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x4a4d55, side: THREE.DoubleSide })); yol.receiveShadow = true; world.add(yol);
  // banket (toprak şerit) ve kenar çizgileri
  const bp = [], bi = []; let k = 0; for (let z = -80; z <= LEN + 120; z += 4, k++) { const c = cx(z); bp.push(c + 8.2, -0.02, z, c - 8.2, -0.02, z); if (k) { const a = k * 2; bi.push(a - 2, a, a - 1, a - 1, a, a + 1); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); const banket = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ color: 0x9a8a66, side: THREE.DoubleSide })); banket.receiveShadow = true; world.add(banket);
  // kenar çizgileri
  const kenar = new Dilimli(BG, new THREE.MeshBasicMaterial({ color: 0xf2f2ea })), o = new THREE.Object3D();
  for (let z = -80; z < LEN + 120; z += 4) for (const sd of [-1, 1]) {
    const x0 = cx(z), x1 = cx(z + 4);
    o.position.set((x0 + x1) / 2 + sd * 6.1, 0.02, z + 2); o.rotation.set(0, Math.atan2(x1 - x0, 4), 0); o.scale.set(0.16, 0.02, Math.hypot(4, x1 - x0) + 0.03); kenar.ekle(o);
  }
  kenar.bitir(world); }
{ // orta şerit çizgileri
  const orta = new Dilimli(BG, new THREE.MeshBasicMaterial({ color: 0xffffff })), o = new THREE.Object3D();
  for (let z = -80; z < LEN + 120; z += 10) { o.position.set(cx(z), 0.02, z); /* 10 m: döngü (2000 m) çizgilerle hizalı */ o.scale.set(0.25, 0.02, 3.5); o.rotation.set(0, Math.atan2(cx(z + 1) - cx(z), 1), 0); orta.ekle(o); }
  orta.bitir(world);
}
// yol kenarı süsleri: bariyerle manzara karoları arasındaki şeride ağaç, kaya, çalı, çiçek (Nature Kit). Düşük kalitede yok.
if (ui.kalite > 0) { let t2 = 987654321; const r = () => { t2 = (t2 * 1664525 + 1013904223) >>> 0; return t2 / 4294967296; }, N = KENNEY + 'nature/', yer = {};
  const TUR = [['grass_large', 16, 3.2, 0], ['grass', 10, 3.2, 0], ['plant_bush', 7, 4, 0], ['plant_bushLarge', 5, 4.5, 0], ['plant_bushDetailed', 4, 4, 0], ['flower_redA', 4, 3.4, 0], ['flower_yellowA', 4, 3.4, 0], ['flower_purpleA', 4, 3.4, 0], ['rock_smallA', 3, 3, 0], ['rock_smallB', 3, 3, 0], ['rock_smallC', 2, 3, 0], ['rock_largeA', 2, 3.2, 1], ['rock_largeB', 2, 3.2, 1], ['stump_round', 2, 3.5, 0], ['log_stack', 1.5, 3.5, 1], ['mushroom_redGroup', 1.5, 3, 0], ['tree_oak', 2.5, 5.2, 1], ['tree_default', 2.5, 4.6, 1], ['tree_detailed', 2, 4.8, 1], ['tree_fat', 2, 5, 1], ['tree_pineRoundA', 2.5, 5.2, 1], ['tree_pineTallA', 2, 5.2, 1]];
  const top = TUR.reduce((a, t) => a + t[1], 0) / (ui.kalite > 1 ? 0.62 : 0.34); // geri kalan olasılık: boş
  for (let z = -60; z < Z0 + PER; z += 2.6) for (const sd of [-1, 1]) { let u = r() * top; const d = 10.7 + r() * 3.6, ry = r() * 6.28, bs = 0.8 + r() * 0.45;
    if (sd < 0 && cepGen(0, z) > 0.2) { r(); r(); r(); r(); continue; } // tesis cebinde süs yok
    if (sd < 0 && POLZ.some((p) => Math.abs(p - z) < 9)) continue; // radar polisinin önünü kapatma
    for (const t of TUR) { if ((u -= t[1]) < 0) { (yer[t[0]] = yer[t[0]] || []).push([cx(z) + sd * (t[3] ? Math.max(d, 11.6) : d), 0, z, t[2] * bs, ry]); break; } } }
  for (const k in yer) for (const y of yer[k].slice()) if (kopyaZ(y[2])) yer[k].push([y[0], y[1], y[2] + PER, y[3], y[4]]); // döngü kopyası
  for (const t of TUR) if (yer[t[0]]) scatter(N + t[0] + '.glb', world, yer[t[0]], { golge: !!t[3] }); }
// yol kenarı manzarası: Kenney karoları (orman, çadır, boş arazi) ve yer yer küçük köyler. Modeller gelene kadar boş görünür.
{ const R = KENNEY + 'racing/', C = KENNEY + 'city/', KARO = [R + 'decoration-forest.glb', R + 'decoration-forest.glb', R + 'decoration-forest.glb', R + 'decoration-empty.glb', R + 'decoration-tents.glb'], BINA = ['building-small-a', 'building-small-b', 'building-small-c', 'building-small-d', 'building-garage'];
  const koy = []; // [model, x, y, z, ölçek, dönüş] — önce toplanır, döngü kopyası eklenip sonra yerleştirilir
  for (let z = -70; z < Z0 + PER; z += 16.5) for (const sd of [-1, 1]) { const ry = Math.atan2(cx(z + 1) - cx(z), 1), koyMu = ((z / 16.5) | 0) % 19 === (sd > 0 ? 6 : 14);
    for (let sira = 0; sira < (ui.kalite > 1 ? 2 : 1); sira++) { if (ui.kalite < 1 && ((z / 16.5) | 0) % 2) { srnd(); continue; } const x = cx(z) + sd * (22.5 + sira * 16.2), r = srnd(); if (sd < 0 && sira === 0 && cepGen(0, z) > CEP * 0.5) continue; /* tesisin yeri */
      if (koyMu && sira === 0) for (let b = 0; b < 2; b++) koy.push([C + BINA[(r * 5 + b * 2) % 5 | 0] + '.glb', x - sd * 3 + (b ? sd * 7 : 0), 0, z + (b ? 4 : -3.5), 7.5, ry + (sd > 0 ? -Math.PI / 2 : Math.PI / 2)]);
      else if (sira === 0 || r < 0.6) koy.push([KARO[(r * 97) % KARO.length | 0], x, 0.01, z, 1.62, ry + ((r * 4) | 0) * Math.PI / 2]); } }
  for (const k of koy.slice()) if (kopyaZ(k[3])) koy.push([k[0], k[1], k[2], k[3] + PER, k[4], k[5]]);
  for (const k of koy) spawn(k[0], world, k[1], k[2], k[3], k[4], k[5]); }

{ // yol kenarı bariyerleri: ray ve direkler
  const ray = new Dilimli(BG, M(0xc9ced6), { golge: true }), direk = new Dilimli(BG, M(0x7d828c), { golge: true }), o = new THREE.Object3D();
  for (let z = -80; z < LEN + 120; z += 4) for (const sd of [1, -1]) {
    const cg = sd < 0 ? cepGen(0, z) : 0, x0 = cx(z) - cg, x1 = cx(z + 4) - (sd < 0 ? cepGen(0, z + 4) : 0), off = sd * BARR; // sağ bariyer tesis cebinin dışından dolanır
    o.rotation.set(0, Math.atan2(x1 - x0, 4), 0);
    o.position.set((x0 + x1) / 2 + off, 0.68, z + 2); o.scale.set(0.1, 0.34, Math.hypot(4, x1 - x0) + 0.05); ray.ekle(o);
    o.position.set(x0 + off + sd * 0.1, 0.42, z); o.scale.set(0.14, 0.84, 0.14); direk.ekle(o);
  }
  ray.bitir(world); direk.bitir(world); }
export const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const polPark = POLZ.map((z) => { const g = new THREE.Group(); g.position.set(cx(z) - BARR - 1.9, 0, z); g.rotation.y = Math.atan2(cx(z + 1) - cx(z), 1); mkPolice(g); world.add(g); // radar: bariyerin dışında bekleyen polis + hız levhası
  const zs = z - 75, xs = cx(zs) + BARR + 0.9; add(world, BG, M(0x888888), xs, 1.3, zs, 0.12, 2.6, 0.12); const lv = add(world, new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ transparent: true, map: tex(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.lineWidth = 13; c.strokeStyle = '#d8232a'; c.stroke(); c.fillStyle = '#111'; c.font = '64px system-ui,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🚓', 64, 70); /* polis noktası levhası */ }) }), xs, 3.0, zs - 0.08); lv.rotation.y = Math.PI; return g; });
export const oilM = Array.from({ length: 5 }, () => { const m = add(world, CG, new THREE.MeshBasicMaterial({ color: 0x15110d, transparent: true, opacity: 0.85 }), 0, 0.03, 0, 2.3, 0.02, 2.9); m.visible = false; return m; });
export const obsMesh = OBS.map((o) => { const g = new THREE.Group(); g.position.set(o.x, 0, o.z);
  if (o.gate) { add(g, BG, M(0xd8232a), 0, 0.9, 0, 7.4, 1.8, 0.6); for (const k of [-2.6, -0.85, 0.9, 2.65]) add(g, BG, M(0xffffff), k, 0.9, -0.02, 0.85, 1.8, 0.6); add(g, BG, M(0xffd23f), 0, 2.3, 0, 7.4, 0.5, 0.2);
    for (let k = 1; k <= 9; k++) { const z = o.z - k * 6; spawn(KENNEY + 'car/cone.glb', world, cx(z), 0, z, 1.15); } world.add(g); return g; }
  { const kutu = new THREE.Group(), i = o.es ?? OBS.indexOf(o), sd = i % 2 ? 1 : -1; /* döngü kopyası aslıyla aynı araba */ g.add(kutu); // arızalı araba: yola yan durmuş, önünde koniler (model gelmezse kırmızı-beyaz bariyer kalır)
    spawn(KENNEY + 'car/' + ['sedan', 'taxi', 'van', 'suv', 'hatchback-sports'][i % 5] + '.glb', g, 0, 0, 0, 1.5, sd * (Math.PI / 2 + 0.25)).then((c) => { if (!c) return; kutu.visible = false; for (const x of [-2.4, 0, 2.4]) spawn(KENNEY + 'car/cone.glb', g, x, 0, -2.6, 1.15); });
    add(kutu, BG, M(0xff5a5f), 0, 0.6, 0, 3, 1.2, 0.5); add(kutu, BG, M(0xffffff), 0, 0.6, 0.02, 1, 1.2, 0.5); world.add(g); return g; } add(g, BG, M(0xff5a5f), 0, 0.6, 0, 3, 1.2, 0.5); add(g, BG, M(0xffffff), 0, 0.6, 0.02, 1, 1.2, 0.5); world.add(g); return g; });
// Seyircinin yola koyduğu engeller (sim.js T.engel, en çok 3): yan durmuş araba, önünde koniler. hud.js konumlar, ad etiketini ekler.
// Salıncak: korkuluğa dikili direk, dışarı uzanan kol, iki ip ve tahta oturak. İp ve oturak 'ip' grubunda: hud.js sallar.
export const salMesh = SAL.map((s) => {
  const ahsap = M(0x8a5a32), demir = M(0x2b2f36), ipM = M(0xd9c79a);
  const g = new THREE.Group(); g.position.set(0, 0, s.z); truck.add(g);
  add(g, BG, demir, s.s * 1.45, 2.42, 0, 0.09, 1.24, 0.09); // direk (korkuluğun üstünden)
  add(g, BG, demir, s.s * 1.83, s.ust + 0.04, 0, 0.86, 0.08, 0.09); // dışarı uzanan kol
  const destek = add(g, BG, demir, s.s * 1.63, 2.72, 0, 0.06, 0.6, 0.06); destek.rotation.z = s.s * -0.85; // çapraz destek
  const ip = new THREE.Group(); ip.position.set(s.x, s.ust, 0); g.add(ip);
  for (const dx of [-0.24, 0.24]) add(ip, BG, ipM, dx, -s.ip / 2, 0, 0.025, s.ip, 0.025);
  add(ip, BG, ahsap, 0, -s.ip - 0.02, 0, 0.6, 0.05, 0.3); // oturak
  return ip;
});
// Tramplen (yalnız hediyeyle görünür): mavi çerçeve, kısa ayaklar, yaylar, siyah minder. hud.js açar ve minderi çökertir.
export const trampMesh = (() => {
  const g = new THREE.Group(); g.position.set(TRAMP.x, 1.3, TRAMP.z); g.visible = false; truck.add(g);
  const r = TRAMP.r, h = TRAMP.y - 1.3, mavi = M(0x2f7de1), demir = M(0x9aa3ad);
  const cerceve = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 28), mavi); cerceve.rotation.x = Math.PI / 2; cerceve.position.y = h; cerceve.castShadow = true; g.add(cerceve);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(g, CG, demir, Math.cos(a) * r, h / 2, Math.sin(a) * r, 0.035, h, 0.035); } // ayaklar
  const yay = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, m = add(g, CG, demir, Math.cos(a) * (r - 0.07), h, Math.sin(a) * (r - 0.07), 0.012, 0.14, 0.012); m.rotation.set(0, -a, Math.PI / 2); yay.push(m); }
  const minder = add(g, CG, M(0x1d1d22), 0, h, 0, r - 0.12, 0.02, r - 0.12);
  return { g, minder, h };
})();
export const engelMesh = [0, 1, 2].map((i) => {
  const g = new THREE.Group(); g.visible = false; world.add(g);
  const yedek = new THREE.Group(); g.add(yedek); // model gelmezse kırmızı-beyaz bariyer
  add(yedek, BG, M(0xff5a5f), 0, 0.6, 0, 5, 1.2, 0.5); add(yedek, BG, M(0xffffff), 0, 0.6, 0.02, 1.4, 1.2, 0.5);
  spawn(KENNEY + 'car/' + ['van', 'sedan', 'taxi'][i] + '.glb', g, 0, 0, 0, 1.5, Math.PI / 2 + 0.2).then((c) => { if (!c) return; yedek.visible = false; for (const x of [-2.6, -0.9, 0.9, 2.6]) spawn(KENNEY + 'car/cone.glb', g, x, 0, -2.6, 1.15); });
  return g;
});
// hedef çizgisi: aşamanın uzunluğuna göre hud.js taşır
export const bitis = new THREE.Group(); world.add(bitis);
add(bitis, BG, M(0x222222), 10, 4, 0, 0.5, 8, 0.5); add(bitis, BG, M(0x222222), -10, 4, 0, 0.5, 8, 0.5); add(bitis, BG, M(0xffe14d), 0, 7.5, 0, 20.5, 1.4, 0.4);
add(bitis, new THREE.PlaneGeometry(13, 1.6), new THREE.MeshBasicMaterial({ map: tex(256, 32, (g, w, h) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f2f2ea'; g.fillRect(x * 16, y * 16, 16, 16); } }) }), 0, 0.03, 0).rotation.x = -Math.PI / 2;
for (const z of BUMP) { const g = new THREE.Group(); g.position.set(cx(z), 0, z); g.rotation.y = Math.atan2(cx(z + 1) - cx(z), 1); for (let k = -3; k <= 3; k++) add(g, BG, M(k % 2 ? 0x222222 : 0xffd23f), k * 1.9, 0.08, 0, 1.9, 0.16, 0.9); world.add(g);
  const zs = z - 35, xs = cx(zs) - 10.4; add(world, BG, M(0x888888), xs, 1.2, zs, 0.12, 2.4, 0.12); const lv = add(world, BG, M(0xffd23f), xs, 2.7, zs, 1.1, 1.1, 0.08); lv.rotation.z = Math.PI / 4; }

// Ayarlardan grafik kalitesi: gölge ve çözünürlük hemen değişir; yol kenarı süslerinin yoğunluğu yeniden açınca.
export function kaliteUygula(k) {
  ui.kalite = k; try { localStorage.setItem('kk-kalite', k); } catch (e) {}
  ren.setPixelRatio(k === 0 ? 1 : k === 1 ? Math.min(1.5, devicePixelRatio) : Math.min(2, devicePixelRatio));
  ren.shadowMap.enabled = k > 0; sun.castShadow = k > 0; sun.shadow.mapSize.set(k > 1 ? 2048 : 1024, k > 1 ? 2048 : 1024);
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });
}

// Yolcunun kabin işleri: kapı dibinde yağ kolu (polise karşı yağ döker), torpidoda telsiz (tankeri çağırır)
export const yagKolu = new THREE.Group(); yagKolu.position.set(KOL[0], KOL[1], KOL[2]); cabIn.add(yagKolu);
add(cabIn, BG, M(0x3a3f48), KOL[0], KOL[1] + 0.04, KOL[2], 0.26, 0.08, 0.5); add(cabIn, BG, M(0xffd23f), KOL[0], KOL[1] + 0.085, KOL[2], 0.2, 0.01, 0.2); // kolun tabanı, sarı uyarı plakası
add(yagKolu, CG, M(0x9aa1ab), 0, KOL_BOY / 2, 0, 0.035, KOL_BOY, 0.035); add(yagKolu, CG, M(0xd8232a), 0, KOL_BOY, 0, 0.06, 0.2, 0.06); // sap ve kırmızı tutamak
// soğutma pompası (yolcu, torpidoda): gövde ve aşağı yukarı oynayan mavi kol
{ // soğutma pompası: tabandan yükselen gövde, ortasından çıkan mil ve T sap (sap elle birlikte iner kalkar)
  add(cabIn, CG, M(0x2a2f3a), POMPA[0], 1.4, POMPA[2], 0.2, 0.04, 0.2); // taban levhası
  add(cabIn, CG, M(0x39445a), POMPA[0], (1.4 + POMPA[1]) / 2, POMPA[2], 0.1, POMPA[1] - 1.4, 0.1); // gövde
  add(cabIn, CG, M(0x1c1f25), POMPA[0], POMPA[1] + 0.01, POMPA[2], 0.12, 0.03, 0.12); // kapak
}
export const pompaKol = new THREE.Group(); pompaKol.position.set(POMPA[0], POMPA[1], POMPA[2]); cabIn.add(pompaKol);
add(pompaKol, CG, M(0x9aa1ab), 0, POMPA_SAP / 2, 0, 0.025, POMPA_SAP, 0.025); // mil
add(pompaKol, CG, M(0x3fa7ff), 0, POMPA_SAP, 0, 0.04, 0.24, 0.04).rotation.z = Math.PI / 2; // T sap
// vites kolu ve el freni (iki koltuğun arasında)
add(cabIn, BG, M(0x23262d), 0, 1.36, 2.35, 0.34, 0.12, 0.9);
export const vites = new THREE.Group(); vites.position.set(0.05, 1.42, 2.55); cabIn.add(vites);
add(vites, CG, M(0x9aa1ab), 0, 0.3, 0, 0.022, 0.6, 0.022); add(vites, SG, M(0x15110d), 0, 0.62, 0, 0.065); add(vites, CG, M(0x15110d), 0, 0.03, 0, 0.07, 0.08, 0.07);
{ const ef = new THREE.Group(); ef.position.set(-0.08, 1.42, 2.05); ef.rotation.x = -0.9; cabIn.add(ef); add(ef, CG, M(0x9aa1ab), 0, 0.17, 0, 0.02, 0.34, 0.02); add(ef, CG, M(0x15110d), 0, 0.36, 0, 0.03, 0.12, 0.03); }
export const telsizM = new THREE.Group(); telsizM.position.set(-0.95, 2.05, 3.12); cabIn.add(telsizM);
add(telsizM, BG, M(0x2b3a2e), 0, 0, 0, 0.3, 0.12, 0.08); add(telsizM, BG, M(0x9dff8a), -0.05, 0.01, -0.045, 0.12, 0.05, 0.01); add(telsizM, CG, M(0x111111), 0.11, 0.12, 0, 0.012, 0.16, 0.012); // gövde, ekran, anten

// Tahta yığını (kırık kenara çakılacak tahtalar) ve kırık kenar görüntüleri
export const tahtaRenk = M(0xb98a52);
{ const g = new THREE.Group(); g.position.set(TAHTA[0], 1.3, TAHTA[2]); truck.add(g);
  for (let i = 0; i < 4; i++) { const m = add(g, BG, tahtaRenk, (i % 2) * 0.04 - 0.02, 0.04 + i * 0.07, (i % 3) * 0.05 - 0.05, 0.28, 0.06, 1.5); m.rotation.y = (i % 2 ? 0.05 : -0.04); } }
export const kirikM = KENAR.map((k) => { const g = new THREE.Group(); g.position.set(k.s * 1.45, 1.3, k.z); g.visible = false; truck.add(g);
  const boy = k.z1 - k.z0, kirik = M(0x6b4a2a); // iki uçta kalan kırık parçalar, ortası boş
  for (const u of [-1, 1]) { const m = add(g, BG, kirik, 0, 0.22, u * (boy / 2 - 0.18), 0.1, 0.36, 0.36); m.rotation.x = u * 0.35; }
  g.userData.isaret = add(g, CG, new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, depthWrite: false }), -k.s * 0.35, 0.03, 0, 0.6, 0.03, boy * 0.8);
  return g; });

// ---------- dağ yolu (harita 1): yalnız seçilince kurulur ----------
// Dar toprak yol, solda (+x) yükselen kaya duvarı, sağda (-x) uçurum ve aşağıda vadi. Yükseklik yH(z) (world.js).
export const dagG = new THREE.Group(); dagG.visible = false; world.add(dagG);
let dagKuruldu = false;
export function dagKur() {
  if (dagKuruldu) return; dagKuruldu = true;
  const hs = (x) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); }; // sabit sözde rastgele
  const VADI = -22, Y = DAG.yol, adim = 3, son = DAG.len + 150;
  // Pürüzsüz yüzeyler: her z için bir sıra nokta; komşu sıralar ortak köşelerle örülür (yumuşak gölge, üçgen görünmez).
  // Renk köşe başına: eğim (dik yer kaya, yatık yer yeşil), yükseklik ve geniş dalgalı bir ton farkı — yumuşak geçişli.
  const dalga = (x, z) => Math.sin(x * 0.11 + z * 0.023) * 0.5 + Math.sin(x * 0.037 - z * 0.051 + 1.7) * 0.5; // -1..1, geniş lekeler
  const KAYA_A = new THREE.Color(0xc87a48), KAYA_B = new THREE.Color(0xa35a36), CIM_A = new THREE.Color(0x7fa04f), CIM_B = new THREE.Color(0x5e8040), TAS = new THREE.Color(0x8b8076), cc = new THREE.Color();
  const yuzey = (noktalar, boya, cift = true) => {
    const satirlar = []; for (let z = -60; z <= son; z += adim) satirlar.push(noktalar(z));
    const n = satirlar[0].length, pos = [], col = [], idx = [];
    satirlar.forEach((S, si) => { const z = -60 + si * adim; S.forEach(([x, y], i) => {
      const yan = S[Math.min(n - 1, i + 1)], once = S[Math.max(0, i - 1)], dx = Math.hypot(yan[0] - once[0], 0.0001), dy = Math.abs(yan[1] - once[1]), dik = dy / (dx + dy); // 0 yatık, 1 dik
      boya(cc, x, y, z, dik, i); pos.push(x, y, z); col.push(cc.r, cc.g, cc.b);
      if (si && i < n - 1) { const a = (si - 1) * n + i, b = si * n + i; idx.push(a, b, a + 1, a + 1, b, b + 1); } }); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: cift ? THREE.DoubleSide : THREE.FrontSide })); m.receiveShadow = true; dagG.add(m); return m;
  };
  // Dağ yol boyunca değişir: başta yeşil, ortalara doğru kayalık, sona doğru karlı
  const KAYA_Y = new THREE.Color(0x9c8a74), KAR = new THREE.Color(0xf4f7fb), ss = THREE.MathUtils.smoothstep;
  const yesilK = (z) => 1 - ss(z / DAG.len, 0.2, 0.55);
  const dagRengi = (c, x, y, z, dik) => { const d = dalga(x, z), kaya = ss(dik, 0.45, 0.75);
    c.copy(CIM_A).lerp(CIM_B, 0.5 + d * 0.5).lerp(KAYA_Y, (1 - yesilK(z)) * (0.75 + d * 0.25)); // yatık yerler: çimen → çıplak kaya
    cc2.copy(KAYA_A).lerp(KAYA_B, 0.5 - d * 0.5).lerp(TAS, (1 - yesilK(z)) * 0.55); c.lerp(cc2, kaya); // dik yerler: turuncu kaya → gri kaya
    if (d > 0.75) c.lerp(TAS, (d - 0.75) * 2);
    c.lerp(KAR, Math.min(1, Math.max(0, karK(z) * (1.35 - kaya * 0.9) + (d - 0.5) * 0.25 * karK(z)))); }; // kar: önce düzlüklere, sonra her yere
  const cc2 = new THREE.Color();
  // yol: toprak (tekerlek izleri koyu, kenarlar açık), yerleşimlerde asfalt; karlı bölümde beyazlaşır
  { const T1 = new THREE.Color(0xc9a87c), T2 = new THREE.Color(0xb6936a), IZ = new THREE.Color(0x957354), KN = new THREE.Color(0xd9bd94), ASF = new THREE.Color(0x50545c), ASF2 = new THREE.Color(0x5b5f68), S = [Y, Y - 0.7, 2.6, 1.8, 1.0, 0, -1.0, -1.8, -2.6, -Y + 0.7, -Y];
    yuzey((z) => { const c = cx(z), h = yH(z); return S.map((x, i) => [c + x, h + (i === 0 || i === S.length - 1 ? 0.02 : 0.05)]); },
      (c, x, y, z, dik, i) => { const kenar = i <= 1 || i >= S.length - 2, k = koyK(z);
        c.copy(T1).lerp(T2, 0.5 + dalga(x * 3, z * 2) * 0.5); if (i === 3 || i === 7) c.lerp(IZ, 0.7); if (kenar) c.lerp(KN, 0.6);
        c.lerp(KAR, karK(z) * (kenar ? 0.85 : i === 3 || i === 7 ? 0.25 : 0.6)); // karda izler toprak kalır
        cc2.copy(ASF).lerp(ASF2, 0.5 + dalga(x * 3, z * 2) * 0.5); if (i === 0 || i === S.length - 1) cc2.lerp(KN, 0.5); c.lerp(cc2, k); }); }
  // dağ kulübesi: ahşap gövde, eğimli çatı (karlı bölümde beyaz), kapı, pencere, baca; kapısı yola bakar
  const AHSAP = [0x9a6b42, 0x8a5a36, 0xb07a4a, 0xc9b28a], CATI = [0x8a3b2e, 0x5d6b78, 0x6b4a32];
  function kulube(x, y, z, ry, kar, tur) {
    const g = new THREE.Group(); g.position.set(x, y - 0.15, z); g.rotation.y = ry; dagG.add(g);
    const w = 4.2 + (tur % 3) * 0.5, dp = 3.6, hh = 2.5, duvarM = M(AHSAP[tur % AHSAP.length]), catiM = M(kar > 0.5 ? 0xf4f7fb : CATI[tur % CATI.length]);
    const gv = add(g, BG, duvarM, 0, hh / 2, 0, w, hh, dp); gv.castShadow = true;
    for (const s of [-1, 1]) { const c = add(g, BG, catiM, 0, hh + 0.75, s * dp * 0.27, w + 0.6, 0.18, dp * 0.72); c.rotation.x = s * 0.62; c.castShadow = true; } // beşik çatı
    for (const s of [-1, 1]) { const u = add(g, new THREE.ConeGeometry(dp * 0.52, 1.3, 3), duvarM, s * (w / 2 - 0.01), hh + 0.64, 0, 1, 1, 1); u.rotation.set(0, s > 0 ? 0 : Math.PI, 0); u.scale.set(0.05, 1, 1); } // üçgen alınlık
    add(g, BG, M(0x5a3a22), 0.6, 1.0, dp / 2 + 0.03, 0.9, 2.0, 0.08); add(g, BG, M(0xbfe3f5), -1.0, 1.5, dp / 2 + 0.03, 0.9, 0.8, 0.06); // kapı, pencere
    add(g, BG, M(0x7a7a7a), w / 2 - 0.9, hh + 1.5, -0.6, 0.5, 1.3, 0.5); // baca
  }
  // asfalt bölümlerde orta ve kenar çizgileri, kenarda kulübeler
  { const cizgi = new Dilimli(BG, new THREE.MeshBasicMaterial({ color: 0xf2f2ea })), oo = new THREE.Object3D();
    for (const [z0, z1] of DKOY) { let n = 0;
      for (let z = z0 + 6; z < z1 - 6; z += 2) { const ry = Math.atan2(cx(z + 1) - cx(z - 1), 2);
        if (z % 8 < 4) { oo.position.set(cx(z), yH(z) + 0.07, z); oo.rotation.set(0, ry, 0); oo.scale.set(0.2, 0.02, 2); cizgi.ekle(oo); }
        for (const sd of [-1, 1]) { oo.position.set(cx(z) + sd * (Y - 0.45), yH(z) + 0.07, z); oo.rotation.set(0, ry, 0); oo.scale.set(0.14, 0.02, 2.05); cizgi.ekle(oo); } }
      for (let z = z0 + 9; z < z1 - 7; z += 11, n++) for (const sd of [-1, 1]) { if ((n + (sd > 0 ? 0 : 1)) % 4 === 3) continue; if (sd < 0 && cepGen(1, z) > 0.2) continue; /* tesis cebi */ const d = 8.5 + ((n * 7) % 4), ry = Math.atan2(cx(z + 1) - cx(z - 1), 2);
        kulube(cx(z) + sd * (Y + d), yH(z) + (sd > 0 ? dagSol(z, d) : dagSag(z, d)), z, ry + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), karK(z), n + (sd > 0 ? 0 : 5)); } }
    { const pos = [], idx = []; let n = 0; // tesis cebinin asfaltı (dağ): yolun sağ kenarından dışa
      for (const t of TESIS[1]) { let ilk = true; for (let z = t - 62; z <= t + 62; z += 2) { const g = cepGen(1, z), c = cx(z), h = yH(z); pos.push(c - Y + 0.1, h + 0.06, z, c - Y - g, h + dagSag(z, g) + 0.07, z); if (!ilk) { const a = n * 2; idx.push(a - 2, a, a - 1, a - 1, a, a + 1); } ilk = false; n++; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x565a63, side: THREE.DoubleSide })); m.receiveShadow = true; dagG.add(m); }
    for (const z of TESIS[1]) tesisKur(dagG, cx(z) - Y - CEP - 7, yH(z) + dagSag(z, CEP + 7), z, Math.atan2(cx(z + 1) - cx(z - 1), 2) + Math.PI / 2); // yerleşimdeki tesis
    cizgi.bitir(dagG); }
  // yol kenarları (world.js: dagSol / dagSag): solda kaya duvarı ya da orman düzlüğü; sağda uçurum, hafif yamaç ya da orman
  const SOLD = [0, 0.8, 1.8, 3.5, 7, 13, 22, 34, 55, 80], SAGD = [0, 0.4, 1.2, 2.2, 3.4, 6, 9, 13, 20, 30, 45, 70, 100];
  yuzey((z) => { const c = cx(z), h = yH(z); return SOLD.map((d) => [c + Y + d, h + dagSol(z, d)]); }, dagRengi);
  yuzey((z) => { const c = cx(z), h = yH(z); return SAGD.map((d) => [c - Y - d, h + dagSag(z, d)]); }, dagRengi);
  // uzak dağlar: pürüzsüz tepeler; eteği yeşil, yamacı kaya rengi, sisle katman katman kaybolur
  { let t = 9001; const r = () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; };
    for (let z = -150; z < son + 400; z += 55) for (const sd of [1, -1]) { if (r() < 0.25) continue;
      const uzak = 70 + r() * 150, yuk = 50 + r() * 80, gen = 30 + r() * 35, gd = new THREE.ConeGeometry(gen, yuk, 24, 6);
      const p = gd.getAttribute('position'), cl = [];
      for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + yuk / 2) / yuk, a = Math.atan2(p.getZ(i), p.getX(i)); p.setX(i, p.getX(i) * (1 + 0.12 * Math.sin(a * 3 + z))); p.setZ(i, p.getZ(i) * (1 + 0.12 * Math.cos(a * 2 - z)));
        cc.copy(CIM_B).lerp(KAYA_Y, 1 - yesilK(z)).lerp(KAYA_A, ss(u, 0.25, 0.6) * yesilK(z)).lerp(TAS, ss(u, 0.2, 0.6) * (1 - yesilK(z))).lerp(KAYA_B, Math.max(0, Math.sin(a * 4 + z) * 0.3) * yesilK(z)).lerp(KAR, Math.min(1, ss(u, 0.55, 0.75) * 0.9 + karK(z) * ss(u, 0.1, 0.5))); cl.push(cc.r, cc.g, cc.b); }
      gd.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); gd.computeVertexNormals();
      const m = new THREE.Mesh(gd, new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.set(cx(z) + sd * (Y + uzak), (sd > 0 ? yH(z) : VADI) + yuk / 2 - 4, z); m.rotation.y = r() * 6; dagG.add(m); } }
  // vadi tabanı: yumuşak engebe, geniş yeşil lekeler
  { const g = new THREE.PlaneGeometry(900, son + 700, 60, 80), p = g.getAttribute('position'), cl = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (Math.sin(x * 0.05) + Math.sin(y * 0.04 + 1)) * 0.8); dagRengi(cc, x - 200, 0, son / 2 - y, 0); cl.push(cc.r, cc.g, cc.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
    const vadi = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); vadi.position.set(-200, VADI - 0.8, son / 2); vadi.rotation.x = -Math.PI / 2; vadi.receiveShadow = true; dagG.add(vadi); }
  // uçurum kenarında beyaz işaret taşları
  const tas = new Dilimli(BG, M(0xe8e4da)), o = new THREE.Object3D();
  for (let z = 10; z < son; z += 7) { if (kesit(z).u < 0.6) continue; /* yalnız uçurum kenarında */ o.position.set(cx(z) - Y + 0.25, yH(z) + 0.15, z); o.rotation.set(0, z, 0); o.scale.set(0.35, 0.3, 0.35); tas.ekle(o); }
  tas.bitir(dagG);
  // yola dağılmış taşlar (DTAS): tekerlek üstünden geçince sarsar, hızlıysa lastik patlar
  const yt = new Dilimli(new THREE.IcosahedronGeometry(1, 2), M(0x8f7462));
  for (const t of DTAS) { o.position.set(cx(t.z) + t.x, yH(t.z) + t.r * 0.35, t.z); o.rotation.set(t.z * 3.1, t.x * 5.3, t.z * 1.7); o.scale.set(t.r * 1.2, t.r * 0.7, t.r); yt.ekle(o); }
  yt.bitir(dagG);
  // büyük kayalar (DKAYA): yolun bir yarısını kapatır, çevresinden dolanılır
  for (const k of DKAYA) { const m = add(dagG, new THREE.IcosahedronGeometry(1, 3), M(0x9a6a4c), cx(k.z) + k.x, yH(k.z) + k.r * 0.55, k.z); m.scale.set(k.r * 1.05, k.r * 0.9, k.r * 1.15); m.rotation.set(k.z, k.z * 0.7, 0); m.castShadow = true;
    const m2 = add(dagG, new THREE.IcosahedronGeometry(1, 2), M(0xa9785a), cx(k.z) + k.x + Math.sign(k.x) * 0.9, yH(k.z) + 0.45, k.z + 1.1); m2.scale.setScalar(0.6); }
  // vadide ve dağın üstünde ağaçlar
  if (ui.kalite > 0) { let t = 4242; const r = () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; };
    const vadiA = [], dagA = [], mesA = [];
    for (let z = -40; z < son; z += 4) { const c = cx(z), h = yH(z), w = kesit(z), ev = koyK(z) * 16, sb = Y + w.y * 9 + w.o * 3.5 + ev, lb = Y + w.o * 3.5 + ev;
      if (r() > 0.25 + 0.75 * yesilK(z) + (w.o > 0.5 ? 0.3 : 0)) { r(); r(); continue; } // yükseldikçe orman seyrelir
      if (w.u > 0.5 && r() < 0.7) vadiA.push([c - Y - 16 - r() * 70, VADI, z + r() * 4, 3 + r() * 3, r() * 6]); // vadi tabanı
      for (let k = 0; k < 2; k++) if (r() < 0.6 * (1 - w.o)) { const d = 7 + r() * 45; dagA.push([c + Y + d, h + dagSol(z, d) - 0.6, z + r() * 4, 2 + r() * 2.4, r() * 6]); } // kaya duvarının üstündeki yamaç
      // orman: iki yanda sık ağaç; yamaç: sağda seyrekten sıka
      const n = Math.round(w.o * 5 + w.y * 2.5);
      for (let k = 0; k < n; k++) { const d = sb - Y + 1.2 + r() * r() * 45; (r() < 0.5 ? mesA : dagA).push([c - Y - d, h + dagSag(z, d) - 0.3, z + r() * 4, 2.2 + r() * 2.2, r() * 6]); }
      for (let k = 0; k < Math.round(w.o * 5); k++) { const d = lb - Y + 1.2 + r() * r() * 45; (r() < 0.5 ? mesA : dagA).push([c + Y + d, h + dagSol(z, d) - 0.3, z + r() * 4, 2.2 + r() * 2.2, r() * 6]); } }
    scatter(KENNEY + 'nature/tree_pineTallA.glb', dagG, vadiA, { golge: false }); scatter(KENNEY + 'nature/tree_pineRoundA.glb', dagG, dagA, { golge: false }); scatter(KENNEY + 'nature/tree_oak.glb', dagG, mesA, { golge: false }); }
}

// Haritaya göre gökyüzü, sis ve güneş: dağda gün batımı (sıcak pus), düz yolda gündüz
export const SIS = { renk: new THREE.Color(0x9fd4ff), gok: new THREE.Color(0x9fd4ff), near: 70, far: 230 }; // hud.js her karede buna göre (yağmurla karıştırarak) uygular
export function haritaIsik(h) {
  if (h) { SIS.gok.setHex(0xa9dcff); SIS.renk.setHex(0xcfe9fb); SIS.near = 90; SIS.far = 380; sun.color.setHex(0xfff6e0); } // açık, güneşli hava; uzaklar açık mavi pusa karışır
  else { SIS.gok.copy(SKY); SIS.renk.copy(SKY); SIS.near = 70; SIS.far = 230; sun.color.setHex(0xfff1d6); }
}

// ---------- şoför mahalli: gerçek görüntü veren yan aynalar, gösterge paneli, tavan ----------
// Aynalar: her biri kabinin dışında geriye bakan küçük bir kameranın görüntüsünü gösterir (hud.js kare başına birini yeniler).
export const aynaRT = [new THREE.WebGLRenderTarget(256, 384), new THREE.WebGLRenderTarget(256, 384), new THREE.WebGLRenderTarget(448, 144)], aynaKam = [], aynaM = [];
const aynaKur = (i, kam, g, gen, yuk) => { cabIn.add(kam); aynaKam.push(kam);
  const t = aynaRT[i].texture; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; // ayna görüntüsü: sağ-sol ters
  cabIn.add(g); add(g, BG, M(0x1c1f25), 0, 0, -0.03, gen + 0.07, yuk + 0.07, 0.05); // gövde
  const m = new THREE.Mesh(new THREE.PlaneGeometry(gen, yuk), new THREE.MeshBasicMaterial({ map: t, fog: false })); g.add(m); aynaM.push(m); };
for (const [i, s] of [[0, 1], [1, -1]]) { // yan aynalar: 0 sol (+x), 1 sağ — aynı boyda, kabinden uzun kolla açıkta
  const kam = new THREE.PerspectiveCamera(46, 256 / 384, 0.3, 320); kam.position.set(s * 2.42, 2.85, 3.1); kam.rotation.y = s * 0.1; // -z'ye (geriye) bakar, hafif içe dönük: kasanın yanı görünür
  const g = new THREE.Group(); g.position.set(s * 2.32, 2.85, 3.28); g.rotation.y = s > 0 ? Math.PI + 0.62 : Math.PI - 0.95; // şoföre dönük
  aynaKur(i, kam, g, 0.5, 0.75); }
{ // orta dikiz aynası: ön camın üstünde, kabinin içinden geriye (kasaya) bakar
  const kam = new THREE.PerspectiveCamera(30, 448 / 144, 0.4, 320); kam.position.set(0.1, 3.05, 2.6); kam.rotation.x = -0.1;
  const g = new THREE.Group(); g.position.set(0.05, 3.14, 3.28); g.rotation.y = Math.PI - 0.42; g.rotation.order = 'YXZ'; g.rotation.x = 0.08; add(cabIn, CG, M(0x1c1f25), 0.05, 3.27, 3.33, 0.02, 0.16, 0.02);
  aynaKur(2, kam, g, 0.78, 0.25); }
// Şezlong: beyaz çerçeve, mavi-beyaz çizgili kumaş, yaslı arkalık
SEZ.forEach((z, i) => {
  const g = new THREE.Group(); g.position.set(z.x, 1.3, z.z); g.rotation.y = z.yon > 0 ? 0 : Math.PI; truck.add(g); // arkalık ayakların ters yönünde
  const renk = i ? '#e04a3c' : '#2f7fd8', kumas = new THREE.MeshLambertMaterial({ map: tex(64, 64, (c) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#f6f1e6' : renk; c.fillRect(k * 8, 0, 8, 64); } }) });
  const cerceve = M(0xf2f2f2), L = z.boy / 2, W = z.gen / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, CG, cerceve, sx * (W - 0.03), 0.12, sz * (L - 0.06), 0.03, 0.24, 0.03); // ayaklar
  for (const sx of [-1, 1]) add(g, BG, cerceve, sx * (W - 0.02), 0.25, 0.1, 0.035, 0.035, L * 2 - 0.25); // yan borular
  add(g, BG, kumas, 0, 0.27, 0.12, z.gen - 0.06, 0.04, L * 2 - 0.3); // oturak
  const arka = new THREE.Group(); arka.position.set(0, 0.27, -L + 0.28); arka.rotation.x = 0.65; g.add(arka); // arkalık: kasanın arkasına doğru yükselir
  add(arka, BG, kumas, 0, 0, -0.27, z.gen - 0.06, 0.04, 0.55); for (const sx of [-1, 1]) add(arka, BG, cerceve, sx * (W - 0.02), -0.01, -0.27, 0.035, 0.035, 0.58);
  for (const sx of [-1, 1]) add(g, CG, cerceve, sx * (W - 0.05), 0.24, -L + 0.2, 0.03, 0.3, 0.03).rotation.x = -0.6; // arkalık dayanakları
});
// gösterge paneli: hız, yakıt, hararet kadranları (ibreleri hud.js çevirir)
const kadran = (x, yazi, renk) => { const p = add(cabIn, new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ transparent: true, map: tex(128, 128, (c) => {
  c.fillStyle = '#12151b'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = '#cfd6e0'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = renk; c.lineWidth = 6; for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.75 + (k / 8) * 1.5); c.beginPath(); c.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); }
  c.fillStyle = '#fff'; c.font = '900 26px system-ui,Arial'; c.textAlign = 'center'; c.fillText(yazi, 64, 104); }) }), x, 2.15, 3.185); p.rotation.y = Math.PI;
  const ib = new THREE.Group(); ib.position.set(x, 2.15, 3.17); cabIn.add(ib); add(ib, BG, new THREE.MeshBasicMaterial({ color: 0xff5a3a }), 0, 0.055, 0, 0.014, 0.11, 0.01); return ib; };
export const ibreHiz = kadran(1.06, 'km/h', '#ffffff'), ibreIsi = kadran(0.34, '🌡', '#ff8a5a'); kadran(0.7, '⛽', '#7bd389').visible = false; // yakıtın ibresi eskisi (needle)
// yalnız içeriden bakarken görünen parçalar (üstten bakışta koltuktakileri kapatmasın): tavan, güneşlik, arka cam direkleri, sallanan süs
export const kabinIc = new THREE.Group(); kabinIc.visible = false; cabIn.add(kabinIc);
add(kabinIc, BG, M(0x2a2420), 0, 3.42, 2.25, 3.0, 0.08, 2.5); // tavan
add(kabinIc, BG, M(0x3a322c), 0.7, 3.3, 3.25, 0.9, 0.2, 0.05).rotation.x = 0.3; add(kabinIc, BG, M(0x3a322c), -0.7, 3.3, 3.25, 0.9, 0.2, 0.05).rotation.x = 0.3; // güneşlikler
for (const s of [-1, 1]) { add(kabinIc, BG, M(0x23262d), s * 1.45, 3.05, 1.05, 0.1, 0.72, 0.1); add(kabinIc, BG, M(0x23262d), s * 1.45, 3.36, 2.25, 0.1, 0.08, 2.4); } // arka direkler, kapı üstü
add(kabinIc, BG, M(0x23262d), 0, 2.44, 3.3, 2.9, 0.08, 0.3); // torpido üstü
export const kabinSus = new THREE.Group(); kabinSus.position.set(0, 3.36, 3.0); kabinIc.add(kabinSus); // tavandan sarkan zar
add(kabinSus, CG, M(0x111111), 0, -0.15, 0, 0.006, 0.3, 0.006); add(kabinSus, BG, M(0xf4efe2), 0, -0.34, 0, 0.1, 0.1, 0.1).rotation.set(0.5, 0.6, 0.2);

// dinlenme tesisi: yol kenarında tabela, küçük büfe ve tenteli tezgâh (kamyon burada durunca satıcı yanaşır)
export function tesisKur(parent, x, y, z, ry) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  add(g, BG, M(0xe8dcc0), 0, 1.3, 0, 4.2, 2.6, 3.2).castShadow = true; add(g, BG, M(0x8a3b2e), 0, 2.75, 0, 4.8, 0.3, 3.8); // büfe ve çatısı
  add(g, BG, M(0x3a2a1c), 0, 1.0, 1.62, 1.0, 2.0, 0.06); add(g, BG, M(0xbfe3f5), -1.3, 1.6, 1.62, 1.0, 0.9, 0.05);
  const tente = add(g, BG, M(0xd8432f), 0, 2.3, 2.5, 4.4, 0.08, 1.8); tente.rotation.x = 0.2; for (let i = -1; i <= 1; i++) add(g, BG, M(0xf4efe2), i * 1.47, 2.31, 2.5, 0.74, 0.082, 1.8).rotation.x = 0.2;
  for (const u of [-2, 2]) add(g, CG, M(0x8a8f98), u, 1.05, 3.3, 0.05, 2.1, 0.05);
  add(g, BG, M(0xc9a36a), 0, 0.5, 3.0, 3.4, 1.0, 0.8); for (const [u, c] of [[-1.2, 0xffd23f], [-0.4, 0xff8a1f], [0.4, 0xc0392b], [1.2, 0x7bd389]]) add(g, SG, M(c), u, 1.12, 3.0, 0.2);
  // tabela direği: 🏪
  add(g, CG, M(0x8a8f98), 3.6, 2.2, 3.4, 0.08, 4.4, 0.08);
  const lv = add(g, new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: tex(128, 128, (c) => { c.fillStyle = '#1f6fd0'; c.fillRect(4, 4, 120, 120); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(8, 8, 112, 112); c.font = '72px system-ui,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🏪', 64, 70); }) }), 3.6, 4.6, 3.45); lv.rotation.y = -Math.PI / 2;
}
for (const z of TESIS[0]) for (const zz of kopyaZ(z) ? [z, z + PER] : [z]) tesisKur(world, cx(zz) - BARR - CEP - 5.5, 0, zz, Math.atan2(cx(zz + 1) - cx(zz), 1) + Math.PI / 2);
// tesis cebinin asfaltı: ana yolun sağ kenarından dış bariyere kadar, park çizgileriyle
{ const pos = [], idx = []; let n = 0; const cz = new Dilimli(BG, new THREE.MeshBasicMaterial({ color: 0xf2f2ea })), o = new THREE.Object3D();
  for (const t of TESIS[0]) for (const tt of kopyaZ(t) ? [t, t + PER] : [t]) { let ilk = true;
    for (let z = tt - 62; z <= tt + 62; z += 2) { const g = cepGen(0, z), c = cx(z); pos.push(c - 6.4, 0.012, z, c - 8.3 - g, 0.012, z); if (!ilk) { const a = n * 2; idx.push(a - 2, a, a - 1, a - 1, a, a + 1); } ilk = false; n++; }
    for (let z = tt - 22; z <= tt + 22; z += 3) { o.position.set(cx(z) - 9.6, 0.025, z); o.rotation.set(0, Math.atan2(cx(z + 1) - cx(z), 1), 0); o.scale.set(0.16, 0.02, 1.6); cz.ekle(o); } } // ana yolla cep arasında kesik çizgi
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x565a63, side: THREE.DoubleSide })); m.receiveShadow = true; world.add(m); cz.bitir(world); }
