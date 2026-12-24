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
/* v3.162 : le dé est lancé dans TOUT l'écran (toile `#deStage`), part dans la direction du geste et rebondit sur les 4 bords comme une boule de billard,
   puis ralentit et s'arrête exactement AU CENTRE, face au joueur tiré. Trajectoire = ligne droite « dépliée » (méthode du billard) : les images du centre de l'écran
   par réflexion sont aux points (W/2 + k·W, H/2 + m·H) ; une droite du centre vers l'image (k,m) donne donc, une fois repliée, un parcours qui fait |k|+|m| rebonds
   et revient pile au centre. Le dé roule (rotation selon le chemin parcouru), plus une petite rotation de correction pour finir sur la bonne face. */
class De{
  constructor(cv,o){this.cv=cv;this.g=cv.getContext('2d');this.o=o||{};this.segs=[];this.n=0;this.S=0;this.W=0;this.H=0;this.s=0;this.M=DEM.mm(DEM.rot([0,1,0],.6),DEM.rot([1,0,0],.5));this.th=null;this.t=0;this.x=0;this.y=0;this.zm=1;this.zt=1}
  dims(W,H){this.W=W;this.H=H;this.S=W;this.s=H*.11;this.x=W/2;this.y=H/2}
  resize(){
    const r=this.cv.getBoundingClientRect();if(r.width<10||r.height<10)return;
    const k=Math.min(window.devicePixelRatio||1,2),W=Math.round(r.width*k),H=Math.round(r.height*k);
    this.kc=W/r.width;   // v3.166b : pixels de la toile par pixel d'écran (le doigt est mesuré en pixels d'écran)
    if(W===this.S&&H===this.H)return;this.dims(W,H);this.cv.width=W;this.cv.height=H;
  }
  setSegs(a){this.segs=a;this.n=a.length}
  build(){}
  rest(){}
  faceDe(j){return DE_G.faces.find(f=>f.joueur===j)}
  /* position à l'instant u (0..1) : renvoie x, y (pixels de la toile) et les compteurs de rebonds déjà faits */
  _pos(th,u){
    const f=1-Math.pow(1-u,1.6),U=th.x0+(th.Wp/2+th.k*th.Wp-th.x0)*f,V=th.y0+(th.Hp/2+th.m*th.Hp-th.y0)*f;   // v3.166 : départ à l'endroit où le doigt a lâché le dé, arrivée au centre
    const tri=(X,L)=>{const m=((X%(2*L))+2*L)%(2*L);return m<=L?m:2*L-m};
    const nx=Math.abs(Math.floor(U/th.Wp)),ny=Math.abs(Math.floor(V/th.Hp));
    return{x:th.r+tri(U,th.Wp),y:th.r+tri(V,th.Hp),f,nx,ny,nb:nx+ny};
  }
  /* lancer : le résultat (indice du joueur T) est déjà décidé. opt : dur (s), dx/dy (direction du geste), n (nombre de rebonds, 3 à 8) */
  spin(T,opt={}){
    return new Promise(res=>{
      const W=this.W||880,H=this.H||400,s=this.s||H*.16,r=s*1.3,Wp=Math.max(10,W-2*r),Hp=Math.max(10,H-2*r);
      let dx=opt.dx,dy=opt.dy;if(!(Math.hypot(dx||0,dy||0)>0)){const a=Math.random()*6.283;dx=Math.cos(a);dy=Math.sin(a)}
      const n=Math.max(3,Math.min(14,Math.round(opt.n||8)));
      const x0=Math.max(0,Math.min(Wp,(opt.x0==null?W/2:opt.x0)-r)),y0=Math.max(0,Math.min(Hp,(opt.y0==null?H/2:opt.y0)-r));
      let best=null;                                         // (k,m) : |k|+|m| = n rebonds, direction la plus proche du geste
      for(let k=0;k<=n;k++){const m=n-k;for(const a of(k?[1,-1]:[1]))for(const b of(m?[1,-1]:[1])){const ux=Wp/2+k*a*Wp-x0,uy=Hp/2+m*b*Hp-y0,c=(ux*dx+uy*dy)/(Math.hypot(ux,uy)*Math.hypot(dx,dy)||1);if(!best||c>best.c)best={k:k*a,m:m*b,c}}}
      const D=opt.dur||4.5,fa=DE_G.faces.filter(f=>f.joueur===T),f=fa[Math.floor(Math.random()*fa.length)];
      const th={t:0,D,Q:f.Q,k:best.k,m:best.m,x0,y0,Wp,Hp,r,res,T,rebond:0,rx:0,ry:0,mr:[this.M.slice()]};
      // rotation « le dé roule » : on la calcule d'avance le long du chemin (480 pas), puis on ajoute une rotation de correction pour finir exactement sur la face tirée
      const N=480;let M=this.M.slice(),prev=this._pos(th,0);
      for(let i=1;i<=N;i++){
        const q=this._pos(th,i/N),vx=q.x-prev.x,vy=-(q.y-prev.y),d=Math.hypot(vx,vy);
        if(d>1e-6)M=DEM.mm(DEM.rot([-vy/d,vx/d,0],d/(s*.95)),M);
        th.mr.push(M);prev=q;
      }
      th.N=N;const {ax,ang}=DEM.axe(DEM.mm(f.Q,DEM.tr(th.mr[N])));th.ax=ax;th.ang=ang;
      this.th=th;
    });
  }
  update(dt){
    dt=Math.min(.05,dt);this.t+=dt;
    this.zm+=(this.zt-this.zm)*Math.min(1,dt*4.5);   // v3.237 : zoom sur le dé arrêté
    if(this.sq){this.sq.t+=dt;if(this.sq.t>.12)this.sq=null}
    const th=this.th;
    if(th){
      th.t+=dt;const u=Math.min(1,th.t/th.D),q=this._pos(th,u);
      this.x=q.x;this.y=q.y;
      this.M=DEM.mm(DEM.rot(th.ax,th.ang*q.f),th.mr[Math.min(th.N,Math.round(u*th.N))]);
      while(th.rebond<q.nb){th.rebond++;if(this.o.hit)this.o.hit(th.rebond-1)}   // un son à chaque rebond sur un bord
      if(q.nx>th.rx){th.rx=q.nx;this.sq={t:0,ax:'x'}}else if(q.ny>th.ry){th.ry=q.ny;this.sq={t:0,ax:'y'}}   // écrasement de la balle contre la paroi
      if(u>=1){this.M=th.Q.slice();this.th=null;this.x=this.W/2;this.y=this.H/2;th.res(th.T)}
      return;
    }
    if(this.held){   // v3.166 : le dé est tenu au bout du doigt : il suit, roule et reste dans le terrain
      const h=this.held,r=this.s*1.3,tx=Math.max(r,Math.min(this.W-r,h.x)),ty=Math.max(r,Math.min(this.H-r,h.y)),px=this.x,py=this.y;
      const k=Math.min(1,dt*30);this.x+=(tx-this.x)*k;this.y+=(ty-this.y)*k;
      const vx=this.x-px,vy=-(this.y-py),d=Math.hypot(vx,vy);
      if(d>1e-6)this.M=DEM.mm(DEM.rot([-vy/d,vx/d,0],d/(this.s*.95)),this.M);
      return}
    const cx0=this.W/2,cy0=this.H/2,kb=Math.min(1,dt*9);
    this.x+=(cx0-this.x)*kb;this.y+=(cy0-this.y)*kb;   // retour doux au centre (dé relâché sans lancer)
    const cur=(typeof S!=='undefined'&&S&&S.phase!=='smallReady'&&S.current>=0)?S.current:-1;
    if(cur>=0){   // joueur désigné : le dé reste face à nous, au centre
      const f=this.faceDe(cur);if(f)this.M=f.Q.slice();return}
    // attente : le dé tourne doucement sur lui-même au centre de l'écran
    this.M=DEM.mm(DEM.rot([0,1,0],dt*.7),DEM.mm(DEM.rot([1,0,0],dt*.22),this.M));
    this.y+=this.s*.06*Math.sin(this.t*2.1)*dt*6;
  }
  grab(x,y){const k=this.kc||1;this.held={x:x*k,y:y*k}}
  move(x,y){if(this.held){const k=this.kc||1;this.held.x=x*k;this.held.y=y*k}}
  release(){this.held=null}
  hit(x,y){const k=this.kc||1;return Math.hypot(x*k-this.x,y*k-this.y)<=this.s*2.3}
  draw(){
    if(!this.S)this.resize();
    const g=this.g,W=this.W,H=this.H;if(!W||!this.segs.length)return;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
    const zm=this.zm||1,s=this.s*zm,cx=this.x,cy=this.y-(zm-1)*this.H*.09,Dc=5.2,fz=z=>Dc/(Dc-z),S=s*3.03;
    g.save();
    if(this.sq){const k=1-.22*Math.sin(Math.PI*this.sq.t/.12),sx=this.sq.ax==='x'?k:1/Math.sqrt(k),sy=this.sq.ax==='y'?k:1/Math.sqrt(k);   // balle qui s'écrase puis rebondit
      g.translate(cx,cy);g.scale(sx,sy);g.translate(-cx,-cy)}
    // ombre portée (légèrement en bas à droite)
    const gr=g.createRadialGradient(cx+s*.2,cy+s*.3,s*.2,cx+s*.2,cy+s*.3,s*1.25);gr.addColorStop(0,'rgba(0,0,0,.38)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(cx+s*.2,cy+s*.3,s*1.25,0,7);g.fill();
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
    g.restore();g.setTransform(1,0,0,1,0,0);
  }
}
function de_rgb(hex){const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex||'');return m?[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)]:[136,136,136]}
