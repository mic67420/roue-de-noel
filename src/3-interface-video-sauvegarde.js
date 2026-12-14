
/* ============ FIN DE PARTIE ============ */
async function showFinal(){
  busy=true;S.phase='end';S.current=-1;save();hud();
  AE.fanfare();if(AE.p){AE.p('applause',1,.8,.4);AE.p('cheer_kids',1,.8,.2);AE.p('fireworks',1,.7,.6);AE.p('fireworks',1.1,.6,1.6);AE.p('hohoho',1,.9,1.2);AE.p('sleigh_bells',1,.7,.8)}confetti(200);
  finalTimer=setInterval(()=>confetti(45,{burst:false}),1500);
  const el=ov(`<h1>🎉 Fin de la partie ! 🎉</h1>
    <div class="finWrap"><div class="rows">${recapRows()}</div>
    </div>
    <div class="btnRow"><button class="btn g" id="fUndo">↩️ Annuler le dernier lancer</button><button class="btn r" id="fNew">🆕 Nouvelle partie</button></div>`,'final');
  el.querySelector('#fUndo').onclick=()=>undo(true);
  el.querySelector('#fNew').onclick=()=>askNew();
}
function stopFinal(){if(finalTimer){clearInterval(finalTimer);finalTimer=null}}

/* ============ BOUTONS ============ */
function undo(force){
  if(!force&&(busy||!H.length))return;
  if(!H.length)return;
  stopFinal();clearUI();
  S=JSON.parse(H.pop());S.phase='bigReady';busy=false;
  big.zoom=big.zt=1;big.setSegs(S.layout);save();hud();AE.swap();toast('↩️ Dernier lancer annulé');
}
$('bUndo').onclick=()=>undo(false);
$('bRecap').onclick=()=>{
  if(busy)return;
  const m=modal(`<h2>📋 Récapitulatif</h2><div class="rows">${recapRows()}</div><div class="sub s">🔒 = cadeau protégé</div><button class="btn" id="rClose">Fermer</button>`);
  m.querySelector('#rClose').onclick=()=>m.remove();
};
$('bSon').onclick=volPanel;
$('bNew').onclick=()=>{if(!busy)askNew()};
$('bEnd').onclick=()=>{
  if(busy||!S)return;
  const m=modal(`<h2>🏁 Terminer la partie ?</h2><div class="sub s">On affiche le récapitulatif final.</div><div class="btnRow"><button class="btn r" id="eYes">Oui, terminer</button><button class="btn g" id="eNo">Non, continuer</button></div>`);
  m.querySelector('#eNo').onclick=()=>m.remove();
  m.querySelector('#eYes').onclick=()=>{m.remove();clearUI();showFinal()};
};
function volPanel(){
  const m=modal(`<div class="panel"><h2>🔊 Son</h2>
    <div class="vrow">Effets<input type="range" id="vFx" min="0" max="100" value="${Math.round(AE.vol.fx*100)}"></div>
    <div class="vrow">Musique<input type="range" id="vMu" min="0" max="100" value="${Math.round(AE.vol.mus*100)}"></div>
    <div class="btnRow"><button class="btn" id="vMute"></button><button class="btn" id="vPlay">⏯️ Pause / Lecture</button></div>
    <div class="btnRow"><button class="btn g" id="vPerf"></button></div>
    <div class="btnRow"><button class="btn r" id="vClose">Fermer</button></div></div>`);
  const pf=()=>{const c=store.get(PERFKEY)||{mode:'auto'};m.querySelector('#vPerf').textContent='⚡ Fluidité : '+(c.mode==='auto'?'Auto (niveau '+PERF+')':c.mode===0?'Qualité max':c.mode===1?'Moyenne':'Légère')};pf();
  m.querySelector('#vPerf').onclick=()=>{const c=store.get(PERFKEY)||{mode:'auto'},o=['auto',0,1,2],n=o[(o.indexOf(c.mode)+1)%4];setPerf(n==='auto'?0:n,n==='auto');pf()};
  const mu=()=>m.querySelector('#vMute').textContent=AE.vol.mute?'🔇 Son coupé':'🔊 Son activé';mu();
  m.querySelector('#vFx').oninput=e=>AE.set('fx',e.target.value/100);
  m.querySelector('#vMu').oninput=e=>AE.set('mus',e.target.value/100);
  m.querySelector('#vMute').onclick=()=>{AE.set('mute',!AE.vol.mute);mu();hud()};
  m.querySelector('#vPlay').onclick=()=>{if(AE.hasMusic())AE.toggleMusic()};
  m.querySelector('#vClose').onclick=()=>{m.remove();hud()};
}
function askNew(){
  const m=modal(`<h2>Nouvelle partie ?</h2><div class="sub s">La partie en cours sera effacée.</div><div class="btnRow"><button class="btn r" id="nYes">Oui, tout effacer</button><button class="btn g" id="nNo">Non, continuer</button></div>`);
  m.querySelector('#nNo').onclick=()=>m.remove();
  m.querySelector('#nYes').onclick=()=>{m.remove();stopFinal();clearUI();store.del(KEY);saved=null;S=null;H=[];busy=false;showSettings()};
}

/* ============ REGLAGES ============ */
function showSettings(){
  showScreen('settings');
  const el=$('settings');
  const draw=()=>{
    el.innerHTML=`<div class="panel"><h2>Réglages de la partie</h2>
      ${installEv&&!isStandalone()?'<div class="btnRow"><button class="btn r" id="sInstall">📲 Installer l’application</button></div>':''}${(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!isStandalone())?'<div class="sub s">📲 iPhone : touche Partager, puis « Sur l’écran d’accueil »</div>':''}
      <div class="btnRow"><button class="btn" id="sGo">🎄 Lancer la partie</button></div>
      <div class="btnRow"><button class="btn g" id="sMJ">🎮 Tester les mini-jeux</button><button class="btn g" id="sMaj">🔄 Mettre à jour</button></div></div>`;
  };
  draw();
  el.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='sInstall'){if(installEv){installEv.prompt();installEv.userChoice.finally(()=>{installEv=null;draw()})}return}
    if(b.id==='sMJ'){mjMenu();return}
    if(b.id==='sMaj'){b.textContent='⏳ Recherche…';majVerifier(true).then(r=>{if(r==='aucune'){b.textContent='✅ Déjà à jour (v'+VERSION+')'}else if(r==='erreur'){b.textContent='⚠️ Pas de connexion'}});return}
    if(b.id==='sGo')pickAvatars()
  };
}
function applyAv(arr){
  PLAYERS.forEach((p,i)=>{p.avId=(arr&&arr[i]&&AVATARS.includes(arr[i]))?arr[i]:null;if(p.avId)avEntry(p.avId)});
  try{if(small&&small.build)small.build()}catch(e){}
}
/* ---- Choix des avatars (v3.41) : chaque joueur touche l'avatar qu'il veut, un même avatar ne peut pas être pris deux fois ---- */
function pickAvatars(){
  showScreen('avPick');
  const el=$('avPick'),chosen=[];
  const draw=()=>{
    const me=Math.min(chosen.length,PLAYERS.length-1);
    const row=PLAYERS.map((p,i)=>`<div class="pk${i===chosen.length?' on':''}" style="--c:${p.col}"><div class="pa">${chosen[i]?avHtml(chosen[i]):'<span class="qm">?</span>'}</div><div>${p.name}</div></div>`).join('');
    const grid=AVATARS.map(id=>{const own=chosen.indexOf(id);return`<button class="avb${own>=0?' used':''}" data-id="${id}"${own>=0?` style="--c:${PLAYERS[own].col}" disabled`:''}>${avHtml(id)}</button>`}).join('');
    const done=chosen.length>=PLAYERS.length;
    el.innerHTML=`<div class="avTitle" style="--c:${PLAYERS[me].col}">${done?'C’est parti !':PLAYERS[me].name+', choisis ton avatar !'}</div><div class="pkRow">${row}</div><div class="avGrid">${grid}</div><div class="btnRow">${chosen.length&&!done?'<button class="btn g sm2" id="avBack">⬅ Revenir au joueur précédent</button>':''}<button class="btn sm2" id="avCancel">↩ Réglages</button></div>`;
  };
  draw();
  el.onclick=e=>{
    const b=e.target.closest('button');if(!b||chosen.length>=PLAYERS.length)return;
    if(b.id==='avBack'){chosen.pop();draw();return}
    if(b.id==='avCancel'){showSettings();return}
    if(b.dataset.id&&!chosen.includes(b.dataset.id)){
      chosen.push(b.dataset.id);AE.pop(chosen.length);draw();
      if(chosen.length>=PLAYERS.length)setTimeout(()=>{applyAv(chosen);startNew(chosen)},900);
    }
  };
}
function startNew(avs){
  S=newState();S.av=avs||[];H=[];busy=false;save();showScreen('game');hud();
}
function resume(){
  S=saved.S;H=saved.H||[];busy=false;applyAv(S.av);
  if(['smallSpin'].includes(S.phase))S.phase='smallReady';
  if(['bigSpin','resolve'].includes(S.phase))S.phase='bigReady';
  if(S.phase==='bigReady'&&S.current<0)S.phase='smallReady';
  showScreen('game');hud();
  if(S.phase==='end')setTimeout(showFinal,600);
}

/* ============ INTRO ============ */
let introState='wait',introTimers=[];
const introAt=(ms,fn)=>introTimers.push(setTimeout(fn,ms));
function buildIntro(){
  $('introNames').innerHTML=PLAYERS.map(p=>`<div class="nm" style="--c:${p.col}"><i>${p.av}</i>${p.name}</div>`).join('');
  $('introTitle').innerHTML=[...'La Roue de Noël'].map((ch,i)=>`<span style="animation-delay:${(i*.09).toFixed(2)}s">${ch===' '?'&nbsp;':ch}</span>`).join('');
}
function runIntro(){
  introState='run';$('introHint').classList.add('off');bgT=0;AE.twinkle();
  introAt(3200,()=>{$('introTitle').classList.add('on');AE.fanfare();AE.p&&AE.p('hohoho',1,.9,.3);AE.p&&AE.p('sleigh_bells',1,.6);confetti(90,{x:BW/2,y:BH*.3})});
  introAt(6400,()=>document.querySelectorAll('#introNames .nm').forEach((e,i)=>introTimers.push(setTimeout(()=>{e.classList.add('on');AE.pop(i)},i*600))));
  introAt(10000,()=>document.querySelectorAll('#introRules li').forEach((e,i)=>introTimers.push(setTimeout(()=>e.classList.add('on'),i*700))));
  introAt(13200,introEnd);
}
function introEnd(){
  introTimers.forEach(clearTimeout);introTimers=[];introState='done';
  $('introTitle').classList.add('on');
  document.querySelectorAll('#introNames .nm').forEach(e=>{e.classList.add('on');e.style.opacity=1});
  document.querySelectorAll('#introRules li').forEach(e=>{e.classList.add('on');e.style.opacity=1});
  const cta=$('introCta');
  if(saved){
    cta.innerHTML=`<button class="btn g" id="cResume">▶️ Reprendre la partie</button><button class="btn" id="cNew">🆕 Nouvelle partie</button>`;
    cta.classList.add('on','two');
    $('cResume').onclick=resume;$('cNew').onclick=()=>showSettings();
  }else{
    cta.textContent='Appuie pour commencer';cta.classList.add('on');
  }
}
$('intro').addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;
  if(introState==='wait')runIntro();
  else if(introState==='run')introEnd();
  else if(introState==='done'&&!saved)showSettings();
});


/* ============ QUALITÉ / FLUIDITÉ ============ */
function setPerf(lv,auto){
  PERF=lv;PERFAUTO=!!auto;store.set(PERFKEY,{mode:auto?'auto':lv,lv,ver:VERSION});
  sizeCanvases();bgT=Math.max(bgT,99);
  if(big){big.S=0;small.S=0;if($('game').classList.contains('on')&&S)requestAnimationFrame(layoutWheels)}
}


/* ============ APPLICATION INSTALLABLE (PWA) ============ */
let installEv=null,wakeLock=null;
const IN_APP=/RoueNoelApp/.test(navigator.userAgent);
const isStandalone=()=>IN_APP||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true||(window.matchMedia&&window.matchMedia('(display-mode: fullscreen)').matches);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e});
window.addEventListener('appinstalled',()=>{installEv=null;try{toast('✅ Application installée')}catch(e){}});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}   // fonctionnement hors ligne
/* ---- mise à jour sans fermer l'application ----
   On lit sw.js (petit fichier) directement sur internet : son numéro de cache = la dernière version publiée. */
const majNum=v=>v.split('.').map(Number);
const majPlusRecent=(a,b)=>{const x=majNum(a),y=majNum(b);for(let i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0)}return false};
let majBandeauEl=null;
function majAppliquer(nv){
  if(majAppliquer.enCours)return;majAppliquer.enCours=true;
  // écran de mise à jour bien visible : on télécharge la nouvelle version complète AVANT de recharger (sans limite de temps)
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;z-index:999999;background:rgba(8,14,46,.94);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 5vh Georgia,serif;text-align:center;gap:2vh';
  d.innerHTML='<div style="font-size:9vh">🔄</div><div>Mise à jour'+(nv?' vers la v'+nv:'')+'…</div><div style="font-size:3vh;font-weight:400">Ne ferme pas, ça prend quelques secondes</div>';
  document.body.appendChild(d);
  const fin=()=>setTimeout(()=>location.reload(),300);
  (async()=>{
    try{
      const rep=await fetch('index.html?maj='+Date.now(),{cache:'reload'});
      if(rep&&rep.ok&&window.caches){
        const urls=[new URL('index.html',location.href).href,new URL('./',location.href).href,location.href.split('#')[0]];
        for(const k of await caches.keys()){if(!k.startsWith('roue-noel-cache-'))continue;const c=await caches.open(k);for(const u of urls)await c.put(new Request(u),rep.clone())}
      }
    }catch(e){}
    try{if(navigator.serviceWorker){const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}}catch(e){}
    fin();
  })();
  setTimeout(fin,120000);   // sécurité : on recharge quand même au bout de 2 minutes
}
function majBandeau(nv){
  if(majBandeauEl||MJ.active)return;
  const d=document.createElement('div');majBandeauEl=d;
  d.style.cssText='position:fixed;left:50%;bottom:2.5vh;transform:translateX(-50%);z-index:99998;background:#c8102e;color:#fff;font:700 3vh Georgia,serif;padding:1.4vh 3vh;border-radius:4vh;border:.4vh solid #fff;box-shadow:0 0 3vh rgba(255,255,255,.6);cursor:pointer;text-align:center';
  d.textContent='🔄 Nouvelle version v'+nv+' : touche ici pour mettre à jour';
  d.onclick=()=>majAppliquer(nv);document.body.appendChild(d);
}
async function majVerifier(force){
  try{
    const r=await fetch('sw.js?maj='+Date.now(),{cache:'no-store'});if(!r.ok)return'erreur';
    const m=(await r.text()).match(/cache-v([\d.]+)/);if(!m)return'erreur';
    if(majPlusRecent(m[1],VERSION)){
      let dejaEssaye=false;try{dejaEssaye=sessionStorage.getItem('majTent')===m[1]}catch(e){}
      // au démarrage (force==='demarrage') : mise à jour automatique, une seule tentative par version (sinon bandeau)
      if(force===true||(force==='demarrage'&&!dejaEssaye)){try{sessionStorage.setItem('majTent',m[1])}catch(e){}majAppliquer(m[1])}else majBandeau(m[1]);
      return'nouvelle'}
    return'aucune';
  }catch(e){return'erreur'}
}
if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){
  majVerifier('demarrage');   // à CHAQUE démarrage : on vérifie tout de suite et on se met à jour tout seul
  setTimeout(()=>majVerifier(false),6000);
  setInterval(()=>majVerifier(false),120000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')majVerifier(false)});
}
async function keepAwake(){try{if('wakeLock' in navigator&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}}catch(e){}}  // l'écran ne s'éteint pas pendant la partie
document.addEventListener('pointerdown',keepAwake,{capture:true,passive:true});
// Plein écran automatique (utile quand le jeu est ouvert dans Chrome et non en application) + verrouillage en paysage
let fsTried=false;
function goFull(){
  if(fsTried||isStandalone()||document.fullscreenElement)return;fsTried=true;
  const el=document.documentElement;
  try{if(el.requestFullscreen){el.requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}}catch(e){}
}
['pointerup','touchend','click'].forEach(ev=>document.addEventListener(ev,goFull,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')keepAwake()});

/* ============ BOUCLE PRINCIPALE ============ */
let last=performance.now();
let pfN=0,pfSum=0,pfWait=0;
function perfWatch(raw){   // mode auto : si le jeu tourne sous ~35 images/s pendant la partie, on passe au niveau de qualité inférieur

  if(!PERFAUTO)return;
  if(!S||!$('game').classList.contains('on')||PERF>=2||document.hidden){pfN=0;pfSum=0;pfWait=0;return}
  if(raw>1||raw<=0)return;                                          // onglet endormi ou pause : on ignore
  pfWait+=raw;if(pfWait<4)return;                                   // 4 s de chauffe (vidéo, calcul de la roue)
  pfN++;pfSum+=Math.min(raw,.2);
  if(pfN>=60||(pfSum>=3&&pfN>=6)){const avg=pfSum/pfN;pfN=0;pfSum=0;if(avg>.029){setPerf(PERF+1,true);pfWait=0;toast(PERF===1?'⚡ Qualité réduite pour plus de fluidité':'⚡ Qualité réduite au minimum pour plus de fluidité')}}
}
function loop(now){
  const raw=(now-last)/1000;perfWatch(raw);
  const dt=Math.min(.05,raw);last=now;time+=dt;
  if(MJ.active){fxStep(dt);requestAnimationFrame(loop);return}      // pendant un mini-jeu, le décor de la roue est mis en pause (plus de fluidité)
  lvStep(dt);
  drawBg(dt);
  if(S&&$('game').classList.contains('on')){big.update(dt);big.draw(time);small.update(dt);small.draw(time)}
  fxStep(dt);
  requestAnimationFrame(loop);
}
function onResize(){
  setVars();sizeCanvases();
  if($('game').classList.contains('on')&&S){big.S=0;small.S=0;requestAnimationFrame(layoutWheels)}
}
window.addEventListener('resize',onResize);
window.addEventListener('orientationchange',()=>setTimeout(onResize,250));

function init(){
  setVars();sizeCanvases();
  big=new Roue($('cvBig'),{rf:.385,ir:.8,imax:.145,q:2,hd:true,bulbs:true,hub:'⭐',view:segView,tick:s=>AE.tick(s)});
  small=new Roue($('cvSmall'),{rf:.40,ir:.62,imax:.46,q:2,bulbs:false,hub:'🎄',view:playerView,tick:s=>AE.tick(s*.8),phys:{mu:2.3}});
  small.setSegs(PLAYERS);
  saved=loadSave();
  if(saved)applyAv(saved.S.av);
  ICON.load(()=>{if(big)big.build()});   // icônes de la roue (images intégrées)
  buildIntro();
  requestAnimationFrame(loop);
}
init();
})();
</script>
</body>
</html>
