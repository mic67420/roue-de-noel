/* ============ Mini-jeu « Le clocher » (v3.109) : défi du DOUBLE CADEAU ============
   On construit le clocher d'une église en empilant des pierres. Chaque pierre glisse (alternativement de gauche à droite, puis d'avant en arrière) :
   on TOUCHE pour la poser. Ce qui dépasse de la pierre du dessous tombe ; si rien ne repose dessus, c'est raté.
   Tout est dessiné en 3D par le code (moteur de perspective maison, aucune image).
   Adultes : 15 étages, vitesse qui monte, pose « parfaite » à ±0,07 (la pierre garde toute sa largeur, 2 parfaits de suite = elle s'élargit un peu).
   Alix : 8 étages, lent, la pierre se pose toute seule bien droite si on est à peu près au-dessus, sinon elle tombe et on réessaie (on ne perd jamais). */
const MJQ_BH=.34;                               // hauteur d'une pierre (largeur du socle = 1)
const MJQ_AZ=-.62,MJQ_PI=.27,MJQ_D=8;           // caméra : rotation autour de la tour, inclinaison, distance
function mjqV(s){return s.easy?.9+.035*s.n:1.7+.17*s.n}   // vitesse de glissement (unités par seconde)
function mjqNew(easy){
  const s={easy,ev:[],t:0,D:99999,notimer:true,done:0,N:easy?8:15,A:easy?1.3:1.5,
    blocks:[{x:0,z:0,w:1,d:1,seed:7}],n:0,perf:0,deb:[],rings:[],fin:null,camY:MJQ_BH,seed:Math.random()*1000,bell:0};
  mjqSpawn(s);return s;
}
function mjqSpawn(s){
  const top=s.blocks[s.blocks.length-1],ax=s.n%2?'z':'x',side=Math.random()<.5?-1:1;
  s.mv={ax,pos:side*s.A,dir:-side,w:top.w,d:top.d,v:mjqV(s)};
}
function mjqDebris(s,m,ax,a,b,y){   // morceau qui tombe : de a à b sur l'axe ax
  const o={x:m.x==null?0:m.x,z:m.z==null?0:m.z,w:m.w,d:m.d,y,vy:0,vx:0,vz:0,rx:0,rv:(Math.random()-.5)*2.4,seed:Math.random()*99};
  if(ax==='x'){o.x=(a+b)/2;o.w=b-a;o.z=m.z;o.vx=(o.x>=m.cx?1:-1)*.6}else{o.z=(a+b)/2;o.d=b-a;o.x=m.x;o.vz=(o.z>=m.cz?1:-1)*.6}
  s.deb.push(o);
}
function mjqDrop(s){
  if(s.done||s.fin||!s.mv)return;
  const m=s.mv,ax=m.ax,top=s.blocks[s.blocks.length-1],hk=ax==='x'?'w':'d';
  const c=top[ax],cw=top[hk],mw=m[hk],p=m.pos,off=Math.abs(p-c);
  const lo=Math.max(p-mw/2,c-cw/2),hi=Math.min(p+mw/2,c+cw/2),ov=hi-lo,y=s.blocks.length*MJQ_BH;
  const tol=s.easy?.30*cw:.05;
  const nb={x:top.x,z:top.z,w:top.w,d:top.d,seed:Math.random()*99};
  const base={x:top.x,z:top.z,w:m.w,d:m.d,cx:c,cz:c};
  base[ax]=p;
  let kind='pose';
  if(off<tol){
    kind='parfait';s.perf++;
    if(!s.easy&&s.perf>=3&&nb[hk]<1)nb[hk]=Math.min(1,nb[hk]+.05);   // série de poses parfaites : la pierre s'élargit un peu
  }else if(s.easy){
    if(ov>cw*.35)kind='pose';
    else{ s.ev.push({k:'rate'});mjqDebris(s,{x:p,z:p,w:m.w,d:m.d,cx:c,cz:c,...(ax==='x'?{z:top.z}:{x:top.x})},ax,p-mw/2,p+mw/2,y);s.mv=null;mjqSpawn(s);return }
  }else if(ov>.07){
    nb[ax]=(lo+hi)/2;nb[hk]=ov;s.perf=0;
    const a=p>c?hi:p-mw/2,b=p>c?p+mw/2:lo;
    mjqDebris(s,{...base,cx:c,cz:c},ax,a,b,y);
  }else{
    s.done='lose';s.ev.push({k:'rate'});mjqDebris(s,{...base,cx:c,cz:c},ax,p-mw/2,p+mw/2,y);s.mv=null;return;
  }
  if(kind==='parfait'){s.ev.push({k:'parfait',r:1+Math.min(s.perf,8)*.06});s.rings.push({t:0,i:s.blocks.length})}
  else s.ev.push({k:'pose'});
  s.blocks.push(nb);s.n++;s.mv=null;
  if(s.n>=s.N){s.fin={t:0,cloche:false};s.ev.push({k:'toit'})}else mjqSpawn(s);
}
function mjqUpdate(s,dt){
  s.t+=dt;
  const m=s.mv;
  if(m){m.pos+=m.dir*m.v*dt;if(m.pos>s.A){m.pos=2*s.A-m.pos;m.dir=-1}else if(m.pos<-s.A){m.pos=-2*s.A-m.pos;m.dir=1}}
  for(const o of s.deb){o.vy-=7*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.rx+=o.rv*dt}
  s.deb=s.deb.filter(o=>o.y>s.camY-7);
  for(const r of s.rings)r.t+=dt;s.rings=s.rings.filter(r=>r.t<.7);
  const tgt=s.blocks.length*MJQ_BH+(s.fin?Math.min(.7,s.fin.t*.6):0);
  s.camY+=(tgt-s.camY)*Math.min(1,dt*3.2);
  if(s.fin){
    s.fin.t+=dt;
    if(s.fin.t>1.3&&!s.fin.cloche){s.fin.cloche=true;s.ev.push({k:'cloche'})}
    if(s.fin.t>1.3){s.bell=Math.sin((s.fin.t-1.3)*7)*Math.exp(-(s.fin.t-1.3)*.55)*.55}
    if(s.fin.t>4.2&&!s.done)s.done='win';
  }
}

/* ---------- dessin 3D ---------- */
function mjqCam(s,W,H){
  const u=H/720,ca=Math.cos(MJQ_AZ),sa=Math.sin(MJQ_AZ),cp=Math.cos(MJQ_PI),sp=Math.sin(MJQ_PI),F=H*.27*MJQ_D,cx=(W-262*u)/2,cy=H*.64;
  return(x,y,z)=>{const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y-s.camY,Yc=Y*cp-Z*sp,Zc=Y*sp+Z*cp,f=F/(MJQ_D-Zc);return[cx+X*f,cy-Yc*f,MJQ_D-Zc]};
}
const mjqHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const MJQ_L=[-.45,.8,.55];
function mjqCol(rgb,k,a){return`rgba(${Math.round(Math.min(255,rgb[0]*k))},${Math.round(Math.min(255,rgb[1]*k))},${Math.round(Math.min(255,rgb[2]*k))},${a==null?1:a})`}
/* une face : q = 4 points écran (bas-gauche, bas-droite, haut-droite, haut-gauche) */
function mjqFace(g,q,rgb,k,o){
  g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();
  g.fillStyle=mjqCol(rgb,k);g.fill();
  const Q=(u,v)=>[q[0][0]*(1-u)*(1-v)+q[1][0]*u*(1-v)+q[2][0]*u*v+q[3][0]*(1-u)*v,q[0][1]*(1-u)*(1-v)+q[1][1]*u*(1-v)+q[2][1]*u*v+q[3][1]*(1-u)*v];
  if(o&&o.pierres){
    const n=Math.max(2,Math.round(o.larg/.3)),seed=o.seed;
    for(let r=0;r<2;r++)for(let i=0;i<n+(r?1:0);i++){
      const u0=Math.max(0,(i-(r?.5:0))/n),u1=Math.min(1,(i+1-(r?.5:0))/n);if(u1-u0<.02)continue;
      const h=mjqHash(seed+i,r+seed*.3);if(h<.45)continue;
      const a=Q(u0,r*.5),b=Q(u1,r*.5),c2=Q(u1,r*.5+.5),d=Q(u0,r*.5+.5);
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(d[0],d[1]);g.closePath();
      g.fillStyle=h>.75?'rgba(255,240,210,.10)':'rgba(40,25,10,.09)';g.fill();
    }
    g.strokeStyle='rgba(60,40,20,.30)';g.lineWidth=Math.max(.8,o.px*.012);
    g.beginPath();let a=Q(0,.5),b=Q(1,.5);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
    for(let r=0;r<2;r++)for(let i=1;i<n+(r?1:0);i++){const u=(i-(r?.5:0))/n;if(u<=0||u>=1)continue;a=Q(u,r*.5);b=Q(u,r*.5+.5);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
    g.stroke();
    if(o.fenetre&&o.larg>=.46){      // fenêtre en arc, éclairée
      const hw=.085/o.larg,pts=[];pts.push(Q(.5-hw,.10));pts.push(Q(.5+hw,.10));pts.push(Q(.5+hw,.50));
      for(let t=0;t<=10;t++){const an=t/10*Math.PI;pts.push(Q(.5+hw*Math.cos(an),.50+.28*Math.sin(an)))}
      pts.push(Q(.5-hw,.50));
      g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();
      const gr=g.createLinearGradient(0,Q(.5,.1)[1],0,Q(.5,.78)[1]);gr.addColorStop(0,'#ffd56a');gr.addColorStop(1,'#ff9a3a');g.fillStyle=gr;g.fill();
      g.lineWidth=Math.max(1,o.px*.02);g.strokeStyle='rgba(50,30,15,.85)';g.stroke();
      g.beginPath();a=Q(.5,.10);b=Q(.5,.72);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);a=Q(.5-hw,.34);b=Q(.5+hw,.34);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineWidth=Math.max(.8,o.px*.01);g.stroke();
    }
  }
  g.strokeStyle='rgba(40,25,10,.55)';g.lineWidth=Math.max(1,(o&&o.px||40)*.016);g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();g.stroke();
}
/* boîte : renvoie les faces visibles (la plus grande des deux faces latérales, pour la cloche) */
function mjqBox(g,P,x0,x1,y0,y1,z0,z1,rgb,o){
  o=o||{};
  const p=(x,y,z)=>P(x,y,z),
    F={top:[p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0)],
       pz:[p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],
       px:[p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1)],
       nx:[p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0)],
       nz:[p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0)]};
  const NR={top:[0,1,0],pz:[0,0,1],px:[1,0,0],nx:[-1,0,0],nz:[0,0,-1]},WID={top:0,pz:x1-x0,px:z1-z0,nx:z1-z0,nz:x1-x0};
  const area=q=>{let a=0;for(let i=0;i<4;i++){const j=(i+1)%4;a+=q[i][0]*q[j][1]-q[j][0]*q[i][1]}return a};
  const sg=Math.sign(area(F.top)),out={};
  const px=(F.pz[0][2]>0?(1):1)*(o.px||P(0,0,0)[2]);void px;
  const sc=Math.hypot(F.pz[1][0]-F.pz[0][0],F.pz[1][1]-F.pz[0][1])/Math.max(.05,x1-x0);   // pixels par unité
  for(const k of['nz','nx','pz','px','top']){
    const q=F[k];if(Math.sign(area(q))!==sg)continue;
    const nr=NR[k],lum=.52+.48*Math.max(0,nr[0]*MJQ_L[0]+nr[1]*MJQ_L[1]+nr[2]*MJQ_L[2]);
    mjqFace(g,q,rgb,o.k?o.k*lum:lum,k==='top'?{px:sc}:{pierres:true,larg:WID[k],seed:(o.seed||1)+(k==='px'?3:k==='nx'?5:k==='nz'?7:0),fenetre:o.fenetre,px:sc});
    out[k]=q;
  }
  return out;
}
const MJQ_STONE=[[206,188,160],[196,178,152],[214,196,166],[190,174,150],[202,184,158]];
function mjqSky(g,s,W,H,tm){
  const h=Math.min(1,s.camY/(s.N*MJQ_BH+1));
  const gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,`rgb(${12+10*(1-h)|0},${18+14*(1-h)|0},${52+20*(1-h)|0})`);
  gr.addColorStop(.55,`rgb(${70+40*(1-h)|0},${64+10*(1-h)|0},${120-10*h|0})`);
  gr.addColorStop(1,`rgb(${240-60*h|0},${150-30*h|0},${110+10*h|0})`);
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='#fff';
  for(let i=0;i<70;i++){const x=mjqHash(i,1)*W,y=((mjqHash(i,2)*H*.75)+s.camY*14*(.3+mjqHash(i,3)))%(H*.8);g.globalAlpha=(.25+.6*mjqHash(i,4))*(.6+.4*Math.sin(tm*2+i))*(.5+.5*h);g.fillRect(x,y,1.6,1.6)}
  g.globalAlpha=1;
  const mx=W*.18,my=H*.2+s.camY*6;g.save();const mg=g.createRadialGradient(mx,my,H*.02,mx,my,H*.17);mg.addColorStop(0,'rgba(255,248,215,.95)');mg.addColorStop(.25,'rgba(255,248,215,.35)');mg.addColorStop(1,'rgba(255,248,215,0)');g.fillStyle=mg;g.beginPath();g.arc(mx,my,H*.17,0,7);g.fill();
  g.fillStyle='#fff6d6';g.beginPath();g.arc(mx,my,H*.04,0,7);g.fill();g.restore();
}
function mjqMaison(g,P,x,z,w,d,h,rgb,seed){
  mjqBox(g,P,x-w/2,x+w/2,0,h,z-d/2,z+d/2,rgb,{seed,fenetre:true,k:.9});
  const rh=h*.7,a=P(x-w/2-.05,h,z+d/2+.05),b=P(x+w/2+.05,h,z+d/2+.05),c=P(x-w/2-.05,h,z-d/2-.05),e=P(x+w/2+.05,h,z-d/2-.05),r1=P(x-w/2-.05,h+rh,z),r2=P(x+w/2+.05,h+rh,z);
  const poly=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col;g.fill()};
  const far=[c,e,r2,r1],near=[a,b,r2,r1];
  poly(far,'#e9eef7');poly(near,'#f6f9ff');
  g.strokeStyle='rgba(60,70,110,.5)';g.lineWidth=1;g.beginPath();g.moveTo(r1[0],r1[1]);g.lineTo(r2[0],r2[1]);g.stroke();
}
function mjqDraw(g,s,W,H,tm){
  const P=mjqCam(s,W,H),u=H/720;
  mjqSky(g,s,W,H,tm);
  // sol enneigé : tout ce qui est sous la ligne d'horizon
  {const F=H*.27*MJQ_D,yh=H*.64-F*Math.tan(MJQ_PI);
   const gr=g.createLinearGradient(0,yh,0,yh+H*.6);gr.addColorStop(0,'#5f6f9c');gr.addColorStop(.5,'#a9b8dc');gr.addColorStop(1,'#e4ebfb');g.fillStyle=gr;g.fillRect(0,Math.max(0,yh),W,H);
   if(yh>-4){const bd=g.createLinearGradient(0,yh-H*.06,0,yh+4);bd.addColorStop(0,'rgba(255,170,130,0)');bd.addColorStop(1,'rgba(255,200,160,.55)');g.fillStyle=bd;g.fillRect(0,yh-H*.06,W,H*.06+4)}}
  // village et nef de l'église, derrière la tour
  const hs=[[-5.2,-6,1.1,1.1,.8,[186,98,78]],[-3.6,-7.5,1.3,1.1,1,[120,140,176]],[3.8,-6.5,1.2,1.2,.9,[176,150,92]],[5.6,-4.2,1.1,1.0,.8,[150,120,100]],[-7,-3.5,1.2,1,.85,[170,110,90]],[7.2,-8,1.4,1.2,1,[110,150,130]],[0,-9,1.5,1.2,1.1,[190,120,90]]];
  for(let i=0;i<hs.length;i++)mjqMaison(g,P,hs[i][0],hs[i][1],hs[i][2],hs[i][3],hs[i][4],hs[i][5],i+3);
  mjqBox(g,P,-4.6,-2.0,0,1.2,-5.2,-2.4,[200,184,158],{seed:21,fenetre:true});
  {const x0=-4.7,x1=-1.9,z0=-5.3,z1=-2.3,y=1.2,ry=2.0,a=P(x0,y,z1),b=P(x1,y,z1),c=P(x0,y,z0),e=P(x1,y,z0),r1=P(x0,ry,(z0+z1)/2),r2=P(x1,ry,(z0+z1)/2);
   const poly=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col;g.fill()};
   poly([c,e,r2,r1],'#6a3a34');poly([a,b,r2,r1],'#8a4a40');g.strokeStyle='rgba(30,10,10,.5)';g.lineWidth=1;g.stroke()}
  // socle puis les étages
  const bl=s.blocks;
  for(let i=0;i<bl.length;i++){
    const b=bl[i],y0=i*MJQ_BH,rgb=MJQ_STONE[(b.seed|0)%5];
    mjqBox(g,P,b.x-b.w/2,b.x+b.w/2,y0,y0+MJQ_BH,b.z-b.d/2,b.z+b.d/2,rgb,{seed:(b.seed*7|0)+i,fenetre:i>0});
  }
  // anneaux dorés des poses parfaites
  for(const r of s.rings){
    const b=bl[r.i];if(!b)continue;const k=r.t/.7,e=1+k*.5,y=(r.i+1)*MJQ_BH;
    const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>P(b.x+sx*b.w/2*e,y,b.z+sz*b.d/2*e));
    g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.strokeStyle=`rgba(255,226,120,${1-k})`;g.lineWidth=6*u*(1-k)+1;g.stroke();
  }
  // toit pyramidal, croix et cloche (finale)
  if(s.fin){
    const top=bl[bl.length-1],y=bl.length*MJQ_BH,k=Math.min(1,s.fin.t/.9),hr=1.25*(1-Math.pow(1-k,3));
    const ap=P(top.x,y+hr,top.z),c=[P(top.x-top.w/2-.06,y,top.z+top.d/2+.06),P(top.x+top.w/2+.06,y,top.z+top.d/2+.06),P(top.x+top.w/2+.06,y,top.z-top.d/2-.06),P(top.x-top.w/2-.06,y,top.z-top.d/2-.06)];
    // faces du toit, de la plus éloignée à la plus proche
    const fs=[[c[3],c[2]],[c[0],c[3]],[c[2],c[1]],[c[1],c[0]]].map((e,i)=>({e,i,z:(e[0][2]+e[1][2]+ap[2])/3})).sort((a,b)=>b.z-a.z);
    const tri=(e)=>{const a=(e[0][0]-ap[0])*(e[1][1]-ap[1])-(e[1][0]-ap[0])*(e[0][1]-ap[1]);return a};
    const sg=Math.sign(mjqArea4(c));
    for(const f of fs){
      const e=f.e;if(Math.sign(tri(e))===sg*-1&&false)continue;
      g.beginPath();g.moveTo(e[0][0],e[0][1]);g.lineTo(e[1][0],e[1][1]);g.lineTo(ap[0],ap[1]);g.closePath();
      const lum=[.62,.78,.98,1.12][f.i];g.fillStyle=mjqCol([150,58,48],lum);g.fill();
      g.strokeStyle='rgba(40,10,10,.55)';g.lineWidth=Math.max(1,2*u);g.stroke();
      for(let r=1;r<6;r++){const t=r/6,a=[e[0][0]+(ap[0]-e[0][0])*t,e[0][1]+(ap[1]-e[0][1])*t],b=[e[1][0]+(ap[0]-e[1][0])*t,e[1][1]+(ap[1]-e[1][1])*t];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.strokeStyle='rgba(40,10,10,.35)';g.lineWidth=Math.max(.8,1.2*u);g.stroke()}
    }
    if(k>=1){   // croix dorée
      const a=P(top.x,y+hr,top.z),b=P(top.x,y+hr+.34,top.z),l=P(top.x-.11,y+hr+.24,top.z),r=P(top.x+.11,y+hr+.24,top.z);
      g.strokeStyle='#ffd34a';g.lineWidth=Math.max(2,5*u);g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(l[0],l[1]);g.lineTo(r[0],r[1]);g.stroke();g.lineCap='butt';
    }
    if(s.fin.t>1){   // la cloche, dans une ouverture en arc de l'étage du haut
      const q0=P(top.x-top.w/2,y-MJQ_BH,top.z+top.d/2),q1=P(top.x+top.w/2,y-MJQ_BH,top.z+top.d/2),q2=P(top.x+top.w/2,y,top.z+top.d/2),q3=P(top.x-top.w/2,y,top.z+top.d/2);
      const Q=(uu,v)=>[q0[0]*(1-uu)*(1-v)+q1[0]*uu*(1-v)+q2[0]*uu*v+q3[0]*(1-uu)*v,q0[1]*(1-uu)*(1-v)+q1[1]*uu*(1-v)+q2[1]*uu*v+q3[1]*(1-uu)*v];
      const c0=Q(.5,.62),sz=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]);
      g.save();g.translate(c0[0],c0[1]);g.rotate(s.bell);
      const w=sz*.20,hh=sz*.26,gr=g.createLinearGradient(-w,0,w,0);gr.addColorStop(0,'#a8741a');gr.addColorStop(.45,'#ffe27a');gr.addColorStop(1,'#9a6410');
      g.fillStyle=gr;g.beginPath();g.moveTo(-w*.35,0);g.bezierCurveTo(-w*.4,hh*.5,-w,hh*.7,-w*1.1,hh);g.lineTo(w*1.1,hh);g.bezierCurveTo(w,hh*.7,w*.4,hh*.5,w*.35,0);g.closePath();g.fill();
      g.strokeStyle='#5a3a08';g.lineWidth=Math.max(1,2*u);g.stroke();g.fillStyle='#5a3a08';g.beginPath();g.arc(0,hh+w*.15,w*.22,0,7);g.fill();g.restore();
      if(s.fin.t>1.3&&s.fin.t<2.6){g.strokeStyle=`rgba(255,240,170,${1-(s.fin.t-1.3)/1.3})`;g.lineWidth=4*u;for(let i=1;i<=3;i++){g.beginPath();g.arc(c0[0],c0[1],sz*(.15+(s.fin.t-1.3)*.35*i),0,7);g.stroke()}}
    }
  }
  // pierre qui glisse
  if(s.mv){
    const m=s.mv,top=bl[bl.length-1],y0=bl.length*MJQ_BH,ax=m.ax,cx=ax==='x'?m.pos:top.x,cz=ax==='z'?m.pos:top.z;
    if(s.easy){   // guide pour Alix : l'empreinte de la pierre du dessous
      const y=y0,pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>P(top.x+sx*top.w/2,y,top.z+sz*top.d/2));
      g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='rgba(80,255,140,.28)';g.fill();g.setLineDash([10*u,8*u]);g.strokeStyle='rgba(120,255,170,.95)';g.lineWidth=4*u;g.stroke();g.setLineDash([]);
    }
    mjqBox(g,P,cx-m.w/2,cx+m.w/2,y0,y0+MJQ_BH,cz-m.d/2,cz+m.d/2,[236,214,160],{seed:bl.length*5+2,fenetre:true,k:1.04});
  }
  // morceaux qui tombent
  for(const o of s.deb){g.save();mjqBox(g,P,o.x-o.w/2,o.x+o.w/2,o.y,o.y+MJQ_BH,o.z-o.d/2,o.z+o.d/2,[190,172,146],{seed:o.seed,k:.9});g.restore()}
  // petite neige
  g.fillStyle='#fff';for(let i=0;i<40;i++){const x=(mjqHash(i,9)*W+Math.sin(tm*.7+i)*14+W)%W,y=(mjqHash(i,8)*H+tm*(30+mjqHash(i,7)*40))%H;g.globalAlpha=.25+.45*mjqHash(i,6);g.beginPath();g.arc(x,y,1+mjqHash(i,5)*1.8,0,7);g.fill()}
  g.globalAlpha=1;
  if(s.done==='lose'){g.fillStyle='rgba(120,20,20,.25)';g.fillRect(0,0,W,H)}
  if(s.n===0&&!s.fin&&s.t<9){g.save();g.globalAlpha=.8+.2*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.05}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a1240';const t='TOUCHE pour poser la pierre !';g.strokeText(t,(W-262*u)/2,H*.12);g.fillStyle='#fff';g.fillText(t,(W-262*u)/2,H*.12);g.restore()}
}
function mjqArea4(q){let a=0;for(let i=0;i<4;i++){const j=(i+1)%4;a+=q[i][0]*q[j][1]-q[j][0]*q[i][1]}return a}
function mjqHud(g,s,W,H,me,tm){
  const u=H/720;
  mjHudNom(g,PLAYERS[me],W,H);
  mjHudBarre(g,s,W,H,s.n/s.N,null,0,false);
  mjHudPastille(g,W,H,190*u,'Étage '+Math.min(s.n+1,s.N)+' / '+s.N,null);
}
function mjClocher(me){
  return mjRunner(me,{
    son:{pose:[['ob_knock',.55,.9],['thud_snow',.9,.5,.02]],parfait:[['chime',1.1,.7],['ob_knock',.5,.7]],rate:[['ob_break',.8,.8],['thud_snow',.7,.7,.1]],toit:[['whoosh_swipe',.8,.7],['ob_slam',.7,.5,.4]],cloche:[['bells_hit',.8,1],['bells_hit',1.2,.6,.3],['fireworks',1,.6,.6],['hohoho',1,.7,.9]]},
    nouveau:mjqNew,maj:mjqUpdate,dessin:mjqDraw,hud:mjqHud,
    tap:s=>mjqDrop(s),clavier:s=>mjqDrop(s),
    evenement:(e,s,fx,cv)=>{if(e.k==='rate'){cv.style.transform='translate('+(Math.random()*10-5)+'px,'+(Math.random()*8-4)+'px)'}},
    intro:['Le clocher !','Touche l’écran pour poser chaque pierre','Pose-la pile dessus : ce qui dépasse tombe !']
  });
}
