/* ===== v3.179 : grotte de cristal — cristaux (verre), stalactites de glace, roches de caverne =====
   Les modèles sont construits une fois par partie (mjglMeshes). Outils de maillage lisse isolés dans CRL. */
const CRL=(()=>{
/* ===== outils prototype : maillage lisse indexé, lofts, bruit ===== */
const TAU=6.2831853;
const h3=(i,j,k,sd)=>{const x=Math.sin(i*127.1+j*311.7+k*74.7+sd*19.19)*43758.5453;return x-Math.floor(x)};
const sm=t=>t*t*(3-2*t);
const vn=(x,y,z,sd)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),fx=sm(x-i),fy=sm(y-j),fz=sm(z-k),L=(a,b,c)=>h3(i+a,j+b,k+c,sd);
  const l=(a,b,t)=>a+(b-a)*t;return l(l(l(L(0,0,0),L(1,0,0),fx),l(L(0,1,0),L(1,1,0),fx),fy),l(l(L(0,0,1),L(1,0,1),fx),l(L(0,1,1),L(1,1,1),fx),fy),fz)*2-1};
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const mulb=(s)=>{let a=s*9301+49297;return()=>{a=(a*9301+49297)%233280;return a/233280}};
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,(a[3]||0)+((b[3]||0)-(a[3]||0))*t];

/* maillage indexé : sommets (position, couleur, origine locale pour orienter les normales) + triangles */
function SMnew(){return{V:[],C:[],O:[],F:[]}}
function smv(m,p,c,o){m.V.push(p);m.C.push(c);m.O.push(o||null);return m.V.length-1}
function smf(m,a,b,c){m.F.push([a,b,c])}
function smq(m,a,b,c,d){smf(m,a,b,c);smf(m,a,c,d)}
function smMove(m,dx,dy,dz,from){for(let i=from||0;i<m.V.length;i++){m.V[i][0]+=dx;m.V[i][1]+=dy;m.V[i][2]+=dz;if(m.O[i]){m.O[i]=[m.O[i][0]+dx,m.O[i][1]+dy,m.O[i][2]+dz]}}}
function smXf(m,fn,from){for(let i=from||0;i<m.V.length;i++){m.V[i]=fn(m.V[i]);if(m.O[i])m.O[i]=fn(m.O[i])}}
function smOut(m,flat){
  const N=m.V.map(()=>[0,0,0]),FN=[];
  for(const [a,b,c] of m.F){const A=m.V[a],B=m.V[b],C=m.V[c];let n=V3.cross(V3.sub(B,A),V3.sub(C,A));
    const oa=m.O[a],ob=m.O[b],oc=m.O[c];
    if(oa&&ob&&oc){const o=[(oa[0]+ob[0]+oc[0])/3,(oa[1]+ob[1]+oc[1])/3,(oa[2]+ob[2]+oc[2])/3],mid=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3,(A[2]+B[2]+C[2])/3];
      if(V3.dot(n,V3.sub(mid,o))<0)n=V3.mul(n,-1)}
    FN.push(n);if(!flat)for(const q of[a,b,c]){N[q][0]+=n[0];N[q][1]+=n[1];N[q][2]+=n[2]}}
  const b=gbNew();
  m.F.forEach(([a,bb,c],fi)=>{for(const q of[a,bb,c]){const P=m.V[q],n=V3.norm(flat?FN[fi]:N[q]),cc=m.C[q];b.p.push(P[0],P[1],P[2]);b.n.push(n[0],n[1],n[2]);b.c.push(cc[0],cc[1],cc[2],cc[3]||0)}});
  return b;
}
/* interpolation d'un chemin par Catmull-Rom : keys = [{c:[x,y,z],rx,ry}] → n+1 anneaux */
function chain(keys,n){
  const out=[],K=keys.length,P=i=>keys[Math.max(0,Math.min(K-1,i))];
  for(let s=0;s<=n;s++){const u=s/n*(K-1),i=Math.min(K-2,Math.floor(u)),t=u-i,p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
    const cr=(a,b,c,d)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
    out.push({c:[0,1,2].map(k=>cr(p0.c[k],p1.c[k],p2.c[k],p3.c[k])),rx:Math.max(.0005,p1.rx+(p2.rx-p1.rx)*sm(t)),ry:Math.max(.0005,p1.ry+(p2.ry-p1.ry)*sm(t)),t:s/n})}
  return out;
}
/* surface de révolution le long d'un chemin (ellipses perpendiculaires à la tangente) */
function smLoft(m,rings,seg,colFn,opt){
  opt=opt||{};const idx=[];
  for(let i=0;i<rings.length;i++){const r=rings[i],a=rings[Math.max(0,i-1)].c,b=rings[Math.min(rings.length-1,i+1)].c;
    const T=V3.norm(V3.sub(b,a)),wref=Math.abs(T[1])>.95?[1,0,0]:[0,1,0],u=V3.norm(V3.cross(wref,T)),v=V3.cross(T,u),row=[];
    for(let j=0;j<seg;j++){const ph=j/seg*TAU,cs=Math.cos(ph),sn=Math.sin(ph);
      let p=[r.c[0]+u[0]*cs*r.rx+v[0]*sn*r.ry,r.c[1]+u[1]*cs*r.rx+v[1]*sn*r.ry,r.c[2]+u[2]*cs*r.rx+v[2]*sn*r.ry];
      if(opt.disp){const d=opt.disp(p,i,j,r);if(d){const dir=V3.norm(V3.sub(p,r.c));p=V3.add(p,V3.mul(dir,d))}}
      row.push(smv(m,p,colFn?colFn(i,j,ph,p,r):[1,1,1,0],r.c))}
    idx.push(row)}
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){const j2=(j+1)%seg;smq(m,idx[i][j],idx[i][j2],idx[i+1][j2],idx[i+1][j])}
  if(opt.cap!==false){for(const e of[0,rings.length-1]){const r=rings[e],c=smv(m,r.c,colFn?colFn(e,0,0,r.c,r):[1,1,1,0],r.c);for(let j=0;j<seg;j++)smf(m,c,idx[e][j],idx[e][(j+1)%seg])}}
  return idx;
}
/* sphère / ellipsoïde lisse */
function smBall(m,c,rx,ry,rz,seg,col,disp){
  const rows=Math.max(4,seg>>1),idx=[];
  for(let i=0;i<=rows;i++){const th=i/rows*Math.PI,row=[];for(let j=0;j<seg;j++){const ph=j/seg*TAU;let dx=Math.sin(th)*Math.cos(ph),dy=Math.cos(th),dz=Math.sin(th)*Math.sin(ph);
      let k=1;if(disp)k=1+disp(dx,dy,dz);const p=[c[0]+dx*rx*k,c[1]+dy*ry*k,c[2]+dz*rz*k];
      row.push(smv(m,p,typeof col==='function'?col(p,dx,dy,dz):col,c))}idx.push(row)}
  for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){const j2=(j+1)%seg;smq(m,idx[i][j],idx[i+1][j],idx[i+1][j2],idx[i][j2])}
}
/* membre à deux segments : H → M → F */
function limb(m,H,M,F,r0,r1,r2,seg,colFn){return smLoft(m,chain([{c:H,rx:r0,ry:r0},{c:V3.lerp(H,M,.5),rx:(r0+r1)/2*1.02,ry:(r0+r1)/2*1.02},{c:M,rx:r1,ry:r1},{c:V3.lerp(M,F,.5),rx:(r1+r2)/2,ry:(r1+r2)/2},{c:F,rx:r2,ry:r2}],10),seg,colFn)}

const gbAppend=(a,b)=>{for(let i=0;i<b.p.length;i++){a.p.push(b.p[i]);a.n.push(b.n[i])}for(let i=0;i<b.c.length;i++)a.c.push(b.c[i])};
const mixc3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/* poutre orientée de A à B, largeur w (horizontale), épaisseur t */
function obox(b,A,B,w,t,col,colTop){
  const d=V3.sub(B,A);let u=Math.abs(d[1])>.95*V3.len(d)?[1,0,0]:V3.norm(V3.cross([0,1,0],d));const v=V3.norm(V3.cross(d,u)),hw=w/2,ht=t/2;
  const K=(P,a,c)=>[P[0]+u[0]*a*hw+v[0]*c*ht,P[1]+u[1]*a*hw+v[1]*c*ht,P[2]+u[2]*a*hw+v[2]*c*ht];
  const o=b.ctr;b.ctr=V3.lerp(A,B,.5);
  const c=[K(A,-1,-1),K(A,1,-1),K(A,1,1),K(A,-1,1),K(B,-1,-1),K(B,1,-1),K(B,1,1),K(B,-1,1)];
  gbQuad(b,c[0],c[1],c[2],c[3],col);gbQuad(b,c[4],c[5],c[6],c[7],col);gbQuad(b,c[0],c[1],c[5],c[4],col);gbQuad(b,c[3],c[2],c[6],c[7],colTop||col);gbQuad(b,c[0],c[3],c[7],c[4],col);gbQuad(b,c[1],c[2],c[6],c[5],col);b.ctr=o}
const W=(r,g,bl,e)=>mjglV(r,g,bl,e);

/* ===== BOULEAU enneigé ===== */
function mkBirch(v){
  const m=SMnew(),r=mulb(v*17+3),H=3.1+r()*.9,lean=[(r()-.5)*.4,(r()-.5)*.4],ph=r()*6,N=48,rings=[];
  for(let i=0;i<=N;i++){const t=i/N,fl=1+Math.max(0,.14-t)*6;rings.push({c:[Math.sin(t*2.6+ph)*.09*t+lean[0]*t*t,t*H,Math.cos(t*2.1+ph)*.08*t+lean[1]*t*t],rx:(.085*(1-.68*t)+.016)*fl,ry:(.085*(1-.68*t)+.016)*fl,t})}
  smLoft(m,rings,16,(i,j,ph2,p,rg)=>{const t=rg.t,n=vn(Math.cos(ph2)*1.7+v*5,Math.sin(ph2)*1.7,i*.75,1),mk=sstep(.18,.34,n),
      n2=vn(Math.cos(ph2)*5+v,Math.sin(ph2)*5,i*.35,2);let c=mixc3([240,237,228],[212,210,206],sstep(.2,.8,n2)*.5);
      c=mixc3(c,[34,30,32],mk*(1-sstep(.04,.1,t)*0));const rough=1-sstep(.03,.15,t);c=mixc3(c,[62,56,54],rough*(1-sstep(-.2,.5,n2)*.5));return W(c[0],c[1],c[2])},
    {disp:(p,i,j)=>vn(p[0]*30,p[1]*9,p[2]*30,4)*.004});
  const at=t=>rings[Math.round(Math.max(0,Math.min(1,t))*N)].c;
  const nb=12;
  for(let k=0;k<nb;k++){const t0=.14+r()*.82,P0=at(t0),az=r()*TAU,L=(.55+(1-t0)*1.0)*(.8+r()*.5),dir=[Math.cos(az),0,Math.sin(az)],
      P1=V3.add(P0,[dir[0]*L*.30,L*.26,dir[2]*L*.30]),P2=V3.add(P1,[dir[0]*L*.34,L*.10,dir[2]*L*.34]),P3=V3.add(P2,[dir[0]*L*.30,-L*.06,dir[2]*L*.30]);
    const rr=.028*(1-t0*.4);const br=chain([{c:P0,rx:rr,ry:rr},{c:P1,rx:rr*.7,ry:rr*.7},{c:P2,rx:rr*.42,ry:rr*.42},{c:P3,rx:.006,ry:.006}],14);
    smLoft(m,br,8,(i,j,ph2,p,rg)=>{const c=mixc3([232,228,220],[86,64,56],sstep(.0,.35,rg.t));return W(c[0],c[1],c[2])});
    for(let q=0;q<3;q++){const s=.3+q*.25,Pq=br[Math.round(s*14)].c,a2=az+(r()-.5)*1.6,l2=.28+r()*.34,D2=[Math.cos(a2),.55+r()*.3,Math.sin(a2)];
      const T1=V3.add(Pq,V3.mul(V3.norm(D2),l2*.5)),T2=V3.add(T1,[D2[0]*l2*.5,-.03,D2[2]*l2*.5]);
      smLoft(m,chain([{c:Pq,rx:.009,ry:.009},{c:T1,rx:.0055,ry:.0055},{c:T2,rx:.0015,ry:.0015}],6),5,()=>W(70,54,48))}
    for(let q=1;q<=3;q++){const Pq=br[Math.round((.28+q*.2)*14)].c;smBall(m,[Pq[0],Pq[1]+.03,Pq[2]],.1+r()*.05,.03,.08+r()*.03,10,(p)=>{const k=1+vn(p[0]*30,p[1]*30,p[2]*30,3)*.02;return W(246*k,249*k,255)})}}
  smBall(m,[rings[0].c[0],.02,rings[0].c[2]],.34,.1,.34,16,(p)=>{const k=1+vn(p[0]*20,p[1]*20,p[2]*20,3)*.02;return W(244*k,248*k,255)});
  return smOut(m);
}
/* ===== CRISTAUX : amas de prismes hexagonaux qui s'entrecroisent, couleurs vives, aspect verre ===== */
const CRY_PAL=[[40,225,255],[255,70,200],[255,190,50],[70,255,150],[155,95,255],[70,120,255],[255,95,105],[120,255,230]];
function mkCrystals(seed,n,size,pal){
  const m=SMnew(),r=mulb(seed*53+9),P=pal||CRY_PAL;
  const one=(b,d,L,rad,col,core)=>{
    const L1=L*.74,rings=[{c:b,rx:rad*.9,ry:rad*.9},{c:V3.add(b,V3.mul(d,L1*.5)),rx:rad*1.0,ry:rad*1.0},{c:V3.add(b,V3.mul(d,L1)),rx:rad*.98,ry:rad*.98},{c:V3.add(b,V3.mul(d,L*(.995))),rx:rad*.03,ry:rad*.03}];
    smLoft(m,rings,6,(i,j,ph,p,rg)=>{const k=[.55,.8,1,1][i],e=i===3?.55:i===2?.22:.1,cc=[col[0]*k,col[1]*k,col[2]*k];if(core)return W(Math.min(255,cc[0]*1.15+40),Math.min(255,cc[1]*1.15+40),Math.min(255,cc[2]*1.15+40),.75);return W(cc[0],cc[1],cc[2],e)},{});
  };
  for(let i=0;i<n;i++){const main=i<2,tilt=main?r()*.25:.15+r()*1.15,az=r()*TAU,d=V3.norm([Math.sin(tilt)*Math.cos(az),Math.cos(tilt),Math.sin(tilt)*Math.sin(az)]);
    const L=size*(main?.95+r()*.45:.32+r()*.62),rad=size*(main?.09+r()*.03:.04+r()*.05),b=[(r()-.5)*size*.5,-.03*size,(r()-.5)*size*.5],col=P[(i+Math.floor(r()*3))%P.length];
    one(b,d,L,rad,col,false);if(L>size*.5)one(V3.add(b,V3.mul(d,L*.06)),d,L*.78,rad*.42,col,true)}
  return smOut(m,true);
}
/* ===== STALACTITE de glace ===== */
function mkStalactite(seed,len,rad){
  const m=SMnew(),r=mulb(seed*41+5),rings=[],N=18;
  rings.push({c:[0,len*.07,0],rx:rad*.35,ry:rad*.35,t:0},{c:[0,len*.035,0],rx:rad*.8,ry:rad*.8,t:0});
  for(let i=0;i<=N;i++){const t=i/N,k=Math.pow(1-t,.85)*(1+.45*Math.pow(1-t,5));rings.push({c:[Math.sin(t*3+seed)*.03*len*t,-t*len,Math.cos(t*2.3+seed)*.025*len*t],rx:Math.max(.003,rad*k*(1+.12*Math.sin(t*14+seed*3))),ry:Math.max(.003,rad*k*(1+.12*Math.cos(t*11+seed))),t})}
  smLoft(m,rings,14,(i,j,ph,p,rg)=>{const t=rg.t,c=mixc3([205,236,255],[150,205,255],t);return W(c[0],c[1],c[2],.15+t*.35)},{disp:(p)=>vn(p[0]*14,p[1]*5,p[2]*14,2)*.012*rad*8});
  return smOut(m);
}
function mkStalCluster(seed){const m=SMnew(),r=mulb(seed*7+1),all=gbNew();
  const specs=[[0,0,1.5,.2],[.3,.1,.9,.13],[-.28,-.05,1.05,.15],[.1,-.3,.6,.1],[-.12,.28,.72,.11]];
  for(const [x,z,L,R] of specs){const s=mkStalactite(seed+L*10,L,R);for(let i=0;i<s.p.length;i+=3){s.p[i]+=x;s.p[i+2]+=z}gbAppend(all,s)}return all}
function mkShards(seed){const m=SMnew(),r=mulb(seed*13+2);
  for(let i=0;i<14;i++){const a=r()*TAU,d=.15+r()*.6,L=.1+r()*.22,tl=r()*1.6,az=r()*TAU,dir=V3.norm([Math.sin(tl)*Math.cos(az),Math.cos(tl),Math.sin(tl)*Math.sin(az)]),b=[Math.cos(a)*d,0,Math.sin(a)*d];
    smLoft(m,[{c:b,rx:L*.22,ry:L*.2},{c:V3.add(b,V3.mul(dir,L*.6)),rx:L*.26,ry:L*.2},{c:V3.add(b,V3.mul(dir,L)),rx:L*.01,ry:L*.01}],4+(i%2),(i2)=>W(200+i2*10,235,255,.25))}
  return smOut(m,true)}
function mkRing(R1,R2,col){const b=gbNew(),seg=36;for(let i=0;i<seg;i++){const a0=i/seg*TAU,a1=(i+1)/seg*TAU,q=(R,a)=>[Math.cos(a)*R,.02,Math.sin(a)*R];
    for(const [A,B,C] of[[q(R1,a0),q(R2,a0),q(R2,a1)],[q(R1,a0),q(R2,a1),q(R1,a1)]]){b.p.push(...A,...B,...C);for(let k=0;k<3;k++){b.n.push(0,1,0);b.c.push(col[0]/255,col[1]/255,col[2]/255,1)}}}return b}
/* ===== roche de caverne (mur) ===== */
function mkCaveRock(seed,R,col){const m=SMnew(),F=col||[52,44,92];
  smBall(m,[0,0,0],R[0],R[1],R[2],56,(p,dx,dy,dz)=>{const t=vn(p[0]*.8,p[1]*.8,p[2]*.8,seed),f=.8+t*.25+vn(p[0]*3,p[1]*3,p[2]*3,seed+2)*.07;return W(F[0]*f,F[1]*f,F[2]*f)},
    (dx,dy,dz)=>vn(dx*2.1+seed,dy*2.1,dz*2.1,seed)*.22+vn(dx*5+seed,dy*5,dz*5,seed+1)*.07);
  return smOut(m)}

/* ===== v3.183 : MARCHÉ DE NOËL (étal, grand sapin illuminé, lampadaire) ===== */
function mkStall(v,lite){
  const b=gbNew(),m=SMnew(),r=mulb(v*11+3),gl=[];
  const WOOD=[118,76,46],WOOD2=[150,104,64],DARK=[72,46,30],AW=v%2===0?[[208,38,44],[248,241,226]]:[[34,122,72],[248,241,226]];
  const C=(c,k)=>W(c[0]*(k||1),c[1]*(k||1),c[2]*(k||1)),E=(c,e)=>W(c[0],c[1],c[2],e==null?1:e);
  gbBox(b,0,0,0,2.2,.1,1.5,C(DARK),C(WOOD2,.85));
  for(const sx of[-1,1])for(const sz of[-1,1])obox(b,[sx*.97,.1,sz*.55],[sx*.97,1.92,sz*.55],.1,.1,C(WOOD));
  for(let i=0;i<9;i++)gbBox(b,-.88+i*.22,.1,.57,.215,1.62,.05,C(WOOD,.78+r()*.3));
  for(const sx of[-1,1])for(let i=0;i<4;i++)gbBox(b,sx*.97,.1,-.4+i*.28,.05,.95,.26,C(WOOD,.8+r()*.3));
  gbBox(b,0,.1,-.46,1.9,.9,.32,C(DARK,.9));for(let i=0;i<10;i++)gbBox(b,-.86+i*.19,.12,-.63,.17,.84,.03,C(WOOD,.7+r()*.25));
  gbBox(b,0,1.0,-.44,2.08,.06,.56,C(WOOD2),C(WOOD2,1.12));
  gbBox(b,0,1.62,.5,1.8,.05,.2,C(WOOD));gbBox(b,0,1.3,.5,1.8,.05,.2,C(WOOD));
  // fond lumineux (intérieur chaud)
  gbQuad(b,[-.84,1.08,.53],[.84,1.08,.53],[.84,1.9,.53],[-.84,1.9,.53],E([255,196,110],1),E([255,196,110],1),E([210,120,60],1),E([210,120,60],1));
  // toit : bandes rouges/crème, bavolet festonné
  const ex=1.18,N=10;
  for(let k=0;k<N;k++){const x0=-ex+k*2*ex/N,x1=x0+2*ex/N,col=C(AW[k%2]),xm=(x0+x1)/2;b.up=true;
    gbQuad(b,[x0,1.94,-.88],[x1,1.94,-.88],[x1,2.5,0],[x0,2.5,0],col);gbQuad(b,[x0,2.5,0],[x1,2.5,0],[x1,1.94,.78],[x0,1.94,.78],C(WOOD,.85));b.up=false;
    const o=b.ctr;b.ctr=[xm,1.7,.2];for(let q=0;q<8;q++){const a0=Math.PI+q/8*Math.PI,a1=Math.PI+(q+1)/8*Math.PI,hw=(x1-x0)/2*.98;
      gbTri(b,[xm,1.94,-.88],[xm+Math.cos(a0)*hw,1.94+Math.sin(a0)*.17,-.88],[xm+Math.cos(a1)*hw,1.94+Math.sin(a1)*.17,-.88],col)}b.ctr=o;
    gbQuad(b,[x0,1.94,-.88],[x1,1.94,-.88],[x1,1.9,-.88],[x0,1.9,-.88],col)}
  obox(b,[-ex,1.93,-.88],[-ex,2.52,0],.07,.07,C(WOOD));obox(b,[ex,1.93,-.88],[ex,2.52,0],.07,.07,C(WOOD));
  // neige : épaisse sur le versant arrière, calotte sur le versant avant, boules sur la rive
  for(let i=0;i<86;i++){const u=r(),x=(r()*2-1)*ex*1.02,fr=r()<.55?0:1,t=fr?u*.5:u;let y,z;
    if(fr){y=2.5-(2.5-1.94)*t;z=-.88*t}else{y=2.5-(2.5-1.94)*t;z=.78*t}
    smBall(m,[x,y+.05,z],.1+r()*.1,.05+r()*.04,.1+r()*.08,12,(p)=>{const k=1+vn(p[0]*20,p[1]*20,p[2]*20,3)*.025;return W(247*k,250*k,255)})}
  // guirlande lumineuse le long de la rive avant
  const cols=[[255,218,130],[255,92,92],[125,205,255],[160,255,150]];
  for(let i=0;i<=22;i++){const t=i/22,x=-1.12+t*2.24,y=1.84-Math.sin(t*Math.PI)*.08*Math.sin(t*Math.PI*6)*.5-.03,c=cols[i%4];smBall(m,[x,y,-.94],.034,.04,.034,8,E(c,1));if(i%2===0)gl.push([x,y,-.94,.34,c])}
  // décorations : cadeaux, boules, sapinets, lanternes sur le comptoir
  const gc=[[200,40,50],[40,120,200],[240,190,60],[50,150,90],[170,60,170]];
  for(let i=0;i<6;i++){const x=-.82+i*.3+(r()-.5)*.06,w=.14+r()*.07,h=.12+r()*.1,c=gc[i%5];gbBox(b,x,1.06,-.38+(r()-.5)*.15,w,h,w,C(c));gbBox(b,x,1.06,-.38,.025,h+.005,w+.004,C([240,210,100]));gbBox(b,x,1.06+h,-.38,w+.004,.01,.025,C([240,210,100]))}
  for(let i=0;i<6;i++)smBall(m,[-.7+i*.28,1.12,-.58+(i%2)*.04],.055,.055,.055,12,(p,dx,dy)=>{const c=[[210,40,50],[240,190,60],[60,120,210]][i%3],k=.72+.38*Math.max(0,dx*-.4+dy*.8);return W(Math.min(255,c[0]*k),Math.min(255,c[1]*k),Math.min(255,c[2]*k),.12)});
  for(let i=0;i<3;i++){const x=-.55+i*.55,o=b.ctr;gbCone(b,x,1.06,-.28,.1,.3,7,C([22,80,50]),C([60,130,76]));gbCone(b,x,1.28,-.28,.07,.2,7,C([30,90,56]),C([240,246,252]))}
  for(const x of[-.92,.92]){gbBox(b,x*.96,1.06,-.5,.1,.16,.1,C([30,30,34]));gbBox(b,x*.96,1.08,-.5,.07,.12,.07,E([255,196,100],1));gbBox(b,x*.96,1.22,-.5,.11,.03,.11,C([30,30,34]));gl.push([x*.96,1.14,-.5,.55,[255,190,95]])}
  // couronne suspendue avec nœud rouge
  for(let i=0;i<24;i++){const a=i/24*TAU;smBall(m,[-.62+Math.cos(a)*.21,1.55+Math.sin(a)*.21,-.9],.05,.05,.05,8,C([24,90,56],.8+r()*.4))}
  for(let i=0;i<6;i++){const a=i/6*TAU+.3;smBall(m,[-.62+Math.cos(a)*.21,1.55+Math.sin(a)*.21,-.93],.028,.028,.028,8,C([200,30,40]))}
  smBall(m,[-.62-.07,1.35,-.95],.07,.04,.03,8,C([200,30,40]));smBall(m,[-.62+.07,1.35,-.95],.07,.04,.03,8,C([200,30,40]));smBall(m,[-.62,1.35,-.95],.03,.03,.03,8,C([150,20,30]));
  if(!lite)gbAppend(b,smOut(m));return{mesh:b,glows:lite?[]:gl};
}
function mkXmasTree(v){
  const m=SMnew(),b=gbNew(),gl=[],r=mulb(v*5+1),nT=7;
  const spt=(R,y,a)=>[Math.cos(a)*R,y,Math.sin(a)*R];
  smLoft(m,chain([{c:[0,0,0],rx:.2,ry:.2},{c:[0,.9,0],rx:.17,ry:.17}],3),12,()=>W(92,60,36));
  const prof=[];  // rayon de l'arbre en fonction de la hauteur (pour placer boules et lumières)
  for(let t=0;t<nT;t++){const R=1.9-.235*t,yb=.85+t*.7,h=1.45;
    prof.push([yb,yb+h,R]);
    smLoft(m,chain([{c:[0,yb+h,0],rx:.01,ry:.01},{c:[0,yb+h*.62,0],rx:R*.42,ry:R*.42},{c:[0,yb+.1,0],rx:R,ry:R},{c:[0,yb-.06,0],rx:R*.8,ry:R*.8}],12),44,
      (i,j,ph,p,rg)=>{const k=.8+vn(p[0]*9,p[1]*9,p[2]*9,2)*.25,tip=sstep(.55,1,rg.t),c=mixc3([26,88,54],[64,140,80],tip*.6+Math.max(0,vn(p[0]*14,p[1]*14,p[2]*14,5))*.4);
        const sn=vn(p[0]*10,p[1]*14,p[2]*10,9)>.52?1:0;const cc=mixc3(c,[244,248,255],sn*.9);return W(cc[0]*k,cc[1]*k,cc[2]*k)},
      {cap:false,disp:(p,i,j,rg)=>{const ed=sstep(.7,1,rg.t);return (Math.cos(j/44*TAU*11+t*2)*.5-.35)*.13*R*ed+vn(p[0]*14,p[1]*14,p[2]*14,4)*.025*R}})}
  const top=.85+(nT-1)*.7+1.45;
  const Rat=y=>{let best=.1;for(const [a,bb,R] of prof){const h=bb-a;if(y>=a-.06&&y<=bb){const u=(bb-y)/h;let rr;if(u<.38)rr=R*.42*(u/.38);else rr=R*(.42+(u-.38)/.62*.58);best=Math.max(best,rr)}}return best};
  // lumières en spirale + boules
  const cols=[[255,220,140],[255,90,90],[120,205,255],[160,255,150],[255,150,230]];
  for(let i=0;i<150;i++){const s=i/150,y=.95+s*(top-1.25),a=s*TAU*10,R=Rat(y)+.05,c=cols[i%5];smBall(m,[Math.cos(a)*R,y,Math.sin(a)*R],.035,.04,.035,8,W(c[0],c[1],c[2],1));if(i%6===0)gl.push([Math.cos(a)*R,y,Math.sin(a)*R,.5,c])}
  const oc=[[210,36,48],[244,190,60],[60,120,220],[200,200,215],[160,50,170]];
  for(let i=0;i<46;i++){const y=1.1+r()*(top-1.7),a=r()*TAU,R=Rat(y)*.97,c=oc[i%5];smBall(m,[Math.cos(a)*R,y-.08,Math.sin(a)*R],.085,.085,.085,14,(p,dx,dy)=>{const k=.7+.45*Math.max(0,-dx*.4+dy*.8);return W(Math.min(255,c[0]*k),Math.min(255,c[1]*k),Math.min(255,c[2]*k),.2)})}
  // étoile dorée
  {const R1=.3,R2=.13,pts=[];for(let i=0;i<10;i++){const a=Math.PI/2+i/10*TAU,R=i%2?R2:R1;pts.push([Math.cos(a)*R,top+.25+Math.sin(a)*R,0])}
    const cF=smv(m,[0,top+.25,.07],W(255,235,150,1)),cB=smv(m,[0,top+.25,-.07],W(255,235,150,1)),f=pts.map(p=>smv(m,[p[0],p[1],0],W(255,210,80,1))),O=null;
    for(let i=0;i<10;i++){smf(m,cF,f[i],f[(i+1)%10]);smf(m,cB,f[(i+1)%10],f[i])}gl.push([0,top+.25,0,1.4,[255,220,120]])}
  gbCyl(b,0,0,0,.55,.4,16,W(180,30,40),W(214,170,60));
  const gc=[[200,40,50],[40,120,200],[240,190,60],[50,150,90],[170,60,170]];
  for(let i=0;i<8;i++){const a=i/8*TAU+.3,R=1.3+r()*.5,w=.3+r()*.25,h=.25+r()*.3,c=gc[i%5],x=Math.cos(a)*R,z=Math.sin(a)*R;gbBox(b,x,0,z,w,h,w,W(c[0],c[1],c[2]));gbBox(b,x,0,z,.05,h+.01,w+.01,W(240,210,100));gbBox(b,x,h,z,w+.01,.02,.05,W(240,210,100))}
  gbAppend(b,smOut(m));return{mesh:b,glows:gl,top};
}
function mkLamp(){
  const m=SMnew(),b=gbNew(),gl=[],IR=[34,36,44];
  smLoft(m,chain([{c:[0,0,0],rx:.12,ry:.12},{c:[0,.18,0],rx:.07,ry:.07},{c:[0,.5,0],rx:.04,ry:.04},{c:[0,2.4,0],rx:.035,ry:.035}],14),14,()=>W(IR[0],IR[1],IR[2]));
  smLoft(m,chain([{c:[0,2.3,0],rx:.03,ry:.03},{c:[.1,2.5,0],rx:.022,ry:.022},{c:[.28,2.48,0],rx:.02,ry:.02}],8),8,()=>W(IR[0],IR[1],IR[2]));
  gbBox(b,.28,2.18,0,.2,.26,.2,W(255,206,120,1));for(const [x,z] of[[-1,-1],[1,-1],[1,1],[-1,1]])gbBox(b,.28+x*.1,2.16,z*.1,.02,.3,.02,W(IR[0],IR[1],IR[2]));
  gbCone(b,.28,2.44,0,.17,.14,4,W(IR[0],IR[1],IR[2]),W(60,62,72));gbBox(b,.28,2.4,0,.22,.03,.22,W(IR[0],IR[1],IR[2]));
  gl.push([.28,2.3,0,1.6,[255,200,115]]);gbAppend(b,smOut(m));return{mesh:b,glows:gl};
}

/* ===== v3.184 : RENARD (trot, 2 segments par patte) ===== */
const rgb=(r,g,b,e)=>mjglV(r,g,b,e);
/* ===== RENARD ===== (regarde vers +x, pieds à y=0) */
const furN=(p,s,a)=>1+vn(p[0]*13+s,p[1]*13,p[2]*13,4)*(a||.07);
function mkFox(phase){
  const m=SMnew(),RU=[206,92,34],RD=[176,70,24],WH=[247,242,232],BK=[36,30,30];
  const C=(c,p,k)=>{const f=furN(p,0)*(k||1);return rgb(c[0]*f,c[1]*f,c[2]*f)};
  const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  // corps
  smLoft(m,chain([{c:[-.38,.37,0],rx:.03,ry:.04},{c:[-.31,.40,0],rx:.075,ry:.10},{c:[-.15,.42,0],rx:.10,ry:.125},{c:[.06,.43,0],rx:.105,ry:.13},{c:[.22,.45,0],rx:.10,ry:.14},{c:[.33,.47,0],rx:.07,ry:.11},{c:[.39,.50,0],rx:.04,ry:.07}],26),24,
    (i,j,ph,p)=>{const dn=Math.sin(ph),ch=sstep(.18,.3,p[0]);let c=mixc(RD,RU,sstep(.5,-.3,dn));c=mixc(c,WH,Math.max(sstep(-.1,-.55,dn)*.9,ch*sstep(.1,-.6,dn)));return C(c,p)},
    {disp:(p)=>vn(p[0]*11,p[1]*11,p[2]*11,7)*.007});
  // cou + tête
  smLoft(m,chain([{c:[.30,.49,0],rx:.062,ry:.085},{c:[.40,.57,0],rx:.052,ry:.07},{c:[.49,.605,0],rx:.06,ry:.064},{c:[.56,.59,0],rx:.054,ry:.054},{c:[.66,.558,0],rx:.027,ry:.029},{c:[.72,.547,0],rx:.015,ry:.017},{c:[.745,.545,0],rx:.004,ry:.005}],22),20,
    (i,j,ph,p)=>{const dn=Math.sin(ph),t=i/22;let c=mixc(RU,WH,sstep(.1,-.45,dn));if(t>.8)c=mixc(c,[RU[0],RU[1],RU[2]],0);c=mixc(c,WH,sstep(.62,.78,p[0])*sstep(.3,-.3,dn)*.6);
      if(p[0]>.72)c=mixc(c,BK,sstep(.72,.735,p[0]));return C(c,p)});
  // yeux, nez
  for(const s of[-1,1]){smBall(m,[.585,.607,s*.047],.012,.013,.008,10,rgb(20,16,14));smBall(m,[.592,.612,s*.05],.004,.004,.003,6,rgb(250,250,250))}
  smBall(m,[.742,.545,0],.014,.012,.014,10,rgb(16,14,14));
  // oreilles (noires au dos, rousses à l'intérieur)
  for(const s of[-1,1]){const b=[.46,.645,s*.043],d=V3.norm([-.25,1,s*.3]);
    smLoft(m,chain([{c:b,rx:.033,ry:.012},{c:V3.add(b,V3.mul(d,.05)),rx:.028,ry:.011},{c:V3.add(b,V3.mul(d,.11)),rx:.004,ry:.003}],8),12,(i,j,ph,p)=>{const f=Math.cos(ph)*s>0?1:0;return f?rgb(210,120,70):rgb(44,30,26)})}
  // queue (le « balai ») avec le bout blanc
  smLoft(m,chain([{c:[-.32,.40,0],rx:.04,ry:.05},{c:[-.47,.43,0],rx:.055,ry:.06},{c:[-.68,.43,0],rx:.088,ry:.092},{c:[-.88,.385,0],rx:.088,ry:.092},{c:[-1.03,.32,0],rx:.055,ry:.058},{c:[-1.13,.27,0],rx:.012,ry:.012}],30),20,
    (i,j,ph,p)=>{const t=i/30,dn=Math.sin(ph);let c=mixc(RU,RD,sstep(.0,.5,dn)*.5);c=mixc(c,[240,130,64],sstep(-.2,-.9,dn)*.5);c=mixc(c,[70,50,44],sstep(.5,.7,t)*sstep(.62,.7,t)*.0);c=mixc(c,WH,sstep(.74,.82,t));return C(c,p)},
    {disp:(p)=>vn(p[0]*9,p[1]*9,p[2]*9,8)*.008});
  // pattes (2 segments), trot en 4 phases
  const A=(ph)=>.62*Math.sin(ph*TAU),Cs=ph=>Math.cos(ph*TAU);
  const legs=[[.24,.065,phase],[.24,-.065,phase+.5],[-.25,.07,phase+.5],[-.25,-.07,phase]];
  legs.forEach(([hx,z,ph],li)=>{const rear=hx<0,a=A(ph),lift=Math.max(0,Cs(ph)),H=[hx,.35,z],M=[hx+Math.sin(a)*.17+(rear?-.02:0),.35-Math.cos(a)*.17,z],b=a*.5-.85*lift*(rear?-.6:1)*1+(rear?.3:0),F=[M[0]+Math.sin(b)*.17,M[1]-Math.cos(b)*.17,z];
    if(rear)smBall(m,[hx+.02,.39,z*.9],.085,.105,.06,14,(p)=>C(RU,p));
    limb(m,H,M,F,rear?.05:.04,.026,.02,10,(i,j,ph2,p)=>{const t=i/10;return C(mixc(RU,BK,sstep(.35,.55,t)),p)});
    smBall(m,[F[0]+.018,F[1]-.006,z],.04,.022,.026,10,rgb(30,26,26))});
  // pose au sol
  let mn=1e9;for(const p of m.V)mn=Math.min(mn,p[1]);smMove(m,0,-mn,0);
  return smOut(m);
}
return{SMnew,smv,smf,smq,smOut,chain,smLoft,smBall,mulb,vn,sstep,V3,mkBirch,mkFox,mkStall,mkXmasTree,mkLamp,mkCrystals,mkStalactite,mkStalCluster,mkShards,mkRing,mkCaveRock,CRY_PAL};
})();
