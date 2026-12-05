# Découpe la planche B46 (oiseaux qui battent des ailes). Gemini a fait 4 colonnes x 3 lignes :
# ligne 1 = corbeau (4 poses), ligne 2 = mélange (ignorée), ligne 3 = oie (4 poses).
# Détourage par composantes connexes (les ailes dépassent parfois de la case), puis les 4 poses d'un oiseau
# sont posées sur un canvas commun, alignées sur le centre de masse du corps (les ailes battent autour).
import os, json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
SRC=os.path.join(ROOT,'assets','planches-sources');OUT=os.path.join(ROOT,'assets','mini-jeux')
LIGNES={0:'corbeau',2:'oie'}
def main():
    idx=json.load(open(os.path.join(OUT,'index.json')))
    im=Image.open(os.path.join(SRC,'B46.jpg')).convert('RGB');a=np.array(im).astype(int);H,W=a.shape[:2]
    blanc=a.min(axis=2)>=225
    fg=ndi.binary_opening(~blanc,iterations=1)
    lab,n=ndi.label(fg);aires=ndi.sum(fg,lab,range(1,n+1))
    blobs=[]
    for i in range(1,n+1):
        if aires[i-1]<4000:continue
        ys,xs=np.where(lab==i);blobs.append((i,ys.mean(),xs.mean()))
    par={}
    for i,cy,cx in blobs:
        l=min(2,int(cy/(H/3)));c=min(3,int(cx/(W/4)));par[(l,c)]=i
    for l,nom in LIGNES.items():
        fr=[]
        for c in range(4):
            i=par[(l,c)];m=ndi.binary_fill_holes(lab==i)
            al=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)))
            ys,xs=np.where(m);fr.append((np.dstack([np.array(im),al]).astype('uint8'),ys.min(),ys.max(),xs.min(),xs.max(),ys.mean(),xs.mean()))
        up=int(max(f[6-1]-f[1] for f in fr))+6;dn=int(max(f[2]-f[5] for f in fr))+6
        le=int(max(f[6]-f[3] for f in fr))+6;ri=int(max(f[4]-f[6] for f in fr))+6
        cw,ch=le+ri,up+dn
        for k,f in enumerate(fr):
            out=Image.new('RGBA',(cw,ch),(0,0,0,0))
            arr=f[0];crop=Image.fromarray(arr,'RGBA').crop((f[3],f[1],f[4]+1,f[2]+1))
            out.paste(crop,(int(le-(f[6]-f[3])),int(up-(f[5]-f[1]))),crop)
            fn=f'B46_{nom}{k+1}.png';out.save(os.path.join(OUT,fn),optimize=True)
            idx[f'B46_{nom}{k+1}']={'f':fn,'w':int(cw),'h':int(ch)}
        print(nom,cw,ch)
    json.dump(idx,open(os.path.join(OUT,'index.json'),'w'),indent=1)
main()
