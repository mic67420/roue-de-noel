/* ---- Mini-jeu : LA GRANDE TRAVERSÉE (v3.32) ----
   Type « Crossy Road », vue de dessus en 3/4 : le Père Noël est en bas au centre, l'écran défile du haut vers le bas.
   Toucher = un bond en avant ; glisser à gauche / droite = un bond sur le côté.
   Les animaux et véhicules traversent les voies de gauche à droite ou de droite à gauche. 7 environnements : neige, plaine, zone industrielle, ville, autoroute (péage), gare (trains), village.
   Adultes et Alix : 1 min 30, même décor (7 environnements). Adultes : 3 cœurs, la rafale de neige rattrape celui qui reste immobile. Alix : sans cœurs, lent et facile.
   Colonnes : 0..6 (le Père Noël est entre 0 et 6) ; les rangées vont de 0 (départ) à N (arche d'arrivée). */
const TV_DIM={"B11_santa_dos":[123,205],"B11_santa_saut":[136,193],"B11_santa_atterrit":[197,174],"B11_santa_gauche":[139,187],"B11_santa_droite":[157,182],"B11_santa_ecrase":[238,156],"B11_santa_etourdi1":[168,203],"B11_santa_etourdi2":[153,211],"B11_santa_content":[206,213],"B11_cadeau":[196,201],"B11_etoile":[163,156],"B11_coeur_plein":[181,161],"B11_coeur_vide":[181,160],"B12_renne_trot":[221,220],"B12_renne_galop":[240,206],"B12_pingouin_marche":[130,178],"B12_pingouin_ventre":[213,123],"B12_renard":[230,123],"B12_lievre":[182,159],"B12_ours":[255,167],"B12_boule_neige":[205,197],"B12_traineau_vide":[209,151],"B12_sapin":[155,184],"B12_sapin_neige":[188,251],"B12_rocher":[207,158],"B13_mouton":[202,174],"B13_mouton_court":[220,166],"B13_vache":[237,178],"B13_oie":[143,182],"B13_lapin":[192,169],"B13_cheval":[260,196],"B13_tracteur":[209,169],"B13_charrette_ane":[270,172],"B13_botte":[197,175],"B13_epouvantail":[176,213],"B13_cloture":[189,183],"B13_arbre_givre":[201,222],"B14_voiture":[234,151],"B14_taxi":[271,137],"B14_camionnette":[259,171],"B14_bus":[259,178],"B14_chat":[229,133],"B14_chien":[230,157],"B14_pigeon":[178,186],"B14_cycliste":[195,219],"B14_passant":[145,229],"B14_lampadaire":[96,247],"B14_boite_lettres":[100,210],"B14_banc":[234,183],"B15_enfant_luge":[169,189],"B15_enfant_court":[139,190],"B15_chien":[221,153],"B15_poule":[143,180],"B15_cheval_traineau":[288,169],"B15_charrette":[248,158],"B15_bonhomme":[147,205],"B15_tonneau":[137,177],"B15_sapin_noel":[184,248],"B15_lanterne":[108,207],"B15_arche":[223,236],"B15_maisonnette":[180,239],"B16_immeuble_grand":[269,246],"B16_immeuble_magasin":[180,206],"B16_maison":[200,213],"B16_eglise":[176,227],"B16_grange":[227,194],"B16_moulin":[156,215],"B16_igloo":[246,168],"B16_sapins3":[237,227],"B16_rochers_glace":[245,182],"B16_panneau":[147,220],"B16_bosquet":[269,226],"B16_lampadaire_village":[77,228]};
const TV_DIM2={"B17_maison_rouge":[244,245],"B17_maison_bleue":[261,237],"B17_maison_colombages":[239,239],"B17_maison_verte":[247,248],"B17_boulangerie":[261,237],"B17_marche":[244,243],"B17_sapin_geant":[188,268],"B17_lampadaire":[96,264],"B17_fontaine":[246,236],"B17_traineau":[258,209],"B17_renne_lumineux":[160,245],"B17_porte_cadeaux":[248,231],"B18_maison_finale":[261,259],"B18_maison_finale2":[253,241],"B18_cheminee":[184,254],"B18_toit":[251,190],"B18_cheminee_lutin":[241,255],"B18_fenetre_enfant":[225,251],"B18_bas_noel":[212,224],"B18_couronne":[241,242],"B18_tapis_neige":[267,153],"B18_boite_lettres":[161,246],"B18_sapin_pot":[166,262],"B18_cadeau_geant":[254,223],"B19_p_accroupi":[258,209],"B19_p_saut":[258,251],"B19_p_atterrit":[258,226],"B19_p_sac":[259,246],"B19_p_penche":[258,227],"B19_p_grimpe":[258,249],"B19_p_tete":[258,193],"B19_p_bonnet":[258,190],"B19_p_mains":[258,179],"B19_p_salut":[257,208],"B19_p_pouce":[258,244],"B19_p_sac_etoile":[258,175]};Object.assign(TV_DIM,TV_DIM2);
Object.assign(TV_DIM,{"B36_berline_bleue":[275,140],"B36_break_vert":[269,148],"B36_camion_bache":[311,191],"B36_camionnette":[256,175],"B36_citerne":[283,177],"B36_demenagement":[262,189],"B36_deneigeuse":[284,177],"B36_pompiers":[291,174],"B36_police":[275,140],"B36_sport_jaune":[265,133],"B36_tracteur_rouge":[231,182],"B36_tracteur_vert":[241,188],"B36_voiture_rouge":[224,145],"B36_bus":[420,175],"B36_benne":[300,185],"B36_taxi":[275,140]});
const TV_C=7,TV_CH=.13,TV_RH=.115,TV_HOP=.17,TV_P=24,TV_X0=-9;
// [image, hauteur en rangées, vitesse min, vitesse max] (colonnes par seconde)
const TV_BIO=[
 {nom:'❄️ Paysage enneigé',safe:['#f1f6ff','#e3edfc'],lane:'#b3c4e0',ligne:'rgba(255,255,255,.6)',
  an:[['B36_deneigeuse',1.2,1.6,2.2],['B36_camion_bache',1.25,1.8,2.4],['B36_tracteur_rouge',1.1,1.2,1.7],['B36_break_vert',0.9,2.8,3.4],['B36_camionnette',1.0,2.4,3],['B36_berline_bleue',0.85,3.4,4.2],['B36_benne',1.2,1.8,2.4],['B36_bus',1.15,2,2.6]],
  blocs:[['B12_sapin',1.3],['B12_sapin_neige',1.7],['B12_rocher',.8]],marges:[['B16_sapins3',2.2],['B16_igloo',1.5],['B16_rochers_glace',1.7]]},
 {nom:'🌾 La plaine',safe:['#d4e6bd','#c8dfaa'],lane:'#b59a74',ligne:'rgba(90,65,40,.35)',
  an:[['B36_tracteur_vert',1.1,1.3,1.8],['B36_tracteur_rouge',1.1,1.2,1.7],['B36_camionnette',1.0,2.4,3],['B36_break_vert',0.9,2.8,3.4],['B36_voiture_rouge',0.8,3.2,4],['B36_demenagement',1.25,1.9,2.5],['B36_benne',1.2,1.8,2.4]],
  blocs:[['B13_botte',.85],['B13_cloture',.8],['B13_arbre_givre',1.7],['B13_epouvantail',1.5]],marges:[['B16_grange',2],['B16_moulin',2.8],['B16_bosquet',1.7]]},
 {nom:'🏙️ La ville',safe:['#cfcbc8','#c3bfbc'],lane:'#3b404c',ligne:'rgba(255,255,255,.75)',
  an:[['B36_voiture_rouge',0.8,3.2,4],['B36_berline_bleue',0.85,3.4,4.2],['B36_sport_jaune',0.72,4,4.8],['B36_pompiers',1.2,2.8,3.5],['B36_police',.85,3.6,4.4],['B36_police',.85,3.6,4.4],['B36_camion_bache',1.25,1.8,2.4],['B36_citerne',1.15,1.7,2.2],['B36_camionnette',1.0,2.4,3],['B36_bus',1.15,2.6,3.2],['B36_bus',1.15,2.6,3.2],['B36_taxi',.85,3.6,4.4],['B36_taxi',.85,3.6,4.4],['B36_benne',1.2,1.8,2.4]],
  blocs:[['B14_lampadaire',2],['B14_boite_lettres',1.05],['B14_banc',.8]],marges:[['B16_immeuble_grand',3.2],['B16_immeuble_magasin',2.2],['B16_lampadaire_village',2.2]]},
 {nom:'🎄 Le village de Noël',safe:['#eef3fb','#e0e9f6'],lane:'#8d6c4e',ligne:'rgba(255,255,255,.35)',
  an:[['B36_deneigeuse',1.2,1.6,2.2],['B36_tracteur_vert',1.1,1.3,1.8],['B36_sport_jaune',0.72,4,4.8],['B36_voiture_rouge',0.8,3.2,4],['B36_camionnette',1.0,2.4,3],['B36_demenagement',1.25,1.9,2.5],['B36_pompiers',1.2,2.8,3.5],['B36_police',.85,3.6,4.4],['B36_bus',1.15,2.4,3],['B36_taxi',.85,3.6,4.4],['B36_benne',1.2,1.8,2.4]],
  blocs:[['B15_bonhomme',1.3],['B15_tonneau',.85],['B15_sapin_noel',1.7],['B17_lampadaire',2],['B17_porte_cadeaux',1.3]],marges:[['B17_maison_rouge',2.2],['B17_maison_bleue',2.2],['B17_maison_colombages',2.2],['B17_maison_verte',2.5],['B17_boulangerie',1.9],['B17_marche',1.8],['B17_sapin_geant',3],['B17_fontaine',1.6],['B16_eglise',2.8]]},
 {nom:'🏭 La zone industrielle',safe:['#a09f98','#939289'],lane:'#45484f',ligne:'rgba(240,200,60,.7)',
  an:[['B36_camion_bache',1.25,2,2.7],['B36_citerne',1.15,1.9,2.5],['B36_benne',1.2,2,2.7],['B36_demenagement',1.25,2.1,2.8],['B36_camionnette',1.0,2.6,3.3],['B36_tracteur_rouge',1.1,1.3,1.8],['B36_benne',1.2,2,2.7]],
  blocs:[['X_futs',1],['X_futs',1],['B15_tonneau',.85]],marges:[['X_usine',1],['X_pollueur',1],['X_entrepot',1],['X_grue',1],['X_containers',1],['X_usine',1],['X_pollueur',1]]},
 {nom:'🛣️ L\'autoroute',safe:['#a9b59a','#9dab8e'],lane:'#34373d',ligne:'rgba(255,255,255,.85)',run:4,p:.86,
  an:[['B36_voiture_rouge',0.8,4,5.4],['B36_berline_bleue',0.85,4.2,5.6],['B36_sport_jaune',0.72,5,6.4],['B36_break_vert',0.9,3.8,5],['B36_camionnette',1.0,3.2,4.2],['B36_camion_bache',1.25,2.6,3.4],['B36_bus',1.15,3.2,4.2],['B36_taxi',.85,4.4,5.6],['B36_police',.85,4.8,6],['B36_citerne',1.15,2.4,3.2]],
  blocs:[['X_glissiere',1],['X_glissiere',1],['B14_lampadaire',2]],marges:[['X_lampe',1],['X_panneau',1],['X_lampe',1],['X_glissiere',1]]},
 {nom:'🚉 La gare',safe:['#a7adb3','#9aa1a8'],lane:'#7a756e',ligne:'rgba(0,0,0,0)',
  an:[],blocs:[['X_pole',1],['B14_banc',.8],['X_pole',1]],marges:[['X_gare',1],['X_pole',1],['B14_lampadaire',2],['X_pole',1]]}
];
const TV_ORDRE=[0,1,4,2,5,6,3];   // ordre du voyage : neige, plaine, industrie, ville, autoroute, gare, village
// trains : [clé modèle, longueur en m, vitesse en colonnes/s]
// convois : poids de tirage, vitesse (colonnes/s, adultes), liste des voitures [clé, longueur en m, retournée ?]
const TV_LC={X_tgv:22,X_tgv_mid:18.7,X_rer:20,X_metro:16,X_tram:14,X_fret_loco:19,X_wagon_cont:19,X_wagon_cit:15,X_wagon_couv:15};
const TV_CONVOIS=[
 {w:3,v:34,cars:()=>{const a=[['X_tgv',0]];for(let i=0;i<6;i++)a.push(['X_tgv_mid',0]);a.push(['X_tgv',1]);return a}},          // TGV : rame de 8 voitures, à toute vitesse
 {w:2.5,v:16,cars:()=>[['X_rer',0],['X_rer',0],['X_rer',1]]},                                                                   // RER : 3 rames accouplées
 {w:1.5,v:13,cars:()=>[['X_metro',0],['X_metro',0],['X_metro',0],['X_metro',1]]},                                               // métro : 4 rames
 {w:1.2,v:10,cars:()=>[['X_tram',0],['X_tram',1]]},                                                                             // tram : 2 rames
 {w:2,v:6.5,fret:1,cars:()=>{const a=[['X_fret_loco',0]],t=['X_wagon_cont','X_wagon_cit','X_wagon_couv','X_wagon_cont'];for(let i=0;i<8;i++)a.push([tvPick(t),0]);return a}}   // marchandises : locomotive + 8 wagons, lent
];
const tvAsp=k=>{const d=TV_DIM[k];return d?d[0]/d[1]:1};
const tvPick=a=>a[Math.floor(Math.random()*a.length)];
// longueurs réelles des véhicules (en mètres) ; 1 mètre = TV_KV colonne (les modèles 3D sont construits en mètres)
const TV_KV=.36,TV_VL={X_tgv:22,X_tgv_mid:18.7,X_fret_loco:19,X_wagon_cont:19,X_wagon_cit:15,X_wagon_couv:15,X_rer:20,X_metro:16,X_tram:14,voiture_rouge:3.95,berline_bleue:4.75,sport_jaune:4.45,break_vert:4.85,taxi:4.75,police:4.75,camionnette:5.4,bus:11.6,camion_bache:8.6,citerne:9.2,demenagement:8.2,benne:7.6,tracteur_rouge:4.3,tracteur_vert:4.3,pompiers:9,deneigeuse:8.2};
const tvLen=(k,f)=>(TV_VL[k.replace('B36_','')]||5)*TV_KV*(f||1);
const TV_TF=.85;   // les trains sont un peu réduits pour tenir dans la largeur d'une rangée   // longueur en colonnes (f = 1,15 pour Alix : un peu plus gros)
const tvHW=(k,f,easy)=>tvLen(k,f)*(easy?.3:.36)+(easy?.12:.1);   // demi-largeur de collision, en colonnes
function mjtLane(bio,easy){
  const B=TV_BIO[bio],kinds=[],n=Math.random()<.45?2:1;
  for(let i=0;i<n;i++){const a=tvPick(B.an);if(!kinds.some(k=>k[0]===a[0]))kinds.push(a)}
  const dir=Math.random()<.5?1:-1,fac=easy?.55:MJK(),objs=[];
  const v=(kinds[0][2]+Math.random()*(kinds[0][3]-kinds[0][2]))*fac;   // UNE seule vitesse par voie : deux véhicules ne peuvent plus se rattraper ni se traverser
  const items=[];let tot=0;
  for(let i=0;i<12;i++){const k=kinds[i%kinds.length],h=easy?1.15:1,L=tvLen(k[0],h),g=(easy?4.2:2.4)+Math.random()*(easy?3:2.2);
    if(items.length>=2&&tot+L+g>TV_P)break;items.push({k,h,L,g});tot+=L+g}
  const extra=(TV_P-tot)/items.length;let cur=0;
  for(const it of items){const c=cur+it.L/2;cur+=it.L+it.g+extra;
    objs.push({x0:c,key:it.k[0],vi:mjtVi(it.k[0]),f:it.h,h:it.h,hw:tvHW(it.k[0],it.h,easy),v})}
  return{t:'lane',bio,dir,objs};
}
function mjtRail(bio,easy,dir,ph0){   // voie ferrée : un convoi passe à intervalles réguliers, précédé d'un avertissement (feux rouges, barrières qui se ferment)
  let tot=0;for(const c of TV_CONVOIS)tot+=c.w;let q=Math.random()*tot,cv=TV_CONVOIS[0];for(const c of TV_CONVOIS){if((q-=c.w)<=0){cv=c;break}}
  const cars=cv.cars(),K=TV_KV*TV_TF,gap=.5;let C=0;for(const c of cars)C+=(TV_LC[c[0]]+gap)*K;
  const dist=20+C+4,v=cv.v*(easy?.7:1),pass=dist/v,lo=easy?1.6:.55,warn=lo+(easy?3.2:1.5),end=warn+pass+.9,T=end+lo+(easy?4.5:2.2)+(cv.fret?3:0)+Math.random()*(easy?3:2.5);
  const rail={T,warn,pass,end,lo,ph:ph0!=null?ph0:Math.random()*T},objs=[];let acc=0;
  cars.forEach((c,i)=>{const L=TV_LC[c[0]]*K,off=C/2-acc-(L+gap*K)/2;acc+=L+gap*K;
    objs.push({x0:0,key:c[0],vi:0,f:TV_TF,h:TV_TF,hw:L/2+gap*K/2+.06,v:0,fl:c[1],off,lead:i===0,rail:{T,warn,pass,end,ph:0,dist,dir},rl:1})});
  return{t:'lane',bio,dir,rail,objs};
}
function mjtSafe(bio,first,easy,peage){
  const B=TV_BIO[bio],blk=[],marg=[];
  if(!first){const nb=Math.random()<.5?1:2;for(let i=0;i<nb;i++){const c=Math.floor(Math.random()*TV_C);if(!blk.some(b=>Math.abs(b.c-c)<2)){const d=tvPick(B.blocs);blk.push({c,key:d[0],h:d[1]})}}}
  for(const side of[-1,1])if(Math.random()<.75){const d=tvPick(B.marges);marg.push({side,key:d[0],h:d[1]})}
  if(first)marg.push({side:1,key:'B16_panneau',h:1.5,pan:true});
  if(peage){blk.length=0;marg.length=0;for(const c of[1,3,5])blk.push({c,key:'X_guerite',h:1});return{t:'safe',bio,blk,marg,first,peage:true}}
  return{t:'safe',bio,blk,marg,first};
}
function mjtNew(easy){
  const B=8,rows=[{t:'safe',bio:0,blk:[],marg:[{side:-1,key:'B16_sapins3',h:2.2},{side:1,key:'B12_sapin_neige',h:1.7}],first:true,depart:true}];
  let run=0,prevBlk=false,dirR=Math.random()<.5?1:-1;
  for(const k of TV_ORDRE)for(let i=0;i<B;i++){
    const first=i===0;
    if(k===6){   // la gare : une voie ferrée toutes les deux rangées, quai entre les deux
      if(i%2===1){dirR=-dirR;rows.push(mjtRail(k,easy,dirR));run=0;prevBlk=false}
      else{const r=mjtSafe(k,first,easy);if(prevBlk)r.blk=[];if(i===2)r.marg=r.marg.filter(m=>m.pan).concat([{side:Math.random()<.5?-1:1,key:'X_gare',h:1}]);rows.push(r);prevBlk=r.blk.length>0}
      continue}
    if(k===5&&i===4){const r=mjtSafe(k,false,easy,true);const pv=rows[rows.length-1];if(pv&&pv.t==='safe')pv.blk=[];rows.push(r);run=0;prevBlk=true;continue}
    const Bk=TV_BIO[k],lane=!first&&run<(Bk.run||3)&&Math.random()<((Bk.p||.74)-(easy?.16:0));
    if(lane){rows.push(mjtLane(k,easy));run++;prevBlk=false}
    else{const r=mjtSafe(k,first,easy);if(prevBlk)r.blk=[];rows.push(r);run=0;prevBlk=r.blk.length>0}
  }
  rows.push({t:'fin',bio:3,blk:[],marg:[]});
  return{D:90,notimer:false,t:0,done:null,ev:[],easy,asp:2,rows,N:rows.length-1,
    c:3,r:0,hop:null,q:null,stun:0,inv:0,lives:3,max:3,chase:-3.4,cam:0,bio:0,bioT:-9,down:null,best:0};
}
function mjtX(R,o,t){
  if(o.rl){const r=o.rail,ph=(((t+R.rail.ph)%r.T)+r.T)%r.T,u=(ph-r.warn)/r.pass;if(u<0||u>1)return-99;return 3+R.dir*(-r.dist/2+r.dist*u+(o.off||0))}
  const p=(((o.x0+R.dir*o.v*t)%TV_P)+TV_P)%TV_P;return TV_X0+p}
function mjtBlocked(s,r,c){const R=s.rows[r];return!!(R&&R.t==='safe'&&R.blk.some(b=>b.c===c))}
function mjtHop(s,dc,dr){
  if(s.done||s.fin||s.stun>0)return false;
  if(s.hop){s.q=[dc,dr];return false}
  const tc=s.c+dc,tr=s.r+dr;
  if(tc<0||tc>=TV_C||tr<0||tr>s.N){s.ev.push({k:'bump'});return false}
  if(mjtBlocked(s,tr,tc)){s.ev.push({k:'bump'});return false}
  s.hop={t:0,dur:TV_HOP,fr:s.r,fc:s.c,tr,tc,back:false};s.ev.push({k:'saut',dr});return true;
}
function mjtDown(s,fx,fy){s.down={x:fx,y:fy,used:false}}
function mjtMove(s,fx,fy){
  const d=s.down;if(!d||d.used)return;
  const dx=(fx-d.x)*s.asp;if(Math.abs(dx)>.06){d.used=true;mjtHop(s,dx>0?1:-1,0)}
}
function mjtUp(s){const d=s.down;s.down=null;if(d&&!d.used)mjtHop(s,0,1)}
function mjtKey(s,k){
  if(k==='ArrowUp'||k===' '||k==='w')mjtHop(s,0,1);else if(k==='ArrowLeft'||k==='a')mjtHop(s,-1,0);else if(k==='ArrowRight'||k==='d')mjtHop(s,1,0);
}
function mjtHit(s,why){
  if(s.inv>0||s.done)return;
  if(!s.easy)s.lives--;
  s.ev.push({k:why==='rafale'?'rafale':'hit'});
  s.stun=.55;s.inv=1.5;
  const fr=s.hop?s.hop.fr:s.r,fc=s.hop?s.hop.fc:s.c;s.hop=null;s.q=null;s.r=fr;s.c=fc;
  if(why==='rafale')s.chase=s.r-3.4;
  if(s.r>0){ // recul d'une rangée (colonne libre la plus proche)
    let tc=s.c;if(mjtBlocked(s,s.r-1,tc)){for(let d=1;d<TV_C;d++){if(tc+d<TV_C&&!mjtBlocked(s,s.r-1,tc+d)){tc+=d;break}if(tc-d>=0&&!mjtBlocked(s,s.r-1,tc-d)){tc-=d;break}}}
    s.hop={t:0,dur:.22,fr:s.r,fc:s.c,tr:s.r-1,tc,back:true};
  }
  if(!s.easy&&s.lives<=0)s.done='lose';
}
const TV_FIN=3.9,TV_VIDE={t:'safe',bio:3,blk:[],marg:[]};
function mjtUpdate(s,dt){
  if(s.done)return;
  if(s.fin){s.fin.t+=dt;s.t+=dt;if(s.fin.t>=TV_FIN)s.done='win';return}
  s.t+=dt;s.stun=Math.max(0,s.stun-dt);s.inv=Math.max(0,s.inv-dt);
  s.sndT=(s.sndT||0)-dt;
  if(s.sndT<=0){s.sndT=.3;let nb=0;
    for(let i=Math.max(0,s.r-3);i<=Math.min(s.N,s.r+6)&&i<s.rows.length&&nb<3;i++){const R=s.rows[i];if(!R||!R.objs)continue;
      for(const o of R.objs){
        if(o.rl){if(!o.lead)continue;const ph=(((s.t+R.rail.ph)%R.rail.T)+R.rail.T)%R.rail.T,cn=Math.floor((s.t+R.rail.ph)/R.rail.T),dr=Math.abs(i-s.r);
          if(o.cn!==cn&&dr<6){o.cn=cn;s.ev.push({k:'cloche',v:Math.max(.3,1-dr/6)});o.hz=false}
          if(!o.hz&&ph>=R.rail.warn&&dr<6){o.hz=true;s.ev.push({k:'train',v:Math.max(.3,1-dr/6)})}
          continue}
        const dx=mjtX(R,o,s.t)-s.c,d=Math.hypot(dx,(i-s.r)*1.3);if(d>8)continue;
        o.st=(o.st==null?Math.random()*2.5:o.st)-.3;o.hk=(o.hk||0)-.3;
        const vol=Math.max(.12,1-d/8),k=o.key,flic=k==='B36_police',pomp=k==='B36_pompiers';
        if(i===s.r&&Math.abs(dx)<2.4&&o.hk<=0&&!flic&&!pomp&&Math.random()<.5){s.ev.push({k:/camion|citerne|demenag|deneig|bus|benne/.test(k)?'klaxon_c':'klaxon_v',v:Math.max(.5,vol)});o.hk=3;nb++;continue}
        if(o.st>0)continue;o.st=2.4+Math.random()*1.4;nb++;
        if(flic||pomp)s.ev.push({k:flic?'sirene_c':'sirene_p',v:vol});
        else s.ev.push({k:/tracteur/.test(k)?'m_tracteur':/camion|citerne|demenag|deneig|bus|benne/.test(k)?'m_camion':'m_voiture',v:vol,r:/sport/.test(k)?1.25:/deneig/.test(k)?.85:/camionnette/.test(k)?.85:1});
        if(Math.random()<.07&&d<5&&!flic&&!pomp)s.ev.push({k:/camion|citerne|demenag|deneig|bus|benne/.test(k)?'klaxon_c':'klaxon_v',v:vol*.8})}}}
  if(s.hop){
    s.hop.t+=dt;
    if(s.hop.t>=s.hop.dur){
      const h=s.hop;s.r=h.tr;s.c=h.tc;s.hop=null;
      if(!h.back){s.ev.push({k:'pose',n:s.rows[s.r].bio});if(s.r>s.best){s.best=s.r;const b=s.rows[s.r].bio;if(b!==s.bio){s.bio=b;s.bioT=s.t;s.ev.push({k:'bio',b})}}}
      if(s.r>=s.N){s.fin={t:0};s.ev.push({k:'fin'});return}
    }
  }
  if(!s.hop&&s.q&&s.stun<=0){const q=s.q;s.q=null;mjtHop(s,q[0],q[1])}
  // collision avec la voie où se trouve le Père Noël
  const row=s.hop?(s.hop.t<s.hop.dur*.5?s.hop.fr:s.hop.tr):s.r,R=s.rows[row];
  if(R&&R.t==='lane'&&s.inv<=0){
    const x=s.hop?s.hop.fc+(s.hop.tc-s.hop.fc)*Math.min(1,s.hop.t/s.hop.dur):s.c;
    for(const o of R.objs){if(Math.abs(mjtX(R,o,s.t)-x)<o.hw){mjtHit(s,'obstacle');break}}
  }
  // rafale de neige (adultes) : rattrape celui qui reste immobile
  if(!s.easy&&!s.done){
    s.chase+=(.3+.14*Math.min(1,s.t/s.D))*dt;
    if(s.r-s.chase<1.0)mjtHit(s,'rafale');
  }
  const tgt=s.hop?s.hop.fr+(s.hop.tr-s.hop.fr)*Math.min(1,s.hop.t/s.hop.dur):s.r;
  s.cam+=(tgt-s.cam)*(1-Math.exp(-9*dt));
  if(!s.done&&s.t>=s.D)s.done='temps';
}
/* ---- dessin ---- */
function mjtSpr(g,key,cx,by,h,flip,alpha,rot){
  const im=MJ.img[key];if(!im||!im.naturalWidth)return;
  const w=h*im.naturalWidth/im.naturalHeight;
  g.save();if(alpha!=null)g.globalAlpha=alpha;g.translate(cx,by);if(rot)g.rotate(rot);if(flip)g.scale(-1,1);g.drawImage(im,-w/2,-h,w,h);g.restore();
}
function mjtHash(a,b){const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
const TV_SEQ=[['B19_p_accroupi',0,.4,.55],['B19_p_saut',.4,.8,.55],['B19_p_atterrit',.8,1.2,.55],['B19_p_sac',1.2,1.65,.55],['B19_p_penche',1.65,2.05,.5],['B19_p_grimpe',2.05,2.45,.5],['B19_p_tete',2.45,2.85,.42],['B19_p_bonnet',2.85,3.15,.42],['B19_p_mains',3.15,3.4,.42],['B19_p_salut',3.4,3.65,.42],['B19_p_pouce',3.65,99,.42]];
function mjtFinale(g,s,W,H,tm){
  const t=s.fin.t,a=Math.min(1,t*2.5);
  g.save();g.globalAlpha=a;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#050b2e');gr.addColorStop(.6,'#16286a');gr.addColorStop(1,'#3a4f9a');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='#fff';for(let i=0;i<70;i++){const x=mjtHash(i,1)*W,y=mjtHash(1,i)*H*.6,r=.8+mjtHash(i,i)*1.8;g.globalAlpha=a*(.5+.5*Math.sin(tm*2+i));g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
  g.globalAlpha=a;g.fillStyle='#fff6c8';g.beginPath();g.arc(W*.82,H*.2,H*.07,0,6.283);g.fill();g.fillStyle='#16286a';g.beginPath();g.arc(W*.82+H*.025,H*.2-H*.01,H*.065,0,6.283);g.fill();
  g.fillStyle='#eef3ff';g.beginPath();g.ellipse(W/2,H*.9,W*.55,H*.22,0,0,6.283);g.fill();
  mjtSpr(g,'B17_maison_bleue',W*.13,H*.8,H*.34,false);mjtSpr(g,'B17_maison_rouge',W*.87,H*.82,H*.36,false);mjtSpr(g,'B17_sapin_geant',W*.27,H*.84,H*.42,false);mjtSpr(g,'B17_boulangerie',W*.73,H*.78,H*.3,false);
  g.fillStyle='rgba(20,30,90,.18)';g.beginPath();g.ellipse(W/2,H*.86,H*.3,H*.05,0,0,6.283);g.fill();
  let f=TV_SEQ[TV_SEQ.length-1];for(const q of TV_SEQ)if(t>=q[1]&&t<q[2]){f=q;break}
  const lift=f[0]==='B19_p_saut'?Math.sin((t-f[1])/(f[2]-f[1])*Math.PI)*H*.12:0;
  mjtSpr(g,f[0],W/2,H*.88-lift,H*f[3],false);
  // fumée de cheminée et étincelles quand le Père Noël est entré
  if(t>2.9){for(let i=0;i<14;i++){const u=((t*.7+i/14)%1),x=W/2+Math.sin(u*6+i)*H*.04+u*H*.05,y=H*.62-u*H*.3;g.globalAlpha=a*(1-u)*.55;g.fillStyle='#fff';g.beginPath();g.arc(x,y,H*(.015+u*.03),0,6.283);g.fill()}
    for(let i=0;i<16;i++){const u=((t-2.9)*.8+i*.13)%1,an=i*2.4;g.globalAlpha=a*(1-u);g.fillStyle=i%2?'#ffe48a':'#fff';const x=W/2+Math.cos(an)*u*H*.35,y=H*.68-Math.abs(Math.sin(an))*u*H*.4;g.beginPath();g.arc(x,y,H*.008,0,6.283);g.fill()}}
  g.globalAlpha=a;g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<50;i++){const x=(mjtHash(i,3)*W+Math.sin(tm+i)*20)%W,y=((mjtHash(3,i)*H+tm*(50+i%5*20))%H);g.beginPath();g.arc(x,y,1.5+i%3,0,6.283);g.fill()}
  g.restore();
}
function mjtHud(g,s,W,H,me,tm){
  const u=H/720,c=mjCol(W,H);
  mjHudNom(g,PLAYERS[me],W,H);
  if(!s.easy)mjHudCoeurs(g,s,W,H,'B11',false);
  // progression du voyage : 7 étapes
  mjHudBarre(g,s,W,H,s.best/s.N,'B11_santa_dos',40,false);
  g.fillStyle='rgba(8,14,46,.8)';for(let i=1;i<7;i++)g.fillRect(c.x0+c.w*i/7-1,153*u,2,16*u);
}
function mjTraversee(me){
  return mjRunner(me,{
    son:MJ_SON.traversee,
    mode:'WebGL',nouveau:mjtNew,maj:mjtUpdate,dessin:mjtDrawGL,hud:mjtHud,
    tap:(s,fx,fy)=>mjtDown(s,fx,fy),drag:(s,fx,fy)=>mjtMove(s,fx,fy),up:s=>mjtUp(s),clavier:(s,k)=>mjtKey(s,k),
    evenement:(e,s,fx,cv)=>{
      if(e.k==='saut'){}
      else if(e.k==='hit'){cv.style.transform='translate('+(Math.random()*18-9)+'px,'+(Math.random()*10-5)+'px)'}
      else if(e.k==='rafale'){cv.style.transform='translate('+(Math.random()*14-7)+'px,'+(Math.random()*8-4)+'px)'}
      else if(e.k==='bio'){}
      else if(e.k==='fin'){}
      else if(e.k==='bump'){}
    },
    intro:['La grande traversée !','Touche pour sauter en avant, glisse pour aller sur le côté.','Évite les véhicules et les trains jusqu\'au village !']
  });
}
