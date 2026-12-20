/* ============ CASSE-TÊTE 6 : « Le poids du cadeau » (v3.212, adultes seulement) — remplace le treuil ============
   Décor Gemini (assets/casse-tetes/c6_decor.jpg, 1344×756 : atelier de lutin, poutre en haut, établi en bas à gauche, socle en bas à droite) + la cage du
   cadeau (c5_cage). Tout le reste est dessiné par le code : poulies, cordes, poids, plateau, régulateur.
   PRINCIPE (physique vraie, aucun résultat écrit à l'avance) : UNE corde relie le plateau (à gauche) à la cage (à droite) en passant sur deux poulies fixes
   fixées à la poutre. La corde a la même tension T partout. La cage pèse M (écrit sur sa plaque) et est portée par nc brins (1, ou 2 si on pose la poulie
   mobile de la cage) ; le plateau pèse mt (somme des poids posés dessus) et est porté par nw brins. Équilibre : nc·T = M et nw·T = mt, donc  M·nw = mt·nc.
   Le joueur pose des poids sur le plateau et ajoute / retire les poulies mobiles (touche la poulie en pointillés). TESTER :
     • équilibre exact → le frein se desserre, la cage descend doucement jusqu'au socle (gagné) ;
     • cage trop lourde → elle tombe (accélération = g·(M − mt·r)/(M + mt·r²), r = nc/nw) et le frein de sécurité la rattrape ;
     • plateau trop lourd → la cage remonte jusqu'à ce que le plateau cogne l'établi. Un test raté coûte 3 s.
   Règle commune des casse-têtes : à la fin du chrono (90 s) la solution est jouée toute seule (poulies, poids, test), puis PERDU. Chaque partie est tirée au
   hasard (poids disponibles, masse de la cage, poulie par défaut) et vérifiée résoluble (1 à 3 solutions, jamais la configuration de départ). */
const MZ6={IW:1344,IH:756,D:90,PEN:3,XA:610,XB:1100,PY:122,PR:24,MR:22,BEAM:92,YC0:345,CH:190,AX:.515,AY:.105,YW0:430,WLIM:520,LAND:95,SAFE:55,G:900,
  PLW:300,BENCH:552,SLOTS:[40,106,172,238,304,370,750,814,878],BRX:855,YOKE:70};
const MZ6_COL=['#e8c040','#ec8a3c','#d9514a','#c45c9e','#6e6ed4','#3f9fd0','#3fb27f','#93b542','#b98560','#7f8e9c','#e8708f','#4fb8b8','#a67fe6','#d3a02e','#5a8f3c'];
function mz6Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ6.IH,(W-250*u)/MZ6.IW),ox=Math.max(0,(W-250*u-MZ6.IW*sc)/2),oy=(H-MZ6.IH*sc)/2;
  return{u,sc,ox,oy};
}
function mz6WD(m){return{w:36+m*1.7,h:32+m*2.3}}
function mz6Niveau(){
  const k=typeof MJK==='function'?MJK():1;
  return k>=1.2?{wp:true,n:7,Mmax:36}:{wp:false,n:5,Mmax:24};
}
/* ---- énigme : solutions = (configuration de poulies, ensemble de poids) avec M·nw = somme·nc ---- */
function mz6Fit(ms,mask){let t=-6;for(let i=0;i<ms.length;i++)if(mask>>i&1)t+=mz6WD(ms[i]).w+6;return t<=MZ6.PLW-20}
function mz6Sols(M,ms,cfgs){
  const out=[],n=ms.length;
  for(const c of cfgs)for(let k=1;k<(1<<n);k++){
    let sm=0,cnt=0;for(let i=0;i<n;i++)if(k>>i&1){sm+=ms[i];cnt++}
    if(M*c[1]===sm*c[0]&&mz6Fit(ms,k))out.push({nc:c[0],nw:c[1],mask:k,c:cnt});
  }
  return out;
}
function mz6Gen(P){
  const pool=[1,2,3,4,5,6,7,8,9,10,12,14,15],R=Math.random;
  const cfgs=P.wp?[[1,1],[2,1],[1,2],[2,2]]:[[1,1],[2,1]];
  for(let att=0;att<30000;att++){
    const def=P.wp?cfgs[Math.floor(R()*cfgs.length)]:cfgs[0];
    const ms=pool.slice().sort(()=>R()-.5).slice(0,P.n).sort((a,b)=>a-b);
    const tg=cfgs.filter(c=>c!==def),c=tg[Math.floor(R()*tg.length)];
    const k0=2+Math.floor(R()*3);let sm=0;
    for(const i of ms.map((_,i)=>i).sort(()=>R()-.5).slice(0,k0))sm+=ms[i];
    const M=sm*c[0]/c[1];
    if(M!==Math.floor(M)||M<6||M>P.Mmax)continue;
    const sols=mz6Sols(M,ms,cfgs);
    if(!sols.length||sols.length>3)continue;
    if(sols.some(o=>o.nc===def[0]&&o.nw===def[1]))continue;   // la configuration de départ n'est jamais une solution : il faut manipuler les poulies
    if(sols.some(o=>o.c<2))continue;                        // jamais un seul poids
    return{M,ms,def,cfgs,sols};
  }
  throw new Error('mz6Gen : aucune énigme trouvée');
}
function mz6New(easy){
  const P=mz6Niveau(),g=mz6Gen(P);
  const W=g.ms.map((m,i)=>({id:i,m,loc:'bench',home:i,x:MZ6.SLOTS[i],y:MZ6.BENCH,vy:0,sett:true,tw:null,tx:MZ6.SLOTS[i],ty:MZ6.BENCH}));
  const S={easy:false,D:MZ6.D,t:0,al:0,bip:99,ev:[],done:0,M:g.M,W,car:[],nc:g.def[0],nw:g.def[1],cfgs:g.cfgs,wp:P.wp,sols:g.sols,
    x:0,v:0,ac:g.def[0]===2?1:0,aw:g.def[1]===2?1:0,tst:null,win:null,rev:null,hand:null,msg:null,fx:{sp:[]},flash:0,shake:0,hint:0,
    sw:0,swv:0,cd:0,cdv:0,vib:0,btn:{},gb:null,tm:0,tests:0,pc:0};
  if(typeof window!=='undefined'&&window.MJ_TEST)window.MJ_TEST.ult6=S;   // pour les captures de contrôle
  return S;
}
/* ---- quantités ---- */
function mz6Mt(s){let m=0;for(const i of s.car)m+=s.W[i].m;return m}
function mz6CxC(s){return MZ6.XB+MZ6.PR+MZ6.MR*s.ac}
function mz6CxW(s){return MZ6.XA-MZ6.PR-MZ6.MR*s.aw}
function mz6YW(s){return MZ6.YW0-(s.nc/s.nw)*s.x}
function mz6Fits(s,w){let t=w.m>=0?mz6WD(w.m).w:0;for(const i of s.car)t+=mz6WD(s.W[i].m).w+6;return t<=MZ6.PLW-20}
/* ---- actions ---- */
function mz6Move(s,w,on){   // un poids saute de l'établi au plateau (ou l'inverse)
  if(on){if(w.loc==='car')return;s.car.push(w.id);w.loc='car'}
  else{if(w.loc==='bench')return;s.car=s.car.filter(i=>i!==w.id);w.loc='bench'}
  w.sett=false;w.vy=0;w.tw={t:0,x0:w.x,y0:w.y};
}
function mz6Clear(s){
  if(s.tst||s.rev||s.win||s.done)return;
  let k=0;for(const i of s.car.slice()){const w=s.W[i];w.tw=null;mz6Move(s,w,false);w.tw.t=-.07*k++}
}
function mz6Pul(s,side){
  if(s.tst||s.rev||s.win||s.done)return;
  if(side==='c')s.nc=s.nc===1?2:1;else{if(!s.wp)return;s.nw=s.nw===1?2:1}
  s.ev.push({k:'pose'});
  const n=side==='c'?s.nc:s.nw;
  s.msg={t:0,txt:n===2?'Poulie posée : 2 brins portent':'Poulie retirée : 1 brin porte',col:'#ffe08a'};
}
function mz6Test(s,auto){
  if(s.tst||s.win||s.done||(s.rev&&!auto))return;
  const mt=mz6Mt(s),r=s.nc/s.nw,bal=s.M*s.nw===mt*s.nc;
  s.tst={ph:'go',t:0,bal,mt,r,a:0};s.vib=1;s.tests++;s.ev.push({k:'go'});if(bal)s.ev.push({k:'frein'});
  const R=Math.random;for(let k=0;k<10;k++)s.fx.sp.push({x:MZ6.BRX+(R()-.5)*30,y:106,vx:(R()-.5)*200,vy:-60-R()*120,age:0,life:.3+R()*.3});
}
function mz6Land(s){
  s.tst=null;s.v=0;s.x=MZ6.LAND;s.flash=.9;s.shake=.8;s.ev.push({k:'land'},{k:'fin'});
  const R=Math.random,cx=mz6CxC(s);
  for(let k=0;k<110;k++){const a=-Math.PI*R(),sp=80+R()*380;s.fx.sp.push({x:cx+(R()-.5)*120,y:632,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7,age:0,life:.5+R()*.9,or:1})}
  if(s.rev){s.rev.fin=true;s.rev.ft=0}else s.win={t:0};
}
function mz6Catch(s,dir,imp){   // test raté : le frein de sécurité rattrape la cage / le plateau cogne l'établi
  const T=s.tst,net=Math.abs(s.M-T.mt*T.r),R=Math.random;
  T.ph='catch';T.t=0;T.lim=s.x;T.dir=dir==='down'?1:-1;T.amp=Math.min(11,imp*.03);T.a=0;
  s.ev.push({k:dir==='down'?'catch':'cogne'});s.shake=.6;s.vib=1.4;
  s.t+=MZ6.PEN;
  s.msg={t:0,txt:(dir==='down'?'Contrepoids trop léger : la cage tombe !':'Contrepoids trop lourd : la cage remonte !')+(net<=1?'  Presque !':''),col:'#ff9a80',pen:MZ6.PEN};
  const px=dir==='down'?mz6CxC(s):mz6CxW(s),py=dir==='down'?MZ6.YC0+s.x+MZ6.CH*.5:MZ6.WLIM+14;
  for(let k=0;k<42;k++){const a=-Math.PI*R(),sp=120+R()*340;s.fx.sp.push({x:px+(R()-.5)*100,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,age:0,life:.3+R()*.5})}
}
function mz6Dyn(s,dt){
  const T=s.tst;T.t+=dt;
  if(T.ph==='go'){
    if(T.bal){   // équilibre parfait : le frein est desserré, la cage descend doucement (le régulateur freine)
      const vt=Math.min(64,T.t*70);s.v+=(vt-s.v)*Math.min(1,dt*6);s.x+=s.v*dt;T.a=0;
      if(s.x>=MZ6.LAND)mz6Land(s);
    }else{
      const a=MZ6.G*(s.M-T.mt*T.r)/(s.M+T.mt*T.r*T.r);T.a=a;
      s.v+=a*dt;s.x+=s.v*dt;
      const xmin=-Math.min((MZ6.WLIM-MZ6.YW0)/T.r,170);
      if(a>0&&s.x>=MZ6.SAFE){const v=s.v;s.x=MZ6.SAFE;s.v=0;mz6Catch(s,'down',v)}
      else if(a<0&&s.x<=xmin){const v=-s.v;s.x=xmin;s.v=0;mz6Catch(s,'up',v)}
    }
  }else if(T.ph==='catch'){
    const e=Math.exp(-7*T.t);s.x=T.lim+T.amp*e*Math.sin(30*T.t);
    if(T.t>.8){T.ph='back';T.t=0;T.x0=s.x}
  }else if(T.ph==='back'){
    const k=Math.min(1,T.t/.9),e=k*k*(3-2*k);s.x=T.x0*(1-e);
    if(k>=1){s.x=0;s.v=0;s.tst=null}
  }
}
/* ---- gestes (coordonnées image = écran → image) ---- */
function mz6In(b,px,py){return b&&px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h}
function mz6Tap(s,fx,fy,W,H){
  if(s.done||s.win||s.rev||s.tst)return;
  const G=mz6Geo(W,H),px=fx*W,py=fy*H,ix=(px-G.ox)/G.sc,iy=(py-G.oy)/G.sc;
  if(mz6In(s.btn.test,px,py)){mz6Test(s);return}
  if(mz6In(s.btn.clear,px,py)){mz6Clear(s);return}
  for(let i=s.W.length-1;i>=0;i--){
    const w=s.W[i],d=mz6WD(w.m);
    if(w.tw&&w.tw.t<.2)continue;
    if(Math.abs(ix-w.x)<d.w/2+12&&iy<w.y+12&&iy>w.y-d.h-14){
      w.tw=null;s.hand={id:w.id,gx:ix-w.x,gy:iy-w.y,x0:ix,y0:iy,moved:false,from:w.loc};
      if(w.loc==='car')s.car=s.car.filter(j=>j!==w.id);
      w.loc='hand';w.sett=false;w.vy=0;return;
    }
  }
  const M=MZ6,pc=[mz6CxC(s),M.YC0+s.x+M.AY*M.CH-28];
  if(Math.hypot(ix-1146,iy-pc[1])<40)return mz6Pul(s,'c');
  if(s.wp&&Math.hypot(ix-(M.XA-M.PR-M.MR),iy-(mz6YW(s)-M.YOKE-28))<40)return mz6Pul(s,'w');
}
function mz6Drag(s,fx,fy,W,H){
  const h=s.hand;if(!h)return;
  const G=mz6Geo(W,H),ix=(fx*W-G.ox)/G.sc,iy=(fy*H-G.oy)/G.sc,w=s.W[h.id];
  if(Math.hypot(ix-h.x0,iy-h.y0)>12)h.moved=true;
  if(h.moved){w.x=ix-h.gx;w.y=iy-h.gy}
}
function mz6Up(s){
  const h=s.hand;if(!h)return;s.hand=null;
  const w=s.W[h.id];let toCar;
  if(!h.moved)toCar=h.from!=='car';
  else toCar=Math.abs(w.x-mz6CxW(s))<200&&w.y>mz6YW(s)-170&&w.y<mz6YW(s)+80;
  if(toCar&&!mz6Fits(s,w)){toCar=false;s.msg={t:0,txt:'Le plateau est plein !',col:'#ffe08a'}}
  w.sett=false;w.vy=0;
  if(toCar){w.loc='car';s.car.push(w.id)}else w.loc='bench';
  if(!h.moved)w.tw={t:0,x0:w.x,y0:w.y};
}
function mz6Clavier(s,key){if(key==='Enter'||key===' ')mz6Test(s)}
/* ---- solution rejouée à la fin du chrono ---- */
function mz6Plan(s){
  let best=null;
  for(const o of s.sols){
    const st=[];
    if(s.nc!==o.nc)st.push({k:'pul',side:'c'});
    if(s.nw!==o.nw)st.push({k:'pul',side:'w'});
    for(const w of s.W){const want=(o.mask>>w.id&1)===1,has=w.loc==='car'||w.loc==='hand';if(has&&!want)st.push({k:'wt',id:w.id,on:false})}
    for(const w of s.W){const want=(o.mask>>w.id&1)===1,has=w.loc==='car'||w.loc==='hand';if(want&&!has)st.push({k:'wt',id:w.id,on:true})}
    if(!best||st.length<best.length)best=st;
  }
  return best;
}
function mz6Step(s,e){
  if(e.k==='pul'){if(e.side==='c')s.nc=s.nc===1?2:1;else s.nw=s.nw===1?2:1;s.ev.push({k:'pose'})}
  else{const w=s.W[e.id];if(w.loc==='hand'){w.loc='bench';s.hand=null}mz6Move(s,w,e.on)}
}
function mz6RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>2.2)s.done='temps';return}
  if(R.t<0||s.tst)return;
  if(R.k<R.plan.length){mz6Step(s,R.plan[R.k++]);R.t=-.6;return}
  if(!R.tested){R.tested=true;R.t=-.5;return}
  if(!R.go){R.go=true;mz6Test(s,true)}
}
function mz6Grosse(s){
  s.gb={t:0};s.flash=1;s.shake=1.2;s.ev.push({k:'grosse'});
  const R=Math.random;for(let k=0;k<90;k++){const a=R()*6.283,sp=100+R()*420;s.fx.sp.push({x:700,y:350,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-100,age:0,life:.5+R()*1})}
}
/* ---- mise à jour ---- */
function mz6Update(s,dt){
  const F=s.fx;
  s.flash=Math.max(0,s.flash-dt*2.2);s.shake=Math.max(0,s.shake-dt*1.4);s.vib=Math.max(0,s.vib-dt*1.1);s.hint+=dt;
  if(s.msg){s.msg.t+=dt;if(s.msg.t>2.4)s.msg=null}
  if(s.gb)s.gb.t+=dt;
  for(const p of F.sp){p.age+=dt;p.vy+=620*dt;p.vx*=1-.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  F.sp=F.sp.filter(p=>p.age<p.life);if(F.sp.length>600)F.sp.splice(0,F.sp.length-600);
  s.ac+=((s.nc===2?1:0)-s.ac)*Math.min(1,dt*9);s.aw+=((s.nw===2?1:0)-s.aw)*Math.min(1,dt*9);
  // plateau : petit ressort quand un poids tombe dessus
  s.cd+=s.cdv*dt;s.cdv+=(-140*s.cd-9*s.cdv)*dt;
  // balancement de la cage : il suit les à-coups
  const acc=s.tst&&s.tst.a?s.tst.a:0;
  s.swv+=(-90*s.sw-3.5*s.swv-acc*.00012)*dt;s.sw+=s.swv*dt;s.sw=Math.max(-.07,Math.min(.07,s.sw));
  mz6Poids(s,dt);
  if(s.tst)mz6Dyn(s,dt);
  if(s.done)return;
  if(s.win){s.win.t+=dt;if(s.win.t>3.9)s.done='win';return}
  if(s.rev){mz6RevMaj(s,dt);return}
  s.t+=dt;
  if(s.t>=s.D){s.t=s.D;s.al=0;s.tst=null;s.x=0;s.v=0;if(s.hand){mz6Up(s)}mz6Grosse(s);s.rev={plan:mz6Plan(s),k:0,t:-1.8,fin:false,ft:0};return}
  mz2Alerte(s,dt);
}
/* poids : chute libre avec rebond, saut du toucher, ressort du plateau */
function mz6Poids(s,dt){
  const car=s.car.map(i=>s.W[i]),gap=6;let tot=-gap;for(const w of car)tot+=mz6WD(w.m).w+gap;
  let x=mz6CxW(s)-tot/2;
  for(const w of car){const d=mz6WD(w.m);w.tx=x+d.w/2;x+=d.w+gap;w.ty=mz6YW(s)+s.cd}
  for(const w of s.W)if(w.loc==='bench'){w.tx=MZ6.SLOTS[w.home];w.ty=MZ6.BENCH}
  for(const w of s.W){
    if(w.loc==='hand')continue;
    if(w.tw){   // saut en arc entre l'établi et le plateau
      w.tw.t+=dt;if(w.tw.t<0)continue;
      const u=Math.min(1,w.tw.t/.36),e=u*u*(3-2*u);
      w.x=w.tw.x0+(w.tx-w.tw.x0)*e;w.y=w.tw.y0+(w.ty-w.tw.y0)*e-110*Math.sin(Math.PI*u);
      if(u>=1){w.tw=null;w.y=w.ty;w.sett=true;s.ev.push({k:'tok'});if(w.loc==='car')s.cdv+=(120+w.m*14)}
      continue;
    }
    w.x+=(w.tx-w.x)*Math.min(1,dt*(w.sett?30:12));
    if(w.sett){w.y=w.ty;w.vy=0}
    else{
      w.vy+=2600*dt;w.y+=w.vy*dt;
      if(w.y>=w.ty){
        w.y=w.ty;
        if(w.vy>220){s.ev.push({k:'tok'});if(w.loc==='car')s.cdv+=w.vy*.07*(.4+w.m/10)}
        w.vy*=-.3;if(Math.abs(w.vy)<110){w.vy=0;w.sett=true}
      }
    }
  }
}
/* ---- dessin ---- */
function mz6Fond(s,W,H){
  if(!s.bg||s.bg.w!==W||s.bg.h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),G=mz6Geo(W,H),im=MJ.img.c6_decor;
    c.fillStyle='#2a3a2f';c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,G.ox,G.oy,MZ6.IW*G.sc,MZ6.IH*G.sc);
    s.bg={w:W,h:H,cv};
  }
  return s.bg.cv;
}
function mz6Pulley(g,x,y,R,ang,mark){
  g.save();g.translate(x,y);
  g.fillStyle='rgba(30,20,8,.28)';g.beginPath();g.arc(4,6,R+3,0,6.283);g.fill();
  g.fillStyle='#2b251e';g.beginPath();g.arc(0,0,R+2.5,0,6.283);g.fill();
  const gd=g.createRadialGradient(-R*.35,-R*.35,1,0,0,R);gd.addColorStop(0,'#dcb06a');gd.addColorStop(.7,'#a67c3c');gd.addColorStop(1,'#6e4f22');
  g.fillStyle=gd;g.beginPath();g.arc(0,0,R-3,0,6.283);g.fill();
  g.strokeStyle='rgba(40,28,12,.65)';g.lineWidth=3;g.beginPath();g.arc(0,0,R-5.5,0,6.283);g.stroke();
  g.rotate(ang);g.strokeStyle='#4a3718';g.lineWidth=Math.max(3,R*.15);g.lineCap='round';
  for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();g.moveTo(Math.cos(a)*R*.2,Math.sin(a)*R*.2);g.lineTo(Math.cos(a)*(R-9),Math.sin(a)*(R-9));g.stroke()}
  if(mark){g.fillStyle='#f4e2b0';g.beginPath();g.arc(R-9,0,3.2,0,6.283);g.fill()}   // un repère qui tourne : on voit que la poulie tourne
  g.rotate(-ang);
  g.fillStyle='#2b251e';g.beginPath();g.arc(0,0,R*.24,0,6.283);g.fill();g.fillStyle='#c9a05a';g.beginPath();g.arc(-1,-1,R*.12,0,6.283);g.fill();
  g.restore();
}
function mz6Segs(s){
  const M=MZ6,out=[],FL=s.nc*s.x,cxC=mz6CxC(s),cxW=mz6CxW(s),rC=M.YC0+s.x+M.AY*M.CH,yW=mz6YW(s),rW=yW-M.YOKE,top=M.PY-M.PR,PI=Math.PI;
  if(s.nw===1)out.push({t:'l',x1:cxW,y1:rW,x2:M.XA-M.PR,y2:M.PY,fl:FL});
  else{const ym=rW-28;out.push({t:'l',x1:cxW-M.MR,y1:M.BEAM,x2:cxW-M.MR,y2:ym,fl:0},{t:'a',cx:cxW,cy:ym,r:M.MR,a0:PI,a1:0,ccw:true,fl:FL*.5},{t:'l',x1:cxW+M.MR,y1:ym,x2:M.XA-M.PR,y2:M.PY,fl:FL})}
  out.push({t:'a',cx:M.XA,cy:M.PY,r:M.PR,a0:PI,a1:1.5*PI,ccw:false,fl:FL},{t:'h',x1:M.XA,y1:top,x2:M.XB,y2:top,fl:FL},{t:'a',cx:M.XB,cy:M.PY,r:M.PR,a0:1.5*PI,a1:2*PI,ccw:false,fl:FL});
  if(s.nc===1)out.push({t:'l',x1:M.XB+M.PR,y1:M.PY,x2:cxC,y2:rC,fl:FL});
  else{const ym=rC-28;out.push({t:'l',x1:M.XB+M.PR,y1:M.PY,x2:cxC-M.MR,y2:ym,fl:FL},{t:'a',cx:cxC,cy:ym,r:M.MR,a0:PI,a1:0,ccw:true,fl:FL*.5},{t:'l',x1:cxC+M.MR,y1:ym,x2:cxC+M.MR,y2:M.BEAM,fl:0})}
  return out;
}
function mz6SegPath(g,o,tm,vib){
  g.beginPath();
  if(o.t==='a')g.arc(o.cx,o.cy,o.r,o.a0,o.a1,o.ccw);
  else if(o.t==='h'&&vib>0){g.moveTo(o.x1,o.y1);g.quadraticCurveTo((o.x1+o.x2)/2,o.y1+Math.sin(tm*38)*3.5*vib,o.x2,o.y2)}
  else{g.moveTo(o.x1,o.y1);g.lineTo(o.x2,o.y2)}
}
function mz6Ten(s){   // tension de la corde (en unités de poids) : T = mt·(1 + r·a/g) / nw
  const T=s.tst;if(!T)return null;
  return T.mt*(1+T.r*T.a/MZ6.G)/s.nw;
}
function mz6Rope(g,s,tm){
  const segs=mz6Segs(s),T=mz6Ten(s),hot=T===null?0:Math.min(1,T/14),wd=6+(T===null?0:Math.min(3.5,T*.22));
  const col='rgb('+Math.round(201+34*hot)+','+Math.round(164-54*hot)+','+Math.round(106-36*hot)+')';
  g.lineCap='round';g.lineJoin='round';
  for(const o of segs){
    mz6SegPath(g,o,tm,s.vib);g.strokeStyle='rgba(38,24,10,.85)';g.lineWidth=wd+3.2;g.setLineDash([]);g.stroke();
    mz6SegPath(g,o,tm,s.vib);g.strokeStyle=col;g.lineWidth=wd;g.stroke();
    mz6SegPath(g,o,tm,s.vib);g.strokeStyle='rgba(255,236,190,.5)';g.lineWidth=wd*.5;g.setLineDash([3,8]);g.lineDashOffset=-o.fl;g.stroke();g.setLineDash([]);
  }
}
function mz6Arrow(g,x,y,len,col,label,side){   // flèche verticale (len > 0 : vers le bas ; len < 0 : vers le haut) avec son chiffre
  const d=Math.sign(len)||1,L=Math.abs(len),y2=y+len,h=Math.min(16,L*.5);
  if(L<4)return;   // force nulle : pas de flèche
  g.save();g.lineCap='butt';g.lineJoin='round';
  g.fillStyle='rgba(0,0,0,.35)';g.strokeStyle='rgba(0,0,0,.35)';
  for(const o of [[3,3,'rgba(0,0,0,.3)'],[0,0,col]]){
    g.fillStyle=o[2];g.strokeStyle=o[2];g.lineWidth=7;
    g.beginPath();g.moveTo(x+o[0],y+o[1]);g.lineTo(x+o[0],y2-d*h+o[1]);g.stroke();
    g.beginPath();g.moveTo(x+o[0]-12,y2-d*h+o[1]);g.lineTo(x+o[0]+12,y2-d*h+o[1]);g.lineTo(x+o[0],y2+o[1]);g.closePath();g.fill();
  }
  g.font='bold 24px Georgia,serif';g.textAlign=side>0?'left':'right';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle='rgba(20,12,4,.85)';
  const ty=y+len/2;g.strokeText(label,x+side*16,ty);g.fillStyle='#fff';g.fillText(label,x+side*16,ty);
  g.restore();
}
function mz6Chip(g,x,y,txt){
  g.save();g.font='bold 22px Georgia,serif';const w=g.measureText(txt).width+18;
  g.fillStyle='rgba(35,22,8,.85)';rrect(g,x-w/2,y-16,w,32,16);g.fill();g.strokeStyle='#ffd679';g.lineWidth=2;g.stroke();
  g.fillStyle='#ffe9a8';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+1);g.restore();
}
function mz6Weight(g,w,lift){
  const d=mz6WD(w.m),x=w.x,y=w.y-(lift||0),col=MZ6_COL[(w.m-1)%MZ6_COL.length];
  g.save();
  g.fillStyle='rgba(30,20,8,.3)';g.beginPath();g.ellipse(x+3,w.y+2,d.w/2+4,5,0,0,6.283);g.fill();
  // anneau d'accrochage
  g.strokeStyle='#2b251e';g.lineWidth=4;g.beginPath();g.arc(x,y-d.h-4,7,0,6.283);g.stroke();
  g.strokeStyle='#9a9086';g.lineWidth=2;g.beginPath();g.arc(x,y-d.h-4,7,.3,3);g.stroke();
  // masse : bloc trapu aux coins arrondis, contour sombre épais, reflet
  const x0=x-d.w/2,y0=y-d.h,gr=g.createLinearGradient(0,y0,0,y);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,.28)');
  g.beginPath();g.moveTo(x0+9,y0);g.lineTo(x0+d.w-9,y0);g.quadraticCurveTo(x0+d.w,y0,x0+d.w-2,y0+10);g.lineTo(x0+d.w+3,y-6);g.quadraticCurveTo(x0+d.w+3,y,x0+d.w-5,y);g.lineTo(x0+5,y);g.quadraticCurveTo(x0-3,y,x0-3,y-6);g.lineTo(x0+2,y0+10);g.quadraticCurveTo(x0,y0,x0+9,y0);g.closePath();
  g.fillStyle=col;g.fill();g.fillStyle=gr;g.fill();g.lineWidth=3.4;g.strokeStyle='#2a1c10';g.stroke();
  g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x0+6,y0+5,d.w*.22,d.h-16);
  const fs=Math.min(34,Math.max(24,d.h*.55));g.font=`bold ${fs}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=6;g.strokeStyle='rgba(30,18,6,.9)';g.strokeText(String(w.m),x,y-d.h*.45);g.fillStyle='#fff';g.fillText(String(w.m),x,y-d.h*.45);
  g.restore();
}
function mz6Draw(g,s,W,H,tm){
  const G=mz6Geo(W,H),M=MZ6,u=G.u;s.tm=tm;
  const sk=Math.max(s.shake*s.shake,s.al>0?Math.pow(s.al,2.2)*1.05:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz6Fond(s,W,H),0,0);
  g.save();g.translate(G.ox,G.oy);g.scale(G.sc,G.sc);
  const cage=MJ.img.c5_cage,gl=s.win?Math.min(1,s.win.t*1.5):(s.rev&&s.rev.fin?1:0),T=s.tst,Tn=mz6Ten(s);
  const cxC=mz6CxC(s),cxW=mz6CxW(s),yC=M.YC0+s.x,rC=yC+M.AY*M.CH,yW=mz6YW(s),rW=yW-M.YOKE,r=s.nc/s.nw,FL=s.nc*s.x;
  const dw=M.CH*(cage&&cage.naturalWidth?cage.naturalWidth/cage.naturalHeight:.695);
  // ---- ancrages et supports de poulies (sous la poutre)
  const ancre=(x,on)=>{g.fillStyle=on?'#2b251e':'rgba(43,37,30,.45)';g.beginPath();g.arc(x,M.BEAM+7,6.5,0,6.283);g.fill();g.fillStyle=on?'#c9a05a':'rgba(201,160,90,.4)';g.beginPath();g.arc(x,M.BEAM+7,2.8,0,6.283);g.fill()};
  ancre(M.XB+M.PR+2*M.MR,s.nc===2);ancre(M.XA-M.PR-2*M.MR,s.nw===2);
  for(const x of [M.XA,M.XB]){g.fillStyle='#2b251e';g.fillRect(x-4.5,M.BEAM-2,9,M.PY-M.BEAM+2);g.fillStyle='#4b4338';g.fillRect(x-4.5,M.BEAM-2,3,M.PY-M.BEAM+2)}
  mz6Pulley(g,M.XA,M.PY,M.PR,FL/M.PR,true);mz6Pulley(g,M.XB,M.PY,M.PR,FL/M.PR,true);
  // ---- régulateur (frein) sur la corde, entre les deux poulies
  {
    const open=T&&T.bal?1:0,lamp=T?(T.bal?'#5dff8a':(Math.floor(tm*8)%2?'#ffb040':'#704010')):'#e0483c';
    g.fillStyle='#2b251e';rrect(g,M.BRX-26,M.PY-M.PR-17,52,13,4);g.fill();rrect(g,M.BRX-26,M.PY-M.PR+3+open*7,52,13,4);g.fill();
    g.fillStyle='#4b4338';g.fillRect(M.BRX-24,M.PY-M.PR-15,48,3);g.fillRect(M.BRX-24,M.PY-M.PR+5+open*7,48,3);
    g.fillStyle='#2b251e';g.beginPath();g.arc(M.BRX,M.PY-M.PR+30+open*7,8,0,6.283);g.fill();g.fillStyle=lamp;g.beginPath();g.arc(M.BRX,M.PY-M.PR+30+open*7,5.4,0,6.283);g.fill();
    if(T&&T.bal){g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(M.BRX,M.PY-M.PR+30+open*7,0,M.BRX,M.PY-M.PR+30+open*7,34);rg.addColorStop(0,'rgba(120,255,160,.6)');rg.addColorStop(1,'rgba(120,255,160,0)');g.fillStyle=rg;g.fillRect(M.BRX-40,M.PY-M.PR-10,80,80);g.globalCompositeOperation='source-over'}
  }
  // ---- ombre au sol sous la cage
  {const k=Math.min(1,Math.max(0,s.x)/M.LAND);g.fillStyle='rgba(20,14,6,'+(.18+.2*k)+')';g.beginPath();g.ellipse(cxC+4,636,dw*.5,11,0,0,6.283);g.fill()}
  // ---- cordes (sous le plateau et la cage, sur les poulies)
  mz6Rope(g,s,tm);
  // ---- poulies mobiles
  if(s.nc===2||s.ac>.02){g.save();g.globalAlpha=s.ac;g.strokeStyle='#2b251e';g.lineWidth=4;g.beginPath();g.moveTo(cxC,rC-28);g.lineTo(cxC,rC);g.stroke();mz6Pulley(g,cxC,rC-28,M.MR,-(s.nc===2?s.x:0)/M.MR,true);g.restore()}
  if(s.nw===2||s.aw>.02){g.save();g.globalAlpha=s.aw;g.strokeStyle='#2b251e';g.lineWidth=4;g.beginPath();g.moveTo(cxW,rW-28);g.lineTo(cxW,rW);g.stroke();mz6Pulley(g,cxW,rW-28,M.MR,-(s.nw===2?r*s.x:0)/M.MR,true);g.restore()}
  // ---- poulies fantômes : on peut les poser
  if(!(s.tst||s.rev||s.win||s.done)){
    const pu=.5+.5*Math.sin(tm*4);
    const gh=(x,y,on)=>{if(on>.98)return;g.save();g.globalAlpha=(1-on)*(.55+.4*pu);g.strokeStyle='#fff3c8';g.lineWidth=3.5;g.setLineDash([9,7]);g.lineDashOffset=-tm*14;g.beginPath();g.arc(x,y,M.MR+4,0,6.283);g.stroke();g.setLineDash([]);
      g.fillStyle='rgba(255,243,200,.9)';g.font='bold 30px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('+',x,y+1);g.restore()};
    gh(1146,rC-28,s.ac);if(s.wp)gh(M.XA-M.PR-M.MR,rW-28,s.aw);
  }
  // ---- le plateau (suspendu par deux cordes au crochet)
  {
    const pw=M.PLW,x0=cxW-pw/2;
    g.strokeStyle='#2b251e';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x0+8,yW+4);g.lineTo(cxW,rW);g.lineTo(x0+pw-8,yW+4);g.stroke();
    g.strokeStyle='#c9a46a';g.lineWidth=2.6;g.beginPath();g.moveTo(x0+8,yW+4);g.lineTo(cxW,rW);g.lineTo(x0+pw-8,yW+4);g.stroke();
    g.fillStyle='#2b251e';g.beginPath();g.arc(cxW,rW,8,0,6.283);g.fill();g.fillStyle='#c9a05a';g.beginPath();g.arc(cxW,rW,3.4,0,6.283);g.fill();
    g.fillStyle='rgba(30,20,8,.3)';rrect(g,x0+4,yW+4,pw,18,4);g.fill();
    const wg=g.createLinearGradient(0,yW,0,yW+16);wg.addColorStop(0,'#c99a5e');wg.addColorStop(1,'#8d6330');
    g.fillStyle=wg;rrect(g,x0,yW,pw,16,4);g.fill();g.lineWidth=3;g.strokeStyle='#2a1c10';g.stroke();
    g.strokeStyle='rgba(60,36,12,.5)';g.lineWidth=1.5;for(let i=1;i<6;i++){g.beginPath();g.moveTo(x0+i*pw/6,yW+2);g.lineTo(x0+i*pw/6,yW+14);g.stroke()}
    g.fillStyle='#2b251e';g.fillRect(x0+2,yW+2,10,12);g.fillRect(x0+pw-12,yW+2,10,12);
    // le total posé sur le plateau
    const mt=mz6Mt(s);g.fillStyle='rgba(35,22,8,.88)';rrect(g,cxW-34,yW+22,68,32,16);g.fill();g.strokeStyle='#ffd679';g.lineWidth=2;g.stroke();
    g.font='bold 24px Georgia,serif';g.fillStyle='#ffe9a8';g.textAlign='center';g.textBaseline='middle';g.fillText(String(mt),cxW,yW+39);
  }
  // ---- les poids : établi d'abord, puis plateau, puis celui qu'on tient
  for(const w of s.W)if(w.loc==='bench')mz6Weight(g,w);
  for(const w of s.W)if(w.loc==='car')mz6Weight(g,w);
  for(const w of s.W)if(w.loc==='hand')mz6Weight(g,w,6);
  // ---- la cage
  {
    g.save();g.translate(cxC,rC);g.rotate(s.sw);g.translate(-cxC,-rC);
    if(cage&&cage.naturalWidth){
      g.drawImage(cage,cxC-M.AX*dw,yC,dw,M.CH);
      if(gl>0){g.globalCompositeOperation='lighter';const R=M.CH*.95,gr=g.createRadialGradient(cxC,yC+M.CH*.62,0,cxC,yC+M.CH*.62,R);gr.addColorStop(0,'rgba(255,215,110,'+.28*gl+')');gr.addColorStop(.5,'rgba(255,170,50,'+.1*gl+')');gr.addColorStop(1,'rgba(255,140,20,0)');g.fillStyle=gr;g.fillRect(cxC-R,yC+M.CH*.62-R,2*R,2*R);g.globalCompositeOperation='source-over'}
    }
    // plaque de poids de la cage
    const py=yC+M.CH-30;g.fillStyle='rgba(30,20,8,.4)';rrect(g,cxC-32,py+3,64,38,10);g.fill();
    const bg=g.createLinearGradient(0,py,0,py+36);bg.addColorStop(0,'#e3c47e');bg.addColorStop(1,'#a67c3c');g.fillStyle=bg;rrect(g,cxC-32,py,64,36,10);g.fill();g.lineWidth=3;g.strokeStyle='#2a1c10';g.stroke();
    g.font='bold 30px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1c10';g.fillText(String(s.M),cxC,py+19);
    g.restore();
  }
  // ---- flèches de forces et tensions pendant un test (on voit pourquoi ça monte ou ça descend)
  if(T&&Tn!==null){
    const K=3.2,Fc=s.nc*Tn,cap=v=>Math.min(150,v*K);
    mz6Arrow(g,cxC-dw*.5-34,yC+60,cap(s.M*(1-(T.a/MZ6.G))),'#ff6a50',String(Math.round(s.M*(1-T.a/MZ6.G)*10)/10).replace(/\.0$/,''),-1);
    mz6Arrow(g,cxC+dw*.5+34,yC+60+cap(Fc),-cap(Fc),'#5be08a',String(Math.round(Fc*10)/10).replace(/\.0$/,''),1);
    const Fw=s.nw*Tn,wt=T.mt*(1+T.r*T.a/MZ6.G);
    mz6Arrow(g,cxW-M.PLW/2-26,yW-130,cap(wt),'#ff6a50',String(Math.round(wt*10)/10).replace(/\.0$/,''),-1);
    mz6Arrow(g,cxW+M.PLW/2+26,yW-130+cap(Fw),-cap(Fw),'#5be08a',String(Math.round(Fw*10)/10).replace(/\.0$/,''),1);
    const tt=String(Math.round(Tn*10)/10).replace(/\.0$/,'');
    mz6Chip(g,M.XB+M.PR+(s.nc===1?-34:34),Math.max(M.PY+34,(M.PY+rC-28)/2),'T = '+tt);
    mz6Chip(g,M.XA-M.PR-(s.nw===1?-34:34),Math.max(M.PY+34,(M.PY+rW-28)/2),'T = '+tt);
  }
  // ---- anneau doré au sol quand la cage est posée
  if(gl>0){
    g.globalCompositeOperation='lighter';
    const q=gl*(.75+.25*Math.sin(tm*6));g.strokeStyle='rgba(255,200,80,'+.8*q+')';g.lineWidth=5;g.beginPath();g.ellipse(cxC+4,634,dw*.62,18,0,0,6.283);g.stroke();
    g.strokeStyle='rgba(255,230,150,'+.45*q+')';g.lineWidth=12;g.beginPath();g.ellipse(cxC+4,634,dw*.62,18,0,0,6.283);g.stroke();
    for(let k=0;k<10;k++){const a=-Math.PI*(k+.5)/10,L=150+60*Math.sin(k*2.3+tm*3);g.strokeStyle='rgba(255,215,120,'+.14*gl+')';g.lineWidth=9;g.beginPath();g.moveTo(cxC,570);g.lineTo(cxC+Math.cos(a)*L*1.4,570+Math.sin(a)*L);g.stroke()}
    g.globalCompositeOperation='source-over';
  }
  // ---- étincelles
  g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const q of s.fx.sp){const k=q.age/q.life,a=Math.pow(1-k,.7);g.strokeStyle=q.or?(k<.4?'rgba(255,240,170,'+a+')':'rgba(255,170,50,'+a+')'):(k<.3?'rgba(255,250,225,'+a+')':k<.65?'rgba(255,170,60,'+a+')':'rgba(255,80,25,'+a+')');g.lineWidth=2.6*(1-k*.6);g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.03,q.y-q.vy*.03);g.stroke()}
  g.globalCompositeOperation='source-over';
  g.restore();
  if(s.gb&&s.gb.t<1.4){const kk=1-s.gb.t/1.4;g.fillStyle='rgba(255,110,40,'+.25*kk+')';g.fillRect(-20,-20,W+40,H+40)}
  if(s.al>0&&!s.rev)mz2AlerteDessin(g,s,W,H,tm);
  if(s.flash>0){g.fillStyle=(s.win?'rgba(255,235,170,':'rgba(255,255,255,')+Math.min(.9,s.flash*.9)+')';g.fillRect(-20,-20,W+40,H+40)}
  g.restore();
}
function mz6Hud(g,s,W,H,me,tm){
  const u=H/720,G=mz6Geo(W,H),c=mjCol(W,H);mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,'⚖ '+mz6Mt(s),null,'#ffe08a');
  const bx=(W-250*u)/2,by=H*.065;
  if(s.rev){g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  else if(s.al>0){const f=Math.floor(tm*6)%2===0;g.fillStyle=f?'rgba(210,0,0,.95)':'rgba(120,0,0,.95)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${28*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🚨 ALERTE ! Plus que '+Math.ceil(s.D-s.t)+' s',bx,by)}
  g.fillStyle='rgba(30,22,10,.72)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#ffe08a';g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Équilibre la cage',c.r-105*u,399*u);
  const lock=!!(s.tst||s.rev||s.win||s.done),pu=.5+.5*Math.sin(tm*5);
  s.btn.test={x:c.r-210*u,y:440*u,w:210*u,h:76*u};
  g.fillStyle=lock?'rgba(70,70,70,.75)':'rgb('+Math.round(36+20*pu)+','+Math.round(150+30*pu)+',80)';rrect(g,s.btn.test.x,s.btn.test.y,s.btn.test.w,s.btn.test.h,24*u);g.fill();
  g.lineWidth=3*u;g.strokeStyle=lock?'rgba(160,160,160,.5)':'#c9ffd2';g.stroke();
  g.fillStyle='#fff';g.font=`bold ${34*u}px Georgia,serif`;g.fillText('▶ TESTER',c.r-105*u,478*u);
  s.btn.clear={x:c.r-210*u,y:528*u,w:210*u,h:54*u};
  g.fillStyle=lock?'rgba(60,60,60,.7)':'rgba(70,50,30,.82)';rrect(g,s.btn.clear.x,s.btn.clear.y,s.btn.clear.w,s.btn.clear.h,20*u);g.fill();g.lineWidth=2*u;g.strokeStyle='rgba(255,224,138,.6)';g.stroke();
  g.fillStyle='#ffe9a8';g.font=`bold ${22*u}px Georgia,serif`;g.fillText('↺ Tout enlever',c.r-105*u,555*u);
  if(s.hint<24&&!s.rev&&!s.win){
    g.fillStyle='rgba(30,22,10,.6)';rrect(g,c.r-210*u,596*u,210*u,104*u,18*u);g.fill();
    g.fillStyle='#fff3c8';g.font=`${19*u}px Georgia,serif`;
    ['👆 Touche un poids','pour le poser dessus','⭕ Touche la poulie +','pour la poser'].forEach((t,i)=>g.fillText(t,c.r-105*u,(615+i*24)*u));
  }
  if(s.msg){
    const a=Math.min(1,(2.4-s.msg.t)*2),hx=G.ox+895*G.sc,hy=G.oy+235*G.sc,L=s.msg.txt.split(/ : |  /);
    g.save();g.globalAlpha=Math.max(0,a);g.font=`bold ${30*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=7*u;g.strokeStyle='rgba(0,0,0,.8)';
    L.forEach((l,i)=>{g.strokeText(l,hx,hy+i*36*u);g.fillStyle=i&&l.indexOf('Presque')===0?'#ffe08a':(s.msg.col||'#fff');g.fillText(l,hx,hy+i*36*u)});
    if(s.msg.pen){const yy=hy+L.length*36*u+4*u;g.font=`bold ${28*u}px Georgia,serif`;g.strokeText('−'+s.msg.pen+' s',hx,yy);g.fillStyle='#ff6a50';g.fillText('−'+s.msg.pen+' s',hx,yy)}
    g.restore();
  }
  if(s.win&&s.win.t>.8){
    const a=Math.min(1,(s.win.t-.8)*1.6),cx=G.ox+MZ6.IW*G.sc/2,cy=H*.46;
    g.save();g.globalAlpha=a;g.fillStyle='rgba(20,12,4,.6)';rrect(g,cx-430*u,cy-70*u,860*u,140*u,30*u);g.fill();
    g.strokeStyle='rgba(255,215,110,.9)';g.lineWidth=3*u;rrect(g,cx-430*u,cy-70*u,860*u,140*u,30*u);g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe08a';g.font=`bold ${50*u}px Georgia,serif`;g.fillText('ÉQUILIBRE PARFAIT !',cx,cy-24*u);
    g.fillStyle='#fff';g.font=`bold ${42*u}px Georgia,serif`;g.fillText('CADEAU RÉCUPÉRÉ !',cx,cy+30*u);g.restore();
  }
}
function mjCasse6(me){
  return mjRunner(me,{
    son:{tok:[['ob_metaldrop',1.9,.3]],pose:[['ob_metal',1.3,.5]],go:[['lock',.9,.55]],frein:[['click',.8,.8]],catch:[['ob_metal',.6,1],['buzzer',.6,.4]],cogne:[['ob_metaldrop',.7,.9],['buzzer',.55,.35]],
         land:[['ob_metaldrop',.9,.9],['lock',1,.6]],fin:[['fanfare',1,.7],['chime',1.1,.5]],
         alerte:[['alarme_warning',1,1]],bip:[['ob_beep',1.1,.55]],bip2:[['ob_beep',1.6,.75]],grosse:[['explosion',.7,.8],['ob_break',.8,.6]]},
    nouveau:mz6New,maj:mz6Update,dessin:mz6Draw,hud:mz6Hud,tap:mz6Tap,drag:mz6Drag,up:mz6Up,clavier:mz6Clavier,
    intro:['Le poids du cadeau !','Pose des poids sur le plateau pour équilibrer la cage 🎁','Touche la poulie « + » pour la poser : elle change tout. Puis TESTER !']
  });
}
