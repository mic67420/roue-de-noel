/* ---- La grande traversée en WebGL (v3.188) : tout est en 3D, beaucoup de polygones ----
   Les règles (mjtNew / mjtUpdate / collisions) restent celles de 2-minijeu-traversee.js ; seul le dessin change.
   Monde : X = colonnes depuis le centre (colonne 3), Y = hauteur, Z = rangées devant le Père Noël (z=0 : sa rangée).
   Véhicules, maisons, sapins… = maillages lisses construits une seule fois (cache), roues qui tournent, ombres posées.
   Le contexte WebGL et le programme des sprites (Père Noël) sont ceux de la luge (mjglInit). */
const MJT_HS=.3;                                  // hauteur des plateaux (rangées sûres)
const MJT_CIEL={0:['#7f9fd6','#dfe9fb'],1:['#8fb4dd','#e3eddc'],2:['#8c93b5','#dcd8e2'],3:['#4f6aa8','#e4ecf8'],4:['#8e8878','#cbbfa6'],5:['#7fa0c8','#d6e0ee'],6:['#9ab0cc','#e2e6ec']};
const MJT_BRUME={0:'#dfe9fb',1:'#dfe9d4',2:'#d6d3dc',3:'#e1e9f6',4:'#c9bda4',5:'#d3dcea',6:'#dde2ea'};
const MJT_VAR={};
const mjtVi=k=>{const P=MJT_VAR[k];return P?Math.floor(Math.random()*P.length):0};   // couleur tirée au hasard pour un véhicule
(function(){
  const VOIT=['#d8352f','#2c5cc2','#f3c21a','#2f8a45','#f4f4f0','#23252b','#e0762a','#7a3fb0','#8a95a3'].map(c=>[c]);
  ['B36_voiture_rouge','B36_berline_bleue','B36_sport_jaune','B36_break_vert'].forEach(k=>{MJT_VAR[k]=VOIT});
  MJT_VAR['B36_camionnette']=[['#f4f4f0','#f07d1a'],['#f4f4f0','#2c5cc2'],['#2c5cc2','#f4f4f0'],['#d8352f','#f4f4f0'],['#f3c21a','#23252b'],['#2f8a45','#f4f4f0'],['#8a95a3','#d8352f']];
  MJT_VAR['B36_camion_bache']=[['#c8252b','#d9d4c4'],['#2c5cc2','#e8e8e8'],['#2f8a45','#d9d4c4'],['#e0762a','#c9d6e8'],['#23252b','#d9d4c4'],['#f3c21a','#e8e8e8']];
  MJT_VAR['B36_citerne']=[['#3a7bd8','#2d63c4'],['#d8352f','#a82020'],['#f4f4f0','#2c5cc2'],['#2f8a45','#236a35'],['#f3c21a','#d19a10'],['#8a95a3','#d8352f']];
  MJT_VAR['B36_demenagement']=[['#3aa05a','#2f8f4a'],['#2c5cc2','#244aa0'],['#d8352f','#a82020'],['#f4f4f0','#c8252b'],['#e0762a','#c05a10'],['#7a3fb0','#5d2f8a']];
  const TR=[['#c8252b','#e8e8e8'],['#2f8a35','#f1c40f'],['#2c5cc2','#e8e8e8'],['#e0762a','#23252b'],['#f3c21a','#23252b'],['#f4f4f0','#c8252b']];
  MJT_VAR['B36_tracteur_rouge']=TR;MJT_VAR['B36_tracteur_vert']=TR;
  MJT_VAR['B36_bus']=[['#d8352f','#f4f4f0'],['#2c5cc2','#f4f4f0'],['#f3c21a','#23252b'],['#2f8a45','#f4f4f0'],['#f4f4f0','#2c5cc2'],['#e0762a','#f4f4f0']];
  MJT_VAR['B36_benne']=[['#f3c21a'],['#e0762a'],['#2f8a45'],['#2c5cc2'],['#d8352f'],['#8a95a3']];
})();
/* ---------- constructeur de maillages lisses (sommet = x y z · nx ny nz · r g b · brillance) ---------- */
const tgV3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],tgCR=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const tgNZ=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const tgC=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const tgSg=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
const tgM=()=>({v:[]});
let TGQ=1;   // facteur de finesse des véhicules (1 = plein, <1 = allégé pour les véhicules lointains)
const TGK={GL:tgC('#22344a'),TY:tgC('#171717'),CH:tgC('#d2d9e0'),BL:tgC('#1c1c20'),LAMP:tgC('#fff2c2'),RED:tgC('#d01818'),W:tgC('#f4f6f8')};
function tgGrid(m,P,col,spec,open){          // P[i][j] : anneaux × points ; normales lissées ; col = couleur ou fonction (i,j,p) ; open = grille ouverte (pas de raccord j→0)
  const R=P.length,S=P[0].length,N=[],W=open?S-1:S;
  for(let i=0;i<R;i++){N[i]=[];for(let j=0;j<S;j++){
    const a=P[Math.min(R-1,i+1)][j],b=P[Math.max(0,i-1)][j],c=P[i][open?Math.min(S-1,j+1):(j+1)%S],d=P[i][open?Math.max(0,j-1):(j+S-1)%S];N[i][j]=tgNZ(tgCR(tgV3(a,b),tgV3(c,d)))}}
  const f=typeof col==='function';
  const push=(i,j)=>{const p=P[i][j],n=N[i][j],c=f?col(i,j,p):col;m.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],spec)};
  for(let i=0;i<R-1;i++)for(let j=0;j<W;j++){const j2=(j+1)%S;push(i,j);push(i+1,j);push(i+1,j2);push(i,j);push(i+1,j2);push(i,j2)}
}
function tgBody(m,st,col,spec,seg){          // carrosserie : stations {x,w,y0,y1,e} → anneaux en superellipse (e = rondeur)
  seg=Math.max(10,Math.round((seg||40)*TGQ));
  const P=st.map(s=>{const r=[];for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2,c=Math.cos(t),sn=Math.sin(t),e=2/(s.e||2.6);
    r.push([s.x,(s.y0+s.y1)/2+(s.y1-s.y0)/2*tgSg(sn,e),s.w*tgSg(c,e)+(s.z||0)])}return r});
  const a=st[0],b=st[st.length-1];
  tgGrid(m,[P[0].map(p=>[p[0],(a.y0+a.y1)/2,a.z||0]),...P,P[P.length-1].map(p=>[p[0],(b.y0+b.y1)/2,b.z||0])],col,spec);
}
function tgBox(m,x0,y0,z0,x1,y1,z1,col,spec){
  spec=spec==null?.1:spec;
  if(TGQ<.5){const a=x1-x0,b=y1-y0,c=z1-z0;if(Math.max(a*b,a*c,b*c)<.05)return}   // véhicule lointain : on laisse les petits détails
  const f=(a,b,c,d)=>{const n=tgNZ(tgCR(tgV3(b,a),tgV3(d,a)));[a,b,c,a,c,d].forEach(p=>m.v.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0],col[1],col[2],spec))};
  f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]);f([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]);
  f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]);f([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]);
  f([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]);f([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);
}
function tgSphere(m,cx,cy,cz,rx,ry,rz,col,spec,seg){
  seg=Math.max(4,Math.round((seg||14)*(TGQ<.5?.65:1)));const P=[];for(let i=0;i<=seg;i++){const a=i/seg*Math.PI,r=[];for(let j=0;j<seg*2;j++){const t=j/(seg*2)*Math.PI*2;r.push([cx+rx*Math.sin(a)*Math.cos(t),cy+ry*Math.cos(a),cz+rz*Math.sin(a)*Math.sin(t)])}P.push(r)}
  tgGrid(m,P,col,spec==null?.2:spec);
}
function tgCyl(m,cx,cy,cz,r,h,col,spec,seg,r2){   // cylindre / cône tronqué vertical, avec dessus
  seg=seg||20;r2=r2==null?r:r2;const P=[[],[]];
  [[0,r],[1,r2]].forEach(([i,rr])=>{for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2;P[i].push([cx+rr*Math.cos(t),cy+h*i,cz+rr*Math.sin(t)])}});
  tgGrid(m,P,col,spec==null?.1:spec);
  if(r2>0)tgGrid(m,[P[1],P[1].map(()=>[cx,cy+h,cz])],col,spec==null?.1:spec);
}
function tgCylX(m,x0,x1,cy,cz,r,col,spec,seg){   // cylindre couché le long de X
  seg=seg||20;const P=[[],[]];[x0,x1].forEach((x,i)=>{for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2;P[i].push([x,cy+r*Math.sin(t),cz+r*Math.cos(t)])}});
  tgGrid(m,P,col,spec==null?.3:spec);tgGrid(m,[P[0].map(()=>[x0,cy,cz]),P[0]],col,spec);tgGrid(m,[P[1],P[1].map(()=>[x1,cy,cz])],col,spec);
}
function tgLathe(m,prof,col,spec,seg){        // profil [[rayon, décalage z]] tourné autour de l'axe z (roue)
  seg=seg||40;
  const P=prof.map(([r,o])=>{const row=[];for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2;row.push([r*Math.cos(t),r*Math.sin(t),o])}return row});
  tgGrid(m,P,col,spec);
}
function tgMove(m,from,dx,dy,dz,sx,sy,sz){for(let i=from*10;i<m.v.length;i+=10){m.v[i]=m.v[i]*(sx||1)+dx;m.v[i+1]=m.v[i+1]*(sy||sx||1)+dy;m.v[i+2]=m.v[i+2]*(sz||sx||1)+dz}}
function tgRotY(m,from,a){const c=Math.cos(a),s=Math.sin(a);for(let i=from*10;i<m.v.length;i+=10){const x=m.v[i],z=m.v[i+2];m.v[i]=x*c+z*s;m.v[i+2]=-x*s+z*c;const nx=m.v[i+3],nz=m.v[i+5];m.v[i+3]=nx*c+nz*s;m.v[i+5]=-nx*s+nz*c}}
function tgAdd(m,o,dx,dy,dz,sc,rot,sz){const from=m.v.length/10;for(let i=0;i<o.v.length;i++)m.v.push(o.v[i]);if(rot)tgRotY(m,from,rot);tgMove(m,from,dx||0,dy||0,dz||0,sc||1,sc||1,(sc||1)*(sz||1))}
/* roue : pneu arrondi à flancs, jante chromée à 5 branches, moyeu, boulons — un maillage réutilisé (côté ±) */
const TGW={};
function tgWheel(r,w,side){
  const key=r.toFixed(3)+'|'+w.toFixed(3)+'|'+side+'|'+TGQ;if(TGW[key])return TGW[key];
  const m=tgM(),hi=TGQ>.5,sg=hi?20:9;
  tgLathe(m,[[r*.6,-w*.5],[r*.9,-w*.5],[r,-w*.22],[r,w*.22],[r*.9,w*.5],[r*.6,w*.5]],TGK.TY,.15,sg);   // pneu
  const zf=side*w*.5,rim=tgC('#b9c1c9');
  const P=[[0,.0],[r*.6,.0]].map(([rr,o])=>{const row=[];for(let j=0;j<sg;j++){const t=j/sg*Math.PI*2;row.push([rr*Math.cos(t),rr*Math.sin(t),zf+side*.002])}return row});tgGrid(m,P,rim,.85);
  if(hi){for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.3,c=Math.cos(a),s=Math.sin(a),pp=[[],[]];
    for(let i=0;i<2;i++){const d=i?r*.58:r*.12,hw=i?.055*r:.04*r;pp[i]=[[c*d-s*hw,s*d+c*hw,zf+side*.012],[c*d+s*hw,s*d-c*hw,zf+side*.012],[c*d+s*hw,s*d-c*hw,zf+side*.05*w+side*.02*r],[c*d-s*hw,s*d+c*hw,zf+side*.05*w+side*.02*r]]}
    tgGrid(m,pp,tgC('#eef2f6'),.95)}
    tgLathe(m,[[0,zf+side*.04*r],[r*.13,zf+side*.04*r],[r*.13,zf]],tgC('#e9edf1'),.95,12)}
  return TGW[key]=m;
}
/* ---------- VÉHICULES (v3.190 : vraies proportions, UNITÉ = 1 mètre ; x = avant du véhicule, y = haut, z = côté) ---------- */
function tgDisc(m,cx,cy,z,r,col,spec,seg,ry){ry=ry==null?r:ry;seg=seg||16;const ring=[],ctr=[];for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2;ring.push([cx+r*Math.cos(t),cy+ry*Math.sin(t),z]);ctr.push([cx,cy,z])}tgGrid(m,[ctr,ring],col,spec)}
const tgDK=tgC('#101114'),tgCHR=tgC('#c9d0d8'),tgLP=tgC('#fff6d8'),tgTL=tgC('#c8141c'),tgAMB=tgC('#ffb020'),tgPL=tgC('#f2f2ee');
const tgDarker=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
// passage de roue : disque sombre de chaque côté (la roue s'y loge)
function tgArch(m,x,r,Wd,s,ry){tgDisc(m,x,r,s*(Wd+.012),r+.1,tgDK,.1,18,ry||r+.1)}
/* ----- voitures : 'hatch' | 'sedan' | 'sport' | 'break' | 'taxi' | 'police' ----- */
const TGCAR={
  hatch:{L:3.95,Wd:.86,belt:.93,roof:1.52,xWF:.78,xRF:.12,xRR:-1.45,xWR:-1.88,hoodY:.86,noseY:.76,trunkY:.93,wb:2.45,r:.31,clr:.16},
  sedan:{L:4.75,Wd:.9,belt:.95,roof:1.46,xWF:.98,xRF:.4,xRR:-.85,xWR:-1.45,hoodY:.9,noseY:.8,trunkY:.99,wb:2.8,r:.33,clr:.17},
  sport:{L:4.45,Wd:.96,belt:.82,roof:1.22,xWF:.5,xRF:-.1,xRR:-.85,xWR:-1.25,hoodY:.74,noseY:.58,trunkY:.88,wb:2.6,r:.34,clr:.12},
  break:{L:4.85,Wd:.9,belt:.97,roof:1.5,xWF:1.0,xRF:.45,xRR:-1.95,xWR:-2.3,hoodY:.9,noseY:.8,trunkY:.97,wb:2.85,r:.33,clr:.18}
};
function tgCar(o){
  const kd=o.kind==='taxi'||o.kind==='police'?'sedan':o.kind,P=TGCAR[kd],m=tgM(),C=tgC(o.c),wh=[],hl=P.L/2,Wd=P.Wd,belt=P.belt,roof=P.roof,r=P.r,clr=P.clr;
  const e=4.4,st=[
    {x:-hl,w:Wd*.78,y0:.3,y1:P.trunkY-.3,e},{x:-hl+.07,w:Wd*.93,y0:.24,y1:P.trunkY-.08,e},{x:-hl+.4,w:Wd,y0:clr,y1:P.trunkY,e},
    {x:P.xWR,w:Wd,y0:clr,y1:belt,e},{x:0,w:Wd,y0:clr,y1:belt+.01,e},{x:P.xWF,w:Wd,y0:clr,y1:P.hoodY,e},
    {x:hl-.65,w:Wd,y0:clr,y1:P.hoodY-.06,e},{x:hl-.12,w:Wd*.95,y0:clr+.04,y1:P.noseY,e},{x:hl,w:Wd*.82,y0:.3,y1:P.noseY-.2,e}];
  tgBody(m,st,(i,j,p)=>p[1]<.27?TGK.BL:C,.85,44);
  const cab=[{x:P.xWR,w:Wd*.86,y0:belt-.12,y1:belt+.02,e:3},{x:P.xRR,w:Wd*.84,y0:belt-.12,y1:roof-.08,e:3},{x:P.xRR+.25,w:Wd*.85,y0:belt-.12,y1:roof-.07,e:3.2},
    {x:P.xRF-.2,w:Wd*.85,y0:belt-.12,y1:roof-.07,e:3.2},{x:P.xRF,w:Wd*.84,y0:belt-.12,y1:roof-.08,e:3},{x:P.xWF,w:Wd*.88,y0:belt-.12,y1:belt+.02,e:3}];
  tgBody(m,cab,TGK.GL,.95,36);
  tgBody(m,[{x:P.xRR-.05,w:Wd*.8,y0:roof-.12,y1:roof-.06,e:3},{x:P.xRR+.25,w:Wd*.86,y0:roof-.1,y1:roof,e:3.4},{x:P.xRF-.2,w:Wd*.86,y0:roof-.1,y1:roof,e:3.4},{x:P.xRF+.05,w:Wd*.8,y0:roof-.12,y1:roof-.06,e:3}],C,.9,30);   // toit
  for(const s of[-1,1]){
    // montants et portières
    tgBox(m,(P.xRF+P.xRR)/2-.05,belt+.0,s*(Wd*.86-.01),(P.xRF+P.xRR)/2+.05,roof-.1,s*(Wd*.86+.03),C,.8);   // montant central
    tgBox(m,P.xWF-.9,.34,s*(Wd+.004),P.xWF-.86,belt-.02,s*(Wd+.012),tgDK,.1);                       // joint de portière avant
    tgBox(m,(P.xWF+P.xWR)/2-.02,.34,s*(Wd+.004),(P.xWF+P.xWR)/2+.02,belt-.02,s*(Wd+.012),tgDK,.1);  // joint milieu
    tgBox(m,P.xWR+.35,.34,s*(Wd+.004),P.xWR+.39,belt-.02,s*(Wd+.012),tgDK,.1);                       // joint arrière
    tgBox(m,P.xWF-.78,belt-.08,s*(Wd+.004),P.xWF-.5,belt-.05,s*(Wd+.03),tgCHR,.9);                   // poignées
    tgBox(m,P.xWR+.55,belt-.08,s*(Wd+.004),P.xWR+.83,belt-.05,s*(Wd+.03),tgCHR,.9);
    tgBox(m,P.xWF-1.3,.2,s*(Wd+.004),P.xWR+.3,.3,s*(Wd+.03),TGK.BL,.2);                             // bas de caisse
    tgBox(m,P.xWF-.02,belt+.12,s*(Wd*.86+.02),P.xWF+.12,belt+.2,s*(Wd+.12),C,.8);tgBox(m,P.xWF-.01,belt+.1,s*(Wd*.86),P.xWF+.05,belt+.14,s*(Wd+.02),C,.8);   // rétroviseurs
    tgBox(m,hl-.1,P.noseY-.26,s*Wd*.5,hl+.02,P.noseY-.08,s*Wd*.93,TGK.LAMP,.99);                    // phares
    tgBox(m,-hl-.02,P.trunkY-.32,s*Wd*.55,-hl+.09,P.trunkY-.12,s*Wd*.96,tgTL,.97);                  // feux arrière
    tgArch(m,P.wb/2,r,Wd,s);tgArch(m,-P.wb/2,r,Wd,s);
    wh.push([P.wb/2,r,s*(Wd-.13),r,.26,s],[-P.wb/2,r,s*(Wd-.13),r,.26,s]);}
  tgBox(m,hl-.05,.32,-Wd*.38,hl+.03,P.noseY-.26,Wd*.38,tgDK,.2);                                       // calandre
  for(let k=0;k<4;k++)tgBox(m,hl-.04,.34+k*.07,-Wd*.36,hl+.04,.37+k*.07,Wd*.36,tgCHR,.8);
  tgBox(m,hl-.1,.2,-Wd*.86,hl+.06,.32,Wd*.86,tgDarker(C,.45),.4);tgBox(m,-hl-.06,.2,-Wd*.86,-hl+.1,.32,Wd*.86,tgDarker(C,.45),.4);   // pare-chocs
  tgBox(m,hl-.02,.22,-Wd*.3,hl+.07,.3,Wd*.3,tgPL,.4);tgBox(m,-hl-.05,P.trunkY-.34,-Wd*.2,-hl+.05,P.trunkY-.26,Wd*.2,tgPL,.4);   // plaques
  tgBox(m,-hl+.2,clr+.02,-Wd*.8,hl-.2,clr+.16,Wd*.8,tgDK,.1);                                            // dessous
  tgBox(m,-hl+.04,.17,Wd*.3,-hl+.2,.22,Wd*.38,TGK.CH,.9);                                                 // échappement
  if(kd==='break'){for(const s of[-1,1])tgBox(m,P.xRR-.1,roof+.01,s*Wd*.66,P.xRF+.3,roof+.07,s*Wd*.72,TGK.BL,.7)}
  if(kd==='sport'){tgBox(m,-hl+.02,P.trunkY+.12,-Wd*.8,-hl+.3,P.trunkY+.17,Wd*.8,C,.8);for(const s of[-1,1])tgBox(m,-hl+.05,P.trunkY,s*Wd*.7,-hl+.25,P.trunkY+.14,s*Wd*.76,TGK.BL,.5);
    tgBox(m,P.xWF+.1,P.hoodY-.02,-Wd*.12,hl-.8,P.hoodY+.02,Wd*.12,TGK.BL,.5)}
  if(o.band){const b=tgC(o.band);for(const s of[-1,1])tgBox(m,P.xWR+.3,.45,s*(Wd+.003),hl-.2,.6,s*(Wd+.014),b,.4);tgBox(m,-Wd*.7,roof-.02,-Wd*.7,-.1,roof,Wd*.7,b,.4)}
  let lt=null;
  if(o.kind==='police'){lt=tgM();tgBox(lt,P.xRF-.2,roof+.04,-Wd*.62,P.xRF+.1,roof+.17,0,tgC('#e02020'),.99);tgBox(lt,P.xRF-.2,roof+.04,0,P.xRF+.1,roof+.17,Wd*.62,tgC('#2060ff'),.99);
    tgBox(m,P.xRF-.25,roof,-Wd*.66,P.xRF+.15,roof+.04,Wd*.66,TGK.BL,.5)}
  if(o.kind==='taxi'){tgBox(m,(P.xRF+P.xRR)/2-.28,roof+.01,-Wd*.3,(P.xRF+P.xRR)/2+.28,roof+.2,Wd*.3,tgC('#fff2a0'),.99);tgBox(m,(P.xRF+P.xRR)/2-.3,roof,-Wd*.32,(P.xRF+P.xRR)/2+.3,roof+.03,Wd*.32,TGK.BL,.5);
    for(const s of[-1,1])for(let k=0;k<8;k++)tgBox(m,P.xWR+.35+k*.22,.62,s*(Wd+.004),P.xWR+.35+(k+.5)*.22,.72,s*(Wd+.014),k%2?tgC('#16171a'):tgC('#f7c41b'),.3)}
  return{m,wh,lt};
}
/* ----- camionnette de livraison ----- */
function tgVan(o){
  const m=tgM(),C=tgC(o.c),B=tgC(o.b||o.c),wh=[],L=5.4,hl=L/2,Wd=.98,r=.36,e=5;
  tgBody(m,[{x:-hl,w:Wd*.9,y0:.3,y1:2.3,e},{x:-hl+.1,w:Wd,y0:.26,y1:2.55,e},{x:-.2,w:Wd,y0:.26,y1:2.6,e},{x:.9,w:Wd,y0:.26,y1:2.55,e},{x:1.35,w:Wd,y0:.26,y1:1.75,e:4},{x:hl-.45,w:Wd,y0:.26,y1:1.0,e:4},{x:hl-.1,w:Wd*.93,y0:.3,y1:.88,e:4},{x:hl,w:Wd*.82,y0:.34,y1:.7,e:4}],(i,j,p)=>p[1]<.4?TGK.BL:C,.8,44);
  tgBox(m,-hl+.1,2.2,-Wd*.97,1.0,2.62,Wd*.97,B,.7);
  {const a=[1.3,1.85,-Wd*.9],b=[1.3,1.85,Wd*.9],c=[2.05,1.15,Wd*.9],d=[2.05,1.15,-Wd*.9];tgGrid(m,[[a,b],[d,c]],TGK.GL,.95,true)}   // pare-brise incliné
  for(const s of[-1,1]){
    tgBox(m,1.0,1.4,s*(Wd+.004),2.0,2.05,s*(Wd+.016),TGK.GL,.95);tgBox(m,1.45,1.4,s*(Wd+.016),1.5,2.05,s*(Wd+.022),C,.8);        // vitre latérale cabine
    tgBox(m,-.1,.5,s*(Wd+.004),.0,2.45,s*(Wd+.012),tgDK,.1);tgBox(m,-1.9,.5,s*(Wd+.004),-1.86,2.45,s*(Wd+.012),tgDK,.1);          // joints porte coulissante
    tgBox(m,-.4,1.3,s*(Wd+.012),-.25,1.5,s*(Wd+.03),tgCHR,.9);
    tgBox(m,hl-.12,.68,s*Wd*.5,hl+.02,.88,s*Wd*.92,TGK.LAMP,.99);tgBox(m,-hl-.02,.9,s*Wd*.8,-hl+.06,1.45,s*Wd*.97,tgTL,.97);
    tgBox(m,1.78,1.62,s*(Wd+.02),1.9,1.7,s*(Wd+.16),C,.8);tgBox(m,1.82,1.6,s*(Wd+.02),1.9,1.9,s*(Wd+.05),TGK.BL,.5);               // rétroviseurs
    tgArch(m,1.65,r,Wd,s);tgArch(m,-1.5,r,Wd,s);wh.push([1.65,r,s*(Wd-.15),r,.3,s],[-1.5,r,s*(Wd-.15),r,.3,s])}
  tgBox(m,hl-.05,.4,-Wd*.4,hl+.04,.68,Wd*.4,tgDK,.2);tgBox(m,hl-.1,.22,-Wd*.95,hl+.07,.4,Wd*.95,TGK.BL,.3);tgBox(m,-hl-.07,.22,-Wd*.95,-hl+.1,.4,Wd*.95,TGK.BL,.3);
  tgBox(m,-hl-.04,.5,-.02,-hl+.0,2.2,.02,tgDK,.1);tgBox(m,-hl-.01,1.2,-.32,-hl+.03,1.28,-.2,tgCHR,.9);
  tgBox(m,hl-.03,.45,-Wd*.3,hl+.04,.58,Wd*.3,tgPL,.4);tgBox(m,-hl+.2,.2,-Wd*.8,hl-.2,.34,Wd*.8,tgDK,.1);
  tgBox(m,-hl+.2,2.58,-Wd*.7,hl-1.6,2.66,Wd*.7,tgDarker(B,.8),.5);   // bande de toit
  return{m,wh};
}
/* ----- autobus urbain ----- */
function tgBus(o){
  const m=tgM(),C=tgC(o.c),B=tgC(o.b),wh=[],L=11.6,hl=L/2,Wd=1.28,r=.52,e=6;
  tgBody(m,[{x:-hl,w:Wd*.9,y0:.5,y1:3.0,e},{x:-hl+.12,w:Wd,y0:.3,y1:3.2,e},{x:0,w:Wd,y0:.3,y1:3.22,e},{x:hl-.4,w:Wd,y0:.3,y1:3.18,e},{x:hl-.08,w:Wd*.96,y0:.34,y1:3.0,e},{x:hl,w:Wd*.9,y0:.4,y1:2.7,e}],(i,j,p)=>p[1]<.62?TGK.BL:C,.8,50);
  for(const s of[-1,1]){
    tgBox(m,-hl+.2,1.1,s*(Wd+.002),hl-.3,2.75,s*(Wd+.008),B,.6);
    for(let k=0;k<7;k++){const x=-4.9+k*1.35;if(k===2){continue}tgBox(m,x,1.5,s*(Wd+.004),x+1.15,2.62,s*(Wd+.016),TGK.GL,.95)}        // 6 fenêtres
    for(const x of[hl-1.5]){tgBox(m,x-.02,.62,s*(Wd+.004),x+1.2,2.7,s*(Wd+.02),TGK.GL,.95);tgBox(m,x+.55,.62,s*(Wd+.02),x+.6,2.7,s*(Wd+.03),tgDK,.1)}   // porte avant
    tgBox(m,-1.5,.62,s*(Wd+.004),-.2,2.7,s*(Wd+.02),TGK.GL,.95);tgBox(m,-.87,.62,s*(Wd+.02),-.83,2.7,s*(Wd+.03),tgDK,.1);          // porte du milieu
    tgBox(m,-4.9,2.66,s*(Wd+.004),4.0,2.72,s*(Wd+.012),tgDarker(B,.7),.3);
    tgBox(m,hl-.1,.62,s*Wd*.5,hl+.02,.9,s*Wd*.95,TGK.LAMP,.99);tgBox(m,-hl-.02,.8,s*Wd*.8,-hl+.06,1.5,s*Wd*.98,tgTL,.97);
    tgBox(m,hl-1.0,1.85,s*(Wd+.02),hl-.9,2.5,s*(Wd+.2),TGK.BL,.4);tgBox(m,hl-1.02,1.8,s*(Wd+.2),hl-.9,2.5,s*(Wd+.24),tgDarker(C,.6),.6);  // rétroviseurs
    for(const x of[3.55,-3.4,-4.4]){tgArch(m,x,r,Wd,s,r+.12);}
    wh.push([3.55,r,s*(Wd-.2),r,.34,s],[-3.4,r,s*(Wd-.2),r,.34,s])}
  tgBox(m,hl-.01,1.35,-Wd*.92,hl+.03,2.95,Wd*.92,TGK.GL,.95);tgBox(m,hl-.01,2.98,-Wd*.7,hl+.02,3.14,Wd*.7,tgAMB,.99);        // pare-brise + girouette
  tgBox(m,hl-.01,1.2,-.02,hl+.03,2.95,.02,tgDK,.1);
  tgBox(m,hl-.08,.3,-Wd*.97,hl+.08,.56,Wd*.97,TGK.BL,.3);tgBox(m,-hl-.08,.3,-Wd*.97,-hl+.1,.56,Wd*.97,TGK.BL,.3);tgBox(m,hl-.03,.5,-Wd*.3,hl+.05,.68,Wd*.3,tgPL,.4);
  tgBox(m,-3.5,3.2,-Wd*.5,-1.2,3.5,Wd*.5,tgC('#dfe3e7'),.5);tgBox(m,1.2,3.2,-Wd*.4,2.6,3.4,Wd*.4,tgC('#dfe3e7'),.5);   // climatisation de toit
  tgBox(m,-hl+.3,.2,-Wd*.85,hl-.3,.34,Wd*.85,tgDK,.1);
  return{m,wh};
}
/* ----- tracteur ----- */
function tgTractor(o){
  const m=tgM(),C=tgC(o.c),R=tgC(o.b),wh=[],G=TGK.GL;
  tgBody(m,[{x:.7,w:.38,y0:.62,y1:1.22,e:4},{x:1.2,w:.46,y0:.58,y1:1.45,e:4},{x:2.0,w:.46,y0:.58,y1:1.4,e:4},{x:2.3,w:.4,y0:.64,y1:1.2,e:4}],(i,j,p)=>p[1]<.7?TGK.BL:C,.85,34);   // capot
  tgBox(m,2.28,.72,-.34,2.36,1.18,.34,tgDK,.3);for(let k=0;k<6;k++)tgBox(m,2.3,.76+k*.07,-.32,2.38,.79+k*.07,.32,tgCHR,.7);   // calandre
  tgBox(m,-.1,.5,-.34,1.6,.9,.34,tgC('#2a2d32'),.3);                                                                          // châssis / boîte
  tgBody(m,[{x:-.75,w:.62,y0:.95,y1:2.5,e:6},{x:-.7,w:.7,y0:.9,y1:2.62,e:6},{x:.6,w:.7,y0:.9,y1:2.62,e:6},{x:.65,w:.62,y0:.95,y1:2.5,e:6}],(i,j,p)=>p[1]>2.5?C:G,.95,24);   // cabine vitrée
  for(const [x,z] of[[-.74,-.66],[-.74,.66],[.62,-.66],[.62,.66]])tgBox(m,x-.04,.95,z-.04,x+.04,2.55,z+.04,C,.8);        // montants
  tgBox(m,-.85,2.52,-.8,.78,2.66,.8,C,.8);tgBox(m,-.2,2.66,-.3,.3,2.72,.3,TGK.BL,.5);                                          // toit, gyrophare base
  tgBox(m,-.3,1.0,-.35,.1,1.25,.35,tgC('#3a2a22'),.3);                                                                        // siège
  tgCyl(m,1.55,1.4,.22,.04,.8,TGK.BL,.5,10);tgCyl(m,1.55,2.2,.22,.06,.05,tgC('#33373c'),.5,10);                               // échappement
  for(const s of[-1,1]){
    tgBox(m,-.75,.95,s*.62,.6,1.0,s*.8,TGK.BL,.5);                                                                              // marchepied
    tgSphere(m,2.3,.98,s*.3,.06,.08,.1,tgLP,.99,6);tgBox(m,-.8,2.2,s*.7,-.7,2.34,s*.9,tgAMB,.99);
    tgBox(m,-1.0,.62,s*.78,-.25,.68,s*.98,C,.8);tgBox(m,-.9,.9,s*.85,-.3,1.35,s*.95,C,.8);                                        // garde-boue arrière
    wh.push([-.15,.78,s*.95,.78,.46,s],[1.9,.4,s*.58,.4,.26,s])}
  tgBox(m,-1.25,.5,-.4,-.7,.7,.4,TGK.BL,.5);tgBox(m,-1.4,.55,-.05,-.9,.65,.05,TGK.CH,.8);                                       // relevage / attelage
  return{m,wh,rim:R};
}
/* ----- camions : cabine avancée + châssis + caisse selon le type ----- */
function tgTruck(o){
  const m=tgM(),Cc=tgC(o.cab),Cb=tgC(o.box||o.cab),wh=[],kind=o.kind,Wd=1.2,r=.52;
  const LEN={bache:8.6,citerne:9.2,demenag:8.2,benne:7.6,pompier:9.0,neige:8.2}[kind],cx=LEN/2;    // longueur totale ; l'avant du camion est à +x
  const f0=cx-.1,cabX=f0-1.1;                                                                         // avant de la cabine, centre de la cabine
  // cabine
  tgBody(m,[{x:f0,w:Wd*.9,y0:.45,y1:1.7,e:5},{x:f0-.08,w:Wd,y0:.4,y1:2.2,e:5},{x:f0-.9,w:Wd,y0:.4,y1:3.0,e:5},{x:f0-1.9,w:Wd,y0:.4,y1:3.05,e:5},{x:f0-2.15,w:Wd*.95,y0:.4,y1:2.9,e:5}],(i,j,p)=>p[1]<.62?TGK.BL:Cc,.85,40);
  tgBody(m,[{x:f0-.02,w:Wd*.88,y0:1.9,y1:2.55,e:3},{x:f0-.3,w:Wd*.97,y0:1.7,y1:2.85,e:3},{x:f0-.9,w:Wd*.97,y0:1.7,y1:2.88,e:3}],TGK.GL,.95,24);   // vitrage (pare-brise + latérales)
  tgBox(m,f0-.04,.55,-Wd*.7,f0+.04,1.2,Wd*.7,tgCHR,.8);for(let k=0;k<5;k++)tgBox(m,f0-.02,.6+k*.12,-Wd*.66,f0+.06,.64+k*.12,Wd*.66,tgDK,.4);   // calandre
  tgBox(m,f0-.12,.22,-Wd,f0+.08,.5,Wd,TGK.BL,.3);tgBox(m,f0-.04,.38,-Wd*.4,f0+.1,.5,Wd*.4,tgPL,.4);                                                // pare-chocs, plaque
  tgBox(m,f0-1.9,.45,-Wd*.97,f0-.4,.52,Wd*.97,tgDarker(Cc,.7),.4);
  for(const s of[-1,1]){
    tgBox(m,f0-.04,1.05,s*Wd*.74,f0+.06,1.3,s*Wd*.97,TGK.LAMP,.99);
    tgBox(m,f0-1.35,.55,s*(Wd+.003),f0-1.28,2.9,s*(Wd+.012),tgDK,.1);                                      // joint de porte
    tgBox(m,f0-1.25,1.55,s*(Wd+.01),f0-.95,1.62,s*(Wd+.06),tgCHR,.9);                                      // poignée
    tgBox(m,f0-.95,.42,s*(Wd+.002),f0-.25,.52,s*(Wd+.02),TGK.BL,.3);tgBox(m,f0-.9,.62,s*(Wd+.002),f0-.7,.8,s*(Wd+.03),tgDarker(Cc,.7),.4);
    tgBox(m,f0-.14,2.2,s*(Wd+.02),f0-.08,2.35,s*(Wd+.14),tgDK,.2);tgBox(m,f0-.17,1.95,s*(Wd+.12),f0-.05,2.5,s*(Wd+.18),tgDK,.4);   // rétroviseurs
    tgBox(m,f0-1.4,.4,s*(Wd-.22),f0-.1,.55,s*(Wd+.04),TGK.BL,.3);                                         // réservoir
    tgBox(m,f0-1.3,.3,s*(Wd-.5),f0-.9,.5,s*(Wd-.3),tgCHR,.8);
    tgArch(m,f0-.9,r,Wd,s,r+.1);wh.push([f0-.9,r,s*(Wd-.18),r,.32,s]);
  }
  tgBox(m,f0-2.5,.8,-.5,f0-2.0,2.9,.5,TGK.BL,.4);tgBox(m,f0-2.5,.3,-.55,f0-2.2,.5,.55,TGK.BL,.3);          // derrière cabine
  // châssis
  tgBox(m,-cx+.1,.55,-.62,f0-1.9,.78,.62,tgC('#2b2e33'),.3);tgBox(m,-cx+.1,.5,-.9,f0-2.2,.55,.9,tgC('#1e2025'),.3);
  const rx=[-cx+1.3,-cx+2.5];for(const x of rx)for(const s of[-1,1]){wh.push([x,r,s*(Wd-.22),r,.34,s]);tgBox(m,x-.62,.95,s*(Wd-.02),x+.62,1.05,s*(Wd+.16),Cb,.6);tgBox(m,x-.62,.52,s*(Wd+.01),x+.62,.62,s*(Wd+.17),TGK.BL,.3)}
  for(const s of[-1,1]){tgArch(m,rx[0],r,Wd,s,r+.1);tgArch(m,rx[1],r,Wd,s,r+.1);tgBox(m,-cx+.04,.6,s*(Wd*.8),-cx+.08,.9,s*(Wd*.95),tgTL,.97)}
  const bx0=-cx+.05,bx1=f0-2.6;
  if(kind==='bache'||kind==='demenag'){
    const H=kind==='demenag'?3.35:2.95;
    tgBody(m,[{x:bx0,w:Wd*.97,y0:.95,y1:H,e:9},{x:bx0+.1,w:Wd*1.0,y0:.9,y1:H+.05,e:9},{x:(bx0+bx1)/2,w:Wd*1.0,y0:.9,y1:H+.07,e:9},{x:bx1-.1,w:Wd*1.0,y0:.9,y1:H+.05,e:9},{x:bx1,w:Wd*.97,y0:.95,y1:H,e:9}],(i,j,p)=>p[1]<1.12?[.16,.17,.19]:Cb,.5,36);
    for(let k=0;k<12;k++){const x=bx0+.4+k*(bx1-bx0-.6)/11;for(const s of[-1,1])tgBox(m,x,1.15,s*(Wd+.002),x+.05,H-.1,s*(Wd+.02),tgDarker(Cb,.8),.2)}
    if(kind==='demenag'){for(const s of[-1,1]){tgBox(m,bx0+.5,1.9,s*(Wd+.01),bx1-.5,2.5,s*(Wd+.025),tgC('#fff3c8'),.3);tgBox(m,bx0+.5,1.4,s*(Wd+.01),bx1-.5,1.5,s*(Wd+.025),tgDarker(Cb,.65),.3)}}
    tgBox(m,bx0-.03,1.2,-Wd*.9,bx0+.02,H-.2,Wd*.9,tgDarker(Cb,.85),.3);tgBox(m,bx0-.04,1.0,-.02,bx0+.0,H-.2,.02,tgDK,.1);
  }else if(kind==='citerne'){
    tgCylX(m,bx0+.2,bx1-.1,1.95,0,1.0,Cb,.92,40);for(const x of[bx0+.9,(bx0+bx1)/2,bx1-.9])tgCylX(m,x-.04,x+.04,1.95,0,1.04,tgC('#c9d0d6'),.9,40);
    tgCyl(m,(bx0+bx1)/2,2.9,0,.26,.12,tgC('#aab2ba'),.8,16);tgBox(m,bx0+.2,1.0,-.8,bx1,1.2,.8,tgC('#2d3136'),.3);tgBox(m,bx0-.05,1.2,-.4,bx0+.02,2.2,.4,tgC('#aab2ba'),.7);
    for(let k=0;k<5;k++)tgBox(m,bx0-.1,1.3+k*.2,-.3,bx0-.02,1.34+k*.2,.3,TGK.CH,.8);
  }else if(kind==='benne'){
    tgBody(m,[{x:bx0,w:Wd*.97,y0:1.0,y1:2.75,e:8},{x:(bx0+bx1)/2,w:Wd,y0:.96,y1:2.8,e:8},{x:bx1,w:Wd*.97,y0:1.0,y1:3.05,e:8}],(i,j,p)=>p[1]<1.2?[.16,.17,.19]:Cb,.55,32);
    for(let k=0;k<9;k++){const x=bx0+.3+k*(bx1-bx0-.5)/8;for(const s of[-1,1])tgBox(m,x,1.25,s*(Wd+.002),x+.06,2.7,s*(Wd+.03),tgDarker(Cb,.78),.3)}
    tgBox(m,bx0,2.72,-Wd*1.02,bx1+.05,2.84,Wd*1.02,tgC('#202224'),.5);tgBox(m,bx0-.04,1.3,-Wd*.9,bx0,2.6,Wd*.9,tgDarker(Cb,.8),.3);
    tgBox(m,bx1-.2,.9,-.3,bx1+.1,1.1,.3,TGK.CH,.8);
  }else if(kind==='pompier'){
    tgBody(m,[{x:bx0,w:Wd*.97,y0:.95,y1:2.9,e:8},{x:(bx0+bx1)/2,w:Wd,y0:.9,y1:2.95,e:8},{x:bx1,w:Wd*.97,y0:.95,y1:2.9,e:8}],(i,j,p)=>p[1]<1.1?[.15,.16,.18]:tgC('#c9241f'),.6,32);
    for(const s of[-1,1]){tgBox(m,bx0+.1,1.75,s*(Wd+.003),bx1-.1,1.95,s*(Wd+.015),tgPL,.3);
      for(let k=0;k<4;k++){const x=bx0+.4+k*(bx1-bx0-.7)/4;tgBox(m,x,1.15,s*(Wd+.004),x+(bx1-bx0-.7)/4-.15,1.7,s*(Wd+.02),tgC('#bcc3cb'),.8);for(let q=0;q<5;q++)tgBox(m,x+.02,1.2+q*.1,s*(Wd+.02),x+(bx1-bx0-.7)/4-.17,1.23+q*.1,s*(Wd+.026),tgC('#7d858d'),.5)}}
    for(const z of[-.3,.3])tgBox(m,bx0+.2,2.98,z-.04,bx1-.3,3.06,z+.04,tgC('#c9ced4'),.8);for(let k=0;k<26;k++)tgBox(m,bx0+.2+k*.27,2.98,-.3,bx0+.2+k*.27+.05,3.04,.3,tgC('#c9ced4'),.8);
    tgBox(m,bx0+.5,3.05,-.3,bx0+1.4,3.5,.3,tgC('#c8cdd3'),.8);                                          // coffre de pompe
  }else if(kind==='neige'){
    tgBody(m,[{x:bx0,w:Wd*.97,y0:.95,y1:1.9,e:6},{x:(bx0+bx1)/2,w:Wd,y0:.9,y1:2.0,e:6},{x:bx1,w:Wd*.97,y0:.95,y1:1.9,e:6}],(i,j,p)=>p[1]<1.1?[.15,.16,.18]:tgC('#2f4a66'),.6,28);
    tgBox(m,bx0+.1,1.95,-Wd*.95,bx1,2.05,Wd*.95,tgC('#f2f6fb'),.3);for(let k=0;k<6;k++)tgSphere(m,bx0+.6+k*.7,2.12,0,.45,.18,.8,tgC('#fafcff'),.3,6);
    tgBox(m,bx0-.1,1.0,-.5,bx0+.1,1.6,.5,tgC('#a9b2bb'),.6);                                              // épandeur
    // lame en V à l'avant
    const bl=tgM();for(const s of[-1,1]){tgBox(bl,f0+.3,.28,s*.3-.0,f0+.95,1.25,s*1.35,tgC('#ffb300'),.7)}
    tgBox(bl,f0+.2,.2,-.2,f0+.6,1.1,.2,tgC('#ffb300'),.7);tgBox(bl,f0+.1,.12,-1.45,f0+1.0,.26,1.45,tgC('#444b52'),.6);
    tgBox(bl,f0-.1,.45,-.3,f0+.3,.65,.3,tgC('#444b52'),.5);tgAdd(m,bl,0,0,0);
  }
  let lt=null;if(kind==='pompier'||kind==='neige'){lt=tgM();const c=kind==='pompier'?tgC('#2f6bff'):tgAMB;tgBox(lt,f0-1.5,3.05,-.8,f0-1.0,3.2,.8,c,.99);if(kind==='neige')tgBox(lt,bx0+1,2.1,-.2,bx0+1.2,2.5,.2,c,.99)}
  return{m,wh,lt};
}
const TG_VEH={};      // clé|couleur → {body,wh,lt,L,cx} (construits au fur et à mesure, un par image)
function tgSpec(key,vi){
  const P=(MJT_VAR[key]||[['#d8352f']])[vi||0],a=P[0],b=P[1]||P[0];
  switch(key){
    case'B36_voiture_rouge':return tgCar({c:a,kind:'hatch'});
    case'B36_berline_bleue':return tgCar({c:a,kind:'sedan'});
    case'B36_sport_jaune':return tgCar({c:a,kind:'sport'});
    case'B36_break_vert':return tgCar({c:a,kind:'break'});
    case'B36_taxi':return tgCar({c:'#f7c41b',kind:'taxi'});
    case'B36_police':return tgCar({c:'#f2f3f5',kind:'police',band:'#1c2f6b'});
    case'X_tgv':case'X_tgv_mid':case'X_rer':case'X_metro':case'X_tram':case'X_fret_loco':case'X_wagon_cont':case'X_wagon_cit':case'X_wagon_couv':return{m:tgModelExtra(key,0),wh:[]};
    case'B36_camionnette':return tgVan({c:a,b});
    case'B36_bus':return tgBus({c:a,b});
    case'B36_tracteur_rouge':case'B36_tracteur_vert':return tgTractor({c:a,b});
    case'B36_camion_bache':return tgTruck({cab:a,box:b,kind:'bache'});
    case'B36_citerne':return tgTruck({cab:b,box:a,kind:'citerne'});
    case'B36_demenagement':return tgTruck({cab:b,box:a,kind:'demenag'});
    case'B36_benne':return tgTruck({cab:a,box:a,kind:'benne'});
    case'B36_pompiers':return tgTruck({cab:'#d02a25',kind:'pompier'});
    case'B36_deneigeuse':return tgTruck({cab:'#f08a1a',kind:'neige'});
  }
  return null;
}
function tgVeh(key,vi,lod){
  const k=key+'|'+(vi||0)+'|'+(lod?1:0);if(TG_VEH[k]!==undefined)return TG_VEH[k];
  TGQ=lod?.3:.6;const sp=tgSpec(key,vi);TGQ=lod?.3:.6;if(!sp){TGQ=1;return TG_VEH[k]=null}
  let x0=1e9,x1=-1e9,y1=0,z0=1e9,z1=-1e9;for(let i=0;i<sp.m.v.length;i+=10){x0=Math.min(x0,sp.m.v[i]);x1=Math.max(x1,sp.m.v[i]);y1=Math.max(y1,sp.m.v[i+1]);z0=Math.min(z0,sp.m.v[i+2]);z1=Math.max(z1,sp.m.v[i+2])}
  const o={m:sp.m,wh:sp.wh,lt:sp.lt,L:x1-x0,cx:(x0+x1)/2,cz:(z0+z1)/2,H:y1,up:null};
  TGQ=1;return TG_VEH[k]=o;
}
/* ---------- DÉCOR : modèles lisses, construits une fois par niveau de détail (lod 0 = près, 1 = loin) ---------- */
const tgH=(a,b)=>mjtHash(a,b);
const tgMix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const tgS=tgC('#f6f9ff'),tgS2=tgC('#dfe8f6');
function tgRev(m,prof,col,spec,seg,wob){      // solide de révolution autour de l'axe y : prof = [[rayon, y]]
  seg=seg||24;const P=prof.map(([r,y],i)=>{const row=[];for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2,k=1+(wob?wob*(tgH(i*7+j,3)-.5):0);row.push([r*k*Math.cos(t),y,r*k*Math.sin(t)])}return row});
  tgGrid(m,P,col,spec==null?.1:spec);
}
function tgLights(m,pts,cols,r){for(let i=0;i<pts.length;i++)tgSphere(m,pts[i][0],pts[i][1],pts[i][2],r,r,r,tgC(cols[i%cols.length]),.99,5)}
function tgPine(h,xmas,lod){
  const m=tgM(),G=tgC('#2c6a3c'),G2=tgC('#1f4f2c'),SN=tgS,N=lod?4:7,SG=lod?12:28,bau=['#d8252b','#f2c230','#2f6fd8','#e4e4ee','#c940a8'];
  tgCyl(m,0,0,0,.035,.2,tgC('#5a3b22'),.1,lod?6:10,.028);
  const lite=[];
  for(let i=0;i<N;i++){
    const t=i/(N-1),y0=.1+.72*t*(N>4?1:1.05),ht=.34-.16*t,rr=.36*(1-.78*t)+.05,y1=y0+ht;
    const ring=(rad,y,k)=>{const row=[];for(let j=0;j<SG;j++){const a=j/SG*Math.PI*2,sc=1+.1*Math.cos(a*5+i)+.06*(tgH(j,i)-.5)*(lod?0:1);row.push([rad*sc*k*Math.cos(a),y,rad*sc*k*Math.sin(a)])}return row};
    const P=[ring(rr,y0,1),ring(rr*.8,y0+ht*.22,1),ring(rr*.5,y0+ht*.62,1),ring(.005,y1,1)];
    tgGrid(m,P,(a,j,p)=>a===0?G2:(a===1?tgMix(G,SN,.28+.18*Math.sin(j*1.9+i)):(a===2?tgMix(G,SN,.6):SN)),.12);
    tgGrid(m,[P[0].map(p=>[p[0]*.35,y0+ht*.1,p[2]*.35]),P[0]],G2,.05);
    if(xmas&&!lod){for(let k=0;k<5;k++){const a=(k/5+i*.13)*Math.PI*2,rad=rr*.92;lite.push([rad*Math.cos(a),y0+ht*.1,rad*Math.sin(a)]);tgSphere(m,rad*Math.cos(a),y0+ht*.1,rad*Math.sin(a),.026,.026,.026,tgC(bau[(i+k)%5]),.9,5)}
      for(let k=0;k<8;k++){const a=(k/8+i*.07)*Math.PI*2,rad=rr*.7;tgSphere(m,rad*Math.cos(a),y0+ht*.34,rad*Math.sin(a),.014,.014,.014,tgC(['#fff2a8','#ff9aa8','#9ad0ff'][k%3]),.99,4)}}
  }
  if(xmas){tgSphere(m,0,.97,0,.045,.045,.045,tgC('#ffd54a'),.99,6);if(!lod)for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.3;tgCyl(m,.0,.97,0,.012,.07,tgC('#ffd54a'),.99,4,.001);}}
  m.gl=xmas?[[0,.97,0,.5,[255,214,100]]]:[];
  return m;
}
function tgRock(sd,col,lod){
  // pierre lisse : ellipsoïde à bosses douces, base aplatie dans la neige, calotte de neige ; 1 gros bloc + 2 petits
  const m=tgM(),R=lod?7:16,S=lod?12:30,top=tgC(col||'#8a8f9c'),low=tgC(col?'#5f86b0':'#5a5d68');
  const blob=(cx,cz,sx,sy,sz,seed)=>{const P=[];
    for(let i=0;i<=R;i++){const a=i/R*Math.PI,row=[];for(let j=0;j<S;j++){const t=j/S*Math.PI*2,
      k=1+.13*Math.sin(t*2+seed+i*.7)+.08*Math.sin(t*3-seed*1.7+i*1.3)+.04*Math.sin(t*6+i*2.3+seed)+.05*Math.sin(i*1.9+seed);
      let y=Math.cos(a)*sy*k;row.push([cx+Math.sin(a)*Math.cos(t)*sx*k,Math.max(y,-.01),cz+Math.sin(a)*Math.sin(t)*sz*k])}P.push(row)}
    tgGrid(m,P,(i,j,q)=>{const h=q[1]/sy,n=tgH(i,j+seed*3);return h>.52+.1*Math.sin(j*1.3+seed)?tgMix(tgS,tgS2,n*.5):tgMix(low,top,Math.min(1,h*1.3)+n*.15)},.25)};
  blob(0,0,.56,.5,.44,sd);
  if(!lod){blob(.55,.18,.26,.22,.2,sd+2);blob(-.46,-.3,.2,.17,.17,sd+5)}
  return m;
}
function tgSnowman(lod){
  const m=tgM(),sg=lod?10:20;
  tgSphere(m,0,.2,0,.24,.2,.24,tgS,.2,sg);tgSphere(m,0,.52,0,.18,.17,.18,tgS,.2,sg);tgSphere(m,0,.8,0,.13,.13,.13,tgS,.2,sg);
  if(!lod){for(let i=0;i<3;i++)tgSphere(m,0,.55-i*.1,-.17+.01*i,.022,.022,.02,tgC('#2a2a30'),.3,5);
    for(const s of[-1,1]){tgSphere(m,s*.05,.84,-.115,.018,.018,.015,tgC('#18181c'),.6,5);tgCyl(m,s*.17,.56,0,.008,.3,tgC('#5a3b22'),.1,5,.004)}
    tgCyl(m,0,.81,-.12,.016,.1,tgC('#ee7a1a'),.2,8,.002);for(let k=0;k<5;k++)tgSphere(m,Math.cos(k*1.2-1.2)*.06,.76-Math.abs(k-2)*.004,-.1-Math.abs(k-2)*.004,.01,.01,.01,tgC('#18181c'),.4,4);
    tgCyl(m,0,.9,0,.1,.025,tgC('#22222a'),.4,12);tgCyl(m,0,.915,0,.065,.1,tgC('#22222a'),.4,12);tgCyl(m,0,.93,0,.067,.022,tgC('#c8252b'),.4,12);
    tgRev(m,[[.18,.66],[.19,.64],[.19,.6],[.18,.58]],tgC('#c8252b'),.2,18);tgBox(m,.1,.5,-.17,.16,.64,-.15,tgC('#c8252b'),.2)}
  return m;
}
function tgHouse(o,lod){
  const m=tgM(),W=o.w||1.15,D=.95,WH=.6,RH=.42,wall=tgC(o.wall),roof=tgC(o.roof),wd=tgC('#f5f0e6');
  tgBox(m,-W/2,0,-D/2,W/2,.06,D/2,tgC('#8a8f9a'),.3);                     // soubassement
  tgBox(m,-W/2,.06,-D/2,W/2,WH,D/2,wall,.18);
  if(!lod){for(let k=0;k<12;k++){const y=.11+k*.04;tgBox(m,-W/2-.004,y,-D/2-.004,W/2+.004,y+.006,-D/2+.002,[wall[0]*.78,wall[1]*.78,wall[2]*.78],.1);tgBox(m,-W/2-.004,y,D/2-.002,W/2+.004,y+.006,D/2+.004,[wall[0]*.78,wall[1]*.78,wall[2]*.78],.1)}
    for(const x of[-W/2,W/2])tgBox(m,x-.02,.06,-D/2-.02,x+.02,WH,-D/2+.01,wd,.3);}
  // pignons (triangles) et toit à deux pans
  const ex=W/2+.1,ez=D/2+.1;
  for(const sd of[-1,1]){const x=sd*(W/2+.005);tgGrid(m,[[[x,WH-.03,-ez+.02],[x,WH-.03,ez-.02]],[[x,WH+RH-.012,0],[x,WH+RH-.012,0]]],wall,.15,true)}   // pignons : triangles pleins sous les pentes du toit
  const rows=lod?4:12;
  for(const sd of[-1,1]){const P=[];
    for(let i=0;i<=rows;i++){const u=i/rows,z=sd*ez*(1-u),y=WH-.03+(RH+.03)*u+(lod?0:.012*(i%2)),row=[];for(let k=0;k<=(lod?1:16);k++){const x=-ex+2*ex*k/(lod?1:16);row.push([x,y+(lod?0:.01*((k+i)%2)),z])}P.push(row)}
    tgGrid(m,P,(i,j,p)=>i===0?tgMix(roof,tgS,.25):(i>=rows-1?tgS:tgMix(tgS,tgS2,.18+.22*(i%2)+.06*(j%2))),.3,true);
    if(!lod)for(let k=0;k<14;k++){const x=-ex+.04+(2*ex-.08)*k/13,h=.025+.03*tgH(k,sd+9);tgCyl(m,x,WH-.03-h,sd*(ez-.015),.007,h,tgC('#dff0ff'),.9,4,.001)}}
  tgBox(m,-ex-.01,WH+RH-.02,-.02,ex+.01,WH+RH+.018,.02,tgS,.2);          // faîtage enneigé
  // cheminée
  tgBox(m,W*.2,WH+.1,.05,W*.2+.14,WH+RH+.18,.2,tgC('#a2503c'),.1);tgBox(m,W*.2-.02,WH+RH+.18,.03,W*.2+.16,WH+RH+.21,.22,tgS,.3);
  // fenêtres (cadre, vitre éclairée, croisillons, volets)
  const win=(x,y,w,h)=>{tgBox(m,x-w/2-.02,y-.02,-D/2-.025,x+w/2+.02,y+h+.02,-D/2,wd,.3);tgBox(m,x-w/2,y,-D/2-.03,x+w/2,y+h,-D/2-.02,tgC('#ffd681'),.99);
    tgBox(m,x-.007,y,-D/2-.036,x+.007,y+h,-D/2-.028,wd,.3);tgBox(m,x-w/2,y+h/2-.007,-D/2-.036,x+w/2,y+h/2+.007,-D/2-.028,wd,.3);
    tgBox(m,x-w/2-.035,y-.025,-D/2-.05,x+w/2+.035,y,-D/2,wd,.3);tgBox(m,x-w/2-.025,y-.04,-D/2-.04,x+w/2+.025,y-.025,-D/2,tgS,.3)};
  const wx=W*.28;win(-wx,.28,.2,.22);win(wx,.28,.2,.22);
  if(o.etage)win(0,.74*.5+.0,.16,.16);
  if(!lod)for(const sd of[-1,1])for(const zz of[-.2,.2]){const x0=sd*W/2,x1=sd*(W/2+.016);tgBox(m,Math.min(x0,x1),.27,zz-.1,Math.max(x0,x1),.51,zz+.1,wd,.3);const x2=sd*(W/2+.026);tgBox(m,Math.min(x1,x2),.29,zz-.08,Math.max(x1,x2),.49,zz+.08,tgC('#ffd681'),.99)}
  // porte
  const px=o.auvent?-W*.18:0;
  tgBox(m,px-.09,.06,-D/2-.03,px+.09,.46,-D/2,wd,.3);tgBox(m,px-.075,.06,-D/2-.04,px+.075,.44,-D/2-.025,o.porte?tgC(o.porte):tgC('#5a3b22'),.3);
  tgSphere(m,px+.05,.26,-D/2-.05,.012,.012,.012,tgC('#e8c24a'),.95,5);
  if(!lod){const P=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI*2,row=[];for(let j=0;j<=6;j++){const b=j/6*Math.PI*2;row.push([px+(.045+.012*Math.cos(b))*Math.cos(a),.33+(.045+.012*Math.cos(b))*Math.sin(a),-D/2-.065+.012*Math.sin(b)])}P.push(row)}tgGrid(m,P,tgC('#2e7a3e'),.2,true);
    tgSphere(m,px,.285,-D/2-.075,.014,.014,.01,tgC('#d01818'),.5,5);
    const gl=[];for(let k=0;k<=12;k++){const x=-ex+2*ex*k/12,y=WH-.045-.03*Math.sin(k/12*Math.PI)*0;gl.push([x,y,-ez+.0]);}
    tgLights(m,gl,['#ff4a4a','#ffd34a','#4ac0ff','#5af07a'],.016);
    tgBox(m,-.2,-.001,-D/2-.5,.2,.004,-D/2-.05,tgS,.2);}
  if(o.auvent){const aw=tgC(o.auvent);for(let k=0;k<8;k++)tgBox(m,-W/2+.05+k*(W-.1)/8,.43,-D/2-.2,-W/2+.05+(k+1)*(W-.1)/8,.45+.02,-D/2,k%2?wd:aw,.4);
    tgBox(m,-.46,.02,-D/2-.14,-.2,.12,-D/2-.04,tgC('#a9703c'),.2);}
  m.gl=[[W*.28,.4,-D/2-.1,.5,[255,200,110]],[-W*.28,.4,-D/2-.1,.5,[255,200,110]]];
  return m;
}
function tgBuilding(col,mag,lod){
  const m=tgM(),C=tgC(col),fl=mag?3:6,w=.95,fh=.9/fl,wd=tgC('#f1ece0');
  tgBox(m,-w/2,0,-.42,w/2,.06,.42,tgC('#7a7d85'),.3);tgBox(m,-w/2,.06,-.4,w/2,1.0,.4,C,.15);
  for(let f=0;f<fl;f++)for(let k=0;k<4;k++){if(!mag||f>0||k<0){const lit=tgH(f*5+k,col.length)>.4;
    if(f===0&&!mag&&k===1)continue;
    const x=-w*.36+k*w*.24,y=.14+f*fh;tgBox(m,x-.045,y,-.4-.012,x+.045,y+fh*.55,-.4,wd,.3);tgBox(m,x-.036,y+.008,-.4-.02,x+.036,y+fh*.55-.008,-.4-.01,lit?tgC('#ffd681'):tgC('#35455e'),lit?.99:.9)}}
  if(mag){tgBox(m,-w/2,.14,-.4-.006,w/2,.5,-.4,tgC('#2a3550'),.4);tgBox(m,-w*.42,.16,-.4-.02,w*.42,.42,-.4-.01,tgC('#ffe9b0'),.99);for(let k=0;k<10;k++)tgBox(m,-w/2-.02+k*(w+.04)/10,.5,-.4-.14,-w/2-.02+(k+1)*(w+.04)/10,.52,-.4,k%2?wd:tgC('#c8202c'),.4);
    tgBox(m,-.1,.06,-.4-.02,.1,.4,-.4,tgC('#5a3b22'),.3)}
  else{tgBox(m,-.1,.06,-.4-.03,.1,.34,-.4,tgC('#5a3b22'),.3);tgBox(m,-.13,.34,-.4-.05,.13,.37,-.4,tgC('#c8d0dc'),.5)}
  if(!lod){for(let f=1;f<=fl;f++)tgBox(m,-w/2-.012,.06+f*fh*(.9/(.9)),-.4-.012,w/2+.012,.075+f*fh,-.4,tgC('#e4dccb'),.3);                    // bandeaux d'étage
    for(const sx of[-1,1])tgBox(m,sx*w/2-.03,.06,-.4-.016,sx*w/2+.03,1.0,-.4,tgC('#e4dccb'),.3);                                          // chaînages d'angle
    for(let f=1;f<fl;f++)for(let k=0;k<4;k++){if(!mag&&f===1&&k===1)continue;const x=-w*.36+k*w*.24,y=.14+f*fh;tgBox(m,x-.058,y-.014,-.4-.028,x+.058,y,-.4,tgC('#cfc6b4'),.3);tgBox(m,x-.056,y+fh*.55,-.4-.02,x+.056,y+fh*.55+.012,-.4,tgC('#cfc6b4'),.3);
      if(tgH(f,k+7)>.62)tgBox(m,x-.055,y-.012,-.4-.08,x+.055,y+.004,-.4,tgC('#2c3140'),.4)}}                                                  // appuis, linteaux, balconnets
  tgBox(m,-w/2-.03,1.0,-.43,w/2+.03,1.05,.43,tgC('#b6b8c0'),.3);tgBox(m,-w/2-.02,1.05,-.42,w/2+.02,1.09,.42,tgS,.3);
  if(!lod){tgBox(m,.2,1.05,.1,.36,1.2,.26,tgC('#8f4a3a'),.1);tgBox(m,.19,1.2,.09,.37,1.225,.27,tgS,.2);
    tgBox(m,-.3,1.05,-.2,-.1,1.16,.0,tgC('#9aa3b0'),.4);tgBox(m,-.32,1.16,-.22,-.08,1.18,.02,tgS,.2)}
  m.gl=[];return m;
}
function tgLamp(lod){
  const m=tgM(),mt=tgC('#2a2e38');
  tgCyl(m,0,0,0,.05,.05,mt,.5,lod?6:12,.04);tgCyl(m,0,.05,0,.03,.82,mt,.6,lod?6:12,.018);
  tgCyl(m,0,.05,0,.036,.02,tgC('#3a3f4b'),.5,lod?6:12,.036);
  tgBox(m,-.015,.86,-.015,.015,.88,.11,mt,.5);
  tgRev(m,[[.05,.9],[.07,.88],[.06,.8],[.03,.78]],tgC('#fff0b8'),.99,lod?8:14);tgRev(m,[[.001,.96],[.08,.9],[.07,.88]],mt,.5,lod?8:14);tgSphere(m,0,.97,0,.015,.015,.015,mt,.5,5);
  m.gl=[[0,.84,.06,.9,[255,224,150]]];return m;
}
function tgPlaceholderBarrel(lod){const m=tgM(),W=tgC('#8a5a32'),sg=lod?10:22;tgRev(m,[[.001,0],[.17,0],[.2,.05],[.22,.2],[.22,.3],[.2,.45],[.17,.5],[.001,.5]],W,.2,sg);
  if(!lod)for(const y of[.06,.18,.32,.44])tgRev(m,[[(y<.1||y>.4?.19:.225)+.004,y-.012],[(y<.1||y>.4?.19:.225)+.008,y],[(y<.1||y>.4?.19:.225)+.004,y+.012]],tgC('#3a3d44'),.7,sg);tgRev(m,[[.001,.5],[.17,.5]],tgC('#a9703c'),.2,sg);return m}
function tgBench(){const m=tgM(),W=tgC('#9a6a3c'),I=tgC('#2c3140');for(let k=0;k<4;k++)tgBox(m,-.3,.17+k*.0,-.1+k*.05,.3,.19,-.07+k*.05,W,.2);
  for(let k=0;k<3;k++)tgBox(m,-.3,.26+k*.07,.1,.3,.285+k*.07,.115,W,.2);for(const d of[-.26,.26]){tgBox(m,d-.015,0,-.1,d+.015,.19,.12,I,.6);tgBox(m,d-.015,.17,.1,d+.015,.45,.12,I,.6)}return m}
function tgMailbox(){const m=tgM();tgBox(m,-.03,0,-.03,.03,.28,.03,tgC('#2c3140'),.5);tgBody(m,[{x:-.14,w:.09,y0:.28,y1:.46,e:3},{x:0,w:.1,y0:.28,y1:.5,e:3},{x:.14,w:.09,y0:.28,y1:.46,e:3}],tgC('#2f5fa8'),.6,16);tgBox(m,.1,.5,-.005,.12,.58,.005,tgC('#d01818'),.4);tgBox(m,-.13,.4,-.095,.13,.43,-.09,tgC('#f1c232'),.4);return m}
function tgHay(lod){
  // botte de foin ronde, couchée : paille torsadée, spirale sur les faces, 2 sangles, poudre de neige dessus
  const m=tgM(),sg=lod?10:26,r=.32,Lz=.62,Q=[[],[],[]];
  [-Lz/2,0,Lz/2].forEach((z,i)=>{for(let j=0;j<=sg;j++){const t=j/sg*Math.PI*2;Q[i].push([r*Math.cos(t),r+r*Math.sin(t),z])}});
  tgGrid(m,Q,(i,j)=>tgMix(tgC('#cfa63e'),tgC('#e0bd5a'),(j%3)/3),.1);
  for(const sd of[-1,1]){const z=sd*Lz/2,rings=[];for(let k=0;k<=(lod?2:5);k++){const rk=r*(1-k/(lod?2.4:5.6)),row=[];for(let j=0;j<=sg;j++){const t=j/sg*Math.PI*2+k*.9;row.push([rk*Math.cos(t),r+rk*Math.sin(t),z+sd*.012*(k%2)])}rings.push(row)}
    tgGrid(m,sd<0?rings:rings.slice().reverse(),(i,j)=>(i%2)?tgC('#c19a36'):tgC('#e2bf60'),.1)}
  if(!lod)for(const z of[-.17,.17]){const B=[[],[]];[z-.018,z+.018].forEach((zz,i)=>{for(let j=0;j<=sg;j++){const t=j/sg*Math.PI*2;B[i].push([(r+.006)*Math.cos(t),r+(r+.006)*Math.sin(t),zz])}});tgGrid(m,B,tgC('#6b4a26'),.25)}
  tgSphere(m,0,r*1.78,0,.26,.07,.3,tgS,.2,lod?6:12);
  return m}
function tgFence(lod){const m=tgM(),W=tgC('#b08a5a'),L=1.4;for(let k=0;k<=4;k++){const x=-L/2+k*L/4;tgBox(m,x-.025,0,-.025,x+.025,.34,.025,W,.2);tgBox(m,x-.03,.34,-.03,x+.03,.36,.03,tgS,.2);if(!lod)tgSphere(m,x,.37,0,.032,.016,.032,tgS,.2,5)}
  for(const y of[.14,.26])tgBox(m,-L/2,y,-.012,L/2,y+.035,.012,W,.2);
  if(!lod)for(let k=0;k<5;k++)tgBox(m,-L/2+.1+k*.3,.34,-.012,-L/2+.2+k*.3,.37,.012,tgS,.2);return m}
function tgScarecrow(lod){const m=tgM(),W=tgC('#6b4a2a');tgCyl(m,0,0,0,.025,.9,W,.1,8);tgBox(m,-.3,.55,-.015,.3,.585,.015,W,.1);
  tgBody(m,[{x:-.1,w:.1,y0:.4,y1:.7,e:2.4},{x:0,w:.14,y0:.38,y1:.72,e:2.4},{x:.1,w:.1,y0:.4,y1:.7,e:2.4}],tgC('#3a6aa8'),.1,14);
  tgSphere(m,0,.82,0,.09,.095,.09,tgC('#e4c07a'),.2,12);tgCyl(m,0,.87,0,.16,.015,tgC('#7a5a2a'),.1,16);tgCyl(m,0,.88,0,.085,.1,tgC('#7a5a2a'),.1,16,.075);
  for(const s of[-1,1])for(let k=0;k<4;k++){tgCyl(m,s*(.3+k*.012),.5,k*.01,.006,.08,tgC('#d9b04a'),.1,4,.001)}
  tgSphere(m,-.035,.84,-.082,.012,.012,.01,tgC('#1a1a1e'),.3,4);tgSphere(m,.035,.84,-.082,.012,.012,.01,tgC('#1a1a1e'),.3,4);tgCyl(m,0,.805,-.085,.012,.04,tgC('#e07a1a'),.2,6,.002);return m}
function tgGifts(){const m=tgM(),cs=[['#d8252b','#f4d03a'],['#2f6fd8','#f4f4f4'],['#2f9a4a','#d8252b']];
  const box=(x,y,z,w,h,i)=>{tgBox(m,x-w/2,y,z-w/2,x+w/2,y+h,z+w/2,tgC(cs[i][0]),.35);tgBox(m,x-.012,y,z-w/2-.004,x+.012,y+h,z+w/2+.004,tgC(cs[i][1]),.5);tgBox(m,x-w/2-.004,y,z-.012,x+w/2+.004,y+h,z+.012,tgC(cs[i][1]),.5);
    tgSphere(m,x-.025,y+h+.012,z,.03,.02,.02,tgC(cs[i][1]),.5,6);tgSphere(m,x+.025,y+h+.012,z,.03,.02,.02,tgC(cs[i][1]),.5,6)};
  box(-.12,0,0,.3,.24,0);box(.16,0,.02,.26,.2,1);box(0,.24,0,.2,.16,2);return m}
function tgPanneau(){const m=tgM(),W=tgC('#8a5a32');tgCyl(m,0,0,0,.03,.9,W,.2,8);tgBox(m,-.28,.6,-.03,.34,.86,.0,tgC('#d8352f'),.4);tgBox(m,-.25,.63,-.036,.31,.83,-.03,tgC('#fbfbfb'),.4);
  tgBox(m,-.2,.7,-.04,.2,.76,-.034,tgC('#d8352f'),.4);tgBox(m,.14,.66,-.04,.26,.8,-.034,tgC('#d8352f'),.4);return m}
function tgIgloo(lod){
  // igloo en blocs de glace décalés d'une rangée à l'autre, joints, entrée voûtée avec tunnel
  const m=tgM(),R=lod?6:13,S=lod?14:32,P=[];
  for(let i=0;i<=R;i++){const a=i/R*Math.PI/2,row=[];for(let j=0;j<S;j++){const t=j/S*Math.PI*2;row.push([Math.cos(a)*Math.cos(t)*.64,Math.sin(a)*.52,Math.cos(a)*Math.sin(t)*.64])}P.push(row)}
  tgGrid(m,P,(i,j)=>{const b=Math.floor((j+(i%2))/2),n=tgH(i,b);return tgMix(tgS,[.74,.84,.95],n*.55)},.5);
  if(!lod)for(let i=1;i<R;i++){const a=i/R*Math.PI/2;tgRev(m,[[Math.cos(a)*.646,Math.sin(a)*.52-.007],[Math.cos(a)*.652,Math.sin(a)*.52],[Math.cos(a)*.646,Math.sin(a)*.52+.007]],tgC('#8fa6c4'),.2,S)}
  // tunnel d'entrée (côté −z), toit en demi-cylindre en blocs et ouverture sombre
  const tun=tgM(),TS=lod?8:14,half=[];
  for(let k=0;k<=5;k++){const z=-.6-k*.09,row=[];for(let j=0;j<=TS;j++){const t=Math.PI*j/TS;row.push([.2*Math.cos(t),.2*Math.sin(t)+0,z])}half.push(row)}
  tgGrid(m,half,(i,j)=>tgMix(tgS,[.74,.84,.95],tgH(i,j)*.5),.4,true);
  const dk=[];for(let k=0;k<=1;k++){const z=-.6-.54-.0+k*0,row=[];for(let j=0;j<=TS;j++){const t=Math.PI*j/TS;row.push([.15*Math.cos(t),.15*Math.sin(t),z])}dk.push(row)}
  tgGrid(m,[dk[0],dk[0].map(()=>[0,0,-.66-.54])],tgC('#18243c'),.05,true);
  tgBox(m,-.21,0,-1.14,-.17,.05,-.6,tgS,.4);tgBox(m,.17,0,-1.14,.21,.05,-.6,tgS,.4);
  tgSphere(m,0,0,0,.001,.001,.001,tgS,.2,3);
  m.gl=[[0,.15,-1.1,.7,[255,200,120]]];return m}
function tgMill(lod){
  const m=tgM(),sg=lod?10:24,st=tgC('#e9dfc8');
  tgRev(m,[[.34,0],[.3,.35],[.25,.75],[.2,.95]],(i,j)=>(lod?st:(Math.floor(j/(sg/12))%2?st:tgMix(st,[.6,.55,.45],.18))),.15,sg);
  tgRev(m,[[.2,.95],[.27,.97],[.27,1.0],[.16,1.18],[.001,1.34]],tgC('#8a3a2a'),.2,sg);tgRev(m,[[.28,.98],[.29,1.0],[.28,1.02]],tgS,.2,sg);
  tgBox(m,-.06,.04,-.34,.06,.3,-.28,tgC('#5a3b22'),.2);tgBox(m,-.045,.4,-.26,.045,.52,-.2,tgC('#ffd681'),.99);
  m.gl=[[0,.46,-.3,.4,[255,200,110]]];
  // pales (tournent) : dans m.dyn
  const b=tgM(),W=tgC('#7a5a2a'),C=tgC('#f3ead6');
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.4,c=Math.cos(a),sn=Math.sin(a),pt=(u,v)=>[c*u-sn*v,sn*u+c*v,0];
    const Q=[[pt(.04,-.012),pt(.62,-.012)],[pt(.04,.012),pt(.62,.012)]].map(r=>r.map(p=>[p[0],p[1],-.02]));tgGrid(b,Q,W,.2,true);
    const Q2=[[pt(.14,.012),pt(.6,.012)],[pt(.14,.17),pt(.6,.17)]].map(r=>r.map(p=>[p[0],p[1],-.025]));tgGrid(b,Q2,C,.2,true);
    for(let i=0;i<5&&!lod;i++){const u=.2+i*.08;tgGrid(b,[[pt(u,.012),pt(u+.012,.012)],[pt(u,.17),pt(u+.012,.17)]].map(r=>r.map(p=>[p[0],p[1],-.03])),W,.2,true)}}
  tgSphere(b,0,0,-.02,.06,.06,.06,tgC('#5a3b22'),.2,8);
  m.dyn=[{m:b,p:[0,.98,-.34],sp:.6}];return m;
}
function tgBarn(lod){
  // grange : planches, bordures blanches, grandes portes en croix, lucarne de foin, toit à la Mansart enneigé, girouette
  const m=tgM(),R=tgC('#a8382a'),R2=tgC('#8a2e22'),wd=tgC('#f4ead6'),W=1.2,D=.95,H=.5,tH=.78,pk=1.0,ex=W/2+.07;
  tgBox(m,-W/2-.01,0,-D/2-.01,W/2+.01,.05,D/2+.01,tgC('#7f8591'),.2);
  tgBox(m,-W/2,.05,-D/2,W/2,H,D/2,R,.15);
  if(!lod)for(let k=0;k<24;k++){const x=-W/2+(k+.5)*W/24;tgBox(m,x-.003,.06,-D/2-.004,x+.003,H-.01,-D/2,R2,.1);tgBox(m,x-.003,.06,D/2,x+.003,H-.01,D/2+.004,R2,.1)}
  for(const sd of[-1,1])for(const z of[-D/2,D/2])tgBox(m,sd*W/2-.018,.05,z-.014,sd*W/2+.018,H,z+.014,wd,.3);
  // pignons (pentagones) sous les pentes
  for(const sd of[-1,1]){const x=sd*(W/2+.002);tgGrid(m,[[[x,H,-D/2],[x,H,D/2]],[[x,tH,-D*.34],[x,tH,D*.34]],[[x,pk,0],[x,pk,0]]],R,.15,true)}
  // grandes portes à croix blanche (façade avant, z<0)
  const dz=-D/2;tgBox(m,-.26,.05,dz-.012,.26,.4,dz,wd,.3);
  for(const sd of[-1,1]){tgBox(m,sd*.015+(sd<0?-.235:.0),.06,dz-.02,sd*.015+(sd<0?-.0:.235),.38,dz-.012,R,.2);
    const x0=sd<0?-.23:.0,x1=sd<0?.0:.23;tgGrid(m,[[[x0,.06,dz-.026],[x1,.38,dz-.026]],[[x0+.012,.06,dz-.026],[x1+.012,.38,dz-.026]]],wd,.3,true);tgGrid(m,[[[x1,.06,dz-.026],[x0,.38,dz-.026]],[[x1-.012,.06,dz-.026],[x0-.012,.38,dz-.026]]],wd,.3,true)}
  // lucarne de foin
  tgBox(m,-.1,.56,dz-.02,.1,.74,dz,wd,.3);tgBox(m,-.085,.575,dz-.026,.085,.725,dz-.016,tgC('#2a1a14'),.2);
  // toit : 2 pentes par côté (basse sombre, haute neigeuse), débord, bord de neige
  const rows=lod?3:6;
  for(const sd of[-1,1]){const prof=[[sd*(D/2+.07),H-.03],[sd*D*.34,tH],[0,pk+.02]];
    const P=[];for(let q=0;q<prof.length;q++){const row=[];for(let k=0;k<=(lod?1:10);k++)row.push([-ex+2*ex*k/(lod?1:10),prof[q][1]+(lod?0:.007*((q+k)%2)),prof[q][0]]);P.push(row)}
    tgGrid(m,P,(i,j)=>i===0?tgMix(tgC('#4a3b38'),tgS,.35):tgMix(tgS,tgS2,.15+.1*(j%2)),.3,true)}
  tgBox(m,-ex,pk,-.03,ex,pk+.02,.03,tgS,.3);
  // cheminée à ventilation
  tgBox(m,-.02,pk,-.07,.08,pk+.16,.03,wd,.3);tgBox(m,-.04,pk+.16,-.09,.1,pk+.2,.05,R2,.3);
  tgBox(m,-.002,pk+.2,-.002,.002,pk+.3,.002,tgC('#b8892a'),.8);tgSphere(m,0,pk+.3,0,.018,.018,.018,tgC('#d9b54a'),.9,6);
  m.gl=[];return m;
}
function tgChurch(lod){
  // église : nef à toit de pierre/ardoise enneigé, contreforts, vitraux en ogive, clocher à baies, flèche octogonale, croix
  const m=tgM(),S=tgC('#d9cfba'),S2=tgC('#bfb39c'),SL=tgC('#566178'),NL=.5,NH=.46,NW=.36;   // nef : x de −.78 à .3
  tgBox(m,-.8,0,-NW-.02,.32,.04,NW+.02,S2,.15);tgBox(m,-.78,.04,-NW,.3,NH,NW,S,.15);
  const gw=(x,y,z0,w,h,sd)=>{const zz=sd<0?-NW-.004:NW;tgBox(m,x-w/2,y,zz,x+w/2,y+h,zz+.004,tgC('#ffcf6a'),.99);tgGrid(m,[[[x-w/2,y+h,zz],[x+w/2,y+h,zz]],[[x,y+h+w*.7,zz+.002],[x,y+h+w*.7,zz+.002]]],tgC('#ffcf6a'),.99,true);
    tgBox(m,x-w/2-.012,y-.01,zz-.008*sd,x+w/2+.012,y,zz+.004,S2,.2)};
  for(let k=0;k<4;k++){const x=-.62+k*.24;gw(x,.18,0,.075,.16,-1);gw(x,.18,0,.075,.16,1);
    for(const sd of[-1,1])tgBox(m,x+.12-.02,.04,sd<0?-NW-.05:NW,x+.12+.02,.34,sd<0?-NW:NW+.05,S2,.15)}      // contreforts
  // façade avant de la nef : porte ogivale + rosace
  tgBox(m,-.805,.04,-.07,-.78,.3,.07,tgC('#5a3b22'),.3);tgGrid(m,[[[-.805,.3,-.07],[-.805,.3,.07]],[[-.805,.36,0],[-.805,.36,0]]],tgC('#5a3b22'),.3,true);
  tgSphere(m,-.805,.38,0,.006,.05,.05,tgC('#ffcf6a'),.99,10);
  // toit de la nef à 2 pans + faîtage
  const rows=lod?3:7;
  for(const sd of[-1,1]){const P=[];for(let i=0;i<=rows;i++){const u=i/rows,z=sd*(NW+.05)*(1-u),y=NH-.02+.26*u,row=[];for(let k=0;k<=(lod?1:9);k++)row.push([-.82+1.16*k/(lod?1:9),y+(lod?0:.007*((i+k)%2)),z]);P.push(row)}
    tgGrid(m,P,(i,j)=>i>=rows-1?tgS:tgMix(SL,tgS,.5+.12*(i%2)),.3,true)}
  for(const x of[-.8,.31])tgGrid(m,[[[x,NH,-NW],[x,NH,NW]],[[x,NH+.24,0],[x,NH+.24,0]]],S,.15,true);
  // clocher carré
  const tx=.32,tw=.26,th=.95;tgBox(m,tx,0,-tw,tx+.46,th,tw,S,.15);tgBox(m,tx-.02,.04,-tw-.02,tx+.48,.09,tw+.02,S2,.2);
  tgBox(m,tx-.02,th-.02,-tw-.03,tx+.48,th+.03,tw+.03,S2,.2);
  for(const q of[[tx,tx+.04,-tw,-tw+.04],[tx+.42,tx+.46,-tw,-tw+.04],[tx,tx+.04,tw-.04,tw],[tx+.42,tx+.46,tw-.04,tw]])tgBox(m,q[0]-.012,0,q[2]-.012,q[1]+.012,th,q[3]+.012,S2,.2);   // chaînages d'angle
  tgBox(m,tx+.18,.04,-tw-.015,tx+.28,.34,-tw,tgC('#5a3b22'),.3);tgGrid(m,[[[tx+.18,.34,-tw-.015],[tx+.28,.34,-tw-.015]],[[tx+.23,.42,-tw-.015],[tx+.23,.42,-tw-.015]]],tgC('#5a3b22'),.3,true);
  tgSphere(m,tx+.23,.62,-tw-.005,.045,.045,.006,tgC('#ffcf6a'),.99,10);
  for(const z of[-1,1])for(const x of[tx+.12,tx+.34]){const zz=z<0?-tw-.006:tw;tgBox(m,x-.04,.7,zz,x+.04,.88,zz+.006,tgC('#2a2024'),.3);tgGrid(m,[[[x-.04,.88,zz],[x+.04,.88,zz]],[[x,.95,zz+.003],[x,.95,zz+.003]]],tgC('#2a2024'),.3,true)}
  for(const x of[tx,tx+.46]){tgBox(m,x-.006,.7,-.06,x+.006,.88,.06,tgC('#2a2024'),.3)}
  // flèche octogonale
  const sp=tgM(),NS=8,ring=(r,y)=>{const row=[];for(let j=0;j<=NS;j++){const a=j/NS*Math.PI*2+Math.PI/8;row.push([tx+.23+r*Math.cos(a),y,r*Math.sin(a)])}return row};
  tgGrid(m,[ring(.33,th+.03),ring(.25,th+.12),ring(.02,1.78)],(i,j)=>tgMix(SL,tgS,.35+.1*(j%2)),.35);
  for(const [dx,dz] of[[-1,-1],[1,-1],[-1,1],[1,1]])tgSphere(m,tx+.23+dx*.22,th+.1,dz*.2,.022,.06,.022,S2,.3,6);
  tgBox(m,tx+.23-.01,1.76,-.006,tx+.23+.01,1.93,.006,tgC('#d9b54a'),.9);tgBox(m,tx+.23-.045,1.84,-.006,tx+.23+.045,1.865,.006,tgC('#d9b54a'),.9);
  m.gl=[[-.4,.3,-.45,.9,[255,200,110]]];return m;
}
function tgMarket(lod){
  const m=tgM(),cs=['#c8202c','#2f7a3e','#2c5cc2'];
  for(let k=0;k<3;k++){const x=-.7+k*.7,c=tgC(cs[k]),wd=tgC('#f4efe6');
    tgBox(m,x-.27,0,-.17,x+.27,.05,.17,tgC('#6b4a2a'),.2);for(const sx of[-.25,.25])for(const sz of[-.15,.15])tgBox(m,x+sx-.012,.05,sz-.012,x+sx+.012,.5,sz+.012,tgC('#6b4a2a'),.2);
    tgBox(m,x-.25,.2,-.15,x+.25,.3,-.1,tgC('#8a5a32'),.2);
    for(let q=0;q<8;q++)tgBox(m,x-.3+q*.075,.46,-.2,x-.3+(q+1)*.075,.5,.2,q%2?wd:c,.4);
    tgGrid(m,[[[x-.3,.5,-.2],[x+.3,.5,-.2]],[[x-.3,.58,0],[x+.3,.58,0]]],tgS,.3,true);
    if(!lod){for(let q=0;q<6;q++)tgSphere(m,x-.2+q*.08,.34,-.12+.02*(q%2),.025,.025,.025,tgC(['#d8252b','#f2c230','#2f9a4a'][q%3]),.5,5);
      tgSphere(m,x,.42,-.19,.02,.02,.02,tgC('#ffd681'),.99,5);tgCyl(m,x,.29,-.05,.04,.06,tgC('#c8252b'),.4,8)}
  }
  m.gl=[[-.7,.4,-.3,.7,[255,200,110]],[.7,.4,-.3,.7,[255,200,110]]];return m;
}
function tgFountain(lod){
  const m=tgM(),sg=lod?14:32,st=tgC('#b9bfca'),wt=tgC('#6fb6e8');
  tgRev(m,[[.001,0],[.5,0],[.5,.12],[.46,.14],[.46,.16],[.5,.16]],(i,j)=>st,.35,sg);tgRev(m,[[.5,.16],[.52,.14],[.52,.0]],st,.35,sg);
  tgRev(m,[[.46,.125],[.001,.125]],wt,.95,sg);tgRev(m,[[.46,.14],[.001,.14]],tgC('#cde8f6'),.8,sg);
  tgRev(m,[[.001,.12],[.1,.12],[.07,.3],[.06,.5],[.2,.52],[.26,.58],[.22,.58],[.12,.55],[.001,.6]],st,.4,sg);
  tgRev(m,[[.2,.545],[.001,.545]],wt,.95,sg);
  if(!lod)for(let k=0;k<10;k++){const a=k/10*Math.PI*2;tgCyl(m,Math.cos(a)*.16,.55,Math.sin(a)*.16,.008,.1+.02*(k%3),tgC('#d0ecfa'),.9,5,.004)}
  tgCyl(m,0,.6,0,.01,.18,tgC('#d0ecfa'),.9,5,.004);
  m.gl=[];return m;
}
function tgFinale(lod){    // grande maison de l'arrivée, cheminée, tapis de neige
  const m=tgHouse({wall:'#c8584a',roof:'#7a4538',w:2.1,etage:true,porte:'#2e7a3e'},lod);
  tgMove(m,0,0,0,0,1);
  tgBox(m,-.4,.0,-.9,.4,.012,-.45,tgS,.3);
  m.gl=(m.gl||[]).concat([[0,.5,-.6,1.4,[255,210,130]]]);return m;
}
/* ---------- table des modèles : clé de l'image → [fonction, hauteur naturelle/échelle, ancre] ---------- */
const TG_DEC={};
const TG_M={};   // cache des modèles par clé|lod
function tgModel(key,lod){
  const k=key+'|'+lod;if(TG_M[k]!==undefined)return TG_M[k];
  let m=null;
  switch(key){
    case'B12_sapin':case'B13_arbre_givre':m=tgPine(1,false,lod);break;
    case'B12_sapin_neige':case'B16_sapins3':case'B16_bosquet':m=tgPine(1,false,lod);break;
    case'B15_sapin_noel':case'B17_sapin_geant':m=tgPine(1,true,lod);break;
    case'B12_rocher':m=tgRock(1,null,lod);break;
    case'B16_rochers_glace':m=tgRock(2,'#8fb4d8',lod);break;
    case'B16_igloo':m=tgIgloo(lod);break;
    case'B13_botte':m=tgHay(lod);break;
    case'B13_cloture':m=tgFence(lod);break;
    case'B13_epouvantail':m=tgScarecrow(lod);break;
    case'B16_grange':m=tgBarn(lod);break;
    case'B16_moulin':m=tgMill(lod);break;
    case'B14_lampadaire':case'B17_lampadaire':case'B16_lampadaire_village':m=tgLamp(lod);break;
    case'B14_boite_lettres':m=tgMailbox();break;
    case'B14_banc':m=tgBench();break;
    case'B15_bonhomme':m=tgSnowman(lod);break;
    case'B15_tonneau':m=tgPlaceholderBarrel(lod);break;
    case'B17_porte_cadeaux':m=tgGifts();break;
    case'B16_panneau':m=tgPanneau();break;
    case'B16_immeuble_grand':m=tgBuilding('#b7716a',false,lod);break;
    case'B16_immeuble_magasin':m=tgBuilding('#6f89b0',true,lod);break;
    case'B17_maison_rouge':m=tgHouse({wall:'#c8584a',roof:'#7a4538',porte:'#2e5a3e'},lod);break;
    case'B17_maison_bleue':m=tgHouse({wall:'#6f8fc4',roof:'#4a5a7a',porte:'#c8252b'},lod);break;
    case'B17_maison_colombages':m=tgHouse({wall:'#e6d6b6',roof:'#8a5a3a',w:1.45,porte:'#5a3b22'},lod);break;
    case'B17_maison_verte':m=tgHouse({wall:'#7fa87a',roof:'#5a3a2a',w:1.45,porte:'#8a2a2a'},lod);break;
    case'B17_boulangerie':m=tgHouse({wall:'#e0b27a',roof:'#8a3a2a',auvent:'#c8202c',porte:'#5a3b22'},lod);break;
    case'B17_marche':m=tgMarket(lod);break;
    case'B17_fontaine':m=tgFountain(lod);break;
    case'B16_eglise':m=tgChurch(lod);break;
    case'B18_maison_finale2':m=tgFinale(lod);break;
    default:if(typeof tgModelExtra==='function')m=tgModelExtra(key,lod);
  }
  return TG_M[k]=m;
}
// hauteur de la maquette (en unités) selon la clé, d'après le dessin 2D précédent : [facteur appliqué à h·.885, cible]
const TG_SC={'B12_sapin':1.05,'B13_arbre_givre':1.05,'B12_sapin_neige':.95,'B16_sapins3':.95,'B16_bosquet':.95,'B15_sapin_noel':1.05,'B17_sapin_geant':1.15,'B12_rocher':1.1,'B16_rochers_glace':1.0,'B16_igloo':1.6,'B13_botte':1.4,'B13_cloture':1.5,'B13_epouvantail':1.05,'B16_grange':1.2,'B16_moulin':.85,'B14_lampadaire':1.1,'B17_lampadaire':1.1,'B16_lampadaire_village':1.1,'B14_boite_lettres':1.8,'B14_banc':2.2,'B15_bonhomme':1.1,'B15_tonneau':1.6,'B17_porte_cadeaux':2.5,'B16_panneau':1.1,'B17_maison_rouge':1.2,'B17_maison_bleue':1.2,'B17_maison_colombages':1.25,'B17_maison_verte':1.25,'B17_boulangerie':1.15,'B17_marche':1.3,'B17_fontaine':1.6,'B16_eglise':.85},TG_ABS={'B16_immeuble_grand':2.7,'B16_immeuble_magasin':2.0,'B18_maison_finale2':2.8};
/* ---------- LIGNES DE LA SCÈNE : construction d'une rangée (sol + décor), mise en mémoire, envoi à la carte graphique ---------- */
const TG_LIGNE=['#f4f8ff','#8a6b45','#f4f4f4','#f4ead8','#f2c230','#ffffff','#8a8a8a'];
function tgUp(gl,m){const a=new Float32Array(m.v),vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return{vb,n:a.length/10}}
function tgPlace(gl,m,dyn,glw,key,X,y0,h,lod,seed,fixedSc){
  const mod=tgModel(key,lod);if(!mod)return false;
  const sc0=fixedSc||TG_ABS[key]||h*.885*(TG_SC[key]||1);
  const rot=/sapin|rocher|arbre|bosquet|bonhomme|botte|tonneau|epouvantail/.test(key)?tgH(seed,X*3.1)*6.28:0;
  if(mod._z===undefined){let a=1e9,b=-1e9,r=0;for(let i=0;i<mod.v.length;i+=10){const x=mod.v[i],z=mod.v[i+2];a=Math.min(a,z);b=Math.max(b,z);r=Math.max(r,Math.hypot(x,z))}mod._z=b-a;mod._r=r*2}
  let sc=sc0,zs=1;const ext=rot?mod._r:mod._z;if(typeof TG_FREE!=='undefined'&&TG_FREE[key]){tgAdd(m,mod,X,y0,0,sc,rot,1);if(mod.gl)for(const q of mod.gl)glw.push([X+q[0]*sc,y0+q[1]*sc,q[2]*sc,q[3]*sc,q[4]]);if(mod.glass){if(!mod.gbuf)mod.gbuf=tgUp(gl,mod.glass);dyn.push({buf:mod.gbuf,x:X,y:y0,z:0,sc,sp:0,gla:1})}return true}
      // un bâtiment ne dépasse jamais la rangée (profondeur ≤ .9) : écrasé en z, puis réduit si besoin
  if(ext*sc>.9){zs=Math.max(.62,.9/(ext*sc));if(ext*sc*zs>.9)sc=.9/(ext*zs)}
  tgAdd(m,mod,X,y0,0,sc,rot,zs);
  if(mod.gl)for(const q of mod.gl)glw.push([X+q[0]*sc,y0+q[1]*sc,q[2]*sc*zs,q[3]*sc,q[4]]);
  if(mod.dyn)for(const d of mod.dyn){if(!d.buf)d.buf=tgUp(gl,d.m);dyn.push({buf:d.buf,x:X+d.p[0]*sc,y:y0+d.p[1]*sc,z:d.p[2]*sc*zs,sc,sp:d.sp})}
  return true;
}
function tgRowBuild(G,s,r,lod){
  const gl=G.gl,R=r>s.N?TV_VIDE:s.rows[Math.max(0,r)],b=TV_BIO[R.bio],m=tgM(),dyn=[],glw=[],E=46;
  const lane=R.t==='lane'&&r>0&&r<=s.N;
  if(lane&&R.rail){   // voie ferrée : ballast, traverses, deux rails, poteaux de passage à niveau
    const BA=tgC('#7a756e'),SL=tgC('#6a5238'),ST=tgC('#b8c0c8');
    tgBox(m,-E,-.3,-.5,E,0,.5,tgC('#8e8a82'),.1);tgBox(m,-E,0,-.4,E,.06,.4,BA,.05);
    for(let x=-16;x<16;x+=(lod?.7:.34))tgBox(m,x,.06,-.3,x+.1,.1,.3,SL,.1);
    for(const z of[-.17,.17]){tgBox(m,-E,.1,z-.017,E,.15,z+.017,ST,.85)}
    for(const sd of[-1,1]){const X=sd*3.95;tgBox(m,X-.04,0,-.44,X+.04,.62,-.36,tgC('#1c1e22'),.5);tgBox(m,X-.1,.5,-.5,X+.1,.78,-.3,tgC('#f4f4f4'),.4);tgBox(m,X-.07,.62,-.5,X+.07,.7,-.3,tgC('#1c1e22'),.5);
      tgSphere(m,X-.05,.64,-.51,.045,.045,.02,tgC('#701010'),.6,6);tgSphere(m,X+.05,.64,-.51,.045,.045,.02,tgC('#701010'),.6,6)}
  }else if(lane){
    tgBox(m,-E,-.3,-.5,E,0,.5,tgC(b.lane),.3);
    const lc=tgC(TG_LIGNE[R.bio]);
    for(let x=-E;x<E;x+=.95)tgBox(m,x,0,-.035,x+(lod?.5:.5),.006,.035,lc,.35);
    if(!lod){const dk=tgMix(tgC(b.lane),[0,0,0],.18);for(const z of[-.24,.24])for(let k=0;k<26;k++){const x=-E+tgH(r*9+k,z*7)*2*E,w=1+tgH(k,r)*3;tgBox(m,x,0,z-.05,x+w,.004,z+.05,dk,.1)}
      for(let k=0;k<40;k++){const x=-E+tgH(k,r*3)*2*E,z=(tgH(r,k)-.5)*.9;tgSphere(m,x,.002,z,.05+tgH(k,5)*.07,.006,.04+tgH(5,k)*.05,tgMix(tgC(b.lane),tgC('#f4f8ff'),R.bio===2?.12:.35),.1,4)}}
  }else{
    const top=tgC(b.safe[((r%2)+2)%2]),Y=MJT_HS;
    tgBox(m,-E,0,-.5,E,Y-.004,.5,tgMix(top,[0,0,0],.26),.15);
    tgBox(m,-E,Y-.004,-.5,E,Y,.5,top,.12);
    tgBox(m,-E,Y-.07,-.54,E,Y+.004,-.46,tgMix(top,[1,1,1],.4),.2);          // bord enneigé
    if(R.bio===2){const dk=tgMix(top,[0,0,0],.14);for(let x=-E;x<E;x+=1.1)tgBox(m,x,Y,-.5,x+.025,Y+.003,.5,dk,.1);tgBox(m,-E,Y,-.5,E,Y+.004,-.46,tgC('#9a9aa2'),.2)}
    else if(!lod){for(let k=0;k<(R.bio===1?16:12);k++){const x=-14+tgH(k,r+3)*28,z=(tgH(r,k)-.5)*.8,w=.3+tgH(k,r)*.4;
      tgSphere(m,x,Y,z,w,.05+tgH(k,2)*.07,.18+tgH(2,k)*.2,R.bio===1?tgMix(top,tgC('#7fa05a'),.4):tgS,.15,5)}}
  }
  if(R.t==='fin'){for(let i=-9;i<9;i++)for(let j=0;j<2;j++)tgBox(m,i*.5,MJT_HS,-.5+j*.5,i*.5+.5,MJT_HS+.006,j*.5,(i+j+100)%2?tgS:tgC('#c8202c'),.3);
    tgPlace(gl,m,dyn,glw,'B18_maison_finale2',0,MJT_HS,1,lod,r);}
  if(R.t==='safe'&&r>=0){
    for(const mg of R.marg){const X=mg.side*(7.3+tgH(r,3)*.7);tgPlace(gl,m,dyn,glw,mg.key,X,MJT_HS,mg.h,lod,r)}
    for(const sd of[-1,1]){const hh=tgH(r+sd*9,5);
      if(hh>.55&&!R.depart){const X=sd*(9.6+hh*2.5);if(R.bio===2)tgPlace(gl,m,dyn,glw,'B14_lampadaire',X,MJT_HS,2,lod,r,2.0);else tgPlace(gl,m,dyn,glw,'B12_sapin',X,MJT_HS,1,lod,r,1.5+hh,R.bio===3&&hh>.8)}
      if(!R.depart&&R.bio!==2&&tgH(r*3+sd,7)>.35){const X=sd*(14+tgH(r,sd+4)*22);tgPlace(gl,m,dyn,glw,'B12_sapin',X,MJT_HS,1,1,r,2.2+tgH(r,sd)*1.6)}}
    for(const bl of R.blk)tgPlace(gl,m,dyn,glw,bl.key,bl.c-3,MJT_HS,bl.h,lod,r);
    if(R.peage){tgPlace(gl,m,dyn,glw,'X_auvent',0,MJT_HS,1,lod,r);for(const c of[0,2,4,6]){for(let t=0;t<6;t++)tgBox(m,c-3-.38,MJT_HS,-.2,c-3+.38,MJT_HS+.004,.2,t%2?tgC('#d4202a'):tgC('#f4f4f4'),.2)}}   // portique de péage + passages
  }
  return{buf:tgUp(gl,m),dyn,gl:glw,lod};
}
/* ---------- VÉHICULES : un maillage par modèle et par couleur, roues séparées (elles tournent) ---------- */
function tgVehBuf(G,key,vi,lod){
  const k=key+'|'+(vi||0)+'|'+(lod?1:0),Z=G.tgV||(G.tgV={});if(Z[k]!==undefined)return Z[k];
  TGQ=lod?.3:.6;const v=tgVeh(key,vi,lod);if(!v){TGQ=1;return Z[k]=null}
  const gl=G.gl;if(lod)for(const w of v.wh)tgAdd(v.m,tgWheel(w[3],w[4]+.04,w[5]),w[0],w[1],w[2],1);   // véhicule lointain : roues fondues dans la carrosserie (un seul dessin)
  const o={buf:tgUp(gl,v.m),L:v.L,cx:v.cx,cz:v.cz||0,H:v.H,wh:[],lt:v.lt?tgUp(gl,v.lt):null};
  if(!lod)for(const w of v.wh)o.wh.push({buf:tgUp(gl,tgWheel(w[3],w[4]*1.0+.04,w[5])),x:w[0],y:w[1],z:w[2],r:w[3]});
  TGQ=1;return Z[k]=o;
}
/* ---------- programme de dessin des maillages lisses (reflets, brillance, brume) ---------- */
function tgProg(G){
  if(G.tg)return G.tg;const gl=G.gl;
  const sh=(t,src)=>{const q=gl.createShader(t);gl.shaderSource(q,src);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));return q};
  const p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;attribute float aS;uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec3 vC;varying float vS;varying vec3 vW;
    void main(){vec4 w=uM*vec4(aP,1.);gl_Position=uVP*w;vN=mat3(uM)*aN;vC=aC;vS=aS;vW=w.xyz;}`));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vN;varying vec3 vC;varying float vS;varying vec3 vW;uniform vec3 uEye;uniform vec3 uFog;uniform vec2 uF;uniform vec3 uTint;uniform float uAlpha;uniform float uEm;
    void main(){vec3 n=normalize(vN);vec3 V=normalize(uEye-vW);if(dot(n,V)<0.)n=-n;
      vec3 L=normalize(vec3(-.4,.85,-.45));float d=max(dot(n,L),0.);vec3 base=vC*uTint;
      vec3 amb=mix(vec3(.50,.52,.60),vec3(.70,.74,.86),n.y*.5+.5);
      vec3 col=base*(amb+vec3(1.,.96,.88)*d*.78);
      vec3 H=normalize(L+V);float sp=pow(max(dot(n,H),0.),6.+vS*90.)*vS*vS*step(.0001,d);
      float fr=pow(1.-max(dot(n,V),0.),3.)*vS*.5;
      col+=vec3(1.,.97,.92)*sp*.95+uFog*fr*.55;
      if(vS>.965)col=base*(1.1+uEm);
      float dist=length(vW-uEye);float f=clamp((dist-uF.x)/(uF.y-uF.x),0.,1.);col=mix(col,uFog,f*f*(3.-2.*f));
      gl_FragColor=vec4(col*uAlpha,uAlpha);}`));
  gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.bindAttribLocation(p,2,'aC');gl.bindAttribLocation(p,3,'aS');
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const U={};for(const n of['uVP','uM','uEye','uFog','uF','uTint','uAlpha','uEm'])U[n]=gl.getUniformLocation(p,n);
  const bl=tgM();{const sg=24;for(let j=0;j<sg;j++){const a=j/sg*Math.PI*2,b=(j+1)/sg*Math.PI*2;bl.v.push(0,0,0,0,1,0,.06,.08,.18,1, Math.cos(a),0,Math.sin(a),0,1,0,.06,.08,.18,1, Math.cos(b),0,Math.sin(b),0,1,0,.06,.08,.18,1)}}
  return G.tg={p,U,blob:tgUp(gl,bl)};
}
function tgBind(gl,buf){gl.bindBuffer(gl.ARRAY_BUFFER,buf.vb);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(3,1,gl.FLOAT,false,40,36)}
const tgHex=h=>{const c=tgC(h);return[c[0]*255,c[1]*255,c[2]*255]};
const tgMF=new Float32Array(16);
function tgMat(M,sx,sy,sz,ry,x,y,z){const c=Math.cos(ry),sn=Math.sin(ry);M[0]=sx*c;M[1]=0;M[2]=-sx*sn;M[3]=0;M[4]=0;M[5]=sy;M[6]=0;M[7]=0;M[8]=sz*sn;M[9]=0;M[10]=sz*c;M[11]=0;M[12]=x;M[13]=y;M[14]=z;M[15]=1}
/* ---------- GALERIE (outil de contrôle : un véhicule seul, vu sous un angle choisi ; exporté dans MJ_TEST.tgGalerie) ---------- */
function tgGalerie(g,W,H,key,vi,yaw,pitch,dist,h){h=h||1;
  const G=mjglInit();if(!G)return false;const gl=G.gl,T=tgProg(G),cvw=g.canvas.width,cvh=g.canvas.height;
  if(G.cv.width!==cvw||G.cv.height!==cvh){G.cv.width=cvw;G.cv.height=cvh}
  const B=tgVehBuf(G,key,vi,0);if(!B)return false;const d=tgVehDim(key,h,B),hT=d.hT;
  const f=[Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],tg=[0,hT*.42,0],eye=[tg[0]-f[0]*dist,tg[1]-f[1]*dist,tg[2]-f[2]*dist];
  const VP=mjglVP(eye,yaw,pitch,0,.62,W/H);
  gl.viewport(0,0,cvw,cvh);gl.clearColor(.78,.86,.95,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
  gl.useProgram(T.p);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
  gl.uniformMatrix4fv(T.U.uVP,false,VP);gl.uniform3f(T.U.uEye,eye[0],eye[1],eye[2]);gl.uniform3f(T.U.uFog,.78,.86,.95);gl.uniform2f(T.U.uF,60,120);gl.uniform3f(T.U.uTint,1,1,1);gl.uniform1f(T.U.uAlpha,1);gl.uniform1f(T.U.uEm,0);
  const gm=tgM();tgBox(gm,-9,-.2,-9,9,0,9,tgC('#7c828b'),.1);for(let k=-4;k<=4;k++)tgBox(gm,-9,0,k*1.2-.03,9,.004,k*1.2+.03,tgC('#d9dde2'),.2);const gb=tgUp(gl,gm);
  const I4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),MM=new Float32Array(16),WM=new Float32Array(16);
  gl.uniformMatrix4fv(T.U.uM,false,I4);tgBind(gl,gb);gl.drawArrays(gl.TRIANGLES,0,gb.n);gl.deleteBuffer(gb.vb);
  tgMat(MM,d.sx,d.sy,d.sz,0,-B.cx*d.sx,0,0);gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,B.buf);gl.drawArrays(gl.TRIANGLES,0,B.buf.n);
  for(const w of B.wh){tgMat(WM,d.sy,d.sy,d.sy,0,(w.x-B.cx)*d.sx,w.y*d.sy,w.z*d.sz);gl.uniformMatrix4fv(T.U.uM,false,WM);tgBind(gl,w.buf);gl.drawArrays(gl.TRIANGLES,0,w.buf.n)}
  if(B.lt){gl.uniformMatrix4fv(T.U.uM,false,MM);gl.uniform1f(T.U.uEm,.4);tgBind(gl,B.lt);gl.drawArrays(gl.TRIANGLES,0,B.lt.n);gl.uniform1f(T.U.uEm,0)}
  gl.disable(gl.DEPTH_TEST);g.drawImage(G.cv,0,0,W,H);return true;
}
/* galerie du décor (outil de contrôle) : un modèle seul, cadré sur ses dimensions */
function tgGalerieDec(g,W,H,key,yaw,pitch){
  const G=mjglInit();if(!G)return false;const gl=G.gl,T=tgProg(G),cvw=g.canvas.width,cvh=g.canvas.height;
  if(G.cv.width!==cvw||G.cv.height!==cvh){G.cv.width=cvw;G.cv.height=cvh}
  const mod=tgModel(key,0);if(!mod)return false;
  let x0=1e9,x1=-1e9,y1=0,z0=1e9,z1=-1e9;for(let i=0;i<mod.v.length;i+=10){x0=Math.min(x0,mod.v[i]);x1=Math.max(x1,mod.v[i]);y1=Math.max(y1,mod.v[i+1]);z0=Math.min(z0,mod.v[i+2]);z1=Math.max(z1,mod.v[i+2])}
  const R=Math.max(x1-x0,z1-z0,y1*1.15),dist=R*1.9+.2;
  const f=[Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],tg=[(x0+x1)/2,y1*.45,(z0+z1)/2],eye=[tg[0]-f[0]*dist,tg[1]-f[1]*dist,tg[2]-f[2]*dist];
  const VP=mjglVP(eye,yaw,pitch,0,.62,W/H);
  gl.viewport(0,0,cvw,cvh);gl.clearColor(.78,.86,.95,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
  gl.useProgram(T.p);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
  gl.uniformMatrix4fv(T.U.uVP,false,VP);gl.uniform3f(T.U.uEye,eye[0],eye[1],eye[2]);gl.uniform3f(T.U.uFog,.78,.86,.95);gl.uniform2f(T.U.uF,60,120);gl.uniform3f(T.U.uTint,1,1,1);gl.uniform1f(T.U.uAlpha,1);gl.uniform1f(T.U.uEm,0);
  const gm=tgM();tgBox(gm,-R*3,-.05*R,-R*3,R*3,0,R*3,tgC('#eef3fa'),.1);const gb=tgUp(gl,gm),mb=tgUp(gl,mod);
  const I4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);gl.uniformMatrix4fv(T.U.uM,false,I4);
  tgBind(gl,gb);gl.drawArrays(gl.TRIANGLES,0,gb.n);tgBind(gl,mb);gl.drawArrays(gl.TRIANGLES,0,mb.n);
  if(mod.dyn)for(const d of mod.dyn){const b=tgUp(gl,d.m),M=new Float32Array(16);tgMat(M,1,1,1,0,d.p[0],d.p[1],d.p[2]);gl.uniformMatrix4fv(T.U.uM,false,M);tgBind(gl,b);gl.drawArrays(gl.TRIANGLES,0,b.n);gl.deleteBuffer(b.vb)}
  gl.deleteBuffer(gb.vb);gl.deleteBuffer(mb.vb);gl.disable(gl.DEPTH_TEST);g.drawImage(G.cv,0,0,W,H);return true;
}
/* dimensions d'un véhicule dans la scène : échelles x (longueur), y (hauteur), z (profondeur) */
const TG_ZW=.72;   // les véhicules sont resserrés en largeur (z) et centrés dans leur voie
function tgVehDim(key,f,B){const k=TV_KV*(f||1);return{hT:B.H*k,lT:B.L*k,sx:k,sy:k,sz:k}}
/* ---------- L'IMAGE ---------- */
function mjtDrawGL(g,s,W,H,tm){
  const G=mjglInit();if(!G)return;
  if(s.fin&&s.fin.t>.25){mjtFinale(g,s,W,H,tm);return}
  const gl=G.gl,T=tgProg(G),zb=3.2,ch=.16*H,U=.885,cam=s.cam;
  if(G.tgS!==s){   // nouvelle partie : on libère les anciennes lignes
    if(G.tgR)for(const k in G.tgR)for(const q of G.tgR[k]){if(q)gl.deleteBuffer(q.buf.vb)}
    G.tgR={};G.tgS=s;s.tgW=0;s.tgFog=null}
  const bioCur=Math.max(0,Math.min(6,Math.round(cam<0?0:(s.rows[Math.min(s.N,Math.max(0,Math.round(cam+3)))]||{bio:0}).bio)));
  const fogT=tgHex(MJT_BRUME[bioCur]);if(!s.tgFog)s.tgFog=fogT.slice();for(let i=0;i<3;i++)s.tgFog[i]+=(fogT[i]-s.tgFog[i])*.06;
  const fc=s.tgFog,fogCss='rgb('+(fc[0]|0)+','+(fc[1]|0)+','+(fc[2]|0)+')',sk=MJT_CIEL[bioCur],hy=.1*H;
  // ciel + horizon (2D, dessous)
  let gr=g.createLinearGradient(0,0,0,hy+4);gr.addColorStop(0,sk[0]);gr.addColorStop(1,fogCss);g.fillStyle=gr;g.fillRect(0,0,W,hy+4);
  g.fillStyle=fogCss;g.fillRect(0,hy,W,H-hy);
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(0,hy);for(let i=0;i<=24;i++)g.lineTo(W*i/24,hy-H*(.022+.03*Math.abs(Math.sin(i*1.7+bioCur))));g.lineTo(W,hy);g.fill();
  // caméra : foyer = ch·zb px, œil à 4,75 u de haut, axe horizontal, horizon à 10 % de l'écran (mêmes réglages que l'ancienne vue)
  const cvw=g.canvas.width,cvh=g.canvas.height;if(G.cv.width!==cvw||G.cv.height!==cvh){G.cv.width=cvw;G.cv.height=cvh}
  const tt=ch*zb/(H/2),fov=2*Math.atan(1/tt),eye=[0,.76*H/ch,-zb];
  let VP=mjglVP(eye,0,0,0,fov,W/H);{const S=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,.8,0,1]);VP=mjglMul(S,VP)}
  gl.viewport(0,0,cvw,cvh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
  gl.useProgram(T.p);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
  gl.uniformMatrix4fv(T.U.uVP,false,VP);gl.uniform3f(T.U.uEye,eye[0],eye[1],eye[2]);gl.uniform3f(T.U.uFog,fc[0]/255,fc[1]/255,fc[2]/255);gl.uniform2f(T.U.uF,8,17);gl.uniform3f(T.U.uTint,1,1,1);gl.uniform1f(T.U.uAlpha,1);gl.uniform1f(T.U.uEm,0);
  const I4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),MM=new Float32Array(16),WM=new Float32Array(16);
  // lignes visibles, construites petit à petit
  const rTop=Math.min(s.N+12,Math.ceil(cam+zb+12)),rBot=Math.floor(cam-1),RW=G.tgR;
  let bud=s.tgW<4?14:3;s.tgW++;
  for(let r=rBot;r<=rTop;r++){
    const lod=(r-cam)>7?1:0,A=RW[r]||(RW[r]=[null,null]);
    if(!A[lod]&&!A[1-lod]&&bud>0){A[1]=tgRowBuild(G,s,r,1);bud--}
    if(!A[lod]&&bud>0&&A[1-lod]){A[lod]=tgRowBuild(G,s,r,lod);bud--}
  }
  for(const k in RW){if(+k<rBot-2){for(const q of RW[k])if(q)gl.deleteBuffer(q.buf.vb);delete RW[k]}}
  // Père Noël : position pendant le saut
  const rowVis=s.hop?s.hop.fr+(s.hop.tr-s.hop.fr)*Math.min(1,s.hop.t/s.hop.dur):s.r,rSan=Math.round(rowVis);
  const rowH=r=>{const R=r>s.N?TV_VIDE:s.rows[Math.max(0,r)];return R.t==='lane'&&r>0?0:MJT_HS};
  const glows=[],blobs=[],glassL=[];
  // sol et décor, de la ligne la plus loin à la plus proche
  for(let r=rTop;r>=rBot;r--){
    const A=RW[r];if(!A)continue;const lod=(r-cam)>7?1:0,q=A[lod]||A[1-lod];if(!q)continue;
    const z=r-cam;MM.set(I4);MM[14]=z;gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,q.buf);gl.drawArrays(gl.TRIANGLES,0,q.buf.n);
    for(const d of q.dyn){if(d.gla){glassL.push([d,r-cam]);continue}tgBind(gl,d.buf);const a=tm*d.sp,c=Math.cos(a),sn=Math.sin(a);MM.set(I4);MM[0]=c*d.sc;MM[1]=sn*d.sc;MM[4]=-sn*d.sc;MM[5]=c*d.sc;MM[10]=d.sc;MM[12]=d.x;MM[13]=d.y;MM[14]=z+d.z;gl.uniformMatrix4fv(T.U.uM,false,MM);gl.drawArrays(gl.TRIANGLES,0,d.buf.n)}
    if(z<12)for(const w of q.gl)glows.push([w[0],w[1],z+w[2],w[3],w[4]]);
    const R=r>s.N?TV_VIDE:s.rows[Math.max(0,r)];
    if(R.t==='lane'&&r>0&&r<=s.N){
      for(const o of R.objs){
        const X=mjtX(R,o,s.t)-3;if(X<-14||X>14)continue;
        const B=tgVehBuf(G,o.key,o.vi,z>5);if(!B){continue}
        const kk=TV_KV*(o.f||1),sy=kk,sx=kk,hT=B.H*kk,lT=B.L*kk;
        const dir=R.dir,ry=(dir<0)!==!!o.fl?Math.PI:0,c=Math.cos(ry),sn=Math.sin(ry);
        const sz=sy*TG_ZW,cz=B.cz||0;tgMat(MM,sx,sy,sz,ry,X-(c*B.cx*sx+sn*cz*sz),0,z-(-sn*B.cx*sx+c*cz*sz));gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,B.buf);gl.drawArrays(gl.TRIANGLES,0,B.buf.n);
        const base=MM.slice();
        for(const w of B.wh){const a=-dir*X/(w.r*sy),ca=Math.cos(a),sa=Math.sin(a),lx=(w.x-B.cx)*sx,lz=(w.z-cz)*sz;   // roue : position étirée comme la carrosserie, mais forme et taille inchangées (ronde)
          tgMat(WM,sy,sy,sy,ry,X+lx*c+lz*sn,w.y*sy,z-lx*sn+lz*c);
          const WL=new Float32Array([ca,sa,0,0,-sa,ca,0,0,0,0,1,0,0,0,0,1]);gl.uniformMatrix4fv(T.U.uM,false,mjglMul(WM,WL));tgBind(gl,w.buf);gl.drawArrays(gl.TRIANGLES,0,w.buf.n)}
        if(B.lt){gl.uniformMatrix4fv(T.U.uM,false,base);const ph=Math.floor(tm*5+o.x0)%2;gl.uniform1f(T.U.uEm,ph?.4:-.75);tgBind(gl,B.lt);gl.drawArrays(gl.TRIANGLES,0,B.lt.n);gl.uniform1f(T.U.uEm,0);glows.push([X+(dir>0?.2:-.2)*sx,hT*1.0,z,.8,ph?[255,60,60]:[60,120,255]])}
        blobs.push([X,0,z,lT*.52,.17*hT+.22,.34]);
        if(r===rSan){}
      }
    }
  }
  // vitres translucides (toit du péage) : dessinées après tout le reste, sans écrire dans le tampon de profondeur
  if(glassL.length){gl.depthMask(false);gl.uniform1f(T.U.uAlpha,.07);for(const [d,z] of glassL){MM.set(I4);MM[0]=d.sc;MM[5]=d.sc;MM[10]=d.sc;MM[12]=d.x;MM[13]=d.y;MM[14]=z+d.z;gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,d.buf);gl.drawArrays(gl.TRIANGLES,0,d.buf.n)}gl.uniform1f(T.U.uAlpha,1);gl.depthMask(true)}
  // passages à niveau : barrières qui s'abaissent et feux rouges qui clignotent quand un train arrive
  for(let r=rTop;r>=rBot;r--){const R=r>s.N?null:s.rows[Math.max(0,r)];if(!R||!R.rail)continue;const z=r-cam;if(z<-1.5||z>16)continue;
    if(!G.tgArm)G.tgArm=tgUp(gl,tgBarriereBras());
    const rl=R.rail,ph=(((s.t+rl.ph)%rl.T)+rl.T)%rl.T,act=ph<rl.end;const lo=rl.lo||.8;let k=act?Math.max(0,1-ph/lo):Math.min(1,(ph-rl.end)/lo);if(!act&&ph>rl.end+lo)k=1;const a=1.45*k*k*(3-2*k);
    for(const sd of[-1,1]){const c=Math.cos(a),sn=Math.sin(a);MM.set(I4);MM[0]=sd*-1*c;MM[1]=sn;MM[4]=sd*sn;MM[5]=c;MM[12]=sd*3.95;MM[13]=.62;MM[14]=z-.4;gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,G.tgArm);gl.drawArrays(gl.TRIANGLES,0,G.tgArm.n)}
    if(act&&ph>.01){const bl=Math.floor(tm*3.5)%2;for(const sd of[-1,1])glows.push([sd*3.95+(bl?-.05:.05),.64,z-.51,.7,[255,40,40]])}
  }
  // Père Noël : ombre
  const p=s.hop?Math.min(1,s.hop.t/s.hop.dur):0,sx=s.hop?s.hop.fc+(s.hop.tc-s.hop.fc)*p:s.c,zS=rowVis-cam;
  const yh=s.hop?rowH(s.hop.fr)+(rowH(s.hop.tr)-rowH(s.hop.fr))*p:rowH(s.r);
  const lift=s.hop&&!s.hop.back?Math.sin(p*Math.PI)*.55:0;
  blobs.push([sx-3,yh+.004,zS,.4*(1-lift*.4),.2,.38]);
  // ombres rondes (translucides, posées sur le sol)
  gl.depthMask(false);
  for(const b of blobs){tgMat(MM,b[3],1,b[4],0,b[0],b[1]+.01,b[2]);gl.uniformMatrix4fv(T.U.uM,false,MM);gl.uniform1f(T.U.uAlpha,b[5]);tgBind(gl,T.blob);gl.drawArrays(gl.TRIANGLES,0,T.blob.n)}
  gl.uniform1f(T.U.uAlpha,1);
  for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);
  // sprites : Père Noël + halos des lampes et fenêtres
  gl.useProgram(G.p2);const U2=G.u2;gl.uniformMatrix4fv(U2.uVP,false,VP);gl.uniform1i(U2.uT,0);gl.activeTexture(gl.TEXTURE0);
  const aq=gl.getAttribLocation(G.p2,'aQ');gl.bindBuffer(gl.ARRAY_BUFFER,G.qb);gl.enableVertexAttribArray(aq);gl.vertexAttribPointer(aq,2,gl.FLOAT,false,0,0);
  const one=[1,1,1],spr=(tex,x,y,z,w,h,rot,fl,al,tint)=>{if(!tex)return;gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform3f(U2.uC,x,y,z);gl.uniform2f(U2.uS,w,h);gl.uniform1f(U2.uRot,rot||0);gl.uniform1f(U2.uFl,fl||1);gl.uniform1f(U2.uAlpha,al==null?1:al);const t=tint||one;gl.uniform3f(U2.uTint,t[0],t[1],t[2]);gl.drawArrays(gl.TRIANGLES,0,6)};
  const ht=mjglCircleTex();
  for(const q of glows)spr(ht,q[0],q[1],q[2]-.05,q[3]*1.6,q[3]*1.6,0,1,.5,[q[4][0]/255,q[4][1]/255,q[4][2]/255]);
  gl.depthMask(true);
  let key='B11_santa_dos',flip=false;
  if(s.stun>0)key=Math.floor(s.t*6)%2?'B11_santa_etourdi1':'B11_santa_etourdi2';
  else if(s.hop&&!s.hop.back){if(s.hop.tc!==s.hop.fc){key='B11_santa_droite';flip=s.hop.tc<s.hop.fc}else key='B11_santa_saut'}
  else if(s.done==='win')key='B11_santa_content';
  const im=MJ.img[key];
  if(im&&im.naturalWidth){const hh=U*1.5,ww=hh*im.naturalWidth/im.naturalHeight,blink=s.inv>0&&Math.floor(s.t*14)%2===0?.45:1;
    gl.depthMask(false);spr(mjglTex(key),sx-3,yh+lift*.5,zS-.05,ww,hh,0,flip?-1:1,blink,one);gl.depthMask(true)}
  gl.disable(gl.DEPTH_TEST);
  g.drawImage(G.cv,0,0,W,H);
  // brume lointaine
  {const y5=hy+(.76*H)*zb/(zb+7),gb=g.createLinearGradient(0,hy-H*.03,0,y5);gb.addColorStop(0,fogCss);gb.addColorStop(.1,fogCss);gb.addColorStop(1,'rgba('+(fc[0]|0)+','+(fc[1]|0)+','+(fc[2]|0)+',0)');g.fillStyle=gb;g.fillRect(0,hy-H*.03,W,y5-hy+H*.03)}
  // flocons
  g.fillStyle='rgba(255,255,255,.8)';
  for(let i=0;i<34;i++){const sz=1.5+(i%4),px=((i*131.7+tm*(10+i%5*6)+Math.sin(tm+i)*20)%(W+20))-10,py=((i*77.3+tm*(40+(i%4)*22))%(H+20))-10;g.beginPath();g.arc(px,py,sz,0,6.283);g.fill()}
  // rafale de neige qui avance par le bas (adultes)
  if(!s.easy){
    const zf=Math.max(.3,s.chase+1-cam+zb-.5),yf=hy+.76*H*zb/zf;
    if(yf<H){const hb=H*.16,gr2=g.createLinearGradient(0,yf-hb,0,yf+H*.05);gr2.addColorStop(0,'rgba(210,225,250,0)');gr2.addColorStop(.35,'rgba(215,228,252,.78)');gr2.addColorStop(1,'rgba(235,242,255,.95)');
      g.fillStyle=gr2;g.fillRect(0,yf-hb,W,H-yf+hb);
      g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<26;i++){const px=((i*97.3+tm*(180+i%5*40))%(W+40))-20,py=yf+(((i*53+tm*140)%(Math.max(30,H-yf)+30))-10);g.beginPath();g.arc(px,py,2+(i%3),0,6.283);g.fill()}}
  }
  const bt=s.t-s.bioT;
  if(bt>=0&&bt<2.6){const a=Math.min(1,bt*3,(2.6-bt)*2);g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';g.font=`italic 900 ${H*.075}px Georgia,serif`;g.lineWidth=H*.012;g.strokeStyle='#1a2a60';g.strokeText(TV_BIO[s.bio].nom,W/2,H*.3);g.fillStyle='#ffe48a';g.fillText(TV_BIO[s.bio].nom,W/2,H*.3);g.restore()}
  if(s.t<5&&s.best===0){g.save();g.globalAlpha=.7+.3*Math.sin(tm*5);g.textAlign='center';g.font=`bold ${H*.045}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#1a2a60';const mm='Touche pour avancer · glisse pour aller sur le côté';g.strokeText(mm,W/2,H*.5);g.fillStyle='#fff';g.fillText(mm,W/2,H*.5);g.restore()}
}
