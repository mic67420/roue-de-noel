/* ============ Mini-jeu « Notre-Dame de Paris » (v3.160) : défi du DOUBLE CADEAU pour les ADULTES ============
   Les adultes construisent la cathédrale bloc par bloc (≈ 40 blocs au cycle 1, plus de blocs aux cycles suivants : des travées de nef en plus).
   Chaque bloc glisse au-dessus de sa place (repère vert = bien placé) : on TOUCHE pour le poser.
   TROIS blocs ratés (3 cœurs) = TOUT l'édifice s'écroule en ruine ; 1 min 30 maximum : si le temps est écoulé, elle s'écroule aussi.
   Même moteur que le clocher / la petite église : projection isométrique (mjqBox, mjqPyr, mjqSky), briques et gravats (mjqPhys). */
const MND_D=90;            // durée maximale (secondes)
const MND_VIES=3;          // blocs ratés permis avant l'écroulement : le 3e écroule tout
const MND_HOV=.5;          // hauteur de vol du bloc qui glisse
const MND_PIERRE=[[226,214,184],[216,204,172],[232,222,194],[208,196,166],[221,209,179]];   // pierre beige de la photo
const MND_ARD=[74,86,110];                           // ardoise bleu-gris
const MND_OR=[240,200,80];
function mjnEtages(){const c=MJ.cyc||1,cible=c<2?40:Math.round(50*Math.pow(1.1,c-2));return Math.max(0,Math.round((cible-40)/3))}   // travées de nef en plus
/* ---------- la liste des blocs ---------- */
function mjnBlocs(extra){
  const nb=4+extra,BL=1.1,Z1=1.2,L=[];let ci=0;
  const add=(nom,k,b,o)=>{L.push(Object.assign({nom,k,b,c:(ci++)%5,ph:0,tier:0},o||{}));return L[L.length-1]};
  const zb=Z1-nb*BL;                      // fond de la nef (début du chevet)
  // 1) le parvis et le rez-de-chaussée de la façade
  add('Les marches','marches',[-1.6,1.6,0,.22,2.2,2.7],{tier:3,y:0});
  add('Le portail de gauche','box',[-1.5,-.62,0,1.0,1.2,2.2],{f:'portG',tier:3,y:0});
  add('Le grand portail','box',[-.62,.62,0,1.0,1.2,2.2],{f:'portC',tier:3,y:0});
  add('Le portail de droite','box',[.62,1.5,0,1.0,1.2,2.2],{f:'portD',tier:3,y:0});
  add('Un contrefort de la façade','box',[-.72,-.54,0,2.8,2.2,2.36],{tier:3,y:.5,pl:1});
  add('Un contrefort de la façade','box',[.54,.72,0,2.8,2.2,2.36],{tier:3,y:.5,pl:1});
  // 2) la nef, travée par travée, de la façade vers le chevet (la 2e travée = le transept)
  for(let k=0;k<nb;k++){
    const z1=Z1-k*BL,z0=z1-BL;
    if(k===1){
      add('Le bras gauche du transept','box',[-2.1,-.8,0,1.9,z0,z1],{f:'bras',tier:0});
      add('Le bras droit du transept','box',[.8,2.1,0,1.9,z0,z1],{f:'brasD',tier:0});
    }else{
      add('Le mur de la nef (gauche)','box',[-1,-.8,0,1.9,z0,z1],{f:'nef',tier:0});
      add('Le mur de la nef (droite)','box',[.8,1,0,1.9,z0,z1],{f:'nefD',tier:0});
      add('Un arc-boutant','pier',[-1.9,-1,0,2.1,z0+.3,z1-.3],{tier:0});
    }
  }
  add('Le chevet','box',[-.8,.8,0,1.9,zb-1,zb],{f:'chevet',tier:0});
  add('Un contrefort du chevet','box',[-1.2,-.8,0,1.5,zb-.8,zb-.5],{tier:0,pl:1});
  // 3) le haut de la façade et les tours
  add('La galerie des rois','box',[-1.5,1.5,1.0,1.35,1.2,2.2],{f:'rois',tier:3,y:1.0});
  add('La tour de gauche (milieu)','box',[-1.5,-.62,1.35,2.5,1.2,2.2],{f:'tourM',tier:3,y:1.35});
  add('La grande rosace','box',[-.62,.62,1.35,2.5,1.2,2.2],{f:'rosace',tier:3,y:1.35});
  add('La tour de droite (milieu)','box',[.62,1.5,1.35,2.5,1.2,2.2],{f:'tourM',tier:3,y:1.35});
  add('La grande galerie','box',[-1.5,1.5,2.5,2.8,1.2,2.2],{f:'galerie',tier:3,y:2.5});
  add('Le beffroi de gauche','box',[-1.5,-.62,2.8,4.2,1.2,2.2],{f:'beffroi',tier:3,y:2.8});
  add('Le beffroi de droite','box',[.62,1.5,2.8,4.2,1.2,2.2],{f:'beffroi',tier:3,y:2.8});
  add('Le sommet de la tour de gauche','box',[-1.55,-.57,4.2,4.4,1.15,2.25],{f:'corniche',tier:3,y:4.2});
  add('Le sommet de la tour de droite','box',[.57,1.55,4.2,4.4,1.15,2.25],{f:'corniche',tier:3,y:4.2});
  add('Un pinacle','pyr',[-1.35,-.77,4.4,5.0,1.35,2.05],{tier:3,y:4.4});
  add('Un pinacle','pyr',[.77,1.35,4.4,5.0,1.35,2.05],{tier:3,y:4.4});
  // 4) les toits : deux pans par section de deux travées
  const sec=Math.ceil(nb/2);
  for(let i=0;i<sec;i++){
    const zt1=Z1-i*2*BL+.0,zt0=Math.max(zb,zt1-2*BL);
    add('Le toit de la nef (gauche)','toitG',[-1.12,0,1.9,2.7,zt0,zt1],{tier:1,sec:i});
    add('Le toit de la nef (droite)','toitD',[0,1.12,1.9,2.7,zt0,zt1],{tier:1,sec:i});
  }
  add('Le toit du bras gauche','gable',[-2.2,-.8,1.9,2.6,Z1-1*BL-BL,Z1-BL],{tier:1,sec:99,g:-1});
  add('Le toit du bras droit','gable',[.8,2.2,1.9,2.6,Z1-1*BL-BL,Z1-BL],{tier:1,sec:99,g:1});
  add('Le toit du chevet','pyr',[-.9,.9,1.9,2.55,zb-1.1,zb+.1],{tier:1,sec:98,ard:1});
  // 5) la croisée et la flèche
  add('La croisée du transept','box',[-.55,.55,2.55,3.1,-1.0+.0,.1],{f:'croisee',tier:2,y:2.55});
  add('La flèche','fleche',[-.5,.5,3.1,5.7,-.9,0],{tier:2,y:3.1});
  add('Le coq doré','croix',[-.14,.14,5.7,6.2,-.55,-.35],{tier:2,y:5.7});
  // ordre de dessin : paliers, puis du plus loin au plus proche
  const key=b=>((b.b[0]+b.b[1])/2)-((b.b[4]+b.b[5])/2);
  const idx=L.map((_,i)=>i),T=b=>b.tier===3?3:b.tier;
  idx.sort((i,j)=>{const a=L[i],b=L[j];if(T(a)!==T(b))return T(a)-T(b);
    if(a.tier===3)return(a.y-b.y)||(key(b)-key(a));
    if(a.tier===1&&(a.sec||0)!==(b.sec||0)&&a.sec!==99&&b.sec!==99)return b.sec-a.sec;   // sections lointaines d'abord
    if(a.tier===1&&(a.k==='gable')!==(b.k==='gable'))return a.k==='gable'?1:-1;
    if(a.tier===2)return a.b[2]-b.b[2];
    return(key(b)-key(a))||(a.b[2]-b.b[2])});
  idx.forEach((i,r)=>L[i].ord=r);
  // ordre de CONSTRUCTION (du bas vers le haut) : l'ordre dans lequel on a ajouté les blocs, sauf façade haute et toits renvoyés plus loin
  const bas=L.filter(b=>b.tier!==1&&b.tier!==2&&!(b.tier===3&&b.y>=1.0)),hautF=L.filter(b=>b.tier===3&&b.y>=1.0),toits=L.filter(b=>b.tier===1),cro=L.filter(b=>b.tier===2);
  toits.sort((a,b)=>(a.k==='gable')-(b.k==='gable')||((a.sec||0)-(b.sec||0)));
  const seq=bas.concat(hautF,toits,cro);seq.forEach((b,i)=>b.ix=i);
  seq.zb=zb;seq.nb=nb;
  return seq;
}
function mjnNew(easy){
  const extra=mjnEtages(),P=mjnBlocs(extra),zb=P.zb;
  const s={easy:false,ev:[],t:0,D:MND_D,done:0,P,N:P.length,A:1.7,n:0,placed:[],mv:null,hm:new Map(),blocks:[],
    pc:[],dust:[],rings:[],kickMax:3,reloc:3.2,pileMax:.9,fin:null,col:null,lives:MND_VIES,max:MND_VIES,fails:0,msgT:0,shake:0,zc:(zb-1+2.35)/2,zb,camY:1.4,topY:0,perf:0,ordr:null};
  s.ordr=P.map((p,i)=>i).sort((a,b)=>P[a].ord-P[b].ord);
  mjnSpawn(s);return s;
}
function mjnTol(pc,ax){const i=ax==='x'?0:4;return Math.max(.26,Math.min(.5,.3*(pc.b[i+1]-pc.b[i])))}
function mjnSpawn(s){
  const pc=s.P[s.n],ax=s.n%2?'z':'x',side=Math.random()<.5?-1:1;
  s.mv={ax,off:side*s.A,dir:-side,v:2.5,tol:mjnTol(pc,ax)};
}
function mjnBrique(pc){return pc.k==='toitG'||pc.k==='toitD'||pc.k==='gable'||pc.k==='fleche'||pc.ard?[MND_ARD,[66,78,100],[82,94,118]]:pc.k==='croix'?[MND_OR]:MND_PIERRE}
/* un bloc se brise en briques ; fall = bloc raté (glisse sur l'édifice puis tombe), sinon écroulement (ctr = centre de l'édifice) */
function mjnBriser(s,pc,dx,dy,dz,o){
  const b=pc.b,wx=b[1]-b[0],hy=b[3]-b[2],wz=b[5]-b[4],cap=o.cap||12,nx=Math.max(1,Math.min(3,Math.round(wx/.55))),ny=pc.k==='toitG'||pc.k==='toitD'||pc.k==='gable'?1:Math.max(1,Math.min(3,Math.round(hy/.6))),nz=Math.max(1,Math.min(3,Math.round(wz/.55)));
  const w=wx/nx,h=hy/ny,d=wz/nz,j=()=>Math.random()-.5,base=mjnBrique(pc),all=[];
  for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
    const hh=(ny===1&&(pc.k==='toitG'||pc.k==='toitD'||pc.k==='gable'))?Math.min(.2,hy):h*.92;
    all.push({c:[b[0]+(ix+.5)*w+dx,b[2]+(iy+.5)*h+dy+(ny===1&&hh<h?hy*.4:0),b[4]+(iz+.5)*d+dz],dim:[Math.max(.1,w*.94),Math.max(.1,hh),Math.max(.1,d*.94)],col:base[(ix*7+iy*3+iz)%base.length]});
  }
  while(all.length>cap)all.splice((Math.random()*all.length)|0,1);
  for(const p of all){
    let v,w3;
    if(o.fall){const sg=o.sg;v=[(o.ax==='x'?sg*2.4:0)+j()*.5,.4+Math.random()*.6,(o.ax==='z'?sg*2.4:0)+j()*.5];w3=[j()*3,j()*2,j()*3]}
    else{const cx=p.c[0]-o.ctr[0],cz=p.c[2]-o.ctr[2],dl=Math.hypot(cx,cz)||1,sp=o.burst*(.4+Math.random());v=[cx/dl*sp+j()*.8,(o.vy||0)+Math.random()*.7,cz/dl*sp+j()*.8];w3=[j()*6,j()*4,j()*6]}
    mjnPush(s,{c:p.c,v,w:w3,dim:p.dim,col:p.col,ice:!!o.fall,kill:!!o.fall});
  }
}
function mjnPush(s,pc){pc.R=[1,0,0,0,1,0,0,0,1];pc.rest=false;pc.hit=0;pc.seed=0;s.pc.push(pc);if(s.pc.length>560)s.pc.splice(0,s.pc.length-560)}
function mjnTopPose(s,pc){
  const b=pc.b,top=(pc.k==='box'||pc.k==='marches'||pc.k==='pier')?b[3]:(pc.k==='pyr'||pc.k==='fleche'||pc.k==='croix'||pc.k==='gable'||pc.k==='toitG'||pc.k==='toitD')?b[2]+(b[3]-b[2])*.35:b[3];
  for(let ix=Math.floor(b[0]/MQ);ix<=Math.floor(b[1]/MQ);ix++)for(let iz=Math.floor(b[4]/MQ);iz<=Math.floor(b[5]/MQ);iz++){const k=ix*8192+iz;if((s.hm.get(k)||0)<top)s.hm.set(k,top)}
}
const MQ=.12;   // = MJQ_CELL
function mjnDrop(s){
  if(s.done||s.fin||s.col||!s.mv)return;
  const m=s.mv,pc=s.P[s.n],ax=m.ax,off=m.off;
  if(Math.abs(off)<m.tol){   // bien placé
    const parfait=Math.abs(off)<.07;
    s.placed.push(s.n);mjnTopPose(s,pc);s.topY=Math.max(s.topY,pc.b[3]);
    s.ev.push({k:parfait?'parfait':'pose',r:1});if(parfait)s.rings.push({t:0,i:s.n});
    s.n++;s.mv=null;
    if(s.n>=s.N){s.fin={t:0,cloche:false};s.ev.push({k:'toit'})}else mjnSpawn(s);
  }else{   // raté : le bloc se brise ; un cœur de moins ; au 3e raté tout s'écroule
    s.fails++;s.lives--;s.shake=1;
    mjnBriser(s,pc,ax==='x'?off:0,MND_HOV,ax==='z'?off:0,{fall:1,ax,sg:off>0?1:-1,cap:8});
    s.mv=null;
    if(s.lives<=0){s.ev.push({k:'rate'});mjnCollapse(s,'erreurs')}
    else{s.ev.push({k:'rate'});s.msgT=2.4;mjnSpawn(s)}
  }
}
/* ---------- l'écroulement de TOUT l'édifice ---------- */
function mjnCollapse(s,why){
  if(s.col||s.done)return;
  s.mv=null;
  const ord=s.placed.slice().sort((a,b)=>(s.P[b].b[3]+Math.random()*.4)-(s.P[a].b[3]+Math.random()*.4));   // du haut vers le bas, avec un peu de désordre
  s.hm=new Map();s.col={t:0,ord,nrel:0,why,ctr:[0,0,s.zc],trel:0,phase:0};
  s.ev.push({k:'crac'});s.shake=2;s.msgT=0;
}
function mjnColStep(s,dt){
  const K=s.col;K.t+=dt;
  if(K.phase===0){
    s.shake=Math.max(s.shake,Math.min(3,.6+K.t*2));
    if(K.t>.2&&!K.g1){K.g1=1;s.ev.push({k:'grondement'})}
    const t0=1.3,span=2.6;
    if(K.t>=t0&&!K.g2){K.g2=1;s.ev.push({k:'effondre'})}
    const nTarget=K.t<t0?0:Math.min(K.ord.length,Math.ceil((K.t-t0)/span*K.ord.length));
    while(K.nrel<nTarget){
      const i=K.ord[K.nrel++],pc=s.P[i],cx=(pc.b[0]+pc.b[1])/2,h=pc.b[2]/6;
      mjnBriser(s,pc,0,0,0,{burst:1.3+h*1.4,vy:.2,ctr:[cx*.6,0,(pc.b[4]+pc.b[5])/2*.7+s.zc*.3],cap:7});
      const pi=s.placed.indexOf(i);if(pi>=0)s.placed.splice(pi,1);
      s.ev.push({k:'choc',r:.7+Math.random()*.5});s.shake=Math.max(s.shake,2.2);
      for(let q=0;q<3;q++)s.dust.push({x:cx+(Math.random()-.5)*2,y:pc.b[2]*.5+Math.random(),z:(pc.b[4]+pc.b[5])/2+(Math.random()-.5)*1.6,t:0,vx:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,big:1});
    }
    if(K.nrel>=K.ord.length&&K.t>t0+.2){K.phase=1;K.trel=K.t}
  }
  if(K.phase===1){
    s.shake=Math.max(0,s.shake-dt*1.1);
    const tt=K.t-K.trel;
    if(tt>2.4)for(const p of s.pc)if(!p.rest){const d=Math.max(0,1-3*dt);p.v[0]*=d;p.v[2]*=d;p.w[0]*=d;p.w[1]*=d;p.w[2]*=d}
    if(tt>1.8)s.pileMax=1.6;
    if(tt>3.2)s.pileMax=99;
    if(tt>5)for(const p of s.pc)if(!p.rest){p.c[1]=mjqGH(s,p.c[0],p.c[2])+p.dim[1]/2;p.rest=true;p.v=[0,0,0];p.w=[0,0,0]}
    if(!s.done&&((tt>1.8&&s.pc.every(p=>p.rest))||tt>6.5))s.done='lose';
  }
}
function mjnUpdate(s,dt){
  s.t+=dt;if(s.msgT>0)s.msgT-=dt;
  if(s.shake>0&&!(s.col&&s.col.phase===0))s.shake=Math.max(0,s.shake-dt*1.8);
  const m=s.mv;
  if(m){m.off+=m.dir*m.v*dt;if(m.off>s.A){m.off=2*s.A-m.off;m.dir=-1}else if(m.off<-s.A){m.off=-2*s.A-m.off;m.dir=1}}
  if(!s.fin&&!s.col&&s.t>=s.D){s.msgT=0;s.tempsFini=true;mjnCollapse(s,'temps')}   // temps écoulé : elle s'écroule aussi
  if(s.col)mjnColStep(s,dt);
  s.camY+=((s.col?1.7:Math.min(3.0,1.4+.3*s.topY))-s.camY)*Math.min(1,dt*1.6);
  mjqPhys(s,dt/2);mjqPhys(s,dt/2);
  for(const d of s.dust){d.t+=dt;d.x+=d.vx*dt;d.z+=d.vz*dt;d.y+=dt*(d.big?.7:.35)}
  s.dust=s.dust.filter(d=>d.t<(d.big?1.6:.9));
  for(const r of s.rings)r.t+=dt;s.rings=s.rings.filter(r=>r.t<.7);
  if(s.fin){
    s.fin.t+=dt;
    if(s.fin.t>.3&&!s.fin.cloche){s.fin.cloche=true;s.ev.push({k:'cloche'})}
    if(s.fin.t>6&&!s.done)s.done='win';
  }
}

/* ---------- dessin ---------- */
function mjnCam(s,W,H){
  const ca=Math.cos(MJQ_AZ),sa=Math.sin(MJQ_AZ),cp=Math.cos(MJQ_PI),sp=Math.sin(MJQ_PI),n=s.P.nb||4,F=H*.106*Math.min(1,5.6/(1.1*n+1.2)),cx=W*.44,cy=H*.50,zc=s.zc;
  return Object.assign((x,y,z)=>{const xx=x,zz=z-zc,X=xx*ca-zz*sa,Z=xx*sa+zz*ca,Y=y-s.camY,Yc=Y*cp-Z*sp,Zc=Y*sp+Z*cp;return[cx+X*F,cy-Yc*F,MJQ_D-Zc]},{F});
}
function mjnPoly(g,pts){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}
function mjnLanc(g,q,uc,uw,v0,vh,px,seed){   // lancette éclairée de vitrail
  const pal=[['#3a5ccf','#9fc0ff'],['#b3262e','#ff9a6a'],['#ff9a3a','#ffe080'],['#6a3fb0','#d0a8ff']][seed&3];
  mjeArc(g,q,uc,uw,v0,vh,pts=>{const gr=g.createLinearGradient(0,pts[0][1],0,pts[9][1]);gr.addColorStop(0,pal[0]);gr.addColorStop(1,pal[1]);g.fillStyle=gr;g.fill()},'rgba(238,230,210,.95)',px);
  const a=mjeQ(q,uc,v0),c=mjeQ(q,uc,v0+vh*.85);g.strokeStyle='rgba(40,28,24,.8)';g.lineWidth=Math.max(1,px*.03);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke();
}
function mjnCirc(g,q,uc,vc,ru,rv,a0,a1,n){const pts=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push(mjeQ(q,uc+Math.cos(a)*ru,vc+Math.sin(a)*rv))}return pts}
function mjnRose(g,q,uc,vc,R,fw,fh,px,seed,tm){   // rosace : 12 pétales de verre colorés, rayons de pierre
  const ru=R/fw,rv=R/fh,pal=['#c2272d','#2f56c9','#f0b030','#7a3fb8','#1f9a64','#e8702a'];
  mjnPoly(g,mjnCirc(g,q,uc,vc,ru*1.12,rv*1.12,0,6.283,28));g.fillStyle='rgba(236,226,200,.98)';g.fill();
  for(let i=0;i<12;i++){const a0=i/12*6.283,a1=(i+1)/12*6.283,o=mjnCirc(g,q,uc,vc,ru,rv,a0+.03,a1-.03,4),inn=mjnCirc(g,q,uc,vc,ru*.28,rv*.28,a1-.03,a0+.03,3);
    mjnPoly(g,o.concat(inn));g.fillStyle=pal[(i+seed)%6];g.fill();
    mjnPoly(g,mjnCirc(g,q,uc+Math.cos((a0+a1)/2)*ru*.66,vc+Math.sin((a0+a1)/2)*rv*.66,ru*.17,rv*.17,0,6.283,8));g.fillStyle='rgba(255,236,170,.9)';g.fill()}
  mjnPoly(g,mjnCirc(g,q,uc,vc,ru*.26,rv*.26,0,6.283,12));g.fillStyle='#ffd45a';g.fill();
  g.strokeStyle='rgba(60,44,30,.85)';g.lineWidth=Math.max(1,px*.04);mjnPoly(g,mjnCirc(g,q,uc,vc,ru,rv,0,6.283,28));g.stroke();
}
function mjnArcade(g,q,n,u0,u1,v0,vh,px){for(let i=0;i<n;i++)mjeArc(g,q,u0+(u1-u0)*(i+.5)/n,(u1-u0)/n*.62,v0,vh,'rgba(80,64,48,.78)','rgba(244,236,214,.9)',px)}
function mjnToit(g,P,pc,dx,dy,dz,pu,L){   // pan de toit d'ardoise : (L = pan gauche) ; l'arête basse est à l'extérieur
  const b=pc.b,X0=b[0]+dx,X1=b[1]+dx,Y0=b[2]+dy,Y1=b[3]+dy,Z0=b[4]+dz,Z1=b[5]+dz,xe=L?X0:X1,xr=L?X1:X0;
  const a=P(xe,Y0,Z0),bb=P(xe,Y0,Z1),c=P(xr,Y1,Z1),d=P(xr,Y1,Z0),nr=L?[-.55,.84,0]:[.55,.84,0],lum=.5+.5*Math.max(0,nr[0]*MJQ_L[0]+nr[1]*MJQ_L[1]+nr[2]*MJQ_L[2]);
  mjnPoly(g,[a,bb,c,d]);g.fillStyle=mjqCol(MND_ARD,lum);g.fill();
  g.strokeStyle='rgba(18,22,34,.5)';g.lineWidth=Math.max(.8,pu*.012);g.beginPath();
  for(let r=1;r<8;r++){const t=r/8;g.moveTo(a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t);g.lineTo(bb[0]+(c[0]-bb[0])*t,bb[1]+(c[1]-bb[1])*t)}g.stroke();
  g.strokeStyle='rgba(30,20,14,.7)';g.lineWidth=Math.max(1,pu*.02);mjnPoly(g,[a,bb,c,d]);g.stroke();
  g.strokeStyle='rgba(245,248,255,.92)';g.lineWidth=Math.max(2,pu*.05);g.beginPath();g.moveTo(d[0],d[1]);g.lineTo(c[0],c[1]);g.stroke();   // neige sur le faîtage
}
function mjnBloc(g,P,pc,dx,dy,dz,pu,sg,s,tm,pl){
  const b=pc.b,X0=b[0]+dx,X1=b[1]+dx,Y0=b[2]+dy,Y1=b[3]+dy,Z0=b[4]+dz,Z1=b[5]+dz,col=MND_PIERRE[pc.c%MND_PIERRE.length],xc=(X0+X1)/2,zc=(Z0+Z1)/2,px=pu*.4;
  if(pc.k==='box'){
    const o=mjqBox(g,P,X0,X1,Y0,Y1,Z0,Z1,col,{seed:pc.c*5+3,plat:!!pc.pl}),f=pc.f,wx=b[1]-b[0],hy=b[3]-b[2],wz=b[5]-b[4];
    const sd=Math.round(b[0]*7+b[4]*5);
    if((f==='portG'||f==='portC'||f==='portD')&&o.pz){
      const big=f==='portC',uw=big?.62:.5;
      mjeArc(g,o.pz,.5,uw+.12,0,(big?.86:.74)+.06,'rgba(0,0,0,0)','rgba(236,228,206,.95)',px*1.2);   // archivolte
      mjeArc(g,o.pz,.5,uw,0,big?.86:.74,pts=>{const gr=g.createLinearGradient(0,pts[0][1],0,pts[9][1]);gr.addColorStop(0,'#2a1608');gr.addColorStop(1,'#a86a22');g.fillStyle=gr;g.fill()},'rgba(236,228,206,.95)',px*1.2);
      const a=mjeQ(o.pz,.5,0),c=mjeQ(o.pz,.5,big?.8:.68);g.strokeStyle='rgba(120,80,48,.9)';g.lineWidth=Math.max(1,px*.05);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke();
      if(f==='portG'&&o.nx)mjeArc(g,o.nx,.5,.4,.12,.6,'rgba(70,52,40,.8)','rgba(236,228,206,.9)',px);
    }
    if(f==='rois'){if(o.pz)mjnArcade(g,o.pz,9,.04,.96,.14,.66,px);if(o.nx)mjnArcade(g,o.nx,3,.05,.95,.14,.66,px)}
    if(f==='galerie'){if(o.pz)mjnArcade(g,o.pz,14,.03,.97,.12,.72,px);if(o.nx)mjnArcade(g,o.nx,3,.05,.95,.12,.72,px)}
    if(f==='tourM'){if(o.pz)mjnLanc(g,o.pz,.5,.4,.14,.74,px,sd);if(o.nx)mjnLanc(g,o.nx,.5,.4,.14,.74,px,sd+1)}
    if(f==='rosace'&&o.pz)mjnRose(g,o.pz,.5,.5,.46,wx,hy,px,2,tm);
    if(f==='beffroi'){
      for(const q of[o.pz,o.nx])if(q)for(const uc of[.3,.7]){
        mjeArc(g,q,uc,.3,.1,.78,'#1a1426','rgba(236,228,206,.95)',px);
        g.strokeStyle='rgba(120,100,90,.8)';g.lineWidth=Math.max(1,px*.03);g.beginPath();
        for(let i=1;i<6;i++){const v=.1+.4*i/6,a=mjeQ(q,uc-.12,v),c=mjeQ(q,uc+.12,v+.04);g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1])}g.stroke();
      }
    }
    if(f==='nef'&&o.nx){mjnLanc(g,o.nx,.5,.4,.07,.4,px,sd);mjnLanc(g,o.nx,.5,.4,.52,.44,px,sd+2)}
    if(f==='chevet'){if(o.pz)for(const uc of[.25,.75])mjnLanc(g,o.pz,uc,.26,.1,.8,px,sd+uc*4);if(o.nx)mjnLanc(g,o.nx,.5,.3,.1,.8,px,sd+3)}
    if(f==='bras'){if(o.nx)mjnRose(g,o.nx,.5,.68,.3*Math.min(1,wz/1.1),wz,hy,px,1,tm);if(o.nx)mjnLanc(g,o.nx,.5,.34,.07,.24,px,sd);if(o.pz)mjnLanc(g,o.pz,.5,.2,.14,.7,px,sd+1)}
    if(f==='brasD'&&o.pz)mjnLanc(g,o.pz,.5,.2,.14,.7,px,sd);
    if(f==='croisee'){if(o.pz)mjnLanc(g,o.pz,.5,.3,.2,.6,px,sd);if(o.nx)mjnLanc(g,o.nx,.5,.3,.2,.6,px,sd+1)}
    if(f==='corniche'){mjqBox(g,P,X0-.02,X1+.02,Y1,Y1+.05,Z0-.02,Z1+.02,[240,244,252],{plat:true})}
  }else if(pc.k==='marches'){
    for(let j=0;j<3;j++){const z0=Z0+(Z1-Z0)*j/3,z1=Z0+(Z1-Z0)*(j+1)/3,hh=(Y1-Y0)*(3-j)/3;mjqBox(g,P,X0,X1,Y0,Y0+hh,z0,z1,col,{seed:30+j})}
  }else if(pc.k==='toitG'||pc.k==='toitD'){
    mjnToit(g,P,pc,dx,dy,dz,pu,pc.k==='toitG');
  }else if(pc.k==='gable'){   // toit d'un bras du transept : faîtage le long de x, pignon sur le bout (côté extérieur)
    const L=pc.g<0,xo=L?X0:X1,xi=L?X1:X0,zm=zc,pg=[P(xo,Y0,Z0),P(xo,Y0,Z1),P(xo,Y1,zm)];
    // pan arrière puis pan avant (visible)
    for(const front of[false,true]){const zz=front?Z1:Z0,a=P(X0,Y0,zz),c2=P(X1,Y0,zz),e=P(X1,Y1,zm),d=P(X0,Y1,zm);
      mjnPoly(g,[a,c2,e,d]);g.fillStyle=mjqCol(MND_ARD,front?.82:.55);g.fill();g.strokeStyle='rgba(30,20,14,.65)';g.lineWidth=Math.max(1,pu*.018);g.stroke()}
    if(L){mjnPoly(g,pg);g.fillStyle=mjqCol(col,.78);g.fill();g.strokeStyle='rgba(40,25,10,.5)';g.lineWidth=Math.max(1,pu*.012);g.stroke()}
    g.strokeStyle='rgba(245,248,255,.9)';g.lineWidth=Math.max(2,pu*.05);const r1=P(X0,Y1,zm),r2=P(X1,Y1,zm);g.beginPath();g.moveTo(r1[0],r1[1]);g.lineTo(r2[0],r2[1]);g.stroke();
  }else if(pc.k==='pyr'){
    mjqPyr(g,P,[[X0,Y0,Z1],[X1,Y0,Z1],[X1,Y0,Z0],[X0,Y0,Z0]],[xc,Y1,zc],MND_ARD,{assises:6,px:pu});
  }else if(pc.k==='fleche'){   // la flèche de la croisée : base large, fût élancé, assises d'ardoise, lucarnes
    mjqPyr(g,P,[[X0,Y0,Z1],[X1,Y0,Z1],[X1,Y0,Z0],[X0,Y0,Z0]],[xc,Y1,zc],MND_ARD,{assises:14,px:pu});
  }else if(pc.k==='croix'){
    const dor=MND_OR;mjqBox(g,P,xc-.035,xc+.035,Y0,Y1,zc-.035,zc+.035,dor,{plat:true});
    mjqBox(g,P,xc-.14,xc+.14,Y0+(Y1-Y0)*.55,Y0+(Y1-Y0)*.55+.07,zc-.035,zc+.035,dor,{plat:true});
  }else if(pc.k==='pier'){   // arc-boutant : culée + arc qui rejoint le mur de la nef
    const zq=zc,w=(Z1-Z0)/2,xp=X0+.28,yw=b[3]*.78+dy;
    mjqBox(g,P,X0,xp,Y0,Y0+(b[3]-b[2])*.98,Z0,Z1,col,{seed:pc.c*4+1,plat:true});
    {const t=[[X0,Y0+(b[3]-b[2])*.98,Z0],[xp,Y0+(b[3]-b[2])*.98,Z0],[xp,Y0+(b[3]-b[2])*.98,Z1],[X0,Y0+(b[3]-b[2])*.98,Z1]];
      mjqPyr(g,P,t,[X0+.14,Y0+(b[3]-b[2])*1.22,zq],MND_ARD,{assises:2,px:pu*.4})}
    const arc=[];for(let i=0;i<=8;i++){const t=i/8,x=xp+(X1-xp)*t,y=(b[3]*.72+dy)+Math.sin(t*1.45)*(b[3]*.12)*-1+(b[3]*.14)*(1-Math.cos(t*Math.PI/2));arc.push([x,y])}
    for(const zz of[Z1]){   // face avant (visible)
      const up=arc.map(([x,y])=>P(x,y+.14,zz)),dn=arc.map(([x,y])=>P(x,y-.1,zz));
      mjnPoly(g,up.concat(dn.reverse()));g.fillStyle=mjqCol(col,.8);g.fill();g.strokeStyle='rgba(60,46,34,.7)';g.lineWidth=Math.max(1,pu*.014);g.stroke()}
    {const up1=arc.map(([x,y])=>P(x,y+.14,Z1)),up0=arc.map(([x,y])=>P(x,y+.14,Z0));mjnPoly(g,up1.concat(up0.reverse()));g.fillStyle=mjqCol(col,1.05);g.fill();g.strokeStyle='rgba(60,46,34,.55)';g.stroke()}
  }
}
const MND_SAP=[[3.4,-1.2,.5],[3.6,.8,.45],[2.8,2.6,.5],[-3.2,2.8,.55],[-3.6,.7,.45],[-3.0,-1.4,.5],[1.0,3.6,.5],[-1.6,3.6,.45]];
function mjnSol(g,P,W,H,s){
  const mix=(x,z,k)=>mjeHashE(x*7+z*13+k),zc=s.zc;
  const c=P(0,0,zc),gr=g.createRadialGradient(c[0],c[1],H*.1,c[0],c[1],H*.95);gr.addColorStop(0,'#f2f6fc');gr.addColorStop(.55,'#d5e0f2');gr.addColorStop(1,'#a9b9d8');
  g.fillStyle=gr;g.fillRect(-20,-20,W+40,H+40);
  for(let i=0;i<22;i++){const x=(mix(i,3,1)-.5)*14,z=zc+(mix(i,4,1)-.5)*14;mjeSoft(g,P,x,z,1.1+mix(i,5,1),.6+mix(i,6,1)*.5,'255,255,255',.7);mjeSoft(g,P,x+.35,z+.25,1,.5,'150,168,205',.28)}
  mjeSoft(g,P,0,zc+.5,3.4,(s.P.nb*1.1+2.8)/2+.4,'20,28,70',.42);
  for(const[x,z,r]of MND_SAP)mjeSoft(g,P,x+.12,z+.1,r*1.5,r*1.2,'20,28,70',.4);
  for(let i=0;i<9;i++){const z=2.9+i*.5,x=(i%2?.25:-.25)+Math.sin(i)*.12;mjeSoft(g,P,x,z,.17,.1,'120,138,180',.7)}
}
function mjnDraw(g,s,W,H,tm){
  const P=mjnCam(s,W,H),u=H/720,pu=Math.abs(P(1,0,0)[0]-P(0,0,0)[0])*1.4,sgv=Math.sign(mjqArea4([P(0,1,1),P(1,1,1),P(1,1,0),P(0,1,0)]));
  g.save();
  if(s.shake>0){const a=H*.03*Math.min(1.6,s.shake)*Math.min(1.6,s.shake);g.translate(Math.sin(tm*53)*a,Math.cos(tm*61)*a*.8);g.rotate(Math.sin(tm*47)*.012*Math.min(2,s.shake))}
  mjqSky(g,s,W,H,tm);
  mjnSol(g,P,W,H,s);
  for(const[x,z,r]of MND_SAP.slice().sort((a,b)=>(a[1]-a[0])-(b[1]-b[0])))mjeSapin(g,P,x,z,r,pu);
  const pl=new Set(s.placed),K=s.col,trem=K&&K.phase===0?Math.min(1,K.t/.8)*.05:0;
  for(const i of s.ordr)if(pl.has(i)){
    const j=trem?[Math.sin(tm*70+i*3)*trem,Math.abs(Math.sin(tm*55+i))*trem*.6,Math.cos(tm*63+i*5)*trem]:[0,0,0];
    mjnBloc(g,P,s.P[i],j[0],j[1],j[2],pu,sgv,s,tm);
  }
  for(const r of s.rings){const b=s.P[r.i].b,k=r.t/.7,e=1+k*.4,y=b[3],cx=(b[0]+b[1])/2,cz=(b[4]+b[5])/2,hw=(b[1]-b[0])/2*e,hd=(b[5]-b[4])/2*e;
    const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>P(cx+sx*hw,y,cz+sz*hd));mjnPoly(g,pts);g.strokeStyle=`rgba(255,226,120,${1-k})`;g.lineWidth=6*u*(1-k)+1;g.stroke()}
  let tol=0;
  if(s.mv){
    const m=s.mv,pc=s.P[s.n],b=pc.b,ax=m.ax,dx=ax==='x'?m.off:0,dz=ax==='z'?m.off:0,off=Math.abs(m.off);tol=m.tol;
    const ok=off<tol,pulse=.5+.5*Math.sin(tm*8),rc=ok?[90,255,140]:off<tol*2?[255,200,60]:[255,120,70];
    const rect=(x0,x1,z0,z1,y)=>[P(x0,y,z1),P(x1,y,z1),P(x1,y,z0),P(x0,y,z0)];
    mjnPoly(g,rect(b[0],b[1],b[4],b[5],b[2]+.004));
    g.fillStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},${ok?.45+.2*pulse:.30})`;g.fill();g.setLineDash([9*u,7*u]);g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.95)`;g.lineWidth=(ok?5:3)*u;g.stroke();g.setLineDash([]);
    g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.5)`;g.lineWidth=2*u;g.beginPath();
    for(const[x,z]of[[b[0],b[5]],[b[1],b[5]],[b[1],b[4]],[b[0],b[4]]]){const a=P(x+dx,b[2]+.004,z+dz),c=P(x+dx,b[2]+MND_HOV,z+dz);g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1])}g.stroke();
    mjnBloc(g,P,pc,dx,MND_HOV,dz,pu,sgv,s,tm);
    const gw=300*u,gx=W*.44,gy=H-34*u,sc=gw/2/s.A,ofs=Math.max(-s.A,Math.min(s.A,m.off));
    g.fillStyle='rgba(10,14,40,.62)';g.beginPath();if(g.roundRect)g.roundRect(gx-gw/2-8*u,gy-14*u,gw+16*u,28*u,14*u);else g.rect(gx-gw/2,gy-14*u,gw,28*u);g.fill();
    g.fillStyle='rgba(90,255,140,.75)';g.fillRect(gx-tol*sc,gy-8*u,tol*2*sc,16*u);
    g.fillStyle='rgba(255,255,255,.9)';g.fillRect(gx-1.5*u,gy-12*u,3*u,24*u);
    g.fillStyle=`rgb(${rc[0]},${rc[1]},${rc[2]})`;g.strokeStyle='#fff';g.lineWidth=2.5*u;g.beginPath();g.arc(gx+ofs*sc,gy,10*u,0,7);g.fill();g.stroke();
    if(ok){g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='bottom';g.lineWidth=4*u;g.strokeStyle='#0a1240';g.strokeText('TOUCHE !',gx,gy-20*u);g.fillStyle='#8bff9c';g.fillText('TOUCHE !',gx,gy-20*u)}
  }
  for(const p of s.pc){const h=p.c[1];if(h>5)continue;const q=P(p.c[0],0,p.c[2]),r=Math.max(p.dim[0],p.dim[2])*pu*.6;g.fillStyle=`rgba(20,25,50,${.30*(1-Math.min(1,h/5))})`;g.beginPath();g.ellipse(q[0],q[1],r,r*.35,0,0,7);g.fill()}
  const lib=s.pc.map(p=>({p,z:P(p.c[0],p.c[1],p.c[2])[2]})).sort((a,b)=>b.z-a.z);
  for(const e of lib){const q=P(e.p.c[0],e.p.c[1],e.p.c[2]);if(q[1]>H+400)continue;mjqPiece(g,P,e.p,sgv)}
  for(const d of s.dust){const q=P(d.x,d.y,d.z),k=d.t/(d.big?1.6:.9);g.fillStyle=`rgba(236,240,250,${(d.big?.26:.5)*(1-k)})`;g.beginPath();g.arc(q[0],q[1],((d.big?.25:.10)+(d.big?.8:.5)*k)*pu*.7,0,7);g.fill()}
  g.fillStyle='#fff';for(let i=0;i<40;i++){const x=(mjqHash(i,9)*W+Math.sin(tm*.7+i)*14+W)%W,y=(mjqHash(i,8)*H+tm*(30+mjqHash(i,7)*40))%H;g.globalAlpha=.25+.45*mjqHash(i,6);g.beginPath();g.arc(x,y,1+mjqHash(i,5)*1.8,0,7);g.fill()}
  g.globalAlpha=1;g.restore();
  const say=(t,y,col,sz)=>{g.save();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*sz}px Georgia,serif`;g.lineWidth=H*sz*.16;g.strokeStyle='#0a1240';g.strokeText(t,W*.44,y);g.fillStyle=col;g.fillText(t,W*.44,y);g.restore()};
  if(s.n===0&&s.fails===0&&!s.fin&&!s.col&&s.t<9)say('TOUCHE quand le bloc est au-dessus de sa place !',H*.1,'#fff',.043);
  else if(s.msgT>0&&!s.fin&&!s.col)say(s.lives===1?'Raté ! DERNIÈRE chance !':'Raté ! Il te reste '+s.lives+' cœurs',H*.1,'#ffb07a',.05);
  if(s.col&&s.col.why==='temps'&&s.col.t<4)say('Le temps est écoulé !',H*.1,'#ff9a8a',.06);
  else if(s.col&&s.col.why==='erreurs'&&s.col.t<4)say('Trois blocs ratés : tout s’écroule !',H*.1,'#ff9a8a',.055);
  if(s.fin&&s.fin.t>.6)say('Bravo ! Notre-Dame est reconstruite !',H*.1,'#ffe27a',.055);
}
function mjnHud(g,s,W,H,me,tm){
  const u=H/720,c=mjCol(W,H);
  mjHudNom(g,PLAYERS[me],W,H);
  // trois cœurs
  g.textAlign='center';g.textBaseline='middle';g.font=`${44*u}px sans-serif`;
  for(let i=0;i<MND_VIES;i++){g.globalAlpha=i<s.lives?1:.3;g.fillStyle=i<s.lives?'#ff4560':'#555';g.fillText(i<s.lives?'❤️':'🖤',c.r-c.w+(i+.5)*c.w/3,112*u)}
  g.globalAlpha=1;
  mjHudBarre(g,s,W,H,s.n/s.N,null,0,false);
  mjHudPastille(g,W,H,310*u,'Bloc '+Math.min(s.n+1,s.N)+' / '+s.N,null);
  if(s.mv)mjHudPastille(g,W,H,372*u,s.P[s.n].nom.length>13?s.P[s.n].nom.slice(0,12)+'…':s.P[s.n].nom,null);
}
function mjNotreDame(me){
  return mjRunner(me,{
    son:{pose:[['ob_knock',.55,.9],['thud_snow',.9,.5,.02]],parfait:[['chime',1.1,.7],['ob_knock',.5,.7]],rate:[['ob_break',.8,.9],['thud_snow',.7,.7,.1]],
      toit:[['whoosh_swipe',.8,.7],['ob_slam',.7,.5,.4]],cloche:[['cloche_volee',1,1],['fireworks',1,.5,.8]],
      crac:[['ice_crack',.6,1],['ob_break',.45,.8,.2],['thunder',.9,.8,.3]],grondement:[['thunder',.55,1,0],['explosion_far',.6,.9,.4]],
      effondre:[['explosion',.5,1],['ob_slam',.5,1,.1],['thud_snow',.5,1,.2],['ob_break',.55,1,.4],['explosion_far',.8,.9,.7],['ob_slam',.7,.9,1]],
      choc:[['ob_knock',.4,.6],['thud_snow',.7,.6],['ob_break',.7,.35]]},
    evenement:(e,s,fx,cv)=>{if(e.k==='crac'||e.k==='effondre'||e.k==='choc'||e.k==='rate'){cv.style.transform='translate('+(Math.random()*14-7)+'px,'+(Math.random()*9-4.5)+'px)'}},
    nouveau:mjnNew,maj:mjnUpdate,dessin:mjnDraw,hud:mjnHud,
    tap:s=>mjnDrop(s),clavier:s=>mjnDrop(s),
    intro:['Notre-Dame de Paris !','Touche l’écran quand le bloc est au-dessus de sa place (le repère devient vert)','Trois blocs ratés ou 1 min 30 écoulée : toute la cathédrale s’écroule !']
  });
}
