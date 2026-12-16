/* v3.187 : le jeu « Le clocher » est supprimé ; ce fichier ne garde que le moteur de briques/pierres partagé par Notre-Dame et la petite église. */
const MJQ_BH=.34;                               // hauteur d'une pierre (largeur du socle = 1)
const MJQ_AZ=-Math.PI/4,MJQ_PI=.6155,MJQ_D=8;   // v3.146 : vue ISOMÉTRIQUE (projection orthogonale, tour vue à 45° et 35,26° d'inclinaison)
const MJQ_SC=.23;                               // pixels par unité = H·MJQ_SC (aucune perspective : tout garde sa taille)
const MJQ_MORT='rgba(238,224,198,.78)';         // mortier clair entre les briques
const MJQ_L=[-.45,.8,.55];
const mjqHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
/* ---------- petite algèbre 3×3 (corps rigides) ---------- */
function mjqRod(a,th){const c=Math.cos(th),s=Math.sin(th),t=1-c,x=a[0],y=a[1],z=a[2];
  return[t*x*x+c,t*x*y-s*z,t*x*z+s*y, t*x*y+s*z,t*y*y+c,t*y*z-s*x, t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
function mjqMul(A,B){const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return r}

/* v3.150 : adultes 15 étages au cycle 1, 25 au cycle 2 (+10), puis +10 % à chaque cycle suivant */
function mjqPush(s,pc){
  pc.R=pc.R||[1,0,0,0,1,0,0,0,1];pc.rest=false;pc.hit=0;pc.seed=pc.seed||0;
  s.pc.push(pc);if(s.pc.length>560)s.pc.splice(0,s.pc.length-560);
}
/* la pierre ratée (24 briques) tombe : elle part sur le côté et glisse sur le dessus de la tour (glace) avant de tomber */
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
