// Dil desteği: Türkçe ve İngilizce. Oyun içi mesajlar oda sahibinden kod olarak gelir ("kod|parametre"),
// her oyuncu kendi dilinde görür. Sabit sayfa metinleri index.html'de data-t / data-tp öznitelikleriyle çevrilir.

const KAYIT = 'kk-dil';
export let DIL = (() => { try { const k = localStorage.getItem(KAYIT); if (k === 'tr' || k === 'en') return k; } catch (e) {} return (navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en'; })();

const teker = { tr: ['sol ön', 'sağ ön', 'sol arka', 'sağ arka'], en: ['front left', 'front right', 'rear left', 'rear right'] };
const yan = { tr: ['sol ön', 'sağ ön', 'sol arka', 'sağ arka'], en: ['front left', 'front right', 'rear left', 'rear right'] };
const yuzde = (n) => (DIL === 'tr' ? '%' + n : n + '%');
// metreyi kilometre olarak yazar: Türkçede virgül (1,25 km), İngilizcede nokta (1.25 km)
export const km = (m) => { const s = (Math.max(0, m) / 1000).toFixed(2); return (DIL === 'tr' ? s.replace('.', ',') : s) + ' km'; };

const S = {
  tr: {
    // menü ve sabit metinler
    menuAciklama: 'Şoför sürer, yolcu yardım eder, kasadakiler yakıt, lastik, yangın ve polisle uğraşır. Kamyon durursa oyun biter. 2–4 kişi.',
    haydutAd: 'HAYDUT', adin: 'Adın', ttAdYer: 'TikTok kullanıcı adın (yayın için, bir kez)', odaKur: 'Oda kur', kod: 'KOD', katil: 'Katıl', oyuncu: 'Oyuncu',
    tuslar: '⌨ Tuşlar', ayarlar: '⚙ Ayarlar', kapat: 'Kapat (Esc)', ses: 'SES', oyuncular: 'OYUNCULAR', dilBaslik: 'DİL / LANGUAGE', ileri: '👀 İLERİSİ',
    // aşamalar, eğitim, puan
    asamaSec: 'Aşama seç', sadeceSahip: 'Aşamayı oda sahibi seçer', egitimKisa: 'Eğitim', dagKisa: 'Dağ yolu', dagAd: '⛰ Dağ yolu · uçurum kenarından tırman', telsizBaslik: 'Tanker frekansını tuşla', telsizAlt: '1–4 tuşları · T kapat', telsizTamam: '📡 Çağrı gitti!', b_kol: '🛢 YAĞ KOLU', b_pompa: '🌡 POMPA', mikrofon: 'Mikrofon', varsayilan: 'Varsayılan', grafik: 'Grafik', kalite0: 'Düşük', kalite1: 'Orta', kalite2: 'Yüksek', grafikNot: 'Gölge ve çözünürlük hemen değişir; yol kenarındaki ağaç ve süs yoğunluğu oyunu yeniden açınca.', yakitYazi: (n) => '⛽ Yakıt %' + n, canYazi: (n) => '🔧 Kamyon %' + n, karakterSec: 'Karakterin (alınmış olanı seçemezsin)', bos: 'Boş', sonsuzKisa: 'Sonsuz', sonsuzBitti: (m) => '🛣 ' + km(m) + ' gittiniz!', rekoraKaldi: (m) => '🔥 Rekora ' + m + ' m kaldı!', rekor: (m) => '🏆 Rekor: ' + km(m), yeniRekor: '🏆 YENİ REKOR!', gidilen: (m) => '🛣 ' + m + ' m', ilkKez: 'İlk kez mi? Eğitimle başlayın — her işi tek tek gösterir.', basla: '▶ Başla',
    sonsuzAd: '∞ Sonsuz yol · gidebildiğiniz kadar', asamaAd: (n, m) => (n ? 'Aşama ' + n : '🎓 Eğitim') + ' · ' + m + ' m', egBaslik: (i, n) => '🎓 Eğitim ' + i + '/' + n,
    eg: [
      'Herkes yerine! Şoför sol koltuğa, yolcu sağ koltuğa otursun (yanına git, E). Yolcu şoföre yardım eder: yağ kolu (F), soğutma pompası (R) ve telsiz (T). Kamyon şimdilik kendi gidiyor.',
      '🛞 Lastik patladı! Kasanın arkasındaki mavi kompresörden hortumu TUT (J), sarı işaretli lastiğin yanına götür ve bekle.',
      '🔧 Kasa hasar aldı! Sarı kutudan matkabı TUT, turuncu işaretin yanına götür.',
      '🌡 Motor ısındı! Kabinde iki koltuğun arasındaki mavi işaretin yanına git, F\'ye basılı tut.',
      '🔥 Kasada yangın! Sağ öndeki kırmızı söndürücüyü TUT ve ateşe götür.',
      '📦 Sert virajda sandıklar kayar. Bir sandığa TUT ile yapış, basılı tutup yürüyerek taşı.',
      '⛽ Yakıt azaldı! Yol kenarındaki tesisin cebine girip dur: benzin dolar. Yayında beğeniler ve güller de doldurur.',
      '🥷 Haydut kasaya atladı! Yanına git ve 5 kez levyeyle vur (K); o da vurur!',
      '🏁 Hazırsınız! Şoför koltuğa geçsin ve hedef çizgisine sürün.',
    ],
    asamaTamam: (n) => '🏁 AŞAMA ' + n + ' TAMAMLANDI!', egitimTamam: '🎓 EĞİTİM TAMAMLANDI!', yeniAsama: (m) => '🔓 Yeni aşama açıldı: ' + m + ' m',
    sonraki: 'ENTER: sonraki aşama', puanAd: 'puan',
    canYazi2: (n) => '❤️ Canın %' + n, geriVites: '◀ GERİ',
    // yayın: benzinin üstündeki kalp ve sağdaki hediye listesi (ikon, ad, tek kelimelik karşılık)
    kalpDoldur: 'DOLDUR', polisIpucu: '🚓 Takip et → polis arabasına atla!',
    // yayıncının konuşma baloncuğu (seyirci.js balonAdim)
    b_hosgeldin: (a) => 'Hoş geldin ' + a + '!', b_hosgeldinCok: (a) => 'Hoş geldiniz ' + a + '!',
    b_tikla: 'Benzin bitiyor! Ekrana tıklayın! ❤️', b_benzin50: 'Beğenin, benzin bitiyor! ⛽', b_benzin20: 'Benzin bitmek üzere!', b_polis: 'Takip edip polisin üstüne atlayın! 🚓',
    b_yangin: 'Yangın var! 🔥', b_haydut: 'Haydut! Vurun şunu! 🥷', b_lastik: 'Lastik patladı!', b_can40: 'Kamyon dağılıyor, paylaşın tamir edelim!',
    b_rekorYakin: 'Rekora az kaldı!', b_yeniRekor: 'YENİ REKOR! 🏆', b_bos: "Kimse yok mu? 'yardım' yazın!",
    hd_liste: [['🌹', 'Gül', 'Benzin'], ['💬', '"benzin"', 'Benzin'], ['❤️', 'Beğeni', 'Benzin'], ['🏆', 'En çok beğeni', 'İşçi'], ['🎁', 'Hediye', 'İşçi'], ['💬', '"yardım"', 'İşçi'], ['💬', '"salıncak"', 'Salıncak'], ['🧴', 'Parfüm', 'Tramplen'], ['🕶️', 'Güneş Gözlüğü', 'Şoför+Turbo'], ['➕', 'Takip', 'Polise atla'], ['🫰', 'Parmak Kalp', 'Kurtar'], ['🔁', 'Paylaş', 'Tamir'],
      ['🍦', 'Dondurma', 'Yangın'], ['🍩', 'Donut', 'Polis'], ['🤝', 'GG', 'Haydut'], ['💬', '"engel"', 'Engel'], ['💬', '"yak"', 'Yangın'], ['💬', '"polis"', 'Polis'], ['💬', '"şezlong"', 'Keyif']],
    ist: { bayilma: (v) => '😵 ' + v + ' bayılma', erzak: (v) => '📦 ' + v + ' erzak', izgara: (v) => '🥩 ' + v + ' ızgara', tahta: (v) => '🔨 ' + v + ' tahta', surus: (v) => '🚚 ' + dk(v) + ' sürüş', yolcu: (v) => '👀 ' + dk(v) + ' yolculuk', temiz: (v) => '🛡 ' + v + ' sn çarpmasız', lastik: (v) => '🛞 ' + v + ' lastik', hasar: (v) => '🔧 ' + v + ' tamir', yangin: (v) => '🔥 ' + v + ' yangın', su: (v) => '🌡 ' + v + ' soğutma', yakit: (v) => '⛽ ' + v + ' yakıt işi', haydut: (v) => '🥷 ' + v + ' haydut', polis: (v) => '🚓 ' + v + ' polis', carpma: (v) => '💥 ' + v + ' çarpma', dusme: (v) => '🤕 ' + v + ' düşme', firlama: (v) => '🪑 ' + v + ' fırlama', ceza: (v) => '🚨 ' + v + ' hız cezası' },
    acik: 'Açık', kapali: 'Kapalı',
    otoAyar: 'Kamyon kendi gitsin', otoNot: 'Şoför koltuğu boşken kamyon yolu kendi izler. TikTok yayınında hep açık. Oda sahibinin ayarı geçerli.',
    ses_mod: 'Sesli sohbet', mod_kapali: 'Kapalı', mod_acik: 'Açık mikrofon', mod_bas: 'Bas-konuş (V)',
    mik_kapali: '🎙 Sohbete katıl', mik_acik: '🎙 Mikrofon açık', mik_sessiz: '🔇 Susturuldu', mik_bas: '🎙 Bas-konuş: V', mik_konus: '🔴 Konuşuyor', mik_izin: '🚫 Mikrofon izni yok',
    koptun: 'Oda sahibiyle bağlantı koptu.',
    // TikTok canlı yayın
    ttBaslik: '📺 TIKTOK CANLI YAYIN', ttSahip: 'TikTok bağlantısını oda sahibi (yayıncı) kurar.', ttYerTutucu: '@kullanıcıadı ya da ws://localhost:21213',
    ttBaglan: 'Bağlan', ttKes: 'Kes', tt_kapali: '⚪ Bağlı değil', tt_baglaniyor: '🟡 Bağlanıyor…', tt_bagli: '🟢 Bağlı: hediyeler ve kalpler oyuna geliyor', tt_hata: '🔴 Bağlanamadı',
    tth_web: 'tarayıcı TikTok\'a doğrudan bağlanamaz: TikFinity\'yi aç ve ws:// adresini yaz, ya da masaüstü sürümünü kullan', tth_ws: 'köprü açık değil (TikFinity çalışıyor mu?)', tth_koptu: 'köprü kapandı, yeniden deneniyor',
    tth_cevrimdisi: 'bu hesap şu an canlı yayında değil', tth_bilinmiyor: 'bilinmeyen hata', tth_kutuphane: 'TikTok kütüphanesi yüklenemedi',
    ttPencere: 'Pencere', ttDikey: '📱 Dikey (yayın)', ttYatay: '🖥 Yatay',
    kmBaslik: 'Telefon kumandası', kmOlustur: 'Kumanda linki oluştur', kmKopyala: 'Kopyala', kmKopyalandi: 'Kopyalandı ✓', kmYenile: 'Yeni link', kmYenileSor: 'Eski link çalışmaz hale gelecek. Devam?',
    kmNot: 'Bu linki telefonunda aç (kendine WhatsApp ile gönderebilirsin). Oradan gül, takip, beğeni, bela gönderir; yazdığın sözleri seslendirirsin. Oyun açıkken çalışır.',
    km_kapali: 'Kapalı', km_baglaniyor: 'Hazırlanıyor…', km_hazir: 'Hazır, telefon bekleniyor', km_hata: 'Bağlantı sunucusuna ulaşılamadı, yeniden deneniyor', km_baska: 'Bu link başka bir oyun penceresinde açık',
    kmBagli: (n) => '📱 ' + n + ' kumanda bağlı',
    konusBaslik: 'Seslendirme', konusOlay: 'Olayları oku', konusSes: 'Ses', konusOtomatik: 'Otomatik', konusDene: '🔊 Dene', konusDeneMetin: 'Merhaba! Kamyon yola çıkıyor.',
    konusNot: 'Bilgisayarın kendi sesiyle okur (bedava). Türkçe ses yoksa: Windows Ayarlar → Zaman ve dil → Konuşma → Ses ekle.', konusYok: 'Bu tarayıcıda seslendirme yok.',
    ttDeneme: 'Deneme', ttd_hediye: '🌹 Hediye', ttd_buyuk: '🌌 Büyük hediye', ttd_kalp: '❤ 100 kalp', ttd_takip: '➕ Takip', ttd_paylas: '🔁 Paylaş', ttd_sezlong: '💬 şezlong', ttd_yak: '💬 yak', ttd_polis: '💬 polis',
    ttNotMasa: 'TikTok kullanıcı adını yaz (yayın açıkken). Hediye atan seyircinin adı kasadaki bir yardımcının başına yazılır, yardımcı süre boyunca işlere koşar. Seyirci yoruma yak, polis, haydut yazıp bela çıkarır (30 saniyede bir); beğeni ve takip belayı bitirir, beğeni benzin doldurur. Dikey yayın için Pencere: Dikey. Yayın açmadan denemek için yukarıdaki düğmeler.',
    ttNotWeb: 'Tarayıcıda TikTok\'a <b>TikFinity</b> masaüstü uygulamasıyla bağlanılır: TikFinity\'yi açıp yayınına bağla, burada <b>ws://localhost:21213</b> ile Bağlan. Masaüstü sürümünde doğrudan kullanıcı adı yazılır. Dikey yayın için tarayıcı penceresini daralt.',
    ey_sez: '🏖 Şezlonga uzan', ey_sezKalk: '🏖 Kalk (keyif bitti)',
    ey_ye: '🍌 Ye', ey_kutu: '📦 Erzak kutusunu aç', ey_yeEl: (k) => ({ muz: '🍌 Muzu ye', portakal: '🍊 Portakalı ye', pismis: '🍖 Pişmiş eti ye (herkese +30 can)', yanik: '🗑 Yanık eti at' })[k], ey_izgaraKoy: '🔥 Eti ızgaraya koy', ey_izgaraGotur: '🥩 Çiğ eti ızgaraya götür', ey_etAl: (y) => (y ? '🗑 Yanık eti al' : '🍖 Pişmiş eti al'), ey_pisiyor: (n) => '🔥 Et pişiyor: ' + n + ' sn',
    ezBaslik: '📦 Erzak kutusu', ezKapat: 'F / Esc: kapat · 1-3: seç', ezBos: 'Kutu boş: tesiste erzak kasası alın', u_muz: 'Muz', u_portakal: 'Portakal', u_et: 'Çiğ et', ud_muz: '+tokluk, +15 can', ud_portakal: '+tokluk, +20 can', ud_et: 'Izgarada 1 dk pişir · 3 dk\'da yanar', ezAdet: (n) => n + ' tane', ey_birak: '📦 Kasayı depoya koy', ey_izgara: (n) => '🥩 Basılı tut: et kızart %' + n, ey_kasa: (n) => '📦 Erzak kasası al (' + n + ' kaldı)', durdu: (n) => '⏱ KAMYON DURDU: ' + n + ' sn', tesisVar: (d) => '🏪 Tesis ' + d + ' m — erzak için durun (' + 20 + ' sn)', tokYazi: (n) => '🍗 Tokluk %' + n,
    ey_tahta: '🪵 Tahta al', ey_cak: (n) => '🔨 Basılı tut: tahta çak %' + n, ey_su: '🌡 Motora su dök', ey_yag: '🛢 Yola yağ dök', ey_vana: '⛽ Vanayı aç', ey_bekle: (s) => ' (' + s + ' sn)',
    muzik: 'Müzik', efekt: 'Efektler', oyuncuSes: 'Oyuncu sesleri', sesKisi: 'Ses', sen: ' (sen)', cikar: 'Çıkar', yalnizLobi: 'Yalnızca lobide',
    cikarSor: (a) => a + ' odadan çıkarılsın mı?', cikarNot: 'Oyuncu çıkarmak yalnızca lobide yapılabilir.',
    b_tut: 'TUT', b_saplak: 'LEVYE', b_zipla: 'ZIPLA', b_kullan: 'KULLAN', b_otur: 'OTUR', b_kalk: 'KALK', b_fren: 'FREN', b_gaz: 'GAZ', b_dir: '◀ DİREKSİYON ▶', b_hareket: 'HAREKET', b_tanker: 'TANKER',
    b_sol: '⬅<br>SOLA DÖN', b_yavas: '🐢<br>YAVAŞLA', b_hizlan: '⏩<br>HIZLAN', b_sag: '➡<br>SAĞA DÖN',
    // bağlantı
    mikIzin: 'Mikrofon izni isteniyor…', baglaniyor: 'Bağlanıyor…', baglanamadi: 'Bağlanılamadı. Wi-Fi yerine mobil veriyle (ya da tersi) tekrar dene.',
    baglantiHata: (a) => 'Bağlantı hatası: ' + a, odaDolu: 'Oda dolu (4 kişi)', sahipAyrildi: 'Oda sahibi ayrıldı', kodYaz: '4 harfli oda kodunu yaz', davet: '👥 Arkadaş davet et', steamNot: 'Steam: odayı kur, sonra üstteki «Arkadaş davet et» düğmesiyle çağır. Arkadaşların Steam arkadaş listesinden «Oyuna katıl» da diyebilir.', steamHata: 'Steam odası kurulamadı ya da odaya girilemedi. Steam açık mı?', atildin: 'Oda sahibi seni odadan çıkardı.',
    // roller ve ekran
    rolBar: '<b>🍺 KAMYONCU BARI</b><br>Ekip toplanıyor…',
    rolSofor: '<b>🚚 ŞOFÖRSÜN</b><br>Kamyonu durdurma! Yolcu yağ kolu, telsiz ve soğutmayla yardım eder.<br>A/D direksiyon · W gaz · S fren (dururken basılı: geri) · E kalk<br>Fare: başını çevir, aynalara bak',
    rolYolcu: '<b>👀 YOLCUSUN</b><br>Şoförün yardımcısısın!<br>F yağ kolu (polise) · R soğutma pompası · E kalk',
    rolKasa: '<b>📦 KASADASIN</b><br>WASD yürü · Boşluk zıpla / tutunurken tırman<br>J veya sol tık TUT · K veya sağ tık LEVYE<br>E koltuğa otur · F kullan (vana, su, erzak) · C kamera',
    odaKodu: 'Oda kodu', kisi: 'oyuncu', baslatHost: 'Herkes hazırsa ENTER (ya da ekrana çift dokun) ile başlat', baslatBekle: 'Oda sahibinin başlatması bekleniyor',
    lobiIpucu: 'Yola çıkınca: şoför koltuğu solda, yolcu sağda. Dolu şoför koltuğunu almak için şoförün kafasına levyeyle vur!',
    geriSayim: 'Yerlerinizi alın, kamyon kalkıyor!', basardiniz: '🏁 BAŞARDINIZ!', oyunBitti: '💥 OYUN BİTTİ', enterYeniden: 'ENTER: yeniden',
    taslar: (d, hizli, sinir) => '🪨 TAŞLAR ' + d + ' m' + (hizli ? ' — YAVAŞLA! (' + sinir + ' km/s altı)' : ' — hız uygun'),
    tumsek: (d, hizli, sinir) => '⚠ TÜMSEK ' + d + ' m' + (hizli ? ' — YAVAŞLA! (' + sinir + ' km/s altı)' : ' — hız uygun'),
    isaret: ['', '⬅ SOLA', 'SAĞA ➡', '🐢 YAVAŞ', '⏩ HIZLAN'],
    g_polis: (n) => '🚓 Polis ' + yuzde(n), g_radar: (d) => '🚓 Polis ' + d + ' m', g_ayrim: (d, sol) => '🚧 ' + d + ' m ' + (sol ? '⬅ SOL' : 'SAĞ ➡'),
    g_motor: '🌡 Motor stop', g_hararet: (n) => '🌡 Hararet ' + yuzde(n), g_yangin: '🔥 Yangın', g_haydut: '🥷 Haydut', g_yagmur: '🌧 Yağmur', g_yakit: '⛽ Yakıt az · yolcu tanker çağırsın',
    g_doluyor: 'Doluyor', g_vana: 'Vanayı aç', g_hortum: 'Hortumu tak', g_lastik: (i) => '🛞 ' + buyuk(teker.tr[i]), g_hasar: (i, d) => '🔧 ' + buyuk(yan.tr[i]) + ' −' + d,
    koltukSure: (s) => '⏱ Koltuk fırlatmasına ' + s, mikVar: '🎙 M: mikrofon aç/kapa', mikYok: '🔇 mikrofon yok', muzikTus: '🎵 N: müzik aç/kapa', oda: 'Oda', kmh: 'km/s', yuzde,
    // oyun mesajları (oda sahibinden kodla gelir)
    m: {
      ttGul: (a) => { const [n, k] = String(a).split('|'); return '🌹 ' + n + ' ' + k + ' gül attı: +%' + k * 5 + ' benzin'; }, ttGulYangin: '🌹🔥 Güller yangını söndürdü!', kmHasar: '🔧 Kumanda: kamyona hasar verildi (deneme)',
      ttSezSira: (a) => { const [n, k] = String(a).split('|'); return '🏖 ' + n + ' şezlong sırasında: ' + k + '.'; }, ttTrolYangin: (a) => '😈🔥 ' + a + ' kasayı ateşe verdi!', ttTrolPolis: (a) => '😈🚓 ' + a + ' polisi peşinize taktı!', ttTrolHaydut: (a) => '😈🥷 ' + a + ' haydut gönderdi!', ttTrolBos: (a) => '😈 ' + a + ' bela göndermeye çalıştı ama zaten var!', ttKurtar: (a) => '🫰🛡 ' + a + ' kurtardı: polis, haydut, yangın yok!', ttSezBitti: (a) => '🏖 ' + a + ' şezlongdan kalktı, sıradaki gelsin', ttSezDustu: (a) => '🏖💥 ' + a + ' şezlongdan uçtu!',
      ttYardimci: (a) => '🎁 ' + a + ' kasaya yardıma geldi!', ttGorevBitti: (a) => '👋 ' + a + ' görevini bitirdi', ttTakip: (a) => '➕ ' + a + ' takip etti: +10 benzin', ttTakipPolis: (a) => '➕🚓 ' + a + ' takip etti: polisten kaçtınız!', ttTakipPolisAtla: (a) => '➕🚓 ' + a + ' takip etti: polisin tavanına atlıyor!', ttTakipYangin: (a) => '➕🧯 ' + a + ' takip etti: yangın söndü!', ttTakipHaydut: (a) => '➕🥷 ' + a + ' takip etti: haydut kaçtı!',
      ttPaylasim: (a) => '🔁🔧 ' + a + ' paylaştı: kamyon onarıldı!', ttPaylasimKenar: (a) => '🔁🔨 ' + a + ' paylaştı: kırık kenar onarıldı!', ttPaylasimBos: (a) => '🔁 ' + a + ' paylaştı, teşekkürler!', ttKalpYangin: '❤🔥 Kalpler yangını söndürdü!', ttKalpHaydut: '❤🥷 Kalpler haydutu kovdu!', ttKalpPolis: '❤🚓 Kalpler polisten kaçırdı!', ttKalpLastik: '❤🛞 Kalpler lastiği şişirdi!', ttKalpHasar: '❤🔧 Kalpler hasarı onardı!',
      ttKalpSu: '❤🌡 Kalpler motoru soğuttu!', ttKalpCan: '❤ Kalpler ekibi doyurdu: +25 can', ttKalpYakit: '❤⛽ Kalpler depoyu doldurdu!', ttRekor: (m) => '🏆 Yeni rekor: ' + km(m) + '!', ttEngel: (a) => '🚧 ' + a + ' yola engel koydu!', ttSal: (a) => '🎠 ' + a + ' salıncakta!', ttTramplen: (a) => '🤸 ' + a + ' tramplende!', ttSofor: (a) => '🕶️ ' + a + ' direksiyonda, turbo!', ttEngelCarpti: (a) => '💥 Kamyon ' + a + ' engeline çarptı!', benzinlik: '⛽ Tesiste benzin alınıyor', ttSuper: (a) => '🌌 ' + a + ' büyük hediye attı: kamyon yenilendi!',
      egTamam: '✅ Tamam! Sıradaki görev', yolaCiktiniz: 'Yola çıktınız! Kamyon durmasın',
 hortumTak: 'Hortum depoya takıldı! Vanayı aç', firladi: (a) => a + ' koltuktan fırladı! 🪑',
      yagKaydi: (a) => a + ' yola yağ döktü — polis kaydı! 🛢', yag: (a) => a + ' yola yağ döktü 🛢', haydutUctu: '🥷 Haydut kamyondan uçtu! 👋', direksiyon: (a) => a + ' direksiyona geçti!',
      yakitAz: (n) => '⛽ Yakıt %' + n + ' kaldı! Tesiste dur ya da beğeni gelsin', tankerYolcu: '📻 Tankeri yalnız yolcu telsizle çağırabilir', tankerDolu: 'Depo yarıdan dolu: tanker gelmez (%50 altında çağır)', tankerCagirdi: (a) => a + ' tankeri çağırdı ☎',
      vanaAcildi: 'Vana açıldı ⛽', dustu: (a) => a + ' kamyondan düştü!', havaKurtuldu: 'Basınç hortumu elinden kurtuldu!', lastikSisirdi: (a) => a + ' lastiği şişirdi 🛞',
      matkapKurtuldu: 'Matkap elinden kurtuldu!', hasarOnardi: (a) => a + ' hasarı onardı 🔧', yanginSondu: (a) => a + ' yangını söndürdü 🧯',
      yangin: '🔥 Kasada yangın! Sağ öndeki söndürücüyü TUT, ateşe götür', haydutGeldi: '🥷 Haydut kasaya atladı! Levyeyle kovun',
      kenarKirik: (s) => '🪵 Kasanın ' + (s == 1 ? 'sol' : 'sağ') + ' kenarı kırıldı! Tahta alıp çakın', kenarTamir: (a) => '🔨 ' + a + ' kenara tahta çaktı', yagKol: (a) => '🛢 ' + a + ' kolu çekti: yola yağ döküldü!', yagBekle: (n) => '🛢 Yağ kolu dolmadı: ' + n + ' sn', yagPolisYok: '🛢 Yağ kolu polis peşinizdeyken işe yarar', polisGeldi: '🚓 Polis sizi gördü! Peşinizde', polisArkada: '🚓 Polis arkanızda! Yağ dökün ya da üstüne atlayın', polisVurdu: 'GÜM! Polis arkadan vurdu',
      polisAtladi: (a) => a + ' polis arabasının üstüne atladı! 💥', polisPes: '🚓 Polis pes etti, peşinizi bıraktı.', polisBitti: '🚓 Polis aracı saf dışı! Kurtuldunuz 🎉 Şoför koltuğa!',
      tankerGeldi: 'Tanker solunda! Hortumu al, vanayı aç', tankerGidiyor: 'Tanker ayrılıyor', yakitKurtuldu: 'Hortum elinden kurtuldu!',
      motorStop: '🌡 Motor hararetten stop etti! Su dökün', motorCalisti: 'Motor yeniden çalıştı 👍',
      bariyer: (i) => 'GÜM! Bariyere çarptınız: ' + yan.tr[i] + ' yan hasarlı', kapaliSerit: 'GÜM! Kapalı şeride girdiniz', engel: 'GÜM! Engele çarptınız',
      tumsekPat: (i) => 'PAT! Tümseğe hızlı girdiniz: ' + teker.tr[i] + ' lastik patladı', tumsekYavas: 'Tümsek yavaş geçildi 👍', lastikPat: (i) => 'PAT! Lastik patladı: ' + teker.tr[i],
      erzakGeldi: (a) => '📦 ' + a + ' erzak getirdi: +2 🍌 +1 🍊 +1 🥩', yediMuz: (a) => '🍌 ' + a + ' muz yedi', yediPortakal: (a) => '🍊 ' + a + ' portakal yedi', etCig: '🥩 Çiğ et yenmez: ızgaraya götür', erzakYok: '📦 Erzak bitti! Tesiste durup alın', tokuz: '😋 Ekip tok', kasaAldi: (a) => '📦 ' + a + ' erzak kasasını aldı: depoya götür', etPisti: (a) => '🍖 ' + a + ' pişmiş eti yedi: herkese can!', eldeAldi: (a) => { const [n, k] = a.split('|'); return ({ muz: '🍌 ', portakal: '🍊 ', et: '🥩 ' })[k] + n + ' ' + ({ muz: 'muz', portakal: 'portakal', et: 'çiğ et' })[k] + ' aldı'; }, izgaraDolu: '🔥 Izgara dolu (en çok 2 et)', sezlong: (a) => '🏖 ' + a + ' şezlonga uzandı. Keyfi yerinde!', sezlongUcti: (a) => '🤸 ' + a + ' şezlongdan uçtu!', etIzgarada: (a) => '🔥 ' + a + ' eti ızgaraya koydu: 1 dakikada pişer', pismedi: (n) => '🥩 Et daha pişmedi: ' + n + ' sn', etYandi: '🔥 Izgaradaki et YANDI! Çabuk alın', yanikAtti: (a) => '🗑 ' + a + ' yanık eti attı', erzakCaldi: '🥷 Haydut erzak çaldı!', saticiGeldi: '🏪 Satıcı yanaştı! Sağdaki tezgâhtan erzak kasalarını alın (F)', acikti: (n) => '🍗 Ekip acıkıyor (tokluk %' + n + '): depodan yiyin', cokAc: '😵 Ekip aç: herkes yavaşladı! Yemek yiyin',
      sandikYandi: '🔥 Bir sandık yandı!', sandikDustu: '📦 Bir sandık yola düştü! Sandıkları TUT', sandikAtti: '🥷 Haydut bir sandığı aşağı attı!', haydutKaldirdi: '🥷 Haydut bir sandığı kaldırdı! Vurun, bıraksın!', haydutBirakti: (a) => '💥 ' + a + ' vurdu, haydut sandığı bıraktı!', haydutKacti: '🥷 Haydut sandıkla atlayıp kaçtı!',
      // oyun sonu sebepleri
      ucurum: 'Kamyon uçurumdan yuvarlandı! 🪨', ucurumDus: '😱 UÇURUMDAN DÜŞÜYORUZ!', bayildi: (a) => '😵 ' + a + ' bayıldı! Biraz sonra kalkar — yemek can doldurur', duvar: '💥 Kaya duvarına sürttünüz!', agac: '🌲 Ağaçlara çarptınız!', karYol: '❄ Karlı yol: kamyon geç döner ve kayar, yavaş sürün', kaya: '💥 Kayaya çarptınız! Çevresinden dolanın', tasPat: (w) => '🪨 Taş lastiği patlattı: ' + ['sol ön', 'sağ ön', 'sol arka', 'sağ arka'][w], yukDokuldu: 'Bütün yük yola döküldü!', hurda: 'Kamyon hurdaya döndü!', hedef: (n) => 'Hedefe ulaştınız! 🏁 Teslim edilen yük: ' + n + '/4', yakitBitti: 'Yakıt bitti, kamyon durdu!', durdu: 'Kamyon durdu!',
    },
  },
  en: {
    menuAciklama: "The driver drives, the passenger helps out, the crew in the back fights fuel, flat tyres, fires and the police. If the truck stops, it's game over. 2–4 players.",
    haydutAd: 'BANDIT', adin: 'Your name', ttAdYer: 'Your TikTok username (for streaming, once)', odaKur: 'Create room', kod: 'CODE', katil: 'Join', oyuncu: 'Player',
    tuslar: '⌨ Controls', ayarlar: '⚙ Settings', kapat: 'Close (Esc)', ses: 'SOUND', oyuncular: 'PLAYERS', dilBaslik: 'DİL / LANGUAGE', ileri: '👀 AHEAD',
    asamaSec: 'Choose a stage', sadeceSahip: 'The host picks the stage', egitimKisa: 'Tutorial', dagKisa: 'Mountain', dagAd: '⛰ Mountain road · climb along the cliff', telsizBaslik: 'Dial the tanker frequency', telsizAlt: 'Keys 1–4 · T to close', telsizTamam: '📡 Call sent!', b_kol: '🛢 OIL LEVER', b_pompa: '🌡 PUMP', mikrofon: 'Microphone', varsayilan: 'Default', grafik: 'Graphics', kalite0: 'Low', kalite1: 'Medium', kalite2: 'High', grafikNot: 'Shadows and resolution change right away; roadside trees and details change after restarting the game.', yakitYazi: (n) => '⛽ Fuel ' + n + '%', canYazi: (n) => '🔧 Truck ' + n + '%', karakterSec: 'Your character (taken ones are locked)', bos: 'Free', sonsuzKisa: 'Endless', sonsuzBitti: (m) => '🛣 You made it ' + km(m) + '!', rekoraKaldi: (m) => '🔥 ' + m + ' m to the record!', rekor: (m) => '🏆 Record: ' + km(m), yeniRekor: '🏆 NEW RECORD!', gidilen: (m) => '🛣 ' + m + ' m', ilkKez: 'First time? Start with the tutorial — it walks you through every job.', basla: '▶ Start',
    sonsuzAd: '∞ Endless road · go as far as you can', asamaAd: (n, m) => (n ? 'Stage ' + n : '🎓 Tutorial') + ' · ' + m + ' m', egBaslik: (i, n) => '🎓 Tutorial ' + i + '/' + n,
    eg: [
      "Take your places! The driver sits on the left, the passenger on the right (walk up, press E). The passenger helps the driver: oil lever (F), coolant pump (R) and radio (T). For now the truck drives itself.",
      '🛞 Flat tyre! GRAB (J) the air hose from the blue compressor at the back, take it to the tyre with the yellow marker and hold it there.',
      '🔧 The truck is damaged! GRAB the drill from the yellow box and take it to the orange marker.',
      '🌡 The engine is overheating! In the cab, stand by the blue marker between the seats and hold F.',
      '🔥 Fire in the back! GRAB the red extinguisher at the front right and take it to the flames.',
      '📦 Crates slide in hard turns. GRAB a crate and keep holding while you walk to carry it.',
      '⛽ Fuel is low! Pull into a roadside rest stop and stop: the tank fills up. On stream, likes and roses fill it too.',
      '🥷 A bandit jumped on! Walk up to him and hit him 5 times with your crowbar (K); he hits back!',
      "🏁 You're ready! Driver, take the wheel and drive to the finish line.",
    ],
    asamaTamam: (n) => '🏁 STAGE ' + n + ' COMPLETE!', egitimTamam: '🎓 TUTORIAL COMPLETE!', yeniAsama: (m) => '🔓 New stage unlocked: ' + m + ' m',
    sonraki: 'ENTER: next stage', puanAd: 'pts',
    canYazi2: (n) => '❤️ Health ' + n + '%', geriVites: '◀ REVERSE',
    kalpDoldur: 'FILL UP', polisIpucu: '🚓 Follow → jump on the police car!',
    // streamer's speech bubble (seyirci.js balonAdim)
    b_hosgeldin: (a) => 'Welcome ' + a + '!', b_hosgeldinCok: (a) => 'Welcome ' + a + '!',
    b_tikla: 'Running out of fuel! Tap the screen! ❤️', b_benzin50: 'Like it, we are running out of fuel! ⛽', b_benzin20: 'Almost out of fuel!', b_polis: 'Follow and jump on the cop car! 🚓',
    b_yangin: 'Fire! 🔥', b_haydut: 'Bandit! Hit him! 🥷', b_lastik: 'Flat tire!', b_can40: 'The truck is falling apart, share so we can fix it!',
    b_rekorYakin: 'The record is close!', b_yeniRekor: 'NEW RECORD! 🏆', b_bos: "Anyone there? Type 'help'!",
    hd_liste: [['🌹', 'Rose', 'Fuel'], ['💬', '"fuel"', 'Fuel'], ['❤️', 'Like', 'Fuel'], ['🏆', 'Top liker', 'Helper'], ['🎁', 'Gift', 'Helper'], ['💬', '"help"', 'Helper'], ['💬', '"swing"', 'Swing'], ['🧴', 'Perfume', 'Trampoline'], ['🕶️', 'Sunglasses', 'Driver+Turbo'], ['➕', 'Follow', 'Jump the cops'], ['🫰', 'Finger Heart', 'Rescue'], ['🔁', 'Share', 'Repair'],
      ['🍦', 'Ice Cream', 'Fire'], ['🍩', 'Donut', 'Police'], ['🤝', 'GG', 'Bandit'], ['💬', '"block"', 'Roadblock'], ['💬', '"fire"', 'Fire'], ['💬', '"police"', 'Police'], ['💬', '"chair"', 'Chill']],
    ist: { bayilma: (v) => '😵 ' + v + ' knockouts', erzak: (v) => '📦 ' + v + ' supplies', izgara: (v) => '🥩 ' + v + ' grilled', tahta: (v) => '🔨 ' + v + ' planks', surus: (v) => '🚚 ' + dk(v) + ' driving', yolcu: (v) => '👀 ' + dk(v) + ' navigating', temiz: (v) => '🛡 ' + v + ' s crash-free', lastik: (v) => '🛞 ' + v + ' tyres', hasar: (v) => '🔧 ' + v + ' repairs', yangin: (v) => '🔥 ' + v + ' fires', su: (v) => '🌡 ' + v + ' cool-downs', yakit: (v) => '⛽ ' + v + ' refuel jobs', haydut: (v) => '🥷 ' + v + ' bandits', polis: (v) => '🚓 ' + v + ' police hits', carpma: (v) => '💥 ' + v + ' crashes', dusme: (v) => '🤕 ' + v + ' falls', firlama: (v) => '🪑 ' + v + ' ejections', ceza: (v) => '🚨 ' + v + ' speeding' },
    acik: 'On', kapali: 'Off',
    otoAyar: 'Truck drives itself', otoNot: 'When the driver seat is empty, the truck follows the road on its own. Always on during a TikTok stream. The host\'s setting counts.',
    ses_mod: 'Voice chat', mod_kapali: 'Off', mod_acik: 'Open mic', mod_bas: 'Push to talk (V)',
    mik_kapali: '🎙 Join voice chat', mik_acik: '🎙 Mic on', mik_sessiz: '🔇 Muted', mik_bas: '🎙 Push to talk: V', mik_konus: '🔴 Talking', mik_izin: '🚫 No mic permission',
    koptun: 'Lost connection to the host.',
    ttBaslik: '📺 TIKTOK LIVE', ttSahip: 'The host (streamer) connects to TikTok.', ttYerTutucu: '@username or ws://localhost:21213',
    ttBaglan: 'Connect', ttKes: 'Disconnect', tt_kapali: '⚪ Not connected', tt_baglaniyor: '🟡 Connecting…', tt_bagli: '🟢 Connected: gifts and likes reach the game', tt_hata: '🔴 Could not connect',
    tth_web: 'the browser cannot reach TikTok directly: open TikFinity and enter its ws:// address, or use the desktop version', tth_ws: 'the bridge is not running (is TikFinity open?)', tth_koptu: 'the bridge closed, retrying',
    tth_cevrimdisi: 'this account is not live right now', tth_bilinmiyor: 'unknown error', tth_kutuphane: 'could not load the TikTok library',
    ttPencere: 'Window', ttDikey: '📱 Portrait (stream)', ttYatay: '🖥 Landscape',
    kmBaslik: 'Phone remote', kmOlustur: 'Create remote link', kmKopyala: 'Copy', kmKopyalandi: 'Copied ✓', kmYenile: 'New link', kmYenileSor: 'The old link will stop working. Continue?',
    kmNot: 'Open this link on your phone (send it to yourself). From there you send Roses, follows, likes and trouble, and have your own lines read aloud. Works while the game is open.',
    km_kapali: 'Off', km_baglaniyor: 'Starting…', km_hazir: 'Ready, waiting for the phone', km_hata: 'Cannot reach the connection server, retrying', km_baska: 'This link is open in another game window',
    kmBagli: (n) => '📱 ' + n + ' remote' + (n > 1 ? 's' : '') + ' connected',
    konusBaslik: 'Voice-over', konusOlay: 'Read events', konusSes: 'Voice', konusOtomatik: 'Automatic', konusDene: '🔊 Test', konusDeneMetin: 'Hello! The truck is hitting the road.',
    konusNot: 'Uses your computer\'s own voices (free). To add voices: Windows Settings → Time & language → Speech.', konusYok: 'Speech is not available in this browser.',
    ttDeneme: 'Test', ttd_hediye: '🌹 Gift', ttd_buyuk: '🌌 Big gift', ttd_kalp: '❤ 100 likes', ttd_takip: '➕ Follow', ttd_paylas: '🔁 Share', ttd_sezlong: '💬 chair', ttd_yak: '💬 burn', ttd_polis: '💬 police',
    ttNotMasa: 'Enter your TikTok username (while live). A viewer who sends a gift gets their name over a helper in the back, and that helper runs to the jobs for a while. Viewers cause trouble by typing burn, police or bandit (once every 30 s); likes and follows end it, and likes refuel. For a portrait stream use Window: Portrait. Use the buttons above to test without going live.',
    ttNotWeb: 'In the browser, TikTok connects through the <b>TikFinity</b> desktop app: open TikFinity, connect it to your stream, then Connect here with <b>ws://localhost:21213</b>. The desktop version takes your username directly. For a portrait stream, make the browser window narrow.',
    ey_sez: '🏖 Lie on the sun lounger', ey_sezKalk: '🏖 Get up (break over)',
    ey_ye: '🍌 Eat', ey_kutu: '📦 Open the supply box', ey_yeEl: (k) => ({ muz: '🍌 Eat the banana', portakal: '🍊 Eat the orange', pismis: '🍖 Eat the grilled meat (+30 health for all)', yanik: '🗑 Throw away the burnt meat' })[k], ey_izgaraKoy: '🔥 Put the meat on the grill', ey_izgaraGotur: '🥩 Take the raw meat to the grill', ey_etAl: (y) => (y ? '🗑 Take the burnt meat' : '🍖 Take the grilled meat'), ey_pisiyor: (n) => '🔥 Meat cooking: ' + n + ' s',
    ezBaslik: '📦 Supply box', ezKapat: 'F / Esc: close · 1-3: pick', ezBos: 'Empty: grab a supply crate at a rest stop', u_muz: 'Banana', u_portakal: 'Orange', u_et: 'Raw meat', ud_muz: '+food, +15 health', ud_portakal: '+food, +20 health', ud_et: 'Grill 1 min · burns at 3 min', ezAdet: (n) => n + ' left', ey_birak: '📦 Put the crate in the pantry', ey_izgara: (n) => '🥩 Hold: grill meat ' + n + '%', ey_kasa: (n) => '📦 Grab a supply crate (' + n + ' left)', durdu: (n) => '⏱ TRUCK STOPPED: ' + n + ' s', tesisVar: (d) => '🏪 Rest stop ' + d + ' m — stop for supplies (' + 20 + ' s)', tokYazi: (n) => '🍗 Fed ' + n + '%',
    ey_tahta: '🪵 Grab a plank', ey_cak: (n) => '🔨 Hold: nail the plank ' + n + '%', ey_su: '🌡 Pour water on the engine', ey_yag: '🛢 Spill oil on the road', ey_vana: '⛽ Open the valve', ey_bekle: (s) => ' (' + s + ' s)',
    muzik: 'Music', efekt: 'Effects', oyuncuSes: 'Player voices', sesKisi: 'Volume', sen: ' (you)', cikar: 'Kick', yalnizLobi: 'Lobby only',
    cikarSor: (a) => 'Kick ' + a + ' from the room?', cikarNot: 'Players can only be kicked in the lobby.',
    b_tut: 'GRAB', b_saplak: 'HIT', b_zipla: 'JUMP', b_kullan: 'USE', b_otur: 'SIT', b_kalk: 'STAND', b_fren: 'BRAKE', b_gaz: 'GAS', b_dir: '◀ STEERING ▶', b_hareket: 'MOVE', b_tanker: 'TANKER',
    b_sol: '⬅<br>TURN LEFT', b_yavas: '🐢<br>SLOW DOWN', b_hizlan: '⏩<br>SPEED UP', b_sag: '➡<br>TURN RIGHT',
    mikIzin: 'Asking for microphone access…', baglaniyor: 'Connecting…', baglanamadi: 'Could not connect. Try mobile data instead of Wi-Fi (or the other way round).',
    baglantiHata: (a) => 'Connection error: ' + a, odaDolu: 'Room is full (4 players)', sahipAyrildi: 'The host left', kodYaz: 'Type the 4-letter room code', davet: '👥 Invite friends', steamNot: 'Steam: create a room, then use the «Invite friends» button at the top. Friends can also click «Join Game» in their Steam friends list.', steamHata: 'Could not create or join the Steam room. Is Steam running?', atildin: 'The host kicked you from the room.',
    rolBar: '<b>🍺 TRUCKERS\' BAR</b><br>The crew is gathering…',
    rolSofor: "<b>🚚 YOU'RE DRIVING</b><br>Don't let the truck stop! Your passenger helps with the oil lever, radio and coolant.<br>A/D steer · W gas · S brake (hold when stopped: reverse) · E stand up<br>Mouse: look around, check the mirrors",
    rolYolcu: "<b>👀 YOU'RE THE PASSENGER</b><br>You're the co-driver!<br>F oil lever (police) · R coolant pump · E stand up",
    rolKasa: "<b>📦 YOU'RE IN THE BACK</b><br>WASD walk · Space jump / climb while holding<br>J or left click GRAB · K or right click HIT<br>E sit down · F use (valve, water, supplies) · C camera",
    odaKodu: 'Room code', kisi: 'players', baslatHost: "Press ENTER (or double-tap the screen) when everyone's ready", baslatBekle: 'Waiting for the host to start',
    lobiIpucu: "On the road: driver's seat on the left, passenger on the right. Whack the driver with your crowbar to take a taken driver's seat!",
    geriSayim: 'Take your places, the truck is leaving!', basardiniz: '🏁 YOU MADE IT!', oyunBitti: '💥 GAME OVER', enterYeniden: 'ENTER: play again',
    taslar: (d, hizli, sinir) => '🪨 ROCKS ' + d + ' m' + (hizli ? ' — SLOW DOWN! (under ' + sinir + ' km/h)' : ' — speed OK'),
    tumsek: (d, hizli, sinir) => '⚠ SPEED BUMP ' + d + ' m' + (hizli ? ' — SLOW DOWN! (under ' + sinir + ' km/h)' : ' — speed OK'),
    isaret: ['', '⬅ LEFT', 'RIGHT ➡', '🐢 SLOW', '⏩ FASTER'],
    g_polis: (n) => '🚓 Police ' + yuzde(n), g_radar: (d) => '🚓 Police ' + d + ' m', g_ayrim: (d, sol) => '🚧 ' + d + ' m ' + (sol ? '⬅ LEFT' : 'RIGHT ➡'),
    g_motor: '🌡 Engine stalled', g_hararet: (n) => '🌡 Overheating ' + yuzde(n), g_yangin: '🔥 Fire', g_haydut: '🥷 Bandit', g_yagmur: '🌧 Rain', g_yakit: '⛽ Low fuel · passenger, call the tanker',
    g_doluyor: 'Filling', g_vana: 'Open the valve', g_hortum: 'Connect the hose', g_lastik: (i) => '🛞 ' + buyuk(teker.en[i]), g_hasar: (i, d) => '🔧 ' + buyuk(yan.en[i]) + ' −' + d,
    koltukSure: (s) => '⏱ Seat ejects in ' + s, mikVar: '🎙 M: mute/unmute mic', mikYok: '🔇 no microphone', muzikTus: '🎵 N: music on/off', oda: 'Room', kmh: 'km/h', yuzde,
    m: {
      ttGul: (a) => { const [n, k] = String(a).split('|'); return '🌹 ' + n + ' sent ' + k + ' Rose' + (k > 1 ? 's' : '') + ': +' + k * 5 + '% fuel'; }, ttGulYangin: '🌹🔥 The Roses put out the fire!', kmHasar: '🔧 Remote: the truck took damage (test)',
      ttSezSira: (a) => { const [n, k] = String(a).split('|'); return '🏖 ' + n + ' is #' + k + ' in the sunbed queue'; }, ttTrolYangin: (a) => '😈🔥 ' + a + ' set the truck on fire!', ttTrolPolis: (a) => '😈🚓 ' + a + ' called the police on you!', ttTrolHaydut: (a) => '😈🥷 ' + a + ' sent a bandit!', ttTrolBos: (a) => '😈 ' + a + ' tried to cause trouble, but it is already here!', ttKurtar: (a) => '🫰🛡 ' + a + ' saved you: no police, bandit or fire!', ttSezBitti: (a) => '🏖 ' + a + ' got up, next please', ttSezDustu: (a) => '🏖💥 ' + a + ' flew off the sunbed!',
      ttYardimci: (a) => '🎁 ' + a + ' jumped in to help!', ttGorevBitti: (a) => '👋 ' + a + ' finished their shift', ttTakip: (a) => '➕ ' + a + ' followed: +10 fuel', ttTakipPolis: (a) => '➕🚓 ' + a + ' followed: you lost the police!', ttTakipPolisAtla: (a) => '➕🚓 ' + a + ' followed: jumping onto the police car!', ttTakipYangin: (a) => '➕🧯 ' + a + ' followed: fire is out!', ttTakipHaydut: (a) => '➕🥷 ' + a + ' followed: the bandit ran off!',
      ttPaylasim: (a) => '🔁🔧 ' + a + ' shared: truck repaired!', ttPaylasimKenar: (a) => '🔁🔨 ' + a + ' shared: broken side fixed!', ttPaylasimBos: (a) => '🔁 ' + a + ' shared, thanks!', ttKalpYangin: '❤🔥 Likes put out the fire!', ttKalpHaydut: '❤🥷 Likes chased off the bandit!', ttKalpPolis: '❤🚓 Likes lost the police!', ttKalpLastik: '❤🛞 Likes pumped up the tyre!', ttKalpHasar: '❤🔧 Likes fixed the damage!',
      ttKalpSu: '❤🌡 Likes cooled the engine!', ttKalpCan: '❤ Likes fed the crew: +25 health', ttKalpYakit: '❤⛽ Likes filled the tank!', ttRekor: (m) => '🏆 New record: ' + km(m) + '!', ttEngel: (a) => '🚧 ' + a + ' put a roadblock ahead!', ttSal: (a) => '🎠 ' + a + ' is on the swing!', ttTramplen: (a) => '🤸 ' + a + ' is on the trampoline!', ttSofor: (a) => '🕶️ ' + a + ' takes the wheel, turbo!', ttEngelCarpti: (a) => '💥 The truck hit ' + a + "'s roadblock!", benzinlik: '⛽ Refuelling at the rest stop', ttSuper: (a) => '🌌 ' + a + ' sent a big gift: the truck is like new!',
      egTamam: '✅ Done! Next task', yolaCiktiniz: "You're on the road! Don't let the truck stop",
 hortumTak: 'Hose connected! Open the valve', firladi: (a) => a + ' got ejected from the seat! 🪑',
      yagKaydi: (a) => a + ' spilled oil — the police car skids! 🛢', yag: (a) => a + ' spilled oil on the road 🛢', haydutUctu: '🥷 The bandit flew off the truck! 👋', direksiyon: (a) => a + ' took the wheel!',
      yakitAz: (n) => '⛽ Only ' + n + '% fuel left! Stop at a rest stop or ask for likes', tankerYolcu: '📻 Only the passenger can radio the tanker', tankerDolu: "Tank is over half full: the tanker won't come (call below 50%)", tankerCagirdi: (a) => a + ' called the tanker ☎',
      vanaAcildi: 'Valve open ⛽', dustu: (a) => a + ' fell off the truck!', havaKurtuldu: 'The air hose slipped out of your hand!', lastikSisirdi: (a) => a + ' pumped up the tyre 🛞',
      matkapKurtuldu: 'The drill slipped out of your hand!', hasarOnardi: (a) => a + ' fixed the damage 🔧', yanginSondu: (a) => a + ' put out the fire 🧯',
      yangin: '🔥 Fire in the back! GRAB the extinguisher at the front right and take it to the flames', haydutGeldi: '🥷 A bandit jumped on! Knock him off with a crowbar',
      kenarKirik: (s) => '🪵 The ' + (s == 1 ? 'left' : 'right') + ' side of the bed broke! Grab a plank and nail it', kenarTamir: (a) => '🔨 ' + a + ' nailed a plank on', yagKol: (a) => '🛢 ' + a + ' pulled the lever: oil on the road!', yagBekle: (n) => '🛢 Oil lever refilling: ' + n + ' s', yagPolisYok: '🛢 The oil lever only helps when the police are chasing you', polisGeldi: '🚓 The police spotted you! They are on your tail', polisArkada: '🚓 Police right behind you! Spill oil or jump on their car', polisVurdu: 'BANG! The police rammed you',
      polisAtladi: (a) => a + ' jumped on the police car! 💥', polisPes: '🚓 The police gave up the chase.', polisBitti: "🚓 Police car wrecked! You're free 🎉 Driver, back to your seat!",
      tankerGeldi: 'Tanker on your left! Grab the hose, open the valve', tankerGidiyor: 'Tanker is leaving', yakitKurtuldu: 'The hose slipped out of your hand!',
      motorStop: '🌡 Engine overheated and stalled! Pour water on it', motorCalisti: 'Engine running again 👍',
      bariyer: (i) => 'BANG! You hit the barrier: ' + yan.en[i] + ' side damaged', kapaliSerit: 'BANG! You drove into the closed lane', engel: 'BANG! You hit an obstacle',
      tumsekPat: (i) => 'POP! Too fast over the bump: ' + teker.en[i] + ' tyre burst', tumsekYavas: 'Speed bump taken slowly 👍', lastikPat: (i) => 'POP! Flat tyre: ' + teker.en[i],
      erzakGeldi: (a) => '📦 ' + a + ' brought supplies: +2 🍌 +1 🍊 +1 🥩', yediMuz: (a) => '🍌 ' + a + ' ate a banana', yediPortakal: (a) => '🍊 ' + a + ' ate an orange', etCig: "🥩 You can't eat raw meat: take it to the grill", erzakYok: '📦 Out of supplies! Stop at a rest stop', tokuz: '😋 The crew is full', kasaAldi: (a) => '📦 ' + a + ' grabbed a supply crate: take it to the pantry', etPisti: (a) => '🍖 ' + a + ' ate the grilled meat: health for everyone!', eldeAldi: (a) => { const [n, k] = a.split('|'); return ({ muz: '🍌 ', portakal: '🍊 ', et: '🥩 ' })[k] + n + ' took ' + ({ muz: 'a banana', portakal: 'an orange', et: 'raw meat' })[k]; }, izgaraDolu: '🔥 The grill is full (2 pieces max)', sezlong: (a) => '🏖 ' + a + ' is chilling on the sun lounger', sezlongUcti: (a) => '🤸 ' + a + ' flew off the sun lounger!', etIzgarada: (a) => '🔥 ' + a + ' put meat on the grill: ready in 1 minute', pismedi: (n) => '🥩 Not cooked yet: ' + n + ' s', etYandi: '🔥 The meat on the grill is BURNING! Grab it', yanikAtti: (a) => '🗑 ' + a + ' threw away the burnt meat', erzakCaldi: '🥷 The bandit stole supplies!', saticiGeldi: '🏪 The vendor pulled up! Grab the supply crates from the stand on the right (F)', acikti: (n) => '🍗 The crew is getting hungry (' + n + '% full): eat from the pantry', cokAc: '😵 The crew is starving: everyone slowed down! Eat something',
      sandikYandi: '🔥 A crate burned up!', sandikDustu: '📦 A crate fell off! GRAB the crates', sandikAtti: '🥷 The bandit threw a crate off!', haydutKaldirdi: '🥷 The bandit picked up a crate! Hit him so he drops it!', haydutBirakti: (a) => '💥 ' + a + ' hit him, the bandit dropped the crate!', haydutKacti: '🥷 The bandit jumped off with a crate!',
      ucurum: 'The truck rolled off the cliff! 🪨', ucurumDus: '😱 WE ARE FALLING OFF THE CLIFF!', bayildi: (a) => '😵 ' + a + ' passed out! Back on their feet soon — food restores health', duvar: '💥 You scraped the rock wall!', agac: '🌲 You hit the trees!', karYol: '❄ Snowy road: the truck turns late and slides, drive slowly', kaya: '💥 You hit a boulder! Drive around it', tasPat: (w) => '🪨 A rock burst the ' + ['front left', 'front right', 'rear left', 'rear right'][w] + ' tyre', yukDokuldu: 'All the cargo fell off!', hurda: 'The truck is wrecked!', hedef: (n) => 'You reached the destination! 🏁 Cargo delivered: ' + n + '/4', yakitBitti: 'Out of fuel, the truck stopped!', durdu: 'The truck stopped!',
    },
  },
};
const dk = (s) => ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0');
function buyuk(s) { return s[0].toLocaleUpperCase(DIL === 'tr' ? 'tr' : 'en') + s.slice(1); }

// Metni getirir; işlevse parametrelerle çağırır.
// Güvenli yayın kipinin yazıları (seyirci.js guvenli): takip, beğeni ve paylaşım istenmez, ödül olarak anılmaz.
{
  const ODULLU = ['❤️', '🏆', '➕', '🔁']; // beğeni, en çok beğeni, takip, paylaşım satırları
  const G = {
    tr: { atla: ['💬', '"atla"', 'Polise atla'], polisIpucuG: '🚓 "atla" yaz → polis arabasına atla!',
      b_benzin50G: "Benzin azalıyor! 'benzin' yazın ⛽", b_benzin20G: "Benzin bitiyor! 'benzin' yazın!", b_polisG: "Polis! 'atla' yazın, üstüne atlayalım! 🚓", b_can40G: 'Kamyon dağılıyor!',
      guvenliBaslik: 'Güvenli yayın', guvenliAcik: 'Açık', guvenliKapali: 'Kapalı',
      guvenliNot: 'Açıkken takip ve paylaşım oyunda bir şey yapmaz; takip ve paylaşım ekranda istenmez (TikTok bunları ödüle bağlamayı "sahte etkileşim" sayıp yayını kısıtlıyor). Beğeni yine benzin verir, sağdaki kalp göstergesi görünür. Hediyeler ve yorumlar çalışır; polise "atla" yorumuyla atlanır.' },
    en: { atla: ['💬', '"jump"', 'Jump the cops'], polisIpucuG: '🚓 Type "jump" → jump on the police car!',
      b_benzin50G: "Fuel is getting low! Type 'fuel' ⛽", b_benzin20G: "Almost out of fuel! Type 'fuel'!", b_polisG: "Cops! Type 'jump' and let's land on them! 🚓", b_can40G: 'The truck is falling apart!',
      guvenliBaslik: 'Safe stream', guvenliAcik: 'On', guvenliKapali: 'Off',
      guvenliNot: 'When on, follows and shares do nothing in the game; follows and shares are never asked for on screen (TikTok restricts streams that reward them as "fake engagement"). Likes still give fuel and the heart meter stays visible. Gifts and comments still work; type "jump" to jump on the cops.' },
  };
  for (const d of ['tr', 'en']) {
    const { atla, ...yazi } = G[d], liste = S[d].hd_liste.filter((r) => !ODULLU.includes(r[0]));
    const i = liste.findIndex((r) => r[0] === '🫰'); liste.splice(i < 0 ? liste.length : i, 0, atla);
    Object.assign(S[d], yazi, { hd_listeG: liste });
  }
}
export function L(k, ...a) { const v = S[DIL][k] ?? S.tr[k]; return typeof v === 'function' ? v(...a) : v; }
// "kod|parametre" biçimindeki oyun mesajını çevirir.
export function mesaj(s) {
  if (!s) return ''; const i = s.indexOf('|'), k = i < 0 ? s : s.slice(0, i), a = i < 0 ? undefined : s.slice(i + 1);
  const v = S[DIL].m[k] ?? S.tr.m[k]; if (v === undefined) return s;
  return typeof v === 'function' ? v(/^\d+$/.test(a) ? +a : a) : v;
}
export const mesajKod = (s) => (s ? s.split('|')[0] : '');

// index.html'deki sabit metinleri seçili dile çevirir: data-t (içerik), data-tp (placeholder). Tuş rehberi .dil-tr / .dil-en blokları.
export function sayfayiCevir() {
  document.documentElement.lang = DIL;
  for (const el of document.querySelectorAll('[data-t]')) el.innerHTML = L(el.dataset.t);
  for (const el of document.querySelectorAll('[data-tp]')) el.placeholder = L(el.dataset.tp);
  for (const b of document.querySelectorAll('[data-dil]')) b.classList.toggle('secili', b.dataset.dil === DIL);
}
const dinleyici = [];
export const dilDegisince = (f) => dinleyici.push(f);
export function dilSec(d) { if (d !== 'tr' && d !== 'en') return; DIL = d; try { localStorage.setItem(KAYIT, d); } catch (e) {} sayfayiCevir(); for (const f of dinleyici) f(); }
