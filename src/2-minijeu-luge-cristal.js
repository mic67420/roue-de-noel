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

return{SMnew,smv,smf,smq,smOut,chain,smLoft,smBall,mulb,vn,sstep,V3,mkBirch,mkCrystals,mkStalactite,mkStalCluster,mkShards,mkRing,mkCaveRock,CRY_PAL};
})();
