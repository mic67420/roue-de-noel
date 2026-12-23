# Prépare assets/mini-jeux.json : les images des mini-jeux, allégées (palette 256 couleurs + transparence), en base64.
# Ajouter une planche à EMBARQUE pour l'intégrer dans le jeu au prochain `npm run build`.
import os, io, json, base64, glob
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets', 'mini-jeux')
EMBARQUE = ['B1_*', 'B2_*', 'B8_eclair_epais', 'B8_pere_*', 'B9_meteo_*', 'B9_expl*', 'B9_cratere', 'B9_debris', 'B7_*', 'B6_coeur_plein', 'B6_coeur_vide', 'B6_etoile_score', 'B6_doigt', 'B6_nuage', 'B3_lutin', 'B3_boule_neige', 'B3_eclaboussure_neige', 'B3_tas_neige', 'B4_lutin_*', 'B4_trou_neige', 'B10_*', 'B11_*', 'B12_*', 'B13_*', 'B14_*', 'B15_*', 'B16_*', 'B17_*', 'B18_*', 'B19_*', 'B20_*', 'B21_*', 'B22_*', 'B23_*', 'B30_*', 'B31_*', 'B32_*', 'B33_*', 'B35_*', 'B36_*', 'B39_*', 'B40_*', 'B41_*', 'B43_*', 'B44_*', 'B42_*', 'B45_*', 'B46_*', 'B47_*']
out = {}
for motif in EMBARQUE:
    for f in sorted(glob.glob(os.path.join(SRC, motif + '.png'))):
        k = os.path.basename(f)[:-4]
        im = Image.open(f).convert('RGBA')
        q = im.quantize(colors=255, method=Image.FASTOCTREE, dither=Image.NONE)
        buf = io.BytesIO(); q.save(buf, 'PNG', optimize=True)
        out[k] = {'u': 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': im.width, 'h': im.height}
fb = Image.open(os.path.join(ROOT, 'assets', 'planches-sources', 'fond_catapulte.jpg')).convert('RGB')
buf = io.BytesIO(); fb.save(buf, 'JPEG', quality=80, optimize=True)
out['fond_catapulte'] = {'u': 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': fb.width, 'h': fb.height}
for n in range(6):
    fr = Image.open(os.path.join(ROOT, 'assets', 'planches-sources', 'B%d.jpg' % (24 + n))).convert('RGB')
    fr = fr.resize((1280, 720), Image.LANCZOS)
    buf = io.BytesIO(); fr.save(buf, 'JPEG', quality=72, optimize=True)
    out['fond_run%d' % (n + 1)] = {'u': 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': 1280, 'h': 720}

# textures du décor 3D (planche B34 : 12 carrés)
import numpy as np
tb = Image.open(os.path.join(ROOT, 'assets', 'planches-sources', 'B34.jpg')).convert('RGB')
a = np.array(tb).astype(int); nonw = (a.sum(axis=2) < 740)
def runs(v):
    r = []; st = None
    for i, x in enumerate(v):
        if x and st is None: st = i
        if not x and st is not None:
            if i - st > 100: r.append((st, i))
            st = None
    if st is not None and len(v) - st > 100: r.append((st, len(v)))
    return r
cols = runs(nonw.mean(axis=0) > .1); rows = runs(nonw.mean(axis=1) > .1)
TEX = ['pierre','rocher','pin','boisvieux','ecorce','glace1','glace2','poudre','givre','corde','cane','fer']
assert len(cols) == 4 and len(rows) == 3, (cols, rows)
for k, nm in enumerate(TEX):
    (x0, x1), (y0, y1) = cols[k % 4], rows[k // 4]
    t = tb.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)).resize((256, 256), Image.LANCZOS)
    buf = io.BytesIO(); t.save(buf, 'JPEG', quality=82, optimize=True)
    out['tex_' + nm] = {'u': 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': 256, 'h': 256}
# v3.195 : plateaux des casse-têtes (assets/casse-tetes/cN_*.jpg, vus de dessus, fournis par Mic) : clé = nom du fichier sans extension
import glob
for _f in sorted(glob.glob(os.path.join(ROOT, 'assets', 'casse-tetes', 'c*.jpg'))):
    _im = Image.open(_f).convert('RGB')
    if _im.width > 1400: _im = _im.resize((1400, round(_im.height * 1400 / _im.width)), Image.LANCZOS)
    buf = io.BytesIO(); _im.save(buf, 'JPEG', quality=82, optimize=True)
    out[os.path.splitext(os.path.basename(_f))[0]] = {'u': 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': _im.width, 'h': _im.height}
# v3.137 (+ v3.233) : images devenues inutiles (anciens jeux : lutins, bonhomme, course du renne, traîneau 2D, textures 3D…) : retirées du fichier final
RETIRES = ["B1_cadeau_rouge", "B1_etoile_doree", "B7_pingouin_marche2", "B7_renne_marche2", "B6_etoile_score", "B20_boule_vol", "B35_t1", "B35_t4", "c5_cage", "c5_manivelle", "c5_decor", "c6_decor", "B39_c1b", "B39_c2b", "B39_c3b", "B39_c4b", "B1_panneau", "B1_tas_neige", "B1_traineau_droit", "B1_traineau_droite", "B1_traineau_gauche", "B2_charbon", "B2_glacon", "B2_pierre", "B7_bebe_renne", "B7_pingouin_face", "B7_renne_debout", "B7_renne_face", "B6_coeur_plein", "B6_coeur_vide", "B3_lutin", "B3_boule_neige", "B3_eclaboussure_neige", "B3_tas_neige", "B4_lutin_debout", "B4_lutin_dore", "B4_lutin_rouge", "B4_lutin_sort", "B4_lutin_touche", "B4_trou_neige", "B10_bonnet", "B10_boule_bas", "B10_boule_milieu", "B10_boule_tete", "B10_bouton", "B10_branche", "B10_carotte", "B10_charbon", "B10_echarpe", "B10_haut_de_forme", "B10_moufle", "B10_noeud", "B20_base", "B20_bras", "B20_cata_tendue", "B21_cadeau_gros", "B21_cloche", "B21_etoile", "B21_ruban", "B21_sapin", "B22_renne_atterrit", "B22_renne_bas", "B22_renne_c1", "B22_renne_c2", "B22_renne_c3", "B22_renne_c4", "B22_renne_c5", "B22_renne_c6", "B22_renne_content", "B22_renne_saut1", "B22_renne_saut2", "B22_renne_touche", "B23_bonhomme", "B23_branche", "B23_cadeau_or", "B23_corbeau1", "B23_corbeau2", "B23_guirlande", "B23_rocher", "B23_sapin", "B23_sapins3", "B23_souche", "B23_tas_grand", "B23_tas_petit", "B32_arche_glace", "B32_banderole", "B32_branche_sapin", "B32_cerf_volant", "B32_chouette", "B32_corbeau", "B32_oie", "B32_pancarte", "B32_passerelle", "B32_pont_pierre", "B32_portique", "B32_tronc", "B33_g_debut1", "B33_g_debut2", "B33_g_debut3", "B33_g_debut4", "B33_g_neige", "B33_g_plat1", "B33_g_plat3", "B33_g_plat4", "B33_g_sortie1", "B33_g_sortie2", "B33_g_sortie3", "B33_g_sortie4", "B35_l1", "B35_l2", "B35_l3", "B35_l4", "B35_r1", "B35_r2", "B35_r3", "B35_r4", "B35_t2", "B35_t3", "B40_prep", "tex_pierre", "tex_rocher", "tex_pin", "tex_boisvieux", "tex_ecorce", "tex_glace1", "tex_glace2", "tex_poudre", "tex_givre", "tex_corde", "tex_cane", "tex_fer"]
for _k in RETIRES:
    out.pop(_k, None)
json.dump(out, open(os.path.join(ROOT, 'assets', 'mini-jeux.json'), 'w'))
print(len(out), 'images,', round(os.path.getsize(os.path.join(ROOT, 'assets', 'mini-jeux.json')) / 1024), 'Ko')

