/* ---- La grande traversée en WebGL (v3.188) : tout est en 3D, beaucoup de polygones ----
   Les règles (mjtNew / mjtUpdate / collisions) restent celles de 2-minijeu-traversee.js ; seul le dessin change.
   Monde : X = colonnes depuis le centre (colonne 3), Y = hauteur, Z = rangées devant le Père Noël (z=0 : sa rangée).
   Véhicules, maisons, sapins… = maillages lisses construits une seule fois (cache), roues qui tournent, ombres posées.
   Le contexte WebGL et le programme des sprites (Père Noël) sont ceux de la luge (mjglInit). */
const MJT_HS=.3;                                  // hauteur des plateaux (rangées sûres)
const MJT_CIEL={0:['#7f9fd6','#dfe9fb'],1:['#8fb4dd','#e3eddc'],2:['#8c93b5','#dcd8e2'],3:['#4f6aa8','#e4ecf8']};
const MJT_BRUME={0:'#dfe9fb',1:'#dfe9d4',2:'#d6d3dc',3:'#e1e9f6'};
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
  if(TGQ<.5){const a=x1-x0,b=y1-y0,c=z1-z0;if(Math.max(a*b,a*c,b*c)<.012)return}   // véhicule lointain : on laisse les petits détails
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
/* ---------- VÉHICULES ---------- */
// voiture à carrosserie lisse : kind = 'sedan' | 'sport' | 'break' | 'taxi' | 'police'
function tgCar(o){
  const m=tgM(),C=tgC(o.c),L=o.kind==='sport'?1.85:1.95,W=.46,low=o.kind==='sport',wag=o.kind==='break',wh=[];
  const ytop=low?.62:.7;
  const st=[{x:-L/2,w:.34,y0:.2,y1:.5,e:3},{x:-L/2+.1,w:.42,y0:.14,y1:ytop-.08,e:3},{x:-.55,w:W,y0:.12,y1:ytop,e:3.2},{x:0,w:W,y0:.12,y1:ytop+.02,e:3.2},{x:.55,w:W,y0:.12,y1:ytop,e:3.2},{x:L/2-.18,w:.42,y0:.14,y1:ytop-.12,e:3},{x:L/2,w:.34,y0:.2,y1:.42,e:3}];
  tgBody(m,st,(i,j,p)=>p[1]<.2?TGK.BL:C,.85,56);
  const top=low?.93:wag?1.07:1.02,x0=wag?-.78:-.62;
  const cab=[{x:x0,w:.36,y0:ytop-.06,y1:ytop,e:2.4},{x:x0+.14,w:.4,y0:ytop-.06,y1:top-.1,e:2.6},{x:-.2,w:.41,y0:ytop-.06,y1:top,e:2.8},{x:.15,w:.41,y0:ytop-.06,y1:top+.01,e:2.8},{x:.5,w:.4,y0:ytop-.06,y1:top-.07,e:2.6},{x:low?.84:.74,w:.33,y0:ytop-.06,y1:ytop,e:2.4}];
  tgBody(m,cab,(i,j,p)=>p[1]>top-.04?C:TGK.GL,.95,48);
  tgBody(m,[{x:x0+.2,w:.36,y0:top-.02,y1:top+.02,e:2.2},{x:-.05,w:.38,y0:top-.02,y1:top+.035,e:2.2},{x:.3,w:.36,y0:top-.02,y1:top+.02,e:2.2}],C,.9,36);
  for(const s of[-1,1]){
    tgBox(m,-.3,ytop,s*.415,-.26,top-.02,s*.425,C,.8);tgBox(m,.12,ytop,s*.415,.16,top-.02,s*.425,C,.8);
    tgSphere(m,.52,ytop+.14,s*.53,.075,.045,.055,C,.9,6);tgBox(m,-.05,.58,s*.468,.12,.61,s*.478,TGK.CH,.9);tgBox(m,.25,.58,s*.468,.42,.61,s*.478,TGK.CH,.9);   // rétros, poignées
    tgSphere(m,L/2-.05,.38,s*.3,.1,.075,.12,tgC('#fff6cf'),.99,6);tgBox(m,L/2-.03,.43,s*.17,L/2,.45,s*.42,TGK.BL,.2);        // phares
    tgSphere(m,-L/2+.03,.42,s*.3,.07,.06,.14,TGK.RED,.97,6);
    tgBox(m,L/2-.02,.25,s*.12,L/2+.012,.33,s*.4,TGK.BL,.2);tgBox(m,-.9,.13,s*.45,.9,.17,s*.455,TGK.BL,.2);                    // bas de caisse
    wh.push([.62,.25,s*.42,.25,.2,s],[-.62,.25,s*.42,.25,.2,s]);}
  tgBox(m,L/2-.04,.28,-.15,L/2,.4,.15,tgC('#2c3034'),.6);tgBox(m,L/2-.06,.15,-.42,L/2+.025,.21,.42,TGK.CH,.85);tgBox(m,-L/2-.025,.15,-.42,-L/2+.06,.21,.42,TGK.CH,.85);
  tgBox(m,-L/2,.36,-.2,-L/2+.012,.46,.2,tgC('#e8e8e8'),.3);   // plaque
  if(wag)tgBox(m,-.9,top+.01,-.3,-.2,top+.035,.3,TGK.BL,.7);  // barres de toit
  if(low)tgBox(m,-L/2+.02,.62,-.3,-L/2+.22,.66,.3,C,.8);        // aileron
  if(o.band){const b=tgC(o.band);for(const s of[-1,1])tgBox(m,-.85,.38,s*(W+.002),.75,.5,s*(W+.01),b,.4)}
  const lt=o.kind==='police'?tgM():null;
  if(lt){tgBox(lt,-.15,top+.03,-.28,.15,top+.12,0,tgC('#e02020'),.99);tgBox(lt,-.15,top+.03,0,.15,top+.12,.28,tgC('#2060ff'),.99)}
  if(o.kind==='taxi'){tgBox(m,-.12,top+.03,-.14,.12,top+.1,.14,tgC('#fff2a0'),.99);tgBox(m,-.12,top+.02,-.15,.12,top+.045,.15,TGK.BL,.5)
    for(const s of[-1,1])for(let k=0;k<6;k++)tgBox(m,-.62+k*.2,.38,s*(W+.004),-.5+k*.2,.5,s*(W+.012),k%2?[.08,.07,.04]:tgC('#f7c41b'),.3);}
  return{m,wh,lt};
}
function tgVan(o){   // camionnette
  const m=tgM(),C=tgC(o.c),B=tgC(o.b||o.c),wh=[];
  tgBody(m,[{x:-1.05,w:.46,y0:.26,y1:.9,e:4},{x:-.95,w:.5,y0:.2,y1:1.1,e:4},{x:.25,w:.52,y0:.2,y1:1.18,e:4.4},{x:.7,w:.5,y0:.2,y1:1.12,e:3.6},{x:1.05,w:.46,y0:.22,y1:.78,e:3.2},{x:1.18,w:.4,y0:.26,y1:.56,e:3}],(i,j,p)=>p[1]<.26?TGK.BL:(p[1]>.46&&p[1]<.62?B:C),.8,48);
  for(const s of[-1,1]){tgBox(m,.78,.72,s*.502,1.06,1.06,s*.512,TGK.GL,.95);tgBox(m,.1,.45,s*.52,.12,1.0,s*.53,[.2,.2,.2],.2);
    tgSphere(m,1.16,.42,s*.3,.08,.07,.1,tgC('#fff6cf'),.99,6);tgBox(m,-1.05,.5,s*.38,-1.03,.8,s*.44,TGK.RED,.97);tgBox(m,.9,.62,s*.53,1.0,.65,s*.58,TGK.CH,.9);
    wh.push([.75,.27,s*.45,.27,.22,s],[-.62,.27,s*.45,.27,.22,s])}
  tgBox(m,1.0,.78,-.38,1.2,.8,.38,TGK.GL,.95);tgBox(m,1.14,.3,-.2,1.21,.46,.2,tgC('#34383c'),.6);tgBox(m,1.1,.15,-.45,1.22,.2,.45,TGK.CH,.85);tgBox(m,-1.08,.15,-.45,-1.0,.2,.45,TGK.CH,.85);
  tgBox(m,-1.06,.2,-.34,-1.0,1.1,.0,[.8,.8,.8],.4);
  return{m,wh};
}
function tgBus(o){
  const m=tgM(),C=tgC(o.c),B=tgC(o.b),L=4.2,W=.52,wh=[];
  tgBody(m,[{x:-L/2,w:.46,y0:.26,y1:1.4,e:4},{x:-L/2+.12,w:W,y0:.2,y1:1.5,e:4},{x:0,w:W,y0:.2,y1:1.52,e:5},{x:L/2-.25,w:W,y0:.2,y1:1.5,e:4},{x:L/2,w:.46,y0:.3,y1:1.38,e:3.4}],(i,j,p)=>p[1]<.34?TGK.BL:(p[1]>.62&&p[1]<1.22?B:C),.8,56);
  for(const s of[-1,1]){for(let k=0;k<6;k++){const x=-1.78+k*.62;tgBox(m,x,.7,s*(W+.004),x+.5,1.22,s*(W+.014),TGK.GL,.95);tgBox(m,x+.52,.7,s*(W+.004),x+.6,1.22,s*(W+.012),B,.4)}
    tgBox(m,.9,1.52,s*.2,1.3,1.57,s*.36,tgC('#b9c0c6'),.5);tgBox(m,-1.3,1.52,s*.2,-.95,1.57,s*.36,tgC('#b9c0c6'),.5);
    tgSphere(m,L/2-.03,.45,s*.4,.08,.09,.1,tgC('#fff6cf'),.99,6);tgSphere(m,-L/2+.03,.52,s*.4,.06,.09,.1,TGK.RED,.97,6);tgBox(m,L/2-.02,.3,s*.1,L/2+.014,.4,s*.44,TGK.BL,.2);
    tgSphere(m,L/2-.08,.96,s*.55,.06,.04,.04,tgC('#c9d0d6'),.9,6);    // rétroviseur
    wh.push([-1.35,.32,s*.47,.32,.26,s],[1.45,.32,s*.47,.32,.26,s])}
  tgBox(m,L/2-.015,.7,-.44,L/2+.014,1.3,.44,TGK.GL,.95);tgBox(m,L/2-.012,1.32,-.34,L/2+.012,1.44,.34,tgC('#ffd23a'),.9);   // pare-brise + girouette
  tgBox(m,-.12,.28,W,.52,1.14,W+.014,tgC('#aeb7be'),.6);tgBox(m,L/2-.02,.15,-.46,L/2+.03,.24,.46,TGK.CH,.85);tgBox(m,-L/2-.03,.15,-.46,-L/2+.02,.24,.46,TGK.CH,.85);
  return{m,wh};
}
function tgTractor(o){
  const m=tgM(),C=tgC(o.c),R=tgC(o.b),wh=[];
  tgBody(m,[{x:-.1,w:.27,y0:.36,y1:.78,e:3},{x:.2,w:.3,y0:.3,y1:.9,e:3.4},{x:.7,w:.3,y0:.3,y1:.86,e:3.4},{x:1.1,w:.26,y0:.34,y1:.74,e:3}],(i,j,p)=>p[1]<.4?TGK.BL:C,.85,44);
  tgBox(m,1.08,.36,-.2,1.14,.7,.2,tgC('#555b61'),.5);for(let k=0;k<6;k++)tgBox(m,1.14,.4+k*.05,-.18,1.16,.42+k*.05,.18,[.14,.14,.14],.2);
  tgCyl(m,.62,.88,0,.035,.32,TGK.BL,.3,12);tgCyl(m,.62,1.2,0,.05,.04,tgC('#33373c'),.4,12);   // échappement
  tgBox(m,-.58,.7,-.34,-.2,.74,.34,tgC('#26292e'),.3);
  for(const s of[-1,1]){tgBox(m,-.57,.74,s*.33,-.52,1.58,s*.36,tgC('#26292e'),.3);tgBox(m,-.26,.74,s*.33,-.21,1.58,s*.36,tgC('#26292e'),.3);tgBox(m,-.52,.9,s*.335,-.26,1.5,s*.345,TGK.GL,.95);
    tgBox(m,-.52,1.52,s*.3,-.26,1.58,s*.34,C,.8);tgSphere(m,1.13,.55,s*.16,.05,.06,.08,tgC('#fff6cf'),.99,6);tgBox(m,.52,.78,s*.3,.82,.82,s*.4,C,.8);
    wh.push([-.3,.62,s*.5,.62,.34,s],[.98,.33,s*.34,.33,.2,s])}
  tgBox(m,-.58,.74,-.36,-.54,1.58,.36,TGK.GL,.95);tgBox(m,-.58,1.58,-.4,-.14,1.65,.4,C,.8);tgBox(m,-.24,.9,-.34,-.2,1.5,.34,TGK.GL,.95);
  tgSphere(m,-.34,1.02,0,.08,.09,.08,tgC('#26292e'),.2,6);tgBox(m,-.62,.6,-.2,-.5,.72,.2,TGK.BL,.2);   // volant, siège
  tgBox(m,-.12,.55,-.2,.0,.62,.2,tgC('#8a8f95'),.6);
  return{m,wh,rim:R};
}
// camion : cabine + châssis + caisse selon le type ('bache' | 'citerne' | 'demenag' | 'benne' | 'pompier' | 'neige')
function tgTruck(o){
  const m=tgM(),Cc=tgC(o.cab),Cb=tgC(o.box||o.cab),wh=[],kind=o.kind;
  tgBody(m,[{x:.6,w:.5,y0:.3,y1:1.42,e:3.4},{x:.95,w:.52,y0:.28,y1:1.52,e:3.8},{x:1.35,w:.52,y0:.3,y1:1.48,e:3.4},{x:1.62,w:.48,y0:.34,y1:1.0,e:3}],(i,j,p)=>p[1]<.4?TGK.BL:Cc,.85,44);
  for(const s of[-1,1]){tgBox(m,.82,.9,s*.53,1.3,1.38,s*.535,TGK.GL,.95);tgSphere(m,1.62,.52,s*.34,.09,.08,.1,tgC('#fff6cf'),.99,6);
    tgBox(m,.98,1.25,s*.56,1.02,1.4,s*.6,TGK.CH,.9);tgSphere(m,1.05,1.3,s*.64,.04,.12,.05,TGK.CH,.9,6);tgBox(m,.86,.52,s*.52,.9,.7,s*.54,[.2,.2,.2],.2);}
  tgBox(m,1.6,.95,-.38,1.64,1.42,.38,TGK.GL,.95);tgBox(m,1.6,.4,-.26,1.65,.8,.26,tgC('#cfd6dd'),.8);for(let k=0;k<5;k++)tgBox(m,1.65,.44+k*.075,-.24,1.67,.46+k*.075,.24,[.25,.25,.28],.6);
  tgBox(m,1.58,.2,-.48,1.7,.3,.48,TGK.CH,.85);
  tgBox(m,-1.95,.46,-.42,.6,.58,.42,tgC('#2d3136'),.4);     // châssis
  for(const x of[-1.5,-1.1,1.1])for(const s of[-1,1])wh.push([x,.34,s*.5,.34,.26,s]);
  if(kind==='bache'||kind==='demenag'){
    tgBody(m,[{x:-1.95,w:.5,y0:.58,y1:1.55,e:7},{x:-.7,w:.52,y0:.58,y1:1.62,e:7},{x:.5,w:.5,y0:.58,y1:1.55,e:7}],kind==='bache'?[(i,j,p)=>0][0]&&((i,j,p)=>p[1]<.7?[.2,.2,.22]:Cb):Cb,.45,32);
    for(let k=0;k<7;k++)tgBox(m,-1.9+k*.34,.62,-.53,-1.87+k*.34,1.58,.53,[Cb[0]*.82,Cb[1]*.82,Cb[2]*.82],.2);
    if(kind==='demenag')for(const s of[-1,1]){tgBox(m,-1.5,.9,s*.521,-.2,1.3,s*.527,tgC('#ffe9a0'),.3)}
    tgBox(m,-1.97,.7,-.36,-1.93,1.5,.36,[Cb[0]*.9,Cb[1]*.9,Cb[2]*.9],.3);
  }else if(kind==='citerne'){
    tgCylX(m,-1.9,.5,1.02,0,.52,Cb,.9,36);for(const x of[-1.3,-.6,0])tgCylX(m,x,x+.06,1.02,0,.545,tgC('#c5ccd3'),.9,36);
    tgCyl(m,-.6,1.54,0,.1,.06,tgC('#aab2ba'),.8,14);tgBox(m,-1.8,.62,-.5,.4,.7,.5,tgC('#2d3136'),.3);
  }else if(kind==='benne'){
    const bn=Cb;tgBody(m,[{x:-1.9,w:.5,y0:.64,y1:1.5,e:6},{x:-.7,w:.52,y0:.64,y1:1.62,e:6},{x:.5,w:.5,y0:.64,y1:1.5,e:6}],(i,j,p)=>p[1]<.8?[.2,.2,.22]:bn,.55,32);
    for(let k=0;k<9;k++)tgBox(m,-1.85+k*.38,.7,-.535,-1.8+k*.38,1.55,.535,[bn[0]*.8,bn[1]*.8,bn[2]*.8],.3);
    tgBox(m,-1.95,1.52,-.54,.55,1.6,.54,[.18,.19,.2],.5);
  }else if(kind==='pompier'){
    tgBody(m,[{x:-1.95,w:.5,y0:.58,y1:1.5,e:7},{x:-.7,w:.52,y0:.58,y1:1.55,e:7},{x:.5,w:.5,y0:.58,y1:1.5,e:7}],tgC('#d02a25'),.6,32);
    for(const s of[-1,1]){tgBox(m,-1.9,.95,s*.521,-.2,1.04,s*.527,tgC('#f4f4f4'),.3);for(let k=0;k<4;k++)tgBox(m,-1.8+k*.5,.7,s*.521,-1.45+k*.5,.9,s*.527,[.7,.72,.76],.8)}
    for(const s of[-.14,.14]){tgBox(m,-1.8,1.56,s-.03,.3,1.6,s+.03,tgC('#c9ced4'),.8);}
    for(let k=0;k<22;k++)tgBox(m,-1.8+k*.1,1.56,-.14,-1.78+k*.1,1.6,.14,tgC('#c9ced4'),.8);
  }else if(kind==='neige'){
    tgBody(m,[{x:-1.95,w:.5,y0:.58,y1:1.2,e:6},{x:-.7,w:.52,y0:.58,y1:1.26,e:6},{x:.5,w:.5,y0:.58,y1:1.2,e:6}],tgC('#2f4a66'),.6,28);
    tgBox(m,-1.9,1.2,-.5,.4,1.3,.5,tgC('#f2f6fb'),.3);for(let k=0;k<5;k++)tgSphere(m,-1.5+k*.45,1.32,0,.3,.14,.4,tgC('#fafcff'),.3,6);
    // lame
    const f=tgM();const bl=[[1.62,.2,-.65],[1.9,.4,-.95],[1.9,.9,-.95],[1.62,.8,-.62]];
    tgBox(f,1.82,.18,-.6,1.98,.92,.6,tgC('#ffb300'),.7);tgBox(f,1.78,.1,-.6,2.0,.2,.6,tgC('#444b52'),.6);
    for(let k=0;k<4;k++){tgBox(f,1.7,.3+k*.14,-.58,1.84,.36+k*.14,.58,tgC('#e8a000'),.6)}
    tgAdd(m,f,0,0,0);
  }
  let lt=null;if(kind==='pompier'||kind==='neige'){lt=tgM();const c=kind==='pompier'?tgC('#2f6bff'):tgC('#ffb300');tgBox(lt,.9,1.52,-.3,1.1,1.6,.3,c,.99);}
  return{m,wh,lt};
}
const TG_VEH={};      // clé|couleur → {body,wh,lt,L,cx} (construits au fur et à mesure, un par image)
function tgSpec(key,vi){
  const P=(MJT_VAR[key]||[['#d8352f']])[vi||0],a=P[0],b=P[1]||P[0];
  switch(key){
    case'B36_voiture_rouge':case'B36_berline_bleue':return tgCar({c:a,kind:'sedan'});
    case'B36_sport_jaune':return tgCar({c:a,kind:'sport'});
    case'B36_break_vert':return tgCar({c:a,kind:'break'});
    case'B36_taxi':return tgCar({c:'#f7c41b',kind:'taxi'});
    case'B36_police':return tgCar({c:'#f2f3f5',kind:'police',band:'#1c2f6b'});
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
  let x0=1e9,x1=-1e9,y1=0;for(let i=0;i<sp.m.v.length;i+=10){x0=Math.min(x0,sp.m.v[i]);x1=Math.max(x1,sp.m.v[i]);y1=Math.max(y1,sp.m.v[i+1])}
  const o={m:sp.m,wh:sp.wh,lt:sp.lt,L:x1-x0,cx:(x0+x1)/2,H:y1,up:null};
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
  const m=tgM(),R=lod?6:12,S=lod?8:20,top=tgC(col||'#8c97a8'),P=[];
  for(let i=0;i<=R;i++){const a=i/R*Math.PI,row=[];for(let j=0;j<S;j++){const t=j/S*Math.PI*2,k=.88+.13*Math.sin(t*2+sd+i*1.3)+.1*Math.sin(t*3+i*.9+sd*2)+.06*Math.sin(t*5+i*2.1),y=Math.cos(a)*.6*k;row.push([Math.sin(a)*Math.cos(t)*.7*k,Math.max(y,-.02),Math.sin(a)*Math.sin(t)*.55*k])}P.push(row)}
  tgGrid(m,P,(i,j,p)=>p[1]>.28?tgMix(top,tgS,Math.min(1,(p[1]-.2)*3.2)):tgMix(top,[.35,.38,.45],tgH(i,j)*.5),.25);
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
    tgGrid(m,P,(i,j,p)=>i>=rows-1?tgS:tgMix(roof,tgS,.62+.12*Math.sin(j*2+i)),.3,true);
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
function tgHay(lod){const m=tgM(),sg=lod?10:22;const P=[[],[]];[-.3,.3].forEach((z,i)=>{for(let j=0;j<sg;j++){const t=j/sg*Math.PI*2;P[i].push([.34*Math.cos(t),.34+.34*Math.sin(t),z])}});
  tgGrid(m,P,(i,j)=>j%2?tgC('#d9b04a'):tgC('#c9a03c'),.1);tgGrid(m,[P[0].map(()=>[0,.34,-.3]),P[0]],tgC('#e2bb5a'),.1);tgGrid(m,[P[1],P[1].map(()=>[0,.34,.3])],tgC('#e2bb5a'),.1);
  if(!lod){tgRev(m,[[.29,.0],[.3,.0]],tgC('#d9b04a'),.1,4);for(const z of[-.12,.12]){const Q=[[],[]];[z-.012,z+.012].forEach((zz,i)=>{for(let j=0;j<sg;j++){const t=j/sg*Math.PI*2;Q[i].push([.345*Math.cos(t),.34+.345*Math.sin(t),zz])}});tgGrid(m,Q,tgC('#7a5a2a'),.2)}}
  tgBox(m,-.4,.34,-.3,.4,.42,.3,tgS,.0);m.v.length-=0;return m}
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
function tgIgloo(lod){const m=tgM(),R=lod?6:12,S=lod?14:28,P=[];
  for(let i=0;i<=R;i++){const a=i/R*Math.PI/2,row=[];for(let j=0;j<S;j++){const t=j/S*Math.PI*2;row.push([Math.cos(a)*Math.cos(t)*.62,Math.sin(a)*.5,Math.cos(a)*Math.sin(t)*.62])}P.push(row)}
  tgGrid(m,P,(i,j)=>((i+(j%2))%2?tgS:tgS2),.45);
  if(!lod){for(let i=1;i<R;i++){const a=i/R*Math.PI/2;tgRev(m,[[Math.cos(a)*.622,Math.sin(a)*.5-.006],[Math.cos(a)*.626,Math.sin(a)*.5],[Math.cos(a)*.622,Math.sin(a)*.5+.006]],tgC('#aebfd6'),.2,S)}}
  {const f0=m.v.length/10;tgBody(m,[{x:.3,w:.22,y0:0,y1:.34,e:2.2},{x:.78,w:.22,y0:0,y1:.34,e:2.2}],(i,j,p)=>tgMix(tgS,tgS2,tgH(i,j)*.5),.4,lod?10:18);tgBody(m,[{x:.77,w:.15,y0:0,y1:.25,e:2.2},{x:.8,w:.15,y0:0,y1:.25,e:2.2}],tgC('#1f2c46'),.1,lod?8:14);tgRotY(m,f0,Math.PI/2)}
  m.v.length=m.v.length;m.gl=[[0,.2,-.62,.7,[255,200,120]]];return m}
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
  const m=tgM(),R=tgC('#a83a2a'),wd=tgC('#f1e4cc'),W=1.15,D=.95;
  tgBox(m,-W/2,0,-D/2,W/2,.62,D/2,R,.15);
  if(!lod)for(let k=0;k<20;k++){const x=-W/2+(k+.5)*W/20;tgBox(m,x-.003,.02,-D/2-.004,x+.003,.6,-D/2,[R[0]*.78,R[1]*.78,R[2]*.78],.1)}
  tgBox(m,-.22,0,-D/2-.02,.22,.46,-D/2,wd,.3);tgBox(m,-.2,.0,-D/2-.03,.0,.44,-D/2-.01,R,.2);tgBox(m,.0,.0,-D/2-.03,.2,.44,-D/2-.01,R,.2);
  tgGrid(m,[[[-.2,.0,-D/2-.04],[.0,.44,-D/2-.04]],[[-.2,.012,-D/2-.04],[.0,.452,-D/2-.04]]],wd,.3,true);tgGrid(m,[[[.2,.0,-D/2-.04],[.0,.44,-D/2-.04]],[[.2,.012,-D/2-.04],[.0,.452,-D/2-.04]]],wd,.3,true);
  tgBox(m,-.1,.5,-D/2-.03,.1,.6,-D/2,tgC('#2a1a14'),.2);
  const ex=W/2+.08,ez=D/2+.07,rows=lod?3:8;
  for(const sd of[-1,1]){const P=[];for(let i=0;i<=rows;i++){const u=i/rows,z=sd*ez*(1-u),y=.6+.42*u,row=[];for(let k=0;k<=(lod?1:10);k++)row.push([-ex+2*ex*k/(lod?1:10),y+(lod?0:.01*((i+k)%2)),z]);P.push(row)}tgGrid(m,P,(i,j)=>i>=rows-1?tgS:tgMix(tgC('#6b3a2a'),tgS,.5),.3,true)}
  tgGrid(m,[[[-W/2,.6,-D/2],[W/2,.6,-D/2]],[[0,1.02,-D/2],[0,1.02,-D/2]]],R,.15,true);tgGrid(m,[[[-W/2,.6,D/2],[W/2,.6,D/2]],[[0,1.02,D/2],[0,1.02,D/2]]],R,.15,true);
  m.gl=[];return m;
}
function tgChurch(lod){
  const m=tgM(),S=tgC('#d8cdb8'),SL=tgC('#5a6478');
  tgBox(m,-.7,0,-.4,.35,.55,.4,S,.15);tgBox(m,-.72,0,-.42,-.68,.56,.42,tgC('#bfb39c'),.1);
  for(let k=0;k<4;k++){const x=-.55+k*.25;tgBox(m,x-.045,.2,-.405,x+.045,.42,-.4,tgC('#ffd681'),.99);tgGrid(m,[[[x-.045,.42,-.405],[x+.045,.42,-.405]],[[x,.47,-.405],[x,.47,-.405]]],tgC('#ffd681'),.99,true)}
  const ex=.78,rows=lod?3:6;
  for(const sd of[-1,1]){const P=[];for(let i=0;i<=rows;i++){const u=i/rows,z=sd*.48*(1-u),y=.55+.3*u,row=[];for(let k=0;k<=(lod?1:8);k++)row.push([-.8+1.2*k/(lod?1:8),y+(lod?0:.008*((i+k)%2)),z]);P.push(row)}tgGrid(m,P,(i,j)=>tgMix(SL,tgS,.6+.1*(i%2)),.3,true)}
  tgGrid(m,[[[-.74,.55,-.4],[.38,.55,-.4]],[[-.18,.85,0],[-.18,.85,0]]],S,.15,true);
  // clocher
  tgBox(m,.35,0,-.3,.8,1.0,.3,S,.15);tgBox(m,.33,.98,-.33,.82,1.04,.33,tgC('#bfb39c'),.2);
  for(const sd of[-1,1]){const x=.575;tgBox(m,x-.06,.72,sd<0?-.305:.3-.0,x+.06,.92,sd<0?-.3:.305,tgC('#2a2024'),.3)}
  tgBox(m,.5,.72,-.305,.65,.92,-.3,tgC('#2a2024'),.3);
  tgBox(m,.5,.1,-.31,.65,.4,-.3,tgC('#5a3b22'),.3);tgGrid(m,[[[.5,.4,-.31],[.65,.4,-.31]],[[.575,.46,-.31],[.575,.46,-.31]]],tgC('#5a3b22'),.3,true);
  tgBox(m,.54,.56,-.31,.61,.66,-.3,tgC('#ffd681'),.99);
  const py=(n)=>{const rr=lod?4:4;return rr};
  const pyr=tgM(),B=[[.31,1.04,-.33],[.84,1.04,-.33],[.84,1.04,.33],[.31,1.04,.33]],T=[.575,1.72,0];
  for(let k=0;k<4;k++)tgGrid(m,[[B[k],B[(k+1)%4]],[T,T]],tgMix(SL,tgS,.35),.3,true);
  tgBox(m,.565,1.7,-.01,.585,1.88,.01,tgC('#d9b54a'),.9);tgBox(m,.535,1.8,-.01,.615,1.82,.01,tgC('#d9b54a'),.9);
  m.gl=[[-.4,.35,-.45,.9,[255,200,110]]];return m;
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
  }
  return TG_M[k]=m;
}
// hauteur de la maquette (en unités) selon la clé, d'après le dessin 2D précédent : [facteur appliqué à h·.885, cible]
const TG_SC={'B12_sapin':1.05,'B13_arbre_givre':1.05,'B12_sapin_neige':.95,'B16_sapins3':.95,'B16_bosquet':.95,'B15_sapin_noel':1.05,'B17_sapin_geant':1.15,'B12_rocher':1.1,'B16_rochers_glace':1.0,'B16_igloo':1.6,'B13_botte':1.4,'B13_cloture':1.5,'B13_epouvantail':1.05,'B16_grange':1.2,'B16_moulin':.85,'B14_lampadaire':1.1,'B17_lampadaire':1.1,'B16_lampadaire_village':1.1,'B14_boite_lettres':1.8,'B14_banc':2.2,'B15_bonhomme':1.1,'B15_tonneau':1.6,'B17_porte_cadeaux':2.5,'B16_panneau':1.1,'B17_maison_rouge':1.2,'B17_maison_bleue':1.2,'B17_maison_colombages':1.25,'B17_maison_verte':1.25,'B17_boulangerie':1.15,'B17_marche':.9,'B17_fontaine':1.6,'B16_eglise':.85},TG_ABS={'B16_immeuble_grand':2.7,'B16_immeuble_magasin':2.0,'B18_maison_finale2':2.8};
/* ---------- LIGNES DE LA SCÈNE : construction d'une rangée (sol + décor), mise en mémoire, envoi à la carte graphique ---------- */
const TG_LIGNE=['#f4f8ff','#8a6b45','#f4f4f4','#f4ead8'];
function tgUp(gl,m){const a=new Float32Array(m.v),vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return{vb,n:a.length/10}}
function tgPlace(gl,m,dyn,glw,key,X,y0,h,lod,seed,fixedSc){
  const mod=tgModel(key,lod);if(!mod)return false;
  const sc0=fixedSc||TG_ABS[key]||h*.885*(TG_SC[key]||1);
  const rot=/sapin|rocher|arbre|bosquet|bonhomme|botte|tonneau|epouvantail/.test(key)?tgH(seed,X*3.1)*6.28:0;
  if(mod._z===undefined){let a=1e9,b=-1e9,r=0;for(let i=0;i<mod.v.length;i+=10){const x=mod.v[i],z=mod.v[i+2];a=Math.min(a,z);b=Math.max(b,z);r=Math.max(r,Math.hypot(x,z))}mod._z=b-a;mod._r=r*2}
  let sc=sc0,zs=1;const ext=rot?mod._r:mod._z;    // un bâtiment ne dépasse jamais la rangée (profondeur ≤ .9) : écrasé en z, puis réduit si besoin
  if(ext*sc>.9){zs=Math.max(.62,.9/(ext*sc));if(ext*sc*zs>.9)sc=.9/(ext*zs)}
  tgAdd(m,mod,X,y0,0,sc,rot,zs);
  if(mod.gl)for(const q of mod.gl)glw.push([X+q[0]*sc,y0+q[1]*sc,q[2]*sc*zs,q[3]*sc,q[4]]);
  if(mod.dyn)for(const d of mod.dyn){if(!d.buf)d.buf=tgUp(gl,d.m);dyn.push({buf:d.buf,x:X+d.p[0]*sc,y:y0+d.p[1]*sc,z:d.p[2]*sc*zs,sc,sp:d.sp})}
  return true;
}
function tgRowBuild(G,s,r,lod){
  const gl=G.gl,R=r>s.N?TV_VIDE:s.rows[Math.max(0,r)],b=TV_BIO[R.bio],m=tgM(),dyn=[],glw=[],E=46;
  const lane=R.t==='lane'&&r>0&&r<=s.N;
  if(lane){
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
  }
  return{buf:tgUp(gl,m),dyn,gl:glw,lod};
}
/* ---------- VÉHICULES : un maillage par modèle et par couleur, roues séparées (elles tournent) ---------- */
function tgVehBuf(G,key,vi,lod){
  const k=key+'|'+(vi||0)+'|'+(lod?1:0),Z=G.tgV||(G.tgV={});if(Z[k]!==undefined)return Z[k];
  TGQ=lod?.3:.6;const v=tgVeh(key,vi,lod);if(!v){TGQ=1;return Z[k]=null}
  const gl=G.gl;if(lod)for(const w of v.wh)tgAdd(v.m,tgWheel(w[3],w[4]+.04,w[5]),w[0],w[1],w[2],1);   // véhicule lointain : roues fondues dans la carrosserie (un seul dessin)
  const o={buf:tgUp(gl,v.m),L:v.L,cx:v.cx,H:v.H,wh:[],lt:v.lt?tgUp(gl,v.lt):null};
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
/* ---------- L'IMAGE ---------- */
function mjtDrawGL(g,s,W,H,tm){
  const G=mjglInit();if(!G)return;
  if(s.fin&&s.fin.t>.25){mjtFinale(g,s,W,H,tm);return}
  const gl=G.gl,T=tgProg(G),zb=3.2,ch=.16*H,U=.885,cam=s.cam;
  if(G.tgS!==s){   // nouvelle partie : on libère les anciennes lignes
    if(G.tgR)for(const k in G.tgR)for(const q of G.tgR[k]){if(q)gl.deleteBuffer(q.buf.vb)}
    G.tgR={};G.tgS=s;s.tgW=0;s.tgFog=null}
  const bioCur=Math.max(0,Math.min(3,Math.round(cam<0?0:(s.rows[Math.min(s.N,Math.max(0,Math.round(cam+3)))]||{bio:0}).bio)));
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
  const glows=[],blobs=[];
  // sol et décor, de la ligne la plus loin à la plus proche
  for(let r=rTop;r>=rBot;r--){
    const A=RW[r];if(!A)continue;const lod=(r-cam)>7?1:0,q=A[lod]||A[1-lod];if(!q)continue;
    const z=r-cam;MM.set(I4);MM[14]=z;gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,q.buf);gl.drawArrays(gl.TRIANGLES,0,q.buf.n);
    for(const d of q.dyn){tgBind(gl,d.buf);const a=tm*d.sp,c=Math.cos(a),sn=Math.sin(a);MM.set(I4);MM[0]=c*d.sc;MM[1]=sn*d.sc;MM[4]=-sn*d.sc;MM[5]=c*d.sc;MM[10]=d.sc;MM[12]=d.x;MM[13]=d.y;MM[14]=z+d.z;gl.uniformMatrix4fv(T.U.uM,false,MM);gl.drawArrays(gl.TRIANGLES,0,d.buf.n)}
    if(z<12)for(const w of q.gl)glows.push([w[0],w[1],z+w[2],w[3],w[4]]);
    const R=r>s.N?TV_VIDE:s.rows[Math.max(0,r)];
    if(R.t==='lane'&&r>0&&r<=s.N){
      for(const o of R.objs){
        const X=mjtX(R,o,s.t)-3;if(X<-14||X>14)continue;
        const B=tgVehBuf(G,o.key,o.vi,z>5);if(!B){continue}
        const hT=o.h*U,lT=tvLen(o.key,o.h),sy=hT/B.H,sx=lT/B.L;
        const dir=R.dir,ry=dir<0?Math.PI:0,c=Math.cos(ry),sn=Math.sin(ry);
        tgMat(MM,sx,sy,sy,ry,X-B.cx*sx*c,0,z+B.cx*sx*sn);gl.uniformMatrix4fv(T.U.uM,false,MM);tgBind(gl,B.buf);gl.drawArrays(gl.TRIANGLES,0,B.buf.n);
        const base=MM.slice();
        for(const w of B.wh){const a=-dir*X/(w.r*sy),ca=Math.cos(a),sa=Math.sin(a),lx=(w.x-B.cx)*sx,lz=w.z*sy;   // roue : position étirée comme la carrosserie, mais forme et taille inchangées (ronde)
          tgMat(WM,sy,sy,sy,ry,X+lx*c+lz*sn,w.y*sy,z-lx*sn+lz*c);
          const WL=new Float32Array([ca,sa,0,0,-sa,ca,0,0,0,0,1,0,0,0,0,1]);gl.uniformMatrix4fv(T.U.uM,false,mjglMul(WM,WL));tgBind(gl,w.buf);gl.drawArrays(gl.TRIANGLES,0,w.buf.n)}
        if(B.lt){gl.uniformMatrix4fv(T.U.uM,false,base);const ph=Math.floor(tm*5+o.x0)%2;gl.uniform1f(T.U.uEm,ph?.4:-.75);tgBind(gl,B.lt);gl.drawArrays(gl.TRIANGLES,0,B.lt.n);gl.uniform1f(T.U.uEm,0);glows.push([X+(dir>0?.2:-.2)*sx,hT*1.0,z,.8,ph?[255,60,60]:[60,120,255]])}
        blobs.push([X,0,z,lT*.52,.17*hT+.22,.34]);
        if(r===rSan){}
      }
    }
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
