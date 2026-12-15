/* ============ v3.141 : DÉ 3D (v3.142 : à 20 FACES, d20) qui désigne le joueur (remplace la petite roue) ============
   Dé à 10 faces (trapézoèdre pentagonal) : chaque joueur a 2 faces (une en haut, une en bas), couleur du joueur + avatar.
   Le tirage (pondéré en secret, `weightedPlayer`) est décidé AVANT le lancer ; le dé rebondit, tourne, puis s'arrête face au joueur
   avec la face du joueur tiré tournée vers nous. Moteur 3D maison : matrices 3×3, perspective simple, faces triées du loin au proche. */
const DEM={
  mm(A,B){const C=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C},
  mv(M,v){return[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]]},
  tr(M){return[M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8]]},
  rot(a,ang){const c=Math.cos(ang),s=Math.sin(ang),t=1-c,x=a[0],y=a[1],z=a[2];
    return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]},
  sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]},
  dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]},
  crs(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]},
  nrm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
  axe(R){   // axe et angle d'une rotation
    const c=Math.max(-1,Math.min(1,(R[0]+R[4]+R[8]-1)/2)),ang=Math.acos(c);
    if(ang<1e-4)return{ax:[0,1,0],ang:0};
    if(ang>Math.PI-1e-3){   // demi-tour : l'axe est la colonne la plus grande de (R+I)
      let best=null,bl=-1;for(let j=0;j<3;j++){const v=[R[j]+(j===0?1:0),R[3+j]+(j===1?1:0),R[6+j]+(j===2?1:0)],l=Math.hypot(v[0],v[1],v[2]);if(l>bl){bl=l;best=v}}
      return{ax:DEM.nrm(best),ang:Math.PI}}
    const s=2*Math.sin(ang);return{ax:[(R[7]-R[5])/s,(R[2]-R[6])/s,(R[3]-R[1])/s],ang}}
};
/* géométrie du dé (v3.142) : ICOSAÈDRE = vrai d20 de Donjons et Dragons, 20 faces triangulaires, 4 faces par joueur, jamais deux faces voisines du même joueur. */
const DE_G=(()=>{
  const ph=(1+Math.sqrt(5))/2,raw=[];
  for(const a of[-1,1])for(const b of[-ph,ph]){raw.push([0,a,b]);raw.push([a,b,0]);raw.push([b,0,a])}
  const V=raw.map(DEM.nrm);
  let ed=9;for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)ed=Math.min(ed,Math.hypot(...DEM.sub(V[i],V[j])));
  const adj=(i,j)=>Math.hypot(...DEM.sub(V[i],V[j]))<ed*1.01,tri=[];
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(adj(i,j))for(let k=j+1;k<12;k++)if(adj(i,k)&&adj(j,k))tri.push([i,j,k]);
  // coloration : 5 joueurs, 4 faces chacun, deux faces qui se touchent par une arête n'ont jamais le même joueur
  const voisin=tri.map((t,i)=>tri.map((u,j)=>j!==i&&t.filter(x=>u.includes(x)).length===2?j:-1).filter(j=>j>=0));
  const col=new Array(20).fill(-1),nb=[0,0,0,0,0];
  const rec=i=>{if(i===20)return true;for(let c=0;c<5;c++){if(nb[c]>=4||voisin[i].some(j=>col[j]===c))continue;col[i]=c;nb[c]++;if(rec(i+1))return true;col[i]=-1;nb[c]--}return false};
  if(!rec(0))for(let i=0;i<20;i++)col[i]=i%5;
  const faces=tri.map((t,i)=>{
    const v=t.map(x=>V[x]);let cen=[0,0,0];v.forEach(p=>{cen=[cen[0]+p[0]/3,cen[1]+p[1]/3,cen[2]+p[2]/3]});
    const n=DEM.nrm(cen);
    let up=DEM.sub(v[0],cen);up=DEM.nrm(DEM.sub(up,n.map(x=>x*DEM.dot(up,n))));   // vers un sommet : le triangle a la pointe en haut
    const right=DEM.crs(up,n);
    return{v,n,cen,up,right,Q:[right[0],right[1],right[2],up[0],up[1],up[2],n[0],n[1],n[2]],joueur:col[i],haut:cen[1]>0,vois:voisin[i]}});
  return{faces,H:1,a:0};
})();
class De{
  constructor(cv,o){this.cv=cv;this.g=cv.getContext('2d');this.o=o||{};this.segs=[];this.n=0;this.S=0;this.R=0;this.M=DEM.mm(DEM.rot([0,1,0],.6),DEM.rot([1,0,0],.5));this.th=null;this.t=0;this.rep=0}
  resize(){
    const r=this.cv.getBoundingClientRect();if(r.width<10)return;
    const S=Math.round(r.width*Math.min(window.devicePixelRatio||1,2.5));
    if(S===this.S)return;this.S=S;this.R=S*.3;this.cv.width=S;this.cv.height=S;
  }
  setSegs(a){this.segs=a;this.n=a.length}
  build(){}
  rest(){}
  faceDe(j){return DE_G.faces.find(f=>f.joueur===j)}
  /* lancer : le résultat (indice du joueur T) est déjà décidé ; `opt.dur` = durée totale */
  spin(T,opt={}){
    return new Promise(res=>{
      const D=opt.dur||3.8,fa=DE_G.faces.filter(f=>f.joueur===T),f=fa[Math.floor(Math.random()*fa.length)];   // une des 4 faces du joueur
      const M0=this.M,rel=DEM.mm(f.Q,DEM.tr(M0)),{ax,ang}=DEM.axe(rel);
      // 2e axe (perpendiculaire) pour faire « culbuter » le dé ; il s'annule au début et à la fin : l'arrivée est exacte
      let p=DEM.nrm(DEM.crs(ax,[Math.random()-.5,Math.random()-.5,Math.random()-.5]));if(!isFinite(p[0]))p=[1,0,0];
      const sens=Math.random()<.5?1:-1;
      const hs=[.5,.26,.12,.05],c=.78*D/hs.reduce((s,h)=>s+Math.sqrt(h),0);
      const vols=hs.map(h=>({h,T:c*Math.sqrt(h)})),fin=vols.reduce((s,v)=>s+v.T,0);
      this.th={t:0,D,Q:f.Q,M0,ax,tot:sens>0?ang+Math.PI*2*3:ang-Math.PI*2*3+(ang>0?0:0),p,B:1.3,vols,fin,res,T,x0:this.x||0,rebond:0,dir:Math.random()<.5?-1:1};
      if(sens<0)this.th.tot=ang-Math.PI*2*3;   // tourne dans l'autre sens
    });
  }
  update(dt){
    dt=Math.min(.05,dt);this.t+=dt;
    const th=this.th;
    if(th){
      th.t+=dt;const u=Math.min(1,th.t/th.D),e=1-Math.pow(1-u,2.2);
      const R1=DEM.rot(th.ax,th.tot*e),R2=DEM.rot(th.p,th.B*Math.sin(Math.PI*4*u)*(1-u));
      this.M=DEM.mm(R2,DEM.mm(R1,th.M0));
      // hauteur : suite de rebonds de plus en plus petits
      let t=th.t,h=0,i=0;for(;i<th.vols.length;i++){const v=th.vols[i];if(t<v.T){const q=t/v.T;h=v.h*4*q*(1-q);break}t-=v.T}
      this.h=i<th.vols.length?h:0;
      if(i>th.rebond){th.rebond=i;if(this.o.hit)this.o.hit(i)}   // un son à chaque rebond
      this.x=th.x0*(1-u)+th.dir*.26*Math.sin(Math.PI*2*u)*(1-u);
      if(u>=1){this.M=th.Q.slice();this.th=null;this.h=0;this.x=0;th.res(th.T)}
      return;
    }
    const cur=(typeof S!=='undefined'&&S&&S.phase!=='smallReady'&&S.current>=0)?S.current:-1;
    if(cur>=0){   // joueur désigné : le dé reste face à nous
      const f=this.faceDe(cur);if(f)this.M=f.Q.slice();this.h=0;this.x=0;return}
    // attente : le dé tourne doucement sur lui-même (rotation continue, sans saut)
    this.M=DEM.mm(DEM.rot([0,1,0],dt*.7),DEM.mm(DEM.rot([1,0,0],dt*.22),this.M));
    this.h=.035+.012*Math.sin(this.t*2.1);this.x=0;
  }
  draw(){
    const g=this.g,S=this.S;if(!S||!this.segs.length)return;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);
    const s=S*.33,cx=S*.5+(this.x||0)*S,h=this.h||0,cy=S*.58-h*S*.5,Dc=5.2,fz=z=>Dc/(Dc-z);
    // ombre sur la table
    const sh=Math.max(0,1-h*1.3);
    g.save();g.fillStyle='rgba(0,0,0,'+(.34*sh).toFixed(3)+')';g.beginPath();g.ellipse(cx,S*.9,s*1.05*(.55+.45*sh),s*.2*(.55+.45*sh),0,0,7);g.fill();g.restore();
    const M=this.M,L=DEM.nrm([-.45,.7,.7]),fs=[];
    for(const f of DE_G.faces){
      const n=DEM.mv(M,f.n),c=DEM.mv(M,f.cen);
      const pr=f.v.map(p=>{const q=DEM.mv(M,p),k=fz(q[2]);return[cx+q[0]*s*k,cy-q[1]*s*k,q[2]]});
      const cc=[cx+c[0]*s*fz(c[2]),cy-c[1]*s*fz(c[2])];
      // la face est visible si sa normale regarde la caméra (placée en z = Dc)
      const vis=DEM.dot(n,[-c[0],-c[1],Dc-c[2]])>0;
      if(vis)fs.push({f,n,c,pr,z:c[2],cc});
    }
    fs.sort((a,b)=>a.z-b.z);
    for(const o of fs){
      const f=o.f,p=this.segs[f.joueur]||{col:'#888'},col=p.col||'#888';
      const lit=.5+.5*Math.max(0,DEM.dot(o.n,L)),amb=.42+.58*lit;
      const rgb=de_rgb(col),sc=k=>'rgb('+rgb.map(v=>Math.round(Math.min(255,v*k))).join(',')+')';
      const poly=(pts,fill,lw,st)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(st){g.lineWidth=lw;g.strokeStyle=st;g.lineJoin='round';g.stroke()}};
      // bord coloré (couleur du joueur) puis plaque crème au centre de la face (l'avatar s'y lit bien de loin)
      poly(o.pr,sc(amb),Math.max(2,S*.006),'rgba(12,8,30,.85)');
      const cc=o.cc,pin=o.pr.map(q=>[cc[0]+(q[0]-cc[0])*.8,cc[1]+(q[1]-cc[1])*.8]);
      poly(pin,'rgb('+[255,246,222].map(v=>Math.round(v*(.72+.28*lit))).join(',')+')',Math.max(1,S*.004),'rgba(0,0,0,.35)');
      // avatar posé sur la face (transformation affine : la face est un plan, on projette ses axes droite / haut)
      if(o.n[2]>.12){
        const O=[o.cc[0],o.cc[1]],pt=v=>{const q=DEM.mv(M,[f.cen[0]+v[0],f.cen[1]+v[1],f.cen[2]+v[2]]),k=fz(q[2]);return[cx+q[0]*s*k,cy-q[1]*s*k]};
        const pr=pt(f.right),pu=pt(f.up);
        g.save();g.setTransform(pr[0]-O[0],pr[1]-O[1],pu[0]-O[0],pu[1]-O[1],O[0],O[1]);
        // O est le centre de la face (cen) : on y dessine, face-locale (x droite, y haut), en retournant y pour l'image
        g.transform(1,0,0,-1,0,0);
        const im=avImg(p.avId),sz=.47;
        if(im){g.globalAlpha=.55+.45*Math.min(1,o.n[2]*2);g.drawImage(im,-sz/2,-sz/2,sz,sz)}
        else{g.font='.5px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.emo||'',0,0)}
        g.restore();
      }
    }
    g.setTransform(1,0,0,1,0,0);
  }
}
function de_rgb(hex){const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex||'');return m?[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)]:[136,136,136]}
