# Karar defteri

Yeni kararlar en üste eklenir. Her kayıt: tarih, karar, neden.

## 2026-12-14 — TikTok sadeleşti: yorumla bela, beğeni ve takiple kurtarış
- Ekranda hediye istenmez ("hediye gönder" yazısı yok). Hediyeler yine çalışır (ad yardımcıya yazılır, gül benzin, bela/kurtarış hediyeleri) ama anlatılmaz.
- Denge: bela bedava, kurtarış etkileşimle. Seyirci yoruma **yak** (yangın), **polis**, **haydut** yazar; çıkaranın adı uyarıda görünür. Herkes bela çıkarmasın diye yorumla iki bela arasında 30 sn (`BELA_ARA`); bela zaten varsa ya da beklerken yazılanlar sessizce geçilir.
- Bitirmek (2026-12-18'de değişti, aşağıya bak): ❤️ beğeni sayacı (`KALP_ESIK` 300 → 100) dolunca en acil bela biterdi; ➕ takip belayı anında bitirirdi. Beğeni ayrıca benzin doldurur; benzin %50 altında "❤️ BEĞEN: benzin dolsun".
- Yorumdaki "ateş" artık yangın çıkarır (eskiden söndürürdü). Lastik, arıza, ısınma, kırık kenar uyarıları kalktı (oyuncular ve hediyeli yardımcılar halleder).
- Sorun yokken ipucu satırı: yorumla bela (bekleme süresiyle), beğen, takip et, şezlong.
Neden: sahibi ekranın karmaşıklaştığını, açıkça hediye istenmemesini, isteyenin bela çıkarıp isteyenin kurtarmasını ve sürekli takip ve beğeni gelmesini istedi.

## 2026-12-14 — TikTok yayını dikey; soldaki rehber yerine anlık uyarılar
- Yayın dikey (telefon, 9:16) düşünülerek düzenlendi. Masaüstünde Ayarlar → TikTok → Pencere: Dikey, pencereyi ekran yüksekliğinde 9:16 yapar (TikTok Live Studio pencereyi yakalar); Yatay eski boyuta döner.
- Soldaki sürekli rehber, görevdeki yardımcı listesi ve hediye akışı kalktı (adlar zaten yardımcıların başında). Yerine sorun çıkınca üst ortada yanıp sönen uyarı, en çok 2 tane: 🔥 yangın → 10 gül (sayaçla) ya da yoruma "ateş" · 🚓 polis → takip et · 🥷 haydut → parmak kalp · 🛞 lastik → hediye ya da beğen · ⛽ benzin %50 altı → beğen, gül · 🔧 arıza → paylaş · 🌡 ısınma → beğen · 🪵 kırık kenar → paylaş.
- Sorun yokken tek satırlık ipucu 7 sn'de bir değişir (hediye, gül, şezlong, bela hediyeleri, kurtarış, takip/paylaş). Şezlong sırası tek satır.
- Yayın sürerken (`body.yayin`) tuş yardımı ve görev listesi gizlenir, üst düğmeler sol alta küçülür (TikTok'un üst çubuğu ve yorumları altında kalır), oyun mesajları ortaya iner.
Neden: sahibi yayının telefonda dikey izleneceğini, soldaki yazıların çok fazla olduğunu, sorun çıkınca "şunu yap" yazmasını istedi.

## 2026-12-14 — TikTok: bela hediyeleri, yorum komutları, haydut zayıfladı
- Bela hediyeleri (yardımcı vermez, başa iş açar): 🍦 Ice Cream Cone → yangın, 🍩 Doughnut → polis (dağ yolunda yok), 🤝 GG → haydut (haydutun başında gönderenin adı). Kurtarış: 🫰 Finger Heart → polis, haydut ve yangın birden gider. Olay zaten varsa yeni bela eklenmez. Tablo `OZEL` (`src/seyirci.js`): hediye adları/kimlikleri oradan değişir, ekrandaki rehber metni `dil.js` `ttRehberOzel`.
- Yorum komutları: "şezlong" yazanın adı boştaki bir yardımcıya yazılır, yardımcı şezlonga uzanır (20 sn); şezlong doluysa sonradan yazanlar sırada bekler (en çok 10, ekranda sıra görünür). Şezlongdan sarsıntıyla uçan sırasını kaybeder. "ateş" yazanın adıyla boştaki bir yardımcı yangına koşar (yangın varsa, aynı anda bir kişi).
- Haydut zayıfladı: darbesi 18 → 6 can, 1,6 sn yerine 2,8 sn'de bir vurur, daha az savurur ve kısa sersemletir. Oyuncular haydutu 3 yerine 2 vuruşta kovar.
Neden: sahibi bazı hediyelerin bela (yangın, polis, haydut), bazılarının kurtarış olmasını, yorumla şezlong ve yangın söndürmeyi istedi; haydutun çok sert vurduğunu söyledi.

## 2026-12-14 — TikTok: gül, takip ve paylaşımın işleri; ekranda hediye rehberi
- Boştaki yardımcıların başında yazı yok (eskiden "🎁 hediye at"). Yerine ekranın solunda seyirci için rehber: 🌹 1 gül = +%5 benzin · 🌹 10 gül = yangın söner (sayaçla) · ➕ takip = polisten kaçış · 🔁 paylaş = tamir · 🎁 her hediye = adın kasadaki işçiye yazılır.
- Gül (TikTok hediye kimliği 5655 ya da adı Rose/Gül): her gül +%5 benzin; güller 10'a kadar birikir, yangın çıkınca 10 gül onu hemen söndürür (yangın yoksa "hazır" bekler). Güller de yardımcıya ad yazdırır.
- Takip: polis kovalıyorsa polis geri çekilir; polis yoksa ekibe +10 can. Paylaşım: en hasarlı yer 25 onarılır; hasar yoksa kırık kenar onarılır.
Neden: sahibi gülün benzin doldurmasını, belli sayıda gülün yangını söndürmesini, takibin polisten kaçırmasını, paylaşımın tamir etmesini istedi.

## 2026-12-14 — TikTok canlı yayın kipi (seyirci yardımcıları)
- Yayıncı (oda sahibi) ayarlardan TikTok'a bağlanınca kasaya **seyirci yardımcıları** gelir: kasada toplam 4 kişi olacak kadar (tek başına yayında 4 yardımcı, her gerçek oyuncu için bir eksik, en az 1). Pembe kot, turkuaz tişört; başlarında "🎁 hediye at".
- **Hediye:** atan seyircinin adı bir yardımcının başına yazılır; yardımcı görev süresince (25 sn + elmas × 3 sn, en çok 3 dk) kendiliğinden işe koşar. İş sırası: yangın (söndürücü), patlak lastik (hortum), hasar (matkap), kırık kenar (tahta), haydut (levye), hararet (radyatör), açlık (depodan meyve). Takılırsa zıplar, 5 sn takılı kalırsa işin yanına ışınlanır (yayında boşa dönmesin). Aynı seyirci yine atarsa süresi uzar. 99 elmas ve üstü ayrıca "süper yardım": lastikler, yangın, hasarın bir kısmı, yakıt, can.
- **Kalp:** her kalp +%0,05 yakıt; 300 kalpte "kalp gücü" en acil sorunu giderir (önce yangın, sonra lastik, hasar, hararet; yoksa ekibe can ve tokluk). **Takip:** ekibe +10 can. **Paylaşım:** +%5 yakıt. (14.12 sonra değişti: bkz. üstteki kayıt)
- Yardımcılar puan almaz, bayılmaz, sıralamada ve oyuncu listesinde görünmez; oda doluluğunda sayılmaz.
- Bağlantı iki yoldan: masaüstü sürümünde kullanıcı adıyla doğrudan (Electron ana süreci, `tiktok-live-connector` 2.x, MIT; imzalamayı Euler Stream'in ücretsiz sunucusu yapar), tarayıcıda (ve istenirse masaüstünde) yerel WebSocket köprüsüyle (TikFinity, `ws://localhost:21213`). Tarayıcı TikTok'a doğrudan bağlanamaz.
- Ayarlarda yayın açmadan deneme düğmeleri (hediye, büyük hediye, 100 kalp, takip).
- Değerler (`KALP_ESIK`, `KALP_YAKIT`, süreler, `BUYUK_HEDIYE`) `src/seyirci.js` başında; yayında oynanıp ayarlanacak.
- Risk: TikTok'un resmî oyun API'si değil, gayriresmî bağlantı (TikFinity de böyle çalışıyor). TikTok yayın protokolünü değiştirirse kütüphane güncellenmeli.
Neden: sahibi oyunu TikTok yayınında seyircinin hediye ve kalpleriyle oynanır hale getirmek istedi.

## 2026-11-16 — Tesisler yan yolda (cep)
- Tesis artık ana yolun üstünde değil: sağa ayrılan 120 m'lik yan yol (cep, `cepGen`, genişlik `CEP` = 10 m; ±25 m'de tam, ±60 m'de sıfır). Düz yolda sağ bariyer cebin dışından dolanır, dağda yerleşimlerde sağ banket genişler. Satıcı yalnız kamyon cebin içinde durunca yanaşır; ana yolda durmak sayılmaz.
- Düz yol tesisleri 520 / 1320 / 2020 m (polis noktaları ve yol ayrımlarıyla çakışmasın diye).
- Kapılar alçaldı (2,7 → 2,3): yan camlar aşağı doğru geniş.

## 2026-11-16 — Erzak, durma payı, koltuk kuralları, kamera döndürme
- Kamyon durunca oyun hemen bitmez: 20 sn pay (`DUR_SURE`, `T.durT`); sayaç ekranda. Hız 1,5 m/sn'yi geçince sıfırlanır.
- Erzak (1000 m ve sonrası, sonsuz, dağ): ortak tokluk (`T.tok`, 0,4/sn azalır; bitince ekip %55 hızla yürür). Depo (eski yağ varilinin yeri): F ile meyve yenir (muz +10, portakal +15). Et çiğ yenmez: barbeküde F basılı 3 sn → +45. Başlangıç: 4 muz, 3 portakal, 2 et. Haydut 9 sn'de bir 2 erzak çalar.
- Tesisler (`TESIS`: düz yolda 450/1150/1750 m, dağda yerleşimler): kamyon önünde durunca satıcı arabası sağ yana yanaşır (`DOK` çarpışma kutusu; o yandaki korkuluk açılır), tezgâhtan 3 kasa alınır (her biri +2 muz +1 portakal +1 et), depoya bırakılır. Oyuncuların yere inmesi yok (yer fiziği yok): araba kasa hizasında.
- Yağ varili kalktı: yağı yalnız yolcu, kabindeki kolla döker (kamyonun arkasından).
- Koltuk: E en yakın boş koltuğa oturtur (1,25 m); kalkılan koltuğa 5 sn oturulmaz, öbürüne oturulur.
- Kamera: koltukta C içeriden ↔ uzaktan; uzak kamerada fare (tıklayıp kilitleyince) kamyonun çevresinde döndürür, yürüme yönü kameraya göre. Torpido alçaldı (2,7 → 2,4), ön cam aşağı doğru büyüdü.

## 2026-11-16 — Şoför mahalli: baş çevirme ve gerçek görüntülü aynalar
- Koltuktayken (şoför ve yolcu) fare ya da ekranı kaydırma başı çevirir (±115°, `ui.sBakis/sEgim`); oturunca baş öne döner.
- İki yan ayna gerçek görüntü verir: kabinin dışında geriye bakan iki kamera render hedefine çizer (256×384, kare başına biri yenilenir; yalnız içeriden bakarken). Görüntü sağ-sol ters çevrilir. Sağ ayna uzak olduğu için büyük.
- Gösterge paneli (hız, yakıt, hararet), tavan, güneşlik, direkler, sallanan zar. Tavan ve direkler yalnız içeriden bakarken görünür (üstten bakışta koltuktakileri kapatmasın).

## 2026-11-16 — Dağ yolunun son biçimi (sahibiyle görüntü üzerinden ayarlandı)
- Kenarlar üç tip kesit (`kesit(z)`, world.js): iki yanı orman düzlüğü, sağda keskin uçurum (yalnız burada düşülür), sağda hafif yamaç (9 m sürülebilir). Yan profiller `dagSol/dagSag`.
- Güneşli açık gökyüzü. Dağ yol boyunca yeşil → kayalık → karlı (`karK`); karda direksiyon geç tepki verir ve kamyon hafif kayar.
- İki yerleşim (`DKOY`): yol asfalt, çizgili, kenarda koddan çizilen ahşap dağ kulübeleri (karlı bölümde çatılar beyaz); asfaltta sarsıntı ve taş yok.
- Üçgenli (flat-shaded) görünüm istenmedi: yüzeyler pürüzsüz. Dağla ilgili görsel değişikliklerde önce görüntü gönderilip onay alınır.

## 2026-11-16 — Dağ yolunun görünümü ve düşüş
- (16.11 düzeltme) Köşeli/üçgen low-poly görünüm kaldırıldı: sahibi referanstaki dağın yapısını istemişti, üçgenleri değil. Yüzeyler pürüzsüz gölgeli, renk köşe başına yumuşak geçişli (dik yer kaya turuncusu, yatık yer yeşil, geniş ton lekeleri); yamaçlarda orman.
- (ilk hali) Görünüm sahibinin gönderdiği referansa göre: köşeli low-poly kayalar (dik yüzler turuncu-kiremit, düz yüzler zeytin yeşili), katman katman uzak dağlar, gün batımı pusu (`SIS`, `haritaIsik`), keskin S virajlar. Saç tokası virajlar yolun z'ye göre tanımlı olması yüzünden yapılamıyor.
- Uçurumdan çıkan kamyon ~3 sn yer çekimiyle düşer ve devrilir; kamera vadinin üstünde sabit kalır.
- Taşlar dağınık bölgelerde (enine/boyuna); tekerlek altından geçince sarsar. Yolun yarısını kapatan 5 büyük kaya.

## 2026-11-15 — Dağ yolu (deneme), lastik kuralı, kamera kipleri
- Aşama seçiminde "⛰ Dağ yolu" (650 m, hep açık): ayrı harita (`HARITA` = 1, world.js). Dar toprak yol (yarı genişlik 4,4 m), solda kaya duvarı (çarpınca hasar), sağda korkuluksuz uçurum (düşen kamyon = oyun biter, `ucurum`). Yol ~45 m tırmanır: yokuşta kamyon zorlanır, motor ısınır, yakıt çabuk biter, kasadakiler ve sandıklar geriye kayar; toprak sürekli sarsar; taş sıraları (`DTAS`) hızlı geçilince lastik patlatır. Polis, haydut, yangın yok (deneme).
- Çizim: dünya grubu yol yüksekliği kadar indirilir, yokuşta eğilir (`pivot.rotation.x`); dağ sahnesi ilk seçilişte kurulur, düz yolun nesneleri gizlenir.
- Lastik kendiliğinden patlamaz: yalnız bariyer/kaya duvarı sürtünmesinde (%35) ve tümsek/taşa hızlı girişte.
- Kamera: C ile üstten → birinci şahıs → üçüncü şahıs. Göz kalçadan alınıp yumuşatılır; birinci şahısta eldivenler önde görünür.
Neden: sahibinin 15.11 akşam notları (kamera baş döndürüyor, lastik çok sık, dağ yolu denemesi, sandıklar kolay düşüyor).

## 2026-11-15 — Şoför yolu görür, birinci şahıs kamera, yolcunun işleri, uzun kasa, yeni gövde
- Şoförün yolu görememesi kaldırıldı; şoför ön camdan bakar. Zor yollar (polisli bölüm, dağ, engebeli toprak) ileride şoförü zorlayacak.
- Kasadakiler C ile birinci şahıs kameraya geçebilir (fareyle bakış, W baktığın yöne). Deneme amaçlı; yukarıdan bakış varsayılan.
- Yolcu (yardımcı şoför): T ile telsizi açıp frekansı 1–4 ile tuşlayarak tankeri çağırır; polis peşteyken F ile kabindeki yağ kolunu çeker.
- Kasa 1,5 m uzadı; yan kenarlar darbede kırılır, tahta yığınından tahta alınıp çakılarak onarılır (arıza dışı iş).
- Yakıt çubuğu büyük ve yazılı, azalınca uyarı; polis yarı yarıya ve en az 2 dk arayla; ayarlarda grafik kalitesi ve mikrofon seçimi.
- Oyuncu karakterleri tek gövde: Meshy'nin tıknaz "vinyl oyuncak" kamyoncusu, iskelet Blender'da (14 değil 40 bin yüz: azaltınca gövde yeleğin içinden taşıyordu). Kısa bacaklı gövde oyunda fiziğin kalçasından aşağı çizilir.
Neden: sahibinin 15.11 notları ve arkadaşının oyun testi.

## 2026-11-14 — Lobide karakter seçimi; yeni karakter tarzı; iskelet Blender'da
- Lobide herkes karakterini seçer (aşama panelinin üstünde). Oda sahibi denetler: başkasının aldığı karakter verilmez. Seçim girdiyle gider (`kr`), tarayıcıda hatırlanır (`kk-karakter`).
- Şapka/maske gibi aksesuarlar da lobide seçilecek; yeni modeller gelince eklenecek.
- Karakter tarzı değişecek: herkes aynı tıknaz gövdede (kafa-gövde tek parça, kısa bacak, eldiven eller), farkı renk, yelek ve aksesuar. Meshy ile üretilecek; Meshy'nin otomatik iskeleti beğenilmediği için iskelet ve ağırlıklar bu ortamda Blender (bpy 5.3, başsız) ile kurulacak, kemik adları oyunun beklediği Mixamo adları.
Neden: sahibi gerçekçi modellerin sorun çıkardığını, Gang Beasts / Pummel Party tarzı ama onlara benzemeyen tek tip gövde istediğini söyledi.

## 2026-11-14 — Sonsuz yol
- Aşama seçiminde "∞ Sonsuz" (hep açık): bitiş yok, kamyon durana ya da hurdaya dönene kadar gider. Son ekranda gidilen mesafe ve rekor (oda sahibinin bilgisayarında, `kk-rekor`).
- Nasıl: yol 280 m'den sonra 2000 m'de bir kendini tekrarlar (`cx` dalga boyları 1000 ve 400 m). Engeller, tümsekler, yol ayrımları, polis noktaları ve yol kenarı süsleri [280, 2280) aralığında üretilir, 2280'den sonrası bunların kopyasıdır. Kamyon 2300 m'yi geçince 2000 m geri alınır (`donguBasa`); yağ lekeleri, çarpılmış engeller ve polis noktası durumu taşınır. Toplam mesafe `T.Z + tur × 2000`.
- Zorluk sonsuz yolda 5 km'de en üst düzeye çıkar (olay aralıkları 0,45 kata kadar kısalır).
- Yan etki: yolun virajları biraz değişti (dalga boyları 1005/358 m idi), ilk polis 380 m, son polis 2380 m; orta şerit çizgileri 9 yerine 10 m arayla. Polis levhasında "50" yerine 🚓.
Neden: sahibi "gidebildiği kadar gitsin" diye sonsuz yol tercihi istedi. Ayrı bir sonsuz yol üretmek yerine döngü seçildi: dünya bir kez kuruluyor, ağ ve çizim aynı kalıyor.

## 2026-11-14 — Kaos geri artırıldı, polis hızdan bağımsız
- Olaylar daha erken ve sık: ilk lastik 18–28 sn, ilk yangın 40–55 sn, ilk haydut 50–65 sn; tekrarlar lastik 22–38, yangın 35–55, haydut 35–50 sn (yol ilerledikçe `diff()` ile sıklaşır).
- Lastik artık yangın, haydut ya da polis sırasında da patlayabilir; yangın, haydut ve polis birbirini beklemeye devam eder.
- Aşamalar: 100 m'de lastik; 500 m'de lastik, ısınma, yangın, polis; 1000 m'den itibaren haydut da var.
- Polis hız sınırına bakmaz: kamyon polis noktasının yanından geçince kovalar (hız cezası kalktı). İlk polis 380 m'ye alındı ki 500 m aşamasında da görülsün.
- Koltuktan kalkan (kendisi, fırlatılan ya da direksiyonu kaptıran) 5 sn oturamaz: otur-kalk yaparak sürüş olmasın.
- Dönüşte savrulma %35 arttı (yana ivme katsayısı 0,55 → 0,75).
Neden: sahibinin son oyununda kaos fazla azalmış, oyun sıkıcı gelmiş; şoför sürekli otur-kalk yaparak sürebiliyormuş.

## 2026-11-13 — Steam görselleri bekletiliyor
Steam kapakları, ekran görüntüleri ve mağaza metni oyun tamamlanana kadar güncellenmeyecek; mevcut hali `marketing/` altında taslak olarak duruyor.
Neden: sahibi önce oyunun bitmesini istiyor. Oyun bitince `marketing/*.cjs` betikleriyle yeniden üretilir.

## 2026-11-13 — Aşamalar ve puanlama
Oyun tek uzun yol yerine aşamalara bölündü (Eğitim, 100, 500, 1000, 1500, 2000, 2500 m). Yol aynı 2500 m'lik yol; aşama yalnız hedef çizgisinin yerini ve açık olayları belirler.
Puanlar: sürüş 2/sn, yolculuk 1/sn, sandık taşıma 1/sn; lastik 50, tamir 40, yangın 60, soğutma 30, yakıt işleri 30 (çağırma 10), haydut kovma 50 (+5 şaplak), polis yağ 40 / atlayış 25 / saf dışı 50; çarpma −30, hızlı tümsek −20, hız cezası −20, düşme −25, koltuktan fırlama −10; aşama sonu herkese 100 + sandık başına 25.
Neden: sahibi oyunun çok hızlı kaosa döndüğünü, ilerleme ve başarı hissi gerektiğini söyledi. Değerler tahmini, oynayarak ayarlanacak.

## 2026-11-13 — Şoför görüşü: sis yerine alçak göz
Şoför artık kendi koltuğundan bakar; göz tablonun üst kenarının biraz altında. Yol hiç görünmez, gökyüzü ve uzaktaki ağaç tepeleri görünür (virajları sezebilir).
Neden: sahibi sis plakasını beğenmedi, "boyu kısa gibi" bir görüş istedi. Diğer oyuncular yukarıdan bakmaya devam ediyor.

## 2026-11-13 — Karakterler: Meshy + fizikle IK
Karakterler Meshy AI ile üretiliyor (iskeletli GLB). Hareket animasyonla değil fizikle: kemikler fizik noktalarına IK ile bağlanır.
Neden: sahibi sallanan, düşen fizik hareketini komik buluyor ve korunmasını istedi. Meshy'nin hazır animasyonları (yürüme, koşma) şimdilik kullanılmıyor.
Barda karakterler taburede oturur; eller eski pozların el noktalarına uzanır, bacaklar sarkar.
Açık: Meshy'nin ticari kullanım şartları (sahibi kontrol edecek).

## 2026-11-12 — Sanat yönü: Kenney CC0 low-poly
Görseller Kenney'nin ücretsiz, kamu malı (CC0) modelleriyle yapılıyor; ilk parti GitHub'daki başlangıç kitlerinden alındı (`assets/kenney/KAYNAK.md`).
Neden: sahibi "şimdilik bedava kaynaklarla ilerleyelim" dedi; Kenney'nin tüm paketleri aynı tarzda olduğu için tutarlı görünüyor.
Kısıt: kenney.nl otomatik indirmeyi reddediyor; başka paket gerekirse sahibi indirip depoya yükler.
Sahibi Car Kit 3.1 ve Nature Kit 2.1'i indirip yükledi; depoya yalnızca kullanılan modeller alınıyor (zip'ler depoda tutulmuyor, gerekirse yeniden yüklenir).
Nature Kit'in nane yeşili malzemeleri `models.js`'te koyu yeşile çevriliyor; eski paketlerin metalik=1 değeri sıfırlanıyor.
Kamyonun kendisi model değil, koddan çizilmeye devam ediyor: çarpışma kutuları (kasa, korkuluk, koltuklar) görüntüyle birebir örtüşmek zorunda.

## 2026-11-12 — Grafik kalite seviyeleri
0 düşük (gölge yok, seyrek manzara), 1 orta (telefon varsayılanı), 2 yüksek (bilgisayar varsayılanı). Testler 0'da koşar.
Neden: yazılım tabanlı test ortamı ve zayıf telefonlar gölge + yoğun manzarayı kaldırmıyor.

## 2026-11-12 — İş bölümü
Proje sahibi fikir ve geri bildirim verir, gerekirse model/ses satın alır, Steam hesabını ve gerçek oyun testlerini yürütür.
Geri kalan her şey (kod, görsel yerleştirme, ses bağlama, paketleme, mağaza metinleri) asistanda.
Neden: ekipte başka kimse yok.

## 2026-11-12 — Motor değiştirilmiyor
Oyun three.js + tarayıcı teknolojisiyle kalıyor; Steam için Electron ile paketleniyor.
Neden: oyun çalışıyor ve seviliyor; Unity/Godot'a geçiş her şeyi baştan yazmak demek. Tarayıcı sürümü demo ve paylaşım için de değerli.
Yeniden bakılacak durum: performans ya da Steam ağı Electron'da çözülemezse.

## 2026-11-12 — Derleme adımı yok
Kod, tarayıcının doğrudan yüklediği ES modülleri olarak duruyor; paketleyici (Vite vb.) eklenmedi.
Neden: GitHub Pages'te olduğu gibi çalışıyor, kurulum gerektirmiyor. Model ve ses dosyaları çoğalınca yeniden değerlendirilecek.

## 2026-11-12 — Kütüphaneler depoda
three.js (0.160) ve PeerJS (1.5.4) `lib/` altında; unpkg bağımlılığı kalktı.
Neden: masaüstü sürümü çevrimdışı açılabilmeli, üçüncü taraf bir dağıtım ağı çökünce oyun kapanmamalı.

## 2026-11-12 — Yayın akışı
Her değişiklik dalda yapılır, duman testi geçer, sahibin onayıyla `main`'e birleştirilir. `main` GitHub Pages'te yayınlanır.

## 2026-12-15 — Telefon kumandası yayıncının gizli aracı
Kumanda (`kumanda.html`) yalnız yayıncı içindir: izleyiciye yönelik tanıtımlarda ve mağaza metinlerinde gösterilmez.
Neden: sahibi "o yayıncının gizli kapısı" dedi; seyirci olayları kumandadan da tetiklenebildiği için izleyicinin bilmesi istenmiyor.
İleride: oyun satılınca yayıncılara masaüstü sürümüyle (.exe) çalışan ayrı bir yönetim penceresi verilecek; şimdiki herkese açık sayfadaki kumanda onun yerine geçici çözüm.

## 2026-12-16 — Yayın sadeleşti: can, yemek, tanker ve barikatlar yok
Sahibinin telefon yayını için istekleri:
- **Can yok:** oyuncular bayılmaz, darbe ve ateş can götürmez (`yarala` boş). Ekranda can çubuğu ve altındaki bilgi satırı kalktı; sağ üstte yalnız Benzin ve Kamyon çubukları var.
- **Yemek yok:** erzak olayı hiçbir aşamada açılmaz; depo ve ızgara görünmez. (Kod `T.ol.erzak` arkasında kapalı duruyor.)
- **Tanker yok:** telsiz açılmaz, tanker gelmez. Benzin eskisinin yarı hızında biter (`YAKIT_CARPAN`). Benzin; yayında beğeni, gül, takip ve kalp gücüyle, yayın dışında yol kenarındaki tesisin cebinde durunca dolar.
- **Barikat yok:** arızalı arabalar ve kapalı şerit duvarları kalktı (`OBS`, `GATE` boş). Yerine seyirci yorumla ("engel") kamyonun 60 m önüne, gittiği şeride engel koyar; üstünde adı yazar. Kendi giden kamyon kaçmaz, çarpınca sert yavaşlar. Yorum belalarıyla aynı 30 sn beklemeyi paylaşır.
- **Seyirci 30 sn'den fazla kalmaz:** görev süresi 20 + elmas × 3, en çok 30 sn; işi kalmayan yardımcı 6 sn bekleyip iner. Yorumda "yardım" yazan da 15 sn yardımcı olur (boş yer varsa, kişi başına 30 sn'de bir).
- **Ekranda büyük yazı yok:** yayında oyun mesajları ortaya yazılmaz, tümsek uyarısı tamamen kalktı, geri sayım küçüldü.
- **Hediyeler artık ekranda anlatılıyor** (önceki "hediyeler ekranda anlatılmaz" kararının yerine): benzinin üstünde atan kalp ("DOLDUR" = beğeni benzin doldurur); altta "🌹 Gül → Benzin" gibi tek kelimelik satırlar, 4'ü görünür, kendiliğinden kayar (`hd_liste`, dil.js).
- **Polis kamerası:** kovalamacada kamera eskisi kadar uzaklaşmaz; geriye kayar, kasa ve arkadaki polis yakından görünür.
Neden: oyun telefonda dikey izleniyor; çok yazı ve uzak kamera seyircinin ne olduğunu anlamasını zorlaştırıyordu.

## 2026-12-16 — TikTok kendiliğinden bağlanır, Steam kapalı, kamyon hep kendi gider
- Sahibi canlı yayında yorumların ve beğenilerin oyuna gelmediğini söyledi (sebep buradan görülemedi: bağlantı tek seferlikti, yayın açılmadan denenip düşünce bir daha denenmiyordu).
- Artık ayar gerekmez: oda sahibi arka planda 6 sn'de bir TikFinity köprüsünü (`ws://localhost:21213`) dener; masaüstünde kayıtlı kullanıcı adıyla (açılış menüsünde bir kez yazılır) 20 sn'de bir TikTok'a bağlanmayı dener. Kopunca yeniden bağlanır. ⚙ düğmesinin köşesindeki nokta durumu gösterir (yeşil bağlı).
- Steam bağlantısı kapatıldı (`ROADHOGS_STEAM=1` ile açılır): oyun hep PeerJS ile kurulur. Steam sayfası hazır olunca yeniden açılacak.
- Şoför koltuğu boşken kamyon hep kendi gider; "kamyon kendi gitsin" ayarı kalktı. Oyun hep sonsuz yolda.
- Kamyon ~3 kat dayanıklı (`HASAR_CARPAN` 0.35): yayın uzun sürsün.
- Oda adı oyun ekranında yazmaz (lobide görünür).

### 2026-12-16 — Yayın ekranı: km/rekor, en çok beğenen yardımcı, oyuncu ipuçları gizli
- Sağ sütunda (kamyon çubuğunun altında) gidilen yol km olarak yazar, altında rekor. İlk rekor `REKOR_BASLANGIC` = 2000 m (2 km; gerçek 2000 km kamyonun hızıyla iki günü aşardı). Geçilince rekor canlı büyür, "YENİ REKOR" yazar, seslendirilir (`ttRekor`) ve `localStorage kk-rekor`'a kaydedilir; sonraki yayınlarda o geçilmeye çalışılır. Rekora 500 m kala "Rekora N m kaldı!" yanıp söner.
- Beğeni sayacı dolunca (kalp eşiği) o aralıkta en çok beğeni gönderen seyirci kasaya yardımcı olarak gelir (`enCokBegenen`, seyirci.js).
- E'ye bas / F'ye bas gibi oyuncu ipuçları (`#eylem`, `#rol`, `#gorev`) hiç gösterilmez: oyun yalnız yayın için, yayıncı tuşları kendisi bilir.
- Sağ üstteki kalp/yakıt/kamyon sütunu en üste taşındı.

### 2026-12-16 — Yayın: yakın kamera, lastik patlağı geri, yumuşak yağmur
- Kasaya bakan kamera yaklaştı (dikey ekranda görüş açısı 80° → 66°, mesafe ~%25 kısa): oyuncular ve adları seçilsin. Kovalamaca kamerası aynı kaldı.
- Kamyon hep kendi gittiği için lastik hiç patlamıyordu (taş/tümsek patlağı elle sürüşe bağlıydı). Artık kendi giderken 35–70 sn'de bir rastgele lastik patlar, aynı anda en çok 2.
- Yağmur sesi tiz cızırtıydı: boğuk ve dörtte bir seviyeye indi.
- Hediye listesi yarı boy; km/rekor sol üstte iki satır.

### 2026-12-17 — Kadın karakter (Blender'da koddan)
- Sahibinin seçimi: Meshy yerine Blender'da asistan modelledi. `tools/kadin_govde.py` parçaları (elips/kapsül) kurar, renkleri ve yumuşak gölgeyi dokuya pişirir, motorcuyla aynı iskeleti kurar; ağırlıklar parçadan verilir. Kot mavi ve tişört beyaz: oyuncu/seyirci boyaması aynen çalışır.
- Sahibinin isteğiyle iri göğüs ve V yaka; göğüsler iki kemikle yaylı zıplar (kalçanın dünyadaki dikey ivmesinden; en çok 0,3 rad). Tarz çizgi film oyuncağı, açık saçık değil (TikTok kuralları).
- Seyirci yardımcılarının yarısı kadın: adın özetinden seçilir, aynı seyirci hep aynı gövdeyle gelir. Haydut, barmen ve oyuncular motorcu.

### 2026-12-17 — Salıncak, polis ipucu, 10 yardımcı, izleyiciyle zorluk, cinsiyet, tahta çakma
- Kasanın iki yanında birer salıncak (`SAL`, world.js): yorumda "salıncak" yazan 20 sn sallanır; boştaki yardımcılar da arada biner.
- Yardımcılar polise kendiliğinden atlamaz (sahibi vazgeçti): polis kovalarken sol üstte "🚓 Takip et → polis arabasına atla!" yazar (`#polisIpucu`, kamyonu kapatmaz); takip eden seyircinin yardımcısı atlar.
- Kasada en çok 10 yardımcı (`KASADA`).
- Polis kovalarken kamera geri çekilir; polis uzaklaştıkça en çok iki katı uzağa (`kovKamera`, hud.js).
- İzleyici sayısı arttıkça kamyon hasarı ve benzin harcaması artar: 10 kişiye kadar eskisi gibi, 200 kişide ve üstünde 2 kat, arası doğrusal (`izleyici()`, seyirci.js; `T.zor`, sim.js). Sayı TikTok'un `roomUser` olayından gelir (TikFinity ve masaüstü bağlantısı).
- Seyirci yorumda "erkek" / "kadın" (kız, adam, male, female…) yazarak yardımcısının gövdesini seçer; seçmeyenin gövdesi adına göre. Seçim oyun boyunca akılda kalır (en çok 500 kişi).
- Tahta çakma görünür oldu: çakan yüzünü kenara döner, sol el tahtayı kenara bastırır, sağ eldeki levye 6 kez iner (her vuruşta tak sesi, tahtada bir çivi başı belirir). Tahta, karakter yeniden kurulunca ortada kalıyordu: düzeltildi.

### 2026-12-17 — Hediyeyle tramplen ve şoför koltuğu
- Sahibinin seçimi: salıncak gibi ama yalnız hediyeyle. Parfüm (Perfume) atanın yardımcısı kasanın arka ortasında açılan tramplende 20 sn zıplar, her üçüncü zıplayışta ters takla atar. Tramplen yalnız binen ya da sıra varken görünür.
- Sahibinin fikri: Güneş Gözlüğü (Sunglasses) atanın yardımcısı şoför koltuğuna geçer, 20 sn kamyon kendi gitmeyi sürdürür ama daha hızlı (8 → 14 m/s). Gerçek oyuncu sürüyorsa sırada bekler.
- İkisinde de aynı seyirci yine atarsa süre uzar (en çok 30 sn), başkaları sıraya girer (en çok 10). Hediye adları `OZEL` tablosunda; başka hediye istenirse yalnız orası değişir.

### 2026-12-17 — Alta alınan pencerede yayın donmasın
- Sahibi oyun penceresini alta alınca oyun sürüyor ama yayındaki görüntü donuyordu: Windows küçültülmüş pencereyi hiç çizmez. Masaüstü sürümünde küçültme düğmesi artık pencereyi küçültmez, öteki pencerelerin arkasına yollar.
- Chromium'un arkadaki/üstü kapalı pencereyi çizmeyi bırakması da kapatıldı; LIVE Studio'nun yakaladığı görüntü akmaya devam eder. Windows'ta deneme sahibinde.

### 2026-12-18 — Kamera fareyle, yazılar büyüdü
- Sağ üstteki hediye listesi, kalp, yakıt ve kamyon çubukları 1,5 katı (sahibinin isteği). Büyüyünce kamyonun üstüne bindiği için yayında kamyon ekranın soluna yaslandı (görüntü genişliğinin %13'ü kadar).
- Sabit takip kamerası fareye basılı tutup sürükleyince kamyonun çevresinde döner, tekerlekle yaklaşır/uzaklaşır; fare bırakılınca (yakınlaştırma 1,5 sn sonra) yavaşça normal yerine döner. Sürüklerken fare kilitlenir: tam tur dönülür.
- Masaüstünde fare ekran kenarına takılıyordu: Electron fare kilidi iznini reddediyordu (yalnız mikrofona izin vardı). İzin verildi.

### 2026-12-18 — Seslendirme sadeleşti, oyun biraz zorlaştı
- Sıradan olaylar artık okunmuyor: yardımcı geldi, görevini bitirdi, şezlongdan kalktı, şezlong sırası, boşa paylaşım. Seyircinin yaptıkları (hediye, takip, paylaşım, bela, kurtarış) ve kalplerin etkisi (yangını söndürdü vb.) okunuyor.
- Ad okunurken kısalır: ilk parça ("Abdülaziz Ali" → "Abdül", "hard 012" → "hard"); 8 harften uzunsa ilk 5 harf. Küfürlü adlar (aq, mk, amk vb.) okunmaz, "Biri" denir. Kafadaki ad etiketi değişmedi.
- Heyecan için kamyon hasarı ve benzin harcaması 1,5 katı (`HASAR_CARPAN` 0,525, `YAKIT_CARPAN` 0,75). İzleyici çarpanı (en çok 2 kat) bunun üstüne gelir.

### 2026-12-18 — Seçenekler azaldı, polis zorlaştı, yayıncı konuşuyor, haydut yeni kılıkta
- Yorumlar olduğu gibi kaldı. Süper yardım (99 elmaslık hediye) kalktı.
- Beğeni artık yalnız benzin verir (kalp başına %0,05; 100 beğenide +%15) ve en çok beğenen kasaya gelir. Beğeni yangını, haydudu, polisi, lastiği, hasarı bitirmez.
- Takip: polis kovalıyorsa takip edenin yardımcısı polisin tavanına atlar; polis yoksa +%10 benzin. Takip artık yangını, haydudu, polisi anında bitirmez.
- Polis yalnız Parmak Kalp hediyesiyle ya da tavana atlayan takipçilerle (birkaç kişi gerekir: yardımcının tavandaki yıpratması oyuncununkinin onda biri kadar, tek takipçi 30 sn'de ~%25, yani 4-5 takipçi gerekir) biter. Yağ dökmek yine yarar. Kovalamaca 2 dk'yı geçerse polis pes eder (yayında kimse takip etmese de oyun sürsün).
- Yayıncının karakterinin başının üstünde konuşma baloncuğu: gelenleri karşılar ("Hoş geldin Ali!"; art arda gelenler tek baloncukta; aynı ad yalnız ilk gelişinde karşılanır, oyun açık kaldıkça bir daha karşılanmaz; ortalıkta iki ya da daha çok bela varken karşılamaz), belada seyirciden ister (polis, yangın, haydut, lastik, benzin %50 ve %20, kamyon canı %40), rekor yaklaşınca ve geçilince, kasa 30 sn boş kalınca "yardım yazın". Aynı yazı 45 sn içinde yinelenmez, bir anda tek baloncuk, seslendirilmez. Not: beğeni/takip isteyen yazılar TikTok'un etkileşim kuralına takılabilir.
- Haydut güçlendi: 2 yerine 5 şaplakta kaçar, şaplak yiyince kısa sersemler (iki kişi onu kilitleyemez), 1,3 sn'de bir levye savurur, darbesi daha sert. En çok 3 yardımcı birden dövüşür.
- Haydut artık sandığı aşağı atmıyor: sandığın başında 3 sn durursa kaldırır, çok yavaş (oyuncunun 0,18 katı hızla) kasanın kenarına taşır, sandığı korkuluğa dayayıp 5 sn zıplaya zıplaya atlamaya uğraşır, başarırsa sandıkla atlayıp kaçar. Taşırken bir şaplak yerse sandığı bırakır.
- Haydudun kılığı: başında kırmızı bandana (ensede düğüm), koyu giysiler, sırtta ganimet çuvalı. Gönderenin adı başında büyük yazılı.

### 2026-12-18 — Güvenli yayın kipi (TikTok kısıtlaması)
- TikTok yayını "Bütünlük ve Özgünlük" kuralından 19 dk kısıtladı, itiraz reddedildi. En olası neden: takip, beğeni ve paylaşımı oyunda ödüle bağlamak (TikTok bunu sahte etkileşim sayıyor).
- Güvenli yayın kipi (varsayılan açık, Ayarlar → TikTok'tan kapatılır): takip, beğeni, paylaşım oyunda hiçbir şey yapmaz; hediye listesinde, kalp göstergesinde, baloncukta ve polis ipucunda istenmez. Hediyeler ve yorumlar aynen çalışır.
- Takibin yerine yorum: polis kovalarken "atla" yazanın yardımcısı polisin tavanına atlar (aynı seyirci 20 sn'de bir).
- Yayıncının kendisi de görünür ve konuşur olmalı: kamyon kendi gittiği için yayın otomatik içerik sanılabilir (oyun dışı öneri).
- Haydut sandıkla korkuluktan düşerse de sandıkla kaçmış sayılır.
- Benzin yorumu: yorumda "benzin" ("fuel") yazan depoya %5 ekler, aynı kişi 0,5 sn'de bir (ilk hali %2 / 3 sn, sonra 2 sn; 2026-12-19'da yayıncı aynı kişinin art arda yazdıklarının da sayılmasını istedi. TikTok da aynı yorumun art arda gönderilmesini engelleyebilir: "benzinn", "benzinnn" gibi uzatılmışlar da sayılır). Güvenli kipte beğeni benzin vermediği ve kamyon kendi giderken tesise girmediği için gerekti (tam depo ~2 dk). Listede ve baloncukta "benzin yazın" yazar.
- Sağdaki hediye listesi 4 yerine 7 satır gösterir.

### 2026-12-20 — Beğeni yeniden benzin verir, kumandadan "ekrana tıklayın" baloncuğu
- Yayında beğeni ve hediye gelmiyordu; yayıncı seyirciyi beğeniye yönlendirmek istedi. Güvenli kipte de beğeni benzin verir (beğeni başına %0,05, her 100 beğenide +%15 ve en çok beğenen yardıma gelir). Takip ve paylaşım güvenli kipte hâlâ ödülsüz; listede beğeni istenmez. 2026-12-22: yayıncının isteğiyle sağdaki atan kalp göstergesi ("DOLDUR") güvenli kipte de görünür.
- Kumandanın en üstünde "Benzin bitiyor, ekrana tıklayın!" düğmesi: yayıncının karakterinin üstünde 5 sn baloncuk çıkar (`balonGoster`), kendiliğinden çıkan baloncuklar onu bastırmaz. Ekrana tıklamak TikTok'ta beğenidir.
- Hata: oyun bitip yeniden başlayınca "yardım", "benzin" ve "atla" yorumları uzun süre çalışmıyordu (bekleme süreleri yeni oyunda sıfırlanan oyun saatiyle tutuluyordu). Artık gerçek saatle tutulur. Aynı sebeple yeni oyunda polis uzun süre gelmiyordu ve rekor kaydı gecikiyordu; o zamanlar da yeni oyunda sıfırlanır.
- "yardım" yazan, kasada iş olmasa da 15 sn kalır (önce 6 sn boş kalınca iniyordu). Aynı kişi 20 sn'de bir yazabilir (önce 30).

## Açık kararlar
- **İsim:** "Road Hogs" kalıcı mı; marka/Steam araması sahibinde.
- **Fiyat ve çıkış biçimi:** erken erişim mi, tam sürüm mü.

## Steam bağlantısı (2026-11-13)
- Masaüstü sürümünde Steam açıksa oda **Steam lobisiyle** kurulur (yalnız arkadaşlar, 4 kişi). Arkadaşlar davetle ya da Steam arkadaş listesinden "Oyuna katıl" ile gelir; oda kodu gizlenir. Veri Steam'in aktarma ağından (P2P, güvenilir paket) gider. Ayrı sunucu yok: oda sahibi benzetir, eskisi gibi.
- Kütüphane: **steamworks.js** (MIT, Electron için hazır). Steamworks SDK'sı depoya konmaz (SDK sözleşmesi; gereken dll'ler kütüphanenin içinde geliyor).
- Steam yoksa (web, ya da Steam kapalı) PeerJS ve oda kodu aynen çalışır. Steam sürümüyle web sürümü birbirine bağlanamaz.
- Sesli sohbet Steam'de de PeerJS (WebRTC) ile; ses eşinin kimliği Steam numarasından türer. Steam'in kendi sesine geçiş sonraki iş.
- App ID: şimdilik Valve'ın deneme numarası 480. Steamworks (KYC + Steam Direct) bitince `desktop/steam.cjs` içindeki `APP_ID` değişir.

## Yolcu tarifi kapandı, karakterler küçüldü (2026-11)
- Şoför yolu görüyor; yolcunun A/D/W/S yol işaretleri kapatıldı (`T.sig = 0`). Yolcunun işi yağ kolu, telsiz ve soğutma pompası.
- Oyun içi karakterler 0.7 boyunda: `BOY` (world.js) fizik bedeninin ölçülerini, oturma pozunu ve modelin ölçeğini (`makeRig(..., BOY)`) birlikte küçültür. Bar sahnesindeki karakterler eski boyda.

## Yeni karakter ve levye (2026-11)
- Tüm karakterler sahibinin Meshy'de ürettiği tombul motorcu. Eski modeller (trucker, mavi, sarı, yeşil, haydut) silindi, git geçmişinde.
- Oyuncu rengi kot pantolonda; haydut kara kot + kırmızı tişört, barmen kahverengi pantolon.
- Şaplak yerine levye: herkesin sağ elinde, darbe 10 can (haydut 18; 14.12'de 6'ya indi). Darbede kan sıçrıyordu; 2026-12-15'te sahibinin isteğiyle tamamen kaldırıldı (ayar da yok).
