
/* ============ FOND ETOILE, NEIGE, CONFETTIS ============ */
const bgc=$('bg'),bg=bgc.getContext('2d'),fxc=$('fx'),fg=fxc.getContext('2d');
let BW=0,BH=0,DPR=1,bgT=-1,time=0;
const stars=Array.from({length:170},()=>({x:Math.random(),y:Math.random()*.85,r:.6+Math.random()*1.7,ph:Math.random()*6.28,sp:1+Math.random()*3,t0:Math.random()*3}));
function setVars(){document.documentElement.style.setProperty('--v',(window.innerHeight/100)+'px')}
function sizeCanvases(){
  DPR=Math.min(window.devicePixelRatio||1,[2,1.25,1][PERF]);BW=window.innerWidth;BH=window.innerHeight;
  [bgc,fxc].forEach(c=>{c.width=Math.round(BW*DPR);c.height=Math.round(BH*DPR)});
}
/* ---- neige : ronds doux de tailles et de vitesses variées (3 plans de profondeur) ---- */
const mkSoft=(a0,a1,a2)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),rg=g.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,`rgba(255,255,255,${a0})`);rg.addColorStop(.7,`rgba(255,255,255,${a1})`);rg.addColorStop(.92,`rgba(255,255,255,${a2})`);rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);return c};
const SNOWDOT=mkSoft(.95,.5,0);
const snowF=[];
(function(){
  const add=(n,zmin,zmax,kind)=>{for(let i=0;i<n;i++){const z=zmin+Math.random()*(zmax-zmin);snowF.push({kind,x:Math.random()*1000,y:Math.random()*600,z,
    sz:kind==='dot'?3+z*12:kind==='small'?10+(z-.3)*50:24+(z-.6)*55,
    vy:kind==='dot'?20+z*40:kind==='small'?28+z*40:38+z*40,
    d:kind==='dot'?3+z*12:Math.min(14,2+(kind==='small'?10+(z-.3)*50:24+(z-.6)*55)*.28),
    sw:.4+Math.random()*1.1,ph:Math.random()*6.28,a:.55+Math.random()*.4})}};
  add(140,0,.3,'dot');add(120,.3,.6,'small');add(60,.6,.9,'big');
})();
function snowStep(dt){
  const wind=Math.sin(time*.23)*10+6;
  snowF.forEach(f=>{
    f.y+=f.vy*dt;f.x+=(Math.sin(time*f.sw+f.ph)*16*(.5+f.z)+wind*(.4+f.z))*dt;
    if(f.y>BH+f.sz){f.y=-f.sz;f.x=Math.random()*BW}
    if(f.x>BW+f.sz)f.x=-f.sz;if(f.x<-f.sz)f.x=BW+f.sz;
  });
}
function snowDraw(g,sa){
  for(let ix=0;ix<snowF.length;ix++){
    if(PERF>=2&&(ix%5>2))continue;   // niveau léger : 3 flocons sur 5
    const f=snowF[ix];g.globalAlpha=sa*f.a;g.drawImage(SNOWDOT,f.x-f.d/2,f.y-f.d/2,f.d,f.d);
  }
  g.globalAlpha=1;
}
const introEl=$('intro');
let frameN=0,hillK=0;   // hillK : sol enneigé (0 pendant l'intro, v3.139)
function drawBg(dt){
  frameN++;if(PERF>=2&&(frameN&1)&&bgT>=0){bgT+=dt;snowStep(dt);return}   // niveau léger : le décor n'est redessiné qu'une image sur deux
  bg.setTransform(DPR,0,0,DPR,0,0);bg.clearRect(0,0,BW,BH);
  if(bgT<0)return;
  bgT+=dt;
  stars.forEach(s=>{
    const a=clamp((bgT-s.t0)/.7,0,1)*(.5+.5*Math.sin(time*s.sp+s.ph));if(a<=.02)return;
    const x=s.x*BW,y=s.y*BH;bg.globalAlpha=a;bg.fillStyle='#fff6d6';
    bg.beginPath();bg.arc(x,y,s.r,0,7);bg.fill();
    if(s.r>1.8&&PERF<1){bg.fillRect(x-s.r*2.4,y-.4,s.r*4.8,.8);bg.fillRect(x-.4,y-s.r*2.4,.8,s.r*4.8)}
  });
  const sa=clamp((bgT-2)/2,0,1);
  snowStep(dt);if(sa>0)snowDraw(bg,sa);
  hillK+=((introEl.classList.contains('on')?0:1)-hillK)*Math.min(1,dt*3);
  const ha=clamp((bgT-1)/2,0,1)*hillK;
  if(ha>0){
    const h=BH*.07;bg.globalAlpha=ha*.9;
    bg.fillStyle='#b9c9ee';bg.beginPath();bg.moveTo(0,BH);bg.lineTo(0,BH-h*.9);
    bg.quadraticCurveTo(BW*.2,BH-h*1.8,BW*.45,BH-h*.9);bg.quadraticCurveTo(BW*.7,BH-h*.1,BW,BH-h*1.1);bg.lineTo(BW,BH);bg.closePath();bg.fill();
    bg.fillStyle='#e6eeff';bg.beginPath();bg.moveTo(0,BH);bg.lineTo(0,BH-h*.45);
    bg.quadraticCurveTo(BW*.3,BH-h*.1,BW*.6,BH-h*.5);bg.quadraticCurveTo(BW*.85,BH-h*.85,BW,BH-h*.4);bg.lineTo(BW,BH);bg.closePath();bg.fill();
  }
  bg.globalAlpha=1;
}

/* ============ NIVEAU DE LUMIÈRE DE LA ROUE (LV) : .6 au repos, 1 pendant le lancer, 1,25 sur le résultat (les lyres ont été retirées en v3.137) ============ */
const LG={spin:false,hit:0};
function lightHit(){LG.hit=1.3}
function lvStep(dt){
  if(LG.hit>0)LG.hit-=dt;
  const tgt=LG.hit>0?1.25:LG.spin?1:.6;
  LV+=(tgt-LV)*Math.min(1,dt*(tgt>LV?7:1.4));
}
const P=[],CC=['#ff4d4d','#3ddc84','#ffd84d','#ffffff','#5cc3ff','#ff8ad8'];
function confetti(n=120,o={}){
  const burst=o.burst!==false,x=o.x==null?BW/2:o.x,y=o.y==null?BH*.35:o.y;
  for(let i=0;i<n&&P.length<1500;i++){
    const a=Math.random()*Math.PI*2,v=200+Math.random()*700;
    P.push({k:'conf',x:burst?x:Math.random()*BW,y:burst?y:-20,vx:burst?Math.cos(a)*v:(Math.random()-.5)*80,vy:burst?Math.sin(a)*v-300:100+Math.random()*200,g:600,life:2.6+Math.random()*2,age:0,c:CC[rnd(CC.length)],w:6+Math.random()*8,h:10+Math.random()*10,rot:Math.random()*6,vr:(Math.random()-.5)*12});
  }
}
function firework(x,y){
  const cols=['#ffd966','#fff2b0','#ffb300','#ff5a5a','#7dff9b'],n=70,base=cols[rnd(cols.length)];
  for(let i=0;i<n&&P.length<1800;i++){
    const a=Math.PI*2*i/n+Math.random()*.1,v=150+Math.random()*380;
    P.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:220,life:1.1+Math.random()*.6,age:0,c:Math.random()<.6?base:'#fff2b0',r:2+Math.random()*2.5});
  }
}
let fxDirty=true;
function fxStep(dt){
  if(!P.length){if(!fxDirty)return;fxDirty=false}else fxDirty=true;   // rien à dessiner : on ne touche plus à l'écran des confettis
  fg.setTransform(DPR,0,0,DPR,0,0);fg.clearRect(0,0,BW,BH);
  // v3.62 : plus de gros flocons flous devant la roue (ils la faisaient paraître transparente)
  for(let i=P.length-1;i>=0;i--){
    const p=P[i];p.age+=dt;
    if(p.age>p.life||p.y>BH+40){P.splice(i,1);continue}
    p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.k==='spark'){
      p.vx*=.985;p.vy*=.985;fg.globalAlpha=1-p.age/p.life;fg.fillStyle=p.c;
      fg.beginPath();fg.arc(p.x,p.y,p.r,0,7);fg.fill();
    }else{
      p.rot+=p.vr*dt;p.vx*=.99;fg.globalAlpha=Math.min(1,(p.life-p.age)*2);
      fg.save();fg.translate(p.x,p.y);fg.rotate(p.rot);fg.fillStyle=p.c;
      fg.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.rot*2))+1);fg.restore();
    }
  }
  fg.globalAlpha=1;
}

/* ============ ETAT DE LA PARTIE ============ */
let S=null,H=[],busy=false,big=null,small=null,finalTimer=null,saved=null;
function buildLayout(){
  // v3.128 : 24 cases = 3 de chacune (voir v3.241 plus bas pour les nombres actuels) des 8 sortes (mini-jeu, vol, échange, bouclier, cadeau pour un autre, cadeau ×2, duel, pas de chance).
  // Jamais deux cases identiques côte à côte ; roue qui démarre à un endroit au hasard.
  const sortes=['gift','vol','echange','bouclier','autre','double','duel','pas'];
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  // v3.130 : répartition RÉGULIÈRE : les 8 sortes dans un ordre mélangé, répétées 3 fois (chaque sorte revient toutes les 8 cases, donc tous les 120°).
  // v3.241 : nombres de segments choisis par Mic : mini-jeu 4, duel 4, cadeau ×2 / vol / échange / bouclier 3, cadeau pour un autre 2, pas de chance 2 (total 24).
  const NB={gift:4,duel:4,double:3,vol:3,echange:3,bouclier:3,autre:2,pas:2};
  const pool=[];sortes.forEach(k=>{for(let i=0;i<NB[k];i++)pool.push(k)});
  const ok=(o,d)=>o.every((k,i)=>{for(let j=1;j<=d;j++)if(o[(i+j)%o.length]===k)return false;return true});
  let order=null;
  for(let t=0;t<6000&&!order;t++){const c=shuf(pool);if(ok(c,t<3000?2:1))order=c}   // d'abord jamais 2 identiques à moins de 2 cases, sinon jamais côte à côte
  if(!order)order=pool.slice();
  const r0=rnd(order.length),rot=order.slice(r0).concat(order.slice(0,r0));
  const slots=rot.map(k=>k==='gift'?{k:'gift'}:{k,v:0});
  slots.forEach((s,i)=>{s.id='s'+i+'_'+rnd(1e6)});
  return slots;
}
function newState(){
  return{ver:VERSION,
    players:PLAYERS.map(()=>({gifts:[]})),next:1,
    shields:[],layout:buildLayout(),current:-1,phase:'smallReady'};
}
let TESTEL=null;   // v3.165 : mode « tester un élément » (dé ou roue seuls, depuis les réglages) : rien n'est sauvegardé
function save(){if(TESTEL)return;store.set(KEY,{S,H:H.slice(-60)})}
function loadSave(){const o=store.get(KEY);return(o&&o.S&&o.S.players&&o.S.layout&&o.S.layout.length===24&&!('mysteryDrawn' in o.S))?o:null}   // une partie sauvegardée avec l'ancienne roue (24 cases) n'est pas reprise
const nm=i=>PLAYERS[i].name,av=i=>PLAYERS[i].av;
const isShield=g=>S.shields.includes(g);
const unprot=i=>S.players[i].gifts.filter(g=>!isShield(g));
const others=me=>{const r=[];PLAYERS.forEach((_,i)=>{if(i!==me)unprot(i).forEach(g=>r.push({p:i,g}))});return r};
const gv=x=>x==='M'?'M':+x;
/* v3.107 : plus de cadeaux numérotés ni de limite. Chaque cadeau a un identifiant INVISIBLE (pour le Vol, l'Échange, le Bouclier) ; à l'écran ils sont tous identiques 🎁 */
function drawFromPool(){
  if(!S.next){let m=0;S.players.forEach(p=>p.gifts.forEach(g=>{if(+g>m)m=+g}));S.shields.forEach(g=>{if(+g>m)m=+g});S.next=m+1}   // ancienne sauvegarde
  return S.next++;
}
function weightedPlayer(){
  const tot=PLAYERS.reduce((a,p)=>a+p.w,0);let r=Math.random()*tot;
  for(let i=0;i<PLAYERS.length;i++){r-=PLAYERS[i].w;if(r<0)return i}
  return PLAYERS.length-1;
}
function pickSeg(){
  /* v3.135 : pour Alix (5 ans), la case « Pas de chance » a ≈ 8 fois moins de chances de sortir (poids .12 au lieu de 1).
     v3.142 : au PREMIER lancer de chaque joueur, on n'exclut que les cases impossibles à ce moment-là (pas de cadeau à voler, à échanger, à protéger, à gagner au duel) : plus de relance inutile. */
  const me=S.current,pl=S.players,alix=!!(pl&&pl[me]&&pl[me].name==='Alix');
  const premier=pl&&me>=0&&!(S.vu&&S.vu[me]);
  /* v3.152 : au PREMIER lancer de chaque joueur, seules les cases qui donnent un cadeau (mini-jeu, cadeau ×2, cadeau pour un autre) peuvent sortir. */
  const possible=k=>!premier||k==='gift'||k==='double'||k==='autre';
  const w=S.layout.map(c=>(alix&&c.k==='pas'?.12:1)*(possible(c.k)?1:0)),tot=w.reduce((a,b)=>a+b,0);
  if(tot<=0)return rnd(S.layout.length);
  let r=Math.random()*tot;
  for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i}
  return w.length-1;
}
const gameOver=()=>false;      // v3.107 : le jeu tourne sans limite ; on termine avec le bouton 🏁

/* ============ AFFICHAGE ============ */
const UI=$('ui'),MOD=$('modal');
function ov(html,cls=''){const e=document.createElement('div');e.className='ov '+cls;e.innerHTML=html;UI.appendChild(e);return e}
function modal(html,cls=''){const e=document.createElement('div');e.className='ov '+cls;e.innerHTML=html;MOD.appendChild(e);return e}
function clearUI(){UI.innerHTML=''}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}
function waitTap(el,delay=800){return new Promise(res=>{const t0=performance.now();const h=()=>{if(performance.now()-t0<delay)return;el.removeEventListener('pointerdown',h);res()};el.addEventListener('pointerdown',h)})}
function pick(el,sel='button.tag:not(:disabled), button.who'){return new Promise(res=>{const h=ev=>{const b=ev.target.closest(sel);if(!b||!el.contains(b))return;el.removeEventListener('click',h);res(b)};el.addEventListener('click',h)})}
function flash(el){const f=document.createElement('div');f.className='flash';el.appendChild(f);setTimeout(()=>f.remove(),1000)}
const tapHint=t=>`<div class="tapHint">${t||'Appuie pour continuer'}</div>`;
function tag(g,extra=''){return`<div class="tag${isShield(g)?' prot':''} ${extra}"><b>🎁</b></div>`}
function pickTag(g,p){const pr=isShield(g);return`<button class="tag${pr?' prot':''}" data-g="${g}" data-p="${p}" ${pr?'disabled':''}><b>🎁</b></button>`}
function ownGrid(me){return S.players[me].gifts.map(g=>pickTag(g,me)).join('')}
function groupHTML(me){
  return PLAYERS.map((p,i)=>{
    if(i===me)return'';
    const gs=S.players[i].gifts;
    return`<div class="row" style="--c:${p.col}"><div class="wh"><i>${p.av}</i>${p.name}${avN(i)}</div><div class="tags">${gs.length?gs.map(g=>pickTag(g,i)).join(''):'<span class="vide">Aucun cadeau</span>'}</div></div>`;
  }).join('');
}
function recapRows(){
  return PLAYERS.map((p,i)=>{
    const gs=S.players[i].gifts.slice().sort((a,b)=>((a==='M')-(b==='M'))||(a-b));
    return`<div class="row" style="--c:${p.col}"><div class="wh"><i>${p.av}</i>${p.name}${avN(i)}</div><div class="tags">${gs.length?gs.map(g=>tag(g)).join(''):'<span class="vide">Aucun cadeau</span>'}</div></div>`;
  }).join('');
}
function hud(){
  if(!S)return;
  $('players').innerHTML=PLAYERS.map((p,i)=>{
    const gs=S.players[i].gifts,sh=gs.filter(isShield).length;
    return`<div class="chip${S.current===i?' on':''}" style="--c:${p.col}"><span class="av">${p.av}</span><span class="nm">${p.name}</span><span class="ct">🎁${gs.length}</span>${sh?`<span class="ct">🔒${sh}</span>`:''}</div>`;
  }).join('');
  const c=S.current;
  $('turnCard').innerHTML=c>=0?`<span class="av">${av(c)}</span><span class="nm">${nm(c)}</span><span class="an">${PLAYERS[c].avNom}</span>`:`<span class="av">🎄</span><span class="nm">Qui va jouer ?</span>`;
  $('hint').textContent=(!busy&&S.phase==='smallReady')?'👆 Attrape le dé, fais un geste vif et relâche : il part tout seul':(!busy&&S.phase==='bigReady')?`${nm(c)}, lance la roue d’un geste du doigt !`:'';
  $('game').classList.toggle('deMode',S.phase==='smallReady'||S.phase==='smallSpin');   // v3.162 : le dé a son écran, la roue est cachée
  $('bUndo').disabled=busy||!H.length;
  ['bRecap','bNew','bEnd'].forEach(id=>$(id).disabled=busy);
  $('bSon').textContent=AE.vol.mute?'🔇':'🔊';
}
function layoutWheels(){
  big.resize();small.resize();
  big.setSegs(S.layout);small.setSegs(PLAYERS);
}
function showScreen(id){
  if(id!=='game'){$('game').classList.remove('deMode');$('deLabel').style.display='none'}
  ['intro','settings','avPick','tour','game'].forEach(x=>$(x).classList.toggle('on',x===id));
  if(id==='game'){bgT=Math.max(bgT,99);requestAnimationFrame(()=>requestAnimationFrame(layoutWheels))}
}

/* ============ DEROULEMENT D'UN TOUR ============ */
document.addEventListener('pointerdown',()=>{});
/* v3.145 : on lance AU DOIGT SEULEMENT (un simple toucher ne fait plus rien), avec une FLÈCHE qui montre le geste : elle suit le doigt,
   passe du vert (geste court et lent) au rouge (geste long et rapide), puis s'estompe après le relâchement.
   Grande roue : la roue suit le doigt puis part avec la vitesse réelle du geste (inertie réelle). Dé : un geste assez vif le lance. */
let GST=null;
const TRL={cv:null,g:null,pts:[],k:0,fade:0,raf:0,d:1};
function trlInit(){
  if(TRL.cv)return;const c=document.createElement('canvas');c.id='trail';
  c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:96';
  document.body.appendChild(c);TRL.cv=c;TRL.g=c.getContext('2d');
}
function trlDraw(now){
  const c=TRL.cv,g=TRL.g;if(!c)return 0;
  const d=Math.min(window.devicePixelRatio||1,2),W=window.innerWidth,H=window.innerHeight;
  if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const al=TRL.fade?Math.max(0,1-(now-TRL.fade)/700):1,P=TRL.pts;
  if(al<=0||P.length<2)return al;
  const sc=H/393,col=a=>`hsla(${Math.round(120*(1-TRL.k))},95%,52%,${a})`;
  g.save();g.lineCap='round';g.lineJoin='round';g.shadowColor=col(al);g.shadowBlur=14*sc;
  const n=P.length;
  for(let i=1;i<n;i++){                                   // trait qui grossit vers la pointe
    g.strokeStyle=col(al*(.35+.65*i/n));g.lineWidth=(3+9*i/n)*sc;
    g.beginPath();g.moveTo(P[i-1][0],P[i-1][1]);g.lineTo(P[i][0],P[i][1]);g.stroke();
  }
  const e=P[n-1];let q=P[0];for(let i=n-2;i>=0;i--){q=P[i];if(Math.hypot(e[0]-q[0],e[1]-q[1])>=26*sc)break}
  const an=Math.atan2(e[1]-q[1],e[0]-q[0]),hl=34*sc,hw=20*sc;   // pointe de la flèche
  g.fillStyle=col(al);g.strokeStyle='rgba(255,255,255,'+(.8*al).toFixed(2)+')';g.lineWidth=2*sc;
  g.beginPath();g.moveTo(e[0]+Math.cos(an)*hl*.55,e[1]+Math.sin(an)*hl*.55);
  g.lineTo(e[0]-Math.cos(an)*hl*.45+Math.cos(an+1.5708)*hw,e[1]-Math.sin(an)*hl*.45+Math.sin(an+1.5708)*hw);
  g.lineTo(e[0]-Math.cos(an)*hl*.45-Math.cos(an+1.5708)*hw,e[1]-Math.sin(an)*hl*.45-Math.sin(an+1.5708)*hw);
  g.closePath();g.fill();g.stroke();g.restore();
  return al;
}
function trlLoop(now){
  TRL.raf=0;const al=trlDraw(now);
  if(TRL.fade&&al<=0){TRL.pts=[];TRL.fade=0;if(TRL.cv)TRL.g.clearRect(0,0,TRL.cv.width,TRL.cv.height);return}
  TRL.raf=requestAnimationFrame(trlLoop);
}
function trlStart(x,y){trlInit();TRL.pts=[[x,y]];TRL.k=0;TRL.fade=0;if(!TRL.raf)TRL.raf=requestAnimationFrame(trlLoop)}
function trlEnd(weak){if(weak)TRL.k=Math.min(TRL.k,.18);TRL.fade=performance.now();if(!TRL.raf)TRL.raf=requestAnimationFrame(trlLoop)}
function gestSpeed(g,now){                                // vitesse du doigt en pixels par seconde (sur les 120 dernières ms)
  const p=g.px;if(p.length<2||now-p[p.length-1][0]>90)return 0;
  const a=p[0],b=p[p.length-1],dt=(b[0]-a[0])/1000;return dt>.016?Math.hypot(b[1]-a[1],b[2]-a[2])/dt:0;
}
$('game').addEventListener('pointerdown',e=>{
  if(e.target.closest('.ib')||GST||busy||!S)return;
  const w=S.phase==='smallReady'?small:S.phase==='bigReady'?big:null;if(!w)return;
  if(w===small&&!small.hit(e.clientX,e.clientY)){toast('Attrape le dé avec le doigt !');return}   // v3.166 : on saisit le dé, on fait le geste, le dé part quand on relève le doigt
  if(w===small)small.grab(e.clientX,e.clientY);
  const r=w.cv.getBoundingClientRect();
  GST={id:e.pointerId,w,cx:r.left+r.width/2,cy:r.top+r.height/2,Rpx:Math.max(40,w.R*(r.height||r.width)/Math.max(1,w.S)),x0:e.clientX,y0:e.clientY,moved:false,a:null,pts:[],px:[[performance.now(),e.clientX,e.clientY]],len:0,lx:e.clientX,ly:e.clientY};
  GST.a=Math.atan2(e.clientY-GST.cy,e.clientX-GST.cx);GST.tot=0;
  trlStart(e.clientX,e.clientY);
});
document.addEventListener('pointermove',e=>{
  const g=GST;if(!g||e.pointerId!==g.id)return;
  const now=performance.now(),H=window.innerHeight;
  g.len+=Math.hypot(e.clientX-g.lx,e.clientY-g.ly);g.lx=e.clientX;g.ly=e.clientY;
  g.px.push([now,e.clientX,e.clientY]);while(g.px.length>2&&now-g.px[0][0]>120)g.px.shift();
  if(g.w===small)small.move(e.clientX,e.clientY);
  TRL.pts.push([e.clientX,e.clientY]);
  const sp=gestSpeed(g,now);                                 // couleur : vert = court et lent, rouge = long et rapide
  TRL.k=Math.max(0,Math.min(1,.55*Math.min(1,sp/(H*6))+.45*Math.min(1,g.len/H)));
  if(!g.moved){if(Math.hypot(e.clientX-g.x0,e.clientY-g.y0)<14)return;g.moved=true;g.a=Math.atan2(e.clientY-g.cy,e.clientX-g.cx)}
  if(g.w===small)return;                                       // le dé n'est lancé qu'au relâchement
  const dx=e.clientX-g.cx,dy=e.clientY-g.cy;if(Math.hypot(dx,dy)<g.Rpx*.12)return;      // trop près du centre : l'angle n'a plus de sens
  const a=Math.atan2(dy,dx);let d=a-g.a;if(d>Math.PI)d-=2*Math.PI;else if(d<-Math.PI)d+=2*Math.PI;
  g.a=a;g.tot+=d;g.w.drag(-d/RAD);                                                         // doigt anti-horaire = angle d'écran qui diminue = la roue tourne dans le même sens que le doigt
  g.pts.push([now,g.tot]);while(g.pts.length>2&&now-g.pts[0][0]>120)g.pts.shift();
},{passive:true});
function gestureEnd(e){
  const g=GST;if(!g||(e&&e.pointerId!==g.id))return;GST=null;if(g.w===small)small.release();
  if(busy||!S){trlEnd(true);return}
  const now=performance.now(),H=window.innerHeight,weak=()=>{trlEnd(true);g.w.rest();toast('Lance plus fort, d’un geste vif !')};
  if(!g.moved){trlEnd(true);toast('Glisse le doigt d’un geste vif pour lancer !');return}   // un simple toucher ne lance plus rien
  if(g.w===small){
    const vit=gestSpeed(g,now);
    if(vit>=H*2&&g.len>=H*.15){   // v3.162 : le dé part dans la direction du geste ; plus le geste est vif, plus il rebondit
      const a=g.px[0],b=g.px[g.px.length-1],n=Math.round(6+Math.min(1,vit/(H*8))*8);
      trlEnd(false);doSmall({dx:b[1]-a[1],dy:b[2]-a[2],n,x0:small.x,y0:small.y});return}
    weak();return;
  }
  const p=g.pts;let om=0;
  if(p.length>=2&&now-p[p.length-1][0]<90){const dt=(p[p.length-1][0]-p[0][0])/1000;if(dt>.016)om=-(p[p.length-1][1]-p[0][1])/dt}   // rad/s de la roue, + = anti-horaire
  if(Math.abs(om)<5){weak();return}
  trlEnd(false);doBig({w:om});
}
document.addEventListener('pointerup',gestureEnd);document.addEventListener('pointercancel',gestureEnd);
async function doSmall(o){
  o=o||{};busy=true;S.phase='smallSpin';S.current=-1;hud();
  const idx=weightedPlayer(),n=o.n||8;
  AE.launch();
  await small.spin(idx,{dur:2.4+n*.14,dx:o.dx,dy:o.dy,n,x0:o.x0,y0:o.y0});   // v3.162 : il rebondit sur les bords de l'écran puis s'arrête au centre, face au joueur tiré
  S.current=idx;hud();
  AE.fanSmall();AE.p&&AE.p('sleigh_bells',1,.7);confetti(60);
  /* v3.239 : cri/bruitage propre au personnage tiré (sons `av_<nom>` de sons.json) */
  try{const av=PLAYERS[idx].avId;if(av&&AE.p)AE.p('av_'+av.slice(3),1,1,.2)}catch(_){}
  small.zt=2.1;   // v3.237 : le dé s'agrandit pour qu'on voie bien le personnage
  const p=PLAYERS[idx],lb=$('deLabel');
  lb.innerHTML=`<div class="dlN" style="--c:${p.col}">${p.av}<span>${p.name} !</span></div>${p.avNom?`<div class="dlC">${p.avNom}</div>`:''}<div class="dlS">À toi de jouer ! · 👆 Touche l’écran</div>`;lb.style.display='block';
  await new Promise(r=>{const t0=performance.now(),h=()=>{if(performance.now()-t0<700)return;document.removeEventListener('pointerdown',h,true);r()};document.addEventListener('pointerdown',h,true)});   // on passe à la roue AU TOUCHER
  lb.style.display='none';small.zt=small.zm=1;
  if(TESTEL&&TESTEL.kind==='de'){S.phase='smallReady';S.current=-1;busy=false;hud();return}   // test du dé : on peut le relancer à volonté
  S.phase='bigReady';save();busy=false;hud();
}
function pushHistory(){H.push(JSON.stringify(S));if(H.length>80)H.shift()}
async function doBig(fl){
  busy=true;pushHistory();S.phase='bigSpin';hud();
  while(true){
    const si=pickSeg(),seg=S.layout[si];
    LG.spin=true;
    const zm=()=>{big.zoomTo(big.Zmax);AE.zoom()};
    if(fl){                                                    // v3.131 : lancer au doigt (la 1re fois seulement ; une relance automatique repart normalement)
      AE.launch();AE.p&&AE.p('whoosh_deep',1,.7);
      const f0=fl;fl=null;await big.flick(si,f0.w,{dur:8.8,turns:7,zoomAt:3,onZoom:zm});
    }else{
      const plan=big.plan(si,{dur:8.8});                        // la physique du lancer se calcule pendant l'élan du Père Noël
      AE.launch();AE.p&&AE.p('whoosh_deep',1,.7);
      await big.spin(si,{dur:8.8,turns:7,zoomAt:3,onZoom:zm,plan});
    }
    LG.spin=false;
    await sleep(1100);
    big.zoomTo(1);await sleep(1100);
    if(TESTEL){await trans(seg.k,S.current);S.phase='bigReady';busy=false;hud();return}   // test de la roue : on montre l'écran de la case, sans appliquer les règles
    const r=await resolveSeg(seg);
    if(r!=='relaunch')break;
  }
  (S.vu=S.vu||[])[S.current]=true;      // v3.142 : ce joueur a fait son premier lancer de la grande roue
  clearUI();
  big.setSegs(S.layout);
  const wb=$('wheelBox');wb.classList.remove('pulse');void wb.offsetWidth;wb.classList.add('pulse');
  if(gameOver()){await showFinal();return}
  S.phase='smallReady';S.current=-1;save();busy=false;hud();
}
async function relaunch(ico,msg){
  ov(`<div class="sub" style="font-size:4.6vh">${ico}<br>${msg}</div>`,'light');AE.nope();
  await sleep(2000);clearUI();return'relaunch';
}
/* v3.107 : le cadeau sort d'un grand sac secoué (plus de numéro) */
/* v3.155 : cadeau 3D qui tourne (canvas) : boîte rouge + couvercle débordant, rubans dorés qui font le tour, vrai nœud à 4 boucles et 2 pans. */
function cadeau3D(cv){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height;
  const st={ang:.7,vit:.9,t:0,run:true,sc:1};
  const LD=(()=>{const v=[-.45,.85,.55],n=Math.hypot(...v);return v.map(x=>x/n)})();
  const TILT=.42,ct=Math.cos(TILT),sn=Math.sin(TILT);
  const RED=[214,36,46],RED2=[232,58,62],GOLD=[255,208,66],GD=[196,140,24];
  const CY=-.05;                            // centre vertical de l'objet
  function rot(p,a){const c=Math.cos(a),s=Math.sin(a);const x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,y=p[1]-CY;return [x,y*ct-z*sn,y*sn+z*ct]}
  let U=1;
  function P(p,a){const r=rot(p,a),f=7/(7-r[2]*.5);return [W/2+r[0]*U*f,H*.5-r[1]*U*f,r[2]]}
  const shade=(n,a)=>{const r=rot([n[0],n[1]+CY,n[2]],a);const q=rot([0,CY,0],a);const m=[r[0]-q[0],r[1]-q[1],r[2]-q[2]];return .52+.48*Math.max(0,m[0]*LD[0]+m[1]*LD[1]+m[2]*LD[2])};
  const col=(c,k)=>`rgb(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0})`;
  function poly(pts,a,fill,stroke,lw){g.beginPath();pts.forEach((q,i)=>{const r=P(q,a);i?g.lineTo(r[0],r[1]):g.moveTo(r[0],r[1])});g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin='round';g.stroke()}}
  // faces d'une boîte (centre, demi-dimensions) : n = normale, u/v = axes de la face, hu/hv = demi-étendues
  function faces(cx,cy,cz,hx,hy,hz){return [
    {n:[0,1,0],u:[1,0,0],v:[0,0,1],hu:hx,hv:hz,c:[cx,cy+hy,cz],top:1},
    {n:[0,0,1],u:[1,0,0],v:[0,1,0],hu:hx,hv:hy,c:[cx,cy,cz+hz]},
    {n:[0,0,-1],u:[-1,0,0],v:[0,1,0],hu:hx,hv:hy,c:[cx,cy,cz-hz]},
    {n:[1,0,0],u:[0,0,-1],v:[0,1,0],hu:hz,hv:hy,c:[cx+hx,cy,cz]},
    {n:[-1,0,0],u:[0,0,1],v:[0,1,0],hu:hz,hv:hy,c:[cx-hx,cy,cz]}]}
  const pf=(f,s,t)=>[f.c[0]+f.u[0]*s*f.hu+f.v[0]*t*f.hv,f.c[1]+f.u[1]*s*f.hu+f.v[1]*t*f.hv,f.c[2]+f.u[2]*s*f.hu+f.v[2]*t*f.hv];
  const quadF=(f,s0,s1,t0,t1)=>[pf(f,s0,t0),pf(f,s1,t0),pf(f,s1,t1),pf(f,s0,t1)];
  const BODY=faces(0,-.45,0,1,.6,1),LID=faces(0,.5,0,1.1,.2,1.1);
  const WR=.19;                              // demi-largeur du ruban
  function drawBox(F,base,a){
    for(const f of F){
      const rn=rot([f.n[0],f.n[1]+CY,f.n[2]],a),q=rot([0,CY,0],a);if(rn[2]-q[2]<=.001)continue;
      const k=shade(f.n,a);
      poly(quadF(f,-1,1,-1,1),a,col(base,k),'rgba(70,8,16,.7)',U*.035);
      const wu=WR/f.hu,wv=WR/f.hv,gk=Math.min(1.1,k+.08);
      if(f.top){poly(quadF(f,-wu,wu,-1,1),a,col(GOLD,gk));poly(quadF(f,-1,1,-wv,wv),a,col(GOLD,gk))}
      else poly(quadF(f,-wu,wu,-1,1),a,col(GOLD,gk));
    }
  }
  // boucle de nœud : anneau dans un plan vertical d'azimut az, partant du centre du nœud
  const TOP=.7;
  function loop(az,len,hgt,wid,ph){
    const ca=Math.cos(az),sa=Math.sin(az);
    const O=[],I=[];
    for(let i=0;i<28;i++){const t=i/28*6.2832;
      O.push([.05+len*(1-Math.cos(t))/2,Math.sin(t)*hgt*.5*(.55+.45*Math.sin(t/2))]);
      I.push([.05+len*.18+(len*.64)*(1-Math.cos(t))/2,Math.sin(t)*hgt*.5*.5*(.55+.45*Math.sin(t/2))]);}
    const lift=hgt*.55+.02;
    const to3=(q,off)=>[ca*q[0]-sa*off,TOP+lift+q[1],sa*q[0]+ca*off];
    return {az,O,I,wid,to3,lift,mid:to3([len*.55,0],0)};
  }
  const BOW=[loop(0,1.15,1.05,.07),loop(Math.PI,1.15,1.05,.07),loop(Math.PI/2,.9,.85,.07),loop(-Math.PI/2,.9,.85,.07)];
  function drawLoop(L,a,dark){
    const off=L.wid;
    for(const side of [-1,1]){
      const dd=dark?(side<0?.62:.9):1;
      g.beginPath();
      L.O.forEach((q,i)=>{const r=P(L.to3(q,off*side),a);i?g.lineTo(r[0],r[1]):g.moveTo(r[0],r[1])});g.closePath();
      L.I.forEach((q,i)=>{const r=P(L.to3(q,off*side),a);i?g.lineTo(r[0],r[1]):g.moveTo(r[0],r[1])});g.closePath();
      g.fillStyle=col(side<0?GD:GOLD,dd);g.fill('evenodd');
      g.strokeStyle='rgba(110,70,0,.85)';g.lineWidth=U*.03;g.lineJoin='round';g.stroke();
    }
  }
  function draw(){
    const a=st.ang;U=W*.21*st.sc;
    const B=Math.sin(st.t*2.2)*.05;
    g.clearRect(0,0,W,H);
    const sh=P([0,-1.08,0],a);g.save();g.translate(W/2,sh[1]+U*.25);g.scale(1,.22);g.beginPath();g.arc(0,0,U*1.75*(1-B*.5),0,7);g.fillStyle='rgba(0,0,0,.38)';g.fill();g.restore();
    g.save();g.translate(0,-B*U*.8);
    drawBox(BODY,RED,a);drawBox(LID,RED2,a);
    // pans de ruban qui retombent sur le couvercle (avant et arrière)
    for(const az of [.6,Math.PI+.6]){const ca=Math.cos(az),sa=Math.sin(az),n=[-sa,0,ca],w=.12;
      poly([[ca*.1-n[0]*w,TOP+.03,sa*.1-n[2]*w],[ca*.1+n[0]*w,TOP+.03,sa*.1+n[2]*w],[ca*1.0+n[0]*w*1.4,TOP-.1,sa*1.0+n[2]*w*1.4],[ca*1.0-n[0]*w*1.4,TOP-.1,sa*1.0-n[2]*w*1.4]],a,col(GOLD,.92),'rgba(110,70,0,.8)',U*.03)}
    // boucles triées du loin au proche
    const L=BOW.slice().sort((p,q)=>P(p.mid,a)[2]-P(q.mid,a)[2]);
    L.forEach(l=>drawLoop(l,a,true));
    const kn=P([0,TOP+.1,0],a),r=U*.2;
    g.beginPath();g.arc(kn[0],kn[1],r,0,7);
    const gr=g.createRadialGradient(kn[0]-r*.3,kn[1]-r*.35,r*.1,kn[0],kn[1],r);gr.addColorStop(0,'#fff2a8');gr.addColorStop(.6,'#ffcf42');gr.addColorStop(1,'#c88e14');g.fillStyle=gr;g.fill();
    g.strokeStyle='rgba(110,70,0,.9)';g.lineWidth=U*.03;g.stroke();
    g.restore();
  }
  let last=0;
  function loopf(ts){
    if(!st.run||!cv.isConnected)return;
    const dt=Math.min(.05,Math.max(0,(ts-last)/1000));last=ts;
    st.t+=dt;st.ang+=st.vit*dt;draw();requestAnimationFrame(loopf);
  }
  requestAnimationFrame(ts=>{last=ts;loopf(ts)});
  st.stop=()=>{st.run=false};
  return st;
}
async function revealNum(n,sub){
  const el=ov(`<div class="burst"></div><div class="sub">${sub}</div><div class="sacBox" id="sacBox"><canvas class="sacCv" width="560" height="560"></canvas></div><div class="tapHint" id="sacHint">👆 Touche le cadeau pour le découvrir !</div>`,'gift');
  const box=el.querySelector('#sacBox'),g3=cadeau3D(box.querySelector('canvas'));
  await waitTap(box,500);
  el.querySelector('#sacHint').remove();
  g3.vit=7;box.classList.add('secoue');AE.rumble&&AE.rumble(1.5);AE.p&&AE.p('whoosh_deep',1,.5);
  await sleep(1500);
  g3.vit=1.6;box.classList.remove('secoue');box.classList.add('ouvre');flash(el);AE.bells&&AE.bells();if(AE.p){AE.p('gift_open',1,.9);AE.p('cheer_kids',1,.6,.2)}confetti(90);
  el.insertAdjacentHTML('beforeend',tapHint());
  await sleep(500);await waitTap(el,1000);
}
/* v3.94 : écran de transition « cadeau géant qui s'ouvre » : titre clair de ce qui arrive (JOUE AU JEU, VOL, ÉCHANGE…, GAGNÉ, PERDU) */
const TR={
  gift:{t:'JOUE AU JEU !',s:'Réussis le mini-jeu (une seule chance) pour plonger la main dans la grande boîte et piocher un cadeau',c:'#35c070',ic:'gift'},
  vol:{t:'VOL !',s:'Touche un cadeau chez un autre joueur : il est à toi',c:'#b45cf0',ic:'vol'},
  echange:{t:'ÉCHANGE !',s:'Choisis un de tes cadeaux, puis un cadeau d’un autre joueur : vous échangez',c:'#4a90ff',ic:'echange'},
  bouclier:{t:'BOUCLIER !',s:'Choisis un de tes cadeaux : plus personne ne pourra te le prendre',c:'#5ab0f0',ic:'bouclier'},
  autre:{t:'CADEAU POUR UN AUTRE !',s:'Choisis un joueur : tu piocheras un cadeau dans la grande boîte pour lui',c:'#f0589e',ic:'autre'},
  double:{t:'DOUBLE CADEAU !',s:'Construis Notre-Dame en 1 min 30 : trois blocs ratés et tout s’écroule (Alix construit une petite église, sans limite d’essais pour les blocs). Réussis, et tu plonges la main 2 fois dans la grande boîte',c:'#ffc030',ic:'double'},
  duel:{t:'DUEL !',s:'Choisis un adversaire. Le premier à gagner 2 manches vole un cadeau à l’autre',c:'#90a4ae',ic:'duel'},
  pas:{t:'PERDU !',s:'Dommage, tu passes ton tour',c:'#8cc0f0',ic:'pas',lose:1},
  gagne:{t:'GAGNÉ !',s:'Bravo, tu as réussi !',c:'#3ae070',ic:'gift',win:1},
  perdu:{t:'PERDU !',s:'Raté…',c:'#8cc0f0',ic:'pas',lose:1}
};
function trans(kind,me,sub){
  const K=TR[kind]||TR.gift,lose=!!K.lose;
  const cv=document.createElement('canvas');cv.width=cv.height=420;
  try{const g=cv.getContext('2d');g.translate(210,210);ICON.draw(g,K.ic,380)}catch(e){}
  const who=(me>=0&&PLAYERS[me])?`${av(me)} ${nm(me)}`:'';
  const stage=lose
    ?`<div class="flakes">${Array.from({length:16},()=>`<i style="left:${rnd(96)}%;animation-delay:${(Math.random()*2.6).toFixed(2)}s">❄️</i>`).join('')}</div><div class="trPud"></div>`
    :`<div class="trBeam"></div><div class="trRing"></div><div class="trBox"><div class="trBoxIn"><div class="trBody"></div><div class="trLid"></div></div></div>`;
  const el=ov(`${lose?'':'<div class="burst"></div>'}<div class="trWho">${who}</div><div class="trStage">${stage}</div><h1>${K.t}</h1><div class="sub trS">${sub||K.s}</div>`,'trn '+(lose?'lose':'win'));
  el.style.setProperty('--c',K.c);
  cv.className='trIco';el.querySelector('.trStage').appendChild(cv);
  if(AE.p){AE.p(lose?'whoosh_swipe':'whoosh_deep',1,.5)}
  if(lose){setTimeout(()=>{if(el.isConnected){AE.sad&&AE.sad();AE.p&&AE.p('fail_trombone',1,.55,0)}},900)}
  else setTimeout(()=>{if(!el.isConnected)return;flash(el);AE.bells&&AE.bells();if(AE.p){AE.p('gift_open',1,.9);if(K.win)AE.p('cheer_kids',1,.7,.2)}},1000);
  return Promise.race([sleep(lose?3300:3700),waitTap(el,lose?1300:1700)]).then(()=>{el.remove()});
}
async function resolveSeg(seg){
  const me=S.current,pl=S.players;
  lightHit(seg.k);
  switch(seg.k){
    case'gift':{
      await trans('gift',me);
      // v3.7 : le cadeau se gagne en réussissant un mini-jeu (2 essais) ; v3.94 : GAGNÉ / PERDU affichés par le mini-jeu lui-même
      if(!await mjCase(me))return'ok';
      const n=drawFromPool();pl[me].gifts.push(n);
      await revealNum(n,`${av(me)} ${nm(me)} ouvre le cadeau`);return'ok';
    }
    case'vol':{
      const o=others(me);
      if(!o.length)return relaunch('🖐️','Personne à voler pour l’instant…<br>on relance la roue !');
      await trans('vol',me);
      const el=ov(`<h2>🖐️ Vol !</h2><div class="sub s">${av(me)} ${nm(me)}, touche le cadeau que tu veux voler</div><div class="rows">${groupHTML(me)}</div>`);
      const b=await pick(el),g=gv(b.dataset.g),from=+b.dataset.p;
      pl[from].gifts.splice(pl[from].gifts.indexOf(g),1);pl[me].gifts.push(g);
      clearUI();
      const e2=ov(`<div class="sub">${av(me)} ${nm(me)} vole le cadeau de ${av(from)} ${nm(from)} !</div><div class="volScene"><div class="th">${av(me)}</div><div class="vi">${av(from)}</div><div class="vh">🖐️</div><div class="vg">${tag(g)}</div></div>${tapHint()}`,'vol');
      AE.steal();AE.p&&AE.p('whoosh_swipe',1,.6);await waitTap(e2,2600);return'ok';
    }
    case'echange':{
      const mine=unprot(me),o=others(me);
      if(!mine.length||!o.length)return relaunch('🔄','Échange impossible pour l’instant…<br>on relance la roue !');
      await trans('echange',me);
      const e1=ov(`<h2>🔄 Échange !</h2><div class="sub s">1. Touche TON cadeau à donner</div><div class="grid">${ownGrid(me)}</div>`);
      const b1=await pick(e1),g1=gv(b1.dataset.g);
      clearUI();
      const e2=ov(`<h2>🔄 Échange !</h2><div class="sub s">2. Contre quel cadeau ?</div><div class="rows">${groupHTML(me)}</div>`);
      const b2=await pick(e2),g2=gv(b2.dataset.g),from=+b2.dataset.p;
      pl[me].gifts[pl[me].gifts.indexOf(g1)]=g2;pl[from].gifts[pl[from].gifts.indexOf(g2)]=g1;
      clearUI();
      const e3=ov(`<div class="sub">${av(me)} ${nm(me)} échange avec ${av(from)} ${nm(from)} !</div><div class="swapScene"><div class="col"><i>${av(me)}</i><div class="tg a">${tag(g1)}</div></div><div class="sw">🔄</div><div class="col"><i>${av(from)}</i><div class="tg b">${tag(g2)}</div></div></div>${tapHint()}`);
      AE.swap();await waitTap(e3,2600);return'ok';
    }
    case'double':{
      await trans('double',me);
      // v3.109 : le double cadeau se gagne en construisant Notre-Dame (adultes) ou la petite église (Alix) (UNE seule chance depuis v3.154)
      {let ok=false;MJ.memeJeu=true;
       MJ.cyc=(S.mj&&S.mj.cyc&&S.mj.cyc[me])||1;
       MJ.essai=1;ok=await(PLAYERS[me].name==='Alix'?mjEglise(me):mjNotreDame(me));clearUI();
       MJ.cyc=1;
       MJ.essai=undefined;MJ.memeJeu=false;
       if(!ok)return'ok'}
      const k=2,got=[];
      for(let i=0;i<k;i++){got.push(drawFromPool());}
      got.forEach(n=>pl[me].gifts.push(n));
      const el=ov(`<h1>💥 Double cadeau ! 💥</h1><div class="dblStage shake"><div class="pkBig">🎁</div></div><div class="sub">${av(me)} ${nm(me)}</div>`,'dbl');
      const st=el.querySelector('.dblStage');
      AE.rumble(1.6);await sleep(1700);
      st.classList.remove('shake');AE.boom();AE.pops(12,1.6);flash(el);confetti(160);
      for(let i=0;i<6;i++)setTimeout(()=>firework(BW*(.15+.7*Math.random()),BH*(.12+.45*Math.random())),i*230);
      st.innerHTML=got.map((n,i)=>`<div class="tag xl" style="animation:pop .7s ${i*.15}s both"><b>🎁</b></div>`).join('');
      el.insertAdjacentHTML('beforeend',tapHint());
      await waitTap(el,1200);return'ok';
    }
    case'bouclier':{
      const mine=unprot(me);
      if(!mine.length)return relaunch('🔒','Rien à protéger pour l’instant…<br>on relance la roue !');
      await trans('bouclier',me);
      const e1=ov(`<h2>🔒 Bouclier !</h2><div class="sub s">Touche le cadeau à protéger jusqu’à la fin</div><div class="grid">${ownGrid(me)}</div>`);
      const b=await pick(e1),g=gv(b.dataset.g);
      S.shields.push(g);clearUI();
      const e2=ov(`<div class="lockWrap"><div class="lockBig">🔒</div>${tag(g)}</div><div class="sub">${av(me)} ${nm(me)} protège ce cadeau pour toujours !</div>${tapHint()}`);
      AE.lock();setTimeout(()=>confetti(40,{x:BW/2,y:BH*.4}),500);
      await waitTap(e2,1800);return'ok';
    }
    case'autre':{
      await trans('autre',me);
      const el=ov(`<h2>💝 Cadeau pour un autre !</h2><div class="sub s">${av(me)} ${nm(me)}, à qui veux-tu l’offrir ?</div><div class="whoRow">${PLAYERS.map((p,i)=>i===me?'':`<button class="who" style="--c:${p.col}" data-p="${i}"><span class="a">${p.av}</span>${p.name}${avN(i)}</button>`).join('')}</div>`);
      const b=await pick(el),r=+b.dataset.p,n=drawFromPool();
      pl[r].gifts.push(n);
      clearUI();
      await revealNum(n,`💝 ${av(me)} ${nm(me)} offre un cadeau à ${av(r)} ${nm(r)} !`);return'ok';
    }
    case'duel':{   // v3.118 : duel d'épées à deux doigts (pong) ; le gagnant vole un cadeau non protégé au perdant
      const cand=PLAYERS.map((_,i)=>i).filter(i=>i!==me&&(unprot(i).length||unprot(me).length));
      if(!cand.length)return relaunch('💣','Aucun cadeau à gagner pour l’instant…<br>on relance la roue !');
      await trans('duel',me);
      const el=ov(`<h2>💣 Duel de la bombe !</h2><div class="sub s">${av(me)} ${nm(me)}, qui veux-tu défier ?</div><div class="whoRow">${PLAYERS.map((p,i)=>i===me?'':`<button class="who" style="--c:${p.col}" data-p="${i}"${cand.includes(i)?'':' disabled'}><span class="a">${p.av}</span>${p.name}${avN(i)}</button>`).join('')}</div>`);
      const b=await pick(el),opp=+b.dataset.p;clearUI();
      const w=await mjDuel(me,opp);clearUI();
      if(w<0)return'ok';
      const l=w===me?opp:me,pool=unprot(l);
      if(!pool.length){await trans('gagne',w,`${nm(w)} gagne le duel, mais ${nm(l)} n’a rien à perdre !`);return'ok'}
      const g=pool[rnd(pool.length)];
      pl[l].gifts.splice(pl[l].gifts.indexOf(g),1);pl[w].gifts.push(g);
      await trans('gagne',w,`${nm(w)} gagne le duel et vole un cadeau à ${nm(l)} !`);
      const e2=ov(`<div class="sub">${av(w)} ${nm(w)} vole le cadeau de ${av(l)} ${nm(l)} !</div><div class="volScene"><div class="th">${av(w)}</div><div class="vi">${av(l)}</div><div class="vh">🖐️</div><div class="vg">${tag(g)}</div></div>${tapHint()}`,'vol');
      AE.steal();AE.p&&AE.p('whoosh_swipe',1,.6);await waitTap(e2,2600);return'ok';
    }
    case'pas':{
      await trans('pas',me);return'ok';
    }
  }
  return'ok';
}
