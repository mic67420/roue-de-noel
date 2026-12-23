/* ============ CASSE-TÊTE 2 : « La guirlande » (v3.198, adultes seulement pour l'instant) ============
   Plateau Gemini (assets/casse-tetes/c2_eteint.jpg = étoile éteinte, c2_allume.jpg = étoile allumée) : une prise à gauche, une étoile à droite.
   Grille 7×5 de tuiles de câble : on TOUCHE une tuile pour la faire pivoter d'un quart de tour ; il faut relier la prise
   à l'étoile. v3.199 : des INTERRUPTEURS (tuiles fixes, ouvert/fermé) et des AMPOULES FRAGILES : le courant qui les atteint = court-circuit
   (étincelles, noir 2 s, −10 s) ; la solution montrée à la fin ouvre d'abord l'interrupteur qui protège l'ampoule. Chaque partie : un arbre de câbles tiré au hasard (jamais deux fois le même), toujours résoluble. Temps écoulé = la solution se joue. */
const MZ2={C:9,R:7,EX:3,CS:62,X0:233.5,Y0:295,SX:40,SY:190,SW:945,SH:650,PX:146,STX:877,STY:511};
const MZ2_V=[[0,-1],[1,0],[0,1],[-1,0]];   // bits : 1 = haut, 2 = droite, 4 = bas, 8 = gauche
const MZ2_PEN=5,MZ2_ALERTE=15,MZ2_CC=2.5,MZ2_AMORCE=.35;   // pénalité (s), début de l'alerte (s avant la fin), durée du court-circuit (s), surcharge avant l'éclatement (s)
function mz2Rot(m,r){r&=3;return((m<<r)|(m>>(4-r)))&15}
function mz2Nb(i,d){const x=i%MZ2.C+MZ2_V[d][0],y=Math.floor(i/MZ2.C)+MZ2_V[d][1];return(x<0||y<0||x>=MZ2.C||y>=MZ2.R)?-1:y*MZ2.C+x}
function mz2Gen(opt){   // arbre couvrant tiré au hasard (Prim) + ampoules fragiles gardées par un interrupteur + interrupteurs
  opt=opt||{};
  const C=MZ2.C,R=MZ2.R,n=C*R,start=MZ2.EX*C,end=MZ2.EX*C+C-1,m=new Array(n).fill(0),par=new Array(n).fill(-1),dedans=new Array(n).fill(false);
  dedans[start]=true;let fr=[];const ajoute=i=>{for(let d=0;d<4;d++){const j=mz2Nb(i,d);if(j>=0&&!dedans[j])fr.push([i,d,j])}};
  ajoute(start);
  while(fr.length){const k=Math.floor(Math.random()*fr.length),[a,d,b]=fr[k];fr[k]=fr[fr.length-1];fr.pop();if(dedans[b])continue;dedans[b]=true;par[b]=a;m[a]|=1<<d;m[b]|=1<<((d+2)&3);ajoute(b)}
  const chemin=[];for(let i=end;i!==-1;i=par[i])chemin.push(i);chemin.reverse();
  m[start]|=8;m[end]|=2;   // la prise (gauche) et l'étoile (droite)
  const onPath=new Array(n).fill(false);chemin.forEach(i=>onPath[i]=true);
  const fix=new Array(n).fill(false),role=new Array(n).fill(''),traps=[];
  const coupe=(i,garde)=>{for(let d=0;d<4;d++){const j=mz2Nb(i,d);if(j<0||garde.includes(j))continue;m[j]&=~(1<<((d+2)&3))}};
  // ampoules fragiles : q (sur le chemin) → p (interrupteur fixe, droit) → l (ampoule, une seule ouverture vers p)
  for(let t=0;t<(opt.traps||0);t++){
    const cand=[];
    for(const q of chemin)for(let d=0;d<4;d++){const p=mz2Nb(q,d);if(p<0||onPath[p]||fix[p])continue;const l=mz2Nb(p,d);if(l<0||onPath[l]||fix[l])continue;cand.push([q,d,p,l])}
    if(!cand.length)break;
    const [q,d,p,l]=cand[Math.floor(Math.random()*cand.length)];
    coupe(p,[q,l]);coupe(l,[p]);
    m[p]=(1<<d)|(1<<((d+2)&3));m[l]=1<<((d+2)&3);m[q]|=1<<d;
    fix[p]=fix[l]=true;role[p]='g';role[l]='t';traps.push({i:l,p,q,dead:false});
  }
  // tuiles restées sans câble : on les relie à une voisine libre
  for(let i=0;i<n;i++){if(m[i]||fix[i])continue;const ds=[0,1,2,3].filter(d=>{const j=mz2Nb(i,d);return j>=0&&!fix[j]});if(!ds.length)continue;const d=ds[Math.floor(Math.random()*ds.length)],j=mz2Nb(i,d);m[i]|=1<<d;m[j]|=1<<((d+2)&3)}
  const droit=i=>!fix[i]&&(m[i]===5||m[i]===10);
  const tire=(liste,k,r)=>{liste=liste.filter(droit);for(let a=liste.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[liste[a],liste[b]]=[liste[b],liste[a]]}for(const i of liste.slice(0,k)){fix[i]=true;role[i]=r}};
  tire(chemin.slice(),opt.sw||0,'p');                                   // interrupteurs du chemin : il faut les fermer
  const hors=[];for(let i=0;i<n;i++)if(!onPath[i])hors.push(i);
  tire(hors,opt.decoy||0,'d');                                          // interrupteurs sans importance
  return{m,chemin,start,end,fix,role,traps};
}
function mz2Cur(s,i){
  if(s.isTrap[i])return s.trapAt[i].dead?0:s.m[i];
  if(s.isSw[i])return s.sw[i]?s.m[i]:0;
  return mz2Rot(s.m[i],s.rot[i]);
}
function mz2Flood0(s){   // cases alimentées depuis la prise (sans tenir compte de la panne)
  const C=MZ2.C,R=MZ2.R,pw=new Array(C*R).fill(false);if(!(mz2Cur(s,s.start)&8))return pw;
  pw[s.start]=true;const q=[s.start];
  while(q.length){const i=q.pop(),ci=mz2Cur(s,i);for(let d=0;d<4;d++){if(!(ci&(1<<d)))continue;const j=mz2Nb(i,d);if(j<0)continue;if(!pw[j]&&(mz2Cur(s,j)&(1<<((d+2)&3)))){pw[j]=true;q.push(j)}}}
  return pw;
}
function mz2Panne(s){return !!(s.cc&&s.cc.burst)}
function mz2Flood(s){return mz2Panne(s)?new Array(MZ2.C*MZ2.R).fill(false):mz2Flood0(s)}
function mz2Solved(s){const pw=mz2Flood0(s);return pw[s.end]&&!!(mz2Cur(s,s.end)&2)}
function mz2TrapHit(s,pw){for(const t of s.traps)if(!t.dead&&pw[t.i])return t;return null}
function mz2Check(s){   // le courant atteint-il une ampoule fragile ?
  if(s.cc||s.rev)return false;const t=mz2TrapHit(s,mz2Flood0(s));if(!t)return false;
  s.cc={t:0,tr:t,burst:false};s.ev.push({k:'zap'});return true;
}
/* v3.234 : version d'ALIX. Un seul câble de la prise à l'étoile (ligne droite avec 1 ou 2 décrochés), tout le reste du plateau est vide ;
   ni interrupteurs, ni ampoules fragiles, ni chrono. Il touche les tuiles du câble pour les tourner. */
function mz2GenFacile(){
  const C=MZ2.C,R=MZ2.R,n=C*R,er=MZ2.EX,start=er*C,end=er*C+C-1,m=new Array(n).fill(0);
  let r=er;const chemin=[],pool=[1,2,3,4,5,6,7],cols=[];
  const nj=Math.random()<.5?2:4;for(let k=0;k<nj;k++)cols.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  cols.sort((a,b)=>a-b);
  const haut=Math.random()<.5?-1:1;
  for(let c=0;c<C;c++){
    if(cols.includes(c)){const k=cols.indexOf(c);if(k%2===0){chemin.push(r*C+c);r+=haut;chemin.push(r*C+c);continue}else{chemin.push(r*C+c);r=er;chemin.push(r*C+c);continue}}
    chemin.push(r*C+c);
  }
  for(let j=0;j<chemin.length;j++){const i=chemin[j];if(j===0)m[i]|=8;if(j===chemin.length-1)m[i]|=2;
    if(j>0){const d=MZ2_V.findIndex((v,d)=>mz2Nb(i,d)===chemin[j-1]);m[i]|=1<<d}
    if(j<chemin.length-1){const d=MZ2_V.findIndex((v,d)=>mz2Nb(i,d)===chemin[j+1]);m[i]|=1<<d}}
  const fix=new Array(n).fill(true),role=new Array(n).fill('');chemin.forEach(i=>fix[i]=false);
  return{m,chemin,start,end,fix,role,traps:[]};
}
function mz2New(easy){
  const k=easy?.6:(typeof MJK==='function'?MJK():1),garde=Math.max(.05,.42-(k-1)*.3),dur=k>=1.2;
  let g,rot,s;
  for(let essai=0;essai<80;essai++){
    g=easy?mz2GenFacile():mz2Gen({traps:dur?3:2,sw:dur?5:4,decoy:3});
    const n=g.m.length;rot=g.m.map((_,i)=>g.fix[i]?0:(Math.random()<(easy?.35:garde)?0:Math.floor(Math.random()*4)));
    const sw=g.m.map((_,i)=>g.role[i]==='g'?(Math.random()<.8?1:0):g.role[i]==='p'?(Math.random()<.9?0:1):g.role[i]==='d'?(Math.random()<.5?1:0):0);
    const isSw=g.role.map(r=>r==='g'||r==='p'||r==='d'),isTrap=g.role.map(r=>r==='t'),trapAt=g.m.map(()=>null);g.traps.forEach(t=>trapAt[t.i]=t);
    s={easy,D:easy?99999:60,notimer:!!easy,t:0,al:0,bip:99,ev:[],done:0,m:g.m,rot,ang:rot.slice(),chemin:g.chemin,start:g.start,end:g.end,turns:0,win:null,rev:null,lit:0,hl:-1,N:n,
       fix:g.fix,role:g.role,isSw,isTrap,trapAt,traps:g.traps,sw,swa:sw.slice(),cc:null,fx:{sp:[],sh:[],sm:[]},flash:0,shake:0};
    if(!mz2Solved(s)&&!mz2TrapHit(s,mz2Flood0(s)))break;
  }
  return s;
}
/* un geste sur la tuile i : quart de tour d'un câble, ou ouvre/ferme un interrupteur (utilisé par le toucher et par le robot de test) */
function mz2Tourne(s,i){
  if(s.done||s.rev||s.win||s.cc||i<0||i>=s.N||s.isTrap[i])return false;
  if(s.isSw[i]){s.sw[i]^=1;s.turns++;s.ev.push({k:'sw'})}
  else if(!s.fix[i]){s.rot[i]++;s.turns++;s.ev.push({k:'pose'})}
  else return false;
  if(mz2Check(s))return true;
  if(mz2Solved(s)){s.win={t:0};s.ev.push({k:'fin'})}
  return true;
}
/* plan de la solution depuis l'état actuel : [{i,q}] quarts de tour, [{i,sw}] interrupteurs. D'abord on ouvre ce qui protège les ampoules, puis on ferme les interrupteurs du chemin, puis on tourne les câbles de la prise vers l'étoile */
function mz2Plan(s){
  const C=MZ2.C,ch=s.chemin,plan=[];
  for(const t of s.traps)if(!t.dead&&s.sw[t.p])plan.push({i:t.p,sw:0});
  for(const i of ch)if(s.role[i]==='p'&&!s.sw[i])plan.push({i,sw:1});
  for(let j=0;j<ch.length;j++){
    const i=ch[j],x=i%C,y=Math.floor(i/C);let req=0;
    if(j===0)req|=8;else{const p=ch[j-1],dx=p%C-x,dy=Math.floor(p/C)-y;req|=1<<MZ2_V.findIndex(v=>v[0]===dx&&v[1]===dy)}
    if(j===ch.length-1)req|=2;else{const p=ch[j+1],dx=p%C-x,dy=Math.floor(p/C)-y;req|=1<<MZ2_V.findIndex(v=>v[0]===dx&&v[1]===dy)}
    for(let q=0;q<4;q++)if((mz2Rot(s.m[i],s.rot[i]+q)&req)===req){if(q)plan.push({i,q});break}
  }
  return plan;
}
function mz2Update(s,dt){
  // animation des quarts de tour et des manettes (plus lentes pendant la solution montrée)
  const v=(s.rev?3.2:11)*dt,vs=(s.rev?2.4:9)*dt;
  for(let i=0;i<s.N;i++){const d=s.rot[i]-s.ang[i];if(d)s.ang[i]+=Math.sign(d)*Math.min(Math.abs(d),v);if(s.isSw[i]){const e=s.sw[i]-s.swa[i];if(e)s.swa[i]+=Math.sign(e)*Math.min(Math.abs(e),vs)}}
  mz2FxMaj(s,dt);
  if(s.done)return;
  if(s.win||(s.rev&&s.rev.fin))s.lit=Math.min(1,s.lit+dt*2.2);
  if(s.win){s.win.t+=dt;if(s.win.t>2)s.done='win';return}
  if(s.rev){mz2RevMaj(s,dt);return}
  s.t+=dt;if(s.t>=s.D){s.t=s.D;s.al=0;mz2Grosse(s);mz2Revele(s);return}
  mz2Alerte(s,dt);
  if(s.cc){mz2CcMaj(s,dt);return}
  if(mz2Check(s))return;
  if(mz2Solved(s)){s.win={t:0};s.ev.push({k:'fin'})}
}
/* ---- court-circuit : surcharge, l'ampoule éclate (étincelles, éclats de verre, fumée), noir complet, −10 s ---- */
function mz2CcMaj(s,dt){
  const c=s.cc;c.t+=dt;
  if(!c.burst&&c.t>=MZ2_AMORCE){
    c.burst=true;c.tr.dead=true;s.t=Math.min(s.D-.5,s.t+MZ2_PEN);s.flash=1;s.shake=1;s.ev.push({k:'boom'});
    const C=MZ2.C,bx=c.tr.i%C+.5,by=Math.floor(c.tr.i/C)+.5,F=s.fx,R=Math.random;
    for(let k=0;k<130;k++){const a=R()*6.283,sp=2.5+R()*R()*10;F.sp.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2.2,age:0,life:.45+R()*1.15})}
    for(let k=0;k<16;k++){const a=R()*6.283,sp=2+R()*5;F.sh.push({x:bx+Math.cos(a)*.1,y:by+Math.sin(a)*.1,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-3,r:R()*6.283,vr:(R()-.5)*18,age:0,life:1.3+R()*.6,z:.05+R()*.07})}
    for(let k=0;k<7;k++)F.sm.push({x:bx+(R()-.5)*.3,y:by+(R()-.5)*.2,vx:(R()-.5)*.5,vy:-.5-R()*.6,age:-R()*.3,life:1.6+R()*.8,r:.1+R()*.1});
  }
  if(c.t>=MZ2_CC)s.cc=null;
}
function mz2FxMaj(s,dt){
  if(s.gb)s.gb.t+=dt;
  const F=s.fx;s.flash=Math.max(0,s.flash-dt*2.6);s.shake=Math.max(0,s.shake-dt*1.5);
  for(const p of F.sp){p.age+=dt;p.vy+=15*dt;p.vx*=1-1.3*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  for(const p of F.sh){p.age+=dt;p.vy+=17*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt}
  for(const p of F.sm){p.age+=dt;if(p.age>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=.22*dt}}
  F.sp=F.sp.filter(p=>p.age<p.life);F.sh=F.sh.filter(p=>p.age<p.life);F.sm=F.sm.filter(p=>p.age<p.life);
}
/* v3.200 : alerte des 15 dernières secondes (sirène au début, bips de plus en plus rapprochés, tremblement, gyrophare) */
function mz2Alerte(s,dt){
  const reste=s.D-s.t,k=reste<MZ2_ALERTE?1-reste/MZ2_ALERTE:0,prev=s.al;s.al=k;
  if(k>0&&prev===0)s.ev.push({k:'alerte'});
  if(k>0){const per=reste>5?1:reste>2?.5:.25;s.bip=(s.bip||0)+dt;if(s.bip>=per){s.bip=0;s.ev.push({k:reste>5?'bip':'bip2'})}}
}
/* v3.201 : temps écoulé = GROSSE EXPLOSION de tout le plateau (toutes les ampoules éclatent), puis la solution se joue */
function mz2Grosse(s){
  const R=Math.random,F=s.fx,C=MZ2.C,Rw=MZ2.R;
  s.gb={t:0};s.flash=1.6;s.shake=2.3;s.ev.push({k:'grosse'});
  for(const t of s.traps)t.dead=true;
  for(let k=0;k<520;k++){const a=R()*6.283,sp=3+R()*R()*18;F.sp.push({x:C/2+(R()-.5)*C*.5,y:Rw/2+(R()-.5)*Rw*.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-3,age:0,life:.7+R()*1.5})}
  for(let k=0;k<50;k++){const a=R()*6.283,sp=3+R()*9;F.sh.push({x:C/2,y:Rw/2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-4,r:R()*6.283,vr:(R()-.5)*20,age:0,life:1.6+R()*.8,z:.07+R()*.1})}
  for(let k=0;k<28;k++)F.sm.push({x:C/2+(R()-.5)*C*.6,y:Rw/2+(R()-.5)*Rw*.6,vx:(R()-.5)*1.2,vy:-.6-R()*.9,age:-R()*.5,life:2.2+R()*1.2,r:.25+R()*.3});
}
function mz2Revele(s){s.cc=null;s.rev={plan:mz2Plan(s),k:0,t:-1.7,cur:null,fin:false,ft:0}}
function mz2RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>2.2)s.done='temps';return}
  if(R.t<0)return;
  if(!R.cur){
    if(R.k>=R.plan.length){R.fin=true;s.hl=-1;return}
    const e=R.plan[R.k];R.cur=e;s.hl=e.i;if(e.sw!==undefined)s.sw[e.i]=e.sw;else s.rot[e.i]+=e.q;return;
  }
  const i=R.cur.i,sw=R.cur.sw!==undefined;
  if(sw?Math.abs(s.sw[i]-s.swa[i])<.01:Math.abs(s.rot[i]-s.ang[i])<.001){s.ev.push({k:sw?'sw':'pose'});R.cur=null;R.k++;R.t=-.25}
}
/* ---- géométrie et gestes ---- */
function mz2Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ2.SH,(W-250*u)/MZ2.SW),ox=Math.max(0,(W-250*u-MZ2.SW*sc)/2),oy=(H-MZ2.SH*sc)/2;
  return{u,sc,ox,oy,cs:MZ2.CS*sc,x0:ox+(MZ2.X0-MZ2.SX)*sc,y0:oy+(MZ2.Y0-MZ2.SY)*sc};
}
function mz2Tap(s,fx,fy,W,H){
  const G=mz2Geo(W,H),c=Math.floor((fx*W-G.x0)/G.cs),r=Math.floor((fy*H-G.y0)/G.cs);
  if(c<0||r<0||c>=MZ2.C||r>=MZ2.R)return;mz2Tourne(s,r*MZ2.C+c);
}
/* ---- dessin ---- */
function mz2Fond(s,g,W,H,lit){
  const cle=lit?'bgl':'bgc',G=mz2Geo(W,H);
  if(!s[cle]||s[cle].w!==W||s[cle].h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=MJ.img[lit?'c2_allume':'c2_eteint'];let col='#4a4c4c';
    try{if(im&&im.naturalWidth){const t=document.createElement('canvas');t.width=4;t.height=4;const tc=t.getContext('2d');tc.drawImage(im,0,0,30,30,0,0,4,4);const d=tc.getImageData(0,0,4,4).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]}const n=d.length/4;col='rgb('+Math.round(r/n)+','+Math.round(gg/n)+','+Math.round(b/n)+')'}}catch(e){}
    c.fillStyle=col;c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,MZ2.SX,MZ2.SY,MZ2.SW,MZ2.SH,G.ox,G.oy,MZ2.SW*G.sc,MZ2.SH*G.sc);
    else{c.fillStyle='#5a3a24';c.fillRect(G.x0,G.y0,G.cs*MZ2.C,G.cs*MZ2.R)}
    s[cle]={w:W,h:H,cv};
  }
  return s[cle].cv;
}
function mz2Chaud(s,pw,i,b,hp){   // le côté b de la tuile i est-il alimenté par sa voisine (ou par la prise) ?
  const j=mz2Nb(i,b);if(j<0)return hp&&b===3&&i===s.start;
  return pw[j]&&!!(mz2Cur(s,j)&(1<<((b+2)&3)));
}
function mz2DessinInter(g,s,i,cx,cy,cs,pw,hp,G){   // interrupteur : plaque, deux bornes, manette (ouvert = levée, fermé = à plat)
  const m=s.m[i],vert=m===5,a=s.swa[i],p=pw[i];
  g.save();g.translate(cx,cy);if(vert)g.rotate(Math.PI/2);
  const hl=p||mz2Chaud(s,pw,i,vert?0:3,hp),hr=p||mz2Chaud(s,pw,i,vert?2:1,hp);
  g.lineCap='round';
  for(const [x0,x1,h] of [[-.5,-.27,hl],[.27,.5,hr]])for(const [w,col] of [[.2,h?'#8a5a00':'#101a10'],[.13,h?'#ffcf5a':'#2f4a2f']]){
    g.strokeStyle=col;g.lineWidth=w*cs;if(h&&w===.13){g.shadowColor='rgba(255,200,80,.9)';g.shadowBlur=12*G.sc}
    g.beginPath();g.moveTo(x0*cs,0);g.lineTo(x1*cs,0);g.stroke();g.shadowBlur=0;
  }
  g.fillStyle='rgba(18,10,4,.92)';rrect(g,-.4*cs,-.27*cs,.8*cs,.54*cs,.08*cs);g.fill();g.strokeStyle='rgba(190,150,70,.55)';g.lineWidth=1.5*G.sc;g.stroke();
  for(const bx of[-.27,.27]){g.fillStyle='#b88a2e';g.beginPath();g.arc(bx*cs,0,.075*cs,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.5*G.sc;g.stroke();g.fillStyle='#e8c76a';g.beginPath();g.arc(bx*cs-.02*cs,-.02*cs,.025*cs,0,6.283);g.fill()}
  const ang=-(1-a)*1.0,px=-.27*cs,L=.54*cs,ex=px+Math.cos(ang)*L,ey=Math.sin(ang)*L;
  if(a>.97&&p){g.shadowColor='rgba(255,210,90,.95)';g.shadowBlur=14*G.sc}
  g.strokeStyle=a>.97&&p?'#ffe082':'#d5dae2';g.lineWidth=.09*cs;g.beginPath();g.moveTo(px,0);g.lineTo(ex,ey);g.stroke();g.shadowBlur=0;
  g.fillStyle='#d32f2f';g.beginPath();g.arc(ex,ey,.065*cs,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.2*G.sc;g.stroke();
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(ex-.02*cs,ey-.02*cs,.02*cs,0,6.283);g.fill();
  g.fillStyle=a>.5?'#4cd964':'#ff3b30';g.beginPath();g.arc(0,.2*cs,.04*cs,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1*G.sc;g.stroke();
  g.restore();
}
function mz2DessinAmpoule(g,s,t,cx,cy,cs,tm,G){   // ampoule fragile (une seule ouverture) : rouge, ou noircie et fendue une fois éclatée
  const d=[1,2,4,8].indexOf(s.m[t.i]),c=s.cc&&s.cc.tr===t&&!s.cc.burst?s.cc:null;
  g.save();g.translate(cx+(c?(Math.random()-.5)*.05*cs:0),cy+(c?(Math.random()-.5)*.05*cs:0));g.rotate((d-1)*Math.PI/2);g.lineCap='round';
  const chaud=!t.dead&&c;
  for(const [w,col] of [[.2,chaud?'#8a5a00':'#101a10'],[.13,chaud?'#ffcf5a':'#2f4a2f']]){g.strokeStyle=col;g.lineWidth=w*cs;g.beginPath();g.moveTo(.2*cs,0);g.lineTo(.5*cs,0);g.stroke()}
  g.fillStyle='#b88a2e';rrect(g,.12*cs,-.1*cs,.17*cs,.2*cs,.03*cs);g.fill();g.strokeStyle='rgba(60,35,5,.8)';g.lineWidth=1.5*G.sc;for(let k=0;k<3;k++){g.beginPath();g.moveTo((.15+k*.05)*cs,-.1*cs);g.lineTo((.15+k*.05)*cs,.1*cs);g.stroke()}
  const gx=-.08*cs,r=.26*cs;
  if(t.dead){
    g.fillStyle='#8a8f98';g.beginPath();g.moveTo(.1*cs,-.07*cs);g.lineTo(.02*cs,-.2*cs);g.lineTo(-.04*cs,-.09*cs);g.lineTo(-.02*cs,-.04*cs);g.lineTo(.1*cs,.07*cs);g.closePath();g.fill();
    g.fillStyle='rgba(8,8,8,.8)';g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,rr=r*(.55+.4*((k*37)%5)/5);g.lineTo(gx+Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();
    g.strokeStyle='rgba(215,225,240,.55)';g.lineWidth=1.6*G.sc;g.stroke();
  }else{
    const pul=.5+.5*Math.sin(tm*3.2);
    if(c){const gr=g.createRadialGradient(gx,0,0,gx,0,r*3.2);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.4,'rgba(255,220,120,.6)');gr.addColorStop(1,'rgba(255,160,40,0)');g.fillStyle=gr;g.beginPath();g.arc(gx,0,r*3.2,0,6.283);g.fill()}
    else{g.shadowColor='rgba(255,40,30,'+(.35+.4*pul)+')';g.shadowBlur=(10+10*pul)*G.sc}
    g.fillStyle='rgba(190,215,235,.85)';rrect(g,.02*cs,-.07*cs,.12*cs,.14*cs,.02*cs);g.fill();
    const gr=g.createRadialGradient(gx-r*.3,-r*.3,0,gx,0,r);if(c){gr.addColorStop(0,'#fff');gr.addColorStop(1,'#ffe9a8')}else{gr.addColorStop(0,'#ff8a80');gr.addColorStop(.6,'#e53935');gr.addColorStop(1,'#7f0d0d')}
    g.fillStyle=gr;g.beginPath();g.arc(gx,0,r,0,6.283);g.fill();g.shadowBlur=0;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2*G.sc;g.stroke();
    g.strokeStyle=c?'#fff':'#ffe9a8';g.lineWidth=1.8*G.sc;g.beginPath();g.moveTo(.04*cs,-.04*cs);g.lineTo(-.02*cs,-.1*cs);g.lineTo(-.08*cs,.1*cs);g.lineTo(-.14*cs,-.1*cs);g.lineTo(-.2*cs,.06*cs);g.stroke();
    g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(gx-r*.4,-r*.45,r*.22,r*.12,-.6,0,6.283);g.fill();
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2*G.sc;g.beginPath();g.moveTo(gx-r*.5,-r*.2);g.lineTo(gx-r*.35,-r*.55);g.stroke();
  }
  g.restore();
  if(t.dead){for(let k=0;k<3;k++){const ag=(tm*.45+k/3)%1;g.fillStyle='rgba(110,110,110,'+(.32*(1-ag))+')';g.beginPath();g.arc(cx+Math.sin(tm*2+k*2)*.06*cs,cy-ag*.55*cs,(.05+ag*.14)*cs,0,6.283);g.fill()}}
}
function mz2Draw(g,s,W,H,tm){
  const G=mz2Geo(W,H),cs=G.cs,C=MZ2.C,u=G.u,c=s.cc,bl=mz2Panne(s),hp=!bl;
  const sk=Math.max(s.shake*s.shake,s.al>0?Math.pow(s.al,2.2)*1.15:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz2Fond(s,g,W,H,false),0,0);
  if(s.lit>0){g.globalAlpha=Math.min(1,s.lit);g.drawImage(mz2Fond(s,g,W,H,true),0,0);g.globalAlpha=1}
  const pw=mz2Flood(s),ok=s.win||(s.rev&&s.rev.fin),clig=c&&!c.burst?Math.floor(c.t*34)%2===0:true;
  for(let i=0;i<s.N;i++){
    const x=G.x0+(i%C)*cs,y=G.y0+Math.floor(i/C)*cs,cx=x+cs/2,cy=y+cs/2,p=(pw[i]||(ok&&s.chemin.includes(i)))&&clig,m=s.m[i];
    if(!m&&s.easy)continue;   // v3.234 : Alix, les cases vides restent nues
    g.fillStyle='rgba(20,8,0,.28)';rrect(g,x+cs*.05,y+cs*.05,cs*.9,cs*.9,cs*.1);g.fill();
    g.strokeStyle=i===s.hl?'rgba(255,230,120,.95)':'rgba(214,170,80,.28)';g.lineWidth=(i===s.hl?4:1.5)*G.sc*1.4;rrect(g,x+cs*.05,y+cs*.05,cs*.9,cs*.9,cs*.1);g.stroke();
    if(s.isSw[i]){const pw2=clig?pw:pw.map(()=>false);mz2DessinInter(g,s,i,cx,cy,cs,pw2,hp&&clig,G);continue}
    if(s.isTrap[i]){mz2DessinAmpoule(g,s,s.trapAt[i],cx,cy,cs,tm,G);continue}
    if(!m)continue;   // v3.234 : tuile vide (version d'Alix)
    g.save();g.translate(cx,cy);g.rotate(s.ang[i]*Math.PI/2);
    for(const [w,col] of [[.2,p?'#8a5a00':'#101a10'],[.13,p?'#ffcf5a':(s.easy?'#79c879':'#2f4a2f')]]){
      g.strokeStyle=col;g.lineWidth=w*cs;g.lineCap='round';
      if(p&&w===.13){g.shadowColor='rgba(255,200,80,.9)';g.shadowBlur=14*G.sc}
      g.beginPath();for(let b=0;b<4;b++)if(m&(1<<b)){g.moveTo(0,0);g.lineTo(MZ2_V[b][0]*cs*.5,MZ2_V[b][1]*cs*.5)}g.stroke();g.shadowBlur=0;
    }
    g.fillStyle=p?'#ffcf5a':'#2f4a2f';g.beginPath();g.arc(0,0,.1*cs,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1.5*G.sc;g.stroke();
    g.restore();
  }
  // câble de la prise (alimenté, sauf pendant la panne) jusqu'à la première tuile
  const ry=G.y0+(MZ2.EX+.5)*cs,px=G.ox+(MZ2.PX+25-MZ2.SX)*G.sc;
  g.strokeStyle=hp?'#ffcf5a':'#2f4a2f';g.lineWidth=.13*cs;g.lineCap='round';if(hp){g.shadowColor='rgba(255,200,80,.9)';g.shadowBlur=10*G.sc}g.beginPath();g.moveTo(px,ry);g.lineTo(G.x0+cs*.05,ry);g.stroke();g.shadowBlur=0;
  if(s.lit>0){const sx=G.ox+(MZ2.STX-MZ2.SX)*G.sc,sy=G.oy+(MZ2.STY-MZ2.SY)*G.sc,k=Math.min(1,s.lit),gr=g.createRadialGradient(sx,sy,0,sx,sy,cs*(1.1+.12*Math.sin(tm*6)));gr.addColorStop(0,`rgba(255,235,150,${.7*k})`);gr.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gr;g.beginPath();g.arc(sx,sy,cs*1.3,0,6.283);g.fill()}
  // noir de la panne
  if(bl){const k=Math.min(.62,(c.t-MZ2_AMORCE)*3.2)*Math.min(1,(MZ2_CC-c.t)/.35);g.fillStyle='rgba(2,4,10,'+Math.max(0,k)+')';g.fillRect(0,0,W,H)}
  // fumée, éclats de verre, étincelles
  const F=s.fx;
  for(const p of F.sm){if(p.age<=0)continue;const k=p.age/p.life;g.fillStyle='rgba(70,70,75,'+(.4*(1-k))+')';g.beginPath();g.arc(G.x0+p.x*cs,G.y0+p.y*cs,p.r*cs,0,6.283);g.fill()}
  for(const p of F.sh){const k=p.age/p.life,X=G.x0+p.x*cs,Y=G.y0+p.y*cs;g.save();g.translate(X,Y);g.rotate(p.r);g.fillStyle='rgba(215,235,255,'+(.85*(1-k*k))+')';g.beginPath();g.moveTo(p.z*cs,0);g.lineTo(-p.z*cs*.6,p.z*cs*.5);g.lineTo(-p.z*cs*.4,-p.z*cs*.6);g.closePath();g.fill();g.restore()}
  g.globalCompositeOperation='lighter';
  if(c&&c.burst){const k=Math.max(0,1-(c.t-MZ2_AMORCE)/.5);if(k>0){const bx=G.x0+(c.tr.i%C+.5)*cs,by=G.y0+(Math.floor(c.tr.i/C)+.5)*cs,gr=g.createRadialGradient(bx,by,0,bx,by,cs*(1+3*(1-k)));gr.addColorStop(0,'rgba(255,245,200,'+k+')');gr.addColorStop(.35,'rgba(255,170,40,'+k*.55+')');gr.addColorStop(1,'rgba(255,100,0,0)');g.fillStyle=gr;g.beginPath();g.arc(bx,by,cs*4.2,0,6.283);g.fill()}}
  if(s.gb&&s.gb.t<1.9){const t=s.gb.t,k=1-t/1.9,cx=G.x0+C*cs/2,cy=G.y0+MZ2.R*cs/2,rr=cs*(1.5+7*Math.pow(t/1.9,.55));
    const gr=g.createRadialGradient(cx,cy,0,cx,cy,rr);gr.addColorStop(0,'rgba(255,255,230,'+k+')');gr.addColorStop(.3,'rgba(255,190,60,'+k*.8+')');gr.addColorStop(.7,'rgba(255,90,10,'+k*.45+')');gr.addColorStop(1,'rgba(255,40,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(cx,cy,rr,0,6.283);g.fill();
    for(let o=0;o<4;o++){const tt=t-o*.18;if(tt<0||tt>1.3)continue;g.strokeStyle='rgba(255,230,170,'+(.8*(1-tt/1.3))+')';g.lineWidth=(10-o*2)*G.sc*(1-tt/1.5);g.beginPath();g.arc(cx,cy,cs*(1+tt*11),0,6.283);g.stroke()}
    for(let r=0;r<16;r++){const an=r/16*6.283+.2,L=rr*1.1*(.7+.3*Math.sin(r*5.1));g.strokeStyle='rgba(255,220,140,'+k*.5+')';g.lineWidth=5*G.sc*k;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(an)*L,cy+Math.sin(an)*L);g.stroke()}}
  g.lineCap='round';
  for(const p of F.sp){const k=p.age/p.life,X=G.x0+p.x*cs,Y=G.y0+p.y*cs,a=Math.pow(1-k,.7);g.strokeStyle=k<.3?'rgba(255,250,225,'+a+')':k<.65?'rgba(255,205,70,'+a+')':'rgba(255,115,25,'+a+')';g.lineWidth=(3*(1-k)+.7)*G.sc*1.5;g.beginPath();g.moveTo(X-p.vx*.045*cs,Y-p.vy*.045*cs);g.lineTo(X,Y);g.stroke()}
  g.globalCompositeOperation='source-over';
  if(s.al>0&&!s.rev)mz2AlerteDessin(g,s,W,H,tm);
  if(s.flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(.95,s.flash*.95)+')';g.fillRect(-20,-20,W+40,H+40)}
  g.restore();
}
function mz2AlerteDessin(g,s,W,H,tm){   // vignette rouge qui bat comme un cœur, deux gyrophares qui tournent, gros chiffres
  const k=s.al,u=H/720,reste=Math.max(0,s.D-s.t),bat=.5+.5*Math.sin(tm*(5+k*9));
  const a=(.12+.5*k)*(.45+.55*bat),gr=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,Math.hypot(W,H)*.55);
  gr.addColorStop(0,'rgba(255,0,0,0)');gr.addColorStop(1,'rgba(230,0,0,'+Math.min(.85,a*1.4)+')');g.fillStyle=gr;g.fillRect(-20,-20,W+40,H+40);
  g.globalCompositeOperation='lighter';
  for(const [gx,gy,sg] of [[W*.05,H*.05,1],[W*.95,H*.05,-1]]){
    const an=tm*(5+k*5)*.3*sg+(sg>0?0:2);
    for(let b=0;b<2;b++){const th=an+b*Math.PI,R=H*1.25,w=.3;
      const lg=g.createRadialGradient(gx,gy,0,gx,gy,R);lg.addColorStop(0,'rgba(255,70,40,'+(.55*k+.2)+')');lg.addColorStop(1,'rgba(255,0,0,0)');
      g.fillStyle=lg;g.beginPath();g.moveTo(gx,gy);g.arc(gx,gy,R,th-w,th+w);g.closePath();g.fill()}
    g.fillStyle='rgba(255,60,40,.95)';g.beginPath();g.arc(gx,gy,26*u,0,6.283);g.fill();
    const hl=g.createRadialGradient(gx,gy,0,gx,gy,70*u);hl.addColorStop(0,'rgba(255,200,160,.9)');hl.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=hl;g.beginPath();g.arc(gx,gy,70*u,0,6.283);g.fill();
  }
  g.globalCompositeOperation='source-over';
  if(reste<=10){const n=Math.ceil(reste),ph=reste-Math.floor(reste),sz=(190+130*(1-ph))*u;g.save();g.globalAlpha=Math.min(.55,.15+.4*k)*(.5+.5*ph);g.fillStyle='#fff';g.strokeStyle='#c00';g.lineWidth=8*u;g.font='bold '+sz+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(n,(W-250*u)/2,H*.52);g.fillText(n,(W-250*u)/2,H*.52);g.restore()}
}
function mz2Hud(g,s,W,H,me,tm){
  const u=H/720;mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,s.rev?'Solution : '+Math.min(s.rev.k+(s.rev.cur?1:0),s.rev.plan.length)+'/'+s.rev.plan.length:'Tours : '+s.turns,null,'#fff');
  const bx=(W-250*u)/2,by=H*.065;
  if(s.rev){g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  else if(s.al>0&&!mz2Panne(s)){const f=Math.floor(tm*6)%2===0;g.fillStyle=f?'rgba(210,0,0,.95)':'rgba(120,0,0,.95)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${28*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🚨 ALERTE ! Plus que '+Math.ceil(s.D-s.t)+' s',bx,by)}
  else if(mz2Panne(s)){g.fillStyle='rgba(150,10,10,.9)';rrect(g,bx-260*u,by-26*u,520*u,52*u,26*u);g.fill();g.fillStyle='#ffe082';g.font=`bold ${28*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⚡ COURT-CIRCUIT !  −'+MZ2_PEN+' s',bx,by)}
  const c=mjCol(W,H);g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#ffd24a';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Allume l\'étoile ➜',c.r-105*u,399*u);
}
function mjCasse2(me){
  return mjRunner(me,{
    son:{pose:[['click',1.1,.55]],sw:[['click',.75,.7],['ob_metal',1.5,.25]],zap:[['eclair_zap',1,.7]],boom:[['eclair_crack',1,.9],['ob_break',1.3,.6],['explosion',1.5,.35]],alerte:[['sirene_police',1,.6],['buzzer',.7,.4]],bip:[['ob_beep',1.1,.55]],bip2:[['ob_beep',1.6,.75]],grosse:[['explosion',.6,1],['explosion',1.1,.8,.08],['eclair_crack',.8,1],['ob_break',.7,.8,.1],['explosion_far',.9,.8,.3]],fin:[['fireworks',1,.6],['bells_hit',1.2,.5]]},
    nouveau:mz2New,maj:mz2Update,dessin:mz2Draw,hud:mz2Hud,tap:mz2Tap,
    intro:PLAYERS[me]&&PLAYERS[me].name==='Alix'?['La guirlande !','Touche les fils pour les tourner','Relie la prise à l\'étoile pour l\'allumer !']:['La guirlande !','Touche les tuiles et les interrupteurs','Relie la prise à l\'étoile… mais ne grille pas les ampoules rouges !']
  });
}
