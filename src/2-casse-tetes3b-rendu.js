/* ============ CASSE-TÊTE 3 : « La machine du Père Noël » — DESSIN, HUD, BRANCHEMENT (v3.202) ============
   Vue de dessus sur l'image Gemini ; les engrenages sont des SPRITES cuits une fois (par nombre de dents) : face métallique (dégradé radial, stries, biseau des dents, trous d'allègement, moyeu),
   flanc sombre, ombre floue. À chaque image : la face tourne dans une toile de travail, la lumière FIXE (haut-gauche) est appliquée par-dessus (source-atop), puis on empile 3 flancs décalés par
   la parallaxe (hauteur T de la roue / hauteur de la caméra HC) : on voit l'épaisseur de la roue, qui bouge selon sa place sur l'écran = effet 3D sans WebGL. */
const MZ3_PAL={8:['#e8a070','#b4683a','#5a2e14'],10:['#ffe08a','#d9a528','#6b4e0c'],12:['#d4dbe3','#8e9aa8','#3a424c'],14:['#e6b87a','#a8743a','#4a2d12'],16:['#a8e6cf','#4fa88c','#17493c'],18:['#ff9a8a','#c93d33','#5a1410'],M:['#c9a27a','#7a5636','#2c1c10'],V:['#fff0a8','#e0b030','#6e5008']};
const MZ3_SPR={},MZ3_SS=2;
function mz3Cle(g){return g.ring?'V':g.fixed==='M'?'M':g.z}
function mz3Sprite(g){
  const key=mz3Cle(g);if(MZ3_SPR[key])return MZ3_SPR[key];
  const z=g.z,pr=mz3Prof(z),P=pr.pts,SS=MZ3_SS,R=pr.ro+6,N=Math.ceil(R*2*SS),cx=N/2,pal=MZ3_PAL[key],ring=!!g.ring;
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
  const path=(c,inner)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(cx+x*SS,cx+y*SS):c.moveTo(cx+x*SS,cx+y*SS));c.closePath();if(inner){c.moveTo(cx+inner*SS,cx);c.arc(cx,cx,inner*SS,0,6.283,true)}};
  const hole=ring?105:0;
  // face
  const face=mk(),f=face.getContext('2d');
  path(f,hole);const gr=f.createRadialGradient(cx,cx,pr.rr*SS*.25,cx,cx,pr.ro*SS);gr.addColorStop(0,pal[0]);gr.addColorStop(.55,pal[1]);gr.addColorStop(1,pal[2]);f.fillStyle=gr;f.fill('evenodd');
  f.save();path(f,hole);f.clip('evenodd');
  f.lineWidth=.7*SS;for(let r=(ring?hole+3:10);r<pr.ro;r+=2.4){f.strokeStyle='rgba('+(Math.floor(r)%2?'255,255,255':'0,0,0')+','+(.06+.04*((r*7)%3))+')';f.beginPath();f.arc(cx,cx,r*SS,0,6.283);f.stroke()}
  // rayons brossés
  f.strokeStyle='rgba(255,255,255,.05)';for(let a=0;a<6.283;a+=.19){f.beginPath();f.moveTo(cx+Math.cos(a)*(ring?hole:12)*SS,cx+Math.sin(a)*(ring?hole:12)*SS);f.lineTo(cx+Math.cos(a)*pr.rr*SS,cx+Math.sin(a)*pr.rr*SS);f.stroke()}
  f.restore();
  // trous d'allègement (grandes roues) et moyeu
  if(!ring&&z>=10){const n=z>=14?6:5,rh=pr.rr*.53,rr=pr.rr*.22;for(let k=0;k<n;k++){const a=k/n*6.283+.3,x=cx+Math.cos(a)*rh*SS,y=cx+Math.sin(a)*rh*SS,hg=f.createRadialGradient(x-rr*SS*.3,y-rr*SS*.3,0,x,y,rr*SS);hg.addColorStop(0,'rgba(0,0,0,.9)');hg.addColorStop(1,'rgba(10,8,6,.96)');f.fillStyle=hg;f.beginPath();f.arc(x,y,rr*SS,0,6.283);f.fill();f.strokeStyle=pal[0];f.lineWidth=1.3*SS;f.beginPath();f.arc(x,y,rr*SS,.6,3.4);f.stroke();f.strokeStyle='rgba(0,0,0,.5)';f.beginPath();f.arc(x,y,rr*SS,3.7,6.7);f.stroke()}}
  if(ring){f.strokeStyle=pal[2];f.lineWidth=2*SS;f.beginPath();f.arc(cx,cx,hole*SS,0,6.283);f.stroke();f.strokeStyle=pal[0];f.lineWidth=1.2*SS;f.beginPath();f.arc(cx,cx,(hole+2.5)*SS,0,6.283);f.stroke();
    for(let k=0;k<24;k++){const a=k/24*6.283,r=(hole+pr.rr)/2*.99,x=cx+Math.cos(a)*r*SS,y=cx+Math.sin(a)*r*SS,rg=f.createRadialGradient(x-1*SS,y-1*SS,0,x,y,4.5*SS);rg.addColorStop(0,'#fff6c8');rg.addColorStop(1,'#8a6410');f.fillStyle=rg;f.beginPath();f.arc(x,y,4.2*SS,0,6.283);f.fill()}}
  else{const rb=Math.min(pr.rr*.3,15),hg=f.createRadialGradient(cx-rb*SS*.3,cx-rb*SS*.3,0,cx,cx,rb*SS);hg.addColorStop(0,pal[0]);hg.addColorStop(1,pal[2]);f.fillStyle=hg;f.beginPath();f.arc(cx,cx,rb*SS,0,6.283);f.fill();f.strokeStyle='rgba(0,0,0,.55)';f.lineWidth=1.5*SS;f.stroke()}
  // biseau des dents : liseré clair puis sombre le long du contour
  path(f,hole);f.lineJoin='round';f.strokeStyle='rgba(0,0,0,.6)';f.lineWidth=2.6*SS;f.stroke();f.strokeStyle=pal[0];f.globalAlpha=.55;f.lineWidth=1.1*SS;f.stroke();f.globalAlpha=1;
  // flanc (silhouette sombre) et ombre portée floue
  const wall=mk(),w=wall.getContext('2d');path(w,hole);w.fillStyle=pal[2];w.fill('evenodd');w.strokeStyle='#14100c';w.lineWidth=1.6*SS;w.stroke();
  const sh=mk(),h=sh.getContext('2d');h.shadowColor='rgba(0,0,0,.75)';h.shadowBlur=11*SS;h.shadowOffsetX=N;h.translate(-N,0);path(h,hole);h.fillStyle='#000';h.fill('evenodd');
  const scr=mk();
  return MZ3_SPR[key]={face,wall,sh,scr,N,SS,cx,R};
}
function mz3Fond(s,g,W,H,ouvert){
  const cle=ouvert?'bgo':'bgc',G=mz3Geo(W,H);
  if(!s[cle]||s[cle].w!==W||s[cle].h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=MJ.img[ouvert?'c3_ouvert':'c3_ferme'];
    c.fillStyle='#1c1a18';c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,0,0,MZ3.IW,MZ3.IH,G.ox,G.oy,MZ3.IW*G.sc,MZ3.IH*G.sc);
    cv.w=W;cv.h=H;s[cle]=cv;
  }
  return s[cle];
}
/* une roue : ombre (passe 1) puis flancs + face (passe 2) */
function mz3Ombre(g,gr,s){
  const sp=mz3Sprite(gr),h=(gr.peg>=0||gr.fixed?MZ3.T:MZ3.T*.5)*gr.k+gr.lift,al=gr.fl||gr.ej?.5:.78;
  g.save();g.translate(gr.x+h*.55,gr.y+h*.85);g.rotate(gr.th);g.scale(gr.k/sp.SS,gr.k/sp.SS);g.globalAlpha=al*(gr.alpha==null?1:gr.alpha);g.drawImage(sp.sh,-sp.cx,-sp.cx);g.restore();
}
function mz3Roue(g,gr,s,tm){
  const sp=mz3Sprite(gr),sc=gr.k/sp.SS,fix=gr.peg>=0||gr.fixed,hh=(fix?MZ3.T:MZ3.T*.5)*gr.k+gr.lift,ox=(gr.x-MZ3.IW/2)*hh/MZ3.HC,oy=(gr.y-MZ3.IH/2)*hh/MZ3.HC;
  const al=gr.alpha==null?1:gr.alpha;if(al<=0)return;
  g.save();g.globalAlpha=al;
  // flancs : 3 couches de la base jusqu'au dessus
  for(let i=0;i<=2;i++){const f=i/2*.85;g.save();g.translate(gr.x+ox*f,gr.y+oy*f);g.rotate(gr.th);g.scale(sc,sc);g.drawImage(sp.wall,-sp.cx,-sp.cx);g.restore()}
  // face tournée dans la toile de travail, lumière fixe appliquée par-dessus
  const c=sp.scr.getContext('2d'),N=sp.N;c.globalCompositeOperation='source-over';c.clearRect(0,0,N,N);c.save();c.translate(sp.cx,sp.cx);c.rotate(gr.th);c.drawImage(sp.face,-sp.cx,-sp.cx);c.restore();
  c.globalCompositeOperation='source-atop';
  const lg=c.createLinearGradient(0,0,N,N);lg.addColorStop(0,'rgba(255,255,255,.42)');lg.addColorStop(.42,'rgba(255,255,255,.05)');lg.addColorStop(.6,'rgba(0,0,0,.08)');lg.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=lg;c.fillRect(0,0,N,N);
  // reflet qui glisse quand la roue tourne vite (éclat de métal)
  if(Math.abs(gr.w)>1){const a=gr.th*1.0,rx=sp.cx+Math.cos(a)*sp.cx*.5,ry=sp.cx+Math.sin(a)*sp.cx*.5,rg=c.createRadialGradient(rx,ry,0,rx,ry,sp.cx*.55);rg.addColorStop(0,'rgba(255,255,255,'+Math.min(.28,Math.abs(gr.w)*.04)+')');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(0,0,N,N)}
  if(gr.tint>0){c.fillStyle='rgba(255,50,20,'+Math.min(.65,gr.tint*.8)+')';c.fillRect(0,0,N,N)}
  g.translate(gr.x+ox,gr.y+oy);g.scale(sc,sc);g.drawImage(sp.scr,-sp.cx,-sp.cx);
  // capuchon de l'axe
  if(!gr.ring){const r=6.5/sc,cg=g.createRadialGradient(-r*.3,-r*.3,0,0,0,r);cg.addColorStop(0,'#fff4c4');cg.addColorStop(.5,'#d6a232');cg.addColorStop(1,'#6a4a0c');g.fillStyle=cg;g.beginPath();g.arc(0,0,r,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.2/sc;g.stroke()}
  g.restore();
}
/* contour de la roue (fantôme de pose) */
function mz3Contour(g,z,x,y,couleur,fill){
  const P=mz3Prof(z).pts;g.beginPath();P.forEach(([px,py],i)=>i?g.lineTo(x+px,y+py):g.moveTo(x+px,y+py));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=couleur;g.lineWidth=2.4;g.stroke();
}
function mz3Draw(g,s,W,H,tm){
  const G=mz3Geo(W,H),u=G.u,sk=Math.max(s.shake*s.shake*.9,s.al>0?Math.pow(s.al,2.2)*.7:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz3Fond(s,g,W,H,false),0,0);
  if(s.lit>0){g.globalAlpha=Math.min(1,s.lit);g.drawImage(mz3Fond(s,g,W,H,true),0,0);g.globalAlpha=1}
  g.save();g.translate(G.ox,G.oy);g.scale(G.sc,G.sc);
  const open=s.win&&s.win.ph>=1?Math.min(1,s.V.open||0):0;
  // axes ajoutés par le code (laiton)
  for(const p of MZ3_PEGS)if(p.ex){const rg=g.createRadialGradient(p.x-2,p.y-2,0,p.x,p.y,9);rg.addColorStop(0,'#fff0b0');rg.addColorStop(.6,'#c08a28');rg.addColorStop(1,'#4a3008');g.fillStyle=rg;g.beginPath();g.arc(p.x,p.y,9,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.4;g.stroke()}
  // axes libres mis en valeur pendant qu'on tient une roue
  if(s.held){const pu=.5+.5*Math.sin(tm*6);MZ3_PEGS.forEach((p,i)=>{if(p.bl||s.peg[i])return;g.strokeStyle='rgba(255,224,110,'+(.35+.4*pu)+')';g.lineWidth=2.4;g.beginPath();g.arc(p.x,p.y,13+3*pu,0,6.283);g.stroke()})}
  // décor de la serrure : flèche du sens + lampes d'avancement (derrière la couronne, visibles par le trou)
  mz3Serrure(g,s,tm,open);
  // ombres, puis roues du plateau (moteur, couronne, posées), puis bac, puis roues en vol / tenues
  const pl=mz3Placed(s).filter(x=>!x.fl&&!x.ej),bac=s.gears.filter(x=>x.peg<0&&!x.fl&&!x.ej&&!(s.held&&s.held.g===x)),vol=s.gears.filter(x=>x.fl||x.ej||(s.held&&s.held.g===x));
  s.V.alpha=1-open;s.V.k=1+.18*open;
  if(s.sch||s.rev||true){/* bac : léger encadré */}
  g.fillStyle='rgba(10,8,6,.38)';rrect(g,MZ3.IW/2-s.tray/2-14,MZ3.TY0-4,s.tray+28,MZ3.TY1-MZ3.TY0+8,16);g.fill();g.strokeStyle='rgba(214,170,70,.45)';g.lineWidth=2;g.stroke();
  for(const x of pl)mz3Ombre(g,x,s);for(const x of bac)mz3Ombre(g,x,s);
  for(const x of pl)mz3Roue(g,x,s,tm);for(const x of bac)mz3Roue(g,x,s,tm);
  // fantôme de la pose
  if(s.held&&s.cand){const c=s.cand,p=MZ3_PEGS[c.peg],ok=c.res.ok;mz3Contour(g,s.held.g.z,p.x,p.y,ok?'#7dff9a':'#ff5a4a',ok?'rgba(110,255,150,.2)':'rgba(255,80,60,.25)');
    g.strokeStyle=ok?'rgba(125,255,154,.9)':'rgba(255,90,74,.9)';g.lineWidth=2;g.setLineDash([6,5]);for(const o of c.res.meshes.concat(c.res.clash?[c.res.clash]:[])){g.beginPath();g.moveTo(p.x,p.y);g.lineTo(o.x,o.y);g.stroke()}g.setLineDash([])}
  for(const x of vol)mz3Ombre(g,x,s);for(const x of vol)mz3Roue(g,x,s,tm);
  mz3Particules(g,s,tm);
  g.restore();
  if(s.al>0)mz3AlerteDessin(g,s,W,H,tm);
  if(s.flash>0){g.fillStyle='rgba(255,'+(s.sch?'210,150':'250,230')+','+Math.min(.9,s.flash*.5)+')';g.fillRect(-20,-20,W+40,H+40)}
  g.restore();
}
function mz3Serrure(g,s,tm,open){
  const V=MZ3.V,pr=Math.max(0,Math.min(1,s.prog/s.open)),n=12,lit=Math.floor(pr*n+1e-6)+(s.win?n:0);
  g.save();g.translate(V.x,V.y);g.globalAlpha=1-open;
  // anneau de lampes
  for(let k=0;k<n;k++){const a=-1.5708+k/n*6.283,x=Math.cos(a)*88,y=Math.sin(a)*88,on=k<lit;
    const rg=g.createRadialGradient(x,y,0,x,y,on?15:7);rg.addColorStop(0,on?'#fffbe0':'#4a3c24');rg.addColorStop(.5,on?'rgba(255,210,80,.85)':'#2a2014');rg.addColorStop(1,on?'rgba(255,170,30,0)':'#120c06');g.fillStyle=rg;g.beginPath();g.arc(x,y,on?15:7,0,6.283);g.fill();
    g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.5;g.beginPath();g.arc(x,y,6,0,6.283);g.stroke()}
  // flèche du sens à tourner
  const d=s.tgt,pu=.55+.45*Math.sin(tm*4);g.strokeStyle='rgba(255,226,120,'+(.55+.4*pu)+')';g.fillStyle=g.strokeStyle;g.lineWidth=7;g.lineCap='round';
  const a0=d>0?-2.3:-.84,a1=d>0?-.84+1.9:-2.3-1.9+0;g.beginPath();g.arc(0,0,60,d>0?-2.4:-.74,d>0?-.74+1.5:-2.4-1.5,d<0);g.stroke();
  const ea=d>0?-.74+1.5:-2.4-1.5,ex=Math.cos(ea)*60,ey=Math.sin(ea)*60,tg=ea+(d>0?1.5708:-1.5708);g.beginPath();g.moveTo(ex+Math.cos(tg)*15,ey+Math.sin(tg)*15);g.lineTo(ex+Math.cos(tg+2.5)*13,ey+Math.sin(tg+2.5)*13);g.lineTo(ex+Math.cos(tg-2.5)*13,ey+Math.sin(tg-2.5)*13);g.closePath();g.fill();
  g.restore();
}
function mz3Particules(g,s,tm){
  const F=s.fx;
  for(const p of F.sm){if(p.age<0)continue;const k=p.age/p.life,r=p.r;const rg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);rg.addColorStop(0,'rgba(60,56,52,'+(.5*(1-k))+')');rg.addColorStop(1,'rgba(40,36,32,0)');g.fillStyle=rg;g.beginPath();g.arc(p.x,p.y,r,0,6.283);g.fill()}
  for(const p of F.st){if(p.age<0)continue;const k=p.age/p.life,r=p.r;const rg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);rg.addColorStop(0,'rgba(255,255,255,'+(.55*(1-k))+')');rg.addColorStop(1,'rgba(235,240,245,0)');g.fillStyle=rg;g.beginPath();g.arc(p.x,p.y,r,0,6.283);g.fill()}
  g.globalCompositeOperation='lighter';
  for(const p of F.sp){const k=1-p.age/p.life;g.strokeStyle='rgba(255,'+Math.floor(150+90*k)+',60,'+k+')';g.lineWidth=2.2*k+.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);g.stroke()}
  for(const r of F.ring){if(r.t<0)continue;const V=MZ3.V,k=r.t/1.2,x=V.x+Math.cos(r.a)*(140+k*220),y=V.y+Math.sin(r.a)*(140+k*220);g.strokeStyle='rgba(255,224,120,'+(1-k)+')';g.lineWidth=5*(1-k)+1;g.beginPath();g.moveTo(V.x+Math.cos(r.a)*(110+k*90),V.y+Math.sin(r.a)*(110+k*90));g.lineTo(x,y);g.stroke()}
  g.globalCompositeOperation='source-over';
  for(const p of F.cf){const k=Math.max(0,1-p.age/p.life);g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.min(1,k*2);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);g.restore()}
  if(s.win&&s.win.ph>=1){const k=Math.min(1,s.lit),V=MZ3.V,pu=.7+.3*Math.sin(tm*5);g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(V.x-60,V.y,0,V.x-60,V.y,260);rg.addColorStop(0,'rgba(255,215,110,'+(.5*k*pu)+')');rg.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=rg;g.beginPath();g.arc(V.x-60,V.y,260,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
}
/* alerte : battement ambre + vapeur (particules) + chiffres ; PAS de gyrophare ni de sirène (différent du casse-tête 2) */
function mz3AlerteDessin(g,s,W,H,tm){
  const k=s.al,u=H/720,reste=Math.max(0,s.D-s.t),bat=.5+.5*Math.sin(tm*(4+k*8)),a=(.1+.42*k)*(.4+.6*bat);
  const gr=g.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,Math.hypot(W,H)*.55);gr.addColorStop(0,'rgba(255,120,0,0)');gr.addColorStop(1,'rgba(255,110,0,'+Math.min(.8,a*1.3)+')');g.fillStyle=gr;g.fillRect(-20,-20,W+40,H+40);
  if(reste<=10){const n=Math.ceil(reste),ph=reste-Math.floor(reste),sz=(190+130*(1-ph))*u;g.save();g.globalAlpha=Math.min(.5,.12+.38*k)*(.5+.5*ph);g.fillStyle='#fff3d0';g.strokeStyle='#a04800';g.lineWidth=8*u;g.font='bold '+sz+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(n,(W-250*u)/2,H*.5);g.fillText(n,(W-250*u)/2,H*.5);g.restore()}
}
function mz3Hud(g,s,W,H,me,tm){
  const u=H/720;mjHudNom(g,PLAYERS[me],W,H);
  const pr=Math.round(100*Math.max(0,Math.min(1,s.prog/s.open)));
  mjHudPastille(g,W,H,310*u,s.rev?'Solution : '+Math.min(s.rev.k+(s.rev.cur?1:0),s.rev.n)+'/'+s.rev.n:s.jam?'COINCÉ !':'Serrure : '+pr+' %',null,s.jam?'#ff8a70':'#fff');
  const c=mjCol(W,H),bx=(W-250*u)/2,by=H*.065;
  const ban=(txt,fond,col)=>{g.fillStyle=fond;rrect(g,bx-270*u,by-26*u,540*u,52*u,26*u);g.fill();g.fillStyle=col||'#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,bx,by)};
  if(s.sch)ban('🔥 SURCHAUFFE !','rgba(170,40,0,.92)','#ffe9a8');
  else if(s.rev)ban('⏱ Temps écoulé ! Voici la solution…','rgba(120,10,10,.88)');
  else if(s.pen>0)ban('⚙️ ÇA COINCE !  −'+MZ3.PEN+' s','rgba(150,30,10,.92)','#ffe082');
  else if(s.msgT>0&&s.msg)ban(s.msg,'rgba(120,40,10,.9)','#ffe9a8');
  else if(s.al>0&&!s.win){const f=Math.floor(tm*5)%2===0;ban('♨️ PRESSION ! Plus que '+Math.ceil(s.D-s.t)+' s',f?'rgba(200,90,0,.95)':'rgba(130,50,0,.95)')}
  else if(s.placed===0&&!s.held&&s.t<14)ban('Glisse un engrenage sur un axe doré','rgba(8,14,46,.78)','#ffd24a');
  g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#ffd24a';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Sens '+(s.tgt>0?'⟳ horaire':'⟲ inverse'),c.r-105*u,399*u);
  if(s.al>0&&!s.win&&!s.rev){   // manomètre : l'aiguille monte vers la zone rouge
    const cx=c.r-105*u,cy=490*u,r=48*u,k=s.al;
    g.fillStyle='rgba(20,14,8,.85)';g.beginPath();g.arc(cx,cy,r+6*u,0,6.283);g.fill();g.strokeStyle='#d6a640';g.lineWidth=3*u;g.stroke();
    g.lineWidth=7*u;g.strokeStyle='#3c8a4a';g.beginPath();g.arc(cx,cy,r*.78,Math.PI*.8,Math.PI*1.35);g.stroke();g.strokeStyle='#d99a20';g.beginPath();g.arc(cx,cy,r*.78,Math.PI*1.35,Math.PI*1.7);g.stroke();g.strokeStyle='#d6301c';g.beginPath();g.arc(cx,cy,r*.78,Math.PI*1.7,Math.PI*2.2);g.stroke();
    const a=Math.PI*.8+k*Math.PI*1.4+Math.sin(tm*40)*.03*k;g.strokeStyle='#fff';g.lineWidth=3*u;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.9);g.stroke();g.fillStyle='#d6a640';g.beginPath();g.arc(cx,cy,5*u,0,6.283);g.fill();
  }
}
function mz3Evenement(e,s){if(e.k==='coince'||e.k==='grosse'||e.k==='boom'||e.k==='clac')s.shake=Math.max(s.shake,e.k==='grosse'?2.4:1)}
function mjCasse3(me){
  return mjRunner(me,{
    son:{pose:[['ob_metal',1.3,.5],['click',.9,.5]],pose2:[['ob_metal',1.3,.5],['click',.9,.5]],pick:[['click',1.4,.35]],nope:[['nope',1,.5]],tk:[['tick',1,.14]],clonk:[['ob_metaldrop',.8,.7],['ob_metal',.7,.5]],
      coince:[['ob_metaldrop',.7,.8],['eclair_zap',1,.6],['buzzer',.8,.4]],zap:[['eclair_zap',1.1,.45]],boom:[['ob_break',1,.7],['explosion',1.6,.4]],serre:[['rumble',1,.5],['moteur_tracteur',1.5,.3]],clac:[['lock',.9,1],['ob_chest',1,.8,.05]],
      porte:[['ob_slam',.8,.6],['gift_open',1,.8,.15],['twinkle',1,.6,.3],['fanfare',1,.7,.4]],alerte:[['whoosh_deep',1,.7],['rumble',1,.5]],bip:[['ob_metal',1.9,.4]],bip2:[['ob_metal',2.6,.55]],surchauffe:[['rumble',.7,.9],['whoosh_deep',.7,.7]],
      grosse:[['explosion',.6,1],['explosion',1.1,.8,.08],['ob_break',.7,.8,.1],['ob_metaldrop',.6,.9,.15],['explosion_far',.9,.8,.3]]},
    nouveau:mz3New,maj:mz3Update,dessin:mz3Draw,hud:mz3Hud,tap:mz3Down,drag:mz3Drag,up:mz3Up,evenement:mz3Evenement,
    intro:['La machine du Père Noël !','Glisse les engrenages sur les axes dorés','Relie le moteur au coffre : les dents doivent s\'emboîter !']
  });
}
