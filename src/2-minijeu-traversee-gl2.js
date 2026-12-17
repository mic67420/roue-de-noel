/* ===== La grande traversée : nouveaux décors (zone industrielle, autoroute, gare) — modèles 3D en MÈTRES, x = avant, y = haut, z = côté ===== */
const tgDsc=(m,cx,cy,z,r,col,spec,seg)=>tgDisc(m,cx,cy,z,r,col,spec,seg||14);
function tgSmoke(m,x,y,z,n,sz,col){for(let k=0;k<n;k++){const t=k/Math.max(1,n-1);tgSphere(m,x+t*sz*1.2+Math.sin(k*2.1)*sz*.15,y+t*sz*3.2,z+Math.cos(k*1.7)*sz*.2,sz*(.5+t*.9),sz*(.42+t*.7),sz*(.5+t*.9),tgMix(col,[.62,.64,.66],t*.5),.05,10)}}
/* ---------- trains ---------- */
function tgBrace(m,p,q,w,col,ax){    // barre oblique (ruban) entre deux points, décalée selon l'axe 'x' ou 'z' pour lui donner de l'épaisseur
  const o=ax==='x'?[w,0,0]:[0,0,w];tgGrid(m,[[[p[0]-o[0],p[1]-o[1],p[2]-o[2]],[q[0]-o[0],q[1]-o[1],q[2]-o[2]]],[[p[0]+o[0],p[1]+o[1],p[2]+o[2]],[q[0]+o[0],q[1]+o[1],q[2]+o[2]]]],col,.5,true)}
function tgTrainDet(m,hl,W,top,doors,nose){
  const K=tgC('#25282e'),G=tgC('#6b7078'),WH=tgC('#f0f2f4'),RD=tgC('#d4202a');
  tgBox(m,-hl+1.2,.5,-W*.55,hl-1.2,.85,W*.55,K,.2);                                              // châssis sous caisse
  for(const x of[-hl*.45,hl*.1,hl*.55])tgCylX(m,x-.7,x+.7,.62,.0,.26,G,.6,10);                      // réservoirs et appareils
  for(const s of[-1,1]){tgBox(m,-hl+1.4,.52,s*W*.965,hl-1.4,.92,s*W*.995,G,.4);                      // jupes latérales
    for(const x of doors){tgBox(m,x-.02,.95,s*(W+.004),x+.02,top-.8,s*(W+.016),K,.3);tgBox(m,x+.98,.95,s*(W+.004),x+1.02,top-.8,s*(W+.016),K,.3);tgBox(m,x,top-.82,s*(W+.004),x+1.02,top-.78,s*(W+.016),K,.3)}   // contours des portes
    tgBox(m,-hl+.15,1.0,s*(W+.004),-hl+.35,top-.9,s*(W+.014),K,.3)}                                  // soufflet de bout de caisse
  for(let k=0;k<3;k++){const x=-hl*.5+k*hl*.42;tgBox(m,x-.6,top,-.5,x+.6,top+.22,.5,tgC('#c6ccd4'),.5);tgBox(m,x-.5,top+.22,-.4,x+.5,top+.27,.4,tgC('#9aa0a8'),.5)}   // climatisation de toit
  tgBox(m,-hl+.1,top-.1,-.7,hl-.5,top+.03,.7,tgC('#b8bec6'),.4);                                    // gouttière de toit
  if(nose){tgBox(m,hl-.06,top*.62,-.9,hl+.02,top*.62+.06,-.15,K,.3);tgBox(m,hl-.06,top*.62,.15,hl+.02,top*.62+.06,.9,K,.3);                 // essuie-glaces
    for(const s of[-1,1]){tgBox(m,hl-.07,.82,s*.5,hl,.96,s*.8,RD,.99);tgBox(m,hl-.07,.98,s*.5,hl,1.08,s*.8,tgC('#fff6c8'),.99);tgBox(m,hl-.1,.68,s*.35,hl+.05,.8,s*.55,K,.4)}}   // feux rouge/blanc et tampons
  tgBox(m,-hl-.03,1.0,-.5,-hl+.02,top-1.0,.5,tgC('#30343a'),.3);for(const s of[-1,1])tgBox(m,-hl-.05,1.1,s*.5,-hl,1.5,s*.8,RD,.99)   // arrière
}

function tgBogie(m,x,w,r){tgBox(m,x-1.0,.28,-w*.78,x+1.0,.62,w*.78,tgC('#1c1e22'),.2);for(const s of[-1,1])for(const dx of[-.7,.7]){tgDsc(m,x+dx,r,s*(w*.8),r,tgC('#26282c'),.3,16);tgDsc(m,x+dx,r,s*(w*.8+.01),r*.45,tgC('#9aa0a8'),.7,10)}}
function tgPanto(m,x,y,col){const c=col||tgC('#23262b');tgBox(m,x-.5,y,-.5,x+.5,y+.05,-.46,c,.4);tgBox(m,x-.5,y,.46,x+.5,y+.05,.5,c,.4);
  tgBox(m,x-.5,y+.05,-.04,x,y+.95,.0,c,.5);tgBox(m,x-.5,y+.05,.0,x,y+.95,.04,c,.5);tgBox(m,x-.2,y+.9,-.5,x+.05,y+.97,.5,tgC('#7a7f88'),.6)}
function tgTGV(lod){
  const m=tgM(),L=22,hl=L/2,W=1.45,WH=tgC('#eef1f5'),BL=tgC('#1b3a82'),RD=tgC('#d4202a'),e=3.6;
  const st=[{x:-hl,w:W*.96,y0:.55,y1:3.3,e},{x:-hl+.3,w:W,y0:.5,y1:3.45,e},{x:hl-5.5,w:W,y0:.5,y1:3.45,e},{x:hl-3.6,w:W*.97,y0:.55,y1:3.25,e:3.4},{x:hl-2.2,w:W*.85,y0:.62,y1:2.7,e:3},{x:hl-1.0,w:W*.6,y0:.8,y1:2.15,e:2.6},{x:hl,w:W*.34,y0:1.0,y1:1.7,e:2.4}];
  tgBody(m,st,(i,j,p)=>p[1]<1.05?tgC('#6b7078'):(p[1]<1.5?BL:WH),.8,40);
  tgBody(m,[{x:-hl+.3,w:W*.97,y0:2.2,y1:2.28,e:4},{x:hl-5.5,w:W*.97,y0:2.2,y1:2.28,e:4}],RD,.6,24);                        // filet rouge
  for(const s of[-1,1]){for(let k=0;k<7;k++){const x=-hl+1.5+k*2.1;tgBox(m,x,1.95,s*(W+.005),x+1.3,2.95,s*(W+.02),tgC('#202a3c'),.95)}
    tgBox(m,hl-5.4,1.9,s*(W*.99+.003),hl-4.3,2.9,s*(W+.02),tgC('#202a3c'),.95)}
  // pare-brise
  tgGrid(m,[[[hl-3.3,3.15,-.88],[hl-3.3,3.15,.88]],[[hl-1.5,2.25,-.52],[hl-1.5,2.25,.52]]],tgC('#141a26'),.95,true);
  tgBox(m,hl-.08,1.15,-.28,hl+.02,1.5,.28,tgC('#fff6c8'),.99);                                                         // phare
  tgBox(m,hl-.04,.7,-.3,hl+.02,1.0,.3,tgC('#4a4f58'),.3);                                                              // attelage
  tgBogie(m,hl-3.4,W,.46);tgBogie(m,-hl+3.2,W,.46);tgBogie(m,0,W,.46);
  tgPanto(m,-hl+6.5,3.45);
  tgBox(m,-hl+.2,3.4,-.5,hl-6.4,3.52,.5,tgC('#c4c9d0'),.4);
  tgTrainDet(m,hl,W,3.45,[-8.4,-3.6,.4,4.4],true);for(const s of[-1,1]){tgBox(m,hl-5.7,.95,s*(W*.99),hl-3.7,1.25,s*(W+.02),tgC('#262a31'),.5);tgBox(m,hl-3.4,2.7,s*.6,hl-2.0,2.78,s*.9,tgC('#c8cdd4'),.6)}   // marchepied, pare-soleil
  m.gl=[[hl,1.3,0,3,[255,240,200]]];return m}
function tgRER(lod){
  const m=tgM(),L=20,hl=L/2,W=1.5,e=6;
  tgBody(m,[{x:-hl,w:W*.96,y0:.55,y1:4.2,e},{x:-hl+.3,w:W,y0:.5,y1:4.35,e},{x:hl-.3,w:W,y0:.5,y1:4.35,e},{x:hl,w:W*.96,y0:.55,y1:4.2,e}],(i,j,p)=>p[1]<.95?tgC('#4b5058'):(p[1]>4.05?tgC('#2c6fb4'):tgC('#c8ced6')),.85,36);
  for(const s of[-1,1]){for(let f=0;f<2;f++){const y=1.25+f*1.65;for(let k=0;k<6;k++){const x=-hl+1.6+k*2.75;tgBox(m,x,y,s*(W+.005),x+1.25,y+.9,s*(W+.02),tgC('#1e2b3d'),.95)}}
    for(const x of[-hl+.2+0,-5.5,.0+.2,5.2]){if(x<-hl+.1)continue;tgBox(m,x+.55,.75,s*(W+.006),x+1.45,3.75,s*(W+.03),tgC('#2a6bb0'),.5);tgBox(m,x+.98,.8,s*(W+.03),x+1.02,3.7,s*(W+.04),tgC('#101820'),.3)}   // portes bleues
    tgBox(m,-hl+.3,2.55,s*(W+.012),hl-.3,2.7,s*(W+.022),tgC('#a8b0ba'),.4)}
  tgBox(m,hl-.04,1.2,-.9,hl+.04,3.8,.9,tgC('#1c2634'),.95);tgBox(m,hl-.06,.9,-1.0,hl+.04,1.1,-.7,tgC('#fff6c8'),.99);tgBox(m,hl-.06,.9,.7,hl+.04,1.1,1.0,tgC('#fff6c8'),.99);
  tgBox(m,hl-.07,3.9,-.5,hl,4.15,.5,tgC('#ffb020'),.99);
  tgBogie(m,hl-3.0,W,.46);tgBogie(m,-hl+3.0,W,.46);tgPanto(m,2.5,4.35);tgPanto(m,-3.5,4.35);
  tgBox(m,-hl+.3,4.3,-.8,hl-.3,4.45,.8,tgC('#9aa2ac'),.5);
  tgTrainDet(m,hl,W,4.35,[-8.4,-2.8,2.8,8.4].map(x=>x-1.5+.5),true);for(const s of[-1,1])for(let k=0;k<6;k++)tgBox(m,-hl+1.6+k*2.75,.98,s*(W+.004),-hl+2.85+k*2.75,1.02,s*(W+.012),tgC('#8a919a'),.4);   // rainures de bas de caisse
  m.gl=[[hl,1.0,0,2.5,[255,240,200]]];return m}
function tgMetro(lod){
  const m=tgM(),L=16,hl=L/2,W=1.3,e=5;
  tgBody(m,[{x:-hl,w:W*.94,y0:.45,y1:3.0,e:4},{x:-hl+.5,w:W,y0:.4,y1:3.2,e},{x:hl-.8,w:W,y0:.4,y1:3.2,e},{x:hl-.2,w:W*.88,y0:.5,y1:3.0,e:3.5},{x:hl,w:W*.7,y0:.7,y1:2.5,e:3}],(i,j,p)=>p[1]<.95?tgC('#3e444c'):(p[1]<1.6?tgC('#3d9a52'):tgC('#dfe5ea')),.8,36);
  for(const s of[-1,1]){for(let k=0;k<5;k++){const x=-hl+1.0+k*2.9;tgBox(m,x+.2,1.1,s*(W+.005),x+2.2,2.4,s*(W+.02),tgC('#223042'),.95)}
    for(const x of[-hl+2.8,-hl+8.6]){tgBox(m,x,.6,s*(W+.012),x+1.3,2.8,s*(W+.03),tgC('#2f8a48'),.5);tgBox(m,x+.63,.65,s*(W+.03),x+.67,2.75,s*(W+.04),tgC('#0f1a14'),.3)}}
  tgBox(m,hl-.04,1.1,-.8,hl+.04,2.7,.8,tgC('#182233'),.95);tgBox(m,hl-.06,.8,-.9,hl+.04,1.0,-.6,tgC('#fff6c8'),.99);tgBox(m,hl-.06,.8,.6,hl+.04,1.0,.9,tgC('#fff6c8'),.99);
  tgBox(m,hl-.05,2.75,-.4,hl,2.95,.4,tgC('#2f8a48'),.99);
  tgBogie(m,hl-2.6,W,.42);tgBogie(m,-hl+2.6,W,.42);
  tgBox(m,-hl+.5,3.18,-.5,hl-.5,3.3,.5,tgC('#aab2ba'),.4);
  tgTrainDet(m,hl,W,3.2,[-5.2,-.1],true);for(const s of[-1,1])for(let k=0;k<5;k++)tgBox(m,-hl+1.0+k*2.9+.2,2.42,s*(W+.004),-hl+1.0+k*2.9+2.2,2.5,s*(W+.012),tgC('#3d9a52'),.4);   // bandeau vert au-dessus des vitres
  m.gl=[[hl,.9,0,2.2,[255,240,200]]];return m}
function tgTram(lod){
  const m=tgM(),L=14,hl=L/2,W=1.2,e=4.5;
  tgBody(m,[{x:-hl,w:W*.9,y0:.4,y1:3.0,e:3.4},{x:-hl+.6,w:W,y0:.35,y1:3.2,e},{x:-.12,w:W,y0:.35,y1:3.2,e},{x:-.12,w:W*.94,y0:.35,y1:3.15,e},{x:.12,w:W*.94,y0:.35,y1:3.15,e},{x:.12,w:W,y0:.35,y1:3.2,e},{x:hl-.6,w:W,y0:.35,y1:3.2,e},{x:hl,w:W*.9,y0:.4,y1:3.0,e:3.4}],(i,j,p)=>p[1]<.85?tgC('#3a4048'):(p[1]>2.95?tgC('#c8ced6'):tgC('#f2f4f6')),.85,34);
  tgBody(m,[{x:-hl+.4,w:W*1.003,y0:.75,y1:1.05,e},{x:hl-.4,w:W*1.003,y0:.75,y1:1.05,e}],tgC('#e86a1a'),.6,24);         // bandeau orange
  for(const s of[-1,1]){tgBox(m,-hl+.9,1.2,s*(W+.004),hl-.9,2.75,s*(W+.016),tgC('#223044'),.95);
    for(const x of[-hl+2.4,-1.0,.6+.5,hl-3.6]){tgBox(m,x+.0,1.2,s*(W+.01),x+.04,2.75,s*(W+.022),tgC('#f2f4f6'),.5);tgBox(m,x+.9,1.2,s*(W+.01),x+.94,2.75,s*(W+.022),tgC('#f2f4f6'),.5)}}
  tgBox(m,hl-.04,1.2,-.85,hl+.05,2.75,.85,tgC('#182233'),.95);tgBox(m,hl-.07,.65,-.95,hl+.05,.8,-.65,tgC('#fff6c8'),.99);tgBox(m,hl-.07,.65,.65,hl+.05,.8,.95,tgC('#fff6c8'),.99);
  tgBox(m,hl-.06,2.8,-.5,hl,2.95,.5,tgC('#e86a1a'),.99);
  for(const x of[hl-2.2,-hl+2.2,0])tgBogie(m,x,W*.95,.36);
  tgPanto(m,-hl+3.5,3.2);tgBox(m,-hl+.5,3.18,-.55,hl-.5,3.3,.55,tgC('#aab2ba'),.4);
  tgTrainDet(m,hl,W,3.2,[-4.0,-1.2,1.4,4.2],true);for(const s of[-1,1])tgBox(m,-hl+.9,2.78,s*(W+.004),hl-.9,2.82,s*(W+.012),tgC('#e86a1a'),.4);tgBox(m,-.06,2.9,-.9,.06,3.2,.9,tgC('#2a2d33'),.3);   // soufflet central
  m.gl=[[hl,.8,0,2,[255,240,200]]];return m}
/* ---------- voie ferrée, passage à niveau, gare ---------- */
function tgRails(lod){      // un tronçon de voie de 4 m de long (axe x), ballast + traverses + 2 rails
  const m=tgM(),G=tgC('#8a857d'),T=tgC('#6a5238'),R=tgC('#9aa0a8');
  tgBox(m,-2,0,-1.6,2,.14,1.6,G,.05);for(let k=0;k<8;k++)tgBox(m,-1.9+k*.5,.14,-1.3,-1.7+k*.5,.2,1.3,T,.1);
  for(const z of[-.72,.72]){tgBox(m,-2,.2,z-.04,2,.31,z+.04,R,.85);tgBox(m,-2,.31,z-.025,2,.37,z+.025,tgC('#c8ced6'),.9)}
  return m}
function tgCrossing(lod){   // passage à niveau : 2 barrières rouge et blanc, croix de Saint-André, feux rouges clignotants
  const m=tgM(),RD=tgC('#d4202a'),WH=tgC('#f4f4f4'),K=tgC('#1c1e22');
  for(const s of[-1,1]){const z=s*3.6;tgBox(m,-.12,0,z-.12,.12,2.6,z+.12,K,.5);
    for(let k=0;k<10;k++){const a=-.4+k*.5;tgBox(m,-.06,2.1+.0,Math.min(z,s*.2)+(s<0?k*.34:-k*.34+0),.0,2.2,0,K,.3);break}
    for(let k=0;k<9;k++){const z0=s*(3.4-k*.38),z1=s*(3.4-(k+1)*.38);tgBox(m,-.06,2.05,Math.min(z0,z1),.06,2.2,Math.max(z0,z1),k%2?WH:RD,.5)}
    tgBox(m,-.9,2.0,z-.03,.9,2.12,z+.03,K,.4);                                                                          // croix (bras 1)
    tgGrid(m,[[[-.8,2.0,z-.03],[.8,2.5,z-.03]],[[-.8,2.1,z-.03],[.8,2.6,z-.03]]],WH,.5,true);tgGrid(m,[[[.8,2.0,z-.03],[-.8,2.5,z-.03]],[[.8,2.1,z-.03],[-.8,2.6,z-.03]]],WH,.5,true);
    for(const dx of[-.3,.3])tgSphere(m,dx,2.95,z,.17,.17,.06,RD,.99,10)}
  m.gl=[[0,2.95,-3.6,1.4,[255,40,40]],[0,2.95,3.6,1.4,[255,40,40]]];return m}
function tgPole(lod){       // mât de caténaire avec console et fil
  const m=tgM(),K=tgC('#6f757e');tgBox(m,-.1,0,-.1,.1,6.0,.1,K,.5);tgBox(m,-.06,5.5,-2.4,.06,5.6,.1,K,.5);tgBox(m,-.03,5.2,-.7,.03,5.3,.7,K,.5);tgBox(m,-3,5.0,-.7,3,5.04,-.66,tgC('#2a2d33'),.4);tgBox(m,-3,5.0,.66,3,5.04,.7,tgC('#2a2d33'),.4);return m}
function tgGare(lod){
  const m=tgM(),B=tgC('#b0603f'),B2=tgC('#8a4a30'),S=tgC('#e6dcc6'),RF=tgC('#4a5668'),K=tgC('#2a2d33'),Y=tgC('#ffd681');
  tgBox(m,-5.2,0,-2.6,5.2,.5,2.6,tgC('#9aa0a8'),.2);tgBox(m,-5.2,.5,2.05,5.2,.52,2.3,tgC('#f2c230'),.3);for(let k=0;k<26;k++)tgBox(m,-5.2+k*.4,.5,1.5,-5.2+k*.4+.2,.51,2.0,tgC('#8a909a'),.1);   // quai, ligne jaune, dalles
  tgBox(m,-4.2,.5,-2.4,4.2,4.2,.6,B,.15);for(let k=0;k<14;k++)tgBox(m,-4.2,.7+k*.25,.58,4.2,.74+k*.25,.62,B2,.1);                // hall en briques, joints
  for(const x of[-4.3,4.1])tgBox(m,x,.5,.55,x+.2,4.3,.66,S,.3);tgBox(m,-4.3,4.1,.55,4.3,4.3,.68,S,.3);tgBox(m,-4.3,.5,.55,4.3,.7,.68,S,.3);   // chaînages, soubassement
  for(let k=0;k<6;k++){const x=-3.4+k*1.3;tgBox(m,x-.05,1.5,.58,x+.75,3.3,.62,S,.3);tgBox(m,x,1.6,.6,x+.7,3.2,.64,Y,.99);tgBox(m,x+.34,1.6,.63,x+.36,3.2,.67,S,.3);tgBox(m,x,2.38,.63,x+.7,2.42,.67,S,.3);
    tgGrid(m,[[[x-.05,3.3,.6],[x+.75,3.3,.6]],[[x+.35,3.6,.62],[x+.35,3.6,.62]]],S,.3,true);tgBox(m,x-.1,1.42,.58,x+.8,1.5,.72,S,.3)}
  tgBox(m,-1.0,.5,.57,1.0,2.4,.66,tgC('#1c2634'),.9);tgBox(m,-.02,.5,.66,.02,2.4,.68,K,.4);tgBox(m,-1.15,2.4,.55,1.15,2.55,.7,S,.3);for(const s of[-1,1])for(let k=0;k<3;k++)tgBox(m,s*(1.2+k*.25),.5,.9,s*(1.2+k*.25)+.1,1.3,1.1,tgC('#7a5a32'),.2);
  for(let q=0;q<5;q++)tgBox(m,-4.5+q*.2,4.2+q*.04,-2.6,4.5-q*.2,4.2+q*.04+.06,.95,q%2?RF:tgMix(RF,[.8,.8,.85],.2),.3);                       // toit en gradins (ardoises)
  tgBox(m,-4.5,4.5,-2.6,4.5,4.62,.95,RF,.3);tgBox(m,-4.6,4.62,-2.6,4.6,4.7,.95,tgS,.3);
  tgBox(m,-1.3,4.7,-1.2,1.3,7.5,-.1,B,.15);for(let k=0;k<10;k++)tgBox(m,-1.3,4.9+k*.26,-.12,1.3,4.94+k*.26,-.08,B2,.1);tgBox(m,-1.5,7.5,-1.3,1.5,7.7,.05,S,.3);
  tgDsc(m,0,6.1,-.07,1.0,S,.5,24);tgDsc(m,0,6.1,-.075,.88,tgC('#f6f2e6'),.7,22);tgBox(m,-.03,6.1,-.08,.03,6.85,-.07,K,.4);tgBox(m,0,6.07,-.08,.5,6.13,-.07,K,.4);
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;tgBox(m,Math.cos(a)*.78-.025,6.1+Math.sin(a)*.78-.025,-.09,Math.cos(a)*.78+.025,6.1+Math.sin(a)*.78+.025,-.07,K,.4)}
  for(let q=0;q<6;q++)tgBox(m,-1.4+q*.2,7.7+q*.15,-1.2+q*.2,1.4-q*.2,7.85+q*.15,0-.1-q*.1+.9,q%2?RF:tgMix(RF,[.8,.8,.85],.2),.3);tgBox(m,-.03,8.6,-.4,.03,9.2,-.34,tgC('#d9b54a'),.9);
  tgBox(m,-4.2,4.62,-1.6,-3.7,5.8,-1.1,B2,.15);tgBox(m,-4.25,5.8,-1.65,-3.65,5.9,-1.05,tgS,.3);                                                      // cheminée
  tgBox(m,-5.2,3.7,.95,5.2,3.82,2.5,tgC('#c8ced6'),.4);tgBox(m,-5.2,3.82,.95,5.2,3.9,2.5,tgS,.3);for(let k=0;k<22;k++)tgBox(m,-5.1+k*.47,3.7,.95,-5.1+k*.47+.04,3.82,2.5,tgC('#9aa0a8'),.3);
  for(const x of[-4.7,-1.6,1.6,4.7]){tgBox(m,x-.08,.5,2.2,x+.08,3.7,2.36,tgC('#4a4f58'),.5);tgGrid(m,[[[x,3.7,2.28],[x,3.7,2.28]],[[x,3.1,1.6],[x,3.1,1.6]]],K,.4,true);tgBox(m,x-.05,3.0,1.6,x+.05,3.6,2.2,K,.4)}   // poteaux et consoles
  for(const x of[-3.2,-.1,3.0]){tgBox(m,x-.5,.52,1.0,x+.5,.9,1.3,tgC('#7a5a32'),.2);tgBox(m,x-.5,.9,1.0,x+.5,1.3,1.06,tgC('#7a5a32'),.2);for(const q of[-.45,.45])tgBox(m,x+q-.03,.52,1.0,x+q+.03,.9,1.3,K,.4)}   // bancs
  for(const x of[-4.0,4.0]){tgCyl(m,x,.5,1.2,.05,3.0,K,.5,8,.04);tgRev(m,[[.001,3.5],[.28,3.5],[.22,3.6],[.001,3.7]],tgC('#fff0b8'),.99,10);tgBox(m,x-.2,3.4,1.0,x+.2,3.5,1.4,K,.4)}   // lampadaires de quai
  tgBox(m,-3.7,2.6,.99,-2.3,3.3,1.04,tgC('#2c6fb4'),.4);tgBox(m,-3.6,2.7,.98,-2.4,3.2,1.0,tgC('#f4f4f4'),.5);tgBox(m,-3.5,2.85,.97,-2.5,3.05,.99,tgC('#2c6fb4'),.4);tgCyl(m,-3.0,.5,1.01,.04,2.1,K,.5,8,.04);   // panneau
  tgBox(m,2.2,.5,1.0,2.9,1.9,1.3,tgC('#2c6fb4'),.4);tgBox(m,2.3,1.2,.98,2.8,1.7,1.0,tgC('#1c2634'),.9);tgBox(m,2.3,.9,.98,2.8,1.1,1.0,K,.5);   // distributeur de billets
  tgCyl(m,3.6,.5,1.2,.2,.7,tgC('#3a9a5a'),.4,10,.17);tgBox(m,3.3,.5,1.5,4.2,.7,1.8,tgC('#7a5a32'),.2);for(let k=0;k<5;k++)tgSphere(m,3.35+k*.2,.85,1.65,.08,.06,.08,tgC(['#e04a6a','#f2c230','#ffffff'][k%3]),.4,6);   // poubelle, jardinière fleurie
  tgBox(m,-2.0,.5,.9,-1.2,1.1,1.5,tgC('#8a909a'),.5);tgBox(m,-2.0,1.1,.9,-1.2,1.18,1.5,tgC('#c8ced6'),.5);tgBox(m,-1.9,1.18,.95,-1.85,1.7,1.0,K,.5);   // chariot à bagages
  m.gl=[[-1.5,2.3,-.3,3,[255,200,110]],[1.5,2.3,-.3,3,[255,200,110]],[0,6.1,-.3,2,[255,240,200]]];return m}
function tgToll(lod){       // péage : grand auvent sur 6 voies, îlots avec guérites vitrées, barrières, feux vert/rouge
  const m=tgM(),W=tgC('#f4f6f8'),BL=tgC('#1f4f9a'),K=tgC('#2a2d33'),N=6,Wl=12.6;
  tgBox(m,-3.2,5.1,-Wl/2-.6,3.2,5.4,Wl/2+.6,W,.4);tgBox(m,-3.3,5.4,-Wl/2-.7,3.3,5.55,Wl/2+.7,BL,.5);tgBox(m,-3.3,5.0,-Wl/2-.7,3.3,5.1,Wl/2+.7,tgC('#c8ced6'),.4);
  for(const z of[-Wl/2-.2,Wl/2+.2]){tgBox(m,-.4,0,z-.35,.4,5.1,z+.35,W,.3)}
  for(let k=0;k<=N;k++){const z=-Wl/2+k*Wl/N,isl=k>0&&k<N;if(isl){tgBox(m,-1.6,0,z-.55,1.6,.4,z+.55,tgC('#b8bcc4'),.15);for(let t=0;t<6;t++)tgBox(m,-1.5+t*.5,.4,z-.5,-1.3+t*.5,.43,z+.5,t%2?K:tgC('#f2c230'),.2);   // îlot à damier
    tgBox(m,-.55,.4,z-.4,.55,2.5,z+.4,W,.3);tgBox(m,-.5,1.25,z-.42,.5,2.2,z+.42,tgC('#1f2c3e'),.9);tgBox(m,-.58,2.5,z-.45,.58,2.65,z+.45,BL,.4);tgBox(m,-.5,.4,z-.04,.5,1.25,z+.04,K,.4)}}
  for(let k=0;k<N;k++){const z=-Wl/2+(k+.5)*Wl/N,open=k%2===0;tgBox(m,-.05,5.0,z-.45,.05,5.08,z+.45,K,.5);tgBox(m,-.12,4.1,z-.38,.12,4.9,z+.38,K,.5);tgBox(m,-.1,4.2,z-.28,.1,4.8,z+.28,open?tgC('#33d066'):tgC('#e02828'),.99);   // feu de voie
    if(open){tgBox(m,-.1,4.3,z-.15,.1,4.7,z+.15,tgC('#e8ffe8'),.99)}
    const zb=z-Wl/N*.5+.1;for(let b=0;b<7;b++){const y0=1.1;tgBox(m,-.08+(k%2?-.9:.9)+0,y0,zb+b*.0,.0+(k%2?-.9:.9)+.08,y0+.1,zb+.0+.0,K,.1);break}}
  for(let k=0;k<N;k++){const z=-Wl/2+(k+.5)*Wl/N;const lift=k%2===0;for(let b=0;b<8;b++){const z0=z-.9+b*.22;tgBox(m,1.7,lift?2.2:1.05,z0,1.78,lift?2.3:1.15,z0+.22,b%2?W:tgC('#d4202a'),.5)}}   // lices rouge et blanc (levées ou baissées)
  tgBox(m,-3.3,5.55,-Wl/2-.7,3.3,5.62,Wl/2+.7,tgC('#e8edf2'),.5);for(let k=0;k<N+1;k++)tgBox(m,-.9,5.62,-Wl/2+k*Wl/N-.25,.9,6.3,-Wl/2+k*Wl/N+.25,BL,.4);   // enseigne bleue
  for(let k=0;k<N;k++){const z=-Wl/2+(k+.5)*Wl/N;tgBox(m,-.4,3.4,z-.5,.4,3.9,z+.5,tgC('#1c2634'),.9);tgBox(m,-.42,3.5,z-.34,.42,3.8,z-.2+.0,tgC(k%2?'#e02828':'#33d066'),.99);tgBox(m,-.42,3.5,z+.2,.42,3.8,z+.34,tgC('#f2c230'),.99);   // panneau lumineux de voie
    tgBox(m,-.3,2.7,z-.06,.3,3.3,z+.06,K,.4);tgSphere(m,.0,3.35,z,.07,.07,.07,tgC('#101114'),.9,6);                                                                                   // caméra de plaque
    tgBox(m,-2.2,0,z-.07,-2.1,.8,z+.07,tgC('#d4202a'),.5);tgBox(m,-2.2,.8,z-.07,-2.1,.88,z+.07,tgC('#f4f4f4'),.5);                                                    // bornes de sortie de voie
    if(k%2===0){tgBox(m,1.35,.4,z-.3,1.65,1.3,z+.3,tgC('#2c3a4c'),.4);tgBox(m,1.33,.9,z-.2,1.67,1.1,z+.2,tgC('#fff2c0'),.99)}}   // bornes de paiement
  for(let k=0;k<=N;k++){const z=-Wl/2+k*Wl/N;for(const x of[-3.4,3.4])tgBox(m,x-.06,0,z-.06,x+.06,.9,z+.06,tgC('#f2c230'),.4)}                                                       // bornes jaunes
  m.gl=[[0,4.6,-3,2.5,[60,255,120]],[0,4.6,3,2.5,[255,60,60]]];return m}
function tgGantry(lod){     // portique à panneaux verts
  const m=tgM(),K=tgC('#7a808a'),GR=tgC('#1f7a46'),WH=tgC('#f4f6f8'),Wl=12;
  for(const z of[-Wl/2-.3,Wl/2+.3]){tgBox(m,-.18,0,z-.18,.18,6.2,z+.18,K,.6)}
  tgBox(m,-.25,5.6,-Wl/2-.4,.25,6.2,Wl/2+.4,K,.6);for(let k=0;k<12;k++){tgBox(m,-.1,5.65,-Wl/2+k*Wl/12,.1,6.15,-Wl/2+k*Wl/12+.05,K,.5)}
  for(const [z0,z1] of[[-5.2,-1.6],[1.0,5.0]]){tgBox(m,-.14,3.6,z0,.14,5.55,z1,GR,.4);tgBox(m,-.16,3.66,z0+.1,.16,3.7,z1-.1,WH,.5);tgBox(m,-.16,5.42,z0+.1,.16,5.46,z1-.1,WH,.5);tgBox(m,-.16,3.66,z0+.1,.16,5.46,z0+.14,WH,.5);tgBox(m,-.16,3.66,z1-.14,.16,5.46,z1-.1,WH,.5)
    tgBox(m,-.17,4.1,z0+.5,.17,4.18,z1-.6,WH,.5);tgBox(m,-.17,4.6,z0+.5,.17,4.7,z0+(z1-z0)*.6,WH,.5);tgBox(m,-.17,4.9,z0+.5,.17,5.0,z0+(z1-z0)*.4,WH,.5);
    tgBox(m,-.17,4.35,z1-1.1,.17,4.45,z1-.45,tgC('#f2c230'),.5)}
  return m}
function tgGlissiere(lod){const m=tgM(),K=tgC('#b4bac2');for(let k=0;k<=4;k++)tgBox(m,-2+k*1-.04,0,-.04,-2+k*1+.04,.7,.04,tgC('#6a6f78'),.4);
  tgBody(m,[{x:-2,w:.05,y0:.42,y1:.72,e:2},{x:2,w:.05,y0:.42,y1:.72,e:2}],K,.7,10);tgBox(m,-2,.5,-.09,2,.6,-.04,K,.7);return m}
function tgLampHaute(lod){const m=tgM(),K=tgC('#6a6f78');tgCyl(m,0,0,0,.3,.5,tgC('#9a9690'),.3,10,.2);tgBox(m,-.06,8.8,-2.3,.06,9.0,.06,K,.5);tgBox(m,-.25,8.7,-2.4,.25,8.8,-1.6,tgC('#fff2c0'),.99);tgGrid(m,[[[0,8.95,0],[0,8.95,2.0]],[[0,8.3,0],[0,9.0,1.0]]],K,.4,true);tgCyl(m,0,0,0,.14,9.0,K,.5,10,.09);tgBox(m,-.06,8.8,-.06,.06,9.0,2.1,K,.5);tgBox(m,-.25,8.7,1.6,.25,8.8,2.4,tgC('#fff2c0'),.99);m.gl=[[0,8.6,2,4,[255,230,170]]];return m}
function tgPanneauAutoroute(lod){const m=tgM();tgBox(m,-.08,0,-.08,.08,3.2,.08,tgC('#6a6f78'),.5);tgBox(m,-.1,2.0,-1.1,.1,3.4,1.1,tgC('#1f4f9a'),.4);tgBox(m,-.11,2.07,-1.03,.11,2.13,1.03,tgC('#f4f6f8'),.5);tgBox(m,-.11,3.27,-1.03,.11,3.33,1.03,tgC('#f4f6f8'),.5);tgBox(m,-.11,2.07,-1.03,.11,3.33,-.97,tgC('#f4f6f8'),.5);tgBox(m,-.11,2.07,.97,.11,3.33,1.03,tgC('#f4f6f8'),.5);
  tgBody(m,[{x:-.1,w:.5,y0:2.3,y1:2.5,e:2},{x:.1,w:.5,y0:2.3,y1:2.5,e:2}],tgC('#f4f6f8'),.5,10);tgBox(m,-.11,2.55,-.6,.11,3.1,.5,tgC('#f4f6f8'),.5);return m}
/* ---------- zone industrielle ---------- */
function tgCheminee(m,x,z,h,r){const n=Math.round(h/1.2);for(let k=0;k<n;k++){const y=k*h/n,t=k/n;tgCyl(m,x,y,z,r*(1-.22*t),h/n+.01,k%2?tgC('#f4f4f4'):tgC('#c9302c'),.4,lod12(),r*(1-.22*(k+1)/n))}tgCyl(m,x,h,z,r*.86,.25,tgC('#3a3d44'),.4,12,r*.8)}
const lod12=()=>14;
function tgUsine(lod){
  const m=tgM(),B=tgC('#a29a8c'),D=tgC('#5a6068');
  tgBox(m,-6,0,-3.2,6,5.0,3.2,B,.15);for(let k=0;k<12;k++)tgBox(m,-6.02+k,.4,-3.22,-5.98+k,5.0,-3.19,tgDarker(B,.82),.1);
  for(let k=0;k<4;k++){const x0=-6+k*3;tgGrid(m,[[[x0,5.0,-3.4],[x0,5.0,3.4]],[[x0,6.6,3.4],[x0,6.6,3.4]]],B,.15,true);tgGrid(m,[[[x0,5.0,-3.4],[x0+3,5.0,-3.4]],[[x0,6.6,-3.4],[x0+3,6.6,-3.4]]],tgC('#6a707a'),.4,true)}
  tgBox(m,-6.1,4.95,-3.4,6.1,5.1,3.4,D,.3);
  for(const x of[-3.2,.4,3.8])tgBox(m,x,.5,-3.25,x+2.4,1.6,-3.2,tgC('#2a3442'),.9);tgBox(m,-1.2,.0,-3.3,1.2,3.2,-3.2,tgC('#8a9098'),.5);       // fenêtres basses, porte roulante
  for(let k=0;k<6;k++)tgBox(m,-1.15,.4+k*.46,-3.32,1.15,.45+k*.46,-3.28,tgC('#6a7078'),.3);
  tgCheminee(m,-4.6,-1.4,12,.7);tgCheminee(m,-2.8,-1.4,10,.6);tgCheminee(m,4.8,-1.0,13.5,.75);
  tgSmoke(m,-4.6,12.2,-1.4,6,.85,[.45,.5,.42]);tgSmoke(m,-2.8,10.2,-1.4,5,.7,[.5,.52,.44]);tgSmoke(m,4.8,13.7,-1.0,7,.95,[.42,.48,.4]);
  for(let k=0;k<3;k++){tgCyl(m,6.8,0,-1.6+k*1.6,.8,5.8,tgC('#c8ced6'),.7,16,.8);tgSphere(m,6.8,5.8,-1.6+k*1.6,.8,.5,.8,tgC('#b4bac2'),.7,14)}       // silos
  tgBox(m,6.7,0,-2.4,6.9,6.0,3.4,tgC('#6a7078'),.3);
  for(let k=0;k<4;k++){const x=-5.2+k*1.5;tgBox(m,x,.5,3.2,x+.1,4.8,3.3,tgC('#7a808a'),.5)}tgBox(m,-5.3,4.8,3.15,.5,4.95,3.35,tgC('#7a808a'),.5);   // tuyauterie
  for(let k=0;k<3;k++){const x=-5+k*2.4;tgBox(m,x,2.4,-3.25,x+1.6,3.9,-3.2,tgC('#2a3442'),.9);tgBox(m,x-.05,2.36,-3.28,x+1.65,2.42,-3.18,tgC('#d9d4c8'),.3);tgBox(m,x+.78,2.4,-3.28,x+.82,3.9,-3.18,tgC('#d9d4c8'),.3)}   // fenêtres hautes
  for(let k=0;k<5;k++)tgBox(m,-1.3+k*.5,0,-3.5,-1.3+k*.5+.25,.4,-3.2,k%2?tgC('#f2c230'):K0(),.3);                                                                              // marches rayées jaune/noir
  for(const x of[-4.4,0.6,4.0])tgBox(m,x-.4,5.1,-1.2,x+.4,5.7,.2,tgC('#9aa0a8'),.5);for(const x of[-4.4,0.6,4.0])tgCyl(m,x,5.7,-.5,.2,.5,tgC('#6a707a'),.5,10,.2);                    // extracteurs de toit
  tgBox(m,-6.5,0,-4.6,7.3,.12,-4.55,tgC('#4a4f58'),.3);for(let k=0;k<30;k++)tgBox(m,-6.5+k*.46,.12,-4.6,-6.5+k*.46+.05,1.5,-4.55,tgC('#6a6f78'),.4);tgBox(m,-6.5,1.5,-4.62,7.3,1.56,-4.52,tgC('#4a4f58'),.4);   // clôture
  const pp=(x0,y,z0,x1)=>tgCylX(m,x0,x1,y,z0,.14,tgC('#6a6f78'),.6,10);pp(-6,4.1,3.45,6);for(let k=0;k<7;k++)tgBox(m,-5.5+k*1.8,4.0,3.4,-5.4+k*1.8,4.2,3.5,tgC('#c9302c'),.4);                                   // tuyau avec brides
  tgCyl(m,-2.2,0,3.0,.12,4.0,tgC('#6a6f78'),.5,8,.12);tgSphere(m,-2.2,4.1,3.45,.2,.2,.2,tgC('#6a6f78'),.6,8);
  m.gl=[[-4.6,12,-1.4,3,[255,150,60]]];return m}
const K0=()=>tgC('#22242a');
function tgPollueur(lod){      // « le chelou qui pollue » : réacteur rouillé aux tuyaux tordus, cuve de boue verte lumineuse, fumée toxique, tête de mort
  const m=tgM(),RU=tgC('#7a4a2a'),RU2=tgC('#5a3820'),GR=tgC('#7dff3a'),GR2=tgC('#3fd01c');
  tgCyl(m,0,0,0,2.2,.5,tgC('#4a4f58'),.3,24,2.4);
  tgRev(m,[[2.0,.5],[2.4,1.6],[2.5,3.4],[2.1,4.8],[1.2,5.8],[.35,6.4]],(a,j,p)=>tgMix(RU2,RU,.5+.5*Math.sin(p[1]*3.1+j)),.25,lod?14:28,.05);
  for(let k=0;k<4;k++)tgRev(m,[[2.55,1.3+k*1.1],[2.6,1.36+k*1.1],[2.6,1.46+k*1.1],[2.55,1.52+k*1.1]],tgC('#3a2418'),.2,lod?14:28);   // cerclages
  // hublot et gueule : tête de mort moulée dans la cuve (z<0 = face)
  tgSphere(m,-.0,3.5,-2.45,.8,.8,.18,tgC('#e8e2c8'),.3,12);tgSphere(m,-.0,2.95,-2.38,.5,.4,.15,tgC('#e8e2c8'),.3,10);
  for(const s of[-1,1])tgSphere(m,s*.32,3.6,-2.6,.22,.26,.1,GR,.99,10);tgBox(m,-.08,3.2,-2.62,.08,3.45,-2.5,tgC('#2a2a20'),.2);
  for(let k=0;k<5;k++)tgBox(m,-.4+k*.2,2.75,-2.5,-.4+k*.2+.11,3.0,-2.4,tgC('#e8e2c8'),.3);
  // bac de boue toxique
  tgBox(m,2.9,0,-2.4,6.4,.7,2.4,tgC('#4a4f58'),.3);tgBox(m,3.0,.68,-2.3,6.3,.76,2.3,GR2,.99);tgSphere(m,4.2,.8,-.8,.4,.22,.4,GR,.99,8);tgSphere(m,5.2,.78,.9,.3,.18,.3,GR,.99,8);tgSphere(m,3.9,.78,1.4,.25,.15,.25,GR,.99,8);
  // tuyaux tordus qui crachent
  for(let k=0;k<3;k++){const z=-1.6+k*1.6;const P=[];const rings=[];for(let i=0;i<=8;i++){const t=i/8,x=-2.3-t*2.6+Math.sin(t*5+k)*.25,y=1.2+k*.9+Math.sin(t*3.4+k*2)*.7,zz=z+Math.cos(t*4+k)*.45,row=[];for(let j=0;j<10;j++){const a=j/10*Math.PI*2;row.push([x,y+.22*Math.cos(a),zz+.22*Math.sin(a)])}rings.push(row)}
    tgGrid(m,rings,(i,j)=>tgMix(RU,tgC('#6a6f78'),(i%2)*.5),.5);tgSphere(m,-4.9,1.2+k*.9+Math.sin(3.4+k*2)*.7,z+Math.cos(4+k)*.45,.27,.27,.27,GR,.99,8)}
  // fumée verdâtre
  for(let k=0;k<9;k++){const t=k/8;tgSphere(m,Math.sin(k*1.7)*.5+t*1.6,6.5+t*4.2,Math.cos(k*2.1)*.5,.7+t*1.3,.55+t*.9,.7+t*1.3,tgMix([.36,.62,.2],[.45,.5,.4],t),.05,12)}
  for(let k=0;k<5;k++)tgCyl(m,-1.0+k*.7,.0,3.3,.34,.9,k%2?tgC('#d9c020'):tgC('#4f9a2a'),.5,12,.34),tgBox(m,-1.34+k*.7,.65,2.95,-.66+k*.7,.72,3.65,tgC('#2a2a2a'),.3);   // fûts
  for(let k=0;k<14;k++){const a=k/14*Math.PI*2;tgSphere(m,2.5*Math.cos(a)*1.02,1.4,2.5*Math.sin(a)*1.02,.07,.07,.07,tgC('#b8b2a2'),.6,6);tgSphere(m,2.55*Math.cos(a),3.6+Math.sin(k)*.0,2.55*Math.sin(a),.07,.07,.07,tgC('#b8b2a2'),.6,6)}   // rivets
  for(let k=0;k<7;k++){const a=-.7+k*.23;tgCyl(m,Math.sin(a)*2.1,5.0+Math.cos(a*3)*.2,Math.cos(a)*2.1,.07,.9,tgC('#c8c2b0'),.5,6,.01)}                                                                 // piques
  tgBox(m,1.2,.5,-2.55,1.4,5.2,-2.4,K0(),.4);for(let k=0;k<12;k++)tgBox(m,.95,.7+k*.4,-2.52,1.65,.74+k*.4,-2.46,K0(),.4);                                                                       // échelle
  tgDsc(m,-1.4,2.2,-2.52,.42,tgC('#e8e2c8'),.5,18);tgDsc(m,-1.4,2.2,-2.53,.36,tgC('#1c1e22'),.5,16);tgBox(m,-1.43,2.2,-2.54,-1.37,2.55,-2.52,tgC('#ff3030'),.99);for(let k=0;k<8;k++){const a=-2.4+k*.55;tgBox(m,-1.4+Math.cos(a)*.3-.02,2.2+Math.sin(a)*.3-.02,-2.56,-1.4+Math.cos(a)*.3+.02,2.2+Math.sin(a)*.3+.02,-2.54,tgC('#e8e2c8'),.4)}   // manomètre
  tgGrid(m,[[[3.1,1.6,-2.3],[4.1,1.6,-2.3]],[[3.6,2.6,-2.3],[3.6,2.6,-2.3]]],tgC('#f2c230'),.5,true);tgBox(m,3.55,1.85,-2.31,3.65,2.2,-2.29,K0(),.4);tgBox(m,3.55,1.72,-2.31,3.65,1.78,-2.29,K0(),.4);tgCyl(m,3.6,.0,-2.3,.04,1.6,K0(),.5,6,.04);   // panneau danger
  for(let k=0;k<10;k++){const a=k*1.9;tgSphere(m,3.6+(k%5)*.6,.85+((k*13)%5)*.07,-1.4+((k*7)%6)*.55,.09,.09,.09,tgC('#c8ff90'),.99,6)}                                                         // bulles
  m.gl=[[4.5,1.1,0,6,[110,255,60]],[0,3.5,-2.6,3.5,[140,255,70]],[-1.4,2.2,-2.6,1.5,[255,60,60]]];return m}
function tgContainers(lod){
  const m=tgM(),cs=['#c8452f','#2f6fb4','#d9a02a','#3a9a5a','#8a8f98','#b04a8a'];
  const box=(x,y,z,c)=>{const C=tgC(c);tgBox(m,x,y,z,x+6.0,y+2.55,z+2.45,C,.35);for(let k=0;k<24;k++)tgBox(m,x+.12+k*.24,y+.1,z-.012,x+.15+k*.24,y+2.45,z,tgDarker(C,.78),.1);tgBox(m,x+5.9,y+.1,z,x+6.0,y+2.5,z+2.45,tgDarker(C,.7),.2);
    for(const dx of[0,5.85])for(const dz of[0,2.3])tgBox(m,x+dx,y,z+dz,x+dx+.15,y+2.55,z+dz+.15,tgC('#2a2d33'),.4);
    for(const sd of[0,2.45]){const zz=z+sd+(sd?.0:-.0);for(const dx of[.25,.45])tgBox(m,x+5.55+dx*.5,y+.2,zz+(sd?.0:-.03),x+5.6+dx*.5,y+2.4,zz+(sd?.03:.0),tgC('#b8b2a2'),.7)}   // barres de verrouillage
    tgBox(m,x+1.2,y+1.0,z-.02,x+3.2,y+1.5,z+.0,tgC('#f4f4f4'),.4);tgBox(m,x+1.3,y+1.1,z-.03,x+2.2,y+1.4,z-.015,tgDarker(C,.5),.4)};
  box(-6.1,0,-2.5,cs[0]);box(.1,0,-2.5,cs[1]);box(-6.1,2.55,-2.5,cs[2]);box(.1,2.55,-2.5,cs[3]);box(-3.0,0,.1,cs[4]);box(-3.0,2.55,.1,cs[5]);
  return m}
function tgGrue(lod){        // vraie grue à tour : socle béton, mât treillis, tourelle avec cabine, flèche à chariot et crochet, contre-flèche avec contrepoids
  const m=tgM(),Y=tgC('#f0b81a'),K=tgC('#33373e'),G=tgC('#9aa0a8'),w=.55,H=24,n=16,hs=H/n;
  tgBox(m,-3.2,0,-3.2,3.2,.9,3.2,tgC('#9a9690'),.2);for(const q of[[-1,-1],[1,-1],[-1,1],[1,1]])tgBox(m,q[0]*1.3-.28,.9,q[1]*1.3-.28,q[0]*1.3+.28,1.05,q[1]*1.3+.28,K,.4);
  for(let k=0;k<n;k++){const y0=.9+k*hs,y1=y0+hs;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])tgBox(m,a*w-.07,y0,b*w-.07,a*w+.07,y1,b*w+.07,Y,.5);
    for(const z of[-w,w]){tgBrace(m,k%2?[-w,y0,z]:[w,y0,z],k%2?[w,y1,z]:[-w,y1,z],.03,Y,'z');tgBox(m,-w,y1-.03,z-.03,w,y1+.03,z+.03,Y,.5)}
    for(const x of[-w,w]){tgBrace(m,k%2?[x,y0,w]:[x,y0,-w],k%2?[x,y1,-w]:[x,y1,w],.03,Y,'x');tgBox(m,x-.03,y1-.03,-w,x+.03,y1+.03,w,Y,.5)}}
  const T=.9+H;
  tgCyl(m,0,T,0,1.0,.35,K,.4,16,1.0);tgBox(m,-.9,T+.35,-.9,.9,T+.55,.9,Y,.5);                                         // couronne d'orientation
  tgBox(m,-1.1,T+.55,-.4,.8,T+2.5,.4,Y,.5);tgBox(m,.7,T+.9,-.45,1.5,T+2.3,.45,tgC('#1e2c3a'),.95);tgBox(m,.7,T+2.3,-.5,1.6,T+2.4,.5,K,.4);   // cabine
  tgBox(m,-.2,T+2.5,-.2,.2,T+5.6,.2,Y,.5);for(const z of[-.3,.3])tgBrace(m,[0,T+5.6,z],[0,T+2.5,z],.02,Y,'x');   // flèche d'attache (A)
  const jl=19,cl=7,jy=T+2.2;
  for(const [z] of[[-.55],[.55]])tgBox(m,-cl,jy,z-.06,jl,jy+.12,z+.06,Y,.5);                                          // membrures basses
  tgBox(m,-cl,jy+1.1,-.06,jl-1,jy+1.22,.06,Y,.5);
  for(let k=0;k<26;k++){const x0=-cl+k*1.0;if(x0+1>jl)break;for(const z of[-.55,.55]){tgBrace(m,k%2?[x0,jy,z]:[x0,jy+1.15,z],k%2?[x0+1,jy+1.15,z]:[x0+1,jy,z],.02,Y,'z')}tgBrace(m,[x0,jy+1.15,0],[x0+1,jy,-.55],.02,Y,'z')}
  for(const x of[-cl*.5,-cl*.9]){tgBox(m,x-.9,jy-.4,-.7,x+.9,jy+.9,.7,tgC('#9a9690'),.2);tgBox(m,x-.9,jy+.9,-.7,x+.9,jy+1.05,.7,tgC('#7a7670'),.2)}   // contrepoids béton
  for(const z of[-.5,.5]){tgBrace(m,[0,T+5.6,z],[-cl+.5,jy+1.2,z*.4],.015,K,'z');tgBrace(m,[0,T+5.6,z],[jl-1.5,jy+1.2,z*.4],.015,K,'z')}   // haubans
  const tx=11,ty=jy-.1;tgBox(m,tx-.5,ty-.35,-.45,tx+.5,ty,.45,Y,.5);tgBox(m,tx-.03,ty-9.5,-.03,tx+.03,ty-.35,.03,K,.5);                                 // chariot + câble
  tgBox(m,tx-.35,ty-10.4,-.3,tx+.35,ty-9.5,.3,tgC('#d4202a'),.5);tgBox(m,tx-.05,ty-11.3,-.05,tx+.05,ty-10.4,.05,K,.5);tgBox(m,tx-.25,ty-11.6,-.05,tx+.25,ty-11.3,.05,K,.5);   // moufle rouge + crochet
  tgBox(m,tx-.6,ty-12.2,-1.0,tx+1.2,ty-11.9,1.0,tgC('#7a5a32'),.2);                                                      // palette suspendue
  tgSphere(m,jl,jy+.1,0,.14,.14,.14,tgC('#ff3030'),.99,6);tgSphere(m,0,T+5.7,0,.14,.14,.14,tgC('#ff3030'),.99,6);
  m.gl=[[jl,jy+.1,0,3,[255,60,60]]];return m}
function tgFuts(lod){const m=tgM();for(let k=0;k<6;k++){const x=(k%3)*.9-.9,z=((k/3)|0)*.9-.45;tgCyl(m,x,0,z,.34,.9,k%2?tgC('#d9c020'):tgC('#4f9a2a'),.5,14,.34);for(const y of[.2,.7])tgCyl(m,x,y,z,.352,.05,tgC('#2a2a2a'),.4,14,.352);tgCyl(m,x,.9,z,.3,.03,tgC('#2a2d33'),.4,12,.3)}
  tgSphere(m,.9,.02,-.4,.5,.05,.5,tgC('#7dff3a'),.99,12);
  for(let k=0;k<6;k++){const x=(k%3)*.9-.9,z=((k/3)|0)*.9-.45;tgBox(m,x-.2,.35,z-.36,x+.2,.62,z-.34,tgC('#f2c230'),.5);tgGrid(m,[[[x-.12,.38,z-.37],[x+.12,.38,z-.37]],[[x,.58,z-.37],[x,.58,z-.37]]],K0(),.4,true)}   // pictogrammes de danger
  tgCyl(m,1.55,0,.5,.32,.7,tgC('#d9c020'),.5,14,.32);tgBox(m,1.2,.0,.1,1.9,.06,.9,tgC('#7dff3a'),.99);                                                                                              // fût renversé + fuite
  return m}
function tgBlobHall(lod){      // petit entrepôt bas à toit en shed
  const m=tgM(),B=tgC('#8e9aa8');tgBox(m,-4,0,-2.5,4,3.2,2.5,B,.2);for(let k=0;k<16;k++)tgBox(m,-4+k*.5,.3,-2.52,-3.97+k*.5,3.2,-2.5,tgDarker(B,.8),.1);
  for(let k=0;k<3;k++){const x=-4+k*2.67;tgGrid(m,[[[x,3.2,-2.6],[x,3.2,2.6]],[[x+2.67,4.3,-2.6],[x+2.67,4.3,2.6]]],tgC('#59616c'),.4,true);tgBox(m,x+2.62,3.2,-2.6,x+2.67,4.3,2.6,tgC('#c8d8e8'),.8)}
  tgBox(m,-1.4,0,-2.55,1.4,2.6,-2.5,tgC('#c93a2a'),.4);for(let k=0;k<7;k++)tgBox(m,-1.4,.3+k*.33,-2.57,1.4,.36+k*.33,-2.54,tgC('#a02a1e'),.3);
  for(const x of[-3.3,2.0])tgBox(m,x,1.9,-2.52,x+1.3,2.6,-2.5,tgC('#c8d8e8'),.9);tgBox(m,-3.35,0,-2.9,-3.0,.4,-2.5,tgC('#f2c230'),.4);tgBox(m,-4.2,.0,-3.4,-3.0,.5,-2.5,tgC('#6a7078'),.3);   // fenêtres, quai de chargement
  for(let k=0;k<3;k++){tgCyl(m,-3.2+k*2.6,4.3,0,.4,.5,tgC('#aab2ba'),.6,10,.3);tgCyl(m,-3.2+k*2.6,4.8,0,.5,.06,K0(),.4,10,.5)}   // aérateurs
  tgBox(m,2.4,0,-2.7,3.9,1.7,-1.9,tgC('#d4a020'),.3);tgBox(m,2.4,1.7,-2.9,3.9,1.78,-1.8,K0(),.4);                              // chariot
  return m}

/* ---------- convois : voiture intermédiaire de TGV, locomotive et wagons de marchandises (v3.192) ---------- */
function tgTGVmid(lod){
  const m=tgM(),L=18.7,hl=L/2,W=1.45,WH=tgC('#eef1f5'),BL=tgC('#1b3a82'),RD=tgC('#d4202a'),e=3.6;
  tgBody(m,[{x:-hl,w:W*.98,y0:.5,y1:3.45,e},{x:hl,w:W*.98,y0:.5,y1:3.45,e}],(i,j,p)=>p[1]<1.05?tgC('#6b7078'):(p[1]<1.5?BL:WH),.8,40);
  tgBody(m,[{x:-hl,w:W*.985,y0:2.2,y1:2.28,e:4},{x:hl,w:W*.985,y0:2.2,y1:2.28,e:4}],RD,.6,24);
  for(const s of[-1,1])for(let k=0;k<7;k++){const x=-hl+1.1+k*2.45;tgBox(m,x,1.95,s*(W*.985+.005),x+1.5,2.95,s*(W*.985+.02),tgC('#202a3c'),.95)}
  tgBogie(m,-hl+.2,W,.46);tgBogie(m,hl-.2,W,.46);
  tgBox(m,-hl+.2,3.4,-.5,hl-.2,3.52,.5,tgC('#c4c9d0'),.4);
  tgBox(m,-hl+.1,.5,-W*.55,hl-.1,.85,W*.55,tgC('#25282e'),.2);
  for(const s of[-1,1]){tgBox(m,-hl+.3,.52,s*W*.965,hl-.3,.92,s*W*.995,tgC('#6b7078'),.4);
    for(const x of[-hl+1.0,hl-2.3]){tgBox(m,x,.95,s*(W*.985+.004),x+1.3,2.65,s*(W*.985+.016),tgC('#d9dde2'),.5);tgBox(m,x+.64,.98,s*(W*.985+.02),x+.66,2.62,s*(W*.985+.03),tgC('#30343a'),.3)}}
  tgBox(m,-hl-.03,1.0,-.5,-hl+.02,3.0,.5,tgC('#30343a'),.3);tgBox(m,hl-.02,1.0,-.5,hl+.03,3.0,.5,tgC('#30343a'),.3);   // soufflets de bout
  return m}
function tgFretLoco(lod){   // locomotive de fret type BB (bleu et jaune)
  const m=tgM(),L=19,hl=L/2,W=1.4,BL=tgC('#23508a'),YL=tgC('#f0b81c'),K=tgC('#25282e'),G=tgC('#6b7078');
  tgBox(m,-hl,.55,-W*.97,hl,1.15,W*.97,K,.2);                                                       // châssis
  tgBox(m,-hl+.2,1.1,-W,hl-.2,1.45,W,YL,.4);                                                         // bandeau jaune bas
  tgBox(m,-hl+.2,1.45,-W,hl-.2,3.35,W,BL,.5);                                                        // caisse
  tgBox(m,-hl+.2,1.45,-W*.995,-hl+1.7,3.35,W*.995,YL,.4);tgBox(m,hl-1.7,1.45,-W*.995,hl-.2,3.35,W*.995,YL,.4);   // bouts jaunes
  for(const s of[-1,1]){for(let k=0;k<5;k++){const x=-hl+3.2+k*2.2;tgBox(m,x,1.9,s*(W+.004),x+1.5,3.0,s*(W+.012),tgC('#161a22'),.3);for(let j=0;j<5;j++)tgBox(m,x+.1,2.0+j*.2,s*(W+.012),x+1.4,2.04+j*.2,s*(W+.02),G,.5)}   // grilles d'aération
    tgBox(m,hl-1.8,1.7,s*(W+.004),hl-.6,3.0,s*(W+.014),tgC('#1e2b3d'),.95);tgBox(m,-hl+.6,1.7,s*(W+.004),-hl+1.8,3.0,s*(W+.014),tgC('#1e2b3d'),.95)}   // portes/vitres de cabine
  for(const x of[hl-.04,-hl+.04]){const d=x>0?1:-1;tgBox(m,x-d*.02,1.9,-1.0,x+d*.04,3.1,1.0,tgC('#1c2634'),.95);   // pare-brise de chaque cabine
    for(const s of[-1,1]){tgBox(m,x-d*.02,.95,s*.75,x+d*.05,1.15,s*1.05,tgC('#fff6c8'),.99);tgBox(m,x-d*.02,.8,s*.35,x+d*.05,.92,s*.55,G,.4)}   // phares, tampons
    tgBox(m,x-d*.02,.75,-.3,x+d*.05,.9,.3,tgC('#4a4f58'),.3)}
  tgBox(m,-hl+.6,3.35,-.9,hl-.6,3.5,.9,tgC('#9aa2ac'),.5);                                           // toit
  tgPanto(m,-hl+4.8,3.5);tgPanto(m,hl-4.8,3.5);
  for(let k=0;k<3;k++)tgCyl(m,-2.2+k*2.2,3.5,0,.4,.14,tgC('#2c3036'),.4,12);                          // ventilateurs de toit
  tgBogie(m,hl-3.6,W*1.02,.5);tgBogie(m,-hl+3.6,W*1.02,.5);tgBogie(m,hl-5.6,W*1.02,.5);tgBogie(m,-hl+5.6,W*1.02,.5);
  m.gl=[[hl,1.1,0,3,[255,240,200]]];return m}
function tgWagonBase(m,hl,W,h){   // châssis de wagon + deux bogies + tampons
  tgBox(m,-hl,.6,-W*.9,hl,h,W*.9,tgC('#2a2c31'),.2);
  for(const s of[-1,1])for(const x of[-hl,hl]){tgBox(m,x-.18,.7,s*.7,x+.18,.95,s*.95,tgC('#8a9098'),.6);tgCylX(m,x-.3,x,.82,s*.7,.1,tgC('#3a3d44'),.4,8)}
  tgBogie(m,-hl+2.2,W,.46);tgBogie(m,hl-2.2,W,.46)}
function tgWagonCont(lod){   // wagon plat avec 2 conteneurs de 40 pieds (couleurs variées)
  const m=tgM(),hl=9.5,W=1.4,cols=['#c0392b','#2f6fa8','#d9a21b','#3f7d4e','#8a8f96','#e0e0e0'];
  tgWagonBase(m,hl,W,.95);
  for(let i=0;i<2;i++){const c=tgC(cols[(Math.floor(Math.random()*6))]),x0=-hl+.8+i*9.1,x1=x0+8.6;
    tgBox(m,x0,.95,-W*.9,x1,3.15,W*.9,c,.35);
    for(let k=0;k<24;k++){const x=x0+.3+k*.34;for(const s of[-1,1])tgBox(m,x,1.05,s*(W*.9+.004),x+.12,3.05,s*(W*.9+.02),tgDarker(c,.78),.3)}   // ondulations de tôle
    tgBox(m,x1-.02,1.0,-W*.85,x1+.03,3.1,W*.85,tgDarker(c,.7),.3)}
  return m}
function tgWagonCiterne(lod){   // wagon-citerne noir à passerelle et échelle
  const m=tgM(),hl=7.5,W=1.4,c=tgC('#2b2e33');
  tgWagonBase(m,hl,W,.95);
  tgCylX(m,-hl+.6,hl-.6,2.05,0,1.12,c,.75,26);
  for(const x of[-hl+1.6,-.4,hl-2.4])tgCylX(m,x,x+.12,2.05,0,1.15,tgC('#4a4f58'),.5,26);   // cerclages
  tgBox(m,-.9,3.1,-.2,.9,3.28,.2,tgC('#6b7078'),.5);tgCyl(m,0,3.28,0,.32,.2,tgC('#8a9098'),.6,14);   // trou d'homme
  tgBox(m,-hl+.6,3.1,-.12,hl-.6,3.16,.12,tgC('#6b7078'),.4);                                          // passerelle
  for(const s of[-1,1]){tgBox(m,hl-1.0,.95,s*(W*.9-.1),hl-.9,2.9,s*(W*.9-.05),tgC('#c8cdd4'),.5);for(let k=0;k<8;k++)tgBox(m,hl-1.0,1.1+k*.22,s*(W*.9-.1),hl-.85,1.14+k*.22,s*(W*.9+.08),tgC('#c8cdd4'),.5)}   // échelles
  tgBox(m,-hl+2,2.0,-1.14,-hl+4.4,2.5,-1.12,tgC('#e6c21a'),.4);   // bandeau de danger
  return m}
function tgWagonCouvert(lod){   // wagon couvert à portes coulissantes
  const m=tgM(),hl=7.5,W=1.4,c=tgC(['#7a4a2a','#5a6a4a','#8a3a2a'][Math.floor(Math.random()*3)]);
  tgWagonBase(m,hl,W,.95);
  tgBox(m,-hl+.3,.95,-W*.9,hl-.3,3.2,W*.9,c,.3);
  tgBox(m,-hl+.2,3.2,-W*.95,hl-.2,3.3,W*.95,tgC('#4a4d52'),.4);tgBox(m,-hl+.6,3.3,-W*.55,hl-.6,3.45,W*.55,tgC('#5a5d62'),.4);   // toit
  for(const s of[-1,1]){for(const x of[-hl+1.6,hl-4.6]){tgBox(m,x,1.1,s*(W*.9+.004),x+3.0,3.0,s*(W*.9+.03),tgDarker(c,1.18),.35);tgBox(m,x+1.45,1.1,s*(W*.9+.03),x+1.55,3.0,s*(W*.9+.04),tgC('#222'),.3);tgBox(m,x-.05,3.0,s*(W*.9+.03),x+3.05,3.06,s*(W*.9+.05),tgC('#8a9098'),.6)}   // portes coulissantes et rail
    for(let k=0;k<12;k++)tgBox(m,-hl+.5+k*1.2,1.0,s*(W*.9+.002),-hl+.56+k*1.2,3.15,s*(W*.9+.012),tgDarker(c,.75),.3)}
  return m}

function tgModelExtra(key,lod){
  const e2=tgModelExtra2(key,lod);if(e2)return e2;
  switch(key){
    case'X_tgv':return tgTGV(lod);case'X_tgv_mid':return tgTGVmid(lod);case'X_fret_loco':return tgFretLoco(lod);case'X_wagon_cont':return tgWagonCont(lod);case'X_wagon_cit':return tgWagonCiterne(lod);case'X_wagon_couv':return tgWagonCouvert(lod);case'X_rer':return tgRER(lod);case'X_metro':return tgMetro(lod);case'X_tram':return tgTram(lod);
    case'X_rails':return tgRails(lod);case'X_passage':return tgCrossing(lod);case'X_pole':return tgPole(lod);case'X_gare':return tgGare(lod);
    case'X_peage':return tgToll(lod);case'X_portique':return tgGantry(lod);case'X_glissiere':return tgGlissiere(lod);case'X_lampe':return tgLampHaute(lod);case'X_panneau':return tgPanneauAutoroute(lod);
    case'X_usine':return tgUsine(lod);case'X_pollueur':return tgPollueur(lod);case'X_containers':return tgContainers(lod);case'X_grue':return tgGrue(lod);case'X_futs':return tgFuts(lod);case'X_entrepot':return tgBlobHall(lod);
  }
  return null}
/* ---------- éléments propres au jeu ---------- */
function tgGuerite(lod){      // une guérite de péage (occupe UNE colonne) : îlot à damier, cabine vitrée, toit bleu, feu de voie, barrière levée
  const m=tgM(),W=tgC('#f4f6f8'),BL=tgC('#1f4f9a'),K=tgC('#2a2d33');
  tgBox(m,-1.4,0,-1.3,1.4,.3,1.3,tgC('#b8bcc4'),.15);for(let t=0;t<8;t++)tgBox(m,-1.4+t*.35,.3,-1.3,-1.05+t*.35,.33,1.3,t%2?K:tgC('#f2c230'),.2);
  tgBox(m,-.85,.33,-1.0,.85,2.5,1.0,W,.3);tgBox(m,-.8,1.2,-1.04,.8,2.2,1.04,tgC('#1f2c3e'),.9);tgBox(m,-.82,1.15,-1.05,.82,1.22,1.05,tgC('#cfd5dc'),.4);
  tgBox(m,-1.05,2.5,-1.25,1.05,2.7,1.25,BL,.5);tgBox(m,-1.0,2.7,-1.2,1.0,2.76,1.2,tgC('#e8edf2'),.4);
  tgBox(m,-.2,2.76,-.5,.2,3.3,.5,tgC('#1c2634'),.9);tgBox(m,-.22,3.0,-.2,.22,3.2,.2,tgC('#33d066'),.99);                  // feu de voie
  tgBox(m,-.12,.33,-1.15,.12,1.1,-.95,K,.4);tgBox(m,-.1,1.05,-1.45,.1,1.12,-1.0,tgC('#d4202a'),.5);                         // borne + barrière levée
  for(let t=0;t<4;t++)tgBox(m,-.1,1.12+t*.25,-1.5,.1,1.3+t*.25,-1.46,t%2?W:tgC('#d4202a'),.5);
  m.gl=[[0,3.1,0,1.8,[60,255,120]]];return m}
function tgAuvent(lod){       // portique de péage : deux piliers, poutre bleue et blanche, enseigne, feux au-dessus de chaque passage
  const m=tgM(),W=tgC('#f4f6f8'),BL=tgC('#1f4f9a'),K=tgC('#2a2d33'),S=10.6;
  for(const x of[-S,S]){tgBox(m,x-.5,0,-.6,x+.5,6.0,.6,W,.3);tgBox(m,x-.55,0,-.65,x+.55,.5,.65,tgC('#9a9690'),.2)}
  // toit en VERRE (v3.193) : cadre fin (longerons bleus avant/arrière + nervures) et vitre translucide dessinée à part (m.glass) : on voit les voitures à travers
  for(const z of[-1.1,1.1]){tgBox(m,-S-.6,5.6,z-.07,S+.6,6.3,z+.07,W,.4);tgBox(m,-S-.65,6.3,z-.1,S+.65,6.5,z+.1,BL,.5)}
  for(let k=0;k<=10;k++){const x=-S-.5+k*(2*S+1)/10;tgBox(m,x-.08,6.2,-1.1,x+.08,6.34,1.1,W,.4)}
  tgBox(m,-S,5.5,-1.15,S,5.6,1.15,tgC('#c8ced6'),.4);
  m.glass=tgM();tgBox(m.glass,-S-.6,6.27,-1.08,S+.6,6.33,1.08,[.62,.82,.95],.9);

  tgBox(m,-3.0,5.0,-1.2,3.0,6.4,-1.1,BL,.5);tgBox(m,-2.8,5.15,-1.22,2.8,5.25,-1.1,W,.5);tgBox(m,-2.8,6.25,-1.22,2.8,6.35,-1.1,W,.5);tgBox(m,-2.8,5.15,-1.22,-2.7,6.35,-1.1,W,.5);tgBox(m,2.7,5.15,-1.22,2.8,6.35,-1.1,W,.5);
  for(let k=0;k<7;k++)tgBox(m,-2.2+k*.65,5.5,-1.23,-1.8+k*.65,6.0,-1.12,W,.5);                                              // « lettres » de l'enseigne
  for(const x of[-8.4,-2.8,2.8,8.4]){tgBox(m,x-.5,4.1,-.9,x+.5,5.5,-.5,K,.5);tgBox(m,x-.3,4.9,-.92,x+.3,5.3,-.88,tgC('#33d066'),.99);tgBox(m,x-.3,4.3,-.92,x+.3,4.7,-.88,tgC('#e02828'),.99)}
  m.gl=[[-8.4,5.1,-1,2,[60,255,120]],[-2.8,5.1,-1,2,[60,255,120]],[2.8,5.1,-1,2,[60,255,120]],[8.4,5.1,-1,2,[60,255,120]]];return m}
function tgBarriereBras(){   // bras de barrière de passage à niveau (long de 1,9 u, en unités du jeu), pivot à l'origine
  const m=tgM();for(let k=0;k<14;k++)tgBox(m,k*.28,-.04,-.04,(k+1)*.28,.04,.04,k%2?tgC('#f4f4f4'):tgC('#d4202a'),.5);tgBox(m,-.05,-.09,-.06,.09,.09,.06,tgC('#1c1e22'),.4);tgBox(m,.9,-.15,-.012,3.7,-.11,.012,tgC('#2a2a2a'),.3);return m}   // bras de 3,92 u : les deux bras se rejoignent au milieu de la voie
function tgModelExtra2(key,lod){switch(key){case'X_guerite':return tgGuerite(lod);case'X_auvent':return tgAuvent(lod);}return null}
Object.assign(TG_ABS,{X_tgv:.36,X_usine:.3,X_pollueur:.3,X_entrepot:.3,X_containers:.24,X_grue:.15,X_futs:.5,X_gare:.3,X_pole:.3,X_lampe:.3,X_panneau:.5,X_glissiere:.25,X_guerite:.36,X_auvent:.36,X_portique:.3});
const TG_FREE={X_usine:1,X_pollueur:1,X_entrepot:1,X_containers:1,X_grue:1,X_gare:1,X_auvent:1,X_lampe:1,X_pole:1};   // décors plus profonds qu'une rangée : jamais écrasés
