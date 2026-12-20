/* ============ CASSE-TÊTE 6 : « Le poids du cadeau » (v3.213, adultes seulement) — physique EN DIRECT ============
   Décor Gemini (assets/casse-tetes/c6_decor.jpg, 1344×756 : atelier de lutin, poutre en haut, établi en bas à gauche, socle en bas à droite) + la cage du
   cadeau (c5_cage). Tout le reste est dessiné par le code : poulies, palans, renvois, cordes, poids, plateau, cran de sécurité.
   PRINCIPE (physique vraie, aucun résultat écrit à l'avance, PAS de bouton Tester) : UNE corde relie le plateau (à gauche) à la cage (à droite) en passant
   sur deux poulies fixes de la poutre. Même tension T partout. La cage pèse M (plaque) et est portée par nc brins ; le plateau (poids posés + pierre fixe
   éventuelle) pèse mt et est porté par nw brins : un palan à n brins = n·T. Équilibre : M·nw = mt·nc. Force qui fait descendre la cage : F = M − mt·r (r = nc/nw).
   Dynamique continue : a = G·(F ∓ frottement)/(M + mt·r²) − CV·v, frottement sec FK (cinétique) / FS (statique) : la balance réagit à chaque poids posé ou retiré.
   LA CAGE EST VERROUILLÉE EN HAUT tant que le plateau ne l'a pas soulevée (mt·r ≥ M : « cran libéré ») ; ensuite tout est libre. Il faut POSER la cage sur
   le socle en douceur : vitesse de contact ≤ VS = gagné ; plus vite = elle s'écrase (−3 s, le cran se remet). Le joueur dose en ajoutant / retirant des poids
   PENDANT la descente. Les poulies (palans 1 à 3 brins, de chaque côté selon le niveau) ne se changent qu'avec la cage au cran. Les RENVOIS (poulies fixes qui
   ne font que changer la direction de la corde) ne changent rien : ce sont des leurres. Niveau 2+ : pierre fixe sur le plateau (compte dans mt).
   Fin de chrono (90 s) : 15 dernières secondes = la poutre se fend (sciure, éclats), la corde s'effiloche (fibres, grincements), tremblements ; à zéro la corde
   CLAQUE, la cage s'écrase et le plateau tombe, puis la solution est rejouée toute seule (règle commune des casse-têtes), puis PERDU.
   Chaque partie est tirée au hasard et vérifiée par simulation : au moins une solution qui pose la cage en douceur, jamais avec le même rapport de poulies qu'au départ. */
const MZ6={IW:1344,IH:756,D:90,PEN:3,XA:610,XB:1100,PY:122,PR:24,BEAM:92,YC0:345,CH:190,AX:.515,AY:.105,YW0:430,WLIM:520,LAND:95,VS:60,
  G:560,FK:.35,FS:.6,CV:.6,GR:1500,PLW:300,BENCH:552,SLOTS:[40,106,172,238,304,370,750,814,878],YOKE:70,SP:32,RS:16,YT:114};
const MZ6_COL=['#e8c040','#ec8a3c','#d9514a','#c45c9e','#6e6ed4','#3f9fd0','#3fb27f','#93b542','#b98560','#7f8e9c','#e8708f','#4fb8b8','#a67fe6','#d3a02e','#5a8f3c'];
function mz6Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ6.IH,(W-250*u)/MZ6.IW),ox=Math.max(0,(W-250*u-MZ6.IW*sc)/2),oy=(H-MZ6.IH*sc)/2;
  return{u,sc,ox,oy};
}
function mz6WD(m){return{w:36+m*1.7,h:32+m*2.3}}
function mz6Niveau(){
  const k=typeof MJK==='function'?MJK():1;
  if(k>=1.5)return{lv:3,n:8,Mmax:60,cfgs:[[1,1],[2,1],[1,2],[2,2],[3,2],[2,3],[1,3],[3,3]],m0:true,rv:2,maxSol:8};
  if(k>=1.2)return{lv:2,n:7,Mmax:40,cfgs:[[1,1],[2,1],[1,2],[2,2]],m0:true,rv:1,maxSol:6};
  return{lv:1,n:5,Mmax:24,cfgs:[[1,1],[2,1]],m0:false,rv:0,maxSol:4};
}
/* ---- physique (la même pour le jeu et pour la vérification des énigmes) ---- */
function mz6Move1(st,mt,r,h){   // un pas de calcul ; renvoie 'land' si la cage touche le socle
  const Z=MZ6,F=st.M-mt*r,Me=st.M+mt*r*r;
  let a;
  if(st.v===0){
    if(Math.abs(F)<=Z.FS)return 0;                       // frottement statique : elle ne bouge pas
    a=Z.G*(F-Z.FK*Math.sign(F))/Me;
  }else a=Z.G*(F-Z.FK*Math.sign(st.v))/Me-Z.CV*st.v;
  const v1=st.v+a*h;
  st.v=(st.v!==0&&v1*st.v<0)?0:v1;
  st.x+=st.v*h;
  if(st.x<0){st.x=0;if(st.v<0)st.v=0}                    // butée haute (cran)
  if(st.x>=Z.LAND){st.x=Z.LAND;return'land'}
  return 0;
}
function mz6Sim(M,mt,nc,nw){   // lâchée depuis le haut, sans rien changer : temps et vitesse d'arrivée
  const st={M,x:0,v:0},r=nc/nw,h=1/120;
  for(let i=0;i<120*18;i++)if(mz6Move1(st,mt,r,h)==='land')return{t:i*h,v:st.v};
  return null;
}
/* ---- énigme ---- */
function mz6Sols(M,ms,cfgs,m0){
  const out=[],n=ms.length,wd=m=>mz6WD(m).w+6,cache=[];
  for(let k=1;k<(1<<n);k++){
    let sm=0,cnt=0,w=-6+(m0?wd(m0):0);
    for(let i=0;i<n;i++)if(k>>i&1){sm+=ms[i];cnt++;w+=wd(ms[i])}
    cache.push({k,sm,cnt,fit:w<=MZ6.PLW-20});
  }
  for(const c of cfgs){
    let arm=false;                                          // on doit pouvoir soulever la cage avec cette poulie
    for(const q of cache)if(q.fit&&(m0+q.sm)*c[0]>=M*c[1]){arm=true;break}
    if(!arm)continue;
    for(const q of cache){
      if(!q.fit||q.cnt<2)continue;
      const mt=m0+q.sm,F=(M*c[1]-mt*c[0])/c[1];
      if(F<.95||F>3.6)continue;
      const sim=mz6Sim(M,mt,c[0],c[1]);
      if(sim&&sim.v<=MZ6.VS*.75&&sim.t<=16)out.push({nc:c[0],nw:c[1],mask:q.k,c:q.cnt,F,v:sim.v,t:sim.t});
    }
  }
  return out;
}
function mz6Gen(P){
  const pool=[1,2,3,4,5,6,7,8,9,10,12,14,15],R=Math.random,cfgs=P.cfgs;
  for(let att=0;att<40000;att++){
    const def=cfgs[Math.floor(R()*cfgs.length)];
    const ms=pool.slice().sort(()=>R()-.5).slice(0,P.n).sort((a,b)=>a-b);
    const m0=P.m0&&R()<.75?2+Math.floor(R()*5):0;
    const M=6+Math.floor(R()*(P.Mmax-5));
    const sols=mz6Sols(M,ms,cfgs,m0);
    if(!sols.length||sols.length>P.maxSol)continue;
    const rd=def[0]/def[1];
    if(sols.some(o=>Math.abs(o.nc/o.nw-rd)<1e-9))continue;   // le rapport de départ n'est jamais une solution : il faut agir sur les poulies
    return{M,ms,def,cfgs,m0,sols};
  }
  throw new Error('mz6Gen : aucune énigme trouvée');
}
function mz6New(easy){
  const P=mz6Niveau(),g=mz6Gen(P),R=Math.random;
  const W=g.ms.map((m,i)=>({id:i,m,loc:'bench',home:i,x:MZ6.SLOTS[i],y:MZ6.BENCH,vy:0,sett:true,tw:null,tx:MZ6.SLOTS[i],ty:MZ6.BENCH}));
  const rv=P.rv===0?[]:P.rv===1?[{x:855,y:186,r:20,s:-1}]:[{x:760,y:188,r:20,s:-1},{x:855,y:124,r:16,s:1},{x:950,y:188,r:20,s:-1}];
  const cr=[];
  for(const [bx,th] of [[MZ6.XA+(R()-.5)*70,.1],[855+(R()-.5)*120,.42],[MZ6.XB+(R()-.5)*70,.72]]){
    const pts=[[bx,40]];let x=bx,y=40;
    while(y<92){y+=7+R()*9;x+=(R()-.5)*20;pts.push([x,Math.min(y,92)])}
    cr.push({x:bx,th,pts,on:false});
  }
  const S={easy:false,D:MZ6.D,t:0,al:0,bip:99,ev:[],done:0,M:g.M,W,car:[],nc:g.def[0],nw:g.def[1],cfgs:g.cfgs,lv:P.lv,m0:g.m0,rv,sols:g.sols,
    nmaxC:Math.max(...g.cfgs.map(c=>c[0])),nmaxW:Math.max(...g.cfgs.map(c=>c[1])),
    x:0,v:0,acc:0,armed:false,hold:false,crash:null,win:null,rev:null,snap:null,cut:false,hand:null,msg:null,fx:{sp:[],dust:[]},flash:0,shake:0,hint:0,
    sw:0,swv:0,cd:0,cdv:0,btn:{},tm:0,cT:9,wT:9,crk:cr,cr:1.5,weak:null,st:null,pc:0,vmax:0};
  if(typeof window!=='undefined'&&window.MJ_TEST)window.MJ_TEST.ult6=S;   // pour les captures de contrôle
  return S;
}
/* ---- quantités ---- */
function mz6Mt(s){let m=s.m0||0;for(const i of s.car)m+=s.W[i].m;return m}
function mz6CxC(s){return MZ6.XB+MZ6.PR+(s.nc-1)*MZ6.SP/2}
function mz6CxW(s){return MZ6.XA-MZ6.PR-(s.nw-1)*MZ6.SP/2}
function mz6YW(s){return s.snap?s.snap.yw:MZ6.YW0-(s.nc/s.nw)*s.x}
function mz6Fits(s,w){
  let t=w.m>=0?mz6WD(w.m).w:0;
  if(s.m0)t+=mz6WD(s.m0).w+6;
  for(const i of s.car)t+=mz6WD(s.W[i].m).w+6;
  return t<=MZ6.PLW-20;
}
function mz6Pos(s){   // positions utiles aux gestes
  const M=MZ6,x=s.x,yC=M.YC0+x,rC=yC+M.AY*M.CH,ybC=rC-30,rW=mz6YW(s)-M.YOKE,ybW=rW-30;
  return{cxC:mz6CxC(s),cxW:mz6CxW(s),ybC,ybW,ghC:[M.XB+M.PR+(s.nc-1)*M.SP+34,ybC],ghW:[M.XA-M.PR-(s.nw-1)*M.SP-34,ybW]};
}
/* ---- actions ---- */
function mz6Bloque(s){return s.done||s.win||s.rev||s.crash||s.snap}
function mz6Move(s,w,on){   // un poids saute de l'établi au plateau (ou l'inverse)
  if(on){if(w.loc==='car')return;s.car.push(w.id);w.loc='car'}
  else{if(w.loc==='bench')return;s.car=s.car.filter(i=>i!==w.id);w.loc='bench'}
  w.sett=false;w.vy=0;w.tw={t:0,x0:w.x,y0:w.y};
}
function mz6Clear(s){
  if(mz6Bloque(s))return;
  let k=0;for(const i of s.car.slice()){const w=s.W[i];w.tw=null;mz6Move(s,w,false);w.tw.t=-.07*k++}
}
function mz6Ok(s,a,b){return s.cfgs.some(c=>c[0]===a&&c[1]===b)}
function mz6SetN(s,side,n){
  if(side==='c'){s.nc=n;s.cT=0}else{s.nw=n;s.wT=0}
  s.ev.push({k:'pose'});
}
function mz6Pul(s,side){
  if(mz6Bloque(s))return;
  if(s.armed&&(s.x>.5||Math.abs(s.v)>1)){s.msg={t:0,txt:'Remonte la cage au cran : pour changer de poulie',col:'#ffe08a'};return}
  const nmax=side==='c'?s.nmaxC:s.nmaxW,cur=side==='c'?s.nc:s.nw;
  for(let k=1;k<=nmax;k++){
    const n=(cur-1+k)%nmax+1;
    if(side==='c'?mz6Ok(s,n,s.nw):mz6Ok(s,s.nc,n)){
      mz6SetN(s,side,n);
      s.msg={t:0,txt:n+(n>1?' brins portent la '+(side==='c'?'cage':'charge'):' brin porte la '+(side==='c'?'cage':'charge')),col:'#ffe08a'};
      return;
    }
  }
}
function mz6Land(s,v){   // la cage est posée (gagné, ou fin de la solution rejouée)
  s.v=0;s.x=MZ6.LAND;s.flash=.9;s.shake=.7;s.ev.push({k:'land'},{k:'fin'});
  const R=Math.random,cx=mz6CxC(s);
  for(let k=0;k<110;k++){const a=-Math.PI*R(),sp=80+R()*380;s.fx.sp.push({x:cx+(R()-.5)*120,y:632,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7,age:0,life:.5+R()*.9,or:1})}
  if(s.rev){s.rev.fin=true;s.rev.ft=0}else{s.win={t:0,v:v||0}}
}
function mz6Crash(s,v){   // trop vite : la cage s'écrase
  s.crash={t:0,v};s.v=0;s.x=MZ6.LAND;s.shake=1.1;s.flash=.5;s.t+=MZ6.PEN;s.ev.push({k:'crash'});
  s.msg={t:0,txt:'Trop vite ! La cage s\'écrase : doucement !',col:'#ff9a80',pen:MZ6.PEN};
  mz6Boom(s,mz6CxC(s),632,.8);
}
function mz6Touch(s,force){
  const v=s.v;s.x=MZ6.LAND;
  if(s.rev||force||v<=MZ6.VS+1e-6)mz6Land(s,v);else mz6Crash(s,v);
}
function mz6Boom(s,x,y,k){
  const R=Math.random,F=s.fx;
  for(let i=0;i<70*k;i++){const a=-Math.PI*R(),sp=120+R()*420*k;F.sp.push({x:x+(R()-.5)*110,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.8,age:0,life:.3+R()*.6})}
  for(let i=0;i<46*k;i++){const a=-Math.PI*R();F.dust.push({x:x+(R()-.5)*140,y:y-4,vx:Math.cos(a)*(40+R()*160),vy:Math.sin(a)*(30+R()*140),age:0,life:.9+R()*1.1,k:R()<.3?2:0,sz:2+R()*4,rot:R()*6})}
}
function mz6Phys(s,dt){
  if(s.hold||s.win||s.crash||s.snap||s.done||(s.rev&&s.rev.fin))return;
  const mt=mz6Mt(s),r=s.nc/s.nw;
  if(!s.armed){
    s.x=0;s.v=0;s.acc=0;
    if(mt*r>=s.M-1e-9){s.armed=true;s.ev.push({k:'cran'});s.msg={t:0,txt:'Cran libéré !  La cage est libre',col:'#9dffb0'}}
    return;
  }
  const n=Math.max(1,Math.ceil(dt/(1/120))),h=dt/n,v0=s.v;
  for(let i=0;i<n;i++)if(mz6Move1(s,mt,r,h)==='land'){mz6Touch(s);return}
  s.acc=(s.v-v0)/dt;s.vmax=Math.max(s.vmax,s.v);
}
/* ---- gestes (coordonnées image = écran → image) ---- */
function mz6In(b,px,py){return b&&px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h}
function mz6Tap(s,fx,fy,W,H){
  if(mz6Bloque(s))return;
  const G=mz6Geo(W,H),px=fx*W,py=fy*H,ix=(px-G.ox)/G.sc,iy=(py-G.oy)/G.sc;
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
  const P=mz6Pos(s);
  if(s.nmaxC>1&&Math.hypot(ix-P.ghC[0],iy-P.ghC[1])<46)return mz6Pul(s,'c');
  if(s.nmaxW>1&&Math.hypot(ix-P.ghW[0],iy-P.ghW[1])<46)return mz6Pul(s,'w');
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
function mz6Clavier(s,key){if(key==='Backspace')mz6Clear(s)}
/* ---- solution rejouée à la fin du chrono ---- */
function mz6Plan(s){
  let best=null;
  for(const o of s.sols){
    const st=[];
    if(s.nc!==o.nc)st.push({k:'pul',side:'c',n:o.nc});
    if(s.nw!==o.nw)st.push({k:'pul',side:'w',n:o.nw});
    for(const w of s.W){const want=(o.mask>>w.id&1)===1,has=w.loc==='car'||w.loc==='hand';if(has&&!want)st.push({k:'wt',id:w.id,on:false})}
    for(const w of s.W){const want=(o.mask>>w.id&1)===1,has=w.loc==='car'||w.loc==='hand';if(want&&!has)st.push({k:'wt',id:w.id,on:true})}
    if(!best||st.length<best.length)best=st;
  }
  return best;
}
function mz6Step(s,e){
  if(e.k==='pul')mz6SetN(s,e.side,e.n);
  else{const w=s.W[e.id];if(w.loc==='hand'){w.loc='bench';s.hand=null}mz6Move(s,w,e.on)}
}
function mz6RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>2.4)s.done='temps';return}
  if(R.t<0)return;
  if(R.k<R.plan.length){mz6Step(s,R.plan[R.k++]);R.t=-.55;return}
  if(!R.go){R.go=true;s.hold=false;s.armed=true;R.gt=0;s.msg={t:0,txt:'Voilà comment faire :  la cage descend doucement',col:'#ffe08a'}}
  else{R.gt+=dt;if(R.gt>40)mz6Touch(s,true)}   // sécurité
}
/* ---- fin du chrono : la corde claque ---- */
function mz6Snap(s){
  const R=Math.random;
  s.snap={t:0,ph:0,vC:Math.max(0,s.v),vW:0,yw:mz6YW(s),cl:false,wl:false,t1:0,xS:0,yS:0};
  s.cut=true;s.flash=1;s.shake=1.7;s.ev.push({k:'snap'});
  const wp=s.weak||{x:855,y:98};
  for(let i=0;i<60;i++){const a=R()*6.283,sp=60+R()*320;s.fx.sp.push({x:wp.x,y:wp.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-80,age:0,life:.3+R()*.5})}
  for(let i=0;i<40;i++)s.fx.dust.push({x:wp.x+(R()-.5)*40,y:wp.y,vx:(R()-.5)*160,vy:-60-R()*120,age:0,life:.8+R()*1,k:1,sz:3+R()*6,rot:R()*6});
}
function mz6SnapMaj(s,dt){
  const S=s.snap,Z=MZ6;S.t+=dt;
  if(S.ph===0){
    if(!S.cl){S.vC+=Z.GR*dt;s.x+=S.vC*dt;if(s.x>=Z.LAND){s.x=Z.LAND;S.cl=true;s.ev.push({k:'crash2'});s.shake=1.5;s.flash=.7;mz6Boom(s,mz6CxC(s),632,1.4)}}
    if(!S.wl){S.vW+=Z.GR*dt;S.yw+=S.vW*dt;if(S.yw>=Z.WLIM){S.yw=Z.WLIM;S.wl=true;s.ev.push({k:'cogne'});s.shake=Math.max(s.shake,1);mz6Boom(s,mz6CxW(s),Z.WLIM+8,.9)}}
    if(S.cl&&S.wl&&S.t>1.7){S.ph=1;S.t1=0;S.xS=s.x;S.yS=S.yw}
  }else{
    S.t1+=dt;const k=Math.min(1,S.t1/1.1),e=k*k*(3-2*k);
    s.x=S.xS*(1-e);S.yw=S.yS+(Z.YW0-S.yS)*e;
    if(k>=1){
      s.snap=null;s.cut=false;s.x=0;s.v=0;s.armed=true;s.hold=true;s.flash=.8;s.ev.push({k:'pose'});
      s.rev={plan:mz6Plan(s),k:0,t:-.9,fin:false,ft:0,go:false,gt:0};
    }
  }
}
function mz6CrashMaj(s,dt){
  const C=s.crash,Z=MZ6;C.t+=dt;
  if(C.t<.9)s.x=Z.LAND-14*Math.abs(Math.sin(C.t*9))*Math.exp(-C.t*3.2);
  else if(C.t<2.1){const k=(C.t-.9)/1.2,e=k*k*(3-2*k);s.x=Z.LAND*(1-e)}
  else{s.crash=null;s.x=0;s.v=0;s.armed=false;s.acc=0}
}
/* ---- les 15 dernières secondes : la poutre se fend, la corde s'effiloche ---- */
function mz6Alerte2(s,dt){
  const al=s.al;if(al<=0||s.rev||s.snap)return;
  const R=Math.random,F=s.fx;
  s.cr-=dt;if(s.cr<=0){s.ev.push({k:'grince'});s.cr=1.9-1.4*al+R()*.35}
  for(const c of s.crk){
    if(al>c.th&&!c.on){
      c.on=true;s.ev.push({k:'craque'});s.shake=Math.max(s.shake,.6);
      for(let i=0;i<30;i++)F.dust.push({x:c.x+(R()-.5)*40,y:92,vx:(R()-.5)*120,vy:-10+R()*90,age:0,life:.9+R()*1.2,k:R()<.25?2:0,sz:2+R()*4,rot:R()*6});
    }
  }
  if(R()<dt*(5+90*al*al)){
    const c=s.crk[Math.floor(R()*s.crk.length)];
    if(al>c.th)F.dust.push({x:c.x+(R()-.5)*30,y:94,vx:(R()-.5)*30,vy:20+R()*40,age:0,life:.9+R()*.9,k:R()<.2?2:0,sz:1.5+R()*2.6,rot:R()*6});
  }
  if(s.weak&&R()<dt*(3+26*al))F.dust.push({x:s.weak.x+(R()-.5)*14,y:s.weak.y,vx:(R()-.5)*50,vy:-20+R()*40,age:0,life:.7+R()*.7,k:1,sz:3+R()*5,rot:R()*6});
}
/* ---- mise à jour ---- */
function mz6Update(s,dt){
  const F=s.fx;
  s.flash=Math.max(0,s.flash-dt*2.2);s.shake=Math.max(0,s.shake-dt*1.4);s.hint+=dt;s.cT+=dt;s.wT+=dt;
  if(s.msg){s.msg.t+=dt;if(s.msg.t>2.6)s.msg=null}
  for(const p of F.sp){p.age+=dt;p.vy+=620*dt;p.vx*=1-.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  F.sp=F.sp.filter(p=>p.age<p.life);if(F.sp.length>600)F.sp.splice(0,F.sp.length-600);
  for(const p of F.dust){p.age+=dt;p.vy+=(p.k===1?240:520)*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  F.dust=F.dust.filter(p=>p.age<p.life);if(F.dust.length>420)F.dust.splice(0,F.dust.length-420);
  // plateau : petit ressort quand un poids tombe dessus
  s.cd+=s.cdv*dt;s.cdv+=(-140*s.cd-9*s.cdv)*dt;
  // balancement de la cage : il suit les à-coups
  s.swv+=(-90*s.sw-3.5*s.swv-(s.acc||0)*.00012)*dt;s.sw+=s.swv*dt;s.sw=Math.max(-.07,Math.min(.07,s.sw));
  mz6Poids(s,dt);
  if(s.done)return;
  if(s.snap){mz6SnapMaj(s,dt);return}
  if(s.win){s.win.t+=dt;if(s.win.t>3.9)s.done='win';return}
  if(s.rev){mz6RevMaj(s,dt);if(!s.hold)mz6Phys(s,dt);return}
  if(s.crash)mz6CrashMaj(s,dt);else mz6Phys(s,dt);
  if(s.win)return;
  s.t+=dt;
  if(s.t>=s.D){s.t=s.D;s.al=0;s.crash=null;if(s.hand)mz6Up(s);mz6Snap(s);return}
  mz2Alerte(s,dt);
  mz6Alerte2(s,dt);
}
/* poids : chute libre avec rebond, saut du toucher, ressort du plateau */
function mz6Poids(s,dt){
  const car=s.car.map(i=>s.W[i]),gap=6;let tot=-gap;
  if(s.m0)tot+=mz6WD(s.m0).w+gap;
  for(const w of car)tot+=mz6WD(w.m).w+gap;
  let x=mz6CxW(s)-tot/2;const yW=mz6YW(s)+s.cd;
  if(s.m0){const d=mz6WD(s.m0);s.st={x:x+d.w/2,y:yW};x+=d.w+gap}
  for(const w of car){const d=mz6WD(w.m);w.tx=x+d.w/2;x+=d.w+gap;w.ty=yW}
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
/* ---- la corde : routage exact autour des poulies (tangentes) ---- */
function mz6TanPC(P,C){   // point → cercle : angle du point de contact
  const dx=C.x-P[0],dy=C.y-P[1],L=Math.hypot(dx,dy),th=Math.atan2(dy,dx),al=Math.asin(Math.min(1,C.r/L)),len=Math.sqrt(Math.max(0,L*L-C.r*C.r));
  for(const sg of[1,-1]){
    const a=th+sg*al,T=[P[0]+Math.cos(a)*len,P[1]+Math.sin(a)*len],n=Math.atan2(T[1]-C.y,T[0]-C.x);
    if((Math.cos(a)*-Math.sin(n)+Math.sin(a)*Math.cos(n))*C.s>0)return n;
  }
  return th;
}
function mz6TanCP(C,Q){   // cercle → point
  const dx=Q[0]-C.x,dy=Q[1]-C.y,L=Math.hypot(dx,dy),th=Math.atan2(dy,dx),be=Math.acos(Math.min(1,C.r/L));
  for(const sg of[1,-1]){
    const n=th+sg*be,T=[C.x+C.r*Math.cos(n),C.y+C.r*Math.sin(n)],tx=Q[0]-T[0],ty=Q[1]-T[1];
    if((tx*-Math.sin(n)+ty*Math.cos(n))*C.s>0)return n;
  }
  return th;
}
function mz6TanCC(A,B){   // cercle → cercle : [angle sur A, angle sur B]
  const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy),th=Math.atan2(dy,dx),out=[];
  if(A.s===B.s){const be=Math.acos(Math.max(-1,Math.min(1,(A.r-B.r)/L)));for(const sg of[1,-1]){const n=th+sg*be;out.push([n,n])}}
  else{const be=Math.acos(Math.min(1,(A.r+B.r)/L));for(const sg of[1,-1]){const n=th+sg*be;out.push([n,n+Math.PI])}}
  for(const[nA,nB] of out){
    const tx=B.x+B.r*Math.cos(nB)-A.x-A.r*Math.cos(nA),ty=B.y+B.r*Math.sin(nB)-A.y-A.r*Math.sin(nA);
    if((tx*-Math.sin(nA)+ty*Math.cos(nA))*A.s>0&&(tx*-Math.sin(nB)+ty*Math.cos(nB))*B.s>0)return[nA,nB];
  }
  return[th,th];
}
function mz6Rig(s){
  const M=MZ6,SP=M.SP,RS=M.RS,PR=M.PR,x=s.x,nc=s.nc,nw=s.nw,r=nc/nw,xw=r*x,FL=nc*x;
  const yC=M.YC0+x,rC=yC+M.AY*M.CH,ybC=rC-30,yW=mz6YW(s),rW=yW-M.YOKE,ybW=rW-30,top=M.BEAM+6;
  const wx=k=>M.XA-PR-k*SP,cx=k=>M.XB+PR+k*SP;
  const spW=j=>FL-2*xw*Math.ceil(j/2),spC=k=>FL-2*x*Math.ceil(k/2);
  const nodes=[];
  nodes.push({p:[wx(nw-1),nw%2?(nw===1?rW:ybW+10):top],fo:spW(nw-1)});
  for(let j=nw-2;j>=0;j--){const low=j%2===0;nodes.push({x:(wx(j)+wx(j+1))/2,y:low?ybW:M.YT,r:RS,s:low?-1:1,fo:spW(j),low,rel:low?spW(j)-xw:spW(j),id:'w'+j})}
  nodes.push({x:M.XA,y:M.PY,r:PR,s:1,fo:FL,rel:FL,id:'XA',big:1});
  for(const q of s.rv)nodes.push({x:q.x,y:q.y,r:q.r,s:q.s,fo:FL,rel:FL,id:'rv',ren:1});
  nodes.push({x:M.XB,y:M.PY,r:PR,s:1,fo:FL,rel:FL,id:'XB',big:1});
  for(let k=0;k<=nc-2;k++){const low=k%2===0;nodes.push({x:(cx(k)+cx(k+1))/2,y:low?ybC:M.YT,r:RS,s:low?-1:1,fo:spC(k+1),low,rel:low?spC(k)-x:spC(k),id:'c'+k})}
  nodes.push({p:[cx(nc-1),nc%2?(nc===1?rC:ybC+10):top]});
  const N=nodes.length;
  for(let i=0;i<N-1;i++){
    const A=nodes[i],B=nodes[i+1];
    if(A.p&&!B.p)B.nIn=mz6TanPC(A.p,B);
    else if(!A.p&&B.p)A.nOut=mz6TanCP(A,B.p);
    else if(!A.p&&!B.p){const t=mz6TanCC(A,B);A.nOut=t[0];B.nIn=t[1]}
  }
  const TP=2*Math.PI,segs=[];let weak=null,wl=0;
  for(const c of nodes){
    if(c.p)continue;
    c.sw=c.s>0?(((c.nOut-c.nIn)%TP)+TP)%TP:(((c.nIn-c.nOut)%TP)+TP)%TP;
    if(c.sw>TP-1e-3)c.sw=0;
    c.P1=[c.x+c.r*Math.cos(c.nIn),c.y+c.r*Math.sin(c.nIn)];c.P2=[c.x+c.r*Math.cos(c.nOut),c.y+c.r*Math.sin(c.nOut)];
  }
  for(let i=0;i<N-1;i++){
    const A=nodes[i],B=nodes[i+1],a=A.p||A.P2,b=B.p||B.P1;
    segs.push({t:'l',x1:a[0],y1:a[1],x2:b[0],y2:b[1],fl:A.fo});
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(L>wl&&!A.p&&!B.p&&A.big&&(B.big||B.ren)||(L>wl&&A.ren&&B.big)){wl=L;weak={x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}}
    if(!B.p&&B.sw>1e-3)segs.push({t:'a',cx:B.x,cy:B.y,r:B.r,a0:B.nIn,a1:B.nOut,ccw:B.s<0,fl:B.fo});
  }
  if(!weak){const sg=segs.filter(q=>q.t==='l').sort((p,q)=>Math.hypot(q.x2-q.x1,q.y2-q.y1)-Math.hypot(p.x2-p.x1,p.y2-p.y1))[0];if(sg)weak={x:(sg.x1+sg.x2)/2,y:(sg.y1+sg.y2)/2,ang:Math.atan2(sg.y2-sg.y1,sg.x2-sg.x1)}}
  s.weak=weak;
  return{nodes,segs,yC,rC,ybC,yW,rW,ybW,cxC:(cx(0)+cx(nc-1))/2,cxW:(wx(0)+wx(nw-1))/2,wx,cx,FL,top};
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
  g.rotate(ang);g.strokeStyle='#4a3718';g.lineWidth=Math.max(2.4,R*.15);g.lineCap='round';
  for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();g.moveTo(Math.cos(a)*R*.2,Math.sin(a)*R*.2);g.lineTo(Math.cos(a)*(R-8),Math.sin(a)*(R-8));g.stroke()}
  if(mark){g.fillStyle='#f4e2b0';g.beginPath();g.arc(R-8,0,Math.max(2.2,R*.13),0,6.283);g.fill()}   // un repère qui tourne : on voit que la poulie tourne
  g.rotate(-ang);
  g.fillStyle='#2b251e';g.beginPath();g.arc(0,0,R*.24,0,6.283);g.fill();g.fillStyle='#c9a05a';g.beginPath();g.arc(-1,-1,R*.12,0,6.283);g.fill();
  g.restore();
}
function mz6SegPath(g,o){
  g.beginPath();
  if(o.t==='a')g.arc(o.cx,o.cy,o.r,o.a0,o.a1,o.ccw);
  else{g.moveTo(o.x1,o.y1);g.lineTo(o.x2,o.y2)}
}
function mz6Ten(s){   // tension de la corde (en unités de poids), seulement quand la cage bouge
  if(!s.armed||Math.abs(s.v)<3)return null;
  return s.M*(1-(s.acc||0)/MZ6.G)/s.nc;
}
function mz6Rope(g,s,rig,tm){
  const T=mz6Ten(s),hot=T===null?0:Math.min(1,T/16),wd=6+(T===null?0:Math.min(3,T*.2));
  const al=s.al||0,col='rgb('+Math.round(201+34*Math.max(hot,al*.7))+','+Math.round(164-54*Math.max(hot,al*.7))+','+Math.round(106-36*Math.max(hot,al*.7))+')';
  g.lineCap='round';g.lineJoin='round';
  for(const o of rig.segs){
    mz6SegPath(g,o);g.strokeStyle='rgba(38,24,10,.85)';g.lineWidth=wd+3.2;g.setLineDash([]);g.stroke();
    mz6SegPath(g,o);g.strokeStyle=col;g.lineWidth=wd;g.stroke();
    mz6SegPath(g,o);g.strokeStyle='rgba(255,236,190,.5)';g.lineWidth=wd*.5;g.setLineDash([3,8]);g.lineDashOffset=-o.fl;g.stroke();g.setLineDash([]);
  }
}
function mz6Fray(g,s,tm){   // la corde s'effiloche à son point faible
  const w=s.weak,al=s.al;if(!w||al<=0)return;
  g.save();g.translate(w.x,w.y);g.rotate(w.ang);
  // le cou : la corde s'amincit (deux encoches sombres)
  const nd=2+7*al;g.fillStyle='rgba(38,24,10,.9)';
  for(const sg of[-1,1]){g.beginPath();g.moveTo(-9-4*al,sg*5);g.lineTo(0,sg*(5-nd*.5));g.lineTo(9+4*al,sg*5);g.closePath();g.fill()}
  // fibres qui se dressent et vibrent
  const nf=5+Math.floor(30*al),sd=Math.floor(tm*9);
  g.lineCap='round';
  for(let i=0;i<nf;i++){
    const h1=Math.sin((i+1)*12.9898+sd*3.1)*43758.5453,a1=h1-Math.floor(h1),h2=Math.sin((i+1)*78.233+sd*1.7)*12345.6789,a2=h2-Math.floor(h2);
    const px=(a1-.5)*(14+30*al),sgn=i%2?1:-1,ang=sgn*(.9+a2*.9),L=(6+a2*16)*(.6+al*1.5);
    g.strokeStyle=i%3?'rgba(244,226,176,.95)':'rgba(190,150,90,.95)';g.lineWidth=2.2;
    g.beginPath();g.moveTo(px,sgn*3);g.lineTo(px+Math.sin(ang)*L,sgn*3+Math.cos(ang)*L*sgn);g.stroke();
  }
  if(al>.6){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,0,0,0,26);gr.addColorStop(0,'rgba(255,120,60,'+.35*(al-.6)/.4+')');gr.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=gr;g.fillRect(-30,-30,60,60);g.globalCompositeOperation='source-over'}
  g.restore();
}
function mz6Cracks(g,s){
  for(const c of s.crk){
    const f=Math.min(1,Math.max(0,((s.al||0)-c.th)/.35));if(f<=0)continue;
    const n=Math.max(1,Math.floor(f*(c.pts.length-1)));
    g.lineCap='round';g.lineJoin='round';
    for(const o of[[1.2,'rgba(255,235,190,.55)'],[0,'#1a1008']]){
      g.strokeStyle=o[1];g.lineWidth=(o[1][0]==='#'?6.5:9)*(.55+.6*f);
      g.beginPath();g.moveTo(c.pts[0][0]+o[0],c.pts[0][1]);for(let i=1;i<=n;i++)g.lineTo(c.pts[i][0]+o[0],c.pts[i][1]);g.stroke();
    }
  }
}
function mz6Arrow(g,x,y,len,col,label,side){   // flèche verticale (len > 0 : vers le bas ; len < 0 : vers le haut) avec son chiffre
  const d=Math.sign(len)||1,L=Math.abs(len),y2=y+len,h=Math.min(16,L*.5);
  if(L<4)return;   // force nulle : pas de flèche
  g.save();g.lineCap='butt';g.lineJoin='round';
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
function mz6Weight(g,w,lift,fixe){
  const d=mz6WD(w.m),x=w.x,y=w.y-(lift||0),col=fixe?'#6a6f78':MZ6_COL[(w.m-1)%MZ6_COL.length];
  g.save();
  g.fillStyle='rgba(30,20,8,.3)';g.beginPath();g.ellipse(x+3,w.y+2,d.w/2+4,5,0,0,6.283);g.fill();
  if(!fixe){   // anneau d'accrochage
    g.strokeStyle='#2b251e';g.lineWidth=4;g.beginPath();g.arc(x,y-d.h-4,7,0,6.283);g.stroke();
    g.strokeStyle='#9a9086';g.lineWidth=2;g.beginPath();g.arc(x,y-d.h-4,7,.3,3);g.stroke();
  }
  const x0=x-d.w/2,y0=y-d.h,gr=g.createLinearGradient(0,y0,0,y);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,.28)');
  g.beginPath();g.moveTo(x0+9,y0);g.lineTo(x0+d.w-9,y0);g.quadraticCurveTo(x0+d.w,y0,x0+d.w-2,y0+10);g.lineTo(x0+d.w+3,y-6);g.quadraticCurveTo(x0+d.w+3,y,x0+d.w-5,y);g.lineTo(x0+5,y);g.quadraticCurveTo(x0-3,y,x0-3,y-6);g.lineTo(x0+2,y0+10);g.quadraticCurveTo(x0,y0,x0+9,y0);g.closePath();
  g.fillStyle=col;g.fill();g.fillStyle=gr;g.fill();g.lineWidth=3.4;g.strokeStyle='#2a1c10';g.stroke();
  g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x0+6,y0+5,d.w*.22,d.h-16);
  if(fixe){g.fillStyle='#2b251e';for(const q of[[x0+9,y0+9],[x0+d.w-9,y0+9],[x0+9,y-9],[x0+d.w-9,y-9]]){g.beginPath();g.arc(q[0],q[1],3.4,0,6.283);g.fill()}}
  const fs=Math.min(34,Math.max(24,d.h*.55));g.font=`bold ${fs}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=6;g.strokeStyle='rgba(30,18,6,.9)';g.strokeText(String(w.m),x,y-d.h*.45);g.fillStyle='#fff';g.fillText(String(w.m),x,y-d.h*.45);
  g.restore();
}
function mz6Queues(g,x0,y0,tm,sg){   // deux bouts de corde qui pendent et se balancent
  g.save();g.lineCap='round';
  for(const o of[[38,'rgba(38,24,10,.9)'],[0,'#c9a46a']]){
    g.strokeStyle=o[1];g.lineWidth=o[1][0]==='r'?9:6;
    g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(x0+sg*10,y0+40,x0+sg*(24+Math.sin(tm*5)*14),y0+80,x0+sg*(10+Math.sin(tm*4+1)*22),y0+120);g.stroke();
  }
  g.restore();
}
function mz6Draw(g,s,W,H,tm){
  const G=mz6Geo(W,H),M=MZ6,u=G.u;s.tm=tm;
  const sk=Math.max(s.shake*s.shake,s.al>0?Math.pow(s.al,2.2)*1.05:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz6Fond(s,W,H),0,0);
  g.save();g.translate(G.ox,G.oy);g.scale(G.sc,G.sc);
  const cage=MJ.img.c5_cage,gl=s.win?Math.min(1,s.win.t*1.5):(s.rev&&s.rev.fin?1:0);
  const rig=mz6Rig(s),nc=s.nc,nw=s.nw,x=s.x,yC=rig.yC,rC=rig.rC,yW=rig.yW,rW=rig.rW,cxC=rig.cxC,cxW=rig.cxW,r=nc/nw;
  const dw=M.CH*(cage&&cage.naturalWidth?cage.naturalWidth/cage.naturalHeight:.695);
  const moving=s.armed&&Math.abs(s.v)>3&&!s.win&&!s.cut;
  // ---- poutre qui se fend
  if(s.al>0)mz6Cracks(g,s);
  // ---- supports des poulies, des renvois, des palans fixes
  const ancre=(px)=>{g.fillStyle='#2b251e';g.beginPath();g.arc(px,M.BEAM+7,6.5,0,6.283);g.fill();g.fillStyle='#c9a05a';g.beginPath();g.arc(px,M.BEAM+7,2.8,0,6.283);g.fill()};
  for(const px of [M.XA,M.XB]){g.fillStyle='#2b251e';g.fillRect(px-4.5,M.BEAM-2,9,M.PY-M.BEAM+2);g.fillStyle='#4b4338';g.fillRect(px-4.5,M.BEAM-2,3,M.PY-M.BEAM+2)}
  for(const q of s.rv){g.fillStyle='#2b251e';g.fillRect(q.x-3.5,M.BEAM-2,7,q.y-M.BEAM+2);g.fillStyle='#4b4338';g.fillRect(q.x-3.5,M.BEAM-2,2.5,q.y-M.BEAM+2)}
  for(const c of rig.nodes){
    if(c.p){if(c.p[1]===rig.top)ancre(c.p[0]);continue}
    if(!c.low&&(c.id[0]==='w'||c.id[0]==='c')){g.strokeStyle='#2b251e';g.lineWidth=4.5;g.beginPath();g.moveTo(c.x,M.BEAM);g.lineTo(c.x,c.y);g.stroke();ancre(c.x)}
  }
  // ---- cran de sécurité : deux équerres qui retiennent la cage en haut
  {
    const lamp=s.armed?'#5dff8a':(Math.floor(tm*3)%2?'#ff5a46':'#8a2418');
    for(const sg of[-1,1]){const bx=cxC+sg*(dw/2+7);g.fillStyle='#2b251e';g.fillRect(bx-9,M.YC0+2,18,9);g.fillRect(bx+(sg>0?-9:-3),M.YC0-14,12,18);g.fillStyle='#4b4338';g.fillRect(bx-8,M.YC0+3,16,2.5)}
    g.fillStyle='#2b251e';g.beginPath();g.arc(cxC-dw/2-7,M.YC0-24,9,0,6.283);g.fill();g.fillStyle=lamp;g.beginPath();g.arc(cxC-dw/2-7,M.YC0-24,6,0,6.283);g.fill();
    if(s.armed){g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(cxC-dw/2-7,M.YC0-24,0,cxC-dw/2-7,M.YC0-24,26);rg.addColorStop(0,'rgba(120,255,160,.5)');rg.addColorStop(1,'rgba(120,255,160,0)');g.fillStyle=rg;g.fillRect(cxC-dw/2-39,M.YC0-60,64,64);g.globalCompositeOperation='source-over'}
  }
  // ---- ombre au sol sous la cage
  {const k=Math.min(1,Math.max(0,x)/M.LAND);g.fillStyle='rgba(20,14,6,'+(.18+.2*k)+')';g.beginPath();g.ellipse(cxC+4,636,dw*.5,11,0,0,6.283);g.fill()}
  // ---- les blocs des palans (barre + tige jusqu'au crochet)
  const bloc=(n,x0,x1,yb,xc,yh)=>{
    if(n<2)return;
    g.strokeStyle='#2b251e';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(x0-10,yb);g.lineTo(x1+10,yb);g.stroke();
    g.lineWidth=5;g.beginPath();g.moveTo(xc,yb);g.lineTo(xc,yh);g.stroke();
    g.strokeStyle='#8a7a5a';g.lineWidth=2;g.beginPath();g.moveTo(x0-8,yb-2);g.lineTo(x1+8,yb-2);g.stroke();
  };
  bloc(nc,rig.cx(0),rig.cx(nc-1),rig.ybC,cxC,rC);
  bloc(nw,rig.wx(nw-1),rig.wx(0),rig.ybW,cxW,rW);
  // ---- corde (ou bouts de corde pendus après la rupture)
  if(!s.cut){mz6Rope(g,s,rig,tm)}
  else{mz6Queues(g,M.XA-6,M.PY+12,tm,-1);mz6Queues(g,M.XB+6,M.PY+12,tm,1)}
  // ---- poulies (fixes, renvois, mobiles)
  for(const c of rig.nodes){
    if(c.p)continue;
    const T=c.id[0]==='w'?s.wT:c.id[0]==='c'?s.cT:9,a=Math.min(1,T*5),ang=c.s*c.rel/c.r;
    if(a<1){g.save();g.globalAlpha=a}
    mz6Pulley(g,c.x,c.y,c.r,s.cut?tm*8*c.s:ang,true);
    if(a<1)g.restore();
  }
  if(!s.cut)mz6Fray(g,s,tm);
  // ---- poulies fantômes : on peut changer de palan (cage au cran seulement)
  if(!mz6Bloque(s)){
    const pu=.5+.5*Math.sin(tm*4),okp=!s.armed||(s.x<.5&&Math.abs(s.v)<1);
    const gh=(p,n,nmax)=>{g.save();g.globalAlpha=(okp?.6+.4*pu:.25);g.strokeStyle='#fff3c8';g.lineWidth=3.5;g.setLineDash([9,7]);g.lineDashOffset=-tm*14;g.beginPath();g.arc(p[0],p[1],RSG(),0,6.283);g.stroke();g.setLineDash([]);
      g.fillStyle='rgba(255,243,200,.95)';g.font='bold 26px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n<nmax?'+':'↺',p[0],p[1]+1);g.restore()};
    const RSG=()=>M.RS+6,P=mz6Pos(s);
    if(s.nmaxC>1)gh(P.ghC,nc,s.nmaxC);
    if(s.nmaxW>1)gh(P.ghW,nw,s.nmaxW);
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
    const mt=mz6Mt(s);g.fillStyle='rgba(35,22,8,.88)';rrect(g,cxW-34,yW+22,68,32,16);g.fill();g.strokeStyle='#ffd679';g.lineWidth=2;g.stroke();
    g.font='bold 24px Georgia,serif';g.fillStyle='#ffe9a8';g.textAlign='center';g.textBaseline='middle';g.fillText(String(mt),cxW,yW+39);
  }
  // ---- la pierre fixe, puis les poids : établi d'abord, puis plateau, puis celui qu'on tient
  if(s.m0&&s.st)mz6Weight(g,{m:s.m0,x:s.st.x,y:s.st.y},0,true);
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
    const py=yC+M.CH-30;g.fillStyle='rgba(30,20,8,.4)';rrect(g,cxC-32,py+3,64,38,10);g.fill();
    const bg=g.createLinearGradient(0,py,0,py+36);bg.addColorStop(0,'#e3c47e');bg.addColorStop(1,'#a67c3c');g.fillStyle=bg;rrect(g,cxC-32,py,64,36,10);g.fill();g.lineWidth=3;g.strokeStyle='#2a1c10';g.stroke();
    g.font='bold 30px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1c10';g.fillText(String(s.M),cxC,py+19);
    g.restore();
  }
  // ---- flèches de forces et tensions pendant que ça bouge (on voit pourquoi)
  if(moving){
    const Tn=mz6Ten(s),K=3.2,cap=v=>Math.min(150,Math.max(0,v)*K),Fc=nc*Tn,mt=mz6Mt(s),Fw=nw*Tn,wt=mt*(1+r*(s.acc||0)/MZ6.G),f1=v=>String(Math.round(v*10)/10).replace(/\.0$/,'');
    mz6Arrow(g,cxC-dw*.5-34,yC+60,cap(s.M),'#ff6a50',f1(s.M),-1);
    mz6Arrow(g,cxC+dw*.5+34,yC+60+cap(Fc),-cap(Fc),'#5be08a',f1(Fc),1);
    mz6Arrow(g,cxW-M.PLW/2-26,yW-130,cap(wt),'#ff6a50',f1(wt),-1);
    mz6Arrow(g,cxW+M.PLW/2+26,yW-130+cap(Fw),-cap(Fw),'#5be08a',f1(Fw),1);
    mz6Chip(g,rig.cx(0)+(nc===1?-34:0),Math.max(M.PY+44,(M.PY+rig.ybC)/2),'T = '+f1(Tn));
  }
  // ---- anneau doré au sol quand la cage est posée
  if(gl>0){
    g.globalCompositeOperation='lighter';
    const q=gl*(.75+.25*Math.sin(tm*6));g.strokeStyle='rgba(255,200,80,'+.8*q+')';g.lineWidth=5;g.beginPath();g.ellipse(cxC+4,634,dw*.62,18,0,0,6.283);g.stroke();
    g.strokeStyle='rgba(255,230,150,'+.45*q+')';g.lineWidth=12;g.beginPath();g.ellipse(cxC+4,634,dw*.62,18,0,0,6.283);g.stroke();
    for(let k=0;k<10;k++){const a=-Math.PI*(k+.5)/10,L=150+60*Math.sin(k*2.3+tm*3);g.strokeStyle='rgba(255,215,120,'+.14*gl+')';g.lineWidth=9;g.beginPath();g.moveTo(cxC,570);g.lineTo(cxC+Math.cos(a)*L*1.4,570+Math.sin(a)*L);g.stroke()}
    g.globalCompositeOperation='source-over';
  }
  // ---- sciure, fibres, éclats
  for(const p of s.fx.dust){
    const k=p.age/p.life,a=Math.min(1,(1-k)*1.6);
    g.save();g.globalAlpha=a;g.translate(p.x,p.y);g.rotate(p.rot+p.age*4);
    if(p.k===1){g.strokeStyle='#f1dfae';g.lineWidth=1.6;g.beginPath();g.moveTo(-p.sz,0);g.lineTo(p.sz,0);g.stroke()}
    else if(p.k===2){g.fillStyle='#b98a55';g.fillRect(-p.sz,-p.sz*.5,p.sz*2,p.sz)}
    else{g.fillStyle=k<.5?'#e0c08a':'#c9a46a';g.beginPath();g.arc(0,0,p.sz*.6,0,6.283);g.fill()}
    g.restore();
  }
  // ---- étincelles
  g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const q of s.fx.sp){const k=q.age/q.life,a=Math.pow(1-k,.7);g.strokeStyle=q.or?(k<.4?'rgba(255,240,170,'+a+')':'rgba(255,170,50,'+a+')'):(k<.3?'rgba(255,250,225,'+a+')':k<.65?'rgba(255,170,60,'+a+')':'rgba(255,80,25,'+a+')');g.lineWidth=2.6*(1-k*.6);g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.03,q.y-q.vy*.03);g.stroke()}
  g.globalCompositeOperation='source-over';
  g.restore();
  // lumière qui vacille pendant l'alerte
  if(s.al>0&&!s.rev){const fl=.5+.5*Math.sin(tm*(9+22*s.al)+Math.sin(tm*3.7)*3);g.fillStyle='rgba(0,0,0,'+(.04+.2*s.al*fl)+')';g.fillRect(-20,-20,W+40,H+40)}
  if(s.al>0&&!s.rev)mz2AlerteDessin(g,s,W,H,tm);
  if(s.flash>0){g.fillStyle=(s.win?'rgba(255,235,170,':'rgba(255,255,255,')+Math.min(.9,s.flash*.9)+')';g.fillRect(-20,-20,W+40,H+40)}
  g.restore();
}
function mz6Hud(g,s,W,H,me,tm){
  const u=H/720,G=mz6Geo(W,H),c=mjCol(W,H);mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,'⚖ '+mz6Mt(s),null,'#ffe08a');
  const bx=(W-250*u)/2,by=H*.065;
  if(s.rev){g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  else if(s.snap){g.fillStyle='rgba(150,0,0,.92)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${30*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('💥 LA CORDE A CLAQUÉ !',bx,by)}
  else if(s.al>0){const f=Math.floor(tm*6)%2===0;g.fillStyle=f?'rgba(210,0,0,.95)':'rgba(120,0,0,.95)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${28*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🚨 ALERTE ! Plus que '+Math.ceil(s.D-s.t)+' s',bx,by)}
  // état de la cage
  let st1,col1='#ffe08a';
  if(s.rev)st1='Regarde bien !';
  else if(s.snap){st1='💥 Corde rompue !';col1='#ff9a80'}
  else if(s.crash){st1='💥 Écrasée !';col1='#ff9a80'}
  else if(s.win)st1='🎁 Posée !';
  else if(!s.armed){st1='🔒 Cage verrouillée';col1='#ffb0a0'}
  else if(s.v>3)st1='⬇ Elle descend';
  else if(s.v<-3)st1='⬆ Elle monte';
  else if(s.x>1)st1='⚖ En équilibre';
  else st1='⬆ Au cran';
  g.fillStyle='rgba(30,22,10,.72)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle=col1;g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(st1,c.r-105*u,399*u);
  // jauge de vitesse : elle doit rester dans le vert à l'arrivée
  {
    const gx=c.r-210*u,gy=438*u,gw=210*u,gh=70*u,vm=MZ6.VS*1.6,v=Math.max(0,s.win?s.win.v:s.v),k=Math.min(1,v/vm),lim=MZ6.VS/vm;
    g.fillStyle='rgba(30,22,10,.72)';rrect(g,gx,gy,gw,gh,18*u);g.fill();
    g.fillStyle='#fff3c8';g.font=`${17*u}px Georgia,serif`;g.textAlign='center';g.fillText('Vitesse de la cage',gx+gw/2,gy+17*u);
    const bx0=gx+14*u,bw=gw-28*u,by0=gy+32*u,bh=18*u;
    g.fillStyle='rgba(255,255,255,.14)';rrect(g,bx0,by0,bw,bh,9*u);g.fill();
    g.fillStyle='rgba(90,200,120,.35)';rrect(g,bx0,by0,bw*lim,bh,9*u);g.fill();
    g.fillStyle=k<=lim*.8?'#5be08a':k<=lim?'#ffc24a':'#ff5a46';rrect(g,bx0,by0,Math.max(2,bw*k),bh,9*u);g.fill();
    g.fillStyle='#fff';g.fillRect(bx0+bw*lim-1.5*u,by0-4*u,3*u,bh+8*u);
    g.fillStyle='#ffe9a8';g.font=`${15*u}px Georgia,serif`;g.fillText('doucement ◀ │ ▶ trop vite',gx+gw/2,gy+gh-8*u);
  }
  s.btn.clear={x:c.r-210*u,y:528*u,w:210*u,h:54*u};
  const lock=mz6Bloque(s);
  g.fillStyle=lock?'rgba(60,60,60,.7)':'rgba(70,50,30,.82)';rrect(g,s.btn.clear.x,s.btn.clear.y,s.btn.clear.w,s.btn.clear.h,20*u);g.fill();g.lineWidth=2*u;g.strokeStyle='rgba(255,224,138,.6)';g.stroke();
  g.fillStyle='#ffe9a8';g.font=`bold ${22*u}px Georgia,serif`;g.fillText('↺ Tout enlever',c.r-105*u,555*u);
  if(s.hint<26&&!s.rev&&!s.win&&!s.snap){
    g.fillStyle='rgba(30,22,10,.6)';rrect(g,c.r-210*u,596*u,210*u,104*u,18*u);g.fill();
    g.fillStyle='#fff3c8';g.font=`${16*u}px Georgia,serif`;
    ['🔒 Charge le plateau','pour soulever la cage,','puis enlève un poids :','pose-la tout doucement !'].forEach((t,i)=>g.fillText(t,c.r-105*u,(616+i*22)*u));
  }
  if(s.msg){
    const a=Math.min(1,(2.6-s.msg.t)*2),hx=G.ox+895*G.sc,hy=G.oy+235*G.sc,L=s.msg.txt.split(/ : |  /);
    g.save();g.globalAlpha=Math.max(0,a);g.font=`bold ${30*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=7*u;g.strokeStyle='rgba(0,0,0,.8)';
    L.forEach((l,i)=>{g.strokeText(l,hx,hy+i*36*u);g.fillStyle=i&&l.indexOf('Presque')===0?'#ffe08a':(s.msg.col||'#fff');g.fillText(l,hx,hy+i*36*u)});
    if(s.msg.pen){const yy=hy+L.length*36*u+4*u;g.font=`bold ${28*u}px Georgia,serif`;g.strokeText('−'+s.msg.pen+' s',hx,yy);g.fillStyle='#ff6a50';g.fillText('−'+s.msg.pen+' s',hx,yy)}
    g.restore();
  }
  if(s.win&&s.win.t>.8){
    const a=Math.min(1,(s.win.t-.8)*1.6),cx=G.ox+MZ6.IW*G.sc/2,cy=H*.46;
    g.save();g.globalAlpha=a;g.fillStyle='rgba(20,12,4,.6)';rrect(g,cx-430*u,cy-70*u,860*u,140*u,30*u);g.fill();
    g.strokeStyle='rgba(255,215,110,.9)';g.lineWidth=3*u;rrect(g,cx-430*u,cy-70*u,860*u,140*u,30*u);g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe08a';g.font=`bold ${50*u}px Georgia,serif`;g.fillText('POSÉE EN DOUCEUR !',cx,cy-24*u);
    g.fillStyle='#fff';g.font=`bold ${42*u}px Georgia,serif`;g.fillText('CADEAU RÉCUPÉRÉ !',cx,cy+30*u);g.restore();
  }
}
function mjCasse6(me){
  return mjRunner(me,{
    son:{tok:[['ob_metaldrop',1.9,.3]],pose:[['ob_metal',1.3,.5]],cran:[['lock',.9,.6],['click',.8,.7]],crash:[['ob_break',.7,1],['ob_metaldrop',.7,.9]],
         land:[['ob_metaldrop',.9,.9],['lock',1,.6]],fin:[['fanfare',1,.7],['chime',1.1,.5]],
         grince:[['ice_crack',.5,.35],['ob_metal',.45,.3]],craque:[['ob_break',.6,.8],['thud_snow',.8,.5]],snap:[['eclair_crack',.7,.8],['ob_break',1.2,.55]],
         crash2:[['ob_break',.6,1],['thud_snow',.6,.9],['ob_metaldrop',.6,.8]],cogne:[['ob_metaldrop',.7,.9]],
         alerte:[['alarme_warning',1,1]],bip:[['ob_beep',1.1,.55]],bip2:[['ob_beep',1.6,.75]]},
    nouveau:mz6New,maj:mz6Update,dessin:mz6Draw,hud:mz6Hud,tap:mz6Tap,drag:mz6Drag,up:mz6Up,clavier:mz6Clavier,
    intro:['Le poids du cadeau !','Charge le plateau jusqu\'à soulever la cage 🎁','Puis enlève un poids : pose la cage tout doucement sur le socle !']
  });
}
