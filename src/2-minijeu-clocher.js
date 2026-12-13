/* ============ Mini-jeu « Le clocher » (v3.109, refait v3.110) : défi du DOUBLE CADEAU ============
   On construit le clocher d'une église en empilant des pierres. Chaque pierre glisse (alternativement de gauche à droite, puis d'avant en arrière) :
   on TOUCHE pour la poser. Ce qui dépasse de la pierre du dessous tombe ; si rien ne repose dessus, la tour bascule et S'ÉCROULE (corps rigides).
   Un repère (ombre colorée sur le dessus de la tour + jauge en bas) dit si la pierre est bien alignée. Vitesse CONSTANTE (adultes comme Alix).
   Arrivée : corniche, 4 pinacles, flèche octogonale à lucarnes, croix dorée, cloche. Tout est dessiné en 3D par le code (aucune image).
   Adultes : 15 étages. Alix : 8 étages, lent, la tour ne s'écroule jamais (la pierre se pose droite si on est à peu près au-dessus, sinon elle tombe et on recommence). */
const MJQ_BH=.34;                               // hauteur d'une pierre (largeur du socle = 1)
const MJQ_AZ=-.62,MJQ_PI=.27,MJQ_D=8;           // caméra : rotation autour de la tour, inclinaison, distance
const MJQ_HOV=.16;                              // la pierre qui glisse flotte un peu au-dessus de la tour (on voit alors son ombre)
const MJQ_L=[-.45,.8,.55];
const MJQ_STONE=[[206,188,160],[196,178,152],[214,196,166],[190,174,150],[202,184,158]];
function mjqV(s){return s.easy?.95:2.5}         // vitesse de glissement (unités/s) : CONSTANTE
const mjqHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
/* ---------- petite algèbre 3×3 (corps rigides) ---------- */
function mjqRod(a,th){const c=Math.cos(th),s=Math.sin(th),t=1-c,x=a[0],y=a[1],z=a[2];
  return[t*x*x+c,t*x*y-s*z,t*x*z+s*y, t*x*y+s*z,t*y*y+c,t*y*z-s*x, t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
function mjqMul(A,B){const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return r}

function mjqNew(easy){
  const s={easy,ev:[],t:0,D:99999,notimer:true,done:0,N:easy?8:15,A:easy?1.3:1.5,
    blocks:[{x:0,z:0,w:1,d:1,seed:7}],n:0,perf:0,pc:[],dust:[],rings:[],fin:null,col:null,camY:MJQ_BH,bell:0};
  mjqSpawn(s);return s;
}
function mjqSpawn(s){
  const top=s.blocks[s.blocks.length-1],ax=s.n%2?'z':'x',side=Math.random()<.5?-1:1;
  s.mv={ax,pos:side*s.A,dir:-side,w:top.w,d:top.d,v:mjqV(s)};
}
function mjqNewPc(s,cx,cy,cz,w,h,d,vx,vz,rgb,fen){
  const ax=[vz,0,-vx];   // la pierre bascule du côté où elle part
  s.pc.push({c:[cx,cy,cz],v:[vx,0,vz],R:[1,0,0,0,1,0,0,0,1],w:[ax[0]*2.2+(Math.random()-.5)*1.5,(Math.random()-.5)*1.2,ax[2]*2.2+(Math.random()-.5)*1.5],
    dim:[w,h,d],col:rgb,seed:Math.random()*99,rest:false,hit:0,fen:!!fen});
  if(s.pc.length>70)s.pc.splice(0,s.pc.length-70);
}
function mjqDrop(s){
  if(s.done||s.fin||s.col||!s.mv)return;
  const m=s.mv,ax=m.ax,top=s.blocks[s.blocks.length-1],hk=ax==='x'?'w':'d';
  const c=top[ax],cw=top[hk],mw=m[hk],p=m.pos,off=Math.abs(p-c);
  const lo=Math.max(p-mw/2,c-cw/2),hi=Math.min(p+mw/2,c+cw/2),ov=hi-lo,y=s.blocks.length*MJQ_BH;
  const tol=s.easy?.30*cw:.05;
  const nb={x:top.x,z:top.z,w:top.w,d:top.d,seed:Math.random()*99};
  const cutPc=(a,b)=>{   // morceau qui dépasse, de a à b sur l'axe
    const mid=(a+b)/2,len=b-a,sg=mid>c?1:-1,rgb=[190,172,146];
    if(ax==='x')mjqNewPc(s,mid,y+MJQ_BH/2,top.z,len,MJQ_BH,m.d,sg*.7,0,rgb);else mjqNewPc(s,top.x,y+MJQ_BH/2,mid,m.w,MJQ_BH,len,0,sg*.7,rgb);
  };
  let kind='pose';
  if(off<tol){
    kind='parfait';s.perf++;
    if(!s.easy&&s.perf>=3&&nb[hk]<1)nb[hk]=Math.min(1,nb[hk]+.05);   // série de poses parfaites : la pierre regagne un peu de largeur
  }else if(s.easy){
    if(ov<=cw*.35){   // trop loin : la pierre tombe, on recommence (Alix ne perd jamais)
      s.ev.push({k:'rate'});
      const sg=p>c?1:-1;
      if(ax==='x')mjqNewPc(s,p,y+MJQ_BH/2,top.z,m.w,MJQ_BH,m.d,sg*.8,0,[236,214,160]);else mjqNewPc(s,top.x,y+MJQ_BH/2,p,m.w,MJQ_BH,m.d,0,sg*.8,[236,214,160]);
      s.mv=null;mjqSpawn(s);return;
    }
  }else if(ov>.07){
    nb[ax]=(lo+hi)/2;nb[hk]=ov;s.perf=0;
    if(p>c)cutPc(hi,p+mw/2);else cutPc(p-mw/2,lo);
  }else{   // plus rien ne repose sur la tour : la pierre tombe et la tour bascule
    mjqCollapse(s,m,c);return;
  }
  if(kind==='parfait'){s.ev.push({k:'parfait',r:1+Math.min(s.perf,8)*.06});s.rings.push({t:0,i:s.blocks.length})}
  else s.ev.push({k:'pose'});
  s.blocks.push(nb);s.n++;s.mv=null;
  if(s.n>=s.N){s.fin={t:0,cloche:false};s.ev.push({k:'toit'})}else mjqSpawn(s);
}
/* ---------- l'écroulement ---------- */
function mjqCollapse(s,m,c){
  const ax=m.ax,sg=m.pos>c?1:-1,y=s.blocks.length*MJQ_BH,top=s.blocks[s.blocks.length-1];
  // la pierre ratée tombe dans le vide
  if(ax==='x')mjqNewPc(s,m.pos,y+MJQ_BH/2+MJQ_HOV,top.z,m.w,MJQ_BH,m.d,m.dir*m.v*.5,0,[236,214,160]);
  else mjqNewPc(s,top.x,y+MJQ_BH/2+MJQ_HOV,m.pos,m.w,MJQ_BH,m.d,0,m.dir*m.v*.5,[236,214,160]);
  s.mv=null;
  const d=ax==='x'?[sg,0,0]:[0,0,sg],b0=s.blocks[0];
  const pivot=[b0.x+d[0]*b0.w/2,0,b0.z+d[2]*b0.d/2];
  const a=[d[2],0,-d[0]];   // axe = haut × direction de chute
  s.col={t:0,phase:0,th:0,a,pivot,d,top:y,tw:s.blocks.map((b,i)=>({c0:[b.x,(i+.5)*MJQ_BH,b.z],c:[b.x,(i+.5)*MJQ_BH,b.z],R:[1,0,0,0,1,0,0,0,1],dim:[b.w,MJQ_BH,b.d],col:MJQ_STONE[(b.seed|0)%5],seed:b.seed*7+i,fen:i>0}))};
  s.ev.push({k:'crac'});
}
function mjqColStep(s,dt){
  const K=s.col;K.t+=dt;
  if(K.phase===0){
    const al=1.9,t0=.35;
    K.th=K.t<t0?0:.5*al*(K.t-t0)*(K.t-t0);
    const sh=Math.min(1,K.t/.3)*(K.t<t0?1:.4)*.010*Math.sin(K.t*70);   // la tour tremble avant de céder
    const R=mjqRod(K.a,K.th+sh);
    for(const p of K.tw){const r=[p.c0[0]-K.pivot[0],p.c0[1]-K.pivot[1],p.c0[2]-K.pivot[2]];
      p.c=[K.pivot[0]+R[0]*r[0]+R[1]*r[1]+R[2]*r[2],K.pivot[1]+R[3]*r[0]+R[4]*r[1]+R[5]*r[2],K.pivot[2]+R[6]*r[0]+R[7]*r[1]+R[8]*r[2]];p.R=R}
    if(K.th>=.42){   // rupture : chaque pierre part avec la vitesse de son point dans la rotation
      K.phase=1;K.trel=K.t;const td=al*(K.t-t0),w=[K.a[0]*td,0,K.a[2]*td];
      for(const p of K.tw){const r=[p.c[0]-K.pivot[0],p.c[1]-K.pivot[1],p.c[2]-K.pivot[2]],j=()=>(Math.random()-.5);
        s.pc.push({c:p.c.slice(),v:[w[1]*r[2]-w[2]*r[1]+j()*.8,w[2]*r[0]-w[0]*r[2],w[0]*r[1]-w[1]*r[0]+j()*.8],R:p.R,
          w:[w[0]+j()*1.6,j()*1.6,w[2]+j()*1.6],dim:p.dim,col:p.col,seed:p.seed,rest:false,hit:0,fen:p.fen})}
      K.tw=[];s.ev.push({k:'effondre'});
    }
  }
  if(K.t>4.4&&!s.done)s.done='lose';
}
function mjqPhys(s,dt){
  for(const p of s.pc){
    if(p.rest)continue;
    p.hit-=dt;
    p.v[1]-=11*dt;
    for(let i=0;i<3;i++)p.c[i]+=p.v[i]*dt;
    const wm=Math.hypot(p.w[0],p.w[1],p.w[2]);
    if(wm>1e-4)p.R=mjqMul(mjqRod([p.w[0]/wm,p.w[1]/wm,p.w[2]/wm],wm*dt),p.R);
    const R=p.R,hx=p.dim[0]/2,hy=p.dim[1]/2,hz=p.dim[2]/2,low=p.c[1]-(Math.abs(R[3])*hx+Math.abs(R[4])*hy+Math.abs(R[5])*hz);
    if(low<0){
      p.c[1]-=low;const vy=p.v[1];
      if(vy<0){
        if(vy<-1.6&&p.hit<=0){p.hit=.12;s.ev.push({k:'choc',r:.75+Math.random()*.5});for(let i=0;i<3;i++)s.dust.push({x:p.c[0]+(Math.random()-.5)*.4,y:.04,z:p.c[2]+(Math.random()-.5)*.4,t:0,vx:(Math.random()-.5)*.6,vz:(Math.random()-.5)*.6})}
        p.v[1]=Math.abs(vy)>.8?-vy*.28:0;
      }
      const fr=Math.max(0,1-7*dt),dm=Math.max(0,1-5*dt);
      p.v[0]*=fr;p.v[2]*=fr;p.w[0]*=dm;p.w[1]*=dm;p.w[2]*=dm;
      // la pierre finit à plat : la face la plus basse est ramenée vers le sol
      const cols=[[R[0],R[3],R[6]],[R[1],R[4],R[7]],[R[2],R[5],R[8]]];const bi=1;   // les pierres finissent couchées à plat (leur petite hauteur vers le haut)
      const sgn=cols[bi][1]>0?-1:1,ax=[cols[bi][0]*sgn,cols[bi][1]*sgn,cols[bi][2]*sgn],ang=Math.acos(Math.min(1,-ax[1])),ar=[ax[2],0,-ax[0]],al=Math.hypot(ar[0],ar[2]);
      if(ang>.01&&al>1e-4){p.w[0]+=ar[0]/al*ang*14*dt;p.w[2]+=ar[2]/al*ang*14*dt}
      if(Math.hypot(p.v[0],p.v[1],p.v[2])<.08&&Math.hypot(p.w[0],p.w[1],p.w[2])<.12&&ang<.04){p.rest=true;p.v=[0,0,0];p.w=[0,0,0]}
    }
  }
}
function mjqUpdate(s,dt){
  s.t+=dt;
  const m=s.mv;
  if(m){m.pos+=m.dir*m.v*dt;if(m.pos>s.A){m.pos=2*s.A-m.pos;m.dir=-1}else if(m.pos<-s.A){m.pos=-2*s.A-m.pos;m.dir=1}}
  if(s.col)mjqColStep(s,dt);
  mjqPhys(s,dt/2);mjqPhys(s,dt/2);
  for(const d of s.dust){d.t+=dt;d.x+=d.vx*dt;d.z+=d.vz*dt;d.y+=dt*.35}
  s.dust=s.dust.filter(d=>d.t<.9);
  for(const r of s.rings)r.t+=dt;s.rings=s.rings.filter(r=>r.t<.7);
  let tgt=s.blocks.length*MJQ_BH;
  if(s.fin)tgt+=Math.min(1.45,s.fin.t*.9);
  if(s.col)tgt=s.col.phase===0?Math.max(.9,s.col.top*.6):.9;
  s.camY+=(tgt-s.camY)*Math.min(1,dt*(s.col?2.2:3.2));
  if(s.fin){
    s.fin.t+=dt;
    if(s.fin.t>2.1&&!s.fin.cloche){s.fin.cloche=true;s.ev.push({k:'cloche'})}
    if(s.fin.t>2.1){s.bell=Math.sin((s.fin.t-2.1)*7)*Math.exp(-(s.fin.t-2.1)*.55)*.55}
    if(s.fin.t>5.2&&!s.done)s.done='win';
  }
}

/* ---------- dessin 3D ---------- */
function mjqCam(s,W,H){
  const u=H/720,ca=Math.cos(MJQ_AZ),sa=Math.sin(MJQ_AZ),cp=Math.cos(MJQ_PI),sp=Math.sin(MJQ_PI),F=H*.27*MJQ_D,cx=(W-262*u)/2,cy=H*.64;
  return(x,y,z)=>{const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y-s.camY,Yc=Y*cp-Z*sp,Zc=Y*sp+Z*cp,f=F/(MJQ_D-Zc);return[cx+X*f,cy-Yc*f,MJQ_D-Zc]};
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
  g.strokeStyle='rgba(40,25,10,.55)';g.lineWidth=Math.max(1,(o&&o.px||40)*.016);g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();g.stroke();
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
    mjqFace(g,q,rgb,o.k?o.k*lum:lum,k==='top'?{px:sc}:{pierres:true,larg:WID[k],seed:(o.seed||1)+(k==='px'?3:k==='nx'?5:k==='nz'?7:0),fenetre:o.fenetre,px:sc});
    out[k]=q;
  }
  return out;
}
function mjqPiece(g,P,p,sg){
  const R=p.R,c=p.c;
  return mjqBox(g,P,-p.dim[0]/2,p.dim[0]/2,-p.dim[1]/2,p.dim[1]/2,-p.dim[2]/2,p.dim[2]/2,p.col,{seed:p.seed,fenetre:p.fen,sg,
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
  poly([c,e,r2,r1],'#e9eef7');poly([a,b,r2,r1],'#f6f9ff');
  g.strokeStyle='rgba(60,70,110,.5)';g.lineWidth=1;g.beginPath();g.moveTo(r1[0],r1[1]);g.lineTo(r2[0],r2[1]);g.stroke();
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
  // sol enneigé : tout ce qui est sous la ligne d'horizon
  {const F=H*.27*MJQ_D,yh=H*.64-F*Math.tan(MJQ_PI);
   const gr=g.createLinearGradient(0,yh,0,yh+H*.6);gr.addColorStop(0,'#5f6f9c');gr.addColorStop(.5,'#a9b8dc');gr.addColorStop(1,'#e4ebfb');g.fillStyle=gr;g.fillRect(0,Math.max(0,yh),W,H);
   if(yh>-4){const bd=g.createLinearGradient(0,yh-H*.06,0,yh+4);bd.addColorStop(0,'rgba(255,170,130,0)');bd.addColorStop(1,'rgba(255,200,160,.55)');g.fillStyle=bd;g.fillRect(0,yh-H*.06,W,H*.06+4)}}
  // village et nef de l'église, derrière la tour
  const hs=[[-5.2,-6,1.1,1.1,.8,[186,98,78]],[-3.6,-7.5,1.3,1.1,1,[120,140,176]],[3.8,-6.5,1.2,1.2,.9,[176,150,92]],[5.6,-4.2,1.1,1.0,.8,[150,120,100]],[-7,-3.5,1.2,1,.85,[170,110,90]],[7.2,-8,1.4,1.2,1,[110,150,130]],[0,-9,1.5,1.2,1.1,[190,120,90]]];
  for(let i=0;i<hs.length;i++)mjqMaison(g,P,hs[i][0],hs[i][1],hs[i][2],hs[i][3],hs[i][4],hs[i][5],i+3);
  mjqBox(g,P,-4.6,-2.0,0,1.2,-5.2,-2.4,[200,184,158],{seed:21,fenetre:true});
  {const x0=-4.7,x1=-1.9,z0=-5.3,z1=-2.3,y=1.2,ry=2.0,a=P(x0,y,z1),b=P(x1,y,z1),c=P(x0,y,z0),e=P(x1,y,z0),r1=P(x0,ry,(z0+z1)/2),r2=P(x1,ry,(z0+z1)/2);
   const poly=(pts,col2)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col2;g.fill()};
   poly([c,e,r2,r1],'#6a3a34');poly([a,b,r2,r1],'#8a4a40');g.strokeStyle='rgba(30,10,10,.5)';g.lineWidth=1;g.stroke()}
  // ombres des pierres au sol
  const pcs=col&&col.phase===0?s.pc.concat(col.tw):s.pc;
  for(const p of pcs){const h=p.c[1];if(h>5)continue;const q=P(p.c[0],0,p.c[2]),r=Math.max(p.dim[0],p.dim[2])*pu*.6;
    g.fillStyle=`rgba(20,25,50,${.30*(1-Math.min(1,h/5))})`;g.beginPath();g.ellipse(q[0],q[1],r,r*.35,0,0,7);g.fill()}
  // la tour (ou, pendant le début de l'écroulement, ses pierres qui s'inclinent)
  if(!col){
    for(let i=0;i<bl.length;i++){
      const b=bl[i],y0=i*MJQ_BH,rgb=MJQ_STONE[(b.seed|0)%5];
      mjqBox(g,P,b.x-b.w/2,b.x+b.w/2,y0,y0+MJQ_BH,b.z-b.d/2,b.z+b.d/2,rgb,{seed:(b.seed*7|0)+i,fenetre:i>0});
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
    if(s.fin.t>1.9){   // la cloche, dans une ouverture en arc de l'étage du haut
      const q0=P(top.x-top.w/2,y-MJQ_BH,top.z+top.d/2),q1=P(top.x+top.w/2,y-MJQ_BH,top.z+top.d/2),q2=P(top.x+top.w/2,y,top.z+top.d/2),q3=P(top.x-top.w/2,y,top.z+top.d/2);
      const Q=(uu,v)=>[q0[0]*(1-uu)*(1-v)+q1[0]*uu*(1-v)+q2[0]*uu*v+q3[0]*(1-uu)*v,q0[1]*(1-uu)*(1-v)+q1[1]*uu*(1-v)+q2[1]*uu*v+q3[1]*(1-uu)*v];
      const c0=Q(.5,.62),sz=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]);
      g.save();g.translate(c0[0],c0[1]);g.rotate(s.bell);
      const w=sz*.20,hh=sz*.26,gr=g.createLinearGradient(-w,0,w,0);gr.addColorStop(0,'#a8741a');gr.addColorStop(.45,'#ffe27a');gr.addColorStop(1,'#9a6410');
      g.fillStyle=gr;g.beginPath();g.moveTo(-w*.35,0);g.bezierCurveTo(-w*.4,hh*.5,-w,hh*.7,-w*1.1,hh);g.lineTo(w*1.1,hh);g.bezierCurveTo(w,hh*.7,w*.4,hh*.5,w*.35,0);g.closePath();g.fill();
      g.strokeStyle='#5a3a08';g.lineWidth=Math.max(1,2*u);g.stroke();g.fillStyle='#5a3a08';g.beginPath();g.arc(0,hh+w*.15,w*.22,0,7);g.fill();g.restore();
      if(s.fin.t>2.1&&s.fin.t<3.4){g.strokeStyle=`rgba(255,240,170,${1-(s.fin.t-2.1)/1.3})`;g.lineWidth=4*u;for(let i=1;i<=3;i++){g.beginPath();g.arc(c0[0],c0[1],sz*(.15+(s.fin.t-2.1)*.35*i),0,7);g.stroke()}}
    }
  }
  // repère d'alignement : cible (dessus de la tour) + ombre colorée de la pierre qui glisse + jauge en bas
  if(s.mv){
    const m=s.mv,top=bl[bl.length-1],y0=bl.length*MJQ_BH,ax=m.ax,hk=ax==='x'?'w':'d',cx=ax==='x'?m.pos:top.x,cz=ax==='z'?m.pos:top.z;
    const off=Math.abs(m.pos-top[ax]),tol=s.easy?.30*top[hk]:.05,rc=mjqRepere(off,tol,top[hk]),pulse=.5+.5*Math.sin(tm*8);
    const rect=(x0,x1,z0,z1,y)=>[P(x0,y,z1),P(x1,y,z1),P(x1,y,z0),P(x0,y,z0)];
    const poly=q=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
    poly(rect(top.x-top.w/2,top.x+top.w/2,top.z-top.d/2,top.z+top.d/2,y0+.004));
    g.setLineDash([9*u,7*u]);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3*u;g.stroke();g.setLineDash([]);
    poly(rect(cx-m.w/2,cx+m.w/2,cz-m.d/2,cz+m.d/2,y0+.006));
    g.fillStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},${off<tol?.42+.2*pulse:.34})`;g.fill();g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.95)`;g.lineWidth=(off<tol?5:3)*u;g.stroke();
    g.strokeStyle=`rgba(${rc[0]},${rc[1]},${rc[2]},.55)`;g.lineWidth=2*u;g.beginPath();   // fils verticaux de la pierre à son ombre
    for(const[sx,sz]of[[-1,1],[1,1],[1,-1],[-1,-1]]){const a=P(cx+sx*m.w/2,y0+.006,cz+sz*m.d/2),b=P(cx+sx*m.w/2,y0+MJQ_HOV,cz+sz*m.d/2);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
    mjqBox(g,P,cx-m.w/2,cx+m.w/2,y0+MJQ_HOV,y0+MJQ_HOV+MJQ_BH,cz-m.d/2,cz+m.d/2,[236,214,160],{seed:bl.length*5+2,fenetre:true,k:1.04});
    const gw=300*u,gx=(W-262*u)/2,gy=H-34*u,sc=gw/2/1.6,ofs=Math.max(-1.6,Math.min(1.6,m.pos-top[ax]));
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
  if(s.n===0&&!s.fin&&!col&&s.t<9){g.save();g.globalAlpha=.8+.2*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.045}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a1240';const t='TOUCHE quand le repère est VERT !';g.strokeText(t,(W-262*u)/2,H*.1);g.fillStyle='#fff';g.fillText(t,(W-262*u)/2,H*.1);g.restore()}
}
function mjqHud(g,s,W,H,me,tm){
  const u=H/720;
  mjHudNom(g,PLAYERS[me],W,H);
  mjHudBarre(g,s,W,H,s.n/s.N,null,0,false);
  mjHudPastille(g,W,H,190*u,'Étage '+Math.min(s.n+1,s.N)+' / '+s.N,null);
}
function mjClocher(me){
  return mjRunner(me,{
    son:{pose:[['ob_knock',.55,.9],['thud_snow',.9,.5,.02]],parfait:[['chime',1.1,.7],['ob_knock',.5,.7]],rate:[['ob_break',.8,.8],['thud_snow',.7,.7,.1]],
      toit:[['whoosh_swipe',.8,.7],['ob_slam',.7,.5,.4]],cloche:[['bells_hit',.8,1],['bells_hit',1.2,.6,.3],['fireworks',1,.6,.6],['hohoho',1,.7,.9]],
      crac:[['ice_crack',.7,.9],['ob_break',.5,.5,.25]],effondre:[['ob_slam',.55,1],['thud_snow',.6,.9,.1],['ob_break',.6,.9,.25],['ob_slam',.8,.7,.6]],choc:[['ob_knock',.45,.55],['thud_snow',.8,.5]]},
    nouveau:mjqNew,maj:mjqUpdate,dessin:mjqDraw,hud:mjqHud,
    tap:s=>mjqDrop(s),clavier:s=>mjqDrop(s),
    intro:['Le clocher !','Touche l’écran pour poser la pierre quand le repère est vert','Rate et la tour s’écroule !']
  });
}
