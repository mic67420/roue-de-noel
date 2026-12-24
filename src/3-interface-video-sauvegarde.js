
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
      <div class="btnRow"><button class="btn g" id="sTest">🧪 Tester un élément (dé, roue, écrans…)</button></div>
      <div class="btnRow"><button class="btn g" id="sMJ">🎮 Tester les mini-jeux</button><button class="btn g" id="sMaj">🔄 Mettre à jour</button></div></div>`;
  };
  draw();
  el.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='sInstall'){if(installEv){installEv.prompt();installEv.userChoice.finally(()=>{installEv=null;draw()})}return}
    if(b.id==='sTest'){testMenu();return}
    if(b.id==='sMJ'){mjMenu();return}
    if(b.id==='sMaj'){b.textContent='⏳ Recherche…';majVerifier(true).then(r=>{if(r==='aucune'){b.textContent='✅ Déjà à jour (v'+VERSION+')'}else if(r==='erreur'){b.textContent='⚠️ Pas de connexion'}});return}
    if(b.id==='sGo')pickAvatars()
  };
}
/* ---- v3.165 : tester chaque élément séparément, sans lancer de partie (rien n'est sauvegardé, la partie en cours n'est pas touchée) ---- */
function testStart(kind){
  const arr=PLAYERS.map((p,i)=>p.avId||AVATARS[i]);applyAv(arr);
  S=newState();S.av=arr;S.vu=PLAYERS.map(()=>true);H=[];busy=false;
  TESTEL={kind};document.body.classList.add('test');
  if(kind==='de'){S.phase='smallReady';S.current=-1}else{S.phase='bigReady';S.current=0}
  showScreen('game');hud();
}
$('testBack').onclick=()=>{if(busy||!TESTEL)return;TESTEL=null;document.body.classList.remove('test');clearUI();S=null;H=[];showSettings()};
async function testMenu(){
  let msg='Choisis ce que tu veux essayer';
  while(true){
    const el=ov(`<h2>🧪 Tester un élément</h2><div class="sub s">${msg}</div>
      <div class="btnRow"><button class="btn g" data-t="de">🎲 Le dé</button><button class="btn g" data-t="roue">🎡 La roue</button></div>
      <div class="btnRow"><button class="btn g" data-t="cadeau">🎁 Le cadeau qui s’ouvre</button><button class="btn g" data-t="mj">🎮 Les mini-jeux</button></div>
      <div class="btnRow"><button class="btn g" data-t="tour">📖 Présentation des cases</button></div>
      <div class="btnRow"><button class="btn g" data-t="fps">📊 Compteur d’images/s : ${MJ.fps?'OUI':'non'}</button></div>
      <div class="sub s">Écrans de résultat (touche pour passer) :</div>
      <div class="btnRow">${Object.keys(TR).map(k=>`<button class="btn g sm2" data-t="tr:${k}">${TR[k].t}</button>`).join('')}</div>
      <div class="btnRow"><button class="btn r" data-t="x">↩️ Retour aux réglages</button></div>`);
    const t=await new Promise(r=>el.addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b)r(b.dataset.t)}));
    clearUI();
    if(t==='x')return;
    if(t==='de'||t==='roue'){testStart(t);return}
    if(t==='fps'){MJ.fps=!MJ.fps;localStorage.setItem('roue_fps',MJ.fps?'1':'0');continue}
    if(t==='mj'){await mjMenu();continue}
    if(t==='tour'){tourCases(()=>showSettings());return}
    if(t==='cadeau'){await revealNum(1,'Test du cadeau');clearUI();continue}
    if(t.startsWith('tr:')){await trans(t.slice(3),0);clearUI()}
  }
}
function applyAv(arr){
  PLAYERS.forEach((p,i)=>{p.avId=(arr&&arr[i]&&AVATARS.includes(arr[i]))?arr[i]:null;if(p.avId)avEntry(p.avId)});
  try{if(small&&small.build)small.build()}catch(e){}
}
/* ---- Choix des personnages (v3.236) : les 5 joueurs sont dans la colonne de gauche, chacun son tour touche un des 36 personnages
   (grille de 3 lignes qui défile de droite à gauche) ; le personnage choisi s'envole dans la case du joueur, un même personnage ne peut pas être pris deux fois ---- */
function pickAvatars(){
  showScreen('avPick');
  const el=$('avPick'),chosen=[];
  el.innerHTML=`<div class="avTop"><div class="avTitle" id="avT"></div><div class="sp"></div><span id="avBk"></span><button class="btn sm2" id="avCancel">↩ Réglages</button></div>
    <div class="avBody"><div class="pkCol" id="avCol"></div><div class="avRight"><div class="avScroll" id="avSc"><div class="avGrid">${AVATARS.map(id=>[Math.random(),id]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]).map(id=>`<button class="avb" data-id="${id}"><span class="avImgBox">${avHtml(id)}</span><span class="avNom">${AVNOM[id]||''}</span><span class="avTag"></span></button>`).join('')}</div></div><div class="avBar"><i id="avBi"></i></div></div></div><div class="avHint" id="avHint">❯</div>`;
  const sc=$('avSc'),bi=$('avBi'),hint=$('avHint');
  const bar=()=>{const m=sc.scrollWidth-sc.clientWidth,k=sc.clientWidth/Math.max(1,sc.scrollWidth);bi.style.width=Math.max(8,k*100)+'%';bi.style.left=(m>0?(sc.scrollLeft/m)*(100-k*100):0)+'%';hint.style.display=(m>0&&sc.scrollLeft<m-20&&chosen.length<PLAYERS.length)?'block':'none'};
  sc.addEventListener('scroll',bar,{passive:true});
  /* souris (ordinateur) : on fait glisser la grille comme au doigt ; au doigt c'est le défilement normal du téléphone */
  let md=null;
  sc.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')md={x:e.clientX,l:sc.scrollLeft,mv:false}});
  const mm=e=>{if(!md)return;if(!(e.buttons&1)){md=null;return}const d=e.clientX-md.x;if(Math.abs(d)>6)md.mv=true;sc.scrollLeft=md.l-d};
  const mu=()=>{if(md&&md.mv){const m=md;setTimeout(()=>{if(md===m)md=null},0)}else md=null};
  addEventListener('pointermove',mm,true);addEventListener('pointerup',mu,true);addEventListener('pointercancel',mu,true);
  sc.addEventListener('click',e=>{if(md&&md.mv){e.stopPropagation();e.preventDefault()}},true);
  const draw=()=>{
    const me=Math.min(chosen.length,PLAYERS.length-1),done=chosen.length>=PLAYERS.length;
    const t=$('avT');t.style.setProperty('--c',PLAYERS[me].col);t.textContent=done?'C’est parti !':PLAYERS[me].name+', choisis ton personnage !';
    $('avCol').innerHTML=PLAYERS.map((p,i)=>`<div class="pk${i===chosen.length?' on':''}" style="--c:${p.col}"><div class="pa">${chosen[i]?avHtml(chosen[i]):'<span class="qm">?</span>'}</div><div class="pt"><span class="pn">${p.name}</span><span class="pc">${chosen[i]?AVNOM[chosen[i]]:(i===chosen.length?'à toi de choisir !':'')}</span></div></div>`).join('');
    el.querySelectorAll('.avb').forEach(b=>{const own=chosen.indexOf(b.dataset.id);b.classList.toggle('used',own>=0);b.disabled=own>=0||done;
      if(own>=0){b.style.setProperty('--c',PLAYERS[own].col);b.querySelector('.avTag').textContent=PLAYERS[own].name}});
    $('avBk').innerHTML=chosen.length&&!done?'<button class="btn g sm2" id="avBack">⬅ Joueur précédent</button>':'';
    bar();
  };
  draw();
  el.onclick=e=>{
    const b=e.target.closest('button');if(!b||chosen.length>=PLAYERS.length)return;
    if(b.id==='avBack'){chosen.pop();draw();return}
    if(b.id==='avCancel'){showSettings();return}
    if(b.dataset.id&&!chosen.includes(b.dataset.id)){
      const id=b.dataset.id,who=chosen.length;
      chosen.push(id);AE.pop(chosen.length);
      /* le personnage s'envole vers la case du joueur */
      try{
        const im=b.querySelector('.avi'),slot=$('avCol').children[who];
        if(im&&slot){const r1=im.getBoundingClientRect(),r2=slot.querySelector('.pa').getBoundingClientRect(),f=im.cloneNode();
          f.style.cssText=`position:fixed;left:${r1.left}px;top:${r1.top}px;width:${r1.width}px;height:${r1.height}px;z-index:300;pointer-events:none;object-fit:contain`;document.body.appendChild(f);
          const a=f.animate([{transform:'none'},{transform:`translate(${r2.left+r2.width/2-r1.left-r1.width/2}px,${r2.top+r2.height/2-r1.top-r1.height/2}px) scale(${r2.height/r1.height})`}],{duration:420,easing:'cubic-bezier(.3,.7,.3,1)'});
          a.onfinish=()=>f.remove();setTimeout(()=>f.remove(),700)}
      }catch(err){}
      draw();
      if(chosen.length>=PLAYERS.length)setTimeout(()=>{applyAv(chosen);tourCases(()=>startNew(chosen))},1100);
    }
  };
}
/* ---- v3.235 : présentation des cases de la roue (après le choix des avatars) : Mic balaie du doigt pour passer à la suivante ---- */
const TOUR=[
  {k:'gift',t:'JOUE AU JEU !',l:[['🎮','Un mini-jeu s’ouvre : tu as UNE seule chance'],['🎁','Réussi : tu plonges la main dans la grande boîte et tu pioches un cadeau'],['😢','Raté : tu passes ton tour'],['🧒','Alix a des versions plus faciles']]},
  {k:'vol',t:'VOL !',l:[['🦹','Touche un cadeau chez un autre joueur : il devient à toi'],['🛡️','Impossible de voler un cadeau protégé par un bouclier']]},
  {k:'echange',t:'ÉCHANGE !',l:[['👈','Choisis un de tes cadeaux'],['👉','Puis un cadeau d’un autre joueur : vous échangez'],['🛡️','Les cadeaux protégés ne peuvent pas être échangés']]},
  {k:'bouclier',t:'BOUCLIER !',l:[['🎁','Choisis un de tes cadeaux'],['🛡️','Il est protégé jusqu’à la fin de la partie : ni vol, ni échange, ni duel']]},
  {k:'autre',t:'CADEAU POUR UN AUTRE !',l:[['💝','Choisis le joueur que tu veux gâter'],['🎁','Tu pioches un cadeau dans la grande boîte, et il est pour lui']]},
  {k:'double',t:'DOUBLE CADEAU !',l:[['⛪','Construis une cathédrale bloc par bloc, en 1 min 30'],['💥','Trois blocs ratés et tout s’écroule !'],['🎁🎁','Réussi : tu pioches DEUX cadeaux'],['🧒','Alix construit une petite église, sans limite d’essais']]},
  {k:'duel',t:'DUEL !',l:[['⚔️','Choisis un adversaire'],['💣','Renvoie la bombe avec ta barre avant qu’elle n’explose chez toi'],['🏆','Meilleur des 3 manches : le gagnant vole un cadeau à l’autre']]},
  {k:'pas',t:'PAS DE CHANCE !',l:[['😢','Rien ne se passe pour toi'],['⏭️','Tu passes ton tour']]}
];
function tourCases(done){
  showScreen('tour');
  const el=$('tour'),N=TOUR.length+1;let i=0,busyT=false,fin=false;
  const col=k=>k==='gift'?'#e53935':(SPECIALS[k]?SPECIALS[k].col:'#f5c542');
  const icon=(k,sz)=>{const cv=document.createElement('canvas');cv.width=cv.height=sz;try{const g=cv.getContext('2d');g.translate(sz/2,sz/2);ICON.draw(g,k,sz*.92)}catch(e){}return cv};
  const sparks=()=>[[8,14],[86,10],[94,58],[6,70],[70,92],[22,92]].map((p,n)=>`<span class="tSpark" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${(n*.4).toFixed(1)}s">${n%2?'✨':'⭐'}</span>`).join('');
  function card(n,dir){
    const c=document.createElement('div');c.className='tcard '+(dir>0?'inN':dir<0?'inP':'');
    if(n<TOUR.length){
      const T=TOUR[n],cc=T.k==='gift'?'#e53935':col(T.k);c.style.setProperty('--c',cc);
      c.innerHTML=`<div class="tStage"><div class="tRays"></div><div class="tGlow"></div><div class="tDisc"></div>${sparks()}</div><div class="tTxt"><div class="tNum">Case ${n+1} sur ${TOUR.length}</div><div class="tTit">${T.t}</div>${T.l.map(x=>`<div class="tLn"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`;
      const ic=icon(T.k,420);ic.className='tIco';c.querySelector('.tStage').appendChild(ic);
    }else{
      c.style.setProperty('--c','#ffc030');
      c.innerHTML=`<div class="tStage"><div class="tRays"></div><div class="tGlow"></div><div class="tGrid"></div>${sparks()}</div><div class="tTxt"><div class="tNum">Prêts ?</div><div class="tTit">C’EST PARTI !</div><div class="tLn"><b>🎡</b><span>On lance le dé pour savoir qui joue, puis la grande roue</span></div><div class="tLn"><b>🎄</b><span>Glisse le doigt pour commencer la partie</span></div></div>`;
      const gr=c.querySelector('.tGrid');
      TOUR.forEach((T,m)=>{const d=document.createElement('div');d.style.setProperty('--c',col(T.k));d.style.animationDelay=(.1+m*.09)+'s';d.appendChild(icon(T.k,200));gr.appendChild(d)});
    }
    return c;
  }
  function dots(){const d=el.querySelector('#tDots');d.innerHTML=Array.from({length:N},(_,m)=>`<i${m===i?' class="on"':''}></i>`).join('');d.style.setProperty('--c',i<TOUR.length?col(TOUR[i].k):'#ffc030')}
  function go(dir){
    if(busyT||fin)return;
    if(dir>0&&i>=N-1){fin=true;AE.p&&AE.p('gift_open',1,.5);el.classList.remove('on');window.removeEventListener('keydown',key);el.onpointerdown=el.onpointerup=el.onpointercancel=null;done();return}
    if(dir<0&&i<=0)return;
    busyT=true;const old=el.querySelector('.tcard:not(.outN):not(.outP)');
    i+=dir;const nw=card(i,dir);
    if(old){old.style.transform='';old.classList.add(dir>0?'outN':'outP');setTimeout(()=>old.remove(),460)}
    el.insertBefore(nw,el.querySelector('#tDots'));dots();
    AE.p&&AE.p('whoosh_swipe',1,.35);AE.pop&&AE.pop(i%8+1);
    setTimeout(()=>{busyT=false},420);
  }
  const key=e=>{if(e.key==='ArrowRight'||e.key===' ')go(1);else if(e.key==='ArrowLeft')go(-1)};
  el.innerHTML='<div id="tDots"></div><div id="tHint">👈 Glisse le doigt pour passer à la suite</div><button class="tNav" id="tPrev">‹</button><button class="tNav" id="tNext">›</button><button id="tSkip">Passer ⏭</button>';
  el.insertBefore(card(0,0),el.querySelector('#tDots'));dots();
  window.addEventListener('keydown',key);
  let x0=0,y0=0,drag=false;
  el.onpointerdown=e=>{if(e.target.closest('button'))return;x0=e.clientX;y0=e.clientY;drag=true};
  el.onpointermove=e=>{if(!drag)return;const c=el.querySelector('.tcard:not(.outN):not(.outP)');if(c&&!busyT){const dx=e.clientX-x0;c.style.transition='none';c.style.transform=`translateX(${dx*.45}px) rotate(${dx*.01}deg)`}};
  const fini=e=>{
    if(!drag)return;drag=false;const dx=e.clientX-x0,dy=e.clientY-y0,c=el.querySelector('.tcard:not(.outN):not(.outP)');
    if(c){c.style.transition='transform .25s';c.style.transform=''}
    if(Math.abs(dx)>Math.max(40,innerWidth*.07)&&Math.abs(dx)>Math.abs(dy)*1.2)go(dx<0?1:-1);
  };
  el.onpointerup=fini;el.onpointercancel=fini;
  $('tPrev').onclick=()=>go(-1);$('tNext').onclick=()=>go(1);
  $('tSkip').onclick=()=>{i=N-1;go(1)};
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
let introGo=false;   // v3.139 : faux = ciel étoilé seul ; vrai = le titre est apparu (et la musique a démarré)
function buildIntro(){
  if(window.SANTA_FONT&&window.FontFace){   // police de Noël intégrée (marche hors ligne)
    try{new FontFace('NoelPolice','url('+window.SANTA_FONT.u+')',{weight:'700'}).load().then(f=>document.fonts.add(f)).catch(()=>{})}catch(e){}
  }
  bgT=0;introGo=false;   // les étoiles scintillent dès l'ouverture
}
$('intro').addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;
  if(!introGo){   // 1er toucher : le titre apparaît, la musique démarre (AE.init est appelé par le toucher)
    introGo=true;$('intro').classList.add('go');AE.init();
    if(saved){
      $('introCenter').innerHTML=`<button class="btn g" id="cResume">▶️ Reprendre</button><button class="btn" id="cNew">🆕 Nouvelle partie</button>`;
      $('cResume').onclick=resume;$('cNew').onclick=()=>showSettings();
    }else $('introCenter').innerHTML='';
    return;
  }
  if(!saved)showSettings();   // 2e toucher : écran suivant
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
  const dt=Math.max(0,Math.min(.05,raw));last=now;time+=dt;   // jamais négatif (1re image : sinon le décor restait éteint)
  if(MJ.active){fxStep(dt);requestAnimationFrame(loop);return}      // pendant un mini-jeu, le décor de la roue est mis en pause (plus de fluidité)
  lvStep(dt);
  drawBg(dt);
  if(S&&$('game').classList.contains('on')){big.update(dt);big.draw(time);small.update(dt);if(S.phase==='smallReady'||S.phase==='smallSpin')small.draw(time)}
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
  small=new De($('deStage'),{hit:i=>{AE.p&&AE.p('pop',[.5,.65,.8,1][Math.min(3,i)],.55)}});   // v3.141 : dé 3D à 10 faces (remplace la petite roue)
  small.setSegs(PLAYERS);
  saved=loadSave();
  if(saved)applyAv(saved.S.av);
  ICON.load(()=>{if(big)big.build()});   // icônes de la roue (images intégrées)
  buildIntro();
  setTimeout(mjPre,3000);   // v3.233 : images des mini-jeux chargées en douceur pendant l'intro
  requestAnimationFrame(loop);
}
init();
})();
</script>
</body>
</html>
