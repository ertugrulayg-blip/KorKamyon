# Road Hogs — çalışma notları

2–4 kişilik ortak tarayıcı oyunu: kamyon durmadan hedefe varmalı. Şoförün ilerisi sisli, yolcu tarif eder,
kasadakiler lastik, yakıt, hasar, yangın, haydut ve polisle uğraşır. Hedef: Steam'de yayınlamak.

## Çalışma düzeni
- Proje sahibi yalnızca fikir ve geri bildirim verir; kod, görsel, ses, paketleme ve belgeler asistanın işidir.
- Sahibi Türkçe yazar; yanıtlar Türkçe. Oyun Türkçe ve İngilizce (tarayıcı diline göre açılır, menüden ve ayarlardan değişir).
- Değişiklikler dalda yapılır. PR'ı asistan açar ve testler geçince `main`'e kendisi birleştirir; sahibine "PR'ı birleştir" diye iş bırakılmaz (sahibinin isteği, 2026-12-16). Birleştirdikten sonra derlemenin (`build`) geçtiğine ve `.exe`'nin çıktığına bakılır.
- `main`'e birleşince web sürümü GitHub Pages'te, PC sürümü Releases sayfasında (`.exe`) kendiliğinden güncellenir.
- Ücretli model/ses gerekiyorsa sahibine "şunu satın al" denir; o alır.
- Asistan sesi duyamaz, oyunu "hissedemez", çok oyunculu deneyemez: bunlar sahibinin testine bırakılır ve açıkça söylenir.
- Büyük kararlar `docs/KARARLAR.md`'ye, plan `docs/YOL-HARITASI.md`'ye yazılır. Oturum başında ikisini de oku.

## Komutlar
- `node serve.js` → http://localhost:8765 (tek kişilik deneme: `?debug&tek`)
- `npm test` → duman testi (`test/smoke.cjs`, Playwright; görüntüler `test/out/`)
- `npm run desktop` → Electron penceresi; `npm run dist` → Windows `.exe` (CI de üretir)

## Yapı (derleme adımı yok, tarayıcı ES modülleri)
- `index.html` — menü, HUD iskeleti, CSS, dokunmatik tuşlar. `src/main.js?v=N` sürümü her yayında artırılır.
- `src/world.js` — sabitler, yol (`cx`), engeller, çarpışma kutuları. Herkes aynı dünyayı üretir (`srnd` tohumlu).
- `src/sim.js` — oyun benzetimi, **yalnız oda sahibinde** çalışır; `snap()` durumu istemcilere yollar.
- `src/scene.js` — three.js nesneleri. `src/bar.js` — lobi ve karakter modeli. `src/audio.js` — sentez ses.
- `src/input.js` — klavye/dokunmatik. `src/hud.js` — `draw(V, dt)`: çizim ve ekran yazıları.
- `src/main.js` — PeerJS ağı, mikrofon, ana döngü. `src/state.js` — paylaşılan `net` ve `ui`.
- `src/detail.js` — kamyon, dorse, tanker süslemeleri (yalnız görüntü; `Batch` ile tek ağda birleştirilir). hud.js yükler.
- `src/rig.js` — iskeletli karakter (oyunda `BOY` = 0.7 ölçekli; beden ölçüleri sim.js de `BOY` ile çarpılır) : kalça fizik noktasına, kollar/bacaklar iki kemikli IK ile el/ayak noktalarına bağlanır. Model yüklenemezse eski kutu karakter görünür.
- `src/dil.js` — Türkçe/İngilizce. Oyun mesajları oda sahibinden **kod** olarak gelir (`say('kod', param)`), her istemci `mesaj()` ile kendi dilinde gösterir. Ekran metinleri `L('anahtar')`; index.html'de `data-t` / `data-tp`, uzun bloklar `.dil-tr` / `.dil-en`. Yeni metin eklerken iki dile de yaz.
- `src/egitim.js` — eğitim adımları (oda sahibinde, `stepEgitim` main'den). Aşama ayarları `ASAMA` (world.js); `oyun.lv/acik`, `asamaSec`, `puan()`, `bitir()` sim.js'te.
- `src/sohbet.js` — sesli sohbet: bağlantılar sessiz parçayla kurulur, mikrofon açılınca `replaceTrack`; kipler kapalı/açık/bas-konuş (V); uzaktaki sesler WebAudio kazancıyla (oyuncu başına seviye).
- `src/panel.js` — ayarlar (ses seviyeleri, oyuncu listesi, oda sahibi için lobide çıkarma) ve tuş rehberi. Ses ayarları `ui.ses`, `localStorage kk-ses`.
- İki gövde: kadın kamyoncu `assets/chars/kadin.glb` (Blender'da koddan: `tools/kadin_govde.py`, aynı iskelet + göğüs kemikleri, yaylı zıplama `gogusYay` rig.js; seyirci yardımcılarının yarısı adına göre kadın, `govdeSec` hud.js; `makeRig(..., govde)`). Motorcu gövdesi: `assets/chars/govde.glb` (Meshy tombul motorcu; iskelet ve ağırlıklar Blender betiğiyle, ağırlık kemiğe uzaklıktan). Oyuncu rengi kotun boyanmasıyla; haydut ve barmen aynı gövde, başka boya (`boyaFn`, rig.js). Sağ elde levye (`levyeTak`, hud.js). Gövdeyi yeniden üretmek: `tools/govde_iskelet.py` (Blender'ın Python modülü, `pip install bpy`); kemik adları `rig.js` içindeki `KEMIK` listesiyle aynı olmalı. Meshy ağı parçalıdır: sadeleştirmeden önce köşe birleştir, dokuyu yeniden pişir (yoksa çatlak görünür).
- Erzak (2026-12-16'dan beri kapalı: hiçbir aşamada `erzak` olayı yok, depo/ızgara görünmez; oyuncu canı da yok, `yarala` boş): `T.tok`, `T.erzak`, `DEPO`/`BARBEKU`/`TEZGAH` (sim.js), tesisler `TESIS`, satıcı arabası `DOK` (world.js). Durma payı `DUR_SURE`. Depoda F kutu penceresini açar (`erzakPenceresi`, hud.js; seçim girdiyle `al`), alınan ürün elde durur (`pl.elde`, `elIs`); ızgara `T.izg` (`PISME` 60 sn, `YANMA` 180 sn).
- Yeni kasa düzeni: `ARKA` (world.js) kasanın arka ucu; yan kenarlar `KENAR` (kırılır, tahta ile onarılır).
- Şezlong: `SEZ` (world.js, tek, kasanın sol kenarında ızgara sırasında, ayaklar arkaya `yon`); E ile uzanılır (`pl.sez`, `poseSez`/`sezUzan`/`sezKalk`, sim.js), can hızlı dolar; sert sarsıntıda (`jolt`) ya da darbede fırlar (`sezFirla`).
- `src/models.js` — glTF model yükleyici (`loadModel`, `spawn`, `recolor`). `assets/kenney/` — CC0 modeller.
- `marketing/` — Steam görselleri (`steam/`), mağaza metni (`STEAM-SAYFASI.md`), üretim betikleri (`cek.cjs` ekran görüntüleri, `hero.cjs` arka planlar, `kapak.cjs` kapaklar ve logo). `?temiz` adresi bardaki isimleri gizler.
- `tanitim/` — tanıtım sayfası (tek HTML, iki dil), GitHub Pages'te `/tanitim/`.
- `src/steam.js` — Steam ağı (masaüstü + Steam açıkken): PeerJS'in Peer/bağlantı biçimini taklit eder, main.js iki ağda aynı akışı kullanır. Şimdilik kapalı (`ROADHOGS_STEAM=1` ile açılır, desktop/steam.cjs). Köprü `desktop/preload.cjs` → `window.steam`; Steam işleri `desktop/steam.cjs` (steamworks.js). App ID orada (`APP_ID`, şimdilik deneme numarası 480). Sesli sohbet Steam'de de PeerJS ile gider.
- TikTok yayın kipi: `src/seyirci.js` (oda sahibinde; seyirci yardımcıları `pl.yd`, hediye/kalp/takip/paylaşım → oyun, `stepSeyirci` main'den; ayar değerleri dosyanın başında; durum `T.tt` → `snap()`), `src/tiktok.js` (bağlantı kendiliğinden, ayar yok: `otoAdim` 6 sn'de bir TikFinity `ws://localhost:21213`'ü, masaüstünde kayıtlı kullanıcı adıyla (açılış menüsü `#ttAd`) 20 sn'de bir `window.tiktok` → `desktop/tiktok.cjs`, tiktok-live-connector'ı dener; `?debug`'da denemez; durum ⚙ köşesindeki `#ttNokta`; olaylar `olay()` ile tek biçime iner; deneme düğmeleri `deneme()`). Ayarlar panelinde bölüm (`#ttayar`), ekranda `#tt` (hud.js `ttCiz`: sorun çıkınca seyirciye "şunu yap" uyarıları `ttUyarilar`, metinler dil.js `ttc_*`; oyun sürerken `body.yayin` düzeni). Dikey pencere: `window.tiktok.pencere(dikey)` → `pencere:yon` (desktop/main.cjs). Yardımcılar puan almaz, bayılmaz (`pl.yd` kontrolleri sim.js'te). Görev en çok 30 sn (`SURE_UST`), işi kalmayan 6 sn'de iner (`BOS_GIT`); yorumda "yardım" yazan 15 sn yardımcı olur (`yorumYardim`; yorum kelimeleri `kelimeler()` ile büyük/küçük harf, noktalı İ ve uzatılmış harf "yardımmm" fark etmeden eşleşir, `varMi`). Yorumda "engel" yazan yola engel koyar (`engelKoy`/`engelAdim`, sim.js; `T.engel` → snap `en` → `engelMesh`, scene.js). Kasada yalnız görevdeki (adı yazılı) yardımcılar durur (`kapasite()`, `bosYardimci()`); görevi bitince kasadan kalkar. Polis kovalarken takip eden seyircinin yardımcısı polis arabasının tavanına atlayıp zıplar (`polisAvcisi`/`polisAdim`; tavandaki etki sim.js `stepPolice`). Bela/kurtarış hediyeleri `OZEL` tablosu (ekranda anlatılmaz), yorum komutları `yorum()` (şezlong sırası; yak/polis/haydut = bela, `BELA_ARA` bekleme, çıkaranın adı `T.tt.bela`); beğeni (`kalpGucu`) ve takip belayı bitirir; hediye adlarını `kucuk()` ile karşılaştır (Türkçe küçük harf 'I'yı 'ı' yapar). Sayfadaki `id`'ler `window`'da görünür: `window.tiktok` diye bir öğe id'si kullanma. Şoför koltuğu boşken kamyon hep kendi gider (`otoSofor` stepTruck'ta; ayarı yok). Kamyon hasarı `hasar()` ile `HASAR_CARPAN` kadar (sim.js). Masaüstü penceresi dikey açılır; yön `userData/pencere.json`'da saklanır (desktop/main.cjs).
- `lib/` — three.js, GLTFLoader ve PeerJS kopyaları. `desktop/` — Electron sarmalayıcı.
- Telefon kumandası: `kumanda.html` (kökte, tek sayfa, GitHub Pages'ten açılır; link `#anahtar`) ↔ `src/kumanda.js` (oyun tarafı, PeerJS kimliği `kk-kumanda-<anahtar>`, anahtar `localStorage kk-kumanda`). Kumandadan gelen hediye/takip/beğeni/yorum `olay()` (tiktok.js) ile gerçek TikTok olayı gibi işlenir; deneme hasar/lastik; `soyle` seslendirme. Oyun saniyede bir durum yollar. Ayarlar → TikTok bölümünde link.
- Seslendirme: `src/konus.js`, tarayıcının `speechSynthesis`'i (bedava, Windows sesleri). `say()` dinleyicisi (`sayDinle`, sim.js) yayında `tt*` mesajlarını okur; sıra 3'ü geçerse yenisi atlanır. Ayarlar `kk-konus*`.
- Modüller sırayla bağımlıdır: dil → world → sim → seyirci → egitim → models → scene → detail → rig → bar → audio → input → hud → sohbet → tiktok → konus → kumanda → panel → steam → main. Geri yönde import ekleme.
- Grafik kalitesi `ui.kalite` (0/1/2, `?kalite=N`). Yazılım GL'de yüksek kalite ~4 kare/sn: testler `kalite=0` ile koşar, ekran görüntüsü için `kalite=2` kullan ve uzun bekle.
- Dış siteler bu ortamdan kapalı; GitHub'daki açık depolar `git clone` ile alınabiliyor. kenney.nl robotları reddediyor (zorlama).

## Bilinmesi gerekenler
- Koordinatlar kamyon (dorse) çerçevesindedir: +z ileri, +y yukarı, **+x SOL**. Dünya kamyonun altında kayar.
- Çekici dorseye `HZ` mafsalından bağlıdır; kabin kutuları `b.cab` ile işaretli, `toCab/fromCab` ile dönüştürülür.
- Yeni oyun durumu eklerken: `T`/ilgili nesne → `resetGame()` → `snap()` → `hud.js` (çizim) → gerekiyorsa `audio.js`.
- Ağ: oda sahibi 60 Hz benzetir, 20 Hz durum yollar; istemciler yalnız girdi yollar. Ücretsiz PeerJS sunucusu kullanılıyor. 7 sn girdi göndermeyen istemci düşürülür (`dusur`), 9 sn durum alamayan istemci menüye döner.
- `?debug` ile `window.G` üzerinden durum kurcalanabilir (testler bunu kullanır). `G.kamera` sahne kamerası (`G.cam` ayrı: kamera kipini değiştiren ayarlayıcı).
- Çizim ara değerlidir (`durumAkisi`/`araDeger`, hud.js): oda sahibinde son iki benzetim adımı arası (`ui.simAdim`, `ui.simA`, main.js), istemcide son iki paket arası. Karakter konumunu çizimde doğrudan `p.P`'den alma, `RP`'yi kullan.
- Kod sıkışık yazılmıştır (uzun satırlar). Yeni kodu okunur yaz; eskisini dokunduğun yerde aç.

- Yayında sağda benzinin üstünde atan kalp (`#kalpDoldur`) ve kayan hediye listesi (`#hediyeler`, `hediyeListesi()` hud.js, satırlar dil.js `hd_liste`) var; ikisi de `body.yayin` ile görünür. Sol üstte km/rekor yazısı (`#km`, `kmCiz` hud.js; ikinci satır rekor, 500 m kala "kaldı", geçince "yeni rekor"; rekor `oyun.rekor`, en az `REKOR_BASLANGIC` = 2000 m, `kk-rekor`'da saklanır, sim.js). Beğeni eşiği dolunca en çok beğenen yardımcı olur (`enCokBegenen`). Oyuncu ipuçları (`#eylem`, `#rol`, `#gorev`) hep gizli. Hediye listesi, kalp, yakıt ve kamyon çubukları yayında yarı boy (`zoom`). Kasada en çok 6 yardımcı (`KASADA`, seyirci.js). Kasaya bakan kamera `KAM_N`, dikey ekranda görüş açısı `FOV_DIK_YAKIN` (hud.js). Kamyon kendi giderken lastik `LASTIK_MIN`–`LASTIK_MAX` sn'de bir patlar (en çok `LASTIK_UST`, sim.js). Yağmur sesi `YAGMUR_SES` (audio.js). Tanker yok (telsiz açılmaz, `TANKER_YOK`); benzin tesis cebinde durunca dolar. Yoldaki barikatlar yok (`OBS`/`GATE` boş).
- Yayın kipinde oyun seyirciye yazı göstermez: üst uyarı/ipucu kartları (`#tt`) kaldırıldı, yayında hiçbir oyun mesajı ekranın ortasına yazılmaz (`ekrandaGizli` ve `V.T.tt`, hud.js); tümsek uyarısı tamamen kalktı. Mesaj kodları yine gelir (ses, sarsıntı, seslendirme). Yayıncı bu yazıları TikFinity ile ekler; seyirci kendini yardımcının kafasındaki adından tanır.
- Oyun hep sonsuz yolda başlar (`oyun.lv = SONSUZ`); lobide aşama seçimi yok. Aşamalar (`ASAMA`) kodda duruyor, yalnız deneme/test için `asamaSec` ile seçilir.
- Ekranda sağ altta yalnız küçük 🎥 ve ⚙ düğmeleri var. Arkadaş davet et, Sohbete katıl ve Tuşlar düğmeleri Ayarlar panelinin başında; tuş rehberi kendiliğinden açılmaz (H tuşu da açar).
