/* ============ CASSE-TÊTE 5 : « Le treuil de la délivrance » (v3.209, adultes seulement pour l'instant) ============
   Décor Gemini (assets/casse-tetes/c5_decor.jpg, 1344×756 : atelier de pierre, poutre de fer, deux rails, socle) + 2 images détourées :
   c5_cage (cage de fer avec le cadeau) et c5_manivelle (roue à poignée). Tout le reste est dessiné par le code (engrenages, treuil, chaîne, cliquet).
   PRINCIPE : on tourne la manivelle (le doigt fait des cercles autour d'elle). Une chaîne d'engrenages relie la manivelle au tambour du treuil ;
   chaque engrenage inverse le sens de rotation du suivant. La chaîne quitte le tambour par la GAUCHE (il faut le tourner dans le sens inverse des
   aiguilles d'une montre pour la dérouler) ou par la DROITE (sens des aiguilles). Un CLIQUET (roue à dents de scie + cliquet) interdit l'autre sens :
   dans le mauvais sens la manivelle tourne un tout petit peu puis se BLOQUE (clac, quelques secondes de blocage). Le bon sens de la manivelle se déduit donc
   de : côté de sortie de la chaîne + nombre d'engrenages. Tiré au hasard à chaque partie (nombre d'engrenages, tailles, côté de la chaîne, départ de la manivelle).
   Règle commune des casse-têtes : à la fin du chrono la solution est jouée (la manivelle tourne toute seule dans le bon sens), puis PERDU. */
const MZ5={IW:1344,IH:756,D:90,HX:1100,HY:376,CR:72,CHX:672,DY:100,KG:4.6,RD:24,CAGE_H:250,TOP0:151,END_B:648,AX:.515,AY:.105,
  RX:430,RR:54,RN:16,JAM:2.5,SPR_R:206,SPR_X:.499,SPR_Y:.505};
const MZ5_KF=MZ5.KG/3.5917;   // mz3Prof est calculé pour 3,5917 px par dent de rayon : on agrandit le profil
function mz5Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ5.IH,(W-250*u)/MZ5.IW),ox=Math.max(0,(W-250*u-MZ5.IW*sc)/2),oy=(H-MZ5.IH*sc)/2;
  return{u,sc,ox,oy};
}
function mz5Niveau(){
  const k=typeof MJK==='function'?MJK():1;
  return k>=1.2?{mids:[3,4],rdk:.85,jam:4}:{mids:[3,4],rdk:1,jam:MZ5.JAM};
}
/* génération : une ligne droite d'engrenages qui part du moyeu de la manivelle et finit exactement sur l'axe du tambour (distances = somme des rayons) */
function mz5Gen(P){
  const K=MZ5.KG,hub={x:MZ5.HX,y:MZ5.HY},rd=MZ5.RD*P.rdk;
  let m=0,wrap='L';
  for(let att=0;att<60000;att++){
    if(att%1500===0){m=P.mids[Math.floor(Math.random()*P.mids.length)];wrap=Math.random()<.5?'L':'R'}   // le nombre d'engrenages est tiré à part (sinon les petits nombres sortent trop souvent)
    const dc={x:MZ5.CHX+(wrap==='L'?rd:-rd),y:MZ5.DY};
    const dx=dc.x-hub.x,dy=dc.y-hub.y,Dist=Math.hypot(dx,dy),ux=dx/Dist,uy=dy/Dist;
    const z1=8+Math.floor(Math.random()*3),zl=12+Math.floor(Math.random()*5),zs=[z1];
    for(let i=0;i<m;i++)zs.push(8+Math.floor(Math.random()*13));
    zs.push(zl);
    let S=0;for(let i=0;i+1<zs.length;i++)S+=K*(zs[i]+zs[i+1]);
    if(Math.abs(S-Dist)>6)continue;   // l'axe du tambour est celui de la dernière roue (écart ≤ 6 px avec la cible : invisible)
    const gears=[];let d=0;
    for(let i=0;i<zs.length;i++){
      if(i)d+=K*(zs[i-1]+zs[i]);
      gears.push({z:zs[i],x:hub.x+ux*d,y:hub.y+uy*d,r:K*zs[i],ro:K*zs[i]+MZ3.MOD*MZ5_KF,th:0,k:i});
    }
    let ok=true;
    for(let i=1;i<gears.length;i++){const g=gears[i];
      if(g.y-g.ro<8||g.x+g.ro>1334||g.x-g.ro<6)ok=false;
      if(i<gears.length-1&&!(g.x-g.ro>=680||g.y+g.ro<=165))ok=false;   // pas dans le couloir de la cage (sauf tout en haut)
    }
    if(!ok)continue;
    for(let i=1;i<gears.length;i++)gears[i].th=mz3Phase(gears[i-1],gears[i]);   // les dents tombent exactement l'une dans l'autre
    const last=gears[gears.length-1],sgnD=(gears.length-1)%2?-1:1;           // sens du tambour par rapport à la manivelle
    const wrapSign=wrap==='L'?-1:1;                                          // gauche : le tambour doit tourner à l'envers (−1 = sens inverse des aiguilles)
    const travel=MZ5.END_B-(MZ5.TOP0+MZ5.CAGE_H),Utot=travel*zl/(rd*z1);
    return{wrap,wrapSign,sgnD,dir:wrapSign*sgnD,gears,rd,dcx:last.x,dcy:last.y,chainX:last.x+(wrap==='L'?-rd:rd),m,z1,zl,travel,Utot,
      pc:2*Math.PI/MZ5.RN*zl/z1,bl:.7*(2*Math.PI/MZ5.RN*zl/z1)};
  }
  throw new Error('mz5Gen : aucune disposition trouvée');
}
function mz5New(easy){
  const P=mz5Niveau(),g=mz5Gen(P);
  return Object.assign({easy:false,D:MZ5.D,t:0,al:0,bip:99,ev:[],done:0,th0:Math.random()*6.283,u:0,umax:0,gr:null,jam:0,jamT:P.jam,jamN:0,
    fx:{sp:[]},flash:0,shake:0,gb:null,win:null,rev:null,hint:0,sw:0,swv:0,cv:0,pPrev:0,msg:null,tk:0},g);
}
/* un déplacement de la manivelle de du radians dans le sens « descendre » (négatif = sens interdit par le cliquet) */
function mz5Turn(s,du){
  if(s.done||s.win||(s.rev&&!s.rev.auto))return;
  if(s.jam>0)return;
  const lock=Math.floor(s.umax/s.pc)*s.pc,umin=lock-s.bl;
  let nu=s.u+du,bloque=false;
  if(nu<umin){nu=umin;bloque=true}
  if(nu>s.Utot)nu=s.Utot;
  const t0=Math.floor(s.u/s.pc),t1=Math.floor(nu/s.pc);
  if(t1>t0)for(let i=0;i<Math.min(3,t1-t0);i++)s.ev.push({k:'clic'});
  s.u=nu;if(nu>s.umax)s.umax=nu;
  if(bloque&&du<0)mz5Jam(s);
  if(s.u>=s.Utot-1e-6&&!s.rev)mz5Arrive(s);
}
function mz5Jam(s){
  if(s.jam>0)return;
  s.jam=s.jamT;s.jamN++;s.ev.push({k:'bloque'});s.shake=.5;s.msg={t:0,txt:'BLOQUÉ !'};
  const R=Math.random,px=MZ5.RX+6,py=MZ5.DY-MZ5.RR-18;
  for(let k=0;k<34;k++){const a=-Math.PI*R(),sp=120+R()*320;s.fx.sp.push({x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,age:0,life:.3+R()*.5})}
}
function mz5Arrive(s){
  s.u=s.Utot;s.win={t:0};s.flash=.9;s.shake=.8;s.ev.push({k:'pose'},{k:'fin'});
  const R=Math.random;
  for(let k=0;k<110;k++){const a=-Math.PI*R(),sp=80+R()*380;s.fx.sp.push({x:MZ5.CHX+(R()-.5)*150,y:MZ5.END_B-8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7,age:0,life:.5+R()*.9,or:1})}
}
function mz5Update(s,dt){
  const F=s.fx;
  s.flash=Math.max(0,s.flash-dt*2.2);s.shake=Math.max(0,s.shake-dt*1.4);
  if(s.msg){s.msg.t+=dt;if(s.msg.t>1.8)s.msg=null}
  if(s.gb)s.gb.t+=dt;
  for(const p of F.sp){p.age+=dt;p.vy+=620*dt;p.vx*=1-.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  F.sp=F.sp.filter(p=>p.age<p.life);if(F.sp.length>700)F.sp.splice(0,F.sp.length-700);
  // balancement de la cage : elle suit les à-coups de la descente
  const p=Math.min(1,Math.max(0,s.u)/s.Utot),v=dt>0?(p-s.pPrev)*s.travel/dt:0,acc=dt>0?(v-s.cv)/dt:0;s.cv=v;s.pPrev=p;
  s.swv+=(-85*s.sw-3.2*s.swv-acc*.00009)*dt;s.sw+=s.swv*dt;s.sw=Math.max(-.07,Math.min(.07,s.sw));
  if(s.done)return;
  s.jam=Math.max(0,s.jam-dt);s.hint+=dt;
  if(s.win){s.win.t+=dt;if(s.win.t>3.9)s.done='win';return}
  if(s.rev){mz5RevMaj(s,dt);return}
  s.t+=dt;if(s.t>=s.D){s.t=s.D;s.al=0;s.jam=0;mz5Grosse(s);s.rev={auto:true,t:-1.8,fin:false,ft:0};return}
  mz2Alerte(s,dt);
  if(!s.gr&&s.u>0&&s.u<s.Utot&&v>20&&(s.tk-=dt)<=0){s.tk=.11;s.ev.push({k:'chaine'})}
}
/* temps écoulé : surchauffe (flash, secousse, vapeur et étincelles), puis la manivelle tourne toute seule dans le bon sens */
function mz5Grosse(s){
  const R=Math.random;
  s.gb={t:0};s.flash=1.4;s.shake=2;s.ev.push({k:'grosse'});
  for(const g of s.gears)for(let k=0;k<26;k++){const a=R()*6.283,sp=100+R()*520;s.fx.sp.push({x:g.x,y:g.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-120,age:0,life:.5+R()*1.2})}
}
function mz5RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>2.2)s.done='temps';return}
  if(R.t<0)return;
  const rate=s.Utot/5.5;
  mz5Turn(s,rate*dt);
  if(s.u>=s.Utot-1e-6){R.fin=true;s.ev.push({k:'pose'},{k:'fin'})}
}
/* ---- gestes : on pose le doigt près de la manivelle et on tourne autour d'elle ---- */
function mz5Tap(s,fx,fy,W,H){
  if(s.done||s.win||s.rev)return;
  const G=mz5Geo(W,H),hx=G.ox+MZ5.HX*G.sc,hy=G.oy+MZ5.HY*G.sc,px=fx*W-hx,py=fy*H-hy;
  if(Math.hypot(px,py)<MZ5.CR*G.sc*2.1)s.gr={a:Math.atan2(py,px),hx,hy};
  else s.msg={t:0,txt:'Prends la manivelle !'};
}
function mz5Drag(s,fx,fy,W,H){
  if(!s.gr||s.done||s.win||s.rev)return;
  const px=fx*W-s.gr.hx,py=fy*H-s.gr.hy;if(Math.hypot(px,py)<MZ5.CR*mz5Geo(W,H).sc*.35)return;   // doigt au centre : l'angle n'est pas fiable
  const a=Math.atan2(py,px);let d=a-s.gr.a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  s.gr.a=a;d=Math.max(-1,Math.min(1,d));
  mz5Turn(s,d*s.dir);
}
function mz5Up(s){s.gr=null}
function mz5Clavier(s,key){
  if(key==='ArrowRight'||key==='ArrowUp')mz5Turn(s,.22*s.dir);else if(key==='ArrowLeft'||key==='ArrowDown')mz5Turn(s,-.22*s.dir);
}
/* ---- dessin ---- */
function mz5Fond(s,W,H){
  if(!s.bg||s.bg.w!==W||s.bg.h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),G=mz5Geo(W,H),im=MJ.img.c5_decor;
    c.fillStyle='#17130f';c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,G.ox,G.oy,MZ5.IW*G.sc,MZ5.IH*G.sc);
    const gr=c.createRadialGradient(G.ox+160*G.sc,G.oy+40*G.sc,10,G.ox+160*G.sc,G.oy+40*G.sc,520*G.sc);gr.addColorStop(0,'rgba(255,190,110,.13)');gr.addColorStop(1,'rgba(255,190,110,0)');
    c.fillStyle=gr;c.fillRect(0,0,W,H);
    s.bg={w:W,h:H,cv};
  }
  return s.bg.cv;
}
function mz5Ombre(im,dx,dy,flou){   // ombre douce d'une image détourée (cuite une fois)
  const cv=document.createElement('canvas'),m=flou*3;cv.width=im.naturalWidth+2*m;cv.height=im.naturalHeight+2*m;const c=cv.getContext('2d');
  try{c.filter='blur('+flou+'px)'}catch(_){}
  c.drawImage(im,m,m);c.filter='none';c.globalCompositeOperation='source-in';c.fillStyle='#000';c.fillRect(0,0,cv.width,cv.height);
  return{cv,m,dx,dy};
}
function mz5Gear(g,gr,th,glow){
  const P=mz3Prof(gr.z);
  if(!gr.path){gr.path=new Path2D();P.pts.forEach((p,i)=>i?gr.path.lineTo(p[0],p[1]):gr.path.moveTo(p[0],p[1]));gr.path.closePath()}
  const k=MZ5_KF,r=P.rp,c=Math.cos(th),sn=Math.sin(th);
  g.save();g.translate(gr.x,gr.y);
  // ombre portée et épaisseur (fixes à l'écran)
  g.fillStyle='rgba(0,0,0,.38)';g.save();g.translate(7,10);g.rotate(th);g.scale(k,k);g.fill(gr.path);g.restore();
  g.save();g.translate(2.5,3.5);g.rotate(th);g.scale(k,k);g.fillStyle='#0d0c0a';g.fill(gr.path);g.restore();
  g.rotate(th);g.scale(k,k);
  const lx=(-.8*c-.8*sn)*r,ly=(.8*sn-.8*c)*r,lx2=-lx,ly2=-ly;   // lumière fixe en haut à gauche, retournée dans le repère de la roue
  const fg=g.createLinearGradient(lx,ly,lx2,ly2);fg.addColorStop(0,'#7a7268');fg.addColorStop(.5,'#3f3a34');fg.addColorStop(1,'#191613');
  g.fillStyle=fg;g.fill(gr.path);
  g.lineWidth=1.3/k;g.strokeStyle='rgba(235,210,170,.30)';g.stroke(gr.path);
  // jante intérieure, trous d'allègement, moyeu
  const rr=P.rr;
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=2.2/k;g.beginPath();g.arc(0,0,rr*.9,0,6.283);g.stroke();
  g.strokeStyle='rgba(220,200,165,.16)';g.lineWidth=1/k;g.beginPath();g.arc(0,0,rr*.9-2/k,0,6.283);g.stroke();
  if(gr.z>=11){
    const n=gr.z>=16?6:5,hr=rr*.2,hd=rr*.52;
    for(let i=0;i<n;i++){const a=i/n*6.283+.3;g.fillStyle='#120f0c';g.beginPath();g.arc(Math.cos(a)*hd,Math.sin(a)*hd,hr,0,6.283);g.fill();g.strokeStyle='rgba(200,180,150,.22)';g.lineWidth=1/k;g.beginPath();g.arc(Math.cos(a)*hd,Math.sin(a)*hd,hr,.6,2.6);g.stroke()}
  }
  const hb=Math.max(7,rr*.26),bg=g.createRadialGradient(-hb*.3,-hb*.3,1,0,0,hb);bg.addColorStop(0,'#c9a56a');bg.addColorStop(.6,'#8f6d3a');bg.addColorStop(1,'#4b3519');
  g.fillStyle=bg;g.beginPath();g.arc(0,0,hb,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.2/k;g.stroke();
  g.fillStyle='#2a2118';g.beginPath();g.arc(0,0,hb*.34,0,6.283);g.fill();
  if(glow>0){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,200,90,'+.5*glow+')';g.fill(gr.path)}
  g.restore();
}
function mz5Cliquet(g,s,thd,tm,G){   // arbre, roue à cliquet à dents de scie et cliquet : le sens libre est celui du bon sens du tambour
  const cx=MZ5.RX,cy=MZ5.DY,R=MZ5.RR,N=MZ5.RN,pitch=2*Math.PI/N,sg=s.wrapSign;
  // arbre entre la roue à cliquet et le tambour
  const x0=cx,x1=s.dcx-10,gy=g.createLinearGradient(0,cy-9,0,cy+9);gy.addColorStop(0,'#6b645b');gy.addColorStop(.45,'#3a3630');gy.addColorStop(1,'#14120f');
  g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x0,cy-7,x1-x0,18);g.fillStyle=gy;g.fillRect(x0,cy-9,x1-x0,18);
  g.fillStyle='#2b2722';for(const bx of [x0+105,x1-60]){g.fillRect(bx-13,cy-21,26,42);g.strokeStyle='rgba(220,200,165,.25)';g.lineWidth=1.4;g.strokeRect(bx-13,cy-21,26,42)}
  // roue à cliquet
  g.save();g.translate(cx,cy);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(6,9,R+4,0,6.283);g.fill();
  g.rotate(thd);
  g.beginPath();
  const root=R*.8,tip=R*1.06;
  for(let i=0;i<N;i++){
    const a=i*pitch;
    if(sg>0){g.lineTo(Math.cos(a)*tip,Math.sin(a)*tip);g.lineTo(Math.cos(a+pitch)*root,Math.sin(a+pitch)*root)}
    else{g.lineTo(Math.cos(a)*root,Math.sin(a)*root);g.lineTo(Math.cos(a+pitch)*tip,Math.sin(a+pitch)*tip)}
  }
  g.closePath();
  const fg=g.createLinearGradient(-R,-R,R,R);fg.addColorStop(0,'#6f675d');fg.addColorStop(.5,'#38342e');fg.addColorStop(1,'#15130f');g.fillStyle=fg;g.fill();
  g.strokeStyle='rgba(235,210,170,.3)';g.lineWidth=1.5;g.stroke();
  g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2;g.beginPath();g.arc(0,0,root*.78,0,6.283);g.stroke();
  for(let i=0;i<4;i++){const a=i*1.5708+.4;g.fillStyle='#110f0c';g.beginPath();g.arc(Math.cos(a)*root*.45,Math.sin(a)*root*.45,root*.17,0,6.283);g.fill()}
  g.fillStyle='#8f6d3a';g.beginPath();g.arc(0,0,R*.2,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.stroke();
  g.restore();
  // cliquet : il remonte sur la rampe de chaque dent et claque à la descente
  const al=-Math.PI/2-thd,f=(((al)/pitch)%1+1)%1,lift=sg>0?1-f:f;
  const jam=s.jam>0,pivx=cx+60,pivy=cy-R-26,tx=cx+3,ty=cy-(R*.8+(jam?0:lift)*R*.26)-1;
  const lv=Math.atan2(ty-pivy,tx-pivx),len=Math.hypot(tx-pivx,ty-pivy),la=-lift*.0;
  g.save();g.translate(pivx,pivy);g.rotate(lv+la);
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(0,-6+5);g.lineTo(len,0+5);g.lineTo(0,6+5);g.fill();
  const pg=g.createLinearGradient(0,-7,0,7);pg.addColorStop(0,jam?'#b04a3c':'#8a8176');pg.addColorStop(1,jam?'#4a1410':'#2a2722');
  g.fillStyle=pg;g.beginPath();g.moveTo(0,-7);g.lineTo(len-12,-5);g.lineTo(len,0);g.lineTo(len-12,5);g.lineTo(0,7);g.closePath();g.fill();g.strokeStyle='rgba(235,210,170,.35)';g.lineWidth=1.3;g.stroke();
  g.restore();
  g.fillStyle='#8f6d3a';g.beginPath();g.arc(pivx,pivy,8,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.4;g.stroke();g.fillStyle='#2a2118';g.beginPath();g.arc(pivx,pivy,3,0,6.283);g.fill();
  if(jam){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(tx,ty,0,tx,ty,46);gr.addColorStop(0,'rgba(255,90,60,'+(.55+.3*Math.sin(tm*30))+')');gr.addColorStop(1,'rgba(255,60,30,0)');g.fillStyle=gr;g.beginPath();g.arc(tx,ty,46,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
}
function mz5Maillon(g,x,y,face,lit){   // un maillon de chaîne (de face ou de profil)
  g.save();g.translate(x,y);
  if(face){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5.4;g.beginPath();g.ellipse(2,2.5,4.6,9.6,0,0,6.283);g.stroke();
    g.strokeStyle='#4a453d';g.lineWidth=4.4;g.beginPath();g.ellipse(0,0,4.6,9.6,0,0,6.283);g.stroke();
    g.strokeStyle='rgba(225,205,170,.5)';g.lineWidth=1.3;g.beginPath();g.ellipse(-.6,-.6,4.2,9.2,0,3.6,5.6);g.stroke()}
  else{g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-1.2,-8,4.4,17);g.fillStyle='#3a362f';g.fillRect(-2.2,-9,4.4,18);g.fillStyle='rgba(225,205,170,.35)';g.fillRect(-2.2,-9,1.4,18)}
  if(lit>0){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,200,90,'+.35*lit+')';g.beginPath();g.arc(0,0,9,0,6.283);g.fill()}
  g.restore();
}
function mz5Draw(g,s,W,H,tm){
  const G=mz5Geo(W,H),u=G.u,gl=s.win?Math.min(1,s.win.t*1.5):(s.rev&&s.rev.fin?1:0);
  const sk=Math.max(s.shake*s.shake,s.al>0?Math.pow(s.al,2.2)*1.05:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz5Fond(s,W,H),0,0);
  g.save();g.translate(G.ox,G.oy);g.scale(G.sc,G.sc);
  const cage=MJ.img.c5_cage,man=MJ.img.c5_manivelle;
  const p=Math.min(1,Math.max(0,s.u)/s.Utot),cy0=MZ5.TOP0+p*s.travel;
  const thc=s.th0+s.dir*s.u;                                   // angle de la manivelle (sens des aiguilles = positif)
  const thd=s.sgnD*(s.z1/s.zl)*(thc-s.th0);                    // angle du tambour (même sens que la dernière roue)
  // cliquet et arbre (à gauche, sur la poutre)
  mz5Cliquet(g,s,thd,tm,G);
  // chaîne (maillons qui pendent du tambour jusqu'à l'anneau de la cage)
  const dw=MZ5.CAGE_H*(cage&&cage.naturalWidth?cage.naturalWidth/cage.naturalHeight:.695),ringY=cy0+MZ5.AY*MZ5.CAGE_H,cxl=s.chainX-MZ5.AX*dw;
  const sw=s.sw;
  // ombre de la cage sur le mur
  if(cage&&cage.naturalWidth){
    if(!s.shC)s.shC=mz5Ombre(cage,16,12,4);
    g.globalAlpha=.42;g.drawImage(s.shC.cv,cxl-s.shC.m*MZ5.CAGE_H/cage.naturalHeight+16,cy0-s.shC.m*MZ5.CAGE_H/cage.naturalHeight+12,s.shC.cv.width*MZ5.CAGE_H/cage.naturalHeight,s.shC.cv.height*MZ5.CAGE_H/cage.naturalHeight);g.globalAlpha=1;
  }
  // ombre au sol sous la cage
  {const k=Math.pow(p,2);g.fillStyle='rgba(0,0,0,'+.38*k+')';g.beginPath();g.ellipse(s.chainX+6,MZ5.END_B-2,dw*.5,14,0,0,6.283);g.fill()}
  const pitch=18,top=s.dcy+2,nLink=Math.floor((ringY-8-top)/pitch);
  for(let i=0;i<=nLink;i++){const y=ringY-12-i*pitch;if(y<top)break;mz5Maillon(g,s.chainX+Math.sin(sw*3)*0,y,i%2===0,gl)}
  // la cage (suspendue par son anneau, qui se balance légèrement)
  if(cage&&cage.naturalWidth){
    const dh=MZ5.CAGE_H;
    g.save();g.translate(s.chainX,ringY);g.rotate(sw);g.translate(-s.chainX,-ringY);
    g.drawImage(cage,cxl,cy0,dw,dh);
    if(gl>0){g.globalCompositeOperation='lighter';const R=dh*.95,gr=g.createRadialGradient(s.chainX,cy0+dh*.62,0,s.chainX,cy0+dh*.62,R);gr.addColorStop(0,'rgba(255,215,110,'+.24*gl+')');gr.addColorStop(.5,'rgba(255,170,50,'+.1*gl+')');gr.addColorStop(1,'rgba(255,140,20,0)');g.fillStyle=gr;g.fillRect(s.chainX-R,cy0+dh*.62-R,2*R,2*R);g.globalCompositeOperation='source-over'}
    g.restore();
  }
  // anneau doré au sol quand la cage est posée
  if(gl>0){
    g.globalCompositeOperation='lighter';
    const q=gl*(.75+.25*Math.sin(tm*6));g.strokeStyle='rgba(255,200,80,'+.8*q+')';g.lineWidth=5;g.beginPath();g.ellipse(s.chainX+6,MZ5.END_B-4,dw*.62,20,0,0,6.283);g.stroke();
    g.strokeStyle='rgba(255,230,150,'+.45*q+')';g.lineWidth=12;g.beginPath();g.ellipse(s.chainX+6,MZ5.END_B-4,dw*.62,20,0,0,6.283);g.stroke();
    for(let r=0;r<10;r++){const a=-Math.PI*(r+.5)/10,L=150+60*Math.sin(r*2.3+tm*3);g.strokeStyle='rgba(255,215,120,'+.14*gl+')';g.lineWidth=9;g.beginPath();g.moveTo(s.chainX,MZ5.END_B-60);g.lineTo(s.chainX+Math.cos(a)*L*1.4,MZ5.END_B-60+Math.sin(a)*L);g.stroke()}
    g.globalCompositeOperation='source-over';
  }
  // engrenages (de la dernière à la première, la manivelle passe devant la première)
  const glow=s.win?Math.max(0,1-s.win.t*1.2):0;
  for(let i=s.gears.length-1;i>=0;i--){
    const gr=s.gears[i],th=gr.th+(i%2?-1:1)*(s.z1/gr.z)*(thc-s.th0)*(1);
    mz5Gear(g,gr,th,glow);
  }
  // tambour du treuil (devant la dernière roue) et chaîne enroulée
  {
    const cx=s.dcx,cy=s.dcy,rd=s.rd,bg=g.createRadialGradient(cx-rd*.35,cy-rd*.35,1,cx,cy,rd*1.25);bg.addColorStop(0,'#8a8073');bg.addColorStop(.55,'#413c35');bg.addColorStop(1,'#141210');
    g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(cx+5,cy+7,rd+6,0,6.283);g.fill();
    g.fillStyle=bg;g.beginPath();g.arc(cx,cy,rd+7,0,6.283);g.fill();g.strokeStyle='rgba(235,210,170,.35)';g.lineWidth=1.6;g.stroke();
    const nW=13,rw=rd+1.5;
    for(let i=0;i<nW;i++){const a=thd+i/nW*6.283,x=cx+Math.cos(a)*rw,y=cy+Math.sin(a)*rw;
      g.save();g.translate(x,y);g.rotate(a+Math.PI/2);
      if(i%2){g.fillStyle='#3a362f';g.fillRect(-9,-2.3,18,4.6);g.fillStyle='rgba(225,205,170,.35)';g.fillRect(-9,-2.3,18,1.5)}
      else{g.strokeStyle='#4f4a41';g.lineWidth=4;g.beginPath();g.ellipse(0,0,8,3.6,0,0,6.283);g.stroke();g.strokeStyle='rgba(225,205,170,.45)';g.lineWidth=1.2;g.beginPath();g.ellipse(0,0,7.6,3.2,0,3.4,5.4);g.stroke()}
      g.restore()}
    const cg=g.createRadialGradient(cx-4,cy-4,1,cx,cy,rd*.5);cg.addColorStop(0,'#c9a56a');cg.addColorStop(.6,'#8f6d3a');cg.addColorStop(1,'#4b3519');
    g.fillStyle=cg;g.beginPath();g.arc(cx,cy,rd*.42,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.4;g.stroke();
    g.fillStyle='#2a2118';g.beginPath();g.arc(cx,cy,rd*.14,0,6.283);g.fill();
    // maillon de départ de la chaîne qui pend (raccord)
    mz5Maillon(g,s.chainX,cy+10,true,gl);
  }
  // manivelle (devant la première roue) avec son ombre
  if(man&&man.naturalWidth){
    const k=2*MZ5.CR/(MZ5.SPR_R*2),dw2=man.naturalWidth*k,dh2=man.naturalHeight*k,ox=-MZ5.SPR_X*dw2,oy=-MZ5.SPR_Y*dh2;
    if(!s.shM)s.shM=mz5Ombre(man,0,0,5);
    g.save();g.translate(MZ5.HX,MZ5.HY);
    g.globalAlpha=.5;g.drawImage(s.shM.cv,-s.shM.m*k-MZ5.SPR_X*dw2+9,-s.shM.m*k-MZ5.SPR_Y*dh2+13,s.shM.cv.width*k,s.shM.cv.height*k);g.globalAlpha=1;
    const jt=s.jam>0?Math.sin(tm*70)*1.6:0;
    g.translate(jt,0);g.rotate(thc);g.drawImage(man,ox,oy,dw2,dh2);
    g.restore();
    // aide au départ : un anneau qui pulse autour de la manivelle et le doigt sur la poignée
    if(s.u<=0&&!s.rev&&!s.win&&s.hint<12){
      const pu=.5+.5*Math.sin(tm*4),hx=MZ5.HX+Math.cos(thc-.53)*MZ5.CR*.97,hy=MZ5.HY+Math.sin(thc-.53)*MZ5.CR*.97;
      g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,225,140,'+(.35+.4*pu)+')';g.lineWidth=4;g.setLineDash([14,12]);g.lineDashOffset=-tm*20;
      g.beginPath();g.arc(MZ5.HX,MZ5.HY,MZ5.CR*1.32,0,6.283);g.stroke();g.setLineDash([]);
      const gr=g.createRadialGradient(hx,hy,0,hx,hy,40);gr.addColorStop(0,'rgba(255,230,150,'+(.5+.3*pu)+')');gr.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gr;g.beginPath();g.arc(hx,hy,40,0,6.283);g.fill();g.restore();
    }
  }
  // étincelles
  g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const q of s.fx.sp){const k=q.age/q.life,a=Math.pow(1-k,.7);g.strokeStyle=q.or?(k<.4?'rgba(255,240,170,'+a+')':'rgba(255,170,50,'+a+')'):(k<.3?'rgba(255,250,225,'+a+')':k<.65?'rgba(255,170,60,'+a+')':'rgba(255,80,25,'+a+')');g.lineWidth=2.6*(1-k*.6);g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.03,q.y-q.vy*.03);g.stroke()}
  g.globalCompositeOperation='source-over';
  g.restore();   // fin du repère image
  if(s.gb&&s.gb.t<1.8){const kk=1-s.gb.t/1.8;g.fillStyle='rgba(255,110,40,'+.28*kk+')';g.fillRect(-20,-20,W+40,H+40)}
  if(s.al>0&&!s.rev)mz2AlerteDessin(g,s,W,H,tm);
  if(s.flash>0){g.fillStyle=(s.win?'rgba(255,235,170,':'rgba(255,255,255,')+Math.min(.9,s.flash*.9)+')';g.fillRect(-20,-20,W+40,H+40)}
  g.restore();
}
function mz5Hud(g,s,W,H,me,tm){
  const u=H/720,G=mz5Geo(W,H);mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,s.rev?'Solution…':'⬇ '+Math.round(Math.min(1,Math.max(0,s.u)/s.Utot)*100)+' %',null,'#ffe08a');
  const bx=(W-250*u)/2,by=H*.065;
  if(s.rev){g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  else if(s.al>0){const f=Math.floor(tm*6)%2===0;g.fillStyle=f?'rgba(210,0,0,.95)':'rgba(120,0,0,.95)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${28*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🚨 ALERTE ! Plus que '+Math.ceil(s.D-s.t)+' s',bx,by)}
  const c=mjCol(W,H);g.fillStyle='rgba(30,22,10,.72)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#ffe08a';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Fais descendre la cage',c.r-105*u,399*u);
  // « BLOQUÉ ! » à côté du cliquet
  if(s.msg){
    const a=Math.min(1,(1.8-s.msg.t)*2),hx=G.ox+(s.msg.txt==='BLOQUÉ !'?MZ5.RX+30:MZ5.HX-120)*G.sc,hy=G.oy+(s.msg.txt==='BLOQUÉ !'?MZ5.DY+95:MZ5.HY+MZ5.CR*1.9)*G.sc;
    g.save();g.globalAlpha=Math.max(0,a);g.font=`bold ${34*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=7*u;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(s.msg.txt,hx,hy);g.fillStyle=s.msg.txt==='BLOQUÉ !'?'#ff8a70':'#ffe08a';g.fillText(s.msg.txt,hx,hy);g.restore();
  }
  // victoire
  if(s.win&&s.win.t>.8){
    const a=Math.min(1,(s.win.t-.8)*1.6),cx=G.ox+MZ5.IW*G.sc/2,cy=H*.46;
    g.save();g.globalAlpha=a;g.fillStyle='rgba(20,12,4,.6)';rrect(g,cx-430*u,cy-70*u,860*u,140*u,30*u);g.fill();
    g.strokeStyle='rgba(255,215,110,.9)';g.lineWidth=3*u;rrect(g,cx-430*u,cy-70*u,860*u,140*u,30*u);g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe08a';g.font=`bold ${50*u}px Georgia,serif`;g.fillText('MÉCANISME DÉVERROUILLÉ',cx,cy-24*u);
    g.fillStyle='#fff';g.font=`bold ${42*u}px Georgia,serif`;g.fillText('CADEAU RÉCUPÉRÉ !',cx,cy+30*u);g.restore();
  }
}
function mjCasse5(me){
  return mjRunner(me,{
    son:{clic:[['click',1.7,.3]],bloque:[['ob_metal',.7,.9],['buzzer',.6,.35]],chaine:[['ob_metal',2.3,.08]],pose:[['ob_metaldrop',.9,.9],['lock',1,.6]],fin:[['fanfare',1,.7],['chime',1.1,.5]],
         alerte:[['sirene_police',1,.6],['buzzer',.7,.4]],bip:[['ob_beep',1.1,.55]],bip2:[['ob_beep',1.6,.75]],grosse:[['explosion',.7,1],['ob_break',.8,.8]]},
    nouveau:mz5New,maj:mz5Update,dessin:mz5Draw,hud:mz5Hud,tap:mz5Tap,drag:mz5Drag,up:mz5Up,clavier:mz5Clavier,
    intro:['Le treuil !','Tourne la manivelle en cercle pour faire descendre la cage 🎁','Les engrenages changent le sens : à toi de réfléchir !']
  });
}
