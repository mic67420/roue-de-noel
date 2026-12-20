<script>
(()=>{
'use strict';
const VERSION='3.213';
const KEY='roueNoel_partie',KEYSON='roueNoel_son';
const $=id=>document.getElementById(id);
const mod=(a,n)=>((a%n)+n)%n;
const rnd=n=>Math.floor(Math.random()*n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={
  get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}
};
$('ver').textContent='v'+VERSION;
// Fluidité : 0 = qualité max, 1 = moyen, 2 = léger. PERFMODE : 'auto' (le jeu baisse tout seul s'il rame) ou 0/1/2 fixé par Mic.
const PERFKEY='roue_perf';
const PERFCFG=(()=>{const v=store.get(PERFKEY);if(!(v&&(v.mode==='auto'||v.mode===0||v.mode===1||v.mode===2)))return{mode:'auto',lv:0};return(v.mode==='auto'&&v.ver!==VERSION)?{mode:'auto',lv:0}:v})();   // v3.129 : la baisse automatique de qualité est remise à zéro à chaque nouvelle version
let PERFAUTO=PERFCFG.mode==='auto';
let PERF=PERFCFG.mode==='auto'?Math.max(0,Math.min(2,PERFCFG.lv|0)):PERFCFG.mode;


/* ============ DONNEES ============ */
// w = poids secret du tirage (jamais affiché)
const PLAYERS=[
  {name:'Mic',emo:'🎅',col:'#d32f2f',w:15},
  {name:'Caroline',emo:'🤶',col:'#2e9e5b',w:15},
  {name:'Arley',emo:'🦌',col:'#f2b01e',w:20},
  {name:'Axel',emo:'⛄',col:'#1e88e5',w:20},
  {name:'Alix',emo:'🧝',col:'#e91e8c',w:25}
];
/* ---- Avatars (v3.41) : chaque joueur choisit un avatar au début de la partie (planches B30 + B31).
   p.avId = clé de l'image (ou null = emoji p.emo). p.av = HTML prêt à insérer (image ou emoji) ;
   dans un canvas on utilise avDraw() ou avImg(). Images = window.MJ_IMGS (data-URI) converties une fois en adresses courtes (blob). */
const AVATARS=['B30_chat','B30_chien','B30_panda','B30_renard','B30_grenouille','B30_lion','B30_hibou','B30_dragon','B30_licorne','B30_dino','B30_pingouin','B30_requin',
  'B31_robot','B31_astronaute','B31_pirate','B31_chevalier','B31_ninja','B31_sorciere','B31_magicien','B31_cowboy','B31_footballeur','B31_cuisinier','B31_alien','B31_hero'];
const AVC={};   // cache : id -> {url, img}
function avEntry(id){
  if(AVC[id])return AVC[id];
  const D=(typeof window!=='undefined'&&window.MJ_IMGS)||{};if(!D[id])return null;
  let url=D[id].u;
  try{const b=atob(url.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);url=URL.createObjectURL(new Blob([a],{type:'image/png'}))}catch(e){}
  const img=new Image();img.onload=()=>{try{if(small&&small.build)small.build()}catch(e){}};img.src=url;
  return AVC[id]={url,img};
}
const avImg=id=>{const e=id&&avEntry(id);return e&&e.img.complete&&e.img.naturalWidth?e.img:null};
const avHtml=id=>{const e=avEntry(id);return e?`<img class="avi" src="${e.url}" alt="">`:''};
PLAYERS.forEach(p=>{p.avId=null;Object.defineProperty(p,'av',{get(){return(p.avId&&avEntry(p.avId))?avHtml(p.avId):p.emo}})});
function avDraw(g,p,x,y,h){   // dessine l'avatar (ou l'emoji avec la police déjà réglée) : x = bord gauche, y = milieu
  const im=avImg(p.avId);
  if(im){const hh=h*1.15,w=hh*im.naturalWidth/im.naturalHeight;g.drawImage(im,x-h*.05,y-hh*.5,w,hh)}
  else g.fillText(p.emo,x,y);
}
const SPECIALS={
  vol:{col:'#8e24aa'},echange:{col:'#039be5'},double:{col:'#ffb300'},bouclier:{col:'#43a047'},   // v3.117 : palette « Bonbons » (choix de Mic)
  choix:{col:'#07514e'},autre:{col:'#ec407a'},pas:{col:'#26a69a'},duel:{col:'#455a64'}
};
const EMOJI='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
let LV=.6; // niveau d'intensité des lumières (0.55 au repos → 1 en action)
/* ---- matières et pictogrammes dessinés (réalistes, sans emoji) ---- */
function shade(hex,a){
  const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const f=a<0?0:255,p=Math.abs(a);
  r=Math.round(r+(f-r)*p);g=Math.round(g+(f-g)*p);b=Math.round(b+(f-b)*p);return`rgb(${r},${g},${b})`;
}
function metal(g,s,v){
  const m=g.createLinearGradient(0,-s*.5,0,s*.5);
  if(v){m.addColorStop(0,'#ffffff');m.addColorStop(.45,'#c3ccd8');m.addColorStop(1,'#6d7888')}
  else{m.addColorStop(0,'#fff3b8');m.addColorStop(.45,'#e0ac3a');m.addColorStop(1,'#8a5a10')}
  return m;
}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function star(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
function segView(s){
  if(s.k==='gift')return{col:'#e53935',draw:(g,z)=>ICON.draw(g,'gift',z*1.16)};   // case « Mini-jeu » : une seule icône (tablette + cadeau)
  return{col:SPECIALS[s.k].col,draw:(g,z)=>ICON.draw(g,s.k,z*1.16)};
}

/* ============ ICONES DE LA ROUE : images pixel art 96×96 intégrées (icones.json), réduites en douceur ============ */
const ICON=(()=>{
  const SPR={};
  function draw(g,key,z){
    const im=SPR[(key==='gift'?'minijeu':key)+'_hd'];
    if(!(im&&im.complete&&im.naturalWidth))return;   // pas encore chargée : la roue est redessinée dès que toutes les images sont prêtes (load)
    g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=z*.05;g.shadowOffsetY=z*.03;
    const s=z*.96;g.drawImage(im,-s/2,-s/2,s,s);g.restore();
  }
  function load(onAll){
    const D=window.SANTA_ICONS;if(!D)return;const ks=Object.keys(D);let n=0;
    ks.forEach(k=>{const im=new Image();im.onload=im.onerror=()=>{if(++n===ks.length&&onAll)onAll()};im.src=D[k];SPR[k]=im});
  }
  return{draw,load};
})();

/* ============ AUDIO (Web Audio : musiques mp3 en fondu enchaîné + effets en échantillons) ============ */
const AE=(()=>{
  let ctx=null,master,fx,mus,el=null,hasSrc=false,lastTick=0;const pool=[];
  const vol=Object.assign({fx:.8,mus:1,mute:false},store.get(KEYSON)||{});
  if(vol.v!==2){vol.mus=1;vol.v=2}   /* v3.144 : musique au maximum par défaut (l'ancien réglage mémorisé est remplacé une fois) */
  function apply(){
    if(!ctx)return;
    master.gain.value=vol.mute?0:1;fx.gain.value=vol.fx;mus.gain.value=vol.mus;
    if(!hasSrc)pool.forEach(e=>{e.volume=Math.max(0,Math.min(1,vol.mus*(e._k==null?1:e._k)))});
  }
  function init(){
    if(ctx){if(ctx.state==='suspended')ctx.resume();return}
    try{
      const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();
      master=ctx.createGain();fx=ctx.createGain();mus=ctx.createGain();
      fx.connect(master);mus.connect(master);master.connect(ctx.destination);
      apply();if(ctx.state==='suspended')ctx.resume();
      loadSfx();startBgMusic();
    }catch(e){ctx=null}
  }
  // ---- v3.63 : effets sonores = vrais échantillons (instruments), plus de sons synthétisés ----
  const SFXB={};let sfxLoaded=false,bgStarted=false;
  function b64buf(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer}
  function loadSfx(){
    /* v3.83 : décodage étalé (2 sons toutes les 150 ms, les sons de la roue d'abord) : tout décoder d'un coup au premier toucher figeait le téléphone */
    if(!ctx||sfxLoaded)return;sfxLoaded=true;const D=window.SANTA_SFX||{};
    const pri=['tick','launch','bells','fanfare','fanSmall','zoom','boom','pop','twinkle','lock','sad','steal','swap','nope','rumble'];
    const ks=Object.keys(D).sort((x,y)=>{const i=pri.indexOf(x),j=pri.indexOf(y);return (i<0?99:i)-(j<0?99:j)});
    let i=0;
    (function lot(){
      for(let n=0;n<2&&i<ks.length;n++,i++){const k=ks[i];
        try{const p=ctx.decodeAudioData(b64buf(D[k]),b=>{SFXB[k]=b},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
      if(i<ks.length)setTimeout(lot,150);
    })();
  }
  function play(name,rate=1,v=1,t=0){
    if(!ctx||!SFXB[name])return;
    const s=ctx.createBufferSource();s.buffer=SFXB[name];s.playbackRate.value=rate;
    const g=ctx.createGain();g.gain.value=v;s.connect(g);g.connect(fx);s.start(ctx.currentTime+t);
  }
  /* v3.92 : vraies musiques de Noël (Openverse, voir CREDITS.md), un fichier par morceau dans musique/.
     Roue et menus : « Douce nuit » toujours, en boucle (v3.93, demande de Mic). Mini-jeux : morceaux rythmés. */
  const MLIST={roue:['intro','noel1','noel2','noel3','noel4','noel5','noel6','noel7'],jeu:['jeu_cancan','jeu_lemming2','jeu_blackthorn','jeu_cygnes','jeu_rondo','jeu_postcard','jeu_montagne','jeu_lagoon']}; /* v3.132 : intro du jeu puis Title Screen (roue) ; 7 morceaux pour les mini-jeux, au hasard */
  let introDone=false;
  function startBgMusic(){
    if(bgStarted)return;bgStarted=true;
    /* téléchargement l'un après l'autre : Douce nuit tout de suite, puis 2 calmes, puis les rythmés, puis le reste */
    const ordre=MLIST.roue.concat(MLIST.jeu);
    let i=0;
    (function suite(){
      if(i>=ordre.length)return;const n=ordre[i++];
      fetch('musique/'+n+'.mp3').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{
        MB[n]=b;
        const l=mmode==='jeu'?MLIST.jeu:MLIST.roue;
        if(!el||!el.src||(l.indexOf(n)>=0&&(!curTrack||l.indexOf(curTrack)<0)))defTrack(mmode==='jeu');
      }).catch(()=>{}).then(()=>setTimeout(suite,i<=2?500:3000));
    })();
  }
  const MB={};let mmode='roue',midx=0,curTrack='';
  /* v3.136 : FONDU ENCHAÎNÉ entre les musiques. Deux lecteurs audio (pool) : le nouveau morceau monte pendant que l'ancien descend
     (XF secondes, courbe « puissance égale »). Plus aucune coupure franche : changement de morceau, passage roue ⇄ mini-jeu,
     et aussi le raccord de fin de morceau (la boucle de title_screen se rejoint en fondu 2 s avant la fin au lieu de repartir net). */
  const XF=2;let xfTimer=0;
  function lvl(e,k){e._k=k;if(e._g)e._g.gain.value=k;else e.volume=Math.max(0,Math.min(1,vol.mus*k))}
  function mkEl(){
    const e=new Audio();e.loop=false;e.preload='auto';e._k=1;
    try{const src=ctx.createMediaElementSource(e),g=ctx.createGain();src.connect(g);g.connect(mus);e._g=g;hasSrc=true}catch(_){hasSrc=false}
    e.addEventListener('ended',()=>{if(e!==el)return;if(curTrack==='intro')introDone=true;midx++;defTrack(true)});   // secours : si le fondu de fin n'a pas eu lieu
    pool.push(e);return e;
  }
  function ensureEl(){
    if(el)return;
    el=mkEl();mkEl();
    const tk=setInterval(()=>{   // raccord de fin de morceau : on lance le suivant XF secondes avant la fin
      if(xfTimer||!el||!el.src||el.paused||!(el.duration>0))return;
      const rest=el.duration-el.currentTime;
      if(rest>0&&rest<XF+.4){if(curTrack==='intro')introDone=true;midx++;defTrack(true)}
    },250);if(tk&&tk.unref)tk.unref();
  }
  function xfade(nv,old){
    clearInterval(xfTimer);
    pool.forEach(e=>{if(e!==nv&&e!==old){e.pause();lvl(e,0)}});
    const t0=performance.now();
    xfTimer=setInterval(()=>{
      const k=Math.min(1,(performance.now()-t0)/(XF*1000));
      lvl(nv,Math.sin(k*Math.PI/2));if(old)lvl(old,Math.cos(k*Math.PI/2));
      if(k>=1){clearInterval(xfTimer);xfTimer=0;if(old){old.pause();lvl(old,0)}}
    },40);
  }
  function defTrack(force,res){
    if(!ctx)return;
    const list=(mmode==='jeu'?MLIST.jeu:MLIST.roue).filter(n=>MB[n]);
    let nom=list[midx%Math.max(1,list.length)];
    if(mmode!=='jeu'){   /* v3.210 : intro.mp3 une fois à l'ouverture, puis un chant de Noël au hasard (jamais le même deux fois, ni celui du démarrage précédent) ; nouveau morceau après chaque mini-jeu */
      if(!introDone&&MB.intro)nom='intro';
      else{const dern=store.get('roue_lastmus'),c=list.filter(n=>n!=='intro'&&n!==curTrack&&n!==dern),c2=c.length?c:list.filter(n=>n!=='intro'&&n!==curTrack),c3=c2.length?c2:list.filter(n=>n!=='intro');
        nom=c3.length?c3[Math.floor(Math.random()*c3.length)]:(MB.intro?'intro':nom);
        if(nom&&nom!=='intro')store.set('roue_lastmus',nom)}}
    if(mmode==='jeu'&&list.length>1&&!(res&&res.n)){const l2=list.filter(n=>n!==curTrack);nom=l2[Math.floor(Math.random()*l2.length)]}
    if(!nom||!MB[nom])return;
    if(nom===curTrack&&el&&!force&&!el.paused)return;
    ensureEl();curTrack=nom;
    const old=el,fond=!!(old&&old.src&&!old.paused);   // fondu enchaîné si un morceau joue déjà
    if(fond)el=(pool[0]===old?pool[1]:pool[0]);
    if(el._u)URL.revokeObjectURL(el._u);
    el._u=URL.createObjectURL(MB[nom]);el.src=el._u;el.loop=false;lvl(el,0);apply();
    if(res&&res.n===nom&&res.t>1){const t0=res.t;el.addEventListener('loadedmetadata',()=>{try{el.currentTime=t0}catch(e){}},{once:true})}
    const p=el.play();
    xfade(el,fond?old:null);   // 1er morceau : montée douce depuis le silence ; sinon fondu enchaîné
    /* v3.84 : si Android refuse la lecture automatique, on relance au prochain toucher */
    if(p&&p.catch)p.catch(()=>{if(defTrack._w)return;defTrack._w=1;
      const go=()=>{defTrack._w=0;document.removeEventListener('pointerdown',go,true);if(el&&el.paused){const q=el.play();if(q&&q.catch)q.catch(()=>{})}};
      document.addEventListener('pointerdown',go,true)});
  }
  const sfx={
    init,vol,
    tick(speed){
      if(!ctx)return;const now=ctx.currentTime;if(now-lastTick<.011)return;lastTick=now;
      const s=Math.min(1,speed/900);play('tick',.9+Math.random()*.25,.55-.3*s);
    },
    launch(){play('launch')},
    bells(){play('bells')},
    fanfare(){play('fanfare')},
    fanSmall(){play('fanSmall')},
    zoom(){play('zoom')},
    twinkle(){play('twinkle')},
    pop(i=0){play('pop',1+.1*i,.8)},
    rumble(){play('rumble')},
    boom(){play('boom')},
    pops(n=10,span=1.4){for(let i=0;i<n;i++)play('pop',.8+Math.random()*.9,.5,Math.random()*span)},
    steal(){play('steal')},
    lock(){play('lock')},
    sad(){play('sad')},
    swap(){play('swap')},
    nope(){play('nope')},
    // v3.76 : vrais bruitages (Openverse) : p('nom',vitesse,volume,retard) ; l'un d'une liste au hasard si on donne un tableau
    p(n,rate=1,v=1,t=0){if(Array.isArray(n))n=n[Math.floor(Math.random()*n.length)];play(n,rate,v,t)},
    mystere(){play('bells')},
    drum(){play('rumble')}
  };
  sfx.set=(k,v)=>{vol[k]=v;apply();store.set(KEYSON,vol)};
  let sv=null,userPause=false;
  sfx.mode=m=>{if(m===mmode)return;
    if(m==='jeu')introDone=true;   /* v3.210 : on ne rejoue plus l'intro après un mini-jeu */
    mmode=m;midx=0;defTrack(true)};   /* retour à la roue = nouveau morceau (plus de reprise) */
  sfx.toggleMusic=()=>{if(!el)return;if(el.paused){userPause=false;const p=el.play();if(p&&p.catch)p.catch(()=>{})}else{userPause=true;pool.forEach(e=>e.pause())}};
  sfx.hasMusic=()=>!!(el&&el.src);
  const relance=()=>{if(document.hidden||!ctx||userPause)return;if(ctx.state==='suspended')ctx.resume();if(el&&el.src&&el.paused){const q=el.play();if(q&&q.catch)q.catch(()=>{})}};
  document.addEventListener('visibilitychange',relance);const ivR=setInterval(relance,4000);if(ivR&&ivR.unref)ivR.unref();
  return sfx;
})();
['pointerdown','pointerup','touchend','click'].forEach(ev=>document.addEventListener(ev,()=>AE.init(),{capture:true,passive:true}));
document.addEventListener('contextmenu',e=>e.preventDefault());

/* ============ ROUE (canvas) ============ */
const BCl=['#ff3040','#ffc24d','#30ff88','#fff1d6'];
function makeEase(p,ramp){
  const N=400,tab=[0];let a=0;
  for(let i=1;i<=N;i++){const u=i/N;a+=Math.min(1,u/ramp)*Math.pow(1-u,p);tab.push(a)}
  return u=>{const x=clamp(u,0,1)*N,i=Math.min(N-1,Math.floor(x));return(tab[i]+(tab[i+1]-tab[i])*(x-i))/a};
}
const easeOut=makeEase(1.7,.07),easeSoft=u=>1-Math.pow(1-u,2.2),easeIO=u=>-(Math.cos(Math.PI*u)-1)/2,lin=u=>u;
/* ============ PHYSIQUE DE LA ROUE : roue + picots + aiguille à ressort (contacts solides) ============
   Unités : rayon de la roue R = 1, angles en radians, temps en secondes. Écran : y vers le bas, sommet de la roue = (0,-1).
   Chaque picot est un disque rigide sur la roue ; la pointe de l'aiguille est un disque au bout d'une tige à ressort.
   Quand un picot pousse la pointe, l'aiguille est déviée, monte par-dessus le picot puis claque en revenant ;
   en échange le picot est freiné : c'est ce qui ralentit la roue, la fait hésiter et parfois reculer. */
const PHB={rp:.968,pr:.026,Rp:1.17,L:.20,rt:.014,k:.8,In:.8*8e-5,c:.0043,dmax:1.15,e:.12,Iw:1,mu:.62,beta:.04,dt:1/800,push:.22};
const RAD=Math.PI/180;
// Simule un lancer : n cases, rotDeg = position de départ (°), d0 = angle de l'aiguille, w0 = vitesse après la poussée (rad/s).
// rec = true : enregistre toute la trajectoire (pour la rejouer) ; sinon ne renvoie que la position d'arrêt (pour chercher la bonne force).
function physSim(n,rotDeg,d0,w0,P,rec){
  const sA=Math.PI*2/n,dt=P.dt,Rp=P.Rp,L=P.L,rr=P.pr+P.rt,rp=P.rp,In=P.In,Iw=P.Iw,nMax=Math.ceil(30/dt);
  let rot=rotDeg*RAD,w=P.push>0?0:w0,d=d0,dd=0,t=0,still=0,wasTouch=false,np=0,rotMark=-1e9;const nStill=Math.round(.4/dt);
  const RR=rec?new Float64Array(nMax+2):null,DR=rec?new Float64Array(nMax+2):null,ev=rec?[]:null;
  if(rec){RR[0]=rot/RAD;DR[0]=d;np=1}
  for(let s=0;s<nMax;s++){
    const driven=t<P.push;
    if(driven){const u=t/P.push;w=w0*u*u*(3-2*u)}                                   // poussée de lancement
    dd+=(-P.k*d-P.c*dd)/In*dt;                                                      // ressort de l'aiguille
    const sd=Math.sin(d),cd=Math.cos(d),tx=-L*sd,ty=-Rp+L*cd,i0=Math.round(rot/sA);let touch=false;
    for(let i=i0-1;i<=i0+1;i++){                                                    // picots proches de l'aiguille
      const D=i*sA-rot;if(D>.3||D<-.3)continue;
      const sD=Math.sin(D),cD=Math.cos(D);let nx=tx-rp*sD,ny=ty+rp*cD;
      const dist=Math.sqrt(nx*nx+ny*ny);if(dist>=rr)continue;
      touch=true;const inv=1/(dist||1e-9);nx*=inv;ny*=inv;
      const Jn=L*(-cd*nx-sd*ny),Jw=rp*(-cD*nx-sD*ny),den=Jn*Jn/In+(driven?0:Jw*Jw/Iw)||1e-9;
      const pen=Math.max(0,rr-dist-.0005)*.8;                                       // le picot ne traverse pas la pointe : on repousse l'aiguille (légère), jamais la roue
      if(pen>0){if(Math.abs(Jn)>.02)d+=pen/Jn;else{const lam=pen/den;d+=lam*Jn/In;if(!driven)rot-=lam*Jw/Iw}}
      const vn=Jn*dd-Jw*w;
      if(vn<0){                                                                     // choc : le picot pousse l'aiguille, l'aiguille freine le picot
        const j=-(1+P.e)*vn/den;dd+=j*Jn/In;if(!driven)w-=j*Jw/Iw;
        if(rec&&!wasTouch&&-vn>.15)ev.push([t,0,Math.abs(w)/RAD]);
      }
    }
    if(!driven){w-=P.beta*w*dt;const f=P.mu*dt*(t>16?4:1);w=w>f?w-f:w<-f?w+f:0}      // frottements de la roue (après les chocs : à l'arrêt, la roue reste immobile)
    if(rec&&wasTouch&&!touch)ev.push([t,1,Math.abs(w)/RAD]);                        // l'aiguille se libère et claque
    wasTouch=touch;
    if(d>P.dmax){d=P.dmax;if(dd>0)dd*=-.2}else if(d<-P.dmax){d=-P.dmax;if(dd<0)dd*=-.2}   // butées de l'aiguille
    d+=dd*dt;rot+=w*dt;t+=dt;
    if(rec){RR[np]=rot/RAD;DR[np]=d;np++}
    if(!driven&&++still>=nStill){if(Math.abs(rot-rotMark)<2e-4)break;rotMark=rot;still=0}   // arrêt : la roue n'a pas bougé pendant 0,4 s
  }
  return{rot:rot/RAD,t,d,R:rec?{dt,n:np,rot:RR.slice(0,np),d:DR.slice(0,np),ev}:null};
}
const nap=()=>new Promise(r=>setTimeout(r,0));
class Roue{
  constructor(cv,o){this.cv=cv;this.g=cv.getContext('2d');this.o=o;this.segs=[];this.rot=rnd(360);this.fa=0;this.fv=0;this.anim=null;this.lastK=null;this.S=0;this.n=0;this.s=72;this.w=3.2;this.bmp=null;this.bmpHD=null;this.qHD=1;this.zoom=1;this.zt=1;this.Zmax=3.6;this.q=1;this.th=0;this.P=Object.assign({},PHB,o.phys||{});this.tab=null}
  zoomTo(z){this.zt=z}
  resize(){
    const r=this.cv.getBoundingClientRect();if(r.width<10)return;
    const k=Math.min(window.devicePixelRatio||1,2.5),S=Math.round((r.height||r.width)*k),Wc=Math.round(r.width*k);   // v3.129 : roues toujours nettes ; v3.168 : la toile peut être plus LARGE que haute (S = côté de la roue, Wc = largeur de la toile)
    if(S===this.S&&Wc===this.Wc)return;this.S=S;this.Wc=Wc;this.cv.width=Wc;this.cv.height=S;this.R=S*this.o.rf;this.build();
  }
  setSegs(a){this.segs=a;this.n=a.length;this.s=360/this.n;this.w=Math.min(3.2,this.s*.45);this.lastK=null;this.rest();this.build()}
  dc(){const P=this.P;return Math.asin(Math.min(1,(P.pr+P.rt)/P.rp))/RAD+.3}   // demi-largeur (°) de la zone où un picot touche l'aiguille
  rest(){   // à l'arrêt, la roue ne doit pas être posée sur un picot
    if(!this.n||this.anim)return;const s=this.s,dc=this.dc(),p=mod(this.rot,s);
    if(p<dc)this.rot+=dc-p+.2;else if(p>s-dc)this.rot-=p-(s-dc)+.2;
    this.rot=mod(this.rot,360);this.th=0;
  }
  build(){   // v3.128 : roue normale tout de suite, version haute définition (icônes détaillées, très nette au zoom) préparée juste après
    this.bmpHD=null;this._bake(false);
    if(this.o.hd){clearTimeout(this._ht);this._ht=setTimeout(()=>{if(!this.S||!this.n)return;try{this._bake(true)}catch(e){this.bmpHD=null}},500)}
  }
  _bake(hd){
    if(!this.S||!this.n)return;
    const n=this.n,R=this.R,D=Math.ceil(R*2)+4,q=hd?Math.max(1,Math.min(2.6,2200/D)):(this.o.q?(D*this.o.q>2000?1.5:this.o.q):1);if(!hd)this.q=q;
    const c=document.createElement('canvas');c.width=c.height=Math.ceil(D*q);
    const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(c.width/2,c.width/2);g.scale(q,q);const sA=Math.PI*2/n;
    this.segs.forEach((sg,i)=>{
      const v=this.o.view(sg),a0=-Math.PI/2+i*sA;
      const gr=g.createRadialGradient(0,0,R*.12,0,0,R);gr.addColorStop(0,shade(v.col,-.38));gr.addColorStop(.55,v.col);gr.addColorStop(1,shade(v.col,.2));
      g.beginPath();g.moveTo(0,0);g.arc(0,0,R,a0,a0+sA);g.closePath();g.fillStyle=gr;g.fill();
      g.lineWidth=Math.max(1,R*.006);g.strokeStyle='rgba(255,226,150,.55)';g.stroke();
    });
    const rr=R*this.o.ir,size=Math.min(sA*rr*.9,R*this.o.imax);
    g.textAlign='center';g.textBaseline='middle';
    this.segs.forEach((sg,i)=>{
      const v=this.o.view(sg),ac=-Math.PI/2+(i+.5)*sA;
      g.save();g.translate(Math.cos(ac)*rr,Math.sin(ac)*rr);g.rotate(ac+Math.PI/2);
      if(v.draw)v.draw(g,size*1.25);
      else{
        g.beginPath();g.arc(0,0,size*.55,0,7);g.fillStyle='rgba(255,247,226,.94)';g.fill();
        if(v.img){g.save();g.beginPath();g.arc(0,0,size*.55,0,7);g.clip();const h=size*1.05,w=h*v.img.naturalWidth/v.img.naturalHeight;g.drawImage(v.img,-w/2,-h*.52,w,h);g.restore()}
        else{g.font=`${size*.8}px ${EMOJI}`;g.fillStyle='#000';g.fillText(v.ico,0,size*.04)}
      }
      g.restore();
    });
    {const P=this.P,prr=R*P.rp,pr=Math.max(2,R*P.pr);
    for(let i=0;i<n;i++){   // picots : dômes chromés bien visibles, c'est eux qui poussent l'aiguille
      const a=-Math.PI/2+i*sA,x=Math.cos(a)*prr,y=Math.sin(a)*prr;
      g.beginPath();g.arc(x+pr*.28,y+pr*.38,pr*1.12,0,7);g.fillStyle='rgba(0,0,0,.5)';g.fill();
      g.beginPath();g.arc(x,y,pr*1.14,0,7);g.fillStyle='#232a3b';g.fill();
      const pg=g.createRadialGradient(x-pr*.35,y-pr*.4,pr*.05,x,y,pr);pg.addColorStop(0,'#ffffff');pg.addColorStop(.35,'#dfe5ee');pg.addColorStop(.75,'#8f99aa');pg.addColorStop(1,'#4b5463');
      g.beginPath();g.arc(x,y,pr,0,7);g.fillStyle=pg;g.fill();
      g.beginPath();g.arc(x-pr*.32,y-pr*.38,pr*.2,0,7);g.fillStyle='rgba(255,255,255,.9)';g.fill();
    }}
    const ir=g.createRadialGradient(0,0,R*.86,0,0,R);ir.addColorStop(0,'rgba(0,0,0,0)');ir.addColorStop(1,'rgba(0,0,0,.4)');
    g.beginPath();g.arc(0,0,R,0,7);g.fillStyle=ir;g.fill();
    if(hd){this.bmpHD=c;this.qHD=q}else this.bmp=c;
  }
  update(dt){
    this.zoom+=(this.zt-this.zoom)*(1-Math.exp(-dt*3));
    const a=this.anim;
    if(a&&a.coast){                                       // v3.131 : lancer au doigt, la roue continue sur sa lancée pendant que la physique se calcule
      a.w-=Math.sign(a.w)*1.4*dt;this.rot+=a.w/RAD*dt;this.speed=Math.abs(a.w/RAD);
      const k=Math.floor(mod(this.rot,360)/this.s);if(this.lastK!==null&&k!==this.lastK&&this.o.tick)this.o.tick(this.speed);this.lastK=k;return}
    if(a&&a.R)return this.playPhys(dt,a);                 // lancer physique : on rejoue la trajectoire calculée
    if(a)return this.updateLegacy(dt);                    // secours : ancienne animation scriptée
    this.speed=0;                                         // roue arrêtée : l'aiguille reste où la physique l'a laissée
  }
  playPhys(dt,a){
    const R=a.R;a.t+=dt;
    if(!a.z&&a.zoomAt&&a.t>=a.zoomAt){a.z=1;a.onZoom&&a.onZoom()}
    const N=R.n-1;let f=a.t/R.dt,end=false;if(f>=N){f=N;end=true}
    const i=Math.floor(f),u=f-i,j=i<N?i+1:i,r0=R.rot[i],r1=R.rot[j];
    this.rot=r0+(r1-r0)*u;if(a.off){this.rot+=a.off;a.off*=Math.exp(-dt*6)}this.th=R.d[i]+(R.d[j]-R.d[i])*u;this.speed=Math.abs(r1-r0)/R.dt;
    while(a.e<R.ev.length&&R.ev[a.e][0]<=a.t){    // sons : un clic à chaque choc picot/aiguille, un petit claquement quand elle se libère (roue lente)
      const e=R.ev[a.e++];if(this.o.tick){if(e[1]===0)this.o.tick(e[2]);else if(e[2]<150)this.o.tick(300)}
    }
    if(end){this.anim=null;this.rot=mod(R.rot[N],360);this.th=R.d[N];this.speed=0;a.done()}
  }
  updateLegacy(dt){
    const a=this.anim,prev=this.rot;
    if(a){
      a.t+=dt;if(a.i===0&&!a.z&&a.zoomAt&&a.t>=a.zoomAt){a.z=1;a.onZoom&&a.onZoom()}
      const ph=a.ph[a.i],u=Math.min(1,a.t/ph.d);
      this.rot=ph.f+(ph.to-ph.f)*ph.e(u);
      if(u>=1){a.i++;a.t=0;if(a.i>=a.ph.length){this.anim=null;this.rot=mod(this.rot,360);a.done()}else if(a.ph[a.i].on)a.ph[a.i].on()}
    }
    const sp=dt>0?Math.abs(this.rot-prev)/dt:0;this.speed=sp;
    if(!this.n)return;
    const L=mod(this.rot,360),k=Math.floor(L/this.s);   // sens anti-horaire : l'angle sous l'aiguille augmente
    if(this.lastK!==null&&k!==this.lastK&&sp>0&&this.o.tick)this.o.tick(sp);
    this.lastK=k;
    const d=(k+1)*this.s-L,target=d<this.w?(1-d/this.w):0;
    for(let i=0;i<2;i++){const h=dt/2,acc=1500*(target-this.fa)-36*this.fv;this.fv+=acc*h;this.fa+=this.fv*h}
    this.fa=clamp(this.fa,-.5,1.3);this.th=this.fa*.45;
  }
  draw(t){
    const g=this.g,S=this.S;if(!S)return;const Wc=this.Wc||S;g.clearRect(0,0,Wc,S);
    const c=S/2,R=this.R,z=this.zoom;
    g.save();g.translate(Math.round((Wc-S)/2),0);   // v3.168 : la roue est centrée dans une toile aussi large que l'écran : le zoom n'est plus rogné sur les côtés
    if(z>1.001){const k=Math.min(1,(z-1)/(this.Zmax-1)),px=c,py=c-R*.97,qy=c*.74;g.translate(px,py+(qy-py)*k);g.scale(z,z);g.translate(-px,-py)}
    // ombre portée
    const sh=g.createRadialGradient(c,c,R*1.05,c,c,R*1.32);sh.addColorStop(0,'rgba(0,0,0,.6)');sh.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=sh;g.beginPath();g.arc(c,c,R*1.32,0,7);g.fill();
    // jante chrome
    let rim;
    if(g.createConicGradient){
      rim=g.createConicGradient(-.6,c,c);
      ['#f4f6fa','#8e97a6','#e9edf3','#59627a','#f8fafc','#9aa3b2','#dfe4ec','#5d667a','#f4f6fa'].forEach((cl,i,a)=>rim.addColorStop(i/(a.length-1),cl));
    }else{rim=g.createRadialGradient(c,c,R,c,c,R*1.13);rim.addColorStop(0,'#c9d0dc');rim.addColorStop(.5,'#f4f6fa');rim.addColorStop(1,'#6b7486')}
    g.beginPath();g.arc(c,c,R*1.13,0,7);g.fillStyle=rim;g.fill();
    const bev=g.createRadialGradient(c,c,R*.99,c,c,R*1.13);bev.addColorStop(0,'rgba(0,0,0,.5)');bev.addColorStop(.25,'rgba(0,0,0,0)');bev.addColorStop(.85,'rgba(255,255,255,0)');bev.addColorStop(1,'rgba(0,0,0,.45)');
    g.beginPath();g.arc(c,c,R*1.13,0,7);g.fillStyle=bev;g.fill();
    g.beginPath();g.arc(c,c,R,0,7);g.fillStyle='#10152b';g.fill();
    if(this.bmp){const q=this.q;g.save();g.translate(c,c);g.rotate(-this.rot*Math.PI/180);g.drawImage(this.bmp,-this.bmp.width/(2*q),-this.bmp.height/(2*q),this.bmp.width/q,this.bmp.height/q);g.restore()}
    if(this.bmpHD&&z>1.25){const a=Math.min(1,(z-1.25)/.5),h=this.bmpHD,qh=this.qHD;g.save();g.globalAlpha=a;g.translate(c,c);g.rotate(-this.rot*Math.PI/180);g.drawImage(h,-h.width/(2*qh),-h.height/(2*qh),h.width/qh,h.height/qh);g.restore()}   // v3.128 : au zoom, icônes haute définition
    // reflets de lumière (fixes dans l'espace, la roue tourne dessous)
    if(PERF<2){g.save();g.beginPath();g.arc(c,c,R,0,7);g.clip();g.globalCompositeOperation='lighter';
    const la=t*.8,lx=c+Math.cos(la)*R*.55,ly=c+Math.sin(la)*R*.55;
    const gl=g.createRadialGradient(lx,ly,0,lx,ly,R*.75);gl.addColorStop(0,`rgba(255,244,220,${.12+.1*LV})`);gl.addColorStop(1,'rgba(255,244,220,0)');
    g.fillStyle=gl;g.fillRect(c-R,c-R,R*2,R*2);
    const hue=(t*40)%360,lx2=c+Math.cos(la+Math.PI)*R*.6,ly2=c+Math.sin(la+Math.PI)*R*.6;
    const gl2=g.createRadialGradient(lx2,ly2,0,lx2,ly2,R*.7);gl2.addColorStop(0,`hsla(${hue},100%,60%,${.07+.12*LV})`);gl2.addColorStop(1,'hsla(0,0%,0%,0)');
    g.fillStyle=gl2;g.fillRect(c-R,c-R,R*2,R*2);
    g.restore();}
    // chenillard sur la jante chromée
    if(this.o.bulbs){
      const B=48,mode=Math.floor(t/7)%3,rate=(10+22*LV)*(1+Math.min(1.5,(this.speed||0)/600)),head=(t*rate)%B;
      const posx=i=>c+Math.cos(-i/B*Math.PI*2-Math.PI/2)*R*1.065,posy=i=>c+Math.sin(-i/B*Math.PI*2-Math.PI/2)*R*1.065;
      const Ia=[];
      for(let i=0;i<B;i++){
        let I=0;
        if(mode===0){for(let h=0;h<3;h++)I=Math.max(I,Math.max(0,1-mod(head+h*B/3-i,B)/9))}
        else if(mode===1){I=Math.max(0,1-mod(i<B/2?head-i:i-head,B)/9)}
        else{I=((i+Math.floor(t*rate/5))%2===0)?1:0}
        Ia.push(.07+.93*Math.pow(I,1.25));
      }
      for(let i=0;i<B;i++){g.fillStyle='#1c2231';g.beginPath();g.arc(posx(i),posy(i),R*.027,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=R*.006;g.stroke()}
      g.globalCompositeOperation='lighter';
      for(let i=0;i<B;i++){
        const x=posx(i),y=posy(i),I=Ia[i],col=BCl[(Math.floor(i/6)+Math.floor(t*.5))%4];
        g.fillStyle=col;if(PERF<1){g.globalAlpha=.2*I;g.beginPath();g.arc(x,y,R*.075,0,7);g.fill()}
        g.globalAlpha=.38*I;g.beginPath();g.arc(x,y,R*.042,0,7);g.fill();
        g.globalAlpha=.25+.75*I;g.beginPath();g.arc(x,y,R*.02,0,7);g.fill();
        g.fillStyle='#fff';g.globalAlpha=.85*I;g.beginPath();g.arc(x-R*.005,y-R*.005,R*.0075,0,7);g.fill();
      }
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
    }
    // moyeu chromé
    const hr=R*.14,hg=g.createRadialGradient(c-hr*.35,c-hr*.35,hr*.05,c,c,hr);
    hg.addColorStop(0,'#ffffff');hg.addColorStop(.5,'#9aa3b2');hg.addColorStop(1,'#3f4757');
    g.beginPath();g.arc(c,c,hr,0,7);g.fillStyle=hg;g.fill();g.lineWidth=R*.01;g.strokeStyle='rgba(0,0,0,.55)';g.stroke();
    g.fillStyle=metal(g,hr*1.2,0);star(g,c,c+hr*.04,hr*.62);
    // languette (aiguille)
    g.save();g.translate(c,c-R*this.P.Rp);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=R*.03;g.shadowOffsetY=R*.015;g.rotate(this.th);
    const L=R*this.P.L,W=R*.098,rt=R*this.P.rt;
    g.beginPath();g.moveTo(-W/2,0);g.lineTo(W/2,0);g.lineTo(rt,L);g.arc(0,L,rt,0,Math.PI,false);g.lineTo(-W/2,0);g.closePath();
    const pg=g.createLinearGradient(-W/2,0,W/2,0);pg.addColorStop(0,'#e84a5a');pg.addColorStop(.45,'#b30d28');pg.addColorStop(1,'#5e0716');
    g.fillStyle=pg;g.fill();g.shadowColor='transparent';g.lineWidth=R*.012;g.strokeStyle='#e8c25a';g.stroke();
    const pv=g.createRadialGradient(-R*.01,-R*.01,0,0,0,R*.05);pv.addColorStop(0,'#fff');pv.addColorStop(1,'#7d8696');
    g.beginPath();g.arc(0,0,R*.041,0,7);g.fillStyle=pv;g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=R*.008;g.stroke();
    g.restore();
    g.restore();
  }
  // Lance la roue (sens ANTI-HORAIRE) pour qu'elle s'arrête sur le segment T déjà tiré au sort
  // Prépare le lancer : trouve la force de lancement pour que la physique s'arrête sur la case T (tirée au sort avant).
  // Se calcule en arrière-plan, par petites tranches, pendant que le Père Noël prend son élan.
  plan(T,opt={}){return this._plan(T,opt).catch(()=>null)}
  async _plan(T,opt){
    const n=this.n,s=this.s,P=this.P;if(!n)return null;
    const dc=this.dc(),gapW=s-2*dc;if(gapW<2)return null;
    const rot0=this.rot,d0=this.th,dur=opt.dur||6,tol=Math.max(.5,gapW*.12);
    const dist=w=>physSim(n,rot0,d0,w,P,false).rot-rot0;
    if(!this.tab||this.tab.key!==n+'|'+P.mu){          // table « vitesse de lancement -> distance, durée » (une seule fois par roue)
      const tab=[],r0=s*.5;
      for(let w=3,q=0;w<19;w*=1.25,q++){const r=physSim(n,r0,0,w,P,false);tab.push({w,dist:r.rot-r0,dur:r.t});if(q%2)await nap()}
      this.tab={key:n+'|'+P.mu,tab};
    }
    const tab=this.tab.tab;
    let recul=Math.random()<.38;
    for(let att=0;att<7;att++){
      const Dt=dur*(.92+.16*Math.random());
      let wd=tab[tab.length-1].w,Fd=tab[tab.length-1].dist;                       // vitesse qui donne la durée voulue
      for(let i=1;i<tab.length;i++)if(tab[i].dur>=Dt){const a=tab[i-1],b=tab[i],u=(Dt-a.dur)/Math.max(1e-6,b.dur-a.dur);wd=a.w+(b.w-a.w)*u;Fd=a.dist+(b.dist-a.dist)*u;break}
      const alpha=recul?T*s+(s-dc)-1.2:T*s+dc+gapW*(.1+.8*Math.random()),base=mod(alpha-rot0,360);   // « recul » : on vise la fin de la case          // position d'arrêt visée, dans la case T
      let A=base+360*Math.round((Fd-base)/360);if(A<360)A+=360;
      let lo=wd*.88,hi=wd*1.12;
      for(let k=0;k<8&&dist(lo)>A;k++){lo*=.88}
      await nap();
      for(let k=0;k<8&&dist(hi)<A;k++){hi*=1.12}
      await nap();
      let m=(lo+hi)/2;
      for(let it=0;it<18;it++){
        m=(lo+hi)/2;const F=dist(m);if(Math.abs(F-A)<tol)break;
        if(F<A)lo=m;else hi=m;
        if(it%3===2)await nap();
      }
      if(recul){const m2=await this._recul(rot0,m,T,dist);if(m2)m=m2;else recul=false}
      const r=physSim(n,rot0,d0,m,P,true),fin=mod(r.rot,360),pos=fin-T*s;
      const okDur=att<4?(r.t>dur*.8&&r.t<dur*1.3):(r.t>dur*.6&&r.t<dur*1.6);
      if(recul){let mx=-1e9,back=0;for(let i=0;i<r.R.n;i+=8){if(r.R.rot[i]>mx)mx=r.R.rot[i];back=Math.max(back,mx-r.R.rot[i])}if(back<.8)recul=false}   // le recul doit être visible
      if(pos>dc&&pos<s-dc&&okDur&&(!recul||att>=0))return{R:r.R,w0:m};                 // arrêt dans la bonne case, durée correcte
      await nap();
    }
    return null;
  }
  // Cherche, juste au-dessus d'une force qui arrête la roue près du picot suivant, les forces où elle cale sur ce picot puis RECULE.
  async _recul(rot0,wA,T,dist){
    const s=this.s,dc=this.dc(),cand=[],F0=dist(wA);let Fmax=F0;
    for(let j=1;j<=50;j++){
      const w=wA+j*.0012,F=dist(w);
      if(F>F0+s*1.4)break;                             // le picot suivant est franchi : fin de la plage
      const pos=mod(rot0+F,360)-T*s;
      if(F>Fmax)Fmax=F;
      else if(F<Fmax-.15&&pos>dc&&pos<s-dc)cand.push(w);   // la position d'arrêt recule quand la force augmente : branche « recul »
      if(j%5===0)await nap();
    }
    for(let i=cand.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),t=cand[i];cand[i]=cand[j];cand[j]=t}
    return cand.slice(0,6);
  }
  // amplitude du plus grand recul (°) d'une trajectoire enregistrée
  static recul(R){let mx=-1e9,back=0;for(let i=0;i<R.n;i+=8){if(R.rot[i]>mx)mx=R.rot[i];back=Math.max(back,mx-R.rot[i])}return back}
  async _plan(T,opt){
    const n=this.n,s=this.s,P=opt.flick?{...this.P,push:0}:this.P;if(!n)return null;   // v3.131 : lancer au doigt = la roue part déjà à pleine vitesse (push:0)
    const dir=opt.dir<0?-1:1;if(dir<0)T=n-1-T;          // roue lancée dans le sens horaire : on calcule dans un miroir (la physique est symétrique)
    const dc=this.dc(),gapW=s-2*dc;if(gapW<2)return null;
    const rot0=dir*(opt.rot0!==undefined?opt.rot0:this.rot),d0=dir*(opt.d0!==undefined?opt.d0:this.th),dur=opt.dur||6,tol=Math.max(.5,gapW*.12);
    const flip=R=>dir<0?{dt:R.dt,n:R.n,rot:R.rot.map(x=>-x),d:R.d.map(x=>-x),ev:R.ev}:R;
    const dist=w=>physSim(n,rot0,d0,w,P,false).rot-rot0;
    if(!opt.flick&&(!this.tab||this.tab.key!==n+'|'+P.mu)){          // table « vitesse de lancement -> distance, durée » (une seule fois par roue)
      const tab=[],r0=s*.5;
      for(let w=3,q=0;w<19;w*=1.25,q++){const r=physSim(n,r0,0,w,P,false);tab.push({w,dist:r.rot-r0,dur:r.t});if(q%2)await nap()}
      this.tab={key:n+'|'+P.mu,tab};
    }
    const tab=opt.flick?null:this.tab.tab;
    const Fflick=opt.flick?dist(opt.w):0;
    let recul=Math.random()<.38;                       // environ un lancer sur trois se termine par un recul de la roue
    for(let att=0;att<8;att++){
      const Dt=dur*(.92+.16*Math.random());
      let wd=opt.flick?opt.w:tab[tab.length-1].w,Fd=opt.flick?Fflick:tab[tab.length-1].dist;                       // vitesse qui donne la durée voulue
      if(!opt.flick)for(let i=1;i<tab.length;i++)if(tab[i].dur>=Dt){const a=tab[i-1],b=tab[i],u=(Dt-a.dur)/Math.max(1e-6,b.dur-a.dur);wd=a.w+(b.w-a.w)*u;Fd=a.dist+(b.dist-a.dist)*u;break}
      const alpha=recul?T*s+(s-dc)-1.2:T*s+dc+gapW*(.1+.8*Math.random()),base=mod(alpha-rot0,360);   // « recul » : on vise la fin de la case
      let A=base+360*Math.round((Fd-base)/360);if(A<360)A+=360;
      let lo=wd*.88,hi=wd*1.12;
      for(let k=0;k<8&&dist(lo)>A;k++){lo*=.88}
      await nap();
      for(let k=0;k<8&&dist(hi)<A;k++){hi*=1.12}
      await nap();
      let m=(lo+hi)/2;
      for(let it=0;it<18;it++){
        m=(lo+hi)/2;const F=dist(m);if(Math.abs(F-A)<tol)break;
        if(F<A)lo=m;else hi=m;
        if(it%3===2)await nap();
      }
      const okDur=r=>opt.flick?r.t>1.2:att<5?(r.t>dur*.8&&r.t<dur*1.3):(r.t>dur*.6&&r.t<dur*1.6);
      const okW=w=>!opt.flick||Math.abs(w-opt.w)<=opt.w*.18;       // lancer au doigt : la vitesse de départ reste à moins de 18 % de celle du geste
      const okPos=r=>{const pos=mod(r.rot,360)-T*s;return pos>dc+.8&&pos<s-dc-.8&&Math.abs(r.d)<.03};   // v3.130 : l'aiguille doit être LIBRE (droite) à l'arrêt, pas appuyée contre un picot
      if(recul){                                       // on retient une force qui donne un recul visible (2 à 7°)
        for(const w of await this._recul(rot0,m,T,dist)){
          const r=physSim(n,rot0,d0,w,P,true),b=Roue.recul(r.R);
          if(okW(w)&&okPos(r)&&okDur(r)&&b>=2&&b<=7)return{R:flip(r.R),w0:w,recul:b};
          await nap();
        }
        recul=false;continue;                          // pas de recul trouvé pour ce tirage : on passe à une fin sans recul
      }
      const r=physSim(n,rot0,d0,m,P,true);
      if(okW(m)&&okPos(r)&&okDur(r)&&(Roue.recul(r.R)<1.2||att>=5))return{R:flip(r.R),w0:m,recul:0};
      await nap();
    }
    return null;
  }
  // v3.131 : le doigt fait tourner la roue (d = degrés, + = anti-horaire)
  drag(d){
    this.anim=null;this.rot=mod(this.rot+d,360);this.th=0;this.speed=0;
    const k=Math.floor(this.rot/this.s);if(this.lastK!==null&&k!==this.lastK&&this.o.tick)this.o.tick(Math.min(400,Math.abs(d)*40+60));this.lastK=k;
  }
  // v3.131 : lancer au doigt. w = vitesse du geste (rad/s, + anti-horaire, − horaire). La case T est tirée avant ; la vitesse est celle du doigt (à ±12 % près pour tomber dans la case).
  flick(T,w,opt={}){
    return new Promise(async res=>{
      const t0=performance.now(),dir=w<0?-1:1,mag=Math.min(18,Math.max(5,Math.abs(w))),L=.35;
      this.th=0;this.rot=mod(this.rot,360);
      const rotPred=this.rot+dir*(mag*L-.5*1.4*L*L);
      this.anim={coast:true,w:dir*mag};this.lastK=null;
      let pl=null;
      for(const f of [1,1.05,.95,1.1,.9,1.15]){if(pl)break;pl=await this.plan(T,{flick:true,dir,w:Math.min(19,mag*f),rot0:rotPred,d0:0})}
      const el=(performance.now()-t0)/1000;
      if(!pl||!pl.R){this.anim=null;this.spinLegacy(T,opt).then(res);return}
      if(el<L)await new Promise(r=>setTimeout(r,(L-el)*1000));
      const t=Math.max(0,(performance.now()-t0)/1000-L),R=pl.R,ii=Math.min(R.n-1,Math.round(t/R.dt));
      this.anim={R,t,e:0,done:()=>res(T),zoomAt:opt.zoomAt||0,onZoom:opt.onZoom,z:0,off:this.rot-R.rot[ii]};
    });
  }
  spin(T,opt={}){
    return new Promise(res=>{
      const go=pl=>{
        if(pl&&pl.R){this.anim={R:pl.R,t:0,e:0,done:()=>res(T),zoomAt:opt.zoomAt||0,onZoom:opt.onZoom,z:0};return}
        this.spinLegacy(T,opt).then(res);              // secours si le calcul physique n'a pas abouti
      };
      const pp=opt.plan||this.plan(T,opt);
      if(pp&&typeof pp.then==='function')pp.then(go,()=>go(null));else go(pp);
    });
  }
  spinLegacy(T,opt={}){
    return new Promise(res=>{
      const s=this.s,w=this.w,rot0=this.rot,dur=opt.dur||6,turns=opt.turns||5;
      const q=Math.random();let m=q<.45?'A':q<.75?'B':'N';if(this.n<3)m='N';
      const dcL=this.dc(),lo=T*s+dcL+.8,hi=(T+1)*s-dcL-.8,Lf=lo+(hi-lo)*Math.random(),e=w*(.25+.3*Math.random());
      let Lm=Lf;if(m==='A')Lm=T*s-e;else if(m==='B')Lm=(T+1)*s-e;
      const need=mod(Lm-rot0,360),rotMain=rot0+360*(turns+rnd(2))+need;
      const ph=[{f:rot0,to:rotMain,d:dur,e:easeOut}];
      if(m==='A'){ph.push({f:rotMain,to:rotMain,d:.6,e:lin});ph.push({f:rotMain,to:rotMain+(Lf-Lm),d:2.2,e:easeIO})}
      if(m==='B'){
        const Lb=lo+(hi-lo)*.5;
        ph.push({f:rotMain,to:rotMain,d:.7,e:lin});
        ph.push({f:rotMain,to:rotMain-(Lm-Lb),d:1,e:easeSoft,on:()=>{if(this.o.tick)this.o.tick(40)}});
      }
      this.anim={ph,i:0,t:0,done:()=>res(T),zoomAt:opt.zoomAt||0,onZoom:opt.onZoom};
    });
  }
}

/* v3.89 : la musique démarre dès l'ouverture (dans l'application, la lecture automatique est autorisée ; dans un navigateur elle part au 1er toucher) */
/* v3.139 : plus de démarrage automatique : la musique part au 1er toucher de l'intro, quand le titre apparaît */

/* v3.91 : petit clic sur tous les boutons et sur le choix des avatars */
document.addEventListener('pointerdown',e=>{try{const t=e.target&&e.target.closest&&e.target.closest('button,.btn,.avb');if(t&&AE.p)AE.p('click',1,.45)}catch(_){}},true);
