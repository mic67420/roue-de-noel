/* ============ Mini-jeu « Le clocher » (v3.109, refait v3.110) : défi du DOUBLE CADEAU ============
   On construit le clocher d'une église en empilant des pierres. Chaque pierre glisse (alternativement de gauche à droite, puis d'avant en arrière) :
   on TOUCHE pour la poser. Ce qui dépasse de la pierre du dessous tombe ; si rien ne repose dessus, la tour bascule et S'ÉCROULE (corps rigides).
   Un repère (ombre colorée sur le dessus de la tour + jauge en bas) dit si la pierre est bien alignée. Vitesse CONSTANTE (adultes comme Alix).
   Arrivée : corniche, 4 pinacles, flèche octogonale à lucarnes, croix dorée, cloche. Tout est dessiné en 3D par le code (aucune image).
   Adultes : 15 étages. Alix : 8 étages, lent, la tour ne s'écroule jamais (la pierre se pose droite si on est à peu près au-dessus, sinon elle tombe et on recommence). */
const MJQ_BH=.34;                               // hauteur d'une pierre (largeur du socle = 1)
const MJQ_AZ=-Math.PI/4,MJQ_PI=.6155,MJQ_D=8;   // v3.146 : vue ISOMÉTRIQUE (projection orthogonale, tour vue à 45° et 35,26° d'inclinaison)
const MJQ_SC=.23;                               // pixels par unité = H·MJQ_SC (aucune perspective : tout garde sa taille)
const MJQ_BR=[[176,82,60],[162,72,54],[190,96,68],[150,66,50],[182,90,64],[170,78,58]];   // briques rouges
const MJQ_MORT='rgba(238,224,198,.78)';         // mortier clair entre les briques
const MJQ_HOV=.16;                              // la pierre qui glisse flotte un peu au-dessus de la tour (on voit alors son ombre)
const MJQ_L=[-.45,.8,.55];
function mjqV(s){return s.easy?.95:2.5}         // vitesse de glissement (unités/s) : CONSTANTE
const mjqHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
/* ---------- petite algèbre 3×3 (corps rigides) ---------- */
function mjqRod(a,th){const c=Math.cos(th),s=Math.sin(th),t=1-c,x=a[0],y=a[1],z=a[2];
  return[t*x*x+c,t*x*y-s*z,t*x*z+s*y, t*x*y+s*z,t*y*y+c,t*y*z-s*x, t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
function mjqMul(A,B){const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return r}

/* v3.150 : adultes 15 étages au cycle 1, 25 au cycle 2 (+10), puis +10 % à chaque cycle suivant */
function mjqEtages(){const c=MJ.cyc||1;return c<2?15:Math.round(25*Math.pow(1.1,c-2))}
function mjqNew(easy){
  const s={easy,ev:[],t:0,D:99999,notimer:true,done:0,N:easy?8:mjqEtages(),A:easy?1.3:1.5,
    blocks:[{x:0,z:0,w:1,d:1,seed:7,v:1}],hm:new Map(),n:0,perf:0,pc:[],dust:[],rings:[],fin:null,col:null,camY:MJQ_BH,bell:0};
  mjqSpawn(s);return s;
}
function mjqSpawn(s){
  const top=s.blocks[s.blocks.length-1],ax=s.n%2?'z':'x',side=Math.random()<.5?-1:1;
  s.mv={ax,pos:side*s.A,dir:-side,w:top.w,d:top.d,v:mjqV(s)};
}
/* quelle partie de porte / de vitrail porte l'étage i (N = dernier étage) :
   façade A = grande porte (étages 0-1) puis vitraux de 3 étages ; façade B = vitraux de 3 étages dès le rez-de-chaussée */
function mjqGroupe(a,b,i){
  const len=b-a+1;if(len<=0||i<a)return'';
  const k=Math.max(1,Math.floor(len/3)),g=Math.min(k-1,Math.floor((i-a)/3)),st=a+3*g,size=g===k-1?len-3*g:3;
  return'V'+(i-st)+'.'+size+'.'+g;
}
function mjqFeat(i,N){return(i<2?'D'+i:mjqGroupe(2,N,i))+'|'+mjqGroupe(0,N,i)}
function mjqSpec(t){
  if(!t)return null;
  if(t[0]==='D')return{t:'D',pos:+t[1],size:2,seed:0};
  const m=t.slice(1).split('.').map(Number);return{t:'V',pos:m[0],size:m[1],seed:m[2]};
}
/* porte de bois ou vitrail (un morceau par étage) dessinés sur une façade (q = 4 points écran : bas-gauche, bas-droite, haut-droite, haut-gauche) */
function mjqOuverture(g,q,sp,lum,F){
  const Q=(u,v)=>[q[0][0]*(1-u)*(1-v)+q[1][0]*u*(1-v)+q[2][0]*u*v+q[3][0]*(1-u)*v,q[0][1]*(1-u)*(1-v)+q[1][1]*u*(1-v)+q[2][1]*u*v+q[3][1]*(1-u)*v];
  const path=(u0,u1,v0,vs,va)=>{g.beginPath();let a=Q(u0,v0);g.moveTo(a[0],a[1]);a=Q(u0,vs);g.lineTo(a[0],a[1]);
    for(let i=1;i<=14;i++){const th=Math.PI*i/14,uu=(u0+u1)/2-(u1-u0)/2*Math.cos(th),vv=vs+(va-vs)*Math.sin(th);a=Q(uu,vv);g.lineTo(a[0],a[1])}
    a=Q(u1,v0);g.lineTo(a[0],a[1]);g.closePath()};
  const px=Math.max(1,F*.012),sh=c=>mjqCol(c,.7+.3*lum);
  const porte=sp.t==='D',first=sp.pos===0,last=sp.pos===sp.size-1,hw=porte?.14:.17,u0=.5-hw,u1=.5+hw;
  const v0=first?(porte?.015:.12):0,vs=last?(porte?.55:.60):1,va=last?(porte?.86:.88):1;
  path(u0-.03,u1+.03,first?v0-.012:0,vs,last?va+.07:1);g.fillStyle=sh([214,202,176]);g.fill();g.strokeStyle='rgba(60,40,20,.55)';g.lineWidth=px;g.stroke();   // encadrement de pierre
  path(u0,u1,v0,vs,va);
  if(porte){
    g.fillStyle=sh([104,62,30]);g.fill();g.save();g.clip();
    g.strokeStyle='rgba(30,16,6,.75)';g.lineWidth=px*.9;g.beginPath();
    for(let i=1;i<5;i++){const a=Q(u0+(u1-u0)*i/5,v0),b=Q(u0+(u1-u0)*i/5,va);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();   // planches
    g.strokeStyle='rgba(28,28,34,.9)';g.lineWidth=px*1.6;g.beginPath();
    for(const v of(first?[.22,.58,.9]:[.2,.5]))if(v<=va){const a=Q(u0,v),b=Q(u1,v);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();   // ferrures
    g.restore();
    if(!first){const h=Q(u1-.04,.18);g.fillStyle='#ffd34a';g.beginPath();g.arc(h[0],h[1],Math.max(1.4,F*.016),0,7);g.fill()}   // poignée
    path(u0,u1,v0,vs,va);g.strokeStyle='rgba(30,16,6,.9)';g.lineWidth=px;g.stroke();
  }else{
    g.fillStyle='#241a2c';g.fill();g.save();g.clip();
    const pal=[[214,40,52],[40,96,214],[250,196,50],[40,170,96],[150,60,190],[240,120,40]],cols=3,rows=4,vb=v0+(first?.02:0),vt=last?va-.02:1;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const ua=u0+(u1-u0)*c/cols,ub=u0+(u1-u0)*(c+1)/cols,va2=vb+(vt-vb)*r/rows,vb2=vb+(vt-vb)*(r+1)/rows,a=Q(ua,va2),b=Q(ub,va2),d=Q(ub,vb2),e=Q(ua,vb2),cc=pal[(mjqHash(sp.seed*17+c*3+1,(sp.pos*rows+r)*5+sp.seed)*pal.length)|0];
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(d[0],d[1]);g.lineTo(e[0],e[1]);g.closePath();g.fillStyle=`rgb(${cc[0]},${cc[1]},${cc[2]})`;g.fill()}
    const m=Q(.5,(vb+vt)/2),gr=g.createRadialGradient(m[0],m[1],0,m[0],m[1],F*.2);gr.addColorStop(0,'rgba(255,248,210,.5)');gr.addColorStop(1,'rgba(255,248,210,0)');g.fillStyle=gr;g.fillRect(m[0]-F*.25,m[1]-F*.25,F*.5,F*.5);   // la lumière de l'intérieur
    g.strokeStyle='rgba(30,22,38,.9)';g.lineWidth=px*.9;g.beginPath();
    for(let c=1;c<cols;c++){const a=Q(u0+(u1-u0)*c/cols,vb),b=Q(u0+(u1-u0)*c/cols,vt);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
    for(let r=1;r<rows;r++){const a=Q(u0,vb+(vt-vb)*r/rows),b=Q(u1,vb+(vt-vb)*r/rows);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
    g.restore();path(u0,u1,v0,vs,va);g.strokeStyle='rgba(30,22,38,.95)';g.lineWidth=px*1.2;g.stroke();
  }
}
/* ---------- briques : chaque étage est un VRAI mur de briques (2 assises en appareil croisé, 12 briques chacune) ---------- */
function mjqBricks(v){
  const S=1,T=.125,A=S-T,n=3,l=A/n,hc=MJQ_BH/2,out=[];
  const arms=[
    [[0,A,0,T,'x'],[A,S,0,A,'z'],[T,S,A,S,'x'],[0,T,T,S,'z']],     // assise 1
    [[T,S,0,T,'x'],[A,S,T,S,'z'],[0,A,A,S,'x'],[0,T,0,A,'z']]];    // assise 2 : décalée, les joints ne se superposent jamais
  for(let c=0;c<2;c++)arms[c].forEach(([x0,x1,z0,z1,ax],ai)=>{
    for(let i=0;i<n;i++){
      const bx=ax==='x'?[x0+i*l,x0+(i+1)*l]:[x0,x1],bz=ax==='z'?[z0+i*l,z0+(i+1)*l]:[z0,z1];
      const h=mjqHash(v*7+c*31+ai*5+i,3),k=.92+.16*mjqHash(v*3+c*11+ai*7+i,9),r=MJQ_BR[(h*6)|0];
      out.push({x0:bx[0]-.5,x1:bx[1]-.5,z0:bz[0]-.5,z1:bz[1]-.5,y0:c*hc,y1:(c+1)*hc,rgb:[r[0]*k,r[1]*k,r[2]*k],arm:ai,c});
    }});
  out.push({x0:T-.5,x1:S-T-.5,z0:T-.5,z1:S-T-.5,y0:.12,y1:MJQ_BH-.085,rgb:[112,78,66],arm:-1,c:0,plate:true});   // sol intérieur (on voit le creux de la tour)
  return out;
}
/* un étage entier, dessiné une fois dans une petite image (en projection orthogonale, une image se déplace sans se déformer) */
const MJQ_SP={F:0,m:{}};
function mjqSprite(F,v,kk,feat){
  if(MJQ_SP.F!==F){MJQ_SP.F=F;MJQ_SP.m={}}
  const key=v+'_'+kk+'_'+(feat||'');if(MJQ_SP.m[key])return MJQ_SP.m[key];
  const ca=Math.cos(MJQ_AZ),sa=Math.sin(MJQ_AZ),cp=Math.cos(MJQ_PI),spn=Math.sin(MJQ_PI);
  const Q=(x,y,z)=>{const X=x*ca-z*sa,Z=x*sa+z*ca;return[X*F,-(y*cp-Z*spn)*F,MJQ_D-(y*spn+Z*cp)]};
  let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
  for(const x of[-.5,.5])for(const y of[0,MJQ_BH])for(const z of[-.5,.5]){const q=Q(x,y,z);mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0]);mny=Math.min(mny,q[1]);mxy=Math.max(mxy,q[1])}
  const pad=4,ox=-mnx+pad,oy=-mny+pad,cv=document.createElement('canvas');cv.width=Math.ceil(mxx-mnx)+2*pad;cv.height=Math.ceil(mxy-mny)+2*pad;
  const g=cv.getContext('2d'),Pc=(x,y,z)=>{const q=Q(x,y,z);return[q[0]+ox,q[1]+oy,q[2]]};
  const sg=Math.sign(mjqArea4([Pc(0,1,1),Pc(1,1,1),Pc(1,1,0),Pc(0,1,0)]));
  const br=mjqBricks(v),dep=b=>Pc((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2)[2];
  for(const b of br)b.d=dep(b);
  const far=br.filter(b=>!b.plate&&(b.arm===0||b.arm===1)).sort((p,q)=>q.d-p.d),near=br.filter(b=>!b.plate&&b.arm>1).sort((p,q)=>q.d-p.d),plate=br.find(b=>b.plate);
  const draw=b=>mjqBox(g,Pc,b.x0,b.x1,b.y0,b.y1,b.z0,b.z1,b.rgb,{brique:MJQ_MORT,k:kk,sg});
  far.forEach(draw);draw(plate);near.forEach(draw);
  if(feat){   // porte et vitraux construits étage après étage, sur les deux façades visibles
    const x0=-.5,x1=.5,y0=0,y1=MJQ_BH,z0=-.5,z1=.5,p=(x,y,z)=>Pc(x,y,z),sp2=feat.split('|').map(mjqSpec);
    const FF={nz:[p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0)],nx:[p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0)],
      pz:[p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],px:[p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1)]};
    const NR={nz:[0,0,-1],nx:[-1,0,0],pz:[0,0,1],px:[1,0,0]};let idx=0;
    for(const k of['nz','nx','pz','px']){const q=FF[k];if(Math.sign(mjqArea4(q))!==sg)continue;
      const nr=NR[k],lum=.52+.48*Math.max(0,nr[0]*MJQ_L[0]+nr[1]*MJQ_L[1]+nr[2]*MJQ_L[2]);
      if(sp2[idx])mjqOuverture(g,q,sp2[idx],Math.min(1.1,lum*kk),F);idx++}
  }
  return MJQ_SP.m[key]={cv,ox,oy};
}
/* briques d'un étage (pour l'éboulement) : centre, dimensions, couleur */
function mjqBrickPieces(v,cx,y0,cz){
  return mjqBricks(v).map(b=>({c:[cx+(b.x0+b.x1)/2,y0+(b.y0+b.y1)/2,cz+(b.z0+b.z1)/2],dim:[b.x1-b.x0,b.y1-b.y0,b.z1-b.z0],col:b.rgb,plate:!!b.plate}));
}
function mjqPush(s,pc){
  pc.R=pc.R||[1,0,0,0,1,0,0,0,1];pc.rest=false;pc.hit=0;pc.seed=pc.seed||0;
  s.pc.push(pc);if(s.pc.length>560)s.pc.splice(0,s.pc.length-560);
}
/* la pierre ratée (24 briques) tombe : elle part sur le côté et glisse sur le dessus de la tour (glace) avant de tomber */
function mjqFall(s,cx,y0,cz,vx,vz,v){
  for(const b of mjqBrickPieces(v,cx,y0,cz)){
    if(b.plate)continue;   // pas le sol intérieur
    const j=()=>(Math.random()-.5);
    mjqPush(s,{c:b.c,v:[vx*(1+j()*.25)+j()*.3,0,vz*(1+j()*.25)+j()*.3],w:[j()*2.4,j()*1.4,j()*2.4],dim:b.dim,col:b.col,ice:true,kill:true});
  }
}
function mjqTol(s,cw){return s.easy?.30*cw:.15}   // écart accepté
function mjqDrop(s){
  if(s.done||s.fin||s.col||!s.mv)return;
  const m=s.mv,ax=m.ax,top=s.blocks[s.blocks.length-1],hk=ax==='x'?'w':'d';
  const c=top[ax],cw=top[hk],p=m.pos,off=Math.abs(p-c);
  const y=s.blocks.length*MJQ_BH;
  const tol=mjqTol(s,cw);
  const nb={x:top.x,z:top.z,w:top.w,d:top.d,seed:Math.random()*99,v:(Math.random()*6)|0};
  let kind='pose';
  if(off<tol){   // assez bien aligné : la pierre se pose bien droite, toujours de la même taille
    if(off<.04){kind='parfait';s.perf++}else s.perf=0;
  }else if(s.easy){   // Alix ne perd jamais : la pierre tombe, on recommence
    s.ev.push({k:'rate'});
    const sg=p>c?1:-1;
    if(ax==='x')mjqFall(s,p,y,top.z,sg*2.6,0,s.n);else mjqFall(s,top.x,y,p,0,sg*2.6,s.n);
    s.mv=null;mjqSpawn(s);return;
  }else if((s.nbErr||0)<MJQ_CHANCES){   // erreur permise : la tour vacille mais tient ; la pierre tombe, on réessaie
    s.nbErr=(s.nbErr||0)+1;s.chanceUsed=s.nbErr>=MJQ_CHANCES;s.wob={t:0};s.msgT=3;s.perf=0;
    s.ev.push({k:'vacille'});
    const sg=p>c?1:-1;
    if(ax==='x')mjqFall(s,p,y,top.z,sg*2.8,0,s.n);else mjqFall(s,top.x,y,p,0,sg*2.8,s.n);
    s.mv=null;mjqSpawn(s);return;
  }else{   // erreur de trop : la tour s'écroule
    mjqCollapse(s,m,c);return;
  }
  if(kind==='parfait'){s.ev.push({k:'parfait',r:1+Math.min(s.perf,8)*.06});s.rings.push({t:0,i:s.blocks.length})}
  else s.ev.push({k:'pose'});
  s.blocks.push(nb);s.n++;s.mv=null;
  if(s.n>=s.N){s.fin={t:0,cloche:false};s.ev.push({k:'toit'})}else mjqSpawn(s);
}
/* ---------- l'écroulement ---------- */
function mjqCollapse(s,m,c){
  const ax=m.ax,y=s.blocks.length*MJQ_BH,top=s.blocks[s.blocks.length-1];
  // la pierre ratée tombe dans le vide
  if(ax==='x')mjqFall(s,m.pos,y+MJQ_HOV,top.z,m.dir*m.v*.5,0,s.n);
  else mjqFall(s,top.x,y+MJQ_HOV,m.pos,0,m.dir*m.v*.5,s.n);
  s.mv=null;
  const b0=s.blocks[0],d=ax==='x'?[m.pos>c?1:-1,0,0]:[0,0,m.pos>c?1:-1];
  const tw=[];s.blocks.forEach((b,i)=>{for(const p of mjqBrickPieces(b.v|0,b.x,i*MJQ_BH,b.z))tw.push({c0:p.c,c:p.c.slice(),R:[1,0,0,0,1,0,0,0,1],dim:p.dim,col:p.col,seed:0,plate:p.plate,fl:i})});
  // effondrement « cheminée » : la base cède d'abord, le haut s'affaisse sur lui-même étage par étage
  s.col={t:0,phase:0,a:[d[2],0,-d[0]],d,top:y,tw,ctr:[b0.x,0,b0.z],nb:s.blocks.length>3?2:1,nrel:0,dy:0,vy:0,th:0,hd:1.1};
  s.ev.push({k:'crac'});
}
function mjqRelease(s,K,p,burst,vy,sink){
  const j=()=>(Math.random()-.5),dx=p.c[0]-K.ctr[0],dz=p.c[2]-K.ctr[2],dl=Math.hypot(dx,dz)||1,sp=burst*(.5+Math.random());
  s.pc.push({c:p.c.slice(),v:[dx/dl*sp+j()*.5+K.d[0]*K.th*3,vy+Math.random()*.4,dz/dl*sp+j()*.5+K.d[2]*K.th*3],R:p.R,
    w:[j()*7,j()*5,j()*7],dim:p.dim,col:p.col,seed:p.seed,rest:false,hit:0})
}
function mjqColStep(s,dt){
  const K=s.col;K.t+=dt;
  if(K.phase===0){
    const t0=.5,BH=MJQ_BH,N=s.blocks.length;
    // 1. la tour tremble, puis les premiers étages de la base se désagrègent un à un
    const tr=Math.min(1,K.t/.3)*.012*(K.t<t0?1:.5);
    if(K.t>=t0){
      while(K.nrel<K.nb&&K.t>=t0+K.nrel*.16){
        for(const p of K.tw)if(p.fl===K.nrel&&!p.plate)mjqRelease(s,K,p,1.4,.3,0);
        K.tw=K.tw.filter(p=>p.fl!==K.nrel);K.nrel++;s.ev.push({k:'choc',r:.7});
        for(let i=0;i<10;i++)s.dust.push({x:K.ctr[0]+(Math.random()-.5)*1.6,y:.1,z:K.ctr[2]+(Math.random()-.5)*1.6,t:0,vx:(Math.random()-.5)*1.4,vz:(Math.random()-.5)*1.4});
      }
    }
    // 2. le haut, privé d'appui, tombe sous son poids en penchant un peu
    if(K.nrel>=K.nb&&K.t>=t0+K.nb*.16+.1){K.vy-=11*dt;K.dy+=K.vy*dt;K.th=Math.min(.14,-K.dy*.03)}
    const R=mjqRod(K.a,K.th);
    for(const p of K.tw){const r=[p.c0[0]-K.ctr[0],p.c0[1],p.c0[2]-K.ctr[2]];
      p.c=[K.ctr[0]+R[0]*r[0]+R[1]*r[1]+R[2]*r[2]+Math.sin(K.t*70)*tr,R[3]*r[0]+R[4]*r[1]+R[5]*r[2]+K.dy,K.ctr[2]+R[6]*r[0]+R[7]*r[1]+R[8]*r[2]+Math.cos(K.t*63)*tr];p.R=R}
    // 3. chaque étage qui touche le tas éclate en briques, de bas en haut : la tour s'enfonce sur elle-même
    if(K.dy<0){
      let lo=1e9;for(const p of K.tw)if(p.fl<lo)lo=p.fl;
      while(K.tw.length&&lo*BH+K.dy<=.3){
        const h=lo/Math.max(1,N);
        for(const p of K.tw)if(p.fl===lo&&!p.plate)mjqRelease(s,K,p,1+h*1.6,K.vy*.4,0);
        K.tw=K.tw.filter(p=>p.fl!==lo);lo++;
        s.ev.push({k:'choc',r:.75+Math.random()*.4});
        for(let i=0;i<8;i++)s.dust.push({x:K.ctr[0]+(Math.random()-.5)*2,y:.15,z:K.ctr[2]+(Math.random()-.5)*2,t:0,vx:(Math.random()-.5)*1.8,vz:(Math.random()-.5)*1.8});
      }
    }
    if(!K.tw.length){K.phase=1;K.trel=K.t;s.ev.push({k:'effondre'})}
  }
  if(K.phase===1&&!s.done&&((K.t-K.trel>1.8&&s.pc.every(p=>p.rest))||K.t-K.trel>7))s.done='lose';
}
const MJQ_CELL=.12;
function mjqGH(s,x,z){   // hauteur du sol (briques déjà posées + dessus de la tour) au point (x,z)
  let h=0;const v=s.hm.get(Math.floor(x/MJQ_CELL)*8192+Math.floor(z/MJQ_CELL));if(v>h)h=v;
  if(!s.col){const bl=s.blocks;for(let i=bl.length-1;i>=0;i--){const b=bl[i];if(Math.abs(x-b.x)<=b.w/2&&Math.abs(z-b.z)<=b.d/2){h=Math.max(h,(i+1)*MJQ_BH);break}}}
  return h;
}
function mjqPhys(s,dt){
  for(let k=s.pc.length-1;k>=0;k--){
    const p=s.pc[k];
    if(p.rest)continue;
    p.hit-=dt;
    p.v[1]-=11*dt;
    for(let i=0;i<3;i++)p.c[i]+=p.v[i]*dt;
    const wm=Math.hypot(p.w[0],p.w[1],p.w[2]);
    if(wm>1e-4)p.R=mjqMul(mjqRod([p.w[0]/wm,p.w[1]/wm,p.w[2]/wm],wm*dt),p.R);
    const R=p.R,hx=p.dim[0]/2,hy=p.dim[1]/2,hz=p.dim[2]/2,
      ex=Math.abs(R[0])*hx+Math.abs(R[1])*hy+Math.abs(R[2])*hz,ey=Math.abs(R[3])*hx+Math.abs(R[4])*hy+Math.abs(R[5])*hz,ez=Math.abs(R[6])*hx+Math.abs(R[7])*hy+Math.abs(R[8])*hz,
      cx=p.c[0],cz=p.c[2];
    let gh=mjqGH(s,cx,cz);
    for(const[sx,sz]of[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]])gh=Math.max(gh,mjqGH(s,cx+sx*ex,cz+sz*ez));
    const low=p.c[1]-ey-gh;
    if(low<0){
      p.c[1]-=low;const vy=p.v[1];
      if(vy<0){
        if(vy<-1.6&&p.hit<=0&&s.ev.length<12){p.hit=.12;s.ev.push({k:'choc',r:.75+Math.random()*.5});for(let i=0;i<2;i++)s.dust.push({x:p.c[0]+(Math.random()-.5)*.4,y:gh+.04,z:p.c[2]+(Math.random()-.5)*.4,t:0,vx:(Math.random()-.5)*.6,vz:(Math.random()-.5)*.6})}
        p.v[1]=Math.abs(vy)>.8?-vy*.22:0;
      }
      if(s.reloc&&s.col&&s.col.ctr&&!p.ice&&gh>(s.pileMax||.5)&&(p.kick||0)>=(s.kickMax===undefined?4:s.kickMax)){   // v3.160 : tas déjà trop haut (Notre-Dame) : la brique atterrit ailleurs sur les ruines
        const a=Math.random()*6.283,r=1+Math.random()*s.reloc,K=s.col;p.c[0]=K.ctr[0]+Math.cos(a)*r*.9;p.c[2]=K.ctr[2]+Math.sin(a)*r*1.5;p.c[1]=Math.max(p.c[1],gh)+.3;p.v=[0,0,0];p.kick=0;continue}
      if(s.col&&s.col.ctr&&!p.ice&&gh>(s.pileMax||.5)&&(p.kick||0)<(s.kickMax===undefined?4:s.kickMax)){   // le tas est déjà haut : elle dégringole sur le côté au lieu de s'empiler en colonne
        p.kick=(p.kick||0)+1;const K=s.col,dx=cx-K.ctr[0]+(Math.random()-.5)*.8,dz=cz-K.ctr[2]+(Math.random()-.5)*.8,dl=Math.hypot(dx,dz)||1;
        p.v=[dx/dl*(.8+Math.random()*.9),1+Math.random()*.6,dz/dl*(.8+Math.random()*.9)];p.c[1]+=.05;continue;
      }
      if(!(p.ice&&gh>.05)){   // elle touche le sol (ou un tas) : elle se pose à plat et NE BOUGE PLUS
        const c1=[R[1],R[4],R[7]],sgn=c1[1]>0?1:-1,a=[c1[0]*sgn,c1[1]*sgn,c1[2]*sgn],ang=Math.acos(Math.min(1,a[1])),al=Math.hypot(a[0],a[2]);
        if(ang>.001&&al>1e-6)p.R=mjqMul(mjqRod([-a[2]/al,0,a[0]/al],ang),R);
        const Rn=p.R,nx=Math.abs(Rn[0])*hx+Math.abs(Rn[1])*hy+Math.abs(Rn[2])*hz,nz=Math.abs(Rn[6])*hx+Math.abs(Rn[7])*hy+Math.abs(Rn[8])*hz;
        let g2=mjqGH(s,cx,cz);for(const[sx,sz]of[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]])g2=Math.max(g2,mjqGH(s,cx+sx*nx,cz+sz*nz));
        p.c[1]=g2+hy;p.rest=true;p.v=[0,0,0];p.w=[0,0,0];
        const top=g2+2*hy;
        for(let ix=Math.floor((cx-nx)/MJQ_CELL);ix<=Math.floor((cx+nx)/MJQ_CELL);ix++)for(let iz=Math.floor((cz-nz)/MJQ_CELL);iz<=Math.floor((cz+nz)/MJQ_CELL);iz++){const key=ix*8192+iz;if((s.hm.get(key)||0)<top)s.hm.set(key,top)}
        continue;
      }
      const fr=Math.max(0,1-(p.ice&&gh>.05?1.0:10)*dt),dm=Math.max(0,1-8*dt);
      p.v[0]*=fr;p.v[2]*=fr;p.w[0]*=dm;p.w[1]*=dm;p.w[2]*=dm;
      // la brique finit à plat : son petit côté (hauteur) est ramené vers le haut
      const cols=[[R[0],R[3],R[6]],[R[1],R[4],R[7]],[R[2],R[5],R[8]]];
      const sgn=cols[1][1]>0?-1:1,ax=[cols[1][0]*sgn,cols[1][1]*sgn,cols[1][2]*sgn],ang=Math.acos(Math.min(1,-ax[1])),ar=[ax[2],0,-ax[0]],al=Math.hypot(ar[0],ar[2]);
      if(ang>.01&&al>1e-4){p.w[0]+=ar[0]/al*ang*14*dt;p.w[2]+=ar[2]/al*ang*14*dt}
      if(Math.hypot(p.v[0],p.v[1],p.v[2])<.12&&Math.hypot(p.w[0],p.w[1],p.w[2])<.2&&ang<.06){
        p.rest=true;p.v=[0,0,0];p.w=[0,0,0];
        if(p.kill&&!s.col&&mjqGH(s,cx,cz)>.05&&gh>.05){s.pc.splice(k,1);continue}   // une brique ratée ne reste jamais sur le dessus de la tour
        const top=p.c[1]+ey;   // elle devient du « sol » : les suivantes se posent dessus
        for(let ix=Math.floor((cx-ex)/MJQ_CELL);ix<=Math.floor((cx+ex)/MJQ_CELL);ix++)for(let iz=Math.floor((cz-ez)/MJQ_CELL);iz<=Math.floor((cz+ez)/MJQ_CELL);iz++){const key=ix*8192+iz;if((s.hm.get(key)||0)<top)s.hm.set(key,top)}
      }
    }
  }
}
function mjqUpdate(s,dt){
  s.t+=dt;
  if(s.wob){s.wob.t+=dt;if(s.wob.t>2)s.wob=null}
  if(s.msgT>0)s.msgT-=dt;
  const m=s.mv;
  if(m){m.pos+=m.dir*m.v*dt;if(m.pos>s.A){m.pos=2*s.A-m.pos;m.dir=-1}else if(m.pos<-s.A){m.pos=-2*s.A-m.pos;m.dir=1}}
  if(s.col)mjqColStep(s,dt);
  if(s.col&&s.col.phase===1){   // les gravats se calment peu à peu puis se figent pour de bon (ils restent à leur place)
    const tt=s.col.t-s.col.trel;
    if(tt>2.4)for(const p of s.pc)if(!p.rest){const d=Math.max(0,1-3*dt);p.v[0]*=d;p.v[2]*=d;p.w[0]*=d;p.w[1]*=d;p.w[2]*=d}
    if(tt>6)for(const p of s.pc)if(!p.rest){p.rest=true;p.v=[0,0,0];p.w=[0,0,0]}
  }
  mjqPhys(s,dt/2);mjqPhys(s,dt/2);
  for(const d of s.dust){d.t+=dt;d.x+=d.vx*dt;d.z+=d.vz*dt;d.y+=dt*.35}
  s.dust=s.dust.filter(d=>d.t<.9);
  for(const r of s.rings)r.t+=dt;s.rings=s.rings.filter(r=>r.t<.7);
  let tgt=s.blocks.length*MJQ_BH;
  if(s.fin)tgt+=Math.min(1.45,s.fin.t*.9);
  if(s.col){
    if(s.col.phase===0)tgt=Math.max(.9,s.col.top*.6);
    else{   // après la chute la caméra descend/monte pour que le TAS de briques soit au milieu de l'écran
      const hx=s.col.d[0]*s.col.hd,hz=s.col.d[2]*s.col.hd,Z=hx*Math.sin(MJQ_AZ)+hz*Math.cos(MJQ_AZ);
      tgt=.3-((.05/MJQ_SC)+Z*Math.sin(MJQ_PI))/Math.cos(MJQ_PI);
    }
  }
  s.camY+=(tgt-s.camY)*Math.min(1,dt*(s.col?2.2:3.2));
  if(s.fin){
    s.fin.t+=dt;
    if(s.fin.t>.3&&!s.fin.cloche){s.fin.cloche=true;s.ev.push({k:'cloche'})}
    if(s.fin.t>.3){s.bell=Math.sin((s.fin.t-.3)*7)*Math.exp(-(s.fin.t-.3)*.35)*.6}
    if(s.fin.t>5.2&&!s.done)s.done='win';
  }
}


/* ---------- village de Noël (décor en volume léger, trié du loin au proche) ---------- */
const MJQ_CHANCES=1;   // erreurs permises (adultes) avant l'écroulement (v3.146 : UNE seule chance)
const MJQ_VIL=(()=>{
  const L=[],H=mjqHash,pal=[[186,98,78],[120,140,176],[176,150,92],[150,120,100],[170,110,90],[110,150,130],[190,120,90],[200,170,120],[150,100,130],[120,160,170]];
  const libre=(x,z,a,b)=>!(Math.abs(x)<3&&Math.abs(z)<3)&&!(x>-3&&x<.6&&z>-6.4&&z<-1.6)&&!(Math.abs(a)<2.3&&b>-2);   // ni sur la tour, ni sur la nef, ni devant la tour (elle les cacherait)
  let k=0;
  for(let gb=0;gb<16;gb++)for(let ga=0;ga<10;ga++){
    const a=-8.6+ga*1.9+(H(ga,gb)-.5)*1,b=-22+gb*1.9+(H(gb,ga+9)-.5)*1,x=(a-b)/1.4142,z=(a+b)/1.4142;k++;
    if(!libre(x,z,a,b))continue;
    const r=H(ga*3.1,gb*1.7+5);
    if(r<.55)L.push({t:'maison',x,z,w:.75+H(k,1)*.45,d:.65+H(k,2)*.3,h:.6+H(k,3)*.3,c:pal[(H(k,4)*pal.length)|0],sd:k+3,ch:H(k,5)>.4});
    else if(r<.78)L.push({t:'sapin',x,z,h:.8+H(k,6)*.7,sd:k});
    else if(r<.86)L.push({t:'lampe',x,z,sd:k});
    else if(r<.91)L.push({t:'bonhomme',x,z,sd:k});
    else if(r<.95)L.push({t:'etal',x,z,sd:k});
  }
  for(const [x,z,h] of [[-3.6,3.4,1.5],[3.8,-1.6,1.7],[2.2,4.2,1.3],[-4.4,-.4,1.4]])L.push({t:'sapin',x,z,h,sd:x*7});
  for(const [x,z] of [[-3.3,1.9],[3.4,1.2],[4.3,-3.6]])L.push({t:'lampe',x,z,sd:x});
  return L;
})();
function* mjqVillageDessin(g,P,s,W,H,tm,pu,u,ph,fum,amp){
  const items=MJQ_VIL.map(o=>({o,d:P(o.x,0,o.z)[2]})).sort((a,b)=>b.d-a.d);
  const poly=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col;g.fill()};
  const lumiere=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  let nIt=0;
  for(const {o,d} of items){
    if(++nIt%9===0)yield;   // on rend la main : le dessin du village est réparti sur plusieurs images
    const q=P(o.x,0,o.z),sc=pu;if(q[0]<-200||q[0]>W+200||q[1]<-260||q[1]>H+260)continue;
    const brume=Math.max(0,Math.min(.55,(d-7)/30));
    g.globalAlpha=1;
    const HZ=[120,130,185];
    const F=c=>{if(typeof c==='string'){const n=parseInt(c.slice(1),16);c=[n>>16&255,n>>8&255,n&255]}const t=brume*.75;return`rgb(${Math.round(c[0]*(1-t)+HZ[0]*t)},${Math.round(c[1]*(1-t)+HZ[1]*t)},${Math.round(c[2]*(1-t)+HZ[2]*t)})`};
    if(o.t==='maison'){
      const {x,z,w,d:dd,h}=o,x0=x-w/2,x1=x+w/2,z0=z-dd/2,z1=z+dd/2,rh=h*.62;
      // neige au sol sous la maison
      {const c0=P(x,0,z),r=sc*(w*.85);g.fillStyle=F([226,234,248]);g.beginPath();g.ellipse(c0[0],c0[1],r,r*.32,0,0,7);g.fill()}
      const out=mjqBox(g,P,x0,x1,0,h,z0,z1,o.c.map(v=>v),{plat:true,k:.92});
      // lames de bois sur les murs visibles
      for(const k2 of['pz','px','nx']){const f=out[k2];if(!f)continue;
        const Q=(uu,v)=>[f[0][0]*(1-uu)*(1-v)+f[1][0]*uu*(1-v)+f[2][0]*uu*v+f[3][0]*(1-uu)*v,f[0][1]*(1-uu)*(1-v)+f[1][1]*uu*(1-v)+f[2][1]*uu*v+f[3][1]*(1-uu)*v];
        if(sc>36){g.strokeStyle='rgba(40,25,20,.22)';g.lineWidth=1;g.beginPath();for(let i=1;i<6;i++){const a=Q(0,i/6),b=Q(1,i/6);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke()}
        // soubassement de pierre
        poly([Q(0,0),Q(1,0),Q(1,.12),Q(0,.12)],F([120,112,108]));
        const nf=Math.max(1,Math.round((k2==='pz'?w:dd)/.62));
        for(let i=0;i<nf;i++){const cu=(i+.5)/nf,hw=.15/nf*1.5;
          // fenêtres de l'étage et du rez-de-chaussée (la porte remplace celle du centre en façade)
          const rangs=(k2==='pz'&&i===(nf>>1))?[[.62,.88]]:[[.20,.46],[.62,.88]];
          for(const [v0,v1] of rangs){
            const cadre=[Q(cu-hw-.03,v0-.03),Q(cu+hw+.03,v0-.03),Q(cu+hw+.03,v1+.03),Q(cu-hw-.03,v1+.03)];poly(cadre,F([245,240,230]));
            const vit=[Q(cu-hw,v0),Q(cu+hw,v0),Q(cu+hw,v1),Q(cu-hw,v1)];poly(vit,F([255,205,100]));
            if(sc>22){g.strokeStyle='rgba(245,240,230,.95)';g.lineWidth=Math.max(1,sc*.012);g.beginPath();const a=Q(cu,v0),b=Q(cu,v1),c1=Q(cu-hw,(v0+v1)/2),c2=Q(cu+hw,(v0+v1)/2);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(c1[0],c1[1]);g.lineTo(c2[0],c2[1]);g.stroke();
              if(sc>46){g.fillStyle='rgba(255,215,120,.18)';const cc=Q(cu,(v0+v1)/2);g.beginPath();g.arc(cc[0],cc[1],sc*.2,0,7);g.fill()}}}
          if(k2==='pz'&&i===(nf>>1)){const dw=hw*.9;poly([Q(cu-dw,.12),Q(cu+dw,.12),Q(cu+dw,.50),Q(cu-dw,.50)],F([92,52,36]));
            if(sc>22){const kn=Q(cu+dw*.55,.30);g.fillStyle=F([240,200,90]);g.beginPath();g.arc(kn[0],kn[1],Math.max(1,sc*.012),0,7);g.fill();
              const wr=Q(cu,.52);g.strokeStyle=F([40,140,70]);g.lineWidth=Math.max(1.5,sc*.03);g.beginPath();g.arc(wr[0],wr[1]+sc*.01,sc*.06,0,7);g.stroke()}}
        }
      }
      // toit : pente arrière, pignons, pente avant (ordre selon la face visible)
      const e=.07,A=P(x0-e,h,z1+e),B=P(x1+e,h,z1+e),C=P(x0-e,h,z0-e),D=P(x1+e,h,z0-e),R1=P(x0-e,h+rh,z),R2=P(x1+e,h+rh,z);
      const avant=!!out.pz||!out.nz;
      const pente=(a,b,r2,r1,col,cl2)=>{poly([a,b,r2,r1],F(col));
        // tuiles
        if(sc>20){g.strokeStyle='rgba(70,80,120,.28)';g.lineWidth=1;g.beginPath();for(let i=1;i<4;i++){const t=i/4;g.moveTo(a[0]+(r1[0]-a[0])*t,a[1]+(r1[1]-a[1])*t);g.lineTo(b[0]+(r2[0]-b[0])*t,b[1]+(r2[1]-b[1])*t)}g.stroke()}
        // épaisseur de neige sur le bord bas
        g.strokeStyle=F([250,252,255]);g.lineWidth=Math.max(2,sc*.045);g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.lineCap='butt'};
      if(avant)pente(C,D,R2,R1,[205,216,238]);else pente(A,B,R2,R1,[205,216,238]);
      for(const[k2,xx]of[['px',x1],['nx',x0]]){if(!out[k2])continue;
        const pa=P(xx,h,z1),pb=P(xx,h,z0),pt=P(xx,h+rh,z);poly([pa,pb,pt],F(o.c.map(v=>v*.9)));
        g.strokeStyle=F([245,248,255]);g.lineWidth=Math.max(1.5,sc*.03);g.beginPath();g.moveTo(pa[0],pa[1]);g.lineTo(pt[0],pt[1]);g.lineTo(pb[0],pb[1]);g.stroke();
        if(sc>24){const w2=P(xx,h+rh*.3,z);poly([[w2[0]-sc*.05,w2[1]],[w2[0]+sc*.05,w2[1]],[w2[0]+sc*.05,w2[1]-sc*.1],[w2[0]-sc*.05,w2[1]-sc*.1]],F([255,205,100]))}}
      if(avant)pente(A,B,R2,R1,[246,249,255]);else pente(C,D,R2,R1,[246,249,255]);
      g.strokeStyle=F([245,248,255]);g.lineWidth=Math.max(2,sc*.05);g.beginPath();g.moveTo(R1[0],R1[1]);g.lineTo(R2[0],R2[1]);g.stroke();
      // cheminée en briques, avec neige et fumée
      if(o.ch){const bx=x+w*.25,cb=P(bx,h+rh*.35,z),ct=P(bx,h+rh*.8,z),cw=sc*.07;
        poly([[cb[0]-cw,cb[1]],[cb[0]+cw,cb[1]],[ct[0]+cw,ct[1]],[ct[0]-cw,ct[1]]],F([140,70,55]));
        poly([[ct[0]-cw*1.3,ct[1]],[ct[0]+cw*1.3,ct[1]],[ct[0]+cw*1.3,ct[1]-sc*.03],[ct[0]-cw*1.3,ct[1]-sc*.03]],F([250,252,255]));
        fum.push([ct[0],ct[1],sc])}
      // guirlande de lumières le long de la gouttière de la façade
      if(sc>18){const pa=out.pz?out.pz:null;if(pa){const nl=Math.max(4,Math.round(w*5));for(let i=0;i<=nl;i++){const uu=i/nl,bx=A[0]+(B[0]-A[0])*uu,by=A[1]+(B[1]-A[1])*uu+Math.sin(uu*Math.PI*Math.max(2,Math.round(w*2)))*-0+sc*.03;
        {const cc=['#ff5a5a','#ffd24a','#6aff8a','#6ab8ff'][(i+(((o.sd*7)|0)&1))%4],rr=Math.max(1.2,sc*.022);lumiere(bx,by,rr,cc);if(d<11&&amp.length<100)amp.push([bx,by,rr,cc])}}}}
    }else if(o.t==='sapin'||o.t==='grandsapin'){
      const hh=o.h,b0=P(o.x,0,o.z),ap=P(o.x,hh,o.z),hw=hh*.30*sc;
      g.fillStyle='#4a3020';g.fillRect(b0[0]-hw*.07,b0[1]-hh*.12*sc,hw*.14,hh*.12*sc);
      for(let k2=0;k2<3;k2++){const y1=ap[1]+(b0[1]-ap[1])*(k2*.28),y2=ap[1]+(b0[1]-ap[1])*(.42+k2*.3),wk=hw*(.45+k2*.28);
        poly([[b0[0],y1],[b0[0]+wk,y2],[b0[0]-wk,y2]],['#1f6a45','#1a5a3b','#154c32'][k2]);poly([[b0[0],y1],[b0[0]+wk*.5,y1+(y2-y1)*.45],[b0[0]-wk*.5,y1+(y2-y1)*.45]],'rgba(240,246,255,.75)');}
      const nl=o.t==='grandsapin'?26:10;
      for(let i=0;i<nl;i++){const r=H2(o.sd,i),yy=ap[1]+(b0[1]-ap[1])*(.18+.7*r),wy=hw*(.1+.8*r)*(.9),xx=b0[0]+(H2(o.sd,i+50)-.5)*2*wy;
        g.fillStyle=['#ff5a5a','#ffd24a','#6aff8a','#6ab8ff','#ff9af0'][(i+((tm*2+i*.7|0)%2))%5];g.beginPath();g.arc(xx,yy,Math.max(1.3,sc*(o.t==='grandsapin'?.05:.035)),0,7);g.fill()}
      lumiere(ap[0],ap[1]-sc*.02,Math.max(2,sc*(o.t==='grandsapin'?.1:.06)),'#ffe27a');
      if(o.t==='grandsapin'){g.fillStyle='rgba(255,226,122,.18)';g.beginPath();g.arc(ap[0],ap[1],sc*.28,0,7);g.fill()}
    }else if(o.t==='lampe'){
      const b0=P(o.x,0,o.z),ap=P(o.x,.95,o.z);g.strokeStyle='#2a2a3a';g.lineWidth=Math.max(1.5,sc*.03);g.beginPath();g.moveTo(b0[0],b0[1]);g.lineTo(ap[0],ap[1]);g.stroke();
      for(const [rr,al] of [[.5,.10],[.32,.14],[.18,.22]]){g.fillStyle=`rgba(255,214,120,${al})`;g.beginPath();g.arc(ap[0],ap[1],sc*rr,0,7);g.fill()}
      lumiere(ap[0],ap[1],Math.max(2,sc*.05),'#fff1b0');
    }else if(o.t==='bonhomme'){
      const b0=P(o.x,0,o.z),r1=sc*.17,r2=sc*.12;g.fillStyle='#f4f8ff';g.beginPath();g.arc(b0[0],b0[1]-r1,r1,0,7);g.fill();g.beginPath();g.arc(b0[0],b0[1]-r1*2-r2*.7,r2,0,7);g.fill();
      g.fillStyle='#e0782a';g.fillRect(b0[0],b0[1]-r1*2-r2*.7,r2*.9,Math.max(1,r2*.2));g.fillStyle='#222';g.fillRect(b0[0]-r2*.7,b0[1]-r1*2-r2*1.9,r2*1.4,r2*.5);g.fillStyle='#c8102e';g.fillRect(b0[0]-r2*.8,b0[1]-r1*2-r2*.2,r2*1.6,r2*.28);
    }else if(o.t==='etal'){
      const x=o.x,z=o.z;mjqBox(g,P,x-.45,x+.45,0,.42,z-.3,z+.3,[150,100,60],{plat:true,k:.9});
      const a=P(x-.55,.42,z+.4),b=P(x+.55,.42,z+.4),c=P(x-.55,.85,z+.05),e=P(x+.55,.85,z+.05);poly([a,b,e,c],'#d8202c');
      for(let i=0;i<6;i+=2){const u0=i/6,u1=(i+1)/6;poly([[a[0]+(b[0]-a[0])*u0,a[1]+(b[1]-a[1])*u0],[a[0]+(b[0]-a[0])*u1,a[1]+(b[1]-a[1])*u1],[c[0]+(e[0]-c[0])*u1,c[1]+(e[1]-c[1])*u1],[c[0]+(e[0]-c[0])*u0,c[1]+(e[1]-c[1])*u0]],'#fff')}
      lumiere((a[0]+b[0])/2,a[1]+sc*.08,Math.max(2,sc*.05),'#ffd24a');
    }
    g.globalAlpha=1;
  }
}
/* v3.115 : le village est dessiné dans une image mise en cache, RÉPARTI sur plusieurs images (générateur : 9 éléments par image)
   dans une 2e toile, puis échangé ; entre deux, l'image en cache est décalée avec la caméra. Animés à chaque image :
   fumée des cheminées et scintillement des ampoules proches. */
const MJQ_VC={s:null,W:0,H:0,cv:[null,null],cur:0,yr:0,ok:false,fum:[],amp:[],job:null};
function mjqVillage(g,P,s,W,H,tm,pu,u){
  const C=MJQ_VC;
  if(C.s!==s||C.W!==W||C.H!==H){C.s=s;C.W=W;C.H=H;C.ok=false;C.job=null;for(let i=0;i<2;i++){if(!C.cv[i])C.cv[i]=document.createElement('canvas');C.cv[i].width=W;C.cv[i].height=H*2}}   // l'image est 2 fois plus haute : la caméra peut monter ou descendre sans révéler de vide
  const yr=P(0,0,0)[1];
  if(!C.job&&(!C.ok||Math.abs(yr-C.yr)>4)){
    const nx=1-C.cur,c=C.cv[nx].getContext('2d');c.clearRect(0,0,W,H*2);
    const P00=mjqCam({camY:s.camY},W,H),P0=(x,y,z)=>{const q=P00(x,y,z);q[1]+=H/2;return q},fum=[],amp=[];
    C.job={nx,yr:P00(0,0,0)[1],fum,amp,it:mjqVillageDessin(c,P0,s,W,H*2,tm,pu,u,0,fum,amp)};
  }
  if(C.job){const J=C.job;let fin=false;
    for(let k=0;k<(C.ok?1:999)&&!fin;k++)fin=J.it.next().done;
    if(fin){C.cur=J.nx;C.yr=J.yr;C.fum=J.fum;C.amp=J.amp;C.ok=true;C.job=null}}
  const dy=yr-C.yr;
  g.drawImage(C.cv[C.cur],0,dy-H/2);
  for(const [x,y,sc] of C.fum)for(let i=0;i<3;i++){const q=(tm*.4+i/3)%1;g.fillStyle=`rgba(235,240,255,${.35*(1-q)})`;g.beginPath();g.arc(x+q*sc*.12,y+dy-H/2-sc*.06-q*sc*.5,sc*(.03+.05*q),0,7);g.fill()}
  const A=C.amp;for(let i=0;i<A.length;i++){const k=Math.sin(tm*5+i*1.9);if(k<.45)continue;const a=A[i];g.fillStyle='rgba(255,255,235,.85)';g.beginPath();g.arc(a[0],a[1]+dy-H/2,a[2]*1.5,0,7);g.fill()}
}
const H2=mjqHash;

/* ---------- dessin 3D ---------- */
function mjqCam(s,W,H){
  const ca=Math.cos(MJQ_AZ),sa=Math.sin(MJQ_AZ),cp=Math.cos(MJQ_PI),sp=Math.sin(MJQ_PI),F=H*MJQ_SC,cx=W/2,cy=H*.55;   // la tour est au MILIEU de l'écran
  return(x,y,z)=>{const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y-s.camY,Yc=Y*cp-Z*sp,Zc=Y*sp+Z*cp;return[cx+X*F,cy-Yc*F,MJQ_D-Zc]};
}
function mjqCol(rgb,k,a){return`rgba(${Math.round(Math.min(255,rgb[0]*k))},${Math.round(Math.min(255,rgb[1]*k))},${Math.round(Math.min(255,rgb[2]*k))},${a==null?1:a})`}
function mjqArea4(q){let a=0;for(let i=0;i<4;i++){const j=(i+1)%4;a+=q[i][0]*q[j][1]-q[j][0]*q[i][1]}return a}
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
  g.strokeStyle=(o&&o.mort)||'rgba(40,25,10,.55)';g.lineWidth=Math.max(1,(o&&o.px||40)*.016);g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();g.stroke();
}
/* boîte (alignée, ou tournée si o.tf/o.rn sont donnés) ; o.sg = signe de l'aire d'une face de dessus visible */
function mjqBox(g,P,x0,x1,y0,y1,z0,z1,rgb,o){
  o=o||{};
  const p=o.tf?(x,y,z)=>{const t=o.tf(x,y,z);return P(t[0],t[1],t[2])}:(x,y,z)=>P(x,y,z),
    F={top:[p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0)],
       pz:[p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],
       px:[p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1)],
       nx:[p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0)],
       nz:[p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0)]};
  const NR={top:[0,1,0],pz:[0,0,1],px:[1,0,0],nx:[-1,0,0],nz:[0,0,-1]},WID={top:0,pz:x1-x0,px:z1-z0,nx:z1-z0,nz:x1-x0};
  const sg=o.sg||Math.sign(mjqArea4(F.top));
  const sc=Math.hypot(F.pz[1][0]-F.pz[0][0],F.pz[1][1]-F.pz[0][1])/Math.max(.05,x1-x0);   // pixels par unité
  const out={};
  for(const k of['nz','nx','pz','px','top']){
    const q=F[k];if(Math.sign(mjqArea4(q))!==sg)continue;
    const nr=o.rn?o.rn(NR[k]):NR[k],lum=.52+.48*Math.max(0,nr[0]*MJQ_L[0]+nr[1]*MJQ_L[1]+nr[2]*MJQ_L[2]);
    mjqFace(g,q,rgb,o.k?o.k*lum:lum,o.brique?{px:sc,mort:o.brique}:k==='top'?{px:sc}:o.plat?null:{pierres:true,larg:WID[k],seed:(o.seed||1)+(k==='px'?3:k==='nx'?5:k==='nz'?7:0),fenetre:o.fenetre,px:sc});
    out[k]=q;
  }
  return out;
}
function mjqPiece(g,P,p,sg){
  const R=p.R,c=p.c;
  return mjqBox(g,P,-p.dim[0]/2,p.dim[0]/2,-p.dim[1]/2,p.dim[1]/2,-p.dim[2]/2,p.dim[2]/2,p.col,{brique:MJQ_MORT,sg,
    tf:(x,y,z)=>[c[0]+R[0]*x+R[1]*y+R[2]*z,c[1]+R[3]*x+R[4]*y+R[5]*z,c[2]+R[6]*x+R[7]*y+R[8]*z],
    rn:n=>[R[0]*n[0]+R[1]*n[1]+R[2]*n[2],R[3]*n[0]+R[4]*n[1]+R[5]*n[2],R[6]*n[0]+R[7]*n[1]+R[8]*n[2]]});
}
/* pyramide (base = liste de points 3D) : faces triées du loin au proche, ombrées d'après leur normale */
function mjqPyr(g,P,base,apex,rgb,o){
  o=o||{};const n=base.length,cx=base.reduce((a,b)=>a+b[0],0)/n,cz=base.reduce((a,b)=>a+b[2],0)/n,fs=[];
  for(let i=0;i<n;i++){
    const a=base[i],b=base[(i+1)%n],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[apex[0]-a[0],apex[1]-a[1],apex[2]-a[2]];
    let nr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const mx=(a[0]+b[0])/2-cx,mz=(a[2]+b[2])/2-cz;if(nr[0]*mx+nr[2]*mz<0)nr=[-nr[0],-nr[1],-nr[2]];
    const l=Math.hypot(nr[0],nr[1],nr[2])||1;nr=[nr[0]/l,nr[1]/l,nr[2]/l];
    const cen=[(a[0]+b[0]+apex[0])/3,(a[1]+b[1]+apex[1])/3,(a[2]+b[2]+apex[2])/3];
    fs.push({a,b,nr,z:P(cen[0],cen[1],cen[2])[2]});
  }
  fs.sort((p,q)=>q.z-p.z);
  for(const f of fs){
    const A=P(f.a[0],f.a[1],f.a[2]),B=P(f.b[0],f.b[1],f.b[2]),T=P(apex[0],apex[1],apex[2]);
    const lum=.5+.5*Math.max(0,f.nr[0]*MJQ_L[0]+f.nr[1]*MJQ_L[1]+f.nr[2]*MJQ_L[2]);
    g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(T[0],T[1]);g.closePath();g.fillStyle=mjqCol(rgb,lum);g.fill();
    if(o.assises){   // assises de pierre
      g.strokeStyle='rgba(50,40,30,.32)';g.lineWidth=Math.max(.7,(o.px||40)*.012);g.beginPath();
      for(let r=1;r<o.assises;r++){const t=r/o.assises;g.moveTo(A[0]+(T[0]-A[0])*t,A[1]+(T[1]-A[1])*t);g.lineTo(B[0]+(T[0]-B[0])*t,B[1]+(T[1]-B[1])*t)}g.stroke();
    }
    if(o.fen)o.fen(f,A,B,T);
    g.strokeStyle='rgba(40,28,20,.55)';g.lineWidth=Math.max(1,(o.px||40)*.016);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(T[0],T[1]);g.closePath();g.stroke();
  }
}
function mjqSky(g,s,W,H,tm){   // vue isométrique = on regarde la neige d'en haut (nuit de Noël) : dégradé bleu nuit, halo de lumière autour de la tour
  const gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#2a3566');gr.addColorStop(.5,'#5a6fa8');gr.addColorStop(1,'#a9b9e0');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  const cx=W/2,cy=H*.55+Math.max(0,s.camY)*MJQ_SC*H*Math.cos(MJQ_PI),rg=g.createRadialGradient(cx,cy,H*.05,cx,cy,H*.7);
  rg.addColorStop(0,'rgba(255,214,150,.22)');rg.addColorStop(1,'rgba(255,214,150,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
}
/* couleur du repère selon le décalage : vert = aligné, orange puis rouge = décalé */
function mjqRepere(off,tol,cw){
  if(off<tol)return[90,255,140];
  const t=Math.min(1,(off-tol)/(cw*.7));return[255,Math.round(215*(1-t)+45*t),Math.round(60*(1-t)+40*t)];
}
/* arrivée : corniche, 4 pinacles, flèche octogonale à lucarnes et crochets, croix dorée */
function mjqFleche(g,P,s,tm,u){
  const bl=s.blocks,top=bl[bl.length-1],y0=bl.length*MJQ_BH,f=s.fin,t=f.t,cx=top.x,cz=top.z,ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
  const R=Math.min(top.w,top.d)/2,ce=.07,yb=y0+.09,STN=[184,172,152],px=Math.abs(P(1,0,0)[0]-P(0,0,0)[0]);
  mjqBox(g,P,cx-top.w/2-ce,cx+top.w/2+ce,y0,yb,cz-top.d/2-ce,cz+top.d/2+ce,[214,198,170],{seed:77,k:1.02});   // corniche
  const kk=ease((t-.25)/1.7),Hs=Math.max(1.6,Math.min(2.7,R*5.4))*kk,Rs=R*.9;
  const apex=[cx,yb+Hs,cz],kp=ease((t-.5)/.9);
  const pins=[];for(const sx of[-1,1])for(const sz of[-1,1])pins.push({x:cx+sx*(top.w/2+ce-.07),z:cz+sz*(top.d/2+ce-.07)});
  const zs=P(cx,yb,cz)[2],dp=pn=>{
    const hS=.26*kp,hP=.42*kp,hw=.065;if(kp<=0)return;
    mjqBox(g,P,pn.x-hw,pn.x+hw,yb,yb+hS,pn.z-hw,pn.z+hw,[205,190,162],{seed:9,k:1.0});
    const b=[[pn.x-hw-.02,yb+hS,pn.z-hw-.02],[pn.x+hw+.02,yb+hS,pn.z-hw-.02],[pn.x+hw+.02,yb+hS,pn.z+hw+.02],[pn.x-hw-.02,yb+hS,pn.z+hw+.02]];
    mjqPyr(g,P,b,[pn.x,yb+hS+hP,pn.z],STN,{px});
    const bt=P(pn.x,yb+hS+hP+.03,pn.z);g.fillStyle='#ffd34a';g.beginPath();g.arc(bt[0],bt[1],Math.max(2,px*.028),0,7);g.fill();
  };
  for(const pn of pins)pn.d=P(pn.x,yb,pn.z)[2];
  for(const pn of pins)if(pn.d>zs)dp(pn);   // pinacles du fond, puis la flèche, puis ceux de devant
  if(kk>0){
    const base=[];for(let k=0;k<8;k++){const an=(k+.5)*Math.PI/4;base.push([cx+Math.cos(an)*Rs/Math.cos(Math.PI/8),yb,cz+Math.sin(an)*Rs/Math.cos(Math.PI/8)])}
    mjqPyr(g,P,base,apex,STN,{px,assises:10,fen:(f2,A,B,T)=>{   // lucarne ogivale éclairée
      const Q=(uu,vv)=>[A[0]*(1-vv)*(1-uu)+B[0]*(1-vv)*uu+T[0]*vv,A[1]*(1-vv)*(1-uu)+B[1]*(1-vv)*uu+T[1]*vv];
      if(f2.nr[2]<-.2)return;
      const pts=[Q(.36,.2),Q(.64,.2),Q(.64,.32)];for(let i=0;i<=6;i++){const an=i/6*Math.PI;pts.push(Q(.5+.14*Math.cos(an),.32+.1*Math.sin(an)))}pts.push(Q(.36,.32));
      g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='#ffc45a';g.fill();g.strokeStyle='rgba(50,30,15,.85)';g.lineWidth=Math.max(1,px*.014);g.stroke();
    }});
    if(kk>.6)for(let k=0;k<8;k++)for(let r=1;r<=6;r++){const v=r/7,q=P(base[k][0]+(apex[0]-base[k][0])*v,yb+Hs*v,base[k][2]+(apex[2]-base[k][2])*v);g.fillStyle='rgba(224,212,188,.9)';g.beginPath();g.arc(q[0],q[1],Math.max(1.2,px*.016*(1-v*.5)),0,7);g.fill()}   // crochets
  }
  for(const pn of pins)if(pn.d<=zs)dp(pn);
  if(t>1.9){   // croix dorée
    const ka=ease((t-1.9)/.35),pu=Math.abs(P(0,1,0)[1]-P(0,0,0)[1]),lw=Math.max(2,pu*.05);
    const a=P(apex[0],apex[1],apex[2]),b=P(apex[0],apex[1]+.5*ka,apex[2]),l=P(apex[0]-.14*ka,apex[1]+.37*ka,apex[2]),r=P(apex[0]+.14*ka,apex[1]+.37*ka,apex[2]);
    const gl=g.createRadialGradient(b[0],b[1],0,b[0],b[1],pu*.5);gl.addColorStop(0,`rgba(255,226,120,${.5*ka})`);gl.addColorStop(1,'rgba(255,226,120,0)');g.fillStyle=gl;g.fillRect(b[0]-pu*.5,b[1]-pu*.5,pu,pu);
    g.lineCap='round';g.strokeStyle='#6a4a08';g.lineWidth=lw+2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(l[0],l[1]);g.lineTo(r[0],r[1]);g.stroke();
    g.strokeStyle='#ffd34a';g.lineWidth=lw;g.stroke();g.lineCap='butt';
  }
}
function mjqDraw(g,s,W,H,tm){
  const P=mjqCam(s,W,H),u=H/720,bl=s.blocks,col=s.col;
  const sgv=Math.sign(mjqArea4([P(0,1,1),P(1,1,1),P(1,1,0),P(0,1,0)])),pu=Math.abs(P(1,0,0)[0]-P(0,0,0)[0]);
  g.save();
  if(col&&col.phase===1){const k=Math.exp(-(col.t-col.trel)*2.4)*7*u;g.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}
  mjqSky(g,s,W,H,tm);
  mjqVillage(g,P,s,W,H,tm,pu,u);
  // nef de l'église, derrière la tour
  mjqBox(g,P,-2.4,-.2,0,.8,-5.6,-2.2,[200,184,158],{seed:21,fenetre:true});
  {const x0=-2.5,x1=-.1,z0=-5.7,z1=-2.1,y=.8,ry=1.4,a=P(x0,y,z1),b=P(x1,y,z1),c=P(x0,y,z0),e=P(x1,y,z0),r1=P(x0,ry,(z0+z1)/2),r2=P(x1,ry,(z0+z1)/2);
   const poly=(pts,col2)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col2;g.fill()};
   poly([c,e,r2,r1],'#6a3a34');poly([a,b,r2,r1],'#8a4a40');g.strokeStyle='rgba(30,10,10,.5)';g.lineWidth=1;g.stroke()}
  // ombres des pierres au sol
  const pcs=col&&col.phase===0?s.pc.concat(col.tw):s.pc;
  for(const p of pcs){const h=p.c[1];if(h>5)continue;const q=P(p.c[0],0,p.c[2]),r=Math.max(p.dim[0],p.dim[2])*pu*.6;
    g.fillStyle=`rgba(20,25,50,${.30*(1-Math.min(1,h/5))})`;g.beginPath();g.ellipse(q[0],q[1],r,r*.35,0,0,7);g.fill()}
  // la tour (ou, pendant le début de l'écroulement, ses pierres qui s'inclinent)
  if(!col){
    const wb=s.wob,Ph=wb?(x,y,z)=>{const k=Math.pow(y/Math.max(1,bl.length*MJQ_BH),1.4);return P(x+Math.sin(wb.t*26)*Math.exp(-wb.t*2.2)*.20*k,y,z+Math.sin(wb.t*21+1)*Math.exp(-wb.t*2.2)*.08*k)}:P;
    const F=H*MJQ_SC,tot=Math.max(1,bl.length*MJQ_BH);
    {const q=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>P(bl[0].x+sx*.62,0,bl[0].z+sz*.62));   // ombre de contact sur la neige
     g.beginPath();q.forEach((c,i)=>i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]));g.closePath();g.fillStyle='rgba(15,20,50,.30)';g.fill()}
    for(let i=0;i<bl.length;i++){
      const b=bl[i],y0=i*MJQ_BH,sp=mjqSprite(F,b.v|0,1,mjqFeat(i,s.N)),q=Ph(b.x,y0,b.z);
      if(q[1]-sp.oy>H||q[1]-sp.oy+sp.cv.height<0)continue;   // hors de l'écran
      g.drawImage(sp.cv,q[0]-sp.ox,q[1]-sp.oy);
    }
  }else if(col.phase===0)for(const p of col.tw)mjqPiece(g,P,p,sgv);
  for(const r of s.rings){   // anneaux dorés des poses parfaites
    const b=bl[r.i];if(!b)continue;const k=r.t/.7,e=1+k*.5,y=(r.i+1)*MJQ_BH;
    const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>P(b.x+sx*b.w/2*e,y,b.z+sz*b.d/2*e));
    g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.strokeStyle=`rgba(255,226,120,${1-k})`;g.lineWidth=6*u*(1-k)+1;g.stroke();
  }
  // finale : corniche, pinacles, flèche, croix, cloche
  if(s.fin){
    mjqFleche(g,P,s,tm,u);
    const top=bl[bl.length-1],y=bl.length*MJQ_BH;
    if(s.fin.t>.2){   // la cloche, dans une ouverture en arc de l'étage du haut
      const q0=P(top.x-top.w/2,y-MJQ_BH,top.z+top.d/2),q1=P(top.x+top.w/2,y-MJQ_BH,top.z+top.d/2),q2=P(top.x+top.w/2,y,top.z+top.d/2),q3=P(top.x-top.w/2,y,top.z+top.d/2);
      const Q=(uu,v)=>[q0[0]*(1-uu)*(1-v)+q1[0]*uu*(1-v)+q2[0]*uu*v+q3[0]*(1-uu)*v,q0[1]*(1-uu)*(1-v)+q1[1]*uu*(1-v)+q2[1]*uu*v+q3[1]*(1-uu)*v];
      const c0=Q(.5,.62),sz=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]);
      g.save();g.translate(c0[0],c0[1]);g.rotate(s.bell);
      const w=sz*.20,hh=sz*.26,gr=g.createLinearGradient(-w,0,w,0);gr.addColorStop(0,'#a8741a');gr.addColorStop(.45,'#ffe27a');gr.addColorStop(1,'#9a6410');
      g.fillStyle=gr;g.beginPath();g.moveTo(-w*.35,0);g.bezierCurveTo(-w*.4,hh*.5,-w,hh*.7,-w*1.1,hh);g.lineTo(w*1.1,hh);g.bezierCurveTo(w,hh*.7,w*.4,hh*.5,w*.35,0);g.closePath();g.fill();
      g.strokeStyle='#5a3a08';g.lineWidth=Math.max(1,2*u);g.stroke();g.fillStyle='#5a3a08';g.beginPath();g.arc(0,hh+w*.15,w*.22,0,7);g.fill();g.restore();
      if(s.fin.t>.3&&s.fin.t<1.6){g.strokeStyle=`rgba(255,240,170,${1-(s.fin.t-.3)/1.3})`;g.lineWidth=4*u;for(let i=1;i<=3;i++){g.beginPath();g.arc(c0[0],c0[1],sz*(.15+(s.fin.t-.3)*.35*i),0,7);g.stroke()}}
    }
  }
  // repère d'alignement : cible (dessus de la tour) + ombre colorée de la pierre qui glisse + jauge en bas
  if(s.mv){
    const m=s.mv,top=bl[bl.length-1],y0=bl.length*MJQ_BH,ax=m.ax,hk=ax==='x'?'w':'d',cx=ax==='x'?m.pos:top.x,cz=ax==='z'?m.pos:top.z;
    const off=Math.abs(m.pos-top[ax]),tol=mjqTol(s,top[hk]),rc=mjqRepere(off,tol,top[hk]),pulse=.5+.5*Math.sin(tm*8);
    const rect=(x0,x1,z0,z1,y)=>[P(x0,y,z1),P(x1,y,z1),P(x1,y,z0),P(x0,y,z0)];
    const poly=q=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
    poly(rect(top.x-top.w/2,top.x+top.w/2,top.z-top.d/2,top.z+top.d/2,y0+.004));
    g.setLineDash([9*u,7*u]);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3*u;g.stroke();g.setLineDash([]);
    poly(rect(cx-m.w/2,cx+m.w/2,cz-m.d/2,cz+m.d/2,y0+.006));
    g.fillStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},${off<tol?.42+.2*pulse:.34})`;g.fill();g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.95)`;g.lineWidth=(off<tol?5:3)*u;g.stroke();
    g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.55)`;g.lineWidth=2*u;g.beginPath();   // fils verticaux de la pierre à son ombre
    for(const[sx,sz]of[[-1,1],[1,1],[1,-1],[-1,-1]]){const a=P(cx+sx*m.w/2,y0+.006,cz+sz*m.d/2),b=P(cx+sx*m.w/2,y0+MJQ_HOV,cz+sz*m.d/2);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
    {const sp=mjqSprite(H*MJQ_SC,(s.n*5+2)%6,1.12,mjqFeat(bl.length,s.N)),q=P(cx,y0+MJQ_HOV,cz);g.drawImage(sp.cv,q[0]-sp.ox,q[1]-sp.oy)}
    const gw=300*u,gx=W/2,gy=H-34*u,sc=gw/2/1.6,ofs=Math.max(-1.6,Math.min(1.6,m.pos-top[ax]));
    g.fillStyle='rgba(10,14,40,.62)';g.beginPath();if(g.roundRect)g.roundRect(gx-gw/2-8*u,gy-14*u,gw+16*u,28*u,14*u);else g.rect(gx-gw/2,gy-14*u,gw,28*u);g.fill();
    g.fillStyle='rgba(90,255,140,.75)';g.fillRect(gx-tol*sc,gy-8*u,tol*2*sc,16*u);
    g.fillStyle='rgba(255,255,255,.9)';g.fillRect(gx-1.5*u,gy-12*u,3*u,24*u);
    g.fillStyle=`rgb(${rc[0]},${rc[1]},${rc[2]})`;g.strokeStyle='#fff';g.lineWidth=2.5*u;g.beginPath();g.arc(gx+ofs*sc,gy,10*u,0,7);g.fill();g.stroke();
    if(off<tol){g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='bottom';g.lineWidth=4*u;g.strokeStyle='#0a1240';g.strokeText('ALIGNÉ !',gx,gy-20*u);g.fillStyle='#8bff9c';g.fillText('ALIGNÉ !',gx,gy-20*u)}
  }
  // pierres qui tombent / tour écroulée (triées du loin au proche)
  const lib=s.pc.map(p=>({p,z:P(p.c[0],p.c[1],p.c[2])[2]})).sort((a,b)=>b.z-a.z);
  for(const e of lib){const q=P(e.p.c[0],e.p.c[1],e.p.c[2]);if(q[1]>H+400)continue;mjqPiece(g,P,e.p,sgv)}
  for(const d of s.dust){const q=P(d.x,d.y,d.z),k=d.t/.9;g.fillStyle=`rgba(236,240,250,${.5*(1-k)})`;g.beginPath();g.arc(q[0],q[1],(.10+.5*k)*pu,0,7);g.fill()}   // poussière
  g.fillStyle='#fff';for(let i=0;i<40;i++){const x=(mjqHash(i,9)*W+Math.sin(tm*.7+i)*14+W)%W,y=(mjqHash(i,8)*H+tm*(30+mjqHash(i,7)*40))%H;g.globalAlpha=.25+.45*mjqHash(i,6);g.beginPath();g.arc(x,y,1+mjqHash(i,5)*1.8,0,7);g.fill()}   // petite neige
  g.globalAlpha=1;
  g.restore();
  if(s.n===0&&!s.fin&&!col&&s.t<9){g.save();g.globalAlpha=.8+.2*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.045}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a1240';const t='TOUCHE quand le repère est VERT !';g.strokeText(t,W/2,H*.1);g.fillStyle='#fff';g.fillText(t,W/2,H*.1);g.restore()}
}
function mjqHud(g,s,W,H,me,tm){
  const u=H/720;
  mjHudNom(g,PLAYERS[me],W,H);
  mjHudBarre(g,s,W,H,s.n/s.N,null,0,false);
  mjHudPastille(g,W,H,190*u,'Étage '+Math.min(s.n+1,s.N)+' / '+s.N,null);
  if(!s.easy)mjHudPastille(g,W,H,252*u,'🛡 '+(MJQ_CHANCES-(s.nbErr||0))+(MJQ_CHANCES-(s.nbErr||0)>1?' chances':' chance'),null,s.chanceUsed?'#ff9a8a':'#9dffb0');
  if(s.msgT>0){g.save();g.globalAlpha=Math.min(1,s.msgT);g.font=`bold ${40*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=7*u;g.strokeStyle='#3a0a0a';
    const tx=W/2,ty=H*.17;{const mt='La tour vacille ! Plus aucune chance !';g.strokeText(mt,tx,ty);g.fillStyle='#ffd27a';g.fillText(mt,tx,ty)};g.restore()}
}
function mjClocher(me){
  return mjRunner(me,{
    son:{pose:[['ob_knock',.55,.9],['thud_snow',.9,.5,.02]],parfait:[['chime',1.1,.7],['ob_knock',.5,.7]],rate:[['ob_break',.8,.8],['thud_snow',.7,.7,.1]],vacille:[['ice_crack',.6,.9],['ob_knock',.4,.9,.15],['thud_snow',.7,.7,.3]],
      toit:[['whoosh_swipe',.8,.7],['ob_slam',.7,.5,.4]],cloche:[['bells_hit',.8,1],['bells_hit',1.2,.6,.3],['fireworks',1,.6,.6],['hohoho',1,.7,.9]],
      crac:[['ice_crack',.7,.9],['ob_break',.5,.5,.25]],effondre:[['ob_slam',.55,1],['thud_snow',.6,.9,.1],['ob_break',.6,.9,.25],['ob_slam',.8,.7,.6]],choc:[['ob_knock',.45,.55],['thud_snow',.8,.5]]},
    evenement:(e,s,fx,cv)=>{if(e.k==='crac'||e.k==='effondre'||e.k==='choc'||e.k==='vacille'){cv.style.transform='translate('+(Math.random()*14-7)+'px,'+(Math.random()*9-4.5)+'px)'}},
    nouveau:mjqNew,maj:mjqUpdate,dessin:mjqDraw,hud:mjqHud,
    tap:s=>mjqDrop(s),clavier:s=>mjqDrop(s),
    intro:['Le clocher !','Touche l’écran pour poser la pierre quand le repère est vert','Une seule erreur permise : la tour vacille. À la deuxième, elle s’écroule !']
  });
}
