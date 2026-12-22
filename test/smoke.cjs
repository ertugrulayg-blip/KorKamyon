// Duman testi: oyunu tek kişilik hata ayıklama kipinde (?debug&tek) başlıksız tarayıcıda açar, ana sistemleri tetikler.
// Çalıştırma: node test/smoke.cjs   (playwright gerekir; ekran görüntüleri test/out/ altına yazılır)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const PORT = 8791, OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'serve.js')], { env: { ...process.env, PORT }, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1100, height: 700 } });
  const errs = [], fail = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const ok = (ad, kosul, ek = '') => { console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); if (!kosul) fail.push(ad); };
  // olana(f): koşul sağlanana dek (en çok 25 sn) bekler; yavaş makinelerde sabit bekleme sürelerine güvenmemek için
  const olana = async (f, ms = 25000) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await p.waitForTimeout(250)) if (await p.evaluate(f)) return true; return false; };
  const ev = (f, a) => p.evaluate(f, a), bekle = (ms) => p.waitForTimeout(ms), shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  try {
    await p.goto(`http://localhost:${PORT}/?debug&tek&kalite=0`); await bekle(1200); await p.click('#kur'); await bekle(1500);
    // Tuş rehberi kendiliğinden açılmaz; H tuşu açar
    ok('tuş rehberi kendiliğinden açılmaz', await ev(() => document.getElementById('tuslar').classList.contains('kapali')));
    await p.keyboard.press('KeyH');
    ok('H tuşu rehberi açar', await olana(() => !document.getElementById('tuslar').classList.contains('kapali')));
    await p.keyboard.press('Escape'); await p.keyboard.press('KeyO'); ok('ayarlar paneli açılır', await olana(() => !document.getElementById('ayar').classList.contains('kapali')));
    await ev(() => G.mkPlayer('misafir', 'Misafir')); await bekle(800); ok('oyuncu listesinde çıkar düğmesi', await olana(() => !!document.querySelector('#oyuncular .cikar')));
    await ev(() => G.kick('misafir')); ok('oyuncu çıkarıldı', await olana(() => !G.players.has('misafir'))); await p.keyboard.press('Escape');
    ok('lobi açıldı', await olana(() => G.T.state === 'lobby' && G.players.size === 1)); await shot('1-lobi');
    ok('lobide aşama seçimi görünür', await olana(() => document.getElementById('asama').style.display === 'block')); await ev(() => { G.oyun.acik = 6; G.asamaSec(6); });
    await p.keyboard.press('Enter'); await bekle(2000); ok('geri sayım: kamyon bekliyor', await olana(() => G.T.state === 'run' && G.T.cd > 0 && G.T.v === 0));
    await bekle(3800); ok('kamyon yola çıktı', await olana(() => G.T.v > 6 && G.T.Z > 1), await ev(() => 'v=' + G.T.v.toFixed(1) + ' gas=' + G.T.gas + ' dx=' + (G.T.X - G.cx(G.T.Z)).toFixed(1) + ' Z=' + G.T.Z.toFixed(0) + ' fuel=' + G.T.fuel.toFixed(0) + ' sofor=' + [...G.players.values()].filter(p=>p.seat).map(p=>p.id+':'+p.seat)));
    const sabit = () => ev(() => { const T = G.T; T.state = 'run'; T.why = ''; T.autoT = 9999; T.nextFlat = T.nFire = T.nBot = 999; T.fuel = 90; T.heat = 0; T.dmg = [0, 0, 0, 0]; T.flat = [0, 0, 0, 0]; G.PC.used = [1, 1, 1, 1, 1]; for (const c of G.CR) Object.assign(c, { lost: false, x: c.x0, z: c.z0, vx: 0, vz: 0 }); });
    await sabit(); await shot('2-yol');
    await ev(() => G.jolt(11, 0)); await bekle(1200); ok('sert sarsıntıda sandık düşer', await olana(() => G.CR.filter((c) => c.lost).length >= 1)); await sabit();
    await ev(() => { G.T.nFire = 0; }); await bekle(600); ok('yangın çıktı', await olana(() => G.FIRE.on)); await ev(() => { G.FIRE.hp = 0.1; G.EX.holder = 'ben'; G.EX.p = [G.FIRE.x, 1.8, G.FIRE.z]; G.players.get('ben').inp.g = 1; });
    await ev(() => { G.FIRE.on = false; G.T.nFire = 999; G.T.nBot = 0; }); await bekle(1500); ok('haydut geldi', await olana(() => !!G.BOT));
    for (let i = 0; i < 4; i++) { await ev(() => { G.place(G.BOT, 0, 1.9, -3.5); G.hitPlayer(G.players.get('ben'), G.BOT, 1, 0); }); await bekle(700); } ok('haydut dört şaplağa dayanır', await ev(() => !!G.BOT && !(G.BOT.outT > 0))); await ev(() => G.BOT && G.hitPlayer(G.players.get('ben'), G.BOT, 1, 0)); await bekle(2500); ok('beşinci şaplakta haydut gitti', await olana(() => !G.BOT)); await sabit();
    // haydut sandığı kaldırır, çok yavaş kenara götürür; vurulunca bırakır; vurulmazsa sandıkla atlayıp kaçar
    await ev(() => { G.T.nBot = 0; }); ok('haydut yine geldi', await olana(() => !!G.BOT)); await ev(() => { G.T.nBot = 999; });
    await ev(() => { const c = G.CR.find((c) => !c.lost); G.place(G.BOT, c.x - 0.6, 1.9, c.z); G.BOT.stealT = 2.9; });
    ok('haydut sandığı kaldırır', await olana(() => G.BOT && G.BOT.tasi && G.BOT.tasi.lift > 0.2, 8000));
    { const x0 = await ev(() => G.BOT.P[0]); await bekle(1000); const x1 = await ev(() => G.BOT.P[0]); ok('sandıkla çok yavaş yürür', Math.abs(x1 - x0) < 1.2, 'yol=' + Math.abs(x1 - x0).toFixed(2) + ' m/sn'); }
    await ev(() => G.hitPlayer(G.players.get('ben'), G.BOT, 1, 0)); ok('vurulunca sandığı bırakır', await ev(() => G.BOT && !G.BOT.tasi));
    { const once = await ev(() => G.CR.filter((c) => c.lost).length);
      await ev(() => { const c = G.CR.find((c) => !c.lost); G.place(G.BOT, c.x - 0.6, 1.9, c.z); G.BOT.stealT = 2.9; G.BOT.stun = 0; });
      ok('vurulmazsa sandıkla atlayıp kaçar', await olana(() => !G.BOT, 30000) && (await ev(() => G.CR.filter((c) => c.lost).length)) === once + 1); }
    await sabit();
    await ev(() => { G.T.heat = 99.9; }); await bekle(800); ok('hararetten motor stop etti', await olana(() => G.T.stall)); await sabit(); await ev(() => { G.T.stall = false; });
    await ev(() => { const T = G.T; G.PC.used = []; T.Z = 370; T.X = G.cx(370); T.th = Math.atan2(G.cx(371) - G.cx(369), 2); T.phi = 0; T.v = 9; T.polisZorla = true; }); for (let i = 0; i < 30 && !(await ev(() => G.PC.st === 2)); i++) await bekle(500); ok('yavaş geçse de polis kovalıyor', await olana(() => G.PC.st === 2), await ev(() => 'st=' + G.PC.st)); await shot('3-polis');
    await ev(() => G.pourOil(G.players.get('ben'))); await bekle(500); ok('yağda polis kaydı', await olana(() => G.PC.slip > 0 && G.PC.hp < 100)); await ev(() => { G.PC.hp = 0; }); await bekle(4500); ok('polis saf dışı', await olana(() => G.PC.st === 3 || G.PC.st === 0));
    await sabit(); await ev(() => { const T = G.T, z = 2296; T.sonsuz = true; T.tur = 0; T.Z = z; T.X = G.cx(z); T.th = Math.atan2(G.cx(z + 1) - G.cx(z - 1), 2); T.phi = 0; T.v = 9; }); ok('sonsuz yol başa sarar', await olana(() => G.T.tur === 1 && G.T.Z < 400), await ev(() => 'Z=' + G.T.Z.toFixed(0) + ' tur=' + G.T.tur)); await ev(() => { G.T.sonsuz = false; G.T.tur = 0; });
    await sabit(); ok('yolda barikat yok', await ev(() => G.OBS.length === 0 && G.GATE.length === 0));
    { const once = await ev(() => { const me = G.players.get('ben'); me.dead = 0; me.can = 100; return me.can; }); await ev(() => { const me = G.players.get('ben'); G.hitPlayer(G.mkPlayer('vuran', 'Vuran'), me, 1, 0); G.players.delete('vuran'); }); ok('oyuncunun canı yok (darbe azaltmaz)', await ev((o) => G.players.get('ben').can === o, once)); }
    await ev(() => { const c = G.CR[2], me = G.players.get('ben'); me.dead = 0; G.place(me, c.x, 1.95, c.z - 0.75); me.yaw = 0; }); await bekle(300); await p.keyboard.down('KeyJ'); await bekle(400); await p.keyboard.down('KeyS'); await bekle(1200); await p.keyboard.up('KeyS');
    ok('sandık taşınır', await olana(() => G.CR[2].z < -3.6 && G.CR[2].lift > 0.2)); await p.keyboard.up('KeyJ');
    await ev(() => { G.mkPlayer('kopuk', 'Kopuk'); G.conns.kopuk = { son: performance.now() - 8000, close() {} }; }); ok('bağlantısı kopan oyuncu düşer', await olana(() => !G.players.has('kopuk')));
    await sabit(); await ev(() => { const me = G.players.get('ben'); me.dead = 0; me.seatCd = 0; G.place(me, 0.7, 2.1, 1.2); }); await bekle(400); await p.keyboard.press('KeyE'); await bekle(1000); ok('şoför koltuğuna oturdu', await olana(() => G.players.get('ben').seat === 1)); await shot('4-sofor');
    await ev(() => { G.players.get('ben').seatT = 119.5; }); await bekle(1500); ok('2 dakikada koltuk fırlattı', await olana(() => G.players.get('ben').seat === 0));
    // TikTok yayın kipi: kasada seyirci yardımcıları; hediye atanın adı yardımcıya yazılır, yardımcı yangını kendisi söndürür; kalpler yakıt doldurur
    await sabit(); await ev(() => { const me = G.players.get('ben'); if (me.seat) { me.seat = 0; G.place(me, 0, 1.95, -3); } G.seyirci.yayinKipi(true); }); await ev(() => G.seyirci.guvenliKip(false)); /* ödüllü kip: aşağıdaki takip/beğeni/paylaşım testleri için; güvenli kip ayrıca denenir */ await bekle(500); ok('hediye yokken kasada yardımcı yok', await ev(() => G.seyirci.yardimcilar().length === 0));
    // yayında şoför koltuğu boşken kamyon kendi gider (yayıncı kasada koşturur)
    await ev(() => { G.T.autoT = 0; G.oyun.oto = false; }); await bekle(1500);
    // kendi giden kamyon ~8 m/s'de durur: gaz yalnız hız düşünce bir anlığına basılır, yoklamada kaçabilir; hıza da bakılır
    ok('yayında şoförsüz kamyon kendi gider', await olana(() => (G.T.gas > 0 || G.T.v > 7.5) && G.T.v > 5 && Math.abs(G.T.X - G.cx(G.T.Z)) < 4), await ev(() => 'v=' + G.T.v.toFixed(1) + ' gas=' + G.T.gas + ' dx=' + (G.T.X - G.cx(G.T.Z)).toFixed(1) + ' Z=' + G.T.Z.toFixed(0) + ' fuel=' + G.T.fuel.toFixed(0) + ' sofor=' + [...G.players.values()].filter(p=>p.seat).map(p=>p.id+':'+p.seat)));
    await ev(() => { G.T.flat = [0, 0, 0, 0]; G.T.nextFlat = 0.3; }); ok('kendi giden kamyonda arada lastik patlar', await olana(() => G.T.flat.some((f) => f), 5000)); await ev(() => { G.T.flat = [0, 0, 0, 0]; G.T.rep = [0, 0, 0, 0]; G.T.nextFlat = 999; });
    await ev(() => G.seyirci.hediye({ nick: 'Seyirci|1', ad: 'Rose', adet: 3, elmas: 1 })); ok('hediye atanın adı yardımcıda', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'Seyirci1' && h.gorevT > 20 && h.gorevT <= 30)));
    await ev(() => { G.T.nFire = 0; }); ok('yardımcı yangını söndürdü', await olana(() => G.FIRE.on, 3000) && await olana(() => !G.FIRE.on, 40000)); await sabit();
    await ev(() => { G.T.fuel = 40; G.seyirci.kalp('x', 200); }); ok('kalpler yakıt doldurur', await olana(() => G.T.fuel > 45)); await shot('5-tiktok');
    await ev(() => { G.T.tt.kalp = 0; G.seyirci.kalp('Az', 10); G.seyirci.kalp('Cok', 95); }); ok('beğeni sayacı dolunca en çok beğenen yardıma gelir', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'Cok')));
    await ev(() => { G.T.sonsuz = true; G.T.tur = 0; G.T.yeniRekor = false; G.oyun.rekor = 2000; });
    ok('sol üstte gidilen km ve rekor yazar', await olana(() => { const k = document.getElementById('km'); return k.style.display === 'block' && /km/.test(k.children[0].textContent) && /2,00 km|2.00 km/.test(k.children[1].textContent); }), await ev(() => { const k = document.getElementById('km'); return k.style.display + ' / ' + k.textContent + ' / rk=' + G.oyun.rekor + ' tp=' + G.V.T.tp; }));
    await ev(() => { G.oyun.rekor = Math.round(G.V.T.tp) + 40; }); ok('rekora az kalınca "kaldı" yazar', await olana(() => /kaldı|to the record/.test(document.querySelector('#km .r').textContent) || G.T.yeniRekor));
    ok('rekor geçilince YENİ REKOR yazar', await olana(() => G.T.yeniRekor && document.getElementById('km').classList.contains('yeni'), 45000), await ev(() => 'v=' + G.T.v.toFixed(1) + ' tp=' + G.V.T.tp + ' rk=' + G.oyun.rekor + ' s=' + G.T.state + ' sn=' + G.T.sonsuz));
    { // uzak kamera: basılı sürükleyince döner, tekerlek yakınlaştırır, bırakınca normal yerine döner
      await ev(() => { G.ui.orbY = G.ui.orbP = 0; G.ui.kamZoom = 1; G.ren.domElement.requestPointerLock = () => {}; }); // başsız tarayıcıda kilitliyken fare hareketi 0 gelir: kilitsiz yol denenir
      await p.mouse.move(170, 420); await p.mouse.down(); await bekle(200); for (let i = 1; i <= 8; i++) { await p.mouse.move(170 + i * 20, 420); await bekle(30); }
      const don = await ev(() => G.ui.kamSur && Math.abs(G.ui.orbY) > 0.05);
      await p.mouse.wheel(0, -400); await bekle(100); const yakin = await ev(() => G.ui.kamZoom < 0.9);
      await p.mouse.up(); ok('kamera fareyle sürüklenince döner, tekerlekle yaklaşır', don && yakin, await ev(() => G.ui.orbY.toFixed(2) + ' z=' + G.ui.kamZoom.toFixed(2)));
      await ev(() => { delete G.ren.domElement.requestPointerLock; });
      ok('fare bırakılınca kamera normal yerine döner', await olana(() => !G.ui.kamSur && G.ui.orbY === 0 && G.ui.kamZoom === 1, 8000), await ev(() => G.ui.orbY.toFixed(3) + ' z=' + G.ui.kamZoom.toFixed(3)));
    }
    ok('seslendirmede uzun ad kısalır, küfürlü ad okunmaz', await ev(async () => { const k = await import('/src/konus.js'); return k.okunurAd('Abdülaziz Ali') === 'Abdül' && k.okunurAd('hard 012') === 'hard' && ['Biri', 'Someone'].includes(k.okunurAd('Ali_amk')) && ['Biri', 'Someone'].includes(k.okunurAd('AQQ34')) && k.okunurAd('kaşıkçı') === 'kaşıkçı'; }));
    ok('yayında kamyon ekranın soluna yaslanır', await olana(() => G.kamera.view && G.kamera.view.enabled && G.kamera.view.offsetX > 0));
    ok('yayında kalp ve hediye listesi görünür', await olana(() => getComputedStyle(document.getElementById('kalpDoldur')).display !== 'none' && document.querySelectorAll('#hediyeler .sat').length > 4));
    await sabit(); await ev(() => G.seyirci.yorum('Yardimsever', 'yardım edin')); ok('yorumla yardımcı gelir', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'Yardimsever')));
    await ev(() => { for (const h of G.seyirci.yardimcilar()) if (h.name === 'Yardimsever') h.bosT = 7; }); await bekle(400);
    ok('"yardım" yazan iş olmasa da süresini doldurur', await ev(() => G.seyirci.yardimcilar().some((h) => h.name === 'Yardimsever' && h.kal)));
    await ev(() => G.seyirci.yorum('Salli', 'SALINCAK!')); ok('yorumla salıncağa binilir ve sallanır', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'Salli' && h.sal) && Math.abs(G.T.salA[0]) + Math.abs(G.T.salA[1]) > 0.02, 20000), await ev(() => JSON.stringify(G.seyirci.yardimcilar().map((h) => [h.name, h.sal, h.salHedef]))));
    await ev(() => { G.seyirci.yorum('Kizim', 'ben KADINIM'); G.seyirci.yorum('Kizim', 'kadın'); G.seyirci.yorum('Oglum', 'ERKEK yardım'); });
    ok('yorumla "erkek"/"kadın" yazan seyirci gövdesini seçer', await olana(() => G.seyirci.cinsiyetOf('Kizim') === 'k' && G.V.p.some((p) => p.n === 'Oglum' && p.cs === 'e')), await ev(() => G.seyirci.cinsiyetOf('Kizim') + ' ' + JSON.stringify(G.V.p.filter((p) => p.yd).map((p) => [p.n, p.cs]))));
    await ev(() => { G.seyirci.izleyici(5); G.T.dmg = [0, 0, 0, 0]; }); const hasar1 = await ev(() => G.T.zor);
    await ev(() => G.seyirci.izleyici(5000)); const hasar2 = await ev(() => G.T.zor); ok('izleyici arttıkça zorluk artar, en çok 2 kat', hasar1 === 1 && hasar2 === 2, hasar1 + ' → ' + hasar2); await ev(() => G.seyirci.izleyici(0));
    await ev(() => G.seyirci.hediye({ nick: 'Zipzip', ad: 'Perfume', adet: 1, elmas: 20 })); ok('parfüm atan tramplende zıplar', await olana(() => G.V.p.some((p) => p.n === 'Zipzip' && p.tj) && G.V.T.tr && G.players.get(G.V.p.find((p) => p.n === 'Zipzip').id).P[1] > 2.6, 20000), await ev(() => JSON.stringify(G.seyirci.yardimcilar().map((h) => [h.name, h.binek, h.tr]))));
    await ev(() => G.seyirci.hediye({ nick: 'Pilot', ad: 'Sunglasses', adet: 1, elmas: 199 })); ok('güneş gözlüğü atan şoför koltuğuna geçer, kamyon hızlanır', await olana(() => G.V.p.some((p) => p.n === 'Pilot' && p.s === 1) && G.T.v > 11, 20000), await ev(() => 'v=' + G.T.v.toFixed(1) + ' ' + JSON.stringify(G.seyirci.yardimcilar().map((h) => [h.name, h.binek, h.seat]))));
    await ev(() => G.seyirci.binekSifirla()); ok('tramplen ve şoför sırası bitince iner', await olana(() => !G.V.T.tr && !G.V.p.some((p) => p.yd && p.s)));
    await ev(() => G.seyirci.yorum('Buyukharf', 'YARDİMMM!!')); ok('büyük harfli, uzatılmış "YARDİMMM" da çalışır', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'Buyukharf')));
    await sabit(); await ev(() => { G.KENAR[1].kirik = true; G.KENAR[1].b.on = false; G.seyirci.yorum('Tamirci', 'yardım'); });
    { let goruldu = false; const t0 = Date.now(); while (Date.now() - t0 < 30000 && !goruldu) { goruldu = await ev(() => G.V.p.some((p) => p.ke === 1 && p.ck > 0.2)); await bekle(150); } ok('yardımcı kırık kenara tahta çakar (çakma pozu)', goruldu && await olana(() => !G.KENAR[1].kirik, 15000), await ev(() => JSON.stringify(G.seyirci.yardimcilar().map((h) => [h.name, h.is, h.tahta, +(h.cakT || 0).toFixed(1)])))); }
    ok('yardımcı kasada en çok 30 sn kalır', await ev(() => G.seyirci.yardimcilar().every((h) => h.gorevT <= 30)));
    await ev(() => { G.T.tt.belaT = 0; G.T.engel = []; G.seyirci.yorum('Engelci', 'yola engel koy'); }); ok('yorumla yola engel konur', await ev(() => G.T.engel.length === 1 && G.T.engel[0].nick === 'Engelci'));
    ok('kamyon engele çarpar', await olana(() => G.T.engel.some((e) => e.hit))); await sabit();
    await sabit(); await ev(() => { G.T.fuel = 40; G.T.tt.gul = 0; G.seyirci.hediye({ nick: 'Gulcu', id: 5655, ad: 'Rose', adet: 10, elmas: 1 }); }); ok('gül benzin doldurur', await olana(() => G.T.fuel > 80 && G.T.tt.gul === 10));
    await ev(() => { G.T.nFire = 0; }); ok('10 gül yangını söndürür', await olana(() => G.T.tt.gul === 0 && !G.FIRE.on && G.T.nFire > 10)); await sabit();
    await ev(() => { G.T.dmg = [0, 30, 0, 0]; G.seyirci.paylasim('P'); }); ok('paylaşım tamir eder', await olana(() => G.T.dmg[1] <= 5));
    await ev(() => { G.FIRE.on = false; Object.assign(G.PC, { st: 2, x: 0, z: -9.4, hp: 100, t: 0, ram: 5, slip: 0 }); G.seyirci.takip('T'); }); ok('takip eden polisin tavanına atlar', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'T' && h.onPol))); await bekle(10000); { const hp = await ev(() => G.PC.hp); ok('tek takipçi polisi bitiremez', hp > 75 && await ev(() => G.PC.st === 2), 'hp=' + Math.round(hp)); }
    { const t0 = Date.now(); await ev(() => { for (const n of ['T2', 'T3', 'T4', 'T5']) G.seyirci.takip(n); }); ok('birkaç takipçi zıplaya zıplaya polisi bitirir', await olana(() => G.PC.st === 3 || G.PC.st === 0, 100000), Math.round((Date.now() - t0) / 1000) + ' sn'); } await sabit();
    await sabit(); await ev(() => { G.seyirci.yorum('Sez1', 'şezlong'); G.seyirci.yorum('Sez2', 'Şezlong!!'); }); ok('yorumla şezlonga uzanır, sonraki bekler', await olana(() => G.players.get([...G.players.keys()].find((k) => G.players.get(k).name === 'Sez1'))?.sez === 1 && G.T.tt.sez && G.T.tt.sez[2][0] === 'Sez2'));
    await ev(() => { for (const h of G.seyirci.yardimcilar()) if (h.gorevT > 0) h.gorevT = 0.01; }); await bekle(300);
    await ev(() => { G.FIRE.on = false; G.T.nFire = 999; G.T.tt.gul = 0; G.T.tt.belaT = 0; G.seyirci.yorum('Kundakci', 'yak yak!'); G.seyirci.yorum('Ikinci', 'polis'); });
    ok('yorumla yangın çıkar (adıyla), hemen ikinci bela olmaz', await olana(() => G.FIRE.on && G.T.tt.bela[0] === 'Kundakci' && G.T.tt.belaT > 0 && G.PC.st === 0));
    await ev(() => { G.T.fuel = 40; G.T.tt.kalp = 0; G.seyirci.kalp('x', G.T.tt.esik); }); await bekle(300); ok('beğeniler yangını söndürmez, benzin verir', await ev(() => G.FIRE.on && G.T.fuel > 50)); await ev(() => { G.FIRE.on = false; });
    await ev(() => { G.PC.st = 0; G.T.tt.belaT = 0; G.seyirci.yorum('Ihbarci', 'POLİS gelsin'); }); ok('yorumla polis gelir', await olana(() => G.PC.st === 1 || G.PC.st === 2));
    await ev(() => G.seyirci.takip('Kurtarici')); await bekle(1500); ok('takip polisi anında bitirmez', await ev(() => G.PC.st === 1 || G.PC.st === 2)); await ev(() => { G.PC.st = 3; }); await sabit();
    await ev(() => { G.FIRE.on = false; G.seyirci.hediye({ nick: 'Trol', ad: 'Ice Cream Cone', adet: 1, elmas: 1 }); }); ok('dondurma yangın çıkarır', await olana(() => G.FIRE.on));
    ok('yayın düzeni açık, üstte uyarı yazısı yok (TikFinity ile eklenir)', await olana(() => document.body.classList.contains('yayin') && !document.getElementById('tt')));
    await ev(() => { G.seyirci.hediye({ nick: 'Trol2', ad: 'GG', adet: 1, elmas: 1 }); }); ok('GG haydut gönderir (başında adı)', await olana(() => G.BOT && G.BOT.name === 'Trol2'));
    await ev(() => { G.seyirci.hediye({ nick: 'Kahraman', ad: 'Finger Heart', adet: 1, elmas: 5 }); }); ok('parmak kalp kurtarır', await olana(() => !G.FIRE.on && !G.BOT)); await sabit();
    // yayıncının konuşma baloncuğu: gelenleri karşılar; ortalık karışıkken karşılamaz; belada yardım ister
    await ev(() => { G.FIRE.on = false; G.T.nFire = 999; G.PC.st = 0; window.__balon = []; clearInterval(window.__bi); window.__bi = setInterval(() => window.__balon.push(G.T.tt.balon ? G.T.tt.balon.slice(0, 2).join('|') : ''), 100); });
    ok('baloncuk boşalır', await olana(() => !G.T.tt.balon, 15000));
    await ev(() => { G.seyirci.hediye({ nick: 'Selam1', ad: 'Rose', id: 5655, adet: 1, elmas: 1 }); G.seyirci.hediye({ nick: 'Selam2', ad: 'Rose', id: 5655, adet: 1, elmas: 1 }); });
    ok('yeni gelenler tek baloncukta karşılanır', await olana(() => { const b = G.T.tt.balon; return !!b && b[0] === 'b_hosgeldinCok' && b[1].includes('Selam1') && b[1].includes('Selam2'); }, 8000));
    ok('baloncuk yayıncının başının üstünde görünür', await olana(() => { const e = document.getElementById('balon'); return e.classList.contains('on') && e.textContent.includes('Selam1'); }, 5000), await ev(() => document.getElementById('balon').textContent)); await shot('balon');
    await ev(() => { G.seyirci.balonSifirla(); G.T.flat = [1, 0, 0, 0]; G.FIRE.on = true; G.FIRE.hp = 999; G.seyirci.hediye({ nick: 'Kaos1', ad: 'Rose', id: 5655, adet: 1, elmas: 1 }); });
    ok('belada baloncuk yardım ister (yangın öne geçer)', await olana(() => G.T.tt.balon && G.T.tt.balon[0] === 'b_yangin', 5000)); await bekle(3000);
    ok('ortalık karışıkken gelen karşılanmaz', await ev(() => !window.__balon.some((b) => b.includes('Kaos1'))));
    await ev(() => { G.FIRE.on = false; G.T.flat = [0, 0, 0, 0]; for (const h of G.seyirci.yardimcilar()) if (h.name === 'Selam1') h.gorevT = 0.01; }); await sabit();
    await olana(() => !G.seyirci.yardimcilar().some((h) => h.name === 'Selam1') && !G.T.tt.balon, 15000);
    await ev(() => { window.__balon.length = 0; G.seyirci.hediye({ nick: 'Selam1', ad: 'Rose', id: 5655, adet: 1, elmas: 1 }); G.seyirci.hediye({ nick: 'Yeni3', ad: 'Rose', id: 5655, adet: 1, elmas: 1 }); });
    ok('ikinci gelişte karşılanmaz, yalnız yeni gelen', await olana(() => { const b = G.T.tt.balon; return !!b && b[0] === 'b_hosgeldin' && b[1] === 'Yeni3'; }, 8000) && await ev(() => !window.__balon.some((b) => b.includes('Selam1'))));
    await ev(() => { clearInterval(window.__bi); }); await sabit();
    // güvenli yayın (varsayılan): takip, beğeni, paylaşım ödülsüz ve ekranda istenmez; polise "atla" yorumuyla atlanır
    { const r = await ev(() => { G.seyirci.guvenliKip(true); G.T.fuel = 40; G.T.dmg = [0, 30, 0, 0]; G.seyirci.takip('y'); G.seyirci.paylasim('z'); const f = G.T.fuel; G.T.tt.kalp = 0; G.seyirci.kalp('x', 50); return [f, G.T.dmg[1], G.T.fuel]; });
      ok('güvenli kipte takip, paylaşım ödülsüz; beğeni benzin verir', r[0] <= 40 && r[1] >= 29.9 && r[2] > 42 && r[2] < 43, JSON.stringify(r)); }
    { const r = await ev(() => G.seyirci.balonGoster('b_tikla') && G.T.tt.balon && G.T.tt.balon[0]);
      ok('kumandadan "ekrana tıklayın" baloncuğu', r === 'b_tikla' && await olana(() => /tıklayın|Tap the screen/.test(document.getElementById('balon').textContent), 3000), r); }
    ok('güvenli kipte liste takip/beğeni istemez, kalp göstergesi görünür', await olana(() => { const t = document.getElementById('hediyeler').textContent; return document.body.classList.contains('guvenli') && getComputedStyle(document.getElementById('kalpDoldur')).display !== 'none' && !/Takip|Follow|Beğeni|Like|Paylaş|Share/.test(t) && /"atla"|"jump"/.test(t); }, 5000), await ev(() => document.getElementById('hediyeler').textContent));
    await ev(() => { G.T.dmg = [0, 0, 0, 0]; Object.assign(G.PC, { st: 2, x: 0, z: -9.4, hp: 100, t: 0, ram: 5, slip: 0 }); G.seyirci.yorum('Atlayan', 'ATLAAA!'); });
    { const r = await ev(() => { G.T.fuel = 40; G.seyirci.yorum('Pompaci', 'BENZİİN'); G.seyirci.yorum('Pompaci', 'benzin'); G.seyirci.yorum('Diger', 'benzin lazım'); return G.T.fuel; });
      ok('"benzin" yazan %5 doldurur (aynı anda gelen iki yorum bir sayılır)', r > 49.5 && r <= 50, r.toFixed(2)); }
    ok('"atla" yazanın yardımcısı polise atlar', await olana(() => G.seyirci.yardimcilar().some((h) => h.name === 'Atlayan' && h.onPol)));
    ok('güvenli kipte polis ipucu "atla" der', await olana(() => /atla|jump/.test(document.getElementById('polisIpucu').textContent), 3000));
    await ev(() => { G.PC.st = 3; }); await sabit();
    await ev(() => { for (const h of G.seyirci.yardimcilar()) if (h.gorevT > 0) h.gorevT = 0.01; }); ok('görevi biten yardımcı kasadan iner, adı kalmaz', await olana(() => !G.seyirci.yardimcilar().some((h) => !h.name || h.name === 'Seyirci1')));
    await ev(() => { for (let n = 1; n <= 12; n++) G.seyirci.hediye({ nick: 'k' + n, ad: 'Rose', adet: 1, elmas: 1 }); }); ok('kasaya en çok 10 yardımcı gelir', await olana(() => G.seyirci.yardimcilar().filter((h) => h.name).length === 10) && await ev(() => G.seyirci.yardimcilar().length <= 10), await ev(() => G.seyirci.yardimcilar().map((h) => h.name).join(',')));
    ok('yardımcıların bir kısmı kadın gövdeyle gelir (göğüs kemikleri)', await olana(() => { let v = false; G.scene.traverse((o) => { if (o.isBone && o.name === 'LeftBreast') v = true; }); return v; }, 15000));
    await ev(() => G.seyirci.yayinKipi(false)); ok('yayın kipi kapanınca yardımcılar gider', await olana(() => G.seyirci.yardimcilar().length === 0));
    await ev(() => { G.T.autoT = 0; G.PC.st = 0; for (const p of G.players.values()) if (p.seat === 1) { p.seat = 0; G.place(p, 0, 1.95, -3); } }); ok('şoför yoksa kamyon hep kendi gider (yayın dışında da)', await olana(() => G.T.gas > 0 || G.T.v > 7.5));
    await ev(() => { G.T.dmg = [40, 30, 20, 15]; }); await bekle(500); ok('can bitince oyun biter', await olana(() => G.T.state === 'over'));
    await p.keyboard.press('Enter'); await bekle(600); ok('yeniden: lobiye döndü', await olana(() => G.T.state === 'lobby'));
  } catch (e) { fail.push('istisna: ' + e.message); console.log(e); }
  ok('tarayıcı hatası yok', errs.length === 0, errs.slice(0, 5).join(' | '));
  await b.close(); srv.kill(); console.log(fail.length ? `BAŞARISIZ: ${fail.length}` : 'HEPSİ GEÇTİ'); process.exit(fail.length ? 1 : 0);
})();
