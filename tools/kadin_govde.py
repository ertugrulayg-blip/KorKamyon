# Kadın kamyoncu gövdesi: Blender'da sıfırdan, koddan modellenir (tombul "vinyl oyuncak" tarzı, motorcuyla aynı oranlar).
# Parçalar elips ve kapsüllerden kurulur; her parçanın rengi ve bağlı olduğu kemikler bellidir (ağırlıklar parçadan verilir,
# böylece kol gövdeye, sol bacak sağa yapışmaz). Renkler tek bir dokuya pişirilir (oyun kotu ve beyaz tişörtü dokudan bulup boyar).
# İskelet govde.glb ile aynı yerlerde (aynı 18 kemik) + göğüs için iki kemik (LeftBreast, RightBreast: oyunda yaylı zıplar).
# Kullanım (Blender Python modülü: pip install bpy): python tools/kadin_govde.py -- assets/chars/kadin.glb
# Eksenler: Blender z yukarı, karakter -Y'ye bakar, sol +X. Ölçüler metre, ayak tabanı z = 0, boy ~1,43.
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
from mathutils.geometry import intersect_point_line

CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'kadin.glb'
DOKU = 1024
bpy.ops.wm.read_factory_settings(use_empty=True)

# --- renkler (sRGB 0-255). Kot mavi (oyunda oyuncu rengine boyanır), tişört beyaz (seyircide turkuaz olur); başka hiçbir renk mavi olmasın.
RENK = {
    'ten': (244, 196, 160), 'tisort': (238, 238, 234), 'kot': (62, 98, 168), 'kot_koyu': (50, 80, 140), 'kemer': (66, 42, 28),
    'yelek': (36, 33, 35), 'bot': (112, 70, 42), 'taban': (34, 31, 30), 'sac': (124, 52, 28), 'sac_koyu': (98, 40, 22),
    'toka': (214, 52, 70), 'goz': (22, 20, 26), 'beyaz': (250, 250, 250), 'dudak': (206, 70, 86), 'yanak': (244, 158, 148), 'altin': (228, 182, 72),
}

# --- iskelet: govde.glb'den ölçülen eklem yerleri (baş, uç, ata)
EKLEM = {
    'Hips': ((0, 0, 0.36), (0, 0, 0.465), None),
    'Spine': ((0, 0, 0.465), (0, 0, 0.585), 'Hips'),
    'Spine1': ((0, 0, 0.585), (0, 0, 0.712), 'Spine'),
    'Spine2': ((0, 0, 0.712), (0, 0, 0.84), 'Spine1'),
    'Neck': ((0, 0, 0.84), (0, 0, 0.975), 'Spine2'),
    'Head': ((0, 0, 0.975), (0, 0, 1.11), 'Neck'),
}
for s, ad in ((1, 'Left'), (-1, 'Right')):
    EKLEM[ad + 'Arm'] = ((s * 0.27, 0.008, 0.84), (s * 0.435, 0.015, 0.697), 'Spine2')
    EKLEM[ad + 'ForeArm'] = ((s * 0.435, 0.015, 0.697), (s * 0.54, 0.015, 0.585), ad + 'Arm')
    EKLEM[ad + 'Hand'] = ((s * 0.54, 0.015, 0.585), (s * 0.602, 0.015, 0.444), ad + 'ForeArm')
    EKLEM[ad + 'UpLeg'] = ((s * 0.135, 0, 0.36), (s * 0.195, 0, 0.203), 'Hips')
    EKLEM[ad + 'Leg'] = ((s * 0.195, 0, 0.203), (s * 0.225, 0, 0.09), ad + 'UpLeg')
    EKLEM[ad + 'Foot'] = ((s * 0.225, 0, 0.09), (s * 0.233, -0.111, 0.054), ad + 'Leg')
    EKLEM[ad + 'Breast'] = ((s * 0.095, -0.07, 0.69), (s * 0.095, -0.2, 0.69), 'Spine2') # göğüs kökünden öne

# --- göğüs ve dekolte ölçüleri
GOGUS_M = (0.098, -0.13, 0.685) # sol göğsün merkezi (sağ: x eksi)
GOGUS_R = (0.124, 0.11, 0.116)
DEK_Z, DEK_EGIM, DEK_UC = 0.655, 0.95, 0.012 # V yaka: önde (y < -0.04), z > DEK_Z, |x| < (z - DEK_Z) * DEK_EGIM + DEK_UC

# --- yardımcılar
parcalar = [] # (nesne, renk adı ya da işlev, kemikler, kural)
def nesne(ad, bm):
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(ad, me); bpy.context.scene.collection.objects.link(o); return o
def ekle(o, renk, kemik):
    parcalar.append((o, renk, kemik)); return o
def elips(ad, m, r, renk, kemik, seg=24, hal=14, don=None, sil=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=hal, radius=1)
    M = Matrix.Translation(Vector(m)) @ (don.to_4x4() if don else Matrix()) @ Matrix.Diagonal((*r, 1))
    for v in bm.verts: v.co = M @ v.co
    if sil: bmesh.ops.delete(bm, geom=[v for v in bm.verts if sil(v.co)], context='VERTS')
    return ekle(nesne(ad, bm), renk, kemik)
def kapsul(ad, a, b, ra, rb, renk, kemik, seg=16, hal=10, bol=4):
    # a'dan b'ye, uçları yarım küre, yarıçapı ra'dan rb'ye incelen boru
    a, b = Vector(a), Vector(b); L = (b - a).length
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=hal, radius=1)
    for v in bm.verts:
        x, y, z = v.co
        v.co = Vector((x * rb, y * rb, L + z * rb)) if z >= -1e-6 else Vector((x * ra, y * ra, z * ra))
    uzun = [e for e in bm.edges if (e.verts[0].co - e.verts[1].co).length > L * 0.5]
    bmesh.ops.subdivide_edges(bm, edges=uzun, cuts=bol, use_grid_fill=True)
    for v in bm.verts: # boru kısmında yarıçap boy boyunca doğrusal incelsin
        if 0 < v.co.z < L:
            t = v.co.z / L; r = ra + (rb - ra) * t; d = Vector((v.co.x, v.co.y)).length
            if d > 1e-6: k = r / d; v.co.x *= k; v.co.y *= k
    q = Vector((0, 0, 1)).rotation_difference(b - a)
    M = Matrix.Translation(a) @ q.to_matrix().to_4x4()
    for v in bm.verts: v.co = M @ v.co
    return ekle(nesne(ad, bm), renk, kemik)
def yon(a, b): # +Z'yi a→b yönüne çeviren dönüş
    return Vector((0, 0, 1)).rotation_difference(Vector(b) - Vector(a)).to_matrix()

GOVDE = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck']
BAS = ('rijit', 'Head')

# --- kafa: iri, gövdeye oturur (oyuncak tarzı, boyun yok)
KM, KR = Vector((0, -0.01, 1.125)), Vector((0.258, 0.243, 0.252))
def kafa_yuzey(x, z, disari=0.0): # kafanın ön yüzeyinde (x, z) noktası; disari kadar dışa
    t = 1 - (x / KR.x) ** 2 - ((z - KM.z) / KR.z) ** 2
    return Vector((x, KM.y - KR.y * math.sqrt(max(t, 0.0)) - disari, z))
elips('kafa', KM, KR, 'ten', BAS, seg=32, hal=20)
# yüz: gözler (beyaz parıltılı), kirpikler, kaşlar, burun, yanaklar, dudak
for s in (1, -1):
    g = kafa_yuzey(s * 0.088, 1.15, -0.006)
    elips('goz', g, (0.024, 0.014, 0.034), 'goz', BAS, seg=12, hal=8)
    elips('parilti', g + Vector((s * -0.006, -0.012, 0.01)), (0.007, 0.004, 0.008), 'beyaz', BAS, seg=8, hal=6)
    for i, (dx, dz, ac) in enumerate(((0.016, 0.03, 0.5), (0.026, 0.022, 0.9), (0.031, 0.008, 1.25))): # kirpikler: dış üstte üç tel
        k = kafa_yuzey(s * (0.088 + dx), 1.15 + dz, -0.004)
        elips('kirpik', k, (0.004, 0.006, 0.016), 'goz', BAS, seg=8, hal=6, don=Matrix.Rotation(-s * ac, 3, 'Y'))
    elips('kas', kafa_yuzey(s * 0.09, 1.225, -0.002), (0.038, 0.008, 0.009), 'sac_koyu', BAS, seg=10, hal=6, don=Matrix.Rotation(-s * 0.2, 3, 'Y'))
    elips('yanak', kafa_yuzey(s * 0.15, 1.075, -0.012), (0.04, 0.012, 0.03), 'yanak', BAS, seg=12, hal=8, don=Matrix.Rotation(s * 0.55, 3, 'Z'))
    elips('kupe', (s * 0.255, -0.02, 1.02), (0.016, 0.016, 0.016), 'altin', BAS, seg=10, hal=6)
elips('burun', kafa_yuzey(0, 1.095, -0.02), (0.028, 0.024, 0.024), 'ten', BAS, seg=12, hal=8)
elips('dudak_ust', kafa_yuzey(0, 1.038, -0.002), (0.038, 0.016, 0.013), 'dudak', BAS, seg=12, hal=8)
elips('dudak_alt', kafa_yuzey(0, 1.016, -0.002), (0.033, 0.016, 0.014), 'dudak', BAS, seg=12, hal=8)

# --- saç: kafayı saran kep (yüz penceresi açık), kâküller, yanlarda tutamlar, arkada toka ve at kuyruğu
elips('sac', KM + Vector((0, 0.012, 0.012)), KR + Vector((0.018, 0.02, 0.016)), 'sac', BAS, seg=32, hal=20,
      sil=lambda p: (p.y < -0.06 and p.z < 1.235) or (p.y < 0.08 and p.z < 1.02) or p.z < 0.925)
for x, z, rx in ((-0.14, 1.27, 0.09), (-0.03, 1.285, 0.1), (0.09, 1.275, 0.095), (0.18, 1.24, 0.07)):
    elips('kakul', kafa_yuzey(x, z, -0.03), (rx, 0.05, 0.055), 'sac', BAS, seg=14, hal=8, don=Matrix.Rotation(-x * 1.6, 3, 'Y'))
for s in (1, -1):
    elips('tutam', (s * 0.236, -0.075, 1.08), (0.034, 0.05, 0.16), 'sac', BAS, seg=12, hal=10, don=Matrix.Rotation(s * 0.1, 3, 'Y'))
elips('toka', (0, 0.255, 1.235), (0.06, 0.04, 0.06), 'toka', BAS, seg=14, hal=8, don=Matrix.Rotation(-0.5, 3, 'X'))
for i, (y, z, r) in enumerate(((0.3, 1.2, 0.075), (0.33, 1.12, 0.085), (0.335, 1.03, 0.078), (0.32, 0.95, 0.062), (0.3, 0.885, 0.042))):
    elips('kuyruk', (0, y, z), (r, r * 0.9, r * 1.15), 'sac' if i % 2 == 0 else 'sac_koyu', BAS, seg=14, hal=10)

# --- gövde: tişört (V yaka), büyük göğüsler, deri yelek (önü açık), kot kalça, kemer
DEKOLTE_PARCA = ('govde', 'gogus') # bu parçalarda V yaka pişirmede şeyle çizilir (yüz yüz boyayınca kenarı tırtıklı oluyor)
govde_renk = 'tisort'
elips('govde', (0, 0, 0.655), (0.245, 0.195, 0.215), govde_renk, ('govde', GOVDE), seg=28, hal=18)
elips('boyun', (0, 0, 0.84), (0.11, 0.1, 0.08), 'ten', ('govde', ['Spine2', 'Neck']), seg=16, hal=10)
for s in (1, -1):
    m = Vector((s * GOGUS_M[0], GOGUS_M[1], GOGUS_M[2]))
    elips('gogus', m, GOGUS_R, govde_renk, ('gogus', 'Left' if s > 0 else 'Right'), seg=22, hal=14)
    elips('omuz', (s * 0.215, 0.0, 0.79), (0.1, 0.1, 0.085), 'tisort', ('govde', ['Spine1', 'Spine2']), seg=16, hal=10)
elips('yelek', (0, 0.012, 0.66), (0.262, 0.212, 0.228), 'yelek', ('govde', GOVDE), seg=28, hal=18,
      sil=lambda p: (p.y < 0.02 and abs(p.x) < 0.18) or p.z > 0.84 or p.z < 0.5)
elips('kalca', (0, 0, 0.43), (0.255, 0.205, 0.15), 'kot', ('kalca', ['Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg']), seg=26, hal=14)
elips('kemer', (0, 0, 0.53), (0.252, 0.203, 0.032), 'kemer', ('govde', ['Hips', 'Spine']), seg=26, hal=8)
elips('kemer_toka', (0, -0.205, 0.53), (0.04, 0.012, 0.03), 'altin', ('govde', ['Hips', 'Spine']), seg=10, hal=6)

# --- kollar: kısa beyaz tişört kolu, ten kol, eldivensi el (başparmak öne)
for s, ad in ((1, 'Left'), (-1, 'Right')):
    om, dir_, bil, uc = (Vector(EKLEM[ad + k][0]) for k in ('Arm', 'ForeArm', 'Hand', 'Hand')); uc = Vector(EKLEM[ad + 'Hand'][1])
    kol = [ad + 'Arm', ad + 'ForeArm', ad + 'Hand']
    kapsul('kol', om, bil, 0.072, 0.058, 'ten', ('kol', kol), seg=14, hal=10, bol=6)
    kapsul('kolluk', om + Vector((-s * 0.02, 0, 0.01)), om + (dir_ - om) * 0.55, 0.098, 0.088, 'tisort', ('kol', kol), seg=16, hal=10)
    el_m = bil + (uc - bil) * 0.55
    elips('el', el_m, (0.06, 0.05, 0.085), 'ten', ('kol', kol), seg=16, hal=10, don=yon(bil, uc))
    elips('basparmak', el_m + Vector((-s * 0.02, -0.045, 0.02)), (0.022, 0.022, 0.04), 'ten', ('kol', kol), seg=10, hal=8, don=yon(bil, uc))
    elips('bilezik', bil + (uc - bil) * 0.08, (0.064, 0.064, 0.016), 'altin', ('kol', kol), seg=14, hal=6, don=yon(bil, uc))

# --- bacaklar: kot (paçası geniş), kahverengi bot, kara taban
for s, ad in ((1, 'Left'), (-1, 'Right')):
    bacak = ['Hips', ad + 'UpLeg', ad + 'Leg']
    kapsul('bacak', (s * 0.125, 0, 0.42), (s * 0.205, 0, 0.17), 0.125, 0.105, 'kot', ('kol', bacak), seg=18, hal=10, bol=5)
    kapsul('paca', (s * 0.208, 0, 0.2), (s * 0.214, 0, 0.15), 0.118, 0.12, 'kot_koyu', ('kol', [ad + 'Leg', ad + 'Foot']), seg=18, hal=8, bol=2)
    ayak = [ad + 'Leg', ad + 'Foot']
    elips('bot', (s * 0.222, -0.045, 0.088), (0.108, 0.165, 0.085), 'bot', ('kol', ayak), seg=20, hal=12)
    elips('bot_ust', (s * 0.218, 0.0, 0.14), (0.095, 0.095, 0.06), 'bot', ('kol', ayak), seg=16, hal=8)
    elips('taban', (s * 0.222, -0.045, 0.024), (0.118, 0.178, 0.026), 'taban', ('kol', ayak), seg=20, hal=8)

# --- iskelet
bpy.ops.object.armature_add(location=(0, 0, 0)); arm = bpy.context.object; arm.name = 'Armature'
bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones; eb.remove(eb[0])
for ad, (bas, uc, ata) in EKLEM.items(): b = eb.new(ad); b.head = bas; b.tail = uc
for ad, (bas, uc, ata) in EKLEM.items():
    if ata: eb[ad].parent = eb[ata]; eb[ad].use_connect = False
bpy.ops.armature.select_all(action='SELECT'); bpy.ops.armature.calculate_roll(type='GLOBAL_POS_Z')
bpy.ops.object.mode_set(mode='OBJECT')
kemik = {b.name: (Vector(b.head_local), Vector(b.tail_local)) for b in arm.data.bones}

def uzak(v, ad):
    a, b = kemik[ad]; q, t = intersect_point_line(v, a, b); t = max(0.0, min(1.0, t))
    return (v - (a + (b - a) * t)).length
def yakin(v, adlar, us=4): # en yakın üç kemik, uzaklığın us'üncü kuvvetiyle ters orantılı
    d = sorted((uzak(v, ad), ad) for ad in adlar)[:3]
    w = [(1.0 / (x + 0.015) ** us, ad) for x, ad in d]; top = sum(x for x, _ in w)
    return [(ad, x / top) for x, ad in w if x / top > 0.03]

# --- renk (yüz köşesi rengi) ve ağırlık: her parça kendi kuralıyla
def lin(c): return tuple((((x / 255) + 0.055) / 1.055) ** 2.4 if x / 255 > 0.04045 else x / 255 / 12.92 for x in c) + (1.0,)
for o, renk, (kural, kk) in parcalar:
    me = o.data; ca = me.color_attributes.new('Renk', 'BYTE_COLOR', 'CORNER')
    dk = me.color_attributes.new('Dek', 'BYTE_COLOR', 'CORNER'); d = (1.0, 1.0, 1.0, 1.0) if o.name.split('.')[0] in DEKOLTE_PARCA else (0.0, 0.0, 0.0, 1.0)
    for p in me.polygons:
        r = lin(RENK[renk if isinstance(renk, str) else renk(p.center)])
        for li in p.loop_indices: ca.data[li].color = r; dk.data[li].color = d
    gr = {}
    def ver(i, ad, w):
        if ad not in gr: gr[ad] = o.vertex_groups.get(ad) or o.vertex_groups.new(name=ad)
        gr[ad].add([i], w, 'REPLACE')
    for v in me.vertices:
        p = v.co
        if kural == 'rijit': ver(v.index, kk, 1.0)
        elif kural == 'gogus': # önü göğüs kemiğine (zıplar), kökü gövdeye
            g = max(0.0, min(1.0, (-p.y - 0.085) / 0.09)); ust = 'Spine2' if p.z > 0.68 else 'Spine1'
            if g > 0.02: ver(v.index, kk + 'Breast', g)
            if g < 0.98: ver(v.index, ust, 1 - g)
        elif kural == 'kalca': # sol yarı sağ bacağa bağlanmaz (ve tersi)
            adlar = [a for a in kk if not ((a.startswith('Left') and p.x < -0.02) or (a.startswith('Right') and p.x > 0.02))]
            for ad, w in yakin(p, adlar): ver(v.index, ad, w)
        else:
            for ad, w in yakin(p, kk): ver(v.index, ad, w)

# --- birleştir, düzgün göster, doku haritası aç
for o in bpy.context.view_layer.objects: o.select_set(False)
govde = parcalar[0][0]
for o, *_ in parcalar: o.select_set(True)
bpy.context.view_layer.objects.active = govde
bpy.ops.object.join(); govde.name = 'Govde'; govde.data.name = 'Govde'
bpy.ops.object.shade_smooth()
print('köşe', len(govde.data.vertices), 'yüz', len(govde.data.polygons))
govde.data.uv_layers.new(name='UV')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003); bpy.ops.object.mode_set(mode='OBJECT')

# --- renkleri ve gölgeyi (AO) dokuya pişir
mat = bpy.data.materials.new('Govde'); mat.use_nodes = True; nt = mat.node_tree
bsdf = nt.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.7
cn = nt.nodes.new('ShaderNodeVertexColor'); cn.layer_name = 'Renk'
# V yaka maskesi: nesne koordinatından (dönüşümler uygulanmış, dünya ile aynı) hesaplanır, yalnız 'Dek' işaretli parçalarda
N = nt.nodes.new; tc = N('ShaderNodeTexCoord'); xyz = N('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], xyz.inputs[0])
def isl(op, a, b=None):
    m = N('ShaderNodeMath'); m.operation = op
    for i, g in enumerate((a, b)):
        if g is None: continue
        if isinstance(g, (int, float)): m.inputs[i].default_value = g
        else: nt.links.new(g, m.inputs[i])
    return m.outputs[0]
ust = isl('GREATER_THAN', xyz.outputs['Z'], DEK_Z)
on = isl('LESS_THAN', xyz.outputs['Y'], -0.04)
gen = isl('ADD', isl('MULTIPLY', isl('SUBTRACT', xyz.outputs['Z'], DEK_Z), DEK_EGIM), DEK_UC)
ic = isl('LESS_THAN', isl('ABSOLUTE', xyz.outputs['X']), gen)
dek = N('ShaderNodeVertexColor'); dek.layer_name = 'Dek'; sep = N('ShaderNodeSeparateColor'); nt.links.new(dek.outputs['Color'], sep.inputs[0])
maske = isl('MULTIPLY', isl('MULTIPLY', isl('MULTIPLY', ust, on), ic), sep.outputs[0])
karis = N('ShaderNodeMix'); karis.data_type = 'RGBA'; nt.links.new(maske, karis.inputs['Factor'])
nt.links.new(cn.outputs['Color'], karis.inputs[6]); karis.inputs[7].default_value = lin(RENK['ten'])
nt.links.new(karis.outputs[2], bsdf.inputs['Base Color'])
govde.data.materials.clear(); govde.data.materials.append(mat)
renk_img = bpy.data.images.new('kadin_renk', DOKU, DOKU); ao_img = bpy.data.images.new('kadin_ao', DOKU, DOKU)
tex = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tex
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
bk = sc.render.bake; bk.margin = 6; bk.use_selected_to_active = False
for o in bpy.context.view_layer.objects: o.select_set(False)
govde.select_set(True); bpy.context.view_layer.objects.active = govde
tex.image = renk_img; sc.cycles.samples = 1
bk.use_pass_direct = False; bk.use_pass_indirect = False; bk.use_pass_color = True
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'})
tex.image = ao_img; sc.cycles.samples = 48
bpy.ops.object.bake(type='AO')
import numpy as np
r = np.empty(DOKU * DOKU * 4, np.float32); renk_img.pixels.foreach_get(r)
a = np.empty(DOKU * DOKU * 4, np.float32); ao_img.pixels.foreach_get(a)
r = r.reshape(-1, 4); a = a.reshape(-1, 4)[:, :1]
r[:, :3] *= 0.6 + 0.4 * a # oyuncak gibi yumuşak gölge: kıvrımlar biraz koyulaşır
renk_img.pixels.foreach_set(r.ravel()); renk_img.pack()
tex.image = renk_img; nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
for n in [n for n in nt.nodes if n.type not in ('BSDF_PRINCIPLED', 'OUTPUT_MATERIAL', 'TEX_IMAGE')]: nt.nodes.remove(n)
for ad in ('Renk', 'Dek'): govde.data.color_attributes.remove(govde.data.color_attributes[ad]) # köşe rengi kalırsa oyunda dokuyla çarpılır
bpy.data.images.remove(ao_img)

# --- iskelete bağla ve aktar
govde.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_NAME')
print('ağırlıksız köşe:', sum(1 for v in govde.data.vertices if not v.groups))
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', export_skins=True, export_animations=False,
                          export_image_format='JPEG', export_jpeg_quality=88, export_yup=True)
print('yazıldı:', CIKTI)
