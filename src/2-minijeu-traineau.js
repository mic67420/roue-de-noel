/* ============ MINI-JEU 1 : LE TRAÎNEAU (v3.7) ============
   Le joueur glisse le doigt de gauche à droite pour guider le traîneau du Père Noël et esquiver les arbres, rochers et bonhommes de neige.
   Les cadeaux rouges font des points, les étoiles redonnent un cœur. Arrivé au bout sans perdre tous ses cœurs = cadeau gagné.
   Alix (5 ans) a une version lente et facile : plus de cœurs, plus court, obstacles plus petits.
   Le code est séparé en : mjNew/mjUpdate (règles, testables sans écran) et mjDraw (dessin). */
const MJ={fps:(()=>{try{return localStorage.getItem('roue_fps')!=='0'}catch(e){return true}})(),img:{},loaded:false,active:false,bg:null};
function mjLoad(){
  return new Promise(res=>{
    if(MJ.loaded)return res();
    const D=window.MJ_IMGS||{},ks=Object.keys(D);let n=0;
    if(!ks.length){MJ.loaded=true;return res()}
    ks.forEach(k=>{
      const im=new Image();
      const done=()=>{if(++n===ks.length){MJ.loaded=true;res()}};
      im.onload=done;im.onerror=done;im.src=D[k].u;MJ.img[k]=im;
    });
  });
}
function mjBtnPos(W,H){const u=H/720,r=70*u;return{r,y:H-r-26*u,xl:r+30*u,xr:W-r-30*u}}
/* ---- dessin ---- */
function mjBtnDessin(g,s,W,H){
  const B=mjBtnPos(W,H),u=H/720;
  for(const [cote,x] of [['l',B.xl],['r',B.xr]]){
    const on=!!(s.btn&&s.btn[cote]);
    g.save();g.globalAlpha=on?.8:.45;g.fillStyle=on?'#ffd34d':'#ffffff';g.strokeStyle='#0b1a4a';g.lineWidth=5*u;
    g.beginPath();g.arc(x,B.y,B.r,0,7);g.fill();g.stroke();
    g.globalAlpha=.95;g.fillStyle='#0b1a4a';g.beginPath();const d=cote==='l'?-1:1;
    g.moveTo(x+d*B.r*.42,B.y);g.lineTo(x-d*B.r*.28,B.y-B.r*.45);g.lineTo(x-d*B.r*.28,B.y+B.r*.45);g.closePath();g.fill();
    g.restore();
  }
}
/* v3.108 : TOUTES les infos des mini-jeux (nom, cœurs, avancement, chrono, compteurs) sont dans une colonne à droite de l'écran : rien ne cache la piste.
   Colonne : x0 = W-244u, largeur 230u ; joueur y=14u, cœurs y=84u, barre y=148u, chrono (mjRunner) cy=250u, extras à partir de y=310u. */
const mjCol=(W,H)=>{const u=H/720;return{u,x0:W-244*u,w:230*u,cx:W-129*u,r:W-14*u}};
function mjHudNom(g,p,W,H){
  const c=mjCol(W,H),u=c.u;
  g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.x0,14*u,c.w,62*u,31*u);g.fill();
  g.font=`${40*u}px sans-serif`;g.textBaseline='middle';g.textAlign='left';g.fillStyle='#fff';avDraw(g,p,c.x0+10*u,46*u,40*u);
  g.font=`bold ${30*u}px Georgia,serif`;g.fillText(p.name,c.x0+66*u,47*u);
}
function mjHudCoeurs(g,s,W,H,pref,pulse){
  const c=mjCol(W,H),u=c.u,im=MJ.img,hs=Math.min(50*u,c.w/s.max-4*u),tot=s.max*(hs+4*u);
  for(let i=0;i<s.max;i++){
    const img=im[pref+(i<s.lives?'_coeur_plein':'_coeur_vide')],k=(pulse&&s.inv>1.1&&i===s.lives)?1.3:1;
    if(img&&img.naturalWidth)g.drawImage(img,c.r-tot+i*(hs+4*u),86*u,hs*k,hs*k*img.naturalHeight/img.naturalWidth);
  }
}
/* barre d'avancement ; icône (clé image) qui avance avec la barre, ou posée au bout (fixe) */
function mjHudBarre(g,s,W,H,pr,cle,hIcone,fixe){
  const c=mjCol(W,H),u=c.u,im=MJ.img,by=150*u;pr=Math.max(0,Math.min(1,pr||0));
  g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.x0,by,c.w,22*u,11*u);g.fill();
  g.fillStyle='#ffd24a';rrect(g,c.x0+3*u,by+3*u,Math.max(16*u,(c.w-6*u-16*u)*pr+16*u),16*u,8*u);g.fill();
  const r=cle&&im[cle];
  if(r&&r.naturalWidth){const h=hIcone*u,w=h*r.naturalWidth/r.naturalHeight,x=fixe?c.x0+c.w-w*.6:c.x0+3*u+(c.w-6*u-16*u)*pr+8*u-w/2;g.drawImage(r,Math.min(x,c.r-w+8*u),by+11*u-h*.7,w,h)}
}
/* ligne de texte dans une pastille de la colonne (y = haut de la pastille) */
function mjHudPastille(g,W,H,y,texte,cleImg,couleur){
  const c=mjCol(W,H),u=c.u,im=MJ.img,w=210*u;
  g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-w,y,w,52*u,26*u);g.fill();
  const ic=cleImg&&im[cleImg];let x=c.r-w+14*u;
  if(ic&&ic.naturalWidth){const h=44*u;g.drawImage(ic,x,y+4*u,h*ic.naturalWidth/ic.naturalHeight,h);x+=h*ic.naturalWidth/ic.naturalHeight+10*u}
  g.fillStyle=couleur||'#fff';g.font=`bold ${32*u}px Georgia,serif`;g.textAlign='left';g.textBaseline='middle';g.fillText(texte,x,y+27*u);
}
/* ---- la partie : boucle commune à tous les mini-jeux ----
   cfg = { nouveau(easy), maj(s,dt), dessin(g,s,W,H,tm), hud(g,s,W,H,me,tm), pointeur(s,fraction), cle(s,dir), evenement(e,s,fx,cv), intro:[titre,ligne1,ligne2], fin(s) } */
/* v3.76 : vrais bruitages (Openverse, CC0) des mini-jeux. Chaque ligne : [nom du son, vitesse, volume, retard en s] */
const MJ_SON={
  traineau:{hit:[['hit_crate',1,.9],['thud_snow',1,.6]],cadeau:[['glimmer',1.1,.45]],etoile:[['chime',1.2,.6]],
    'hit.B1_sapin_grand':[['ob_twigs',.9,1],['hit_crate',.8,.6],['thud_snow',1,.7,.1]],'hit.B1_sapin_petit':[['ob_twigs',1.1,1],['thud_snow',1,.6,.05]],
    'hit.B1_rocher':[['hit_crate',.7,.9],['ice_crack',1,.5,.05],['ob_metaldrop',.7,.4,.1]],'hit.B1_bonhomme':[['snowball_hit',.9,.9],['thud_snow',1,.8,.05],['giggle',1,.25,.2]],
    'hit.B1_souche':[['ob_knock',.6,1],['hit_crate',1,.7],['thud_snow',.9,.5,.1]],'hit.MAISON':[['ob_slam',.7,1],['ob_break',.8,.9,.05],['thud_snow',.8,.8,.15]],
    'hit.TRONC':[['ob_treefall',1.2,.6],['hit_crate',.8,.8]],
    'hit.B7_renne_marche1':[['hit_punch',1,.6],['reindeer',1.1,.8,.05]],'hit.B7_renne_galop':[['hit_punch',1,.6],['reindeer',1.1,.8,.05]],
    'hit.B7_pingouin_marche1':[['hit_punch',1,.6],['an_goose',1.7,.7,.05]],'hit.B7_pingouin_glisse':[['hit_punch',1,.6],['an_goose',1.9,.7,.05]],
    'hit.B7_bebe_pingouin':[['thud_snow',1,.6],['ob_toy',1.3,.8,.02]],'hit.B7_pingouin_saute':[['hit_punch',1,.6],['an_goose',1.6,.7,.05]],
    anim:[['an_goose',1.7,.5]],'anim.B7_renne_marche1':[['reindeer',1,.6]],'anim.B7_renne_galop':[['reindeer',1.2,.7],['step_snow',1.6,.4,.1]],
    'anim.B7_pingouin_marche1':[['an_goose',1.7,.5]],'anim.B7_pingouin_glisse':[['an_goose',1.9,.5],['ob_glide',1,.4,.1]],'anim.B7_bebe_pingouin':[['ob_toy',1.4,.6]],'anim.B7_pingouin_saute':[['an_goose',1.6,.5],['ob_spring',1.3,.3,.15]],
    frole:[['whoosh_swipe',1.1,.35]],arche:[['twinkle',1,.4],['chime',1.1,.5,.1]],glisse:[['ob_glide',.9,.22]],clochettes:[['sleigh_bells',1,.3]]},
  cadeaux:{bon:[['bells_hit',1.3,.35]],coeur:[['chime',1,.6]],foudre:[['eclair_zap',1,.9],['eclair_crack',1,1,.08],['thunder',.9,.6,.3]],meteo:[['meteo_choc',1,1],['explosion',1,.9,.05],['meteo_debris',1,.7,.2]],mal:[['hit_punch',1,.7]],sol:[['meteo_choc',.8,.6],['explosion_far',1.1,.6,.04],['meteo_debris',.9,.5,.25]],chute:[['meteo_chute',1,.45]],eclair:[['eclair_zap',1.3,.4]]},
  catapulte:{tend:[['ob_chest',.7,.45]],tir:[['catapult',1,.7],['whoosh_swipe',1.2,.4,.1]],touche:[['snowball_hit',1,.8],['ob_twigs',1,.8,.03],['glimmer',1,.4],['thud_snow',1,.6,.6],['ob_slam',1.4,.3,.62]],rate:[['snowball_hit2',1,.5]]},
  saut:{obs:[['whoosh_swipe',1,.3]],obsHit:[['thud_snow',1,.3]],
    'obs.voiture':[['car_pass',1,.7]],'obs.taxi':[['car_horn',1.1,.7],['car_pass',1,.4,.1]],'obs.scooter':[['moteur_voiture',1.8,.5]],'obs.tracteur':[['ob_bikebell',1,.6]],
    'obs.traineauchien':[['sleigh_bells',1,.5],['an_dog',1,.6,.05]],'obs.luge2':[['ob_glide',1.1,.5],['kid_yay',1.3,.3,.1]],'obs.tondeuse':[['ob_mower',1.2,.6]],
    'obs.bouche':[['ob_metaldrop',.8,.6]],'obs.ballon':[['ob_ball',1,.8],['ob_ball',.9,.6,.18]],'obs.buches':[['ob_knock',.7,.9]],'obs.cone':[['ob_toy',1.2,.6]],
    'obs.lettres':[['ob_metal',1.3,.5]],'obs.tonneau':[['ob_knock',.6,1]],'obs.pot':[['ob_knock',1.4,.8],['ob_break',1.3,.4,.05]],'obs.pelle':[['thud_snow',1,.8]],
    'obs.machine':[['ob_washing',1,.7]],'obs.cabine':[['ob_slam',1.3,.6],['click',.8,.5,.1]],'obs.flamant':[['an_goose',1.3,.6]],'obs.piano':[['ob_piano',1,.7]],
    'obs.frigo':[['ob_fridge',1,.7]],'obs.parasol':[['whoosh_swipe',1.4,.5],['paper_tear',1.5,.3]],'obs.canne':[['whoosh_swipe',1.7,.5],['glimmer',1.2,.3,.05]],
    'obs.bidon':[['ob_metaldrop',.8,.8]],'obs.lit':[['ob_spring',1,.8]],'obs.pingouin':[['an_goose',1.7,.6]],'obs.peinture':[['ob_metal',.8,.7]],'obs.seau':[['ob_metal',1.4,.7]],
    'obs.robot':[['ob_beep',1,.6],['ob_beep',1.3,.6,.16]],'obs.fauteuil':[['ob_toy',.7,.7]],'obs.coffre':[['ob_chest',1,.7]],'obs.valise':[['ob_slam',1.5,.6]],
    'obs.tv':[['ob_beep',.6,.6],['click',1,.4,.05]],'obs.bonhommet':[['thud_snow',1,.8],['giggle',1,.3,.1]],'obs.palmes':[['ob_glide',1,.5]],'obs.bouee':[['ob_toy',1.2,.6]],
    'obs.ufo':[['ufo_warble',1,.7],['ufo_pass',1,.5]],'obs.alien':[['ufo_warble',1.5,.6],['an_parrot',.7,.5,.1]],
    'obs.corbeau':[['an_crow',1,.9],['whoosh_swipe',.9,.4,.1]],'obs.oie':[['an_goose',1,.8],['whoosh_swipe',.9,.4,.1]],
glisse:[['whoosh_swipe',.8,.6],['step_snow',.7,.5]],saut:[['whoosh_swipe',1,.5]],pose:[['thud_snow',1,.25]],touche:[['hit_punch',1,.8],['hit_crate',.9,.6]]},
  traversee:{m_voiture:[['moteur_voiture',1,.5]],m_camion:[['moteur_camion',1,.6]],m_tracteur:[['moteur_tracteur',1,.5]],klaxon_v:[['klaxon_voiture',1,.6]],klaxon_c:[['truck_horn',1,.7]],sirene_p:[['sirene_pompiers',1,.7]],sirene_c:[['sirene_police',1,.5]],saut:[['whoosh_swipe',1.3,.25]],'pose.0':[['step_snow',1.1,.5]],'pose.1':[['pas_herbe',1,.7]],'pose.2':[['pas_beton',1,.7]],'pose.3':[['pas_gravier',1,.7]],'pose.4':[['pas_beton',1,.7]],'pose.5':[['pas_gravier',1.1,.6]],'pose.6':[['pas_gravier',.9,.7]],cloche:[['chime',2.2,.5]],train:[['truck_horn',.55,.9]],hit:[['hit_punch',1,.8],['car_horn',1,.5]],bump:[['hit_crate',1,.4]],rafale:[['whoosh_deep',1,.8],['hit_punch',.9,.5]],bio:[['chime',.9,.6]],fin:[['fireworks',1,.7],['hohoho',1,.8]]}
};
function mjSon(cfg,e){const l=cfg.son&&(cfg.son[e.k+'.'+e.n]||cfg.son[e.k]);if(!l||!AE.p)return;for(const [n,r,v,t] of l)AE.p(n,(r||1)*(e.r||1)*(.95+Math.random()*.1),v*(e.v==null?1:e.v),t||0)}
/* v3.133 : bouton PAUSE commun à tous les jeux (mjRunner et duel). La musique n'est jamais touchée : elle continue en boucle. */
function mjPauseBtn(el,pos){
  const b=document.createElement('button');let p=false;b.setAttribute('aria-label','Pause');b.textContent='⏸';
  const base='position:absolute;'+pos+';z-index:6;border-radius:50%;border:3px solid rgba(255,255,255,.9);color:#fff;font-family:sans-serif;font-weight:bold;cursor:pointer;display:none;touch-action:manipulation;';
  const css=()=>{b.style.cssText=base+(p?'left:50%;top:60%;transform:translate(-50%,-50%);width:110px;height:110px;font-size:56px;background:rgba(40,160,70,.95);':'width:52px;height:52px;font-size:22px;background:rgba(8,14,46,.55);')};
  const obj={get paused(){return p},show(v){b.style.display=v?'block':'none'},set(v){p=v;b.textContent=p?'▶':'⏸';const d=b.style.display;css();b.style.display=d;obj.onChange&&obj.onChange(p)},onChange:null};
  css();b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();obj.set(!p)});
  el.appendChild(b);return obj;
}
function mjPauseTexte(g,W,H){g.fillStyle='rgba(6,10,36,.74)';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.font=`italic 900 ${H*.16}px Georgia,serif`;g.lineWidth=H*.02;g.strokeStyle='#6b3d00';g.strokeText('PAUSE',W/2,H*.3);g.fillStyle='#ffe48a';g.fillText('PAUSE',W/2,H*.3);g.fillStyle='#fff';g.font=`bold ${H*.05}px Georgia,serif`;g.fillText('Touche ▶ pour reprendre',W/2,H*.44)}
function mjRunner(me,cfg){
  return new Promise(async res=>{
    await mjLoad();
    const easy=PLAYERS[me].name==='Alix';MJ.active=true;document.body.classList.add('mjOn');
    const el=ov('<canvas class="mjc"></canvas>','mj'),cv=el.querySelector('canvas'),g=cv.getContext('2d');
    /* v3.220 : jeu « portrait » (cfg.portrait). Téléphone vraiment debout : image verticale. Application bloquée en paysage : l'image est tournée de 90° (CSS) et les gestes sont recalculés ; le bouton ↻ la retourne si elle est à l'envers (choix mémorisé). */
    const vert=window.innerHeight>window.innerWidth,rotOn=!!cfg.portrait&&!vert,port=!!cfg.portrait;
    let rotS=-1;try{rotS=localStorage.getItem('roue_rot2')==='1'?1:-1}catch(e){}
    if(port){try{screen.orientation.unlock()}catch(e){}}  /* v3.221 : on libère l'orientation (le plein écran la verrouillait en paysage au 1er toucher) */
    document.body.classList.toggle('mjPort',port);
    const H=port?Math.round(405*(rotOn?window.innerWidth/window.innerHeight:window.innerHeight/window.innerWidth)):720,W=port?405:Math.round(H*Math.max(1.5,BW/BH));
    const styleRot=()=>{if(rotOn)cv.style.cssText='position:absolute;inset:auto;left:50%;top:50%;width:'+window.innerHeight+'px;height:'+window.innerWidth+'px;transform:translate(-50%,-50%) rotate('+(rotS*90)+'deg);touch-action:none;display:block'};
    styleRot();
    /* position du doigt dans l'image, en fractions 0..1 (tient compte de la rotation) */
    const loc=e=>{const r=cv.getBoundingClientRect();if(!rotOn)return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
      const cx=r.left+r.width/2,cy=r.top+r.height/2,cw=window.innerHeight,ch=window.innerWidth,sx=e.clientX-cx,sy=e.clientY-cy;
      const dx=rotS>0?sy:-sy,dy=rotS>0?-sx:sx;return[(cw/2+dx)/cw,(ch/2+dy)/ch]};
    if(rotOn){const rb=document.createElement('button');rb.textContent='↻';rb.setAttribute('aria-label','Retourner l\'image');rb.style.cssText='position:absolute;right:1.2%;top:42%;width:52px;height:52px;border-radius:50%;border:3px solid rgba(255,255,255,.9);background:rgba(8,14,46,.7);color:#fff;font:bold 28px sans-serif;z-index:7;cursor:pointer';
      rb.addEventListener('pointerdown',e=>e.stopPropagation());rb.addEventListener('click',e=>{e.stopPropagation();rotS=-rotS;try{localStorage.setItem('roue_rot2',String(rotS))}catch(_){}styleRot()});el.appendChild(rb)}
    /* v3.115 : résolution adaptative. Le jeu se dessine toujours en W×H « logiques » ; seule la toile (pixels réels) rétrécit si le téléphone n'arrive pas à tenir ~45 images/s. */
    let fpsN=0,fpsT=0,fpsMax=0,fpsTxt='…';let rs=MJ.rsMem||1,accDt=0,nDt=0,calme=40;const applyRes=()=>{cv.width=Math.round(W*rs);cv.height=Math.round(H*rs)};applyRes();
    const pa=mjPauseBtn(el,'left:1.2%;top:3%');   /* v3.133 */
    ['pointerdown','pointermove'].forEach(t=>cv.addEventListener(t,e=>{if(pa.paused)e.stopImmediatePropagation()},true));
    const s=cfg.nouveau(easy);
    pa.onChange=v=>{if(v&&s.btn)s.btn={l:false,r:false}};
    let state='intro',tIntro=0,last=performance.now(),tm=0,raf=0,endT=0,fx=[],flash=0,lastLeft=99999,lastN=4;
    const setX=e=>{cfg.pointeur&&cfg.pointeur(s,loc(e)[0],W)};
    cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}setX(e);if(state==='intro'&&tIntro>.6){state='count';tIntro=0;lastN=4;AE.p&&AE.p('click',1,.7)}else if(state==='play'&&cfg.tap){const q=loc(e);cfg.tap(s,q[0],q[1],W,H,e.pointerId)}});
    const downs=new Set();cv.addEventListener('pointerdown',e=>{downs.add(e.pointerId)});const fin=e=>{if(downs.has(e.pointerId)&&cfg.up&&state==='play')cfg.up(s,e.pointerId);downs.delete(e.pointerId)};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
    cv.addEventListener('pointermove',e=>{if(state!=='intro')setX(e);if(downs.has(e.pointerId)&&state==='play'&&cfg.drag){const q=loc(e);cfg.drag(s,q[0],q[1],W,H,e.pointerId)}});
    const key=e=>{if((e.key==='p'||e.key==='P')&&(state==='play'||state==='count')){pa.set(!pa.paused);return}if(pa.paused)return;if(state==='intro'){if(tIntro>.6){state='count';tIntro=0;lastN=4;AE.p&&AE.p('click',1,.7)}return}if(cfg.clavier){cfg.clavier(s,e.key);return}if(!cfg.cle)return;if(e.key==='ArrowLeft')cfg.cle(s,-1);else if(e.key==='ArrowRight')cfg.cle(s,1)};
    if(cfg.boutons&&(!easy||cfg.boutonsAlix)){   // v3.78 : deux cercles tenus par deux pouces (multi-touch)
      const pts=new Map();
      const maj=()=>{const B=mjBtnPos(W,H),r=cv.getBoundingClientRect();let l=false,rr=false;
        for(const q of pts.values()){const x=(q.x-r.left)/r.width*W,y=(q.y-r.top)/r.height*H;
          if(cfg.moitie){if(x<W/2)l=true;else rr=true;continue}   // v3.79 : moitié gauche / moitié droite de l'écran
          if(Math.hypot(x-B.xl,y-B.y)<B.r*1.5)l=true;if(Math.hypot(x-B.xr,y-B.y)<B.r*1.5)rr=true}
        s.btn={l,r:rr}};
      s.btn={l:false,r:false};
      cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});maj();if(cfg.bouton&&state==='play'){const r=cv.getBoundingClientRect();cfg.bouton(s,(e.clientX-r.left)/r.width<.5?'l':'r')}});
      cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId)){pts.set(e.pointerId,{x:e.clientX,y:e.clientY});maj()}});
      const lache=e=>{pts.delete(e.pointerId);maj()};
      cv.addEventListener('pointerup',lache);cv.addEventListener('pointercancel',lache);
    }
    window.addEventListener('keydown',key);
    AE.init&&AE.init();AE.mode&&AE.mode('jeu');
    let croix=null;
    if(MJ.test){croix=document.createElement('button');croix.textContent='✕';croix.setAttribute('aria-label','Fermer');croix.style.cssText='position:absolute;left:1.2%;top:24%;width:56px;height:56px;border-radius:50%;border:3px solid #fff;background:rgba(190,30,30,.9);color:#fff;font:bold 30px sans-serif;z-index:5;cursor:pointer';croix.addEventListener('pointerdown',e=>{e.stopPropagation()});croix.addEventListener('click',e=>{e.stopPropagation();finish('x')});el.appendChild(croix)}
    const finish=ok=>{AE.mode&&AE.mode('roue');MJ.active=false;document.body.classList.remove('mjOn','mjPort');cancelAnimationFrame(raf);window.removeEventListener('keydown',key);res(ok)};
    function countdown(){
      const left=state==='play'?Math.max(0,Math.ceil(s.D-s.t)):Math.round(s.D),u=port?.8:H/720,low=left<=5&&state==='play',pul=low?1+.12*Math.abs(Math.sin(tm*6)):1,cx=port?W-44:W-129*u,cy=port?46:250*u,r=40*u*pul;   // v3.108 : colonne de droite
      g.save();g.fillStyle=low?'rgba(190,30,30,.85)':'rgba(8,14,46,.7)';g.beginPath();g.arc(cx,cy,r,0,6.283);g.fill();
      g.strokeStyle='#fff';g.lineWidth=4*u;g.beginPath();g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+6.283*Math.max(0,Math.min(1,state==='play'?1-s.t/s.D:1)));g.stroke();
      g.fillStyle='#fff';g.font=`bold ${(left>=10?44:50)*u*pul}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(left),cx,cy+2*u);g.restore();
    }
    function txt(t,y,size,col){g.textAlign='center';g.textBaseline='middle';g.font=`italic 900 ${size}px Georgia,serif`;g.lineWidth=size*.12;g.strokeStyle='#6b3d00';g.strokeText(t,W/2,y);g.fillStyle=col||'#ffe48a';g.fillText(t,W/2,y)}
    function loop(now){
      const raw=(now-last)/1000,dt=pa.paused?0:Math.min(.05,raw);last=now;tm+=dt;pa.show(state==='play'||state==='count');
      if(calme>0)calme--;else if(raw<.12&&!pa.paused){accDt+=raw;if(++nDt>=24){const moy=accDt/nDt;accDt=0;nDt=0;if(moy>.024&&rs>.6){rs=rs>.9?.75:.6;MJ.rsMem=rs;applyRes();calme=30}}}
      if(pa.paused){}else if(state==='play'){
        cfg.maj(s,dt);
        for(const e of s.ev){mjSon(cfg,e);cfg.evenement&&cfg.evenement(e,s,fx,cv)}
        if(!s.notimer&&AE.p){const lf=Math.ceil(s.D-s.t);if(lf!==lastLeft){lastLeft=lf;if(lf>=1&&lf<=5)AE.p('countdown',1,.45)}}
        if(s.ev.length)setTimeout(()=>{cv.style.transform=''},120);
        s.ev.length=0;
        if(s.done){state='end';endT=0;if(s.done==='win'){flash=1}else{if(AE.p&&s.done==='temps')AE.p('buzzer',1,.6,0)}   /* v3.94 : plus de confettis, l'écran GAGNÉ ! / PERDU ! prend le relais */}
      }else if(state==='intro')tIntro+=dt;
      else if(state==='count'){tIntro+=dt;if(AE.p){const nn=3-Math.floor(tIntro/.8);if(nn!==lastN&&nn>=0){lastN=nn;if(nn>0)AE.p('countdown',1,.6);else{AE.p('whoosh_deep',1,.7);AE.p('bells_hit',1.1,.5)}}}if(tIntro>=2.4){state='play'}}
      else if(state==='end'){endT+=dt;if(endT>(s.done==='win'?.45:1.1)&&!s._tr){s._tr=1;const w=s.done==='win';const sub=w?'':(MJ.essai===0?(MJ.memeJeu?'Une deuxième chance !':'Une deuxième chance, avec un autre jeu !'):(MJ.essai===1?'Pas de cadeau : tu passes ton tour':undefined));
        Promise.resolve().then(()=>trans(w?'gagne':'perdu',me,sub)).catch(()=>{}).then(()=>finish(w))}}
      g.setTransform(rs,0,0,rs,0,0);g.clearRect(0,0,W,H);cfg.dessin(g,s,W,H,tm);cfg.hud(g,s,W,H,me,tm);
      for(const f of fx){f.t+=dt;const i=MJ.img.B6_nuage;if(i&&i.naturalWidth&&f.t<.7){const sc=H*.2*(1+f.t*1.4);g.globalAlpha=1-f.t/.7;g.drawImage(i,f.x*W-sc/2,H*f.y-sc*(.4+f.t),sc,sc*i.naturalHeight/i.naturalWidth);g.globalAlpha=1}}
      fx=fx.filter(f=>f.t<.7);
      if((state==='play'||state==='count')&&!s.notimer)countdown();
      if(state==='intro'){
        g.fillStyle='rgba(6,10,36,.72)';g.fillRect(0,0,W,H);
        txt(cfg.intro[0],H*.22,H*.11);
        g.fillStyle='#fff';g.font=`bold ${H*.05}px Georgia,serif`;g.textAlign='center';
        g.fillText(cfg.intro[1],W/2,H*.34);
        g.fillText(cfg.intro[2],W/2,H*.41);
        const dd=MJ.img.B6_doigt,off=Math.sin(tm*2.6)*W*.12;
        if(dd&&dd.naturalWidth){const h=H*.2;g.drawImage(dd,W/2+off-h*.35,H*.48,h*dd.naturalWidth/dd.naturalHeight,h)}
        if(tIntro>.6){g.globalAlpha=.6+.4*Math.sin(tm*5);txt('Touche pour partir !',H*.80,H*.08,'#fff');g.globalAlpha=1}
      }else if(state==='count'){
        const n=3-Math.floor(tIntro/.8);
        if(n>0)txt(String(n),H*.42,H*.30*(1-((tIntro%.8)/.8)*.25));else txt('Go !',H*.42,H*.2,'#9dffb0');
      }else if(state==='end'){
        g.fillStyle='rgba(6,10,36,.45)';g.fillRect(0,0,W,H);
        if(flash>0){g.fillStyle='rgba(255,255,255,'+flash*.8+')';g.fillRect(0,0,W,H);flash=Math.max(0,flash-dt*3.5)}
        if(s.done!=='win')txt(s.done==='temps'?'Trop tard…':'Oh non…',H*.45,H*.16,'#ffb0a0');
      }
      if(MJ.fps){fpsN++;fpsT+=raw;if(raw>fpsMax)fpsMax=raw;if(fpsT>=.5){fpsTxt=Math.round(fpsN/fpsT)+' img/s · pire '+Math.round(fpsMax*1000)+' ms · '+(cfg.mode||'2D');fpsN=0;fpsT=0;fpsMax=0}
        g.save();g.font='bold '+H*.034+'px monospace';g.textAlign='left';g.textBaseline='top';const tw=g.measureText(fpsTxt).width;g.fillStyle='rgba(0,0,0,.65)';g.fillRect(W*.2,H*.012,tw+16,H*.05);g.fillStyle='#7dff7d';g.fillText(fpsTxt,W*.2+8,H*.02);g.restore()}
      if(pa.paused)mjPauseTexte(g,W,H);
      raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
  });
}
/* Liste des mini-jeux (ajouter ici chaque nouveau mini-jeu) */
function mjListe(){return[
  {id:'cadeaux',nom:'🎁 Cadeaux qui tombent',fn:mjCadeaux,emo:'🎁'},
  {id:'catapulte',nom:'🎯 Catapulte à boules de neige',fn:mjCatapulte,emo:'🎯'},
  {id:'saut',nom:'🎅 Le grand saut',fn:mjSaut,emo:'🎅'},
  {id:'traversee',nom:'🎅 La grande traversée',fn:mjTraversee,emo:'🎅'},
  {id:'pont',nom:'🧊 Le pont de glace',fn:mjPont,emo:'🧊'},
  {id:'luge',nom:'🛷 La descente en luge',fn:mjLugeGL,emo:'🛷'},
  {id:'casse1',nom:'🧩 Embouteillage de traîneaux',fn:mjCasse1,emo:'🧩',seul:'a'},
  {id:'casse2',nom:'💡 La guirlande lumineuse',fn:mjCasse2,emo:'💡',seul:'a'},
  {id:'casse3',nom:'⚙️ La machine du Père Noël',fn:mjCasse3,emo:'⚙️',seul:'a'},
  {id:'casse4',nom:'🔦 Le laser',fn:mjCasse4,emo:'🔦',seul:'a'},   // v3.195 : casse-têtes, adultes seulement
  {id:'casse7',nom:'🚰 Les tuyaux du Père Noël',fn:mjCasse7,emo:'🚰',seul:'a'}
].filter(j=>(j.id!=='luge'&&j.id!=='traversee')||(typeof mjglInit==='function'&&mjglInit()))}   // v3.186 : la luge est en WebGL seulement (sans WebGL elle n'est pas proposée)
/* v3.150 : chaque joueur fait TOUS les mini-jeux dans un ordre aléatoire ; quand la liste est finie, nouveau cycle (nouvel ordre).
   Cycle 2 : adultes +25 % de difficulté ; cycle 3 et suivants : encore +10 % à chaque cycle (Alix reste en facile). */
const mjDernier={};   // dernier mini-jeu joué par chaque joueur (le nouveau cycle ne commence jamais par lui)
const mjLocal={};     // état de secours quand il n'y a pas de partie (menu de test)
function MJK(){return MJ.k||1}
function mjMult(c){return c<2?1:1.25*Math.pow(1.1,c-2)}
function mjEtat(){const E=(typeof S!=='undefined'&&S)?(S.mj=S.mj||{}):mjLocal;E.lst=E.lst||[];E.cyc=E.cyc||[];return E}
function mjChoisir(me){
  const E=mjEtat(),alix=PLAYERS[me]&&PLAYERS[me].name==='Alix',L=mjListe().filter(j=>!(alix&&j.seul==='a'));   // v3.195 : les casse-têtes (seul:'a') ne sont jamais tirés pour Alix
  if(!E.lst[me]||!E.lst[me].length){
    const ids=L.map(x=>x.id).sort(()=>Math.random()-.5);
    if(ids.length>1&&ids[0]===mjDernier[me]){const j=1+Math.floor(Math.random()*(ids.length-1));[ids[0],ids[j]]=[ids[j],ids[0]]}
    E.lst[me]=ids;E.cyc[me]=(E.cyc[me]||0)+1;
  }
  const id=E.lst[me].shift(),jeu=L.find(x=>x.id===id)||L[0];   // un jeu retiré (ex. traîneau) d'une ancienne sauvegarde est remplacé par le premier de la liste
  mjDernier[me]=jeu.id;MJ.cyc=E.cyc[me];MJ.k=mjMult(MJ.cyc);
  return jeu;
}
/* Cadeau « sous condition » : le mini-jeu suivant de la liste du joueur, 2 essais */
async function mjCase(me){
  /* v3.94 : le mini-jeu affiche lui-même GAGNÉ ! ou PERDU ! (MJ.essai = 0 : 1re chance, 1 : 2e chance) */
  /* v3.154 : UNE seule chance (pas de 2e essai) : MJ.essai=1 = message « tu passes ton tour » en cas d'échec */
  const jeu=mjChoisir(me);
  try{
    MJ.essai=1;
    const ok=await jeu.fn(me);clearUI();
    return !!ok;
  }finally{MJ.essai=undefined;MJ.k=1;MJ.cyc=1}
}
/* Menu de test (écran des réglages) : lancer un mini-jeu sans tourner la roue */
async function mjMenu(){
  const alix=PLAYERS.findIndex(p=>p.name==='Alix');
  let msg='Choisis un mini-jeu à essayer';
  while(true){
    const L=mjListe().concat([{id:'eglise',nom:'⛪ La petite église (double cadeau, Alix)',fn:mjEglise,emo:'⛪',seul:'x'},{id:'notredame',nom:'🏰 Notre-Dame (double cadeau, adultes)',fn:mjNotreDame,emo:'🏰',seul:'a'},{id:'duel',nom:'💣 Duel de la bombe (2 joueurs)',fn:p=>mjDuel(p,p===alix?0:1),emo:'💣'}]);   // v3.109 : hors tirage au hasard, réservé à la case Double cadeau
    const sel0=L.some(j=>j.id===mjMenu.last)?mjMenu.last:L[0].id;
    const btns=id=>{const j=L.find(x=>x.id===id);return `${j.seul!=='x'?`<button class="btn g" data-t="${j.id}:0">▶ Adultes</button>`:''}${j.seul!=='a'?`<button class="btn g" data-t="${j.id}:${alix}">▶ Alix (facile)</button>`:''}`};
    const el=ov(`<h2>🎮 Tester les mini-jeux</h2><div class="sub s">${msg}</div>
      <div class="btnRow"><select id="mjSel" style="font:bold 26px Georgia,serif;padding:12px 16px;border-radius:14px;border:3px solid #fff;background:#123b2a;color:#fff;max-width:92%">${L.map(j=>`<option value="${j.id}"${j.id===sel0?' selected':''}>${j.nom}</option>`).join('')}</select></div>
      <div class="btnRow" id="mjBtns">${btns(sel0)}</div>
      <div class="btnRow"><button class="btn r" data-t="x">↩️ Retour aux réglages</button></div>`);
    const sl=el.querySelector('#mjSel');sl.addEventListener('change',()=>{mjMenu.last=sl.value;el.querySelector('#mjBtns').innerHTML=btns(sl.value)});
    const t=await new Promise(r=>el.addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b)r(b.dataset.t)}));
    clearUI();
    if(t==='x')return;
    const [id,pl]=t.split(':'),jeu=L.find(j=>j.id===id);
    MJ.test=true;const ok=await jeu.fn(+pl);MJ.test=false;clearUI();
    if(ok==='x'){msg='Choisis un mini-jeu à essayer';continue}
    msg=ok?'✅ Réussi ! Tu veux rejouer ?':'❌ Raté. Tu veux réessayer ?';
  }
}
window.MJ_TEST={mjCasse7,mz7New,mz7Update,mz7Draw,mz7Hud,mz7Tap,mz7Drag,mz7Up,mz7Cible,mz7Case,mz7Plan,mz7Reach,mz7Mask,mz7Covers,mz7Gen,mz7Geo,MZ7,mjCasse4,mz4New,mz4Update,mz4Draw,mz4Tourne,mz4Plan,mz4Solved,mz4Gen,mz4Trace,mjCasse3,mz3Gen,mz3New,mz3Update,mz3Draw,mz3Place,mz3Retire,mz3Test,mz3Rel,mz3Prof,mz3Topo,mz3Down,mz3Drag,mz3Up,mz3Applique,mz3Phys,MZ3,MZ3_PEGS,mjCasse2,mz2New,mz2Update,mz2Draw,mz2Tourne,mz2Plan,mz2Solved,mz2Flood,mz2Rot,mz2Tap,mjCasse1,mz1New,mz1Update,mz1Draw,mz1Solve,mz1Deplace,mz1Down,mz1Drag,mz1Up,mjLugeGL,mjgNew,mjgUpdate,mjgDrawGL,mjgHz,mjglInit,ICON,Roue,De,DE_G,DEM,segView,buildLayout,mjDuel,mjdNew,mjdUpdate,mjdDraw,mjdFx,mjdBg,mjEglise,mjNotreDame,mjnNew,mjnUpdate,mjnDrop,mjnDraw,mjnBlocs,mjnCollapse,mjeNew,mjeUpdate,mjeDrop,mjeDraw,trans,revealNum,cadeau3D,mjChoisir,mjCadeaux,mjTraversee,mjtNew,mjtUpdate,mjtHop,mjtDrawGL,tgGalerie,tgGalerieDec,mjCatapulte,mjkNew,mjkUpdate,mjkTir,mjkLance,mjkPos,mjkDraw,mjSaut,mjsNew,mjsUpdate,mjsJump,mjsDraw,mjLoad,MJ,mjMenu,mjPont,mjpNew,mjpUpdate,mjpLane,mjpDraw,mjgNew,mjgUpdate,mjgLane,mjgMove,mjtHash,rrect,mjtSpr,mjBtnDessin};
