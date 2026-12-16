/* ---- Mini-jeu : LA DESCENTE EN LUGE (v3.102) ----
   Vue 3D derrière le Père Noël sur sa luge. La pente défile toute seule et accélère ; 3 voies (gauche, milieu, droite) :
   il change de voie tout de suite.
   Le parcours est tiré au hasard à chaque partie (virages, 4 décors qui se succèdent dans un ordre différent) :
   - PORTES de slalom (deux piquets) : passer entre les piquets = une porte de gagnée ;
   - TREMPLINS : on décolle, on est en l'air environ 1 s (aucun obstacle ne touche) et on ramasse des étoiles (6 étoiles = +1 cœur) ;
   - OBSTACLES : rochers, troncs, bonhommes de neige, rennes qui traversent la piste. Un choc = −1 cœur et la luge ralentit.
   v3.103 : 4 VOIES ; adultes : deux flèches (gauche / droite, comme le traîneau), chaque appui = UNE voie de décalage (`mjgMove`) ; Alix : mêmes flèches (v3.105).
   Adultes : 3 cœurs, ≈ 60 s, 12 portes, il en faut 9 pour gagner, vitesse 3,6 → 16 rangées/s (courbe convexe, v3.104), obstacles de plus en plus serrés (jamais impossibles à atteindre à une voie par appui).
   Alix : vitesse 1,8 → 3,2, pas de chrono ni de cœurs (un choc ne fait que ralentir), 3 portes larges (bonus), il gagne en arrivant en bas.
   Règles : mjgNew / mjgUpdate / mjgLane (testables sans écran) ; dessin : mjgDraw. Tout est dessiné en code (sauf le Père Noël, images déjà embarquées). */
const MJG_ADU={v0:3.6,v1:16,e:2.2,T:120,gap0:.8,gap1:.33,gates:24,need:18,ramps:10},MJG_ALIX={v0:3.5,v1:3.5,e:1,T:120,gap0:1.6,gap1:1.2,gates:4,need:0,ramps:5};   // v3.104 : adultes 3,6 → 16 rangées/s, courbe très convexe
const MJG_D0=2.6,MJG_FIN=2;
function mjgV(t,easy){const P=easy?MJG_ALIX:MJG_ADU,p=Math.min(1,t/P.T);return(P.v0+(P.v1-P.v0)*Math.pow(p,P.e))*(easy?1:MJK())}
function mjgOff(s,r){return(Math.sin(r*.035+s.ph[0])+.5*Math.sin(r*.09+s.ph[1]))*Math.min(1,Math.max(0,(r-8)/25))}   // décalage latéral de la piste (virages), en voies
// v3.104 : relief vertical de la pente (bosses et creux) : positif = plus haut ; la piste plonge derrière une crête
function mjgHz(s,r){return(Math.sin(r*.12+s.ph[2])+.7*Math.sin(r*.29+s.ph[3])+.5*Math.sin(r*.05+s.ph[0])+.9*Math.sin(r*.035+s.ph[1]))*Math.min(1,Math.max(0,(r-6)/18))}
const MJG_NT=7;   // v3.179 : 5 décors (sapins, falaise, village, glace, grotte de cristal)
const MJG_WT=[1,1,1,1,2.4,1,1.3],MJG_WS=8.7;   // v3.180 : la grotte (décor 4) dure 2,4 fois plus longtemps que les autres décors
function mjgTheme(s,r){const u=Math.max(0,r)/s.N*MJG_WS;let c=0;for(let i=0;i<MJG_NT;i++){c+=MJG_WT[s.order[i]];if(u<c)return s.order[i]}return s.order[MJG_NT-1]}
function mjgCaveRange(s){if(s.cave)return s.cave;let c=0,a=0,b=s.N;for(let i=0;i<MJG_NT;i++){const w=MJG_WT[s.order[i]]/MJG_WS*s.N;if(s.order[i]===4){a=Math.round(c);b=Math.round(c+w)}c+=w}return s.cave={a,b}}
function mjgNew(easy){
  const P=easy?MJG_ALIX:MJG_ADU,tr=[0];
  let pos=0,t=0,posT=0;
  while(t<P.T+30){pos+=mjgV(t,easy)*.01;t+=.01;if(Math.abs(t-P.T)<.005)posT=pos;while(tr.length<=Math.floor(pos))tr.push(t)}
  const N=Math.floor(posT)-4,rows=[];
  for(let k=0;k<=N+2;k++)rows.push({o:[],g:-1,gs:null,r:-1,st:-1,stg:false});
  const vAt=k=>mjgV(tr[Math.min(k,tr.length-1)],easy),lib=new Array(N+3).fill(false),gateRows=[];
  // v3.171 : 2 tunnels dans la montagne (≈ 8 s chacun) ; dans un tunnel les rennes sont remplacés par des hérissons
  const order=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);
  const tun=[];for(const [f0,f1] of[[.2,.265],[.5,.565],[.8,.865]]){let a=tr.findIndex(x=>x>=f0*P.T),b=tr.findIndex(x=>x>=f1*P.T);if(a<0)a=N-40;if(b<0||b>N-10)b=N-10;if(b-a>=8)tun.push({a,b})}
  {const cv=mjgCaveRange({order,N});for(let i=tun.length-1;i>=0;i--)if(tun[i].b>=cv.a-6&&tun[i].a<=cv.b+6)tun.splice(i,1)}   // v3.180 : pas de tunnel dans la grotte
  const inTun=k=>tun.some(T=>k>=T.a&&k<=T.b);
  for(let i=0;i<P.gates;i++){const k=Math.round(14+(N-30)*(i+.5)/P.gates+(Math.random()-.5)*4);rows[k].g=Math.floor(Math.random()*4);gateRows.push(k)}
  for(let i=0;i<P.ramps;i++){
    let k=Math.round(20+(N-44)*(i+.5)/P.ramps+(Math.random()-.5)*6);
    if(gateRows.some(q=>Math.abs(q-k)<4))k+=5;
    for(const T of tun)if(k>=T.a-7&&k<=T.b+1)k=(k-T.a<T.b-k)?Math.max(12,T.a-9):T.b+5;
    k=Math.min(k,N-8);
    const c=Math.floor(Math.random()*4);rows[k].r=c;for(let j=2;j<=4;j++)rows[k+j].st=c;
    const L=Math.ceil(vAt(k)*1.0)+3;for(let j=-2;j<=L&&k+j<=N;j++)lib[k+j]=true;
  }
  const thK=k=>mjgTheme({order,N},k);
  let k=9,sure=1;   // sure = voie de départ supposée du joueur (pour garder le parcours atteignable à une voie par appui)
  while(k<N-5){
    const p=k/N,vloc=vAt(k),gapT=P.gap0+(P.gap1-P.gap0)*p,gaps=Math.max(2,Math.ceil(gapT*vloc));
    if(lib[k]){k++;continue}
    const gz=gateRows.filter(q=>k>=q-3&&k<=q+1).map(q=>rows[q].g);   // la voie d'une porte proche reste libre
    const maxMove=easy?3:Math.max(1,Math.min(3,Math.floor(gapT/.3)));
    let bloques=null;
    for(let essai=0;essai<12&&!bloques;essai++){
      const nb=easy?1:(Math.random()<.15+.5*p?(Math.random()<.25+.3*p?3:2):1);
      let bl=[0,1,2,3].sort(()=>Math.random()-.5).slice(0,nb).filter(c=>!gz.includes(c));
      const libres=[0,1,2,3].filter(c=>!bl.includes(c));
      if(libres.length&&libres.some(c=>Math.abs(c-sure)<=maxMove))bloques=bl;
    }
    if(!bloques)bloques=[[0,1,2,3].filter(c=>c!==sure&&!gz.includes(c))[0]].filter(c=>c!=null);
    for(const c of bloques){
      const dedans=inTun(k),kind=(dedans?['rock','trunk','hog','hog']:thK(k)===4?['rock','stal','stal','hog']:['rock','trunk','snow',Math.random()<.5?'fox':'deer'])[Math.floor(Math.random()*4)],o={kind,lane:c,seed:Math.random()*100,hit:false};
      if(kind==='deer'||kind==='hog'||kind==='fox'){const autres=[0,1,2,3].filter(x=>x!==c);o.from=autres[Math.floor(Math.random()*autres.length)]}
      rows[k].o.push(o);
    }
    const libres=[0,1,2,3].filter(c=>!bloques.includes(c)).sort((x,y)=>Math.abs(x-sure)-Math.abs(y-sure));
    if(libres.length)sure=libres[0];
    k+=gaps;
  }
  return{tun,tk:0,D:easy?99999:P.T+8,notimer:easy,t:0,done:null,ev:[],easy,rows,N,last:N,pos:0,speed:P.v0,lane:1,lx:1,nk:1,air:null,fin:null,pop:0,inv:0,slow:0,
    lives:easy?6:3,max:easy?6:3,best:0,gates:0,gseen:0,need:P.need,nG:P.gates,stars:0,hits:0,dead:0,pw:[],ph:[Math.random()*6.28,Math.random()*6.28,Math.random()*6.28,Math.random()*6.28],order};
}
function mjgLane(s,c){
  if(s.done||s.fin||s.dead>0)return false;
  c=Math.max(0,Math.min(3,c));if(c===s.lane)return false;
  s.lane=c;s.ev.push({k:'voie'});return true;
}
function mjgMove(s,d){return mjgLane(s,s.lane+d)}   // une flèche = une voie de décalage
function mjgKey(s,k){
  if(k==='ArrowLeft'||k==='a'||k==='q')mjgMove(s,-1);else if(k==='ArrowRight'||k==='d')mjgMove(s,1);
}
/* ---- gerbes de poudreuse (v3.175) : décollage et atterrissage de la luge. Positions relatives à la luge : x latéral, y hauteur, z en rangées. ---- */
function mjgPoudre(s,grand){
  const n=grand?90:30,R=Math.random;s.pw=s.pw||[];
  for(let i=0;i<n;i++){
    const f=R();
    {const sg=R()<.5?-1:1;s.pw.push(grand?{x:sg*(.12+R()*.35),y:.03+R()*.14,z:(R()-.3)*.8+.15,vx:sg*(.6+R()*2.0),vy:1.2+R()*3.8*(1-f*.3),vz:(R()-.4)*2.4,a:0,L:.9+R()*.8,r:.16+R()*.36}
                 :{x:(R()-.5)*.5,y:.03+R()*.08,z:-.5+(R()-.5)*.5,vx:(R()-.5)*1.8,vy:.5+R()*1.5,vz:-R()*2,a:0,L:.55+R()*.5,r:.1+R()*.2})}
  }
}
function mjgPoudreMaj(s,dt){
  const P=s.pw;if(!P||!P.length)return;
  const dr=Math.min(s.speed||0,6)*.3,fx=Math.exp(-1.6*dt),fz=Math.exp(-1.2*dt),fy=Math.exp(-.6*dt);
  let j=0;
  for(let i=0;i<P.length;i++){const p=P[i];p.a+=dt;if(p.a>=p.L)continue;
    p.vy-=6.5*dt;p.vy*=fy;p.vx*=fx;p.vz*=fz;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=(p.vz-dr)*dt;
    if(p.y<.02){p.y=.02;p.vy*=-.15;p.vx*=.5;p.vz*=.5}
    P[j++]=p}
  P.length=j;
}
function mjgCross(s,k){
  const R=s.rows[k];
  if(R.g>=0){
    const ok=s.easy?Math.abs(s.lane-R.g)<=1:s.lane===R.g;
    R.gs=ok?'ok':'ko';s.gseen++;
    if(ok){s.gates++;s.ev.push({k:'porte'})}else s.ev.push({k:'rate'});
  }
  if(R.st>=0&&s.air&&s.lane===R.st&&!R.stg){
    R.stg=true;s.stars++;s.ev.push({k:'etoile'});
    if(s.stars%6===0&&s.lives<s.max){s.lives++;s.ev.push({k:'coeur'})}
  }
  if(R.r>=0&&R.r===s.lane&&!s.air){s.air={t:0,dur:1};s.ev.push({k:'saut'});mjgPoudre(s,false)}
  if(!s.air&&s.inv<=0&&s.dead<=0&&R.o.length){
    for(const o of R.o)if(o.lane===s.lane){
      o.hit=true;s.hits++;s.slow=1;s.inv=.9;s.ev.push({k:'choc',n:o.kind});
      {s.lives--;if(s.lives<=0)s.dead=.7}
      break;
    }
  }
}
function mjgUpdate(s,dt){
  if(s.done)return;
  s.t+=dt;s.inv=Math.max(0,s.inv-dt);s.slow=Math.max(0,s.slow-dt/1.2);s.pop=Math.max(0,s.pop-dt);
  s.lx+=(s.lane-s.lx)*(1-Math.exp(-16*dt));
  if(s.air){s.air.t+=dt;if(s.air.t>=s.air.dur){s.air=null;s.pop=.35;s.ev.push({k:'atterri'});mjgPoudre(s,true)}}
  mjgPoudreMaj(s,dt);
  if(s.fin){
    s.fin.t+=dt;s.pos+=(s.N-s.pos)*(1-Math.exp(-3*dt));
    if(s.fin.t>=MJG_FIN)s.done=s.fin.lose?'lose':'win';
    return;
  }
  if(s.dead>0){s.dead-=dt;if(s.dead<=0){s.done='lose';return}}
  const v=mjgV(s.t,s.easy)*(1-.5*s.slow);s.speed=v;s.pos+=v*dt;if(s.pos>s.best)s.best=s.pos;
  while(s.nk<=s.last&&s.pos>=s.nk-.12){mjgCross(s,s.nk);s.nk++}
  if(!s.done&&!s.fin&&s.dead<=0&&s.pos>=s.N-.6){s.fin={t:0,lose:!s.easy&&s.gates<s.need};s.ev.push({k:'fin'})}
  if(!s.done&&!s.fin&&!s.notimer&&s.t>=s.D)s.done='temps';
}
/* ---- dessin ---- */
function mjgBG(s,W,H,th){
  s.bgs=s.bgs||{};const key=th+'_'+W+'_'+H;if(s.bgs[key])return s.bgs[key];
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),hy=H*.2;
  const SKY=[['#071536','#245a78'],['#3a2a6e','#ff9a6a'],['#050b24','#2a4a8c'],['#07203f','#6cc4ee'],['#0a0620','#34226e'],['#1c3358','#e9bfae'],['#050c26','#38285a']][th];
  let gr=g.createLinearGradient(0,0,0,hy*1.1);gr.addColorStop(0,SKY[0]);gr.addColorStop(1,SKY[1]);g.fillStyle=gr;g.fillRect(0,0,W,hy*1.1);
  if(th!==3&&th!==4&&th!==5){g.fillStyle='#fff';for(let i=0;i<(th===2?150:70);i++){g.globalAlpha=(th===1?.2:.3)+mjtHash(i,5)*.6;g.beginPath();g.arc(mjtHash(i,1)*W,mjtHash(2,i)*hy*.9,.6+mjtHash(i,i)*1.4,0,6.283);g.fill()}g.globalAlpha=1}
  if(th===1){g.fillStyle='#ffe9b0';g.beginPath();g.arc(W*.3,hy*.95,H*.06,0,6.283);g.fill()}
  if(th===0||th===3){for(let k=0;k<3;k++){const col=['90,255,190','120,200,255','190,140,255'][k],base=hy*(.55+k*.12);const ag=g.createLinearGradient(0,base-hy*.5,0,base+hy*.1);ag.addColorStop(0,'rgba('+col+',0)');ag.addColorStop(.6,'rgba('+col+','+(th===3?.12:.22)+')');ag.addColorStop(1,'rgba('+col+',0)');g.fillStyle=ag;g.beginPath();g.moveTo(0,base+hy*.1);for(let i=0;i<=40;i++){const x=W*i/40;g.lineTo(x,base-hy*.3*(.5+.5*Math.sin(i*.35+k*2))-Math.sin(i*.9+k)*hy*.05)}g.lineTo(W,base+hy*.1);g.closePath();g.fill()}}
  if(th===2||th===0){const mx=W*.8,my=hy*.42,mr=H*.034;const hg=g.createRadialGradient(mx,my,mr*.6,mx,my,mr*3.4);hg.addColorStop(0,'rgba(255,246,208,.45)');hg.addColorStop(1,'rgba(255,246,208,0)');g.fillStyle=hg;g.beginPath();g.arc(mx,my,mr*3.4,0,6.283);g.fill();
    const mg=g.createRadialGradient(mx-mr*.3,my-mr*.3,mr*.1,mx,my,mr);mg.addColorStop(0,'#fffdf0');mg.addColorStop(1,'#f3e3a8');g.fillStyle=mg;g.beginPath();g.arc(mx,my,mr,0,6.283);g.fill();g.fillStyle='rgba(190,170,110,.35)';for(const [dx,dy,rr] of[[.3,.2,.18],[-.35,.35,.12],[.05,-.4,.1]]){g.beginPath();g.arc(mx+dx*mr,my+dy*mr,rr*mr,0,6.283);g.fill()}}
  if(th===3){gr=g.createRadialGradient(W/2,hy,0,W/2,hy,W*.45);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,hy*1.2)}
  const MC=['#1b3b5a','#4b3a7a','#17264d','#2f6e96','#1a1240','#4a5f86','#1c2850'][th];
  const MH=i=>hy-H*(.025+.07*Math.abs(Math.sin(i*.8+th))*(.5+.5*Math.sin(i*.31+th*2)));
  g.fillStyle=MC;g.beginPath();g.moveTo(0,hy);for(let i=0;i<=44;i++)g.lineTo(W*i/44,MH(i));g.lineTo(W,hy);g.fill();
  g.fillStyle=th===4?'rgba(255,255,255,0)':'rgba(255,255,255,.75)';for(let i=1;i<44;i++){const y=MH(i);if(y<hy-H*.05){g.beginPath();g.moveTo(W*i/44,y);g.lineTo(W*(i+.55)/44,y+H*.022);g.lineTo(W*(i-.55)/44,y+H*.022);g.closePath();g.fill()}}
  g.fillStyle='rgba(8,24,40,.55)';for(let i=0;i<70;i++){const x=W*i/70+mjtHash(i,3)*8,hh=H*(.012+mjtHash(i,4)*.014);g.beginPath();g.moveTo(x-hh*.3,hy);g.lineTo(x,hy-hh);g.lineTo(x+hh*.3,hy);g.closePath();g.fill()}
  if(th===2){g.fillStyle='#ffd878';for(let i=0;i<26;i++){g.globalAlpha=.5+mjtHash(i,9)*.5;g.fillRect(mjtHash(i,3)*W,hy-H*(.004+mjtHash(i,4)*.02),2.5,2.5)}g.globalAlpha=1}
  const G0=['#dbe8f6','#f1dfe6','#cdd8f0','#a8d2ee','#3c2f78','#e6eef9','#c4cde6'][th],G1=['#f3f8ff','#fff6f4','#e9eeff','#dff2ff','#6a58b4','#fafcff','#e2e8f6'][th];
  gr=g.createLinearGradient(0,hy,0,H);gr.addColorStop(0,G0);gr.addColorStop(1,G1);g.fillStyle=gr;g.fillRect(0,hy,W,H-hy);
  if(th===4){   // v3.179 : plafond de la grotte, stalactites en silhouette + lueurs de cristaux au loin
    g.fillStyle='#07031a';g.beginPath();g.moveTo(0,0);for(let i=0;i<=40;i++){const x=W*i/40,l=H*(.03+.09*mjtHash(i,31)*(i%2?1:.55));g.lineTo(x,l);g.lineTo(x+W/80,l*.15)}g.lineTo(W,0);g.closePath();g.fill();
    for(let i=0;i<9;i++){const x=W*(i+.5)/9+(mjtHash(i,5)-.5)*W*.05,c=['40,225,255','255,70,200','155,95,255'][i%3],gr2=g.createRadialGradient(x,hy*.92,0,x,hy*.92,H*.12);gr2.addColorStop(0,'rgba('+c+',.55)');gr2.addColorStop(1,'rgba('+c+',0)');g.fillStyle=gr2;g.fillRect(x-H*.12,hy*.92-H*.12,H*.24,H*.24)}}
  s.bgs[key]=cv;return cv;
}
function mjgHud(g,s,W,H,me,tm){mjtHud(g,s,W,H,me,tm);mjBtnDessin(g,s,W,H)}   // adultes : les deux flèches rondes du traîneau
