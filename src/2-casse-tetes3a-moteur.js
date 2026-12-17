/* ============ CASSE-TÊTE 3 : « La machine du Père Noël » (v3.202, adultes seulement pour l'instant) — MOTEUR (règles + physique) ============
   Plateau Gemini (assets/casse-tetes/c3_ferme.jpg = coffre fermé, c3_ouvert.jpg = coffre ouvert, 1344×756) : un moteur à manivelle à gauche,
   un coffre-fort à droite dont la serrure est une COURONNE DENTÉE (38 dents) ; entre les deux des axes en laiton en grille triangulaire.
   On glisse des engrenages (bac en bas) sur les axes pour relier le moteur à la couronne : quand ça tourne dans le bon sens assez longtemps, la serrure s'ouvre.
   ENGRÈNEMENT EXACT : toutes les roues ont le même module (MZ3.MOD = 7,18 px) ; rayon primitif = K·z (K = MOD/2) ; deux roues engrènent si la distance de leurs axes
   = K·(z1+z2) (± TOL). Distance de deux axes voisins d'une même ligne = 86,2 px → somme 24 dents ; en diagonale 94,4 px → somme 26 dents. Dents de profil en développante (20°),
   phase calculée pour que la dent de l'une entre pile dans le creux de l'autre (u1+u2 ≡ ½ mod 1). Deux roues dont les dents se toucheraient sans engrener ne peuvent pas être posées.
   PHYSIQUE : composantes connexes de roues engrenées ; coordonnée réduite = angle de la racine (le moteur) ; ω_j = c_j·qd (c_j = ±z_racine/z_j) ; inertie réduite Σ I_j c_j² ;
   couple moteur τ0(1−ω/ω0), frottements visqueux et sec de chaque axe, résistance de la serrure ; une roue qu'on pose sur un train qui tourne le freine (projection de quantité de mouvement) ;
   un chemin fermé impair (ou dont les dents ne tombent pas) COINCE tout (étincelles) : la roue posée en dernier est éjectée (−5 s). */
const MZ3={IW:1344,IH:756,K:3.5917,MOD:7.1834,TOL:2.2,D:90,PEN:5,ALERTE:15,T:13,HC:800,TS:.56,SNAP:64,
  M:{x:260,y:378.5,z:12},V:{x:1116,y:378.5,z:38},ZS:[8,10,12,14,16,18],OPEN:1,TY0:652,TY1:748,
  TAU0:14,W0:6,TLOCK:.8,IROT:.6,JAM:1.35};
/* axes : grille triangulaire mesurée sur l'image (7 lignes) + 3 axes ajoutés par le code (2 devant le moteur, 1 devant le coffre) */
const MZ3_PEGS=(()=>{
  const ys=[126.5,211,295,378.5,462.5,546.5,630.5],P=86.2,rows=[[283,10],[326.1,8],[369.2,7],[412.3,6],[369.2,7],[326.1,8],[283,10]],bl={1:[2,5],3:[1,4],5:[2,5]},L=[];
  rows.forEach(([x0,n],r)=>{for(let k=0;k<n;k++)L.push({x:x0+P*k,y:ys[r],r,k,bl:!!(bl[r]&&bl[r].includes(k)),ex:false})});
  L.push({x:283,y:295,r:2,k:-1,bl:false,ex:true});L.push({x:283,y:462.5,r:4,k:-1,bl:false,ex:true});L.push({x:929.5,y:378.5,r:3,k:6,bl:false,ex:true});
  return L;
})();
const MZ3_ENT=MZ3_PEGS.length-1,MZ3_ST=[MZ3_PEGS.length-3,MZ3_PEGS.length-2];   // axe d'entrée du coffre ; axes de départ (voisins du moteur)
const MZ3_ZE=14;                                                                  // la roue posée sur l'axe d'entrée doit avoir 14 dents (14 + 38 = 52 dents : engrène la couronne)
const mz3Rp=z=>MZ3.K*z,mz3Ro=z=>MZ3.K*z+MZ3.MOD,mz3Rr=z=>MZ3.K*z-1.25*MZ3.MOD;
const mz3I=z=>.35*Math.pow(z/12,4),mz3B=z=>.08*z/12,mz3Cf=z=>.06*Math.sqrt(z/12);   // inertie, frottement visqueux, frottement sec d'un axe
/* relation de deux roues : 1 = elles engrènent, 2 = leurs dents se touchent sans engrener (impossible à poser), 0 = libres */
function mz3Rel(ax,ay,az,bx,by,bz){
  const d=Math.hypot(bx-ax,by-ay),rs=MZ3.K*(az+bz);
  if(Math.abs(d-rs)<=MZ3.TOL)return 1;
  if(d<rs+2*MZ3.MOD-1.2)return 2;
  return 0;
}
/* ---- profil d'une roue (développante à 20°, jeu entre dents) : tableau de points [x,y], dent 0 centrée sur l'angle 0 ---- */
const MZ3_PROF={};
function mz3Prof(z){
  if(MZ3_PROF[z])return MZ3_PROF[z];
  const al=20*Math.PI/180,rp=MZ3.K*z,rb=rp*Math.cos(al),ro=rp+MZ3.MOD;let rr=rp-1.25*MZ3.MOD;rr=Math.min(rr,rb-1);
  const inv=a=>Math.tan(a)-a,i0=inv(al),h=r=>{r=Math.max(r,rb);return Math.max(.012,Math.PI/(2*z)*.93-(inv(Math.acos(rb/r))-i0))};
  const pts=[],pol=(r,a)=>pts.push([r*Math.cos(a),r*Math.sin(a)]),hb=h(rb),N=7;
  for(let k=0;k<z;k++){
    const a=2*Math.PI*k/z;
    pol(rr,a-hb);pol(rb,a-hb);
    for(let j=1;j<=N;j++){const r=rb+(ro-rb)*j/N;pol(r,a-h(r))}
    for(let j=N;j>=1;j--){const r=rb+(ro-rb)*j/N;pol(r,a+h(r))}
    pol(rb,a+hb);pol(rr,a+hb);
    for(let m=1;m<=2;m++)pol(rr,a+hb+(2*Math.PI/z-2*hb)*m/3);
  }
  return MZ3_PROF[z]={pts,rp,ro,rr,rb};
}
/* phase : angle θ_j de la roue j pour qu'elle engrène avec la roue i (de centre (xi,yi), angle θ_i) */
function mz3Phase(i,j){
  const phi=Math.atan2(j.y-i.y,j.x-i.x),ui=(phi-i.th)*i.z/(2*Math.PI),uj=.5-ui;
  return phi+Math.PI-2*Math.PI*uj/j.z;
}
function mz3PhaseErr(i,j){   // écart (en fraction de dent) à l'engrènement parfait
  const phi=Math.atan2(j.y-i.y,j.x-i.x),u=(phi-i.th)*i.z/(2*Math.PI)+(phi+Math.PI-j.th)*j.z/(2*Math.PI)-.5;
  return u-Math.round(u);
}
/* ---- génération : un chemin au hasard de roues qui engrènent du moteur à la couronne, sur des axes libres ---- */
function mz3Gen(opt){
  opt=opt||{};
  const NP=MZ3_PEGS.length,adj=Array.from({length:NP},()=>[]);
  for(let a=0;a<NP;a++)for(let b=a+1;b<NP;b++){
    if(MZ3_PEGS[a].bl||MZ3_PEGS[b].bl)continue;
    const d=Math.hypot(MZ3_PEGS[a].x-MZ3_PEGS[b].x,MZ3_PEGS[a].y-MZ3_PEGS[b].y);let sm=0;
    if(Math.abs(d-86.2)<2)sm=24;else if(Math.abs(d-94.4)<2.2)sm=26;else continue;
    adj[a].push([b,sm]);adj[b].push([a,sm]);
  }
  // distance minimale (en arêtes) de chaque axe à l'axe d'entrée, pour ne pas partir dans une impasse trop longue
  const dist=new Array(NP).fill(99);dist[MZ3_ENT]=0;{const q=[MZ3_ENT];while(q.length){const a=q.shift();for(const [b] of adj[a])if(dist[b]>dist[a]+1){dist[b]=dist[a]+1;q.push(b)}}}
  const nmin=opt.nmin||9,nmax=opt.nmax||11,dis=opt.dis||4,max12=opt.max12||4;
  for(let essai=0;essai<400;essai++){
    const cible=nmin+Math.floor(Math.random()*(nmax-nmin+1)),path=[];let noeuds=0;
    const libre=(peg,z,idx)=>{   // la roue (z) sur l'axe peg ne doit engrener / toucher que son prédécesseur (et le moteur / la couronne si elle est première / dernière)
      const p=MZ3_PEGS[peg];
      for(let i=0;i<path.length;i++){if(i===idx-1)continue;const q=MZ3_PEGS[path[i].peg],r=mz3Rel(p.x,p.y,z,q.x,q.y,path[i].z);if(r)return false}
      if(idx>0&&mz3Rel(p.x,p.y,z,MZ3.M.x,MZ3.M.y,MZ3.M.z))return false;
      if(peg!==MZ3_ENT&&mz3Rel(p.x,p.y,z,MZ3.V.x,MZ3.V.y,MZ3.V.z))return false;
      return true;
    };
    const rec=(peg,z)=>{
      if(++noeuds>6000)return false;
      const n=path.length;
      if(peg===MZ3_ENT){if(z!==MZ3_ZE||n!==cible)return false;return true}
      if(n>=cible)return false;
      const vois=adj[peg].slice().sort(()=>Math.random()-.5);
      for(const [q,sm] of vois){
        if(path.some(x=>x.peg===q))continue;
        if(n+1+dist[q]>cible)continue;
        const z2=sm-z;if(!MZ3.ZS.includes(z2)||(q===MZ3_ENT&&z2!==MZ3_ZE))continue;
        if(!libre(q,z2,n))continue;
        path.push({peg:q,z:z2});if(rec(q,z2))return true;path.pop();
      }
      return false;
    };
    const st=MZ3_ST[Math.floor(Math.random()*2)];
    if(!libre(st,12,0))continue;path.push({peg:st,z:12});
    if(!rec(st,12))continue;
    const zs=path.map(x=>x.z);
    if(new Set(zs).size<dis||zs.filter(z=>z===12).length>max12)continue;
    return path;
  }
  return null;
}
/* chemin de secours (jamais utilisé en pratique) : la ligne 3 en entier */
function mz3Secours(){
  const L=[];for(let k=-1;k<7;k++){const i=MZ3_PEGS.findIndex(p=>p.r===2&&p.k===k);L.push({peg:i,z:12})}
  L.push({peg:MZ3_ENT,z:MZ3_ZE});return L;
}
/* ---- état de la partie ---- */
function mz3Gear(id,z){return{id,z,x:0,y:0,th:Math.random()*6.283,w:0,peg:-1,fixed:null,I:mz3I(z),b:mz3B(z),cf:mz3Cf(z),stamp:0,k:.5,lift:0,fl:null,ej:null,sx:0,sy:0,tint:0,sh:0}}
function mz3New(easy){
  const k=easy?.6:(typeof MJK==='function'?MJK():1),dur=k>=1.2;
  const path=mz3Gen({nmin:dur?12:10,nmax:dur?12:10,dis:4,max12:6})||mz3Secours();
  const gears=[];let id=1;const sol=[];
  for(const p of path){const g=mz3Gear(id++,p.z);gears.push(g);sol.push({g,peg:p.peg})}
  for(let i=0;i<(dur?2:1);i++)gears.push(mz3Gear(id++,MZ3.ZS[Math.floor(Math.random()*MZ3.ZS.length)]));
  gears.sort(()=>Math.random()-.5);
  const M=mz3Gear('M',MZ3.M.z),V=mz3Gear('V',MZ3.V.z);
  M.fixed='M';M.x=MZ3.M.x;M.y=MZ3.M.y;M.k=1;M.th=0;M.I=.35;M.b=.04;M.cf=.04;
  V.fixed='V';V.x=MZ3.V.x;V.y=MZ3.V.y;V.k=1;V.th=0;V.I=.5;V.b=.5;V.cf=.02;V.ring=true;
  const tgt=((path.length+1)%2===0)?1:-1;
  const s={easy,D:MZ3.D,t:0,al:0,bip:99,ev:[],done:0,gears,M,V,sol,tgt,open:easy?.5:(dur?1.25:1),prog:0,peg:new Array(MZ3_PEGS.length).fill(null),
    comps:[],stamp:0,held:null,cand:null,jam:null,win:null,rev:null,sch:null,boost:1,tk:0,fx:{sp:[],sm:[],st:[],cf:[],ring:[]},flash:0,shake:0,lit:0,msg:null,msgT:0,placed:0,penalites:0,hint:0,pen:0};
  // v3.203 : les roues du début (près du moteur) et de la fin (près du coffre) sont DÉJÀ posées et fixes : il ne reste que le milieu à construire
  const nA=3,nB=dur?3:2;sol.forEach((e,i)=>{if(i<nA||i>=sol.length-nB){mz3Place(s,e.g,e.peg);e.g.pre=true}});
  s.placed=0;s.ev=[];s.stamp=0;
  mz3Layout(s);mz3Topo(s);
  if(typeof window!=='undefined'&&window.MJ_TEST)window.MJ_TEST.ult3=s;   // pour les captures de contrôle
  return s;
}
/* place chaque roue du bac à sa position (triées par taille) */
function mz3Layout(s){
  const L=s.gears.filter(g=>!g.pre).sort((a,b)=>a.z-b.z||a.id-b.id),sum=L.reduce((a,g)=>a+2*mz3Ro(g.z),0);s.ts=Math.min(MZ3.TS,(1150-10*L.length)/sum);
  const ws=L.map(g=>2*mz3Ro(g.z)*s.ts+10),tot=ws.reduce((a,b)=>a+b,0);let x=MZ3.IW/2-tot/2;s.tray=tot;
  L.forEach((g,i)=>{g.sx=x+ws[i]/2;g.sy=(MZ3.TY0+MZ3.TY1)/2+1;x+=ws[i];if(g.peg<0&&!g.fl&&!g.ej&&!(s.held&&s.held.g===g)){g.x=g.sx;g.y=g.sy;g.k=s.ts}});
}
const mz3Placed=s=>{const L=[s.M,s.V];for(const g of s.gears)if(g.peg>=0)L.push(g);return L};
/* ---- composantes connexes : phases, sens de rotation, coincement ---- */
function mz3Topo(s){
  const L=mz3Placed(s),n=L.length,adj=L.map(()=>[]),old=L.map(g=>g.w);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(mz3Rel(L[i].x,L[i].y,L[i].z,L[j].x,L[j].y,L[j].z)===1){adj[i].push(j);adj[j].push(i)}}
  const seen=new Array(n).fill(-1),sg=new Array(n).fill(0),par=new Array(n).fill(-1),comps=[];
  const order=[0,1].concat(L.map((_,i)=>i).slice(2).sort((a,b)=>L[a].stamp-L[b].stamp));
  for(const r of order){
    if(seen[r]>=0)continue;
    const C={gs:[],c:[],hasM:r===0,hasV:false,jam:false,edge:null,qd:0},idx=comps.length;seen[r]=idx;sg[r]=1;
    const q=[r],tree=new Set();
    while(q.length){
      const i=q.shift();C.gs.push(L[i]);
      for(const j of adj[i]){
        if(seen[j]<0){seen[j]=idx;sg[j]=-sg[i];par[j]=i;L[j].th=mz3Phase(L[i],L[j]);q.push(j);tree.add(i<j?i+','+j:j+','+i)}
      }
    }
    // chemins fermés : sens contraire obligatoire et dents qui tombent juste, sinon tout coince
    for(const gi of C.gs){const i=L.indexOf(gi);for(const j of adj[i]){if(j<i||tree.has(i+','+j))continue;
      if(sg[i]===sg[j]||Math.abs(mz3PhaseErr(L[i],L[j]))>.15){if(!C.jam){C.jam=true;C.edge=[L[i],L[j]]}}}}
    const zr=L[r].z;C.c=C.gs.map(g=>{const i=L.indexOf(g);return sg[i]*zr/g.z});
    C.hasV=C.gs.includes(L[1]);
    // vitesse initiale : projection des vitesses d'avant (une roue posée sur un train qui tourne le freine)
    let num=0,den=0;C.gs.forEach((g,k)=>{const i=L.indexOf(g);num+=g.I*C.c[k]*old[i];den+=g.I*C.c[k]*C.c[k]});
    C.qd=C.jam?0:(den>0?num/den:0);
    comps.push(C);
  }
  s.comps=comps;
  for(const C of comps)C.gs.forEach((g,k)=>g.w=C.c[k]*C.qd);
}
/* ---- pose / retrait ---- */
function mz3Test(s,g,peg){   // peut-on poser la roue g sur l'axe peg ? { ok, meshes:[roues engrenées], clash:roue qui gêne }
  const p=MZ3_PEGS[peg];if(!p||p.bl||s.peg[peg])return{ok:false,why:'axe',meshes:[],clash:null};
  const meshes=[];let clash=null;
  for(const o of mz3Placed(s)){if(o===g)continue;const r=mz3Rel(p.x,p.y,g.z,o.x,o.y,o.z);if(r===1)meshes.push(o);else if(r===2&&!clash)clash=o}
  return{ok:!clash,why:clash?'dents':'',meshes,clash};
}
function mz3Place(s,g,peg){
  const p=MZ3_PEGS[peg];g.peg=peg;g.x=p.x;g.y=p.y;g.fl=null;g.ej=null;g.k=1;g.lift=0;g.stamp=++s.stamp;g.w=0;s.peg[peg]=g;s.placed++;
  const vit=s.comps.reduce((m,C)=>Math.max(m,Math.abs(C.qd)),0);
  mz3Topo(s);
  const C=s.comps.find(c=>c.gs.includes(g));
  if(C&&C.jam&&C.hasM)mz3Coince(s,g,C);
  else s.ev.push({k:'pose'},vit>1.2&&C&&C.hasM?{k:'clonk',v:Math.min(1,vit/5)}:{k:'pose2'});
  mz3Etincelle(s,p.x,p.y,10);
}
function mz3Retire(s,g){   // la roue quitte son axe (le train se sépare)
  if(g.peg>=0)s.peg[g.peg]=null;g.peg=-1;mz3Topo(s);
}
function mz3Coince(s,g,C){
  s.jam={t:0,g,C,nz:0};s.ev.push({k:'coince'});s.flash=Math.max(s.flash,.4);s.shake=Math.max(s.shake,1);
  const e=C.edge||[g,g];s.jam.x=(e[0].x+e[1].x)/2;s.jam.y=(e[0].y+e[1].y)/2;
  mz3Etincelle(s,s.jam.x,s.jam.y,40);
}
function mz3Etincelle(s,x,y,n){const R=Math.random,F=s.fx;for(let k=0;k<n;k++){const a=R()*6.283,sp=60+R()*R()*380;F.sp.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,age:0,life:.3+R()*.7})}}
function mz3Fumee(s,x,y,n,gros){const R=Math.random,F=s.fx;for(let k=0;k<n;k++)F.sm.push({x:x+(R()-.5)*20,y:y+(R()-.5)*14,vx:(R()-.5)*24,vy:-18-R()*28,age:-R()*.3,life:1.4+R()*1.2,r:(gros?18:9)+R()*(gros?22:10)})}
function mz3Vapeur(s,x,y,n,dir){const R=Math.random,F=s.fx;for(let k=0;k<n;k++){const a=(dir==null?R()*6.283:dir+(R()-.5)*.8),sp=50+R()*130;F.st.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,age:-R()*.15,life:.7+R()*.8,r:8+R()*12})}}
/* une roue part du plateau vers son emplacement dans le bac (vol en arc) */
function mz3Vers(s,g,x,y,dur,kind,peg,h0){g.fl={t:0,d:dur||.45,x0:g.x,y0:g.y,x1:x,y1:y,h:h0==null?26:h0,kind,peg,k0:g.k,k1:kind==='tray'?s.ts:1}}
function mz3Retour(s,g){mz3Vers(s,g,g.sx,g.sy,.5,'tray',-1)}
/* ---- dynamique ---- */
function mz3Phys(s,dt){
  const n=Math.max(1,Math.ceil(dt/.0083)),h=dt/n,L1=s.V;let dV=0;
  for(const C of s.comps){
    if(C.jam)continue;
    let Ie=C.hasM?MZ3.IROT:0,b=0,cf=0;
    C.gs.forEach((g,i)=>{const c=C.c[i];Ie+=g.I*c*c;b+=g.b*c*c;cf+=Math.abs(c)*g.cf});
    if(C.hasV){const iv=C.gs.indexOf(L1);cf+=Math.abs(C.c[iv])*MZ3.TLOCK}
    const bo=C.hasM?s.boost:1;
    for(let m=0;m<n;m++){
      const tq=C.hasM?MZ3.TAU0*bo*Math.max(-1,1-C.qd/(MZ3.W0*bo)):0,fr=b*C.qd+cf*Math.tanh(C.qd/.08);
      C.qd+=(tq-fr)/Ie*h;
      const dq=C.qd*h;C.gs.forEach((g,i)=>{g.th+=C.c[i]*dq});
      if(C.hasV&&C.hasM)dV+=C.c[C.gs.indexOf(L1)]*dq;
    }
    C.gs.forEach((g,i)=>{g.w=C.c[i]*C.qd});
    if(C.hasM){s.tk+=Math.abs(C.qd)*dt*MZ3.M.z/(2*Math.PI);if(s.tk>=2){s.tk-=2;s.ev.push({k:'tk',r:.85+.5*Math.min(1,Math.abs(C.qd)/MZ3.W0)})}}
  }
  if(dV!==0&&!s.win&&!s.sch)s.prog=Math.max(0,Math.min(s.open,s.prog+s.tgt*dV/(2*Math.PI)));
  return dV;
}
function mz3Vit(s){const C=s.comps.find(c=>c.hasM);return C?C.qd:0}
/* ---- boucle de jeu ---- */
function mz3Update(s,dt){
  mz3Fx(s,dt);
  // vols des roues (du bac vers un axe, d'un axe vers le bac…)
  for(const g of s.gears){
    if(g.fl){const f=g.fl;f.t+=dt;const u=Math.min(1,f.t/f.d),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      g.x=f.x0+(f.x1-f.x0)*e;g.y=f.y0+(f.y1-f.y0)*e;g.lift=f.h*Math.sin(Math.PI*u);g.k=f.k0+(f.k1-f.k0)*e;g.th+=dt*(f.kind==='tray'?6:3);
      if(u>=1){g.fl=null;g.lift=0;if(f.kind==='place'){const t=mz3Test(s,g,f.peg);if(t.ok)mz3Place(s,g,f.peg);else{g.x=g.sx;g.y=g.sy;g.k=s.ts}}else{g.x=g.sx;g.y=g.sy;g.k=s.ts}}
    }else if(g.ej){const e=g.ej;e.t+=dt;g.x+=e.vx*dt;g.y+=e.vy*dt;e.vy+=380*dt;g.th+=e.vr*dt;g.k=1+Math.min(1,e.t)*.9;g.lift=40*Math.min(1,e.t*2.5);if(e.t>1.5){g.ej=null;g.lift=0;g.k=s.ts;g.x=g.sx;g.y=g.sy}}
    else if(g.peg<0&&!(s.held&&s.held.g===g)){g.k+=(s.ts-g.k)*Math.min(1,dt*12);g.x+=(g.sx-g.x)*Math.min(1,dt*14);g.y+=(g.sy-g.y)*Math.min(1,dt*14);g.lift+=(0-g.lift)*Math.min(1,dt*14)}
    g.tint=Math.max(0,g.tint-dt*2);
  }
  if(s.held){const H=s.held;H.g.x+=(H.x-H.g.x)*Math.min(1,dt*30);H.g.y+=(H.y-H.g.y)*Math.min(1,dt*30);H.g.k+=(1.04-H.g.k)*Math.min(1,dt*16);H.g.lift+=(30-H.g.lift)*Math.min(1,dt*16)}
  if(s.msgT>0)s.msgT-=dt;
  if(s.done)return;
  if(s.win){mz3WinMaj(s,dt);mz3Phys(s,dt);return}
  if(s.rev){mz3Phys(s,dt);mz3RevMaj(s,dt);return}
  if(s.sch){mz3SchMaj(s,dt);return}
  s.t+=dt;if(s.t>=s.D){s.t=s.D;s.al=0;mz3Surchauffe(s);return}
  mz3Alerte(s,dt);
  mz3Phys(s,dt);
  // coincement : étincelles et fumée, puis la roue posée en dernier saute hors de son axe
  if(s.jam){
    const J=s.jam;if(!s.comps.some(c=>c.jam&&c.hasM)){s.jam=null;return}
    J.t+=dt;J.nz+=dt;s.shake=Math.max(s.shake,.55);
    if(J.nz>.11){J.nz=0;mz3Etincelle(s,J.x,J.y,7);if(Math.random()<.5)mz3Fumee(s,J.x,J.y,1);if(Math.random()<.35)s.ev.push({k:'zap'})}
    for(const g of J.C.gs)g.tint=Math.max(g.tint,.5+.3*Math.sin(J.t*40));
    if(J.t>=MZ3.JAM){
      const g=J.g;s.jam=null;if(g.peg>=0){mz3Etincelle(s,g.x,g.y,60);mz3Fumee(s,g.x,g.y,6);mz3Retire(s,g);mz3Vers(s,g,g.sx,g.sy,.6,'tray',-1,70);s.ev.push({k:'boom'})}
      s.t=Math.min(s.D-.5,s.t+MZ3.PEN);s.pen=2.2;s.flash=.8;s.shake=1.2;s.penalites++;
    }
  }else if(s.pen>0)s.pen-=dt;
  if(s.prog>=s.open-1e-6&&!s.win)mz3Gagne(s);
}
function mz3Alerte(s,dt){
  const reste=s.D-s.t,k=reste<MZ3.ALERTE?1-reste/MZ3.ALERTE:0,prev=s.al;s.al=k;
  if(k>0&&prev===0)s.ev.push({k:'alerte'});
  if(k>0){
    const per=reste>5?1:reste>2?.5:.25;s.bip=(s.bip||0)+dt;if(s.bip>=per){s.bip=0;s.ev.push({k:reste>5?'bip':'bip2'})}
    if(Math.random()<dt*(2+14*k)){const c=[[70,70,.8],[MZ3.IW-70,70,2.3],[70,MZ3.IH-70,-.8],[MZ3.IW-70,MZ3.IH-70,-2.3]][Math.floor(Math.random()*4)];mz3Vapeur(s,c[0],c[1],2,c[2])}
  }
}
/* ---- victoire : la serrure s'ouvre, la couronne saute, la porte du coffre s'ouvre ---- */
function mz3Gagne(s){s.win={t:0,ph:0};s.ev.push({k:'serre'});s.flash=.5;s.shake=1}
function mz3WinMaj(s,dt){
  const W=s.win;W.t+=dt;
  if(W.ph===0&&W.t>=.55){
    W.ph=1;s.ev.push({k:'clac'});s.flash=1.4;s.shake=2;s.V.open=0;const V=MZ3.V;
    mz3Etincelle(s,V.x,V.y,140);mz3Vapeur(s,V.x,V.y,40);
    for(let k=0;k<12;k++)s.fx.ring.push({a:k/12*6.283,t:-k*.012});
  }
  if(W.ph>=1){s.lit=Math.min(1,s.lit+dt*1.6);s.V.open=Math.min(1,(s.V.open||0)+dt*1.8)}
  if(W.ph===1&&W.t>=1.0){W.ph=2;s.ev.push({k:'porte'});mz3Confetti(s,160);const V=MZ3.V;mz3Etincelle(s,V.x-60,V.y,100);mz3Vapeur(s,260,378,20,-.3)}
  if(W.ph===2&&Math.random()<dt*20){const V=MZ3.V;mz3Etincelle(s,V.x-70+(Math.random()-.5)*120,V.y+(Math.random()-.5)*120,3)}
  if(W.t>=4.1)s.done='win';
}
function mz3Confetti(s,n){const R=Math.random,F=s.fx,C=['#ffd24a','#ff5a4a','#7be08a','#6fb7ff','#ffffff','#ff9ad0'];for(let k=0;k<n;k++)F.cf.push({x:MZ3.V.x-80+(R()-.5)*140,y:MZ3.V.y-30,vx:(R()-.5)*620-120,vy:-250-R()*520,r:R()*6.283,vr:(R()-.5)*20,age:0,life:1.8+R()*1.4,c:C[Math.floor(R()*C.length)],w:7+R()*8})}
/* ---- temps écoulé : la machine surchauffe, explose en éjectant toutes les roues, puis la solution se joue ---- */
function mz3Surchauffe(s){
  if(s.held){const g=s.held.g;s.held=null;s.cand=null;mz3Retour(s,g)}
  s.sch={t:0,ph:0};s.boost=1;s.ev.push({k:'surchauffe'});
}
function mz3SchMaj(s,dt){
  const S=s.sch;S.t+=dt;
  if(S.ph===0){
    s.boost=1+Math.min(1,S.t/1.2)*1.5;s.shake=Math.max(s.shake,.8+S.t*.9);
    if(Math.random()<dt*30)mz3Vapeur(s,MZ3.M.x+(Math.random()-.5)*80,MZ3.M.y-40,1,-1.57);
    if(Math.random()<dt*14)mz3Etincelle(s,MZ3.M.x,MZ3.M.y,4);
    mz3Phys(s,dt);
    if(S.t>=1.5){
      S.ph=1;s.boost=1;s.flash=1.8;s.shake=2.6;s.ev.push({k:'grosse'});
      const cx=MZ3.IW/2,cy=MZ3.IH/2,R=Math.random,F=s.fx;
      for(const g of s.gears){if(g.peg>=0&&!g.pre){const a=Math.atan2(g.y-cy,g.x-cx)+(R()-.5)*.5;g.ej={t:0,vx:Math.cos(a)*(260+R()*340),vy:Math.sin(a)*(200+R()*260)-260,vr:(R()-.5)*18};s.peg[g.peg]=null;g.peg=-1}}
      mz3Topo(s);
      for(let k=0;k<420;k++){const a=R()*6.283,sp=80+R()*R()*700;F.sp.push({x:cx+(R()-.5)*600,y:cy+(R()-.5)*300,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-80,age:0,life:.6+R()*1.4})}
      for(let k=0;k<30;k++)mz3Vapeur(s,R()*MZ3.IW,R()*MZ3.IH,1);
      for(let k=0;k<26;k++)mz3Fumee(s,R()*MZ3.IW,R()*MZ3.IH,1,true);
    }
  }else if(S.ph===1&&S.t>=3.1){s.sch=null;mz3Revele(s)}
}
function mz3Revele(s){
  for(const g of s.gears){if(g.pre)continue;g.fl=null;g.ej=null;if(g.peg>=0){s.peg[g.peg]=null;g.peg=-1}g.x=g.sx;g.y=g.sy;g.k=s.ts;g.lift=0}
  mz3Topo(s);s.prog=0;s.held=null;s.cand=null;s.jam=null;
  s.rev={k:0,t:-1.6,cur:null,fin:false,ft:0,n:s.sol.length};
}
function mz3RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>3.2)s.done='temps';return}
  if(R.t<0)return;
  if(!R.cur){
    if(R.k>=s.sol.length){R.fin=true;return}
    const e=s.sol[R.k];if(e.g.pre){R.k++;return}R.cur=e;mz3Vers(s,e.g,MZ3_PEGS[e.peg].x,MZ3_PEGS[e.peg].y,.55,'place',e.peg,60);s.ev.push({k:'pick'});return;
  }
  if(!R.cur.g.fl){R.cur=null;R.k++;R.t=-.18}
}
function mz3Fx(s,dt){
  const F=s.fx;s.flash=Math.max(0,s.flash-dt*2.4);s.shake=Math.max(0,s.shake-dt*1.6);
  for(const p of F.sp){p.age+=dt;p.vy+=520*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  for(const p of F.sm){p.age+=dt;if(p.age>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=14*dt}}
  for(const p of F.st){p.age+=dt;if(p.age>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-1.8*dt;p.vy*=1-1.8*dt;p.r+=30*dt}}
  for(const p of F.cf){p.age+=dt;p.vy+=520*dt;p.vx*=1-.6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt}
  for(const p of F.ring)p.t+=dt;
  F.sp=F.sp.filter(p=>p.age<p.life);F.sm=F.sm.filter(p=>p.age<p.life);F.st=F.st.filter(p=>p.age<p.life);F.cf=F.cf.filter(p=>p.age<p.life);F.ring=F.ring.filter(p=>p.t<1.2);
  if(s.win&&s.win.ph>=1&&s.V.open>0.01&&Math.random()<dt*9)mz3Vapeur(s,MZ3.M.x+40,MZ3.M.y-50,1,-1.3);
}
/* ---- gestes (coordonnées de l'image 1344×756) ---- */
function mz3Geo(W,H){const u=H/720,aw=W-250*u,sc=Math.min(H/MZ3.IH,aw/MZ3.IW);return{u,sc,ox:Math.max(0,(aw-MZ3.IW*sc)/2),oy:(H-MZ3.IH*sc)/2}}
function mz3Pt(fx,fy,W,H){const G=mz3Geo(W,H);return{x:(fx*W-G.ox)/G.sc,y:(fy*H-G.oy)/G.sc}}
function mz3Libre(s){return !(s.done||s.win||s.rev||s.sch)}
function mz3Saisit(s,x,y){   // roue sous le doigt : d'abord celles posées sur le plateau, puis celles du bac
  let best=null,bd=1e9;
  for(const g of s.gears){
    if(g.fl||g.ej||g.pre)continue;
    const r=g.peg>=0?mz3Rp(g.z)+10:mz3Ro(g.z)*s.ts+8,d=Math.hypot(g.x-x,g.y-y);
    if(d<r&&d<bd){best=g;bd=d}
  }
  return best;
}
function mz3Down(s,fx,fy,W,H){
  if(!mz3Libre(s))return;
  const P=mz3Pt(fx,fy,W,H),g=mz3Saisit(s,P.x,P.y);if(!g)return;
  if(g.peg>=0){mz3Retire(s,g);if(s.jam&&s.jam.g===g)s.jam=null}
  s.held={g,x:P.x,y:P.y};s.ev.push({k:'pick'});s.cand=null;s.hint=1;
}
function mz3Cand(s){
  const H=s.held;let best=-1,bd=MZ3.SNAP;
  for(let i=0;i<MZ3_PEGS.length;i++){const p=MZ3_PEGS[i];if(p.bl||s.peg[i])continue;const d=Math.hypot(p.x-H.x,p.y-H.y);if(d<bd){bd=d;best=i}}
  s.cand=best<0?null:{peg:best,res:mz3Test(s,H.g,best)};
}
function mz3Drag(s,fx,fy,W,H){
  if(!s.held||!mz3Libre(s))return;
  const P=mz3Pt(fx,fy,W,H);s.held.x=P.x;s.held.y=P.y-44;mz3Cand(s);
}
function mz3Up(s){
  const H=s.held;if(!H)return;s.held=null;const g=H.g,c=s.cand;s.cand=null;
  if(!mz3Libre(s)){mz3Retour(s,g);return}
  if(c&&c.res.ok){const p=MZ3_PEGS[c.peg];mz3Vers(s,g,p.x,p.y,.13,'place',c.peg,10);return}
  if(c&&!c.res.ok){s.msg='Les dents se touchent : ça ne rentre pas !';s.msgT=2.2;s.ev.push({k:'nope'});mz3Etincelle(s,g.x,g.y,6)}
  mz3Retour(s,g);
}
/* robot de test : pose toutes les roues de la solution directement */
function mz3Applique(s,n){const k=n==null?s.sol.length:n;for(let i=0;i<k;i++){const e=s.sol[i];if(e.g.peg<0)mz3Place(s,e.g,e.peg)}}
