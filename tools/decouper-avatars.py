# v3.236 : découpe les 4 planches Gemini (4 colonnes x 3 lignes, fond blanc) en 48 PNG détourés 256x256.
# Usage : python3 tools/decouper-avatars.py   (lit assets/avatars-v3236/src/planche1..4.jpg, écrit assets/avatars-v3236/png/AV_*.png)
import os, sys, json
import numpy as np, cv2
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
D = os.path.join(ROOT, 'assets', 'avatars-v3236')
NOMS = [
 [('pingo','DJ Pingo'),('tentacule','Monsieur Tentacule'),('yeti','Yéti Câlin'),('cactus','Cactus Rock'),
  ('cornichon','Sir Cornichon'),('flamant','Flamant Fashion'),('hamster','Capitaine Hamster'),('robotcarton','Robot Carton'),
  ('champi','Champi Dodo'),('morse','Morse Moustache'),('banane','Banane Pirate'),('fantome','Fantôme Binoclard')],
 [('dragon','Dragon Crache-Feu'),('chatninja','Chat Ninja'),('licorne','Licorne Punk'),('dinotutu','Dino Tutu'),
  ('aubergin','Aubergin le Magicien'),('zorg','Zorg l’Alien'),('chouette','Professeur Chouette'),('raton','Raton Cambrioleur'),
  ('meduse','Méduse Disco'),('lama','Super Lama'),('escargot','Escargot Turbo'),('tomate','Tomate Cowboy')],
 [('grenouille','Grenouille Jongleuse'),('crabe','Crabe Boxeur'),('gorille','Chef Gorille'),('baguette','Monsieur Baguette'),
  ('oignon','Oignon Pleureur'),('yaourt','Yaourt Man'),('girafe','Girafe Col Roulé'),('perroquet','Amiral Perroquet'),
  ('aspi','Aspi Tristounet'),('toast','Toast Œuf'),('nounours','Nounours Dracula'),('momie','Docteur Momie')],
 [('ferraille','Tonton Ferraille'),('trioeil','Zbloub Trois-Yeux'),('demirobot','Bob Moitié-Moitié'),('foudroyant','Papy Foudroyant'),
  ('serpentine','Séverine Serpentine'),('minotaure','Minou Taure'),('cyclope','Gros Œil'),('savant','Professeur Fouillis'),
  ('franken','Frank Recousu'),('pharaon','Toutankha-Moi'),('faucheuse','Fanfan la Faucheuse'),('viking','Bjorn Chope-Bière')]]
OUT = 256; BOX = 244
def detoure(rgb):
    h, w = rgb.shape[:2]
    blanc = (rgb.min(axis=2) >= 232).astype(np.uint8)          # presque blanc
    n, lab = cv2.connectedComponents(blanc, connectivity=4)
    bord = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
    fond = np.isin(lab, [b for b in bord if blanc[np.where(lab == b)[0][0], np.where(lab == b)[1][0]]]).astype(np.uint8)
    fond = cv2.dilate(fond, np.ones((3, 3), np.uint8))          # mange la frange claire
    a = (1 - fond).astype(np.float32)
    a = cv2.GaussianBlur(a, (0, 0), .8)
    return np.clip(a * 255 * 1.15 - 20, 0, 255).astype(np.uint8)
def main():
    meta = {}
    for p in range(len(NOMS)):
        im = cv2.cvtColor(cv2.imread(os.path.join(D, 'src', 'planche%d.jpg' % (p + 1))), cv2.COLOR_BGR2RGB)
        if p == 3: im[556:559, 916:1126] = (45, 45, 45)   # la blouse blanche du professeur est ouverte vers le bas : on ferme le bas par un trait sombre pour que le détourage ne la mange pas
        H, W = im.shape[:2]; cw, ch = W // 4, H // 3
        alpha = detoure(im)
        # composantes (réunies par une dilatation) -> chaque morceau va à la case où est son centre
        reun = cv2.dilate((alpha > 40).astype(np.uint8), np.ones((25, 25), np.uint8))
        n, lab, st, cen = cv2.connectedComponentsWithStats(reun, connectivity=8)
        case = np.full(lab.shape, -1, np.int32)
        for k in range(1, n):
            if st[k, cv2.CC_STAT_AREA] < 400: continue
            cx, cy = cen[k]; case[lab == k] = int(cy // ch) * 4 + int(cx // cw)
        for i, (slug, nom) in enumerate(NOMS[p]):
            m = (case == i) & (alpha > 0)
            ys, xs = np.where(alpha * m > 8)
            if len(xs) == 0: sys.exit('case vide : planche %d n°%d' % (p + 1, i + 1))
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            rgba = np.dstack([im, (alpha * m).astype(np.uint8)])[y0:y1, x0:x1]
            pil = Image.fromarray(rgba, 'RGBA')
            s = BOX / max(pil.width, pil.height)
            pil = pil.resize((max(1, round(pil.width * s)), max(1, round(pil.height * s))), Image.LANCZOS)
            cv = Image.new('RGBA', (OUT, OUT), (0, 0, 0, 0))
            cv.paste(pil, ((OUT - pil.width) // 2, OUT - 6 - pil.height if pil.height < BOX - 30 else (OUT - pil.height) // 2), pil)
            cv.save(os.path.join(D, 'png', 'AV_%s.png' % slug))
            meta['AV_' + slug] = nom
    json.dump(meta, open(os.path.join(D, 'noms.json'), 'w'), ensure_ascii=False, indent=1)
    print('OK', len(meta), 'personnages')
main()
