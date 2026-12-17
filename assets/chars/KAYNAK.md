# Karakterler

- `govde.glb` — proje sahibinin Meshy AI ile ürettiği tombul motorcu ("Chunky Biker 10k", Meshy'de 10 bin yüzle üretildi).
  `tools/govde_iskelet.py` (Blender) ile: yalnız renk dokusu kaldı (1024 JPEG; normal ve metal haritaları atıldı), boyu 1,43 m'ye
  ölçeklendi, iskelet (Mixamo kemik adları, 18 kemik) elle yerleştirildi, ağırlıklar kemiklere uzaklıkla verildi. 43 MB → 1 MB.
  Asıl dosya proje sahibinin Drive'ında.
- `kadin.glb` — kadın kamyoncu, Blender'da koddan modellendi (`tools/kadin_govde.py`; elips ve kapsül parçalar, renkler ve yumuşak gölge 1024 dokuya pişirilir). İskelet govde.glb ile aynı + göğüs kemikleri (`LeftBreast`/`RightBreast`, oyunda yaylı zıplar, `gogusYay` rig.js). Yeniden üretmek: `pip install bpy`, `python tools/kadin_govde.py -- assets/chars/kadin.glb`. Lisans sorunu yok (tamamen projenin).
- Oyuncu renkleri kotun maviliği koddan boyanarak verilir; haydut (kara kot, kırmızı tişört) ve barmen (kahverengi pantolon) aynı gövdeyi kullanır (`src/rig.js`).
- Eski modeller (trucker, mavi, sarı, yeşil, haydut) git geçmişinde.
- Lisans: Meshy'nin ticari kullanım şartları proje sahibi tarafından kontrol edilecek (Steam öncesi).
