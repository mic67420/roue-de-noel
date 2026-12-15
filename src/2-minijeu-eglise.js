/* ============ Mini-jeu « La petite église » (v3.156) : défi du DOUBLE CADEAU pour ALIX ============
   Alix construit une petite église de pierre (modèle fourni par Mic : chapelle grise, grande porte en arc, 3 fenêtres gothiques,
   contreforts, toit d'ardoise, cheminée, clocher carré avec cloche, flèche d'ardoise et croix).
   20 blocs, du bas vers le haut. Chaque bloc glisse au-dessus de sa place (repère vert = bien placé) : on TOUCHE pour le poser.
   Bloc mal posé : il tombe et se brise en petites briques (même moteur de gravats que le clocher), puis on recommence le même
   bloc, SANS LIMITE (aucun cœur, aucun chrono). Les adultes gardent le clocher en briques (mjClocher).
   Moteur de dessin : projection isométrique du clocher (même repère, mêmes boîtes `mjqBox`, pyramides `mjqPyr`, gravats `mjqPhys`). */
const MJE_HOV=.5;                                   // hauteur de vol du bloc qui glisse au-dessus de sa place
const MJE_PIERRE=[[158,160,156],[148,150,148],[166,166,160],[140,144,142],[152,154,150]];
const MJE_ARD=[70,78,94];                           // ardoise
const MJE_OR=[236,196,70];
/* ord = ordre de dessin (du plus loin au plus proche) ; b = boîte [x0,x1,y0,y1,z0,z1] ; k = sorte de bloc */
const MJE_P=[
  {nom:'Le mur de gauche',    k:'box',b:[-1,-.78,0,.6,-1.8,1.0],  c:0,ord:5},
  {nom:'Le mur de droite',    k:'box',b:[.78,1,0,.6,-1.8,1.0],   c:1,ord:2},
  {nom:'Le mur du fond',      k:'box',b:[-.78,.78,0,.6,-1.8,-1.58],c:2,ord:1},
  {nom:'Le mur de devant (1)',k:'box',b:[-1,-.6,0,1.2,.78,1.0],   c:3,ord:9},
  {nom:'Le mur de devant (2)',k:'box',b:[.6,1,0,1.2,.78,1.0],    c:4,ord:9.1},
  {nom:'La base du clocher',  k:'box',b:[-.6,.6,0,.8,1.0,1.9],    c:2,ord:13,f:'porte'},
  {nom:'Les marches',         k:'marches',b:[-.55,.55,0,.22,1.9,2.4],c:1,ord:14},
  {nom:'Le haut du mur de gauche',k:'box',b:[-1,-.78,.6,1.2,-1.8,1.0],c:4,ord:6,f:'fenetres'},
  {nom:'Le haut du mur de droite',k:'box',b:[.78,1,.6,1.2,-1.8,1.0],c:0,ord:4},
  {nom:'Le haut du mur du fond',  k:'box',b:[-.78,.78,.6,1.2,-1.8,-1.58],c:3,ord:3},
  {nom:'Un contrefort',       k:'box',b:[-1.2,-1,0,.9,-.9,-.7],    c:1,ord:7},
  {nom:'Un contrefort',       k:'box',b:[-1.2,-1,0,.9,.1,.3],      c:2,ord:8},
  {nom:'Le toit (droite)',    k:'toitD',b:[0,1.12,1.2,1.9,-1.9,1.1],c:0,ord:10},
  {nom:'Le toit (gauche)',    k:'toitG',b:[-1.12,0,1.2,1.9,-1.9,1.1],c:0,ord:11},
  {nom:'La cheminée',         k:'chem',b:[.4,.65,1.42,2.1,-1.05,-.8],c:0,ord:12},
  {nom:'Le milieu du clocher',k:'box',b:[-.6,.6,.8,1.5,1.0,1.9],  c:4,ord:15,f:'fente'},
  {nom:'Le haut du clocher',  k:'box',b:[-.6,.6,1.5,2.2,1.0,1.9], c:3,ord:16,f:'beffroi'},
  {nom:'La flèche',           k:'fleche',b:[-.7,.7,2.2,3.3,.9,2.0],c:0,ord:18},
  {nom:'La croix',            k:'croix',b:[-.14,.14,3.3,3.8,1.35,1.55],c:0,ord:19}
];
const MJE_ORD=MJE_P.map((p,i)=>i).sort((a,b)=>MJE_P[a].ord-MJE_P[b].ord);

function mjeNew(easy){
  const s={easy:true,ev:[],t:0,D:99999,notimer:true,done:0,N:MJE_P.length,A:1.7,n:0,placed:[],mv:null,hm:new Map(),
    pc:[],dust:[],rings:[],blocks:[],fin:null,col:null,camY:1.1,bell:0,fails:0,perf:0,msgT:0};
  mjeSpawn(s);return s;
}
function mjeCentre(pc,ax){const i=ax==='x'?0:4;return(pc.b[i]+pc.b[i+1])/2}
function mjeTol(pc,ax){const i=ax==='x'?0:4;return Math.max(.22,Math.min(.45,.3*(pc.b[i+1]-pc.b[i])))}
function mjeSpawn(s){
  const pc=MJE_P[s.n],ax=s.n%2?'z':'x',side=Math.random()<.5?-1:1;
  s.mv={ax,off:side*s.A,dir:-side,v:1.19,tol:mjeTol(pc,ax)};
}
/* le bloc se brise en petites briques qui tombent (moteur de gravats du clocher) */
function mjeCasse(s,pc,dx,dz,sg){
  const b=pc.b,N=[1,2,3].map(i=>Math.max(1,Math.min(6,Math.ceil((b[i*2-1]-b[i*2-2])/.34))));
  // N = nombre de briques selon x, y, z
  const nx=Math.max(1,Math.min(6,Math.ceil((b[1]-b[0])/.34))),ny=Math.max(1,Math.min(5,Math.ceil((b[3]-b[2])/.34))),nz=Math.max(1,Math.min(7,Math.ceil((b[5]-b[4])/.34)));
  const w=(b[1]-b[0])/nx,h=(b[3]-b[2])/ny,d=(b[5]-b[4])/nz,j=()=>Math.random()-.5,ax=s.mv?s.mv.ax:'x';
  const base=pc.k==='toitD'||pc.k==='toitG'||pc.k==='fleche'?[MJE_ARD]:pc.k==='cloche'||pc.k==='croix'?[MJE_OR]:MJE_PIERRE;
  for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
    const c=base[((ix*7+iy*3+iz)%base.length)];
    mjqPush(s,{c:[b[0]+(ix+.5)*w+dx,b[2]+(iy+.5)*h+MJE_HOV,b[4]+(iz+.5)*d+dz],
      v:[(ax==='x'?sg*2.4:0)+j()*.5,.4+Math.random()*.6,(ax==='z'?sg*2.4:0)+j()*.5],w:[j()*3,j()*2,j()*3],
      dim:[Math.max(.08,w*.92),Math.max(.08,h*.92),Math.max(.08,d*.92)],col:c,ice:true,kill:true});
  }
}
function mjeDrop(s){
  if(s.done||s.fin||!s.mv)return;
  const m=s.mv,pc=MJE_P[s.n],ax=m.ax,off=m.off;
  if(Math.abs(off)<m.tol){   // bien placé : le bloc se pose pile à sa place
    const parfait=Math.abs(off)<.07;
    s.placed.push(s.n);
    const b=pc.b,top=(pc.k==='box'||pc.k==='marches')?b[3]:b[2];
    for(let ix=Math.floor(b[0]/MJQ_CELL);ix<=Math.floor(b[1]/MJQ_CELL);ix++)for(let iz=Math.floor(b[4]/MJQ_CELL);iz<=Math.floor(b[5]/MJQ_CELL);iz++){const k=ix*8192+iz;if((s.hm.get(k)||0)<top)s.hm.set(k,top)}
    s.ev.push({k:parfait?'parfait':'pose',r:1});
    if(parfait)s.rings.push({t:0,i:s.n});
    s.n++;s.mv=null;
    if(s.n>=s.N){s.fin={t:0,cloche:false};s.ev.push({k:'toit'})}else mjeSpawn(s);
  }else{   // mal placé : il tombe, se casse, et on RECOMMENCE le même bloc (sans limite)
    s.fails++;s.ev.push({k:'rate'});s.msgT=2.2;s.shake=1;
    mjeCasse(s,pc,ax==='x'?off:0,ax==='z'?off:0,off>0?1:-1);
    s.mv=null;mjeSpawn(s);
  }
}
function mjeUpdate(s,dt){
  s.t+=dt;if(s.msgT>0)s.msgT-=dt;if(s.shake>0)s.shake=Math.max(0,s.shake-dt*1.8);
  const m=s.mv;
  if(m){m.off+=m.dir*m.v*dt;if(m.off>s.A){m.off=2*s.A-m.off;m.dir=-1}else if(m.off<-s.A){m.off=-2*s.A-m.off;m.dir=1}}
  mjqPhys(s,dt/2);mjqPhys(s,dt/2);
  for(const d of s.dust){d.t+=dt;d.x+=d.vx*dt;d.z+=d.vz*dt;d.y+=dt*.35}
  s.dust=s.dust.filter(d=>d.t<.9);
  for(const r of s.rings)r.t+=dt;s.rings=s.rings.filter(r=>r.t<.7);
  if(s.fin){
    s.fin.t+=dt;
    if(s.fin.t>.3&&!s.fin.cloche){s.fin.cloche=true;s.ev.push({k:'cloche'})}
    if(s.fin.t>.3)s.bell=Math.sin((s.fin.t-.3)*7)*Math.exp(-(s.fin.t-.3)*.35)*.6;
    if(s.fin.t>5&&!s.done)s.done='win';
  }
}

/* ---------- dessin ---------- */
function mjeCam(s,W,H){
  const ca=Math.cos(MJQ_AZ),sa=Math.sin(MJQ_AZ),cp=Math.cos(MJQ_PI),sp=Math.sin(MJQ_PI),F=H*.19,cx=W*.47,cy=H*.50;
  return(x,y,z)=>{const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y-s.camY,Yc=Y*cp-Z*sp,Zc=Y*sp+Z*cp;return[cx+X*F,cy-Yc*F,MJQ_D-Zc]};
}
const mjeQ=(q,u,v)=>[q[0][0]*(1-u)*(1-v)+q[1][0]*u*(1-v)+q[2][0]*u*v+q[3][0]*(1-u)*v,q[0][1]*(1-u)*(1-v)+q[1][1]*u*(1-v)+q[2][1]*u*v+q[3][1]*(1-u)*v];
/* ouverture en arc brisé (gothique) sur une face : uc/uw = centre et largeur (0..1), v0/vh = bas et hauteur (0..1) */
function mjeArc(g,q,uc,uw,v0,vh,fill,bord,px){
  const vs=v0+vh*.55,h=vh*.45,pts=[mjeQ(q,uc-uw/2,v0),mjeQ(q,uc-uw/2,vs)];
  for(let i=1;i<=8;i++){const t=i/8;pts.push(mjeQ(q,uc-uw/2+uw/2*t,vs+h*Math.pow(t,.62)))}
  for(let i=7;i>=0;i--){const t=i/8;pts.push(mjeQ(q,uc+uw/2-uw/2*t,vs+h*Math.pow(t,.62)))}
  pts.push(mjeQ(q,uc+uw/2,vs),mjeQ(q,uc+uw/2,v0));
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();
  if(typeof fill==='function')fill(pts);else{g.fillStyle=fill;g.fill()}
  g.lineWidth=Math.max(1.2,px*.05);g.strokeStyle=bord||'rgba(230,226,214,.95)';g.stroke();
  return pts;
}
function mjeDessinBloc(g,P,pc,dx,dy,dz,pu,sg,s,tm){
  const b=pc.b,X0=b[0]+dx,X1=b[1]+dx,Y0=b[2]+dy,Y1=b[3]+dy,Z0=b[4]+dz,Z1=b[5]+dz,col=MJE_PIERRE[pc.c%MJE_PIERRE.length],xc=(X0+X1)/2,zc=(Z0+Z1)/2;
  if(pc.k==='box'){
    const o=mjqBox(g,P,X0,X1,Y0,Y1,Z0,Z1,col,{seed:pc.c*5+3}),px=pu*.4;
    if(pc.f==='fenetres'&&o.nx){   // trois fenêtres gothiques éclairées sur la face visible du mur
      for(const zw of[-1.35,-.33,.58]){const u=(zw-b[4])/(b[5]-b[4]),uw=.32/(b[5]-b[4]);
        mjeArc(g,o.nx,u,uw,.14,.78,pts=>{const gr=g.createLinearGradient(0,pts[0][1],0,pts[9][1]);gr.addColorStop(0,'#ff9a3a');gr.addColorStop(1,'#ffe080');g.fillStyle=gr;g.fill()},null,px);
        const a=mjeQ(o.nx,u,.14),c=mjeQ(o.nx,u,.92),e=mjeQ(o.nx,u-uw/2,.45),f=mjeQ(o.nx,u+uw/2,.45);
        g.strokeStyle='rgba(60,36,20,.85)';g.lineWidth=Math.max(1,px*.03);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.moveTo(e[0],e[1]);g.lineTo(f[0],f[1]);g.stroke()}
    }
    if(pc.f==='porte'&&o.pz){   // grande porte de bois en arc brisé
      mjeArc(g,o.pz,.5,.56,0,.9,pts=>{g.fillStyle='#2a1a12';g.fill();},'rgba(226,222,208,.95)',px*1.3);
      const a=mjeQ(o.pz,.5,0),c=mjeQ(o.pz,.5,.88);g.strokeStyle='rgba(120,80,48,.9)';g.lineWidth=Math.max(1,px*.04);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);
      for(const uu of[.36,.64]){const p1=mjeQ(o.pz,uu,0),p2=mjeQ(o.pz,uu,.62);g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1])}g.stroke();
      const h1=mjeQ(o.pz,.46,.32);g.fillStyle='#e8c050';g.beginPath();g.arc(h1[0],h1[1],Math.max(2,px*.07),0,7);g.fill();
    }
    if(pc.f==='fente'){
      if(o.pz)mjeArc(g,o.pz,.5,.14,.25,.5,'#ffd070','rgba(60,40,25,.9)',px);
      if(o.nx)mjeArc(g,o.nx,.5,.16,.25,.5,'#ffd070','rgba(60,40,25,.9)',px);
    }
    if(pc.f==='beffroi'){   // grandes ouvertures en arc, intérieur sombre
      if(o.pz)mjeArc(g,o.pz,.5,.55,.1,.82,'#171020','rgba(226,222,208,.95)',px*1.2);
      if(o.nx)mjeArc(g,o.nx,.5,.5,.1,.82,'#171020','rgba(226,222,208,.95)',px*1.2);
    }
  }else if(pc.k==='marches'){
    const n=3;for(let j=0;j<n;j++){const z0=Z0+(Z1-Z0)*j/n,z1=Z0+(Z1-Z0)*(j+1)/n,hh=(Y1-Y0)*(n-j)/n;mjqBox(g,P,X0,X1,Y0,Y0+hh,z0,z1,col,{seed:30+j})}
  }else if(pc.k==='toitG'||pc.k==='toitD'){
    const L=pc.k==='toitG',xe=L?X0:X1,xr=L?X1:X0,zf=Z1-.1,eav=Y0,fait=Y1;
    // pignon de pierre devant (triangle)
    {const A=P(L?-1+dx:1+dx,eav,zf),B=P(0+dx,eav,zf),C=P(0+dx,fait,zf);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.closePath();g.fillStyle=mjqCol(col,.78);g.fill();g.strokeStyle='rgba(40,25,10,.5)';g.lineWidth=Math.max(1,pu*.012);g.stroke()}
    const a=P(xe,eav,Z0),bb=P(xe,eav,Z1),c=P(xr,fait,Z1),d=P(xr,fait,Z0),nr=L?[-.55,.84,0]:[.55,.84,0],lum=.5+.5*Math.max(0,nr[0]*MJQ_L[0]+nr[1]*MJQ_L[1]+nr[2]*MJQ_L[2]);
    g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(bb[0],bb[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fillStyle=mjqCol(MJE_ARD,lum);g.fill();
    g.strokeStyle='rgba(20,24,34,.45)';g.lineWidth=Math.max(.8,pu*.01);g.beginPath();
    for(let r=1;r<8;r++){const t=r/8,p1=[a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t],p2=[bb[0]+(c[0]-bb[0])*t,bb[1]+(c[1]-bb[1])*t];g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1])}g.stroke();
    g.strokeStyle='rgba(30,20,14,.7)';g.lineWidth=Math.max(1,pu*.02);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(bb[0],bb[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.stroke();
    g.strokeStyle='rgba(245,248,255,.9)';g.lineWidth=Math.max(2,pu*.05);g.beginPath();g.moveTo(d[0],d[1]);g.lineTo(c[0],c[1]);g.stroke();   // neige sur le faîtage
  }else if(pc.k==='chem'){
    mjqBox(g,P,X0,X1,Y0,Y1,Z0,Z1,[150,72,56],{brique:MJQ_MORT});
    mjqBox(g,P,X0-.03,X1+.03,Y1,Y1+.06,Z0-.03,Z1+.03,[240,244,252],{plat:true});
  }else if(pc.k==='fleche'){
    mjqPyr(g,P,[[X0,Y0,Z1],[X1,Y0,Z1],[X1,Y0,Z0],[X0,Y0,Z0]],[xc,Y1,zc],MJE_ARD,{assises:8,px:pu});
  }else if(pc.k==='croix'){
    const dor=[255,214,90];
    mjqBox(g,P,xc-.035,xc+.035,Y0,Y1,zc-.035,zc+.035,dor,{plat:true});
    mjqBox(g,P,xc-.14,xc+.14,Y0+(Y1-Y0)*.58,Y0+(Y1-Y0)*.58+.07,zc-.035,zc+.035,dor,{plat:true});
  }
}
function mjeSapin(g,P,x,z,r,pu){
  const t=P(x,0,z);g.fillStyle='rgba(15,20,50,.25)';g.beginPath();g.ellipse(t[0],t[1],r*pu*.8,r*pu*.3,0,0,7);g.fill();
  mjqBox(g,P,x-.05,x+.05,0,.25,z-.05,z+.05,[96,64,40],{plat:true});
  for(let i=0;i<3;i++){const y=.18+i*.42,rr=r*(1-i*.27);mjqPyr(g,P,[[x-rr,y,z+rr],[x+rr,y,z+rr],[x+rr,y,z-rr],[x-rr,y,z-rr]],[x,y+.7,z],[34,98,62],{assises:2,px:pu*.5})}
  const c=P(x,.18+2*.42+.7,z);g.fillStyle='rgba(250,252,255,.9)';g.beginPath();g.arc(c[0],c[1],pu*.05,0,7);g.fill();
}
const MJE_SAP=[[2.5,-2.2,.55],[3.3,-.7,.5],[1.4,-3.1,.6],[3.5,.9,.45],[-.4,-3.3,.55],[-2.9,-1.9,.5],[-3.4,-.6,.45]];

/* ---------- sols (propositions) ---------- */
function mjeSoft(g,P,x,z,rx,rz,col,a,y){const c=P(x,y||0,z),e=P(x+rx,y||0,z),f=P(x,y||0,z+rz),R=Math.hypot(e[0]-c[0],e[1]-c[1]),R2=Math.hypot(f[0]-c[0],f[1]-c[1]);
  g.save();g.translate(c[0],c[1]);g.scale(1,R2/Math.max(1,R));const gr=g.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,R,0,7);g.fill();g.restore()}
function mjeSol(g,P,W,H){
  const mix=(x,z,k)=>mjeHashE(x*7+z*13+k);
  const c=P(0,0,.3),gr=g.createRadialGradient(c[0],c[1],H*.1,c[0],c[1],H*.95);gr.addColorStop(0,'#f2f6fc');gr.addColorStop(.55,'#d5e0f2');gr.addColorStop(1,'#a9b9d8');
  g.fillStyle=gr;g.fillRect(-20,-20,W+40,H+40);
  for(let i=0;i<18;i++){const x=(mix(i,3,1)-.5)*12,z=(mix(i,4,1)-.5)*12;mjeSoft(g,P,x,z,1.1+mix(i,5,1),.6+mix(i,6,1)*.5,'255,255,255',.7);mjeSoft(g,P,x+.35,z+.25,1,.5,'150,168,205',.28)}
  mjeSoft(g,P,-.05,.3,2.2,3.2,'20,28,70',.42);
  for(const[x,z,r]of MJE_SAP)mjeSoft(g,P,x+.12,z+.1,r*1.5,r*1.2,'20,28,70',.4);
  for(let i=0;i<9;i++){const z=2.7+i*.55,x=(i%2?.2:-.2)+Math.sin(i)*.12;mjeSoft(g,P,x,z,.17,.1,'120,138,180',.7)}
}
function mjeHashE(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function mjeDraw(g,s,W,H,tm){
  const P=mjeCam(s,W,H),u=H/720,pu=Math.abs(P(1,0,0)[0]-P(0,0,0)[0])*1.4,sgv=Math.sign(mjqArea4([P(0,1,1),P(1,1,1),P(1,1,0),P(0,1,0)]));
  g.save();
  if(s.shake>0){const a=H*.03*s.shake*s.shake;g.translate(Math.sin(tm*53)*a,Math.cos(tm*61)*a*.8);g.rotate(Math.sin(tm*47)*.012*s.shake)}
  mjqSky(g,s,W,H,tm);
  mjeSol(g,P,W,H);
  for(const[x,z,r]of MJE_SAP.slice().sort((a,b)=>(a[1]-a[0])-(b[1]-b[0])))mjeSapin(g,P,x,z,r,pu);
  // ombre de l'église
  {const q=[[-1.2,-1.9],[1.1,-1.9],[1.1,2.5],[-1.2,2.5]].map(([x,z])=>P(x,0,z));g.beginPath();q.forEach((c,i)=>i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]));g.closePath();g.fillStyle='rgba(15,20,50,.28)';g.fill()}
  // sol intérieur sombre (visible tant que le toit n'est pas posé)
  if(s.placed.length){const q=[[-.8,-1.6],[.8,-1.6],[.8,1],[-.8,1]].map(([x,z])=>P(x,.02,z));g.beginPath();q.forEach((c,i)=>i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]));g.closePath();g.fillStyle='#4a3a30';g.fill()}
  // blocs posés, du plus loin au plus proche
  const pl=new Set(s.placed);
  for(const i of MJE_ORD)if(pl.has(i))mjeDessinBloc(g,P,MJE_P[i],0,0,0,pu,sgv,s,tm);
  // anneaux dorés des poses parfaites
  for(const r of s.rings){const b=MJE_P[r.i].b,k=r.t/.7,e=1+k*.4,y=b[3],cx=(b[0]+b[1])/2,cz=(b[4]+b[5])/2,hw=(b[1]-b[0])/2*e,hd=(b[5]-b[4])/2*e;
    const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>P(cx+sx*hw,y,cz+sz*hd));g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.strokeStyle=`rgba(255,226,120,${1-k})`;g.lineWidth=6*u*(1-k)+1;g.stroke()}
  // bloc qui glisse + repère de sa place
  let tol=0,off=0;
  if(s.mv){
    const m=s.mv,pc=MJE_P[s.n],b=pc.b,ax=m.ax,dx=ax==='x'?m.off:0,dz=ax==='z'?m.off:0;off=Math.abs(m.off);tol=m.tol;
    const ok=off<tol,pulse=.5+.5*Math.sin(tm*8),rc=ok?[90,255,140]:off<tol*2?[255,200,60]:[255,120,70];
    const rect=(x0,x1,z0,z1,y)=>[P(x0,y,z1),P(x1,y,z1),P(x1,y,z0),P(x0,y,z0)],poly=q=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
    poly(rect(b[0],b[1],b[4],b[5],b[2]+.004));
    g.fillStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},${ok?.45+.2*pulse:.30})`;g.fill();g.setLineDash([9*u,7*u]);g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.95)`;g.lineWidth=(ok?5:3)*u;g.stroke();g.setLineDash([]);
    g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.5)`;g.lineWidth=2*u;g.beginPath();
    for(const[x,z]of[[b[0],b[5]],[b[1],b[5]],[b[1],b[4]],[b[0],b[4]]]){const a=P(x+dx,b[2]+.004,z+dz),c=P(x+dx,b[2]+MJE_HOV,z+dz);g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1])}g.stroke();
    mjeDessinBloc(g,P,pc,dx,MJE_HOV,dz,pu,sgv,s,tm);
    // jauge en bas
    const gw=300*u,gx=W/2,gy=H-34*u,sc=gw/2/s.A,ofs=Math.max(-s.A,Math.min(s.A,m.off));
    g.fillStyle='rgba(10,14,40,.62)';g.beginPath();if(g.roundRect)g.roundRect(gx-gw/2-8*u,gy-14*u,gw+16*u,28*u,14*u);else g.rect(gx-gw/2,gy-14*u,gw,28*u);g.fill();
    g.fillStyle='rgba(90,255,140,.75)';g.fillRect(gx-tol*sc,gy-8*u,tol*2*sc,16*u);
    g.fillStyle='rgba(255,255,255,.9)';g.fillRect(gx-1.5*u,gy-12*u,3*u,24*u);
    g.fillStyle=`rgb(${rc[0]},${rc[1]},${rc[2]})`;g.strokeStyle='#fff';g.lineWidth=2.5*u;g.beginPath();g.arc(gx+ofs*sc,gy,10*u,0,7);g.fill();g.stroke();
    if(ok){g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='bottom';g.lineWidth=4*u;g.strokeStyle='#0a1240';g.strokeText('TOUCHE !',gx,gy-20*u);g.fillStyle='#8bff9c';g.fillText('TOUCHE !',gx,gy-20*u)}
  }
  // briques qui tombent
  for(const p of s.pc){const h=p.c[1];if(h>5)continue;const q=P(p.c[0],0,p.c[2]),r=Math.max(p.dim[0],p.dim[2])*pu*.6;g.fillStyle=`rgba(20,25,50,${.30*(1-Math.min(1,h/5))})`;g.beginPath();g.ellipse(q[0],q[1],r,r*.35,0,0,7);g.fill()}
  const lib=s.pc.map(p=>({p,z:P(p.c[0],p.c[1],p.c[2])[2]})).sort((a,b)=>b.z-a.z);
  for(const e of lib){const q=P(e.p.c[0],e.p.c[1],e.p.c[2]);if(q[1]>H+400)continue;mjqPiece(g,P,e.p,sgv)}
  for(const d of s.dust){const q=P(d.x,d.y,d.z),k=d.t/.9;g.fillStyle=`rgba(236,240,250,${.5*(1-k)})`;g.beginPath();g.arc(q[0],q[1],(.10+.5*k)*pu*.7,0,7);g.fill()}
  g.fillStyle='#fff';for(let i=0;i<40;i++){const x=(mjqHash(i,9)*W+Math.sin(tm*.7+i)*14+W)%W,y=(mjqHash(i,8)*H+tm*(30+mjqHash(i,7)*40))%H;g.globalAlpha=.25+.45*mjqHash(i,6);g.beginPath();g.arc(x,y,1+mjqHash(i,5)*1.8,0,7);g.fill()}
  g.globalAlpha=1;g.restore();
  const say=(t,y,col,sz)=>{g.save();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*sz}px Georgia,serif`;g.lineWidth=H*sz*.16;g.strokeStyle='#0a1240';g.strokeText(t,W/2,y);g.fillStyle=col;g.fillText(t,W/2,y);g.restore()};
  if(s.n===0&&s.fails===0&&!s.fin&&s.t<9)say('TOUCHE quand le bloc est au-dessus de sa place !',H*.1,'#fff',.045);
  else if(s.msgT>0&&!s.fin)say('Oups ! Le bloc est cassé… Réessaie !',H*.1,'#ffd27a',.05);
  if(s.fin&&s.fin.t>.6)say('Bravo ! L’église est finie !',H*.1,'#ffe27a',.055);
}
function mjeHud(g,s,W,H,me,tm){
  const u=H/720;
  mjHudNom(g,PLAYERS[me],W,H);
  mjHudBarre(g,s,W,H,s.n/s.N,null,0,false);
  mjHudPastille(g,W,H,190*u,'Bloc '+Math.min(s.n+1,s.N)+' / '+s.N,null);
  if(s.mv)mjHudPastille(g,W,H,252*u,MJE_P[s.n].nom,null);
}
function mjEglise(me){
  return mjRunner(me,{
    son:{pose:[['ob_knock',.55,.9],['thud_snow',.9,.5,.02]],parfait:[['chime',1.1,.7],['ob_knock',.5,.7]],rate:[['ob_break',.8,.8],['thud_snow',.7,.7,.1]],
      toit:[['whoosh_swipe',.8,.7],['ob_slam',.7,.5,.4]],cloche:[['cloche_volee',1,1]],choc:[['ob_knock',.45,.55],['thud_snow',.8,.5]]},
    nouveau:mjeNew,maj:mjeUpdate,dessin:mjeDraw,hud:mjeHud,
    tap:s=>mjeDrop(s),clavier:s=>mjeDrop(s),
    intro:['La petite église !','Touche l’écran quand le bloc est au-dessus de sa place (le repère devient vert)','Si le bloc tombe, ce n’est pas grave : tu peux recommencer autant de fois que tu veux !']
  });
}
