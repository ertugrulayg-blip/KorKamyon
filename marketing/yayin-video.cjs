// TikTok yayını tanıtım videosu: "yayında seyirci neler yapabilir". Dikey 1080x1920, 30 kare/sn, Türkçe başlık ve seslendirme.
// Oyunu ekran kartlı (başlıklı) tarayıcıda açar, saati kare kare ilerletir (makine yavaş da olsa video akıcı çıkar),
// her sahnede seyirci olayını tetikler, kareleri çeker. Seslendirme Windows'un Türkçe sesiyle (seslendir.ps1), birleştirme ffmpeg ile.
// Çalıştırma: FFMPEG=<ffmpeg.exe yolu> [SES_KLASOR=<mp3 klasörü>] node marketing/yayin-video.cjs [çıktı.mp4]
//   (playwright gerekir; FFMPEG verilmezse ffmpeg-static paketi, o da yoksa PATH'teki ffmpeg denenir)
// Çıktı: marketing/video/yayin-tanitim.mp4 (depoya girmez)
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), path = require('path'), fs = require('fs');
const KOK = path.join(__dirname, '..'), PORT = 8830, FPS = 30, W = 540, H = 960; // CSS piksel; ekran ölçeği 2 → 1080x1920
const VID = path.join(__dirname, 'video'), KARE = path.join(VID, 'kareler'), SES = path.join(VID, 'ses');
const CIKTI = path.resolve(process.argv[2] || path.join(VID, 'yayin-tanitim.mp4'));
const FFMPEG = process.env.FFMPEG || (() => { try { return require('ffmpeg-static'); } catch (e) { return 'ffmpeg'; } })();

// Sahneler: ust/alt başlık, ses (seslendirilen söz), en (en az süre, sn), kur (sahne başında oyunda çalışan kod),
// olay: [[sn, kod], ...] sahne içinde zamanlı kod; logo: büyük logo.
// Kodlar oyun sayfasında çalışır (G = ?debug ile açılan oyun durumu).
const SAHNE = [
  { ad: '0-giris', logo: true, alt: 'Seyircin oyunun<br><b>İÇİNDE!</b>', ses: "Road Hogs'ta seyircilerin oyunun içinde!", en: 4 },
  { ad: '0b-amac', ust: '🚚 KAMYON DURMASIN!', alt: 'Yangın, polis, haydut…<br><b>durursa oyun biter!</b>', ses: 'Amaç basit: kamyon asla durmamalı! Durursa oyun biter.', en: 5 },
  { ad: '1-gul', ust: '🌹 GÜL GÖNDER', alt: 'Adınla bir yardımcı gelir,<br>kamyonu <b>tamir eder</b>', ses: 'Gül gönder! Adınla bir yardımcı gelir ve kamyonu tamir eder.', en: 7,
    kur: 'G.T.dmg = [0, 0, 30, 0]', olay: [[0.7, "G.seyirci.hediye({ nick: 'Ayşe', ad: 'Rose', id: 5655, elmas: 1, adet: 3 })"]] },
  { ad: '2-yak', ust: "💬 YORUMA 'YAK' YAZ", alt: 'Kasa <b>alev alır!</b>', ses: 'Yoruma yak yaz, kasa alev alsın!', en: 4.5,
    kur: 'G.T.tt.belaT = 0', olay: [[0.4, "G.seyirci.yorum('trol_42', 'yak')"]] },
  { ad: '3-begeni', ust: '❤ BEĞENİ YAĞDIR', alt: 'Yangın söner,<br><b>benzin dolar</b>', ses: 'Beğenileri yağdır; yangın söner, benzin dolar.', en: 4.5,
    olay: [[0.3, "G.seyirci.kalp('Elif', 40)"], [0.9, "G.seyirci.kalp('Deniz', 40)"], [1.5, "G.seyirci.kalp('Burak', 40)"]] },
  { ad: '4-polis', ust: "🚓 'POLİS' YAZ", alt: 'Polis <b>peşinize düşer!</b>', ses: 'Polis yaz, polis peşinize düşsün!', en: 6,
    kur: 'G.T.tt.belaT = 0; G.T.tt.kalp = 0; G.FIRE.on = false', olay: [[0.3, "G.seyirci.yorum('kanka34', 'polis')"]] },
  { ad: '5-takip', ust: '➕ TAKİP ET', alt: 'Adınla biri <b>polisin tavanına</b><br>atlar, zıplaya zıplaya durdurur!', ses: 'Takip et; adınla biri polisin tavanına atlasın, zıplaya zıplaya polisi durdursun!', en: 11,
    kur: 'G.PC.hp = 100; G.T.tt.kalp = 0', olay: [[0.4, "G.seyirci.takip('Mehmet')"]] },
  { ad: '6-buyuk', ust: '💎 BÜYÜK HEDİYE', alt: '<b>Süper yardım:</b><br>her şey bir anda düzelir', ses: 'Büyük hediye gönder, süper yardım gelsin!', en: 5,
    kur: "G.T.dmg = [20, 0, 0, 25]; G.T.flat = [0, 1, 0, 0]; G.T.msg = 'lastikPat|1'; G.T.msgT = 3.5", olay: [[1.6, "G.seyirci.hediye({ nick: 'Zeynep', ad: 'Galaxy', elmas: 1000, adet: 1 })"]] },
  { ad: '7-haydut', ust: '🤝 GG GÖNDER', alt: 'Haydut gelir,<br>yardımcılar <b>levyeyle kovar!</b>', ses: 'Ge ge gönder, haydut gelsin; yardımcılar levyeyle kovsun!', en: 7,
    olay: [[0.3, "G.seyirci.hediye({ nick: 'KötüAdam', ad: 'GG', id: 6064, elmas: 1, adet: 1 })"]] },
  { ad: '9-son', logo: true, alt: 'Canlı yayına gel,<br><b>oyunu sen yönet!</b> 🚚', ses: 'Canlı yayına gel, oyunu sen yönet!', en: 4.5 },
];

const sh = (k, a) => execFileSync(k, a, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
function sesSuresi(dosya) { // ffmpeg -i çıktısındaki süre (sn)
  let o = ''; try { sh(FFMPEG, ['-hide_banner', '-i', dosya]); } catch (e) { o = String(e.stderr); }
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(o); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
}

(async () => {
  fs.rmSync(KARE, { recursive: true, force: true }); fs.mkdirSync(KARE, { recursive: true }); fs.mkdirSync(SES, { recursive: true });
  // 1) seslendirme
  const json = path.join(SES, 'satirlar.json'); fs.writeFileSync(json, JSON.stringify(SAHNE.map((s) => ({ ad: s.ad, metin: s.ses }))));
  // SES_KLASOR verilirse hazır sesler (ör. ElevenLabs mp3) kullanılır: <klasör>/<sahne adı>.mp3; yoksa Windows sesiyle üretilir
  const HAZIR = process.env.SES_KLASOR; for (const s of SAHNE) s.sesDosya = HAZIR ? path.join(HAZIR, s.ad + '.mp3') : path.join(SES, s.ad + '.wav');
  if (!HAZIR) console.log(sh('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'seslendir.ps1'), '-Girdi', json, '-Cikti', SES]).trim().replace(/\r?\n/g, ' · '));
  let bas = 0; for (const s of SAHNE) { s.sesSure = sesSuresi(s.sesDosya); s.sure = Math.max(s.en, s.sesSure + 0.9); s.bas = bas; bas += s.sure; }
  const TOPLAM = bas; console.log('toplam', TOPLAM.toFixed(1), 'sn');

  // 2) görüntü
  const srv = spawn(process.execPath, [path.join(KOK, 'serve.js')], { env: { ...process.env, PORT }, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] }); // başlıklı: ekran kartıyla çizer (yazılım GL çok yavaş)
  try {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: 'tr-TR' });
    await ctx.addInitScript(() => { localStorage.setItem('kk-dil', 'tr'); localStorage.setItem('kk-tuslar', '1'); if (window.speechSynthesis) speechSynthesis.speak = () => {}; });
    const logo = fs.readFileSync(path.join(__dirname, 'steam', 'library_logo.png')).toString('base64');

    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('hata', e.message));
    await p.goto(`http://localhost:${PORT}/?debug&tek&kalite=2`); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.getElementById('ad').value = 'Yayıncı'; }); await p.click('#kur'); await p.waitForTimeout(1500);
    await p.evaluate(() => { const T = G.T; G.asamaSec(8); G.startGame(8); T.cd = 0.01; T.nFire = T.nBot = T.nextFlat = 1e9; G.seyirci.yayinKipi(true); });
    await p.waitForTimeout(2500);
    await p.evaluate(() => { const T = G.T; T.ol = {}; T.nFire = T.nBot = T.nextFlat = 1e9; G.PC.used = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; for (const o of G.OBS) o.hit = true; G.BUMP.length = 0; /* videoda yol temiz: kaza sahneyi bölmesin */ const me = G.players.get('ben'); if (me) G.place(me, 0.7, 1.95, 0.6); });
    // başlık katmanı: canlandırma her karede koddan (CSS canlandırmaları gerçek saatle akar, sahte saatle değil)
    await p.evaluate(({ logo }) => {
      for (const id of ['dugmeler', 'oda', 'odaBilgi']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
      const st = document.createElement('style'); st.textContent = `
        @font-face{font-family:Luckiest;src:url(marketing/font/LuckiestGuy-Regular.ttf)}
        #tv{position:fixed;inset:0;pointer-events:none;z-index:50;font-family:Luckiest,system-ui;text-align:center;color:#fff}
        #tv .kus{position:absolute;left:0;right:0;top:63%;padding:0 18px}
        #tv .ust{font-size:44px;line-height:1.05;color:#ffe14d;-webkit-text-stroke:2px #1a1208;paint-order:stroke fill;text-shadow:0 4px 0 #1a1208,0 8px 18px rgba(0,0,0,.6)}
        #tv .alt{margin-top:10px;font-size:29px;line-height:1.15;-webkit-text-stroke:1.5px #1a1208;paint-order:stroke fill;text-shadow:0 3px 0 #1a1208,0 6px 14px rgba(0,0,0,.6)}
        #tv .alt b{color:#ff8a3d;font-weight:400}
        #tv .karart{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(10,14,20,.35),rgba(10,14,20,.85))}
        #tv .logo{position:absolute;left:50%;top:22%;width:110%;transform:translateX(-50%)}
        #tv .logoyazi{top:58%}
        #tv .sayac{position:absolute;right:14px;bottom:14px;font:700 13px system-ui;color:#fff8;font-family:system-ui}`;
      document.head.appendChild(st);
      const tv = document.createElement('div'); tv.id = 'tv'; tv.innerHTML = `<div class="karart"></div><img class="logo" src="data:image/png;base64,${logo}"><div class="kus"><div class="ust"></div><div class="alt"></div></div>`; document.body.appendChild(tv);
      const q = (s) => tv.querySelector(s), yay = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3), zipla = (x) => { x = Math.min(1, Math.max(0, x)); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
      // t: sahne içindeki zaman (sn), sure: sahne süresi
      window.__tv = (s, t, sure) => {
        const gir = zipla(t / 0.45), cik = 1 - yay((t - (sure - 0.25)) / 0.25), op = Math.min(1, t / 0.15) * cik;
        q('.karart').style.opacity = s.logo ? 1 : 0;
        q('.logo').style.display = s.logo ? 'block' : 'none'; q('.logo').style.transform = `translateX(-50%) scale(${0.6 + 0.4 * gir}) rotate(${(1 - yay(t / 0.6)) * -6}deg)`; q('.logo').style.opacity = op;
        q('.kus').className = 'kus' + (s.logo ? ' logoyazi' : ''); q('.kus').style.top = s.logo ? '58%' : '63%';
        q('.ust').innerHTML = s.ust || ''; q('.alt').innerHTML = s.alt || '';
        q('.ust').style.transform = `scale(${gir})`; q('.ust').style.opacity = op;
        q('.alt').style.transform = `translateY(${(1 - yay((t - 0.15) / 0.4)) * 30}px)`; q('.alt').style.opacity = Math.min(1, Math.max(0, (t - 0.15) / 0.25)) * cik;
      };
    }, { logo });
    await p.evaluate(() => document.fonts.load('40px Luckiest'));
    await p.clock.install(); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 100)); // saat yalnız runFor ile ilerlesin (yoksa ekran görüntüsü süresi de oyuna eklenir, oyun 3 kat hızlı akar)
    let n = 0; const t0 = Date.now();
    for (const s of SAHNE) {
      if (s.kur) await p.evaluate(s.kur);
      const olay = [...(s.olay || [])], kareler = Math.round(s.sure * FPS);
      for (let i = 0; i < kareler; i++) {
        const t = i / FPS; while (olay.length && olay[0][0] <= t) await p.evaluate(olay.shift()[1]);
        await p.evaluate(([s, t, sure]) => {
          const T = G.T; // bekçi: kamyon hurdaya dönmesin, benzin bitmesin (sahnelerin kendi hasarı ve benzini görünür kalır)
          const top = T.dmg.reduce((a, b) => a + b, 0); if (top > 55) T.dmg = T.dmg.map((d) => d * 0.97);
          T.fuel = Math.max(T.fuel, 55); /* benzin uyarısı çıkıp sahnenin olayını gölgelemesin */ if (T.state !== 'run') T.state = 'run';
          window.__tv(s, t, sure);
        }, [{ ust: s.ust, alt: s.alt, logo: s.logo}, t, s.sure]);
        await p.clock.runFor(1000 / FPS);
        await p.screenshot({ path: path.join(KARE, String(n++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
      }
      console.log('sahne', s.ad, s.sure.toFixed(1) + ' sn', '(' + ((Date.now() - t0) / 1000).toFixed(0) + ' sn geçti)');
    }
  } finally { await b.close(); srv.kill(); }

  // 3) birleştir: önce sesler tek WAV'a (sözler sahne başından 0,35 sn sonra), sonra görüntüyle.
  //    (ses ve görüntüyü tek komutta karıştırınca ffmpeg sessiz iz yazabiliyordu)
  const wav = path.join(VID, 'karisim.wav'), girdi = ['-y', '-hide_banner', '-loglevel', 'error'];
  SAHNE.forEach((s) => girdi.push('-i', s.sesDosya));
  const filtre = SAHNE.map((s, i) => `[${i}:a]aresample=48000,adelay=${Math.round((s.bas + 0.35) * 1000)}:all=1[a${i}]`).join(';') + ';' + SAHNE.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${SAHNE.length}:normalize=0,volume=${HAZIR ? 1 : 1.6},apad=whole_dur=${TOPLAM.toFixed(3)}[ses]`;
  sh(FFMPEG, [...girdi, '-filter_complex', filtre, '-map', '[ses]', '-t', TOPLAM.toFixed(3), wav]);
  fs.mkdirSync(path.dirname(CIKTI), { recursive: true });
  sh(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(KARE, '%05d.jpg'), '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', CIKTI]);
  console.log('hazır:', CIKTI);
})();
