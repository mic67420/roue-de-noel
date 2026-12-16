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
/* préchauffage : un sprite par tick pour ne jamais fabriquer un sprite en pleine partie */
let MJG_WARM=false;
function mjgWarm(){if(MJG_WARM)return;MJG_WARM=true;const q=[];for(let i=0;i<6;i++)q.push(()=>mjgSapinSpr(i));for(let i=0;i<4;i++)q.push(()=>mjgChaletSpr(i));
  const go=()=>{const f=q.shift();if(!f)return;try{f()}catch(e){}setTimeout(go,30)};setTimeout(go,0)}
function mjgNew(easy){mjgWarm();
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
/* ===== v3.106 : éléments de décor plus jolis (tout en code) ===== */
const MJG_CACHE={};
function mjgCv(key,w,h,fn){let c=MJG_CACHE[key];if(!c){c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);MJG_CACHE[key]=c}return c}
function mjgOmbre(g,x,y,rx,ry,a){g.save();g.translate(x,y);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,'rgba(20,40,90,'+a+')');gr.addColorStop(1,'rgba(20,40,90,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,6.283);g.fill();g.restore()}
function mjgLueur(g,x,y,r,col,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+col+','+a+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
/* sapin : 6 variantes dessinées une seule fois (étages festonnés, ombres, neige, guirlandes ou boules) */
function mjgSapinSpr(v){
  return mjgCv('sap'+v,280,400,(g,w,h)=>{
    const cx=w/2,deco=v%3,N=4;
    g.fillStyle='#4a2f1a';g.fillRect(cx-15,h-50,30,50);g.fillStyle='#6e4829';g.fillRect(cx-15,h-50,11,50);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(cx+6,h-50,9,50);
    const dots=[];
    for(let i=0;i<N;i++){
      const by=h-34-i*80,top=by-128+i*16,wd=120-i*27,n=4;
      const path=()=>{g.beginPath();g.moveTo(cx,top);g.lineTo(cx+wd,by-12);for(let k=0;k<n;k++){const x0=cx+wd-2*wd*k/n,x1=cx+wd-2*wd*(k+1)/n;g.quadraticCurveTo((x0+x1)/2,by+14,x1,by-12)}g.closePath()};
      let gr=g.createLinearGradient(cx-wd,0,cx+wd,0);gr.addColorStop(0,'#0e4127');gr.addColorStop(.5,'#1f6a41');gr.addColorStop(1,'#3d9d60');
      path();g.fillStyle=gr;g.fill();
      g.save();path();g.clip();
      g.fillStyle='rgba(4,28,18,.38)';g.fillRect(cx-wd,by-30,wd*2,50);                       // ombre sous l'étage du dessus
      g.strokeStyle='rgba(2,24,14,.35)';g.lineWidth=3;for(let k=1;k<5;k++){g.beginPath();g.moveTo(cx,top+14);g.lineTo(cx-wd+2*wd*k/5,by-10);g.stroke()}   // branches
      // calotte de neige festonnée
      const ys=top+(by-top)*.52,ww=wd*.54;
      g.beginPath();g.moveTo(cx,top-3);g.lineTo(cx+ww,ys);
      for(let k=0;k<4;k++){const x0=cx+ww-2*ww*k/4,x1=cx+ww-2*ww*(k+1)/4;g.quadraticCurveTo((x0+x1)/2,ys+22,x1,ys)}
      g.closePath();gr=g.createLinearGradient(cx-ww,0,cx+ww,0);gr.addColorStop(0,'#bcd2ea');gr.addColorStop(.5,'#eef6ff');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fill();
      g.restore();
      g.fillStyle='#f4faff';for(const sx of[-1,1]){g.beginPath();g.ellipse(cx+sx*wd*.93,by-13,16,8,0,0,6.283);g.fill()}   // paquets de neige sur les pointes
      for(let k=0;k<4;k++){dots.push([cx+(k-1.5)*wd*.4,by-6+(k%2)*4])}
    }
    if(deco===0||deco===2){const cols=['255,70,70','255,214,70','110,190,255','255,255,255'];dots.forEach((d,i)=>{const c=cols[i%4];mjgLueur(g,d[0],d[1],13,c,.6);g.fillStyle='rgb('+c+')';g.beginPath();g.arc(d[0],d[1],4.2,0,6.283);g.fill()})}
    if(deco===1||deco===2){dots.forEach((d,i)=>{if(i%2)return;const gold=i%4===0;g.fillStyle=gold?'#e8b53a':'#d33a3a';g.beginPath();g.arc(d[0]+8,d[1]-26,8,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(d[0]+5,d[1]-29,2.6,0,6.283);g.fill()})}
    if(deco===0){mjgLueur(g,cx,22,34,'255,225,120',.7);g.fillStyle='#ffd23a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?7:16;g.lineTo(cx+Math.cos(a)*rr,26+Math.sin(a)*rr)}g.closePath();g.fill()}
  });
}
function mjgSapin(g,x,y,h,seed){const c=mjgSapinSpr((seed|0)%6);mjgOmbre(g,x,y,h*.3,h*.05,.22);g.drawImage(c,x-h*.35,y-h,h*.7,h)}
function mjgRock(g,x,y,s,seed){
  mjgOmbre(g,x,y,s*.42,s*.08,.35);
  const cx=x,cy=y-s*.2,N=8,P=[];
  for(let i=0;i<N;i++){const a=i*6.283/N+(mjtHash(seed,i+9)-.5)*.3,r=1+(mjtHash(seed,i)-.5)*.34;P.push([cx+Math.cos(a)*s*.36*r,cy+Math.sin(a)*s*.23*r*(a>3.14?1:1.25)-(a>3.14?s*.03:0)])}
  for(let i=0;i<N;i++){const A=P[i],B=P[(i+1)%N],mx=(A[0]+B[0])/2-cx,my=(A[1]+B[1])/2-cy,ang=Math.atan2(my,mx),l=Math.cos(ang+2.4)*.5+.5;  // lumière en haut à gauche
    const c=Math.round(70+l*80);g.fillStyle='rgb('+c+','+(c+8)+','+(c+22)+')';g.beginPath();g.moveTo(cx,cy);g.lineTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.closePath();g.fill()}
  g.lineJoin='round';g.lineWidth=Math.max(1,s*.014);g.strokeStyle='#2f3846';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();
  g.strokeStyle='rgba(20,28,40,.55)';g.lineWidth=Math.max(1,s*.01);g.beginPath();g.moveTo(cx+s*.05,cy-s*.12);g.lineTo(cx+s*.02,cy);g.lineTo(cx+s*.1,cy+s*.1);g.stroke();
  // neige dessus, bord festonné
  
  g.beginPath();g.moveTo(cx-s*.34,cy-s*.03);g.quadraticCurveTo(cx-s*.33,cy-s*.3,cx-s*.04,cy-s*.32);g.quadraticCurveTo(cx+s*.25,cy-s*.32,cx+s*.34,cy-s*.04);
  for(let k=0;k<5;k++){const x1=cx+s*.32-s*.126*(k+1),x0=x1+s*.126;g.quadraticCurveTo((x0+x1)/2,cy-s*(.0-(k%2)*.06),x1,cy-s*.05-(k%3)*s*.012)}
  g.closePath();const gr=g.createLinearGradient(cx-s*.3,0,cx+s*.3,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#cfe0f2');g.fillStyle=gr;g.fill();
  mjgOmbre(g,x,y-s*.01,s*.45,s*.05,.12);
  g.fillStyle='#fff';g.beginPath();g.ellipse(x-s*.3,y-s*.015,s*.08,s*.03,0,0,6.283);g.ellipse(x+s*.31,y-s*.015,s*.09,s*.032,0,0,6.283);g.fill();   // neige au pied
}
function mjgTrunk(g,x,y,s){
  mjgOmbre(g,x,y,s*.55,s*.08,.35);
  const x0=x-s*.44,x1=x+s*.44,yt=y-s*.3,yb=y-s*.03;
  let gr=g.createLinearGradient(0,yt,0,yb);gr.addColorStop(0,'#b0743f');gr.addColorStop(.45,'#7a4721');gr.addColorStop(1,'#3d210e');
  g.fillStyle=gr;g.beginPath();g.moveTo(x0,yt+s*.06);g.quadraticCurveTo(x0,yt,x0+s*.08,yt);g.lineTo(x1-s*.02,yt);g.lineTo(x1-s*.02,yb);g.lineTo(x0+s*.08,yb);g.quadraticCurveTo(x0,yb,x0,yb-s*.06);g.closePath();g.fill();
  g.strokeStyle='rgba(45,22,8,.7)';g.lineWidth=Math.max(1,s*.011);                                // écorce
  for(let i=0;i<7;i++){const xx=x0+s*.1+i*s*.115,wv=(i%2?1:-1)*s*.012;g.beginPath();g.moveTo(xx,yt+s*.02);g.quadraticCurveTo(xx+wv,(yt+yb)/2,xx-wv*.5,yb-s*.01);g.stroke()}
  g.strokeStyle='rgba(255,220,170,.25)';g.beginPath();g.moveTo(x0+s*.06,yt+s*.03);g.lineTo(x1-s*.04,yt+s*.03);g.stroke();
  // bout coupé avec ses cernes
  const ex=x1-s*.02,ey=(yt+yb)/2,ry=(yb-yt)/2;
  g.fillStyle='#e2b887';g.beginPath();g.ellipse(ex,ey,s*.055,ry,0,0,6.283);g.fill();g.strokeStyle='#4d2a12';g.lineWidth=Math.max(1,s*.012);g.stroke();
  g.strokeStyle='rgba(120,70,30,.7)';g.lineWidth=Math.max(.8,s*.007);for(let k=1;k<4;k++){g.beginPath();g.ellipse(ex,ey,s*.055*k/4,ry*k/4,0,0,6.283);g.stroke()}
  // nœud + petite branche
  g.fillStyle='#5a3216';g.beginPath();g.ellipse(x-s*.18,yt+s*.1,s*.035,s*.03,0,0,6.283);g.fill();g.strokeStyle='#3d210e';g.stroke();
  // neige dessus, festonnée, + givre
  g.beginPath();g.moveTo(x0+s*.02,yt+s*.015);g.quadraticCurveTo(x0+s*.04,yt-s*.07,x0+s*.2,yt-s*.055);g.quadraticCurveTo(x+s*.1,yt-s*.09,x1-s*.1,yt-s*.04);g.lineTo(x1-s*.02,yt+s*.02);
  for(let k=0;k<7;k++){const xa=x1-s*.02-(x1-x0-s*.04)*k/7,xb=xa-(x1-x0-s*.04)/7;g.quadraticCurveTo((xa+xb)/2,yt+s*(.07+(k%2)*.04),xb,yt+s*.02)}
  g.closePath();g.fillStyle='#f7fbff';g.fill();g.strokeStyle='rgba(150,175,205,.6)';g.lineWidth=Math.max(1,s*.008);g.stroke();
  g.fillStyle='#fff';g.beginPath();g.ellipse(x0-s*.01,y-s*.02,s*.09,s*.035,0,0,6.283);g.fill();
}
function mjgSnowman(g,x,y,s){
  mjgOmbre(g,x,y,s*.32,s*.06,.35);
  const sph=(cx,cy,r)=>{const gr=g.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.65,'#e6f0fb');gr.addColorStop(1,'#a9bfdb');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,6.283);g.fill()};
  const rr=[[y-s*.17,s*.2],[y-s*.44,s*.15],[y-s*.65,s*.11]];
  for(const [cy,r] of rr)sph(x,cy,r);
  // bras en branches
  g.strokeStyle='#4d2d14';g.lineCap='round';g.lineWidth=Math.max(1.5,s*.022);
  for(const sd of[-1,1]){const bx=x+sd*s*.14,by=y-s*.44;g.beginPath();g.moveTo(bx,by);g.lineTo(x+sd*s*.34,y-s*.55);g.moveTo(x+sd*s*.27,y-s*.52);g.lineTo(x+sd*s*.31,y-s*.44);g.moveTo(x+sd*s*.3,y-s*.54);g.lineTo(x+sd*s*.37,y-s*.6);g.stroke()}
  // écharpe rayée qui flotte
  const sy=y-s*.555;g.fillStyle='#d8303a';g.beginPath();g.ellipse(x,sy,s*.13,s*.035,0,0,6.283);g.fill();
  g.fillStyle='#fff';for(let i=-2;i<=2;i+=2){g.fillRect(x+i*s*.045-s*.012,sy-s*.03,s*.024,s*.06)}
  g.fillStyle='#d8303a';g.beginPath();g.moveTo(x+s*.08,sy+s*.02);g.quadraticCurveTo(x+s*.2,sy+s*.01,x+s*.22,sy+s*.1);g.lineTo(x+s*.16,sy+s*.1);g.quadraticCurveTo(x+s*.14,sy+s*.05,x+s*.07,sy+s*.05);g.closePath();g.fill();
  // bonnet rouge à pompon
  const hy=y-s*.74;g.fillStyle='#c92b32';g.beginPath();g.moveTo(x-s*.11,hy+s*.035);g.quadraticCurveTo(x-s*.1,hy-s*.1,x+s*.03,hy-s*.12);g.quadraticCurveTo(x+s*.13,hy-s*.1,x+s*.11,hy+s*.035);g.closePath();g.fill();
  g.fillStyle='#fff';rrect(g,x-s*.125,hy+s*.005,s*.25,s*.045,s*.02);g.fill();g.beginPath();g.arc(x+s*.07,hy-s*.13,s*.032,0,6.283);g.fill();
  // visage : carotte, yeux, sourire
  const fy=y-s*.67;g.fillStyle='#ff8a1e';g.beginPath();g.moveTo(x,fy);g.lineTo(x+s*.095,fy+s*.022);g.lineTo(x,fy+s*.04);g.closePath();g.fill();
  g.fillStyle='#1c1c24';for(const sd of[-1,1]){g.beginPath();g.arc(x+sd*s*.045,fy-s*.025,s*.014,0,6.283);g.fill()}
  for(let i=0;i<5;i++){g.beginPath();g.arc(x-s*.035+i*s*.0175,fy+s*.06+Math.sin(i*.8)*0-(i===0||i===4?s*.012:0),s*.008,0,6.283);g.fill()}
  for(let i=0;i<3;i++){g.beginPath();g.arc(x,y-s*.5+i*s*.07,s*.014,0,6.283);g.fill()}   // boutons
  g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(x-s*.07,y-s*.2,s*.04,s*.025,-.6,0,6.283);g.fill();
}
function mjgDeer(g,x,y,s,tm,dir,moving){
  mjgOmbre(g,x,y,s*.4,s*.065,.35);
  g.save();g.translate(x,y);g.scale(dir,1);
  const bob=moving?Math.sin(tm*14)*s*.025:0,fur=g.createLinearGradient(0,-s*.5,0,-s*.2);fur.addColorStop(0,'#a8703d');fur.addColorStop(1,'#6e4222');
  // pattes (2 plans) + sabots
  g.lineCap='round';
  for(let i=0;i<4;i++){const far=i%2===0,lx=(i<2?-1:1)*s*.17+(i%2?s*.05:-s*.05),sw=moving?Math.sin(tm*14+i*1.6)*s*.08:0;
    g.strokeStyle=far?'#4d2c14':'#6a4020';g.lineWidth=Math.max(2,s*.042);g.beginPath();g.moveTo(lx,-s*.3);g.quadraticCurveTo(lx+sw*.4,-s*.16,lx+sw,-s*.025);g.stroke();
    g.strokeStyle='#2a1a0c';g.lineWidth=Math.max(2.5,s*.05);g.beginPath();g.moveTo(lx+sw,-s*.035);g.lineTo(lx+sw,-s*.01);g.stroke()}
  // queue
  g.fillStyle='#f4ead6';g.beginPath();g.ellipse(-s*.29,-s*.42+bob,s*.05,s*.035,.5,0,6.283);g.fill();
  // corps + ventre clair
  g.fillStyle=fur;g.beginPath();g.ellipse(0,-s*.36+bob,s*.28,s*.135,0,0,6.283);g.fill();
  g.fillStyle='#f1e3cb';g.beginPath();g.ellipse(-s*.02,-s*.3+bob,s*.2,s*.06,0,0,6.283);g.fill();
  // harnais rouge + clochettes dorées
  g.strokeStyle='#c8262d';g.lineWidth=Math.max(2,s*.035);g.beginPath();g.moveTo(s*.1,-s*.48+bob);g.quadraticCurveTo(s*.14,-s*.36+bob,s*.1,-s*.24+bob);g.stroke();
  for(let i=0;i<3;i++){const bx=s*.115,by=-s*.42+i*s*.07+bob;g.fillStyle='#f0c43c';g.beginPath();g.arc(bx,by+s*.02,s*.022,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(bx-s*.007,by+s*.013,s*.007,0,6.283);g.fill()}
  // cou + tête
  g.strokeStyle='#9a6234';g.lineWidth=Math.max(3,s*.09);g.beginPath();g.moveTo(s*.2,-s*.42+bob);g.lineTo(s*.3,-s*.6+bob);g.stroke();
  g.fillStyle='#a8703d';g.beginPath();g.ellipse(s*.34,-s*.63+bob,s*.095,s*.068,.35,0,6.283);g.fill();
  g.fillStyle='#8a5a34';g.beginPath();g.ellipse(s*.41,-s*.6+bob,s*.05,s*.04,.35,0,6.283);g.fill();   // museau
  g.fillStyle='#fff';g.beginPath();g.arc(s*.335,-s*.645+bob,s*.014,0,6.283);g.fill();g.fillStyle='#1a1a1a';g.beginPath();g.arc(s*.34,-s*.645+bob,s*.008,0,6.283);g.fill();
  g.fillStyle='#8a5a34';g.beginPath();g.ellipse(s*.29,-s*.69+bob,s*.025,s*.05,-.5,0,6.283);g.fill();   // oreille
  // bois
  g.strokeStyle='#e3d2a8';g.lineCap='round';g.lineWidth=Math.max(2,s*.03);
  for(const [bx,sd] of [[s*.29,0],[s*.385,1]]){const ox=bx,oy=-s*.69+bob;g.beginPath();g.moveTo(ox,oy);g.quadraticCurveTo(ox-s*.02+sd*s*.05,oy-s*.1,ox-s*.05+sd*s*.1,oy-s*.19);g.moveTo(ox-s*.015+sd*s*.03,oy-s*.09);g.lineTo(ox+s*.05+sd*s*.02,oy-s*.15);g.moveTo(ox-s*.035+sd*s*.07,oy-s*.15);g.lineTo(ox-s*.1+sd*s*.1,oy-s*.2);g.stroke()}
  // nez rouge lumineux
  const gl=.6+.4*Math.sin(tm*6);mjgLueur(g,s*.455,-s*.6+bob,s*.12,'255,50,40',.55*gl);g.fillStyle='#ff3b30';g.beginPath();g.arc(s*.455,-s*.6+bob,s*.03,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(s*.447,-s*.608+bob,s*.01,0,6.283);g.fill();
  g.restore();
}
function mjgStar(g,x,y,r,rot,tm){
  // traînée d'étincelles
  for(let i=0;i<5;i++){const a=((tm||0)*1.6+i/5)%1;g.fillStyle='rgba(255,230,120,'+(.7*(1-a))+')';g.beginPath();g.arc(x+Math.sin(i*2.3)*r*.5,y+r*.4+a*r*1.2,Math.max(1,r*.09*(1-a)),0,6.283);g.fill()}
  mjgLueur(g,x,y,r*1.9,'255,215,90',.45);
  g.save();g.translate(x,y);g.rotate(rot*.25);
  const path=(k)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=(i%2?r*.5:r)*k;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath()};
  g.lineJoin='round';path(1);g.fillStyle='#d98a00';g.fill();g.lineWidth=Math.max(1.5,r*.18);g.strokeStyle='#d98a00';g.stroke();
  const gr=g.createRadialGradient(-r*.25,-r*.3,r*.05,0,0,r);gr.addColorStop(0,'#fff6b0');gr.addColorStop(.55,'#ffd23a');gr.addColorStop(1,'#f0a800');path(.9);g.fillStyle=gr;g.fill();
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=Math.max(1,r*.06);g.beginPath();for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;g.moveTo(0,0);g.lineTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8)}g.stroke();
  g.restore();
  const k=.5+.5*Math.sin((tm||0)*7+rot);g.strokeStyle='rgba(255,255,255,'+(.9*k)+')';g.lineWidth=Math.max(1,r*.07);g.beginPath();g.moveTo(x+r*.55,y-r*.8);g.lineTo(x+r*.55,y-r*.4);g.moveTo(x+r*.35,y-r*.6);g.lineTo(x+r*.75,y-r*.6);g.stroke();
}
/* piquet rayé (canne à sucre) */
function mjgPiquet(g,x,yb,h,w,c1,c2){
  const n=6,sh=h/n;g.save();g.beginPath();g.rect(x-w/2,yb-h,w,h);g.clip();g.fillStyle=c2;g.fillRect(x-w/2,yb-h,w,h);g.fillStyle=c1;
  for(let i=0;i<=n;i++){const y0=yb-i*sh;g.beginPath();g.moveTo(x-w/2,y0);g.lineTo(x+w/2,y0-sh*.5);g.lineTo(x+w/2,y0-sh);g.lineTo(x-w/2,y0-sh*.5);g.closePath();if(i%2===0)g.fill()}
  const gr=g.createLinearGradient(x-w/2,0,x+w/2,0);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.35,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,40,.3)');g.fillStyle=gr;g.fillRect(x-w/2,yb-h,w,h);g.restore();
}
function mjgBorne(g,x,y,hh,f){mjgPiquet(g,x,y,hh,Math.max(2.5,7*f),'#d8303a','#ffffff');g.fillStyle='#d8303a';g.beginPath();g.arc(x,y-hh,Math.max(1.8,4.5*f),0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(x-1.2*f,y-hh-1.2*f,Math.max(.7,1.6*f),0,6.283);g.fill()}
/* guirlande qui pend entre deux points, ampoules colorées */
function mjgGuirlande(g,xa,ya,xb,yb,sag,n,tm,seed,f){
  g.strokeStyle='#2b3a30';g.lineWidth=Math.max(1,2*f);g.beginPath();for(let i=0;i<=16;i++){const t=i/16,x=xa+(xb-xa)*t,y=ya+(yb-ya)*t+Math.sin(t*Math.PI)*sag;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  const C=['255,70,70','255,214,70','90,200,255','110,230,120'];
  for(let i=1;i<n;i++){const t=i/n,x=xa+(xb-xa)*t,y=ya+(yb-ya)*t+Math.sin(t*Math.PI)*sag,c=C[(i+seed)%4],on=.6+.4*Math.sin(tm*5+i*1.7);
    mjgLueur(g,x,y+3*f,9*f,c,.55*on);g.fillStyle='rgb('+c+')';g.beginPath();g.arc(x,y+3*f,Math.max(1.5,3.2*f),0,6.283);g.fill()}
}
function mjgPorte(g,pa,pb,f,cw,gs,tm,r){
  const ok=gs==='ok',ko=gs==='ko',hh=cw*.8*f,w=Math.max(4,10*f);
  const c1=ok?'#ffd23a':(ko?'#7a8794':'#e23b3b'),c2=ok?'#fff3b8':(ko?'#aab4be':'#ffffff'),d1=ok?'#ffd23a':(ko?'#7a8794':'#25b552');
  mjgOmbre(g,(pa[0]+pb[0])/2,pa[1],(pb[0]-pa[0])*.62,cw*.04*f,.25);
  mjgPiquet(g,pa[0],pa[1],hh,w,c1,c2);mjgPiquet(g,pb[0],pb[1],hh,w,d1,c2);
  for(const p of[pa,pb]){g.fillStyle=p===pa?c1:d1;g.beginPath();g.arc(p[0],p[1]-hh,w*.65,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(p[0]-w*.2,p[1]-hh-w*.2,w*.2,0,6.283);g.fill()}
  // bandeau ondulant (fanion) entre les piquets
  const y0=pa[1]-hh*.97,y1=pb[1]-hh*.97,bh=cw*.12*f,bl=ko?.7:1;
  g.save();g.globalAlpha=bl;g.beginPath();g.moveTo(pa[0],y0);for(let i=0;i<=12;i++){const t=i/12;g.lineTo(pa[0]+(pb[0]-pa[0])*t,y0+(y1-y0)*t+Math.sin(tm*5+t*7+r)*bh*.12)}
  for(let i=12;i>=0;i--){const t=i/12;g.lineTo(pa[0]+(pb[0]-pa[0])*t,y0+(y1-y0)*t+bh+Math.sin(tm*5+t*7+r)*bh*.12)}g.closePath();
  const gr=g.createLinearGradient(pa[0],0,pb[0],0);gr.addColorStop(0,ok?'#ffd23a':(ko?'#8a95a0':'#e23b3b'));gr.addColorStop(.5,ok?'#fff3b8':(ko?'#b8c0c8':'#fff'));gr.addColorStop(1,ok?'#ffd23a':(ko?'#8a95a0':'#25b552'));g.fillStyle=gr;g.fill();g.restore();
  if(ok){for(let i=0;i<6;i++){const a=(tm*2+i/6)%1,xx=pa[0]+(pb[0]-pa[0])*(i+.5)/6;g.fillStyle='rgba(255,240,150,'+(1-a)+')';g.beginPath();g.arc(xx,y0-a*cw*.3*f,Math.max(1.5,3*f),0,6.283);g.fill()}}
  else if(!ko)mjgGuirlande(g,pa[0],y0+bh,pb[0],y1+bh,cw*.09*f,6,tm,r|0,f);
}
/* tremplin : flancs en planches, dessus de neige damée, chevrons lumineux, ampoules sur les bords */
function mjgTremplin(g,P,c,r,cw,f,tm){
  const a=P(c-.42,r-.4),b=P(c+.42,r-.4),a2=P(c-.42,r+.4),b2=P(c+.42,r+.4),h=cw*.3;
  mjgOmbre(g,(a[0]+b[0])/2,(a[1]+a2[1])/2,(b[0]-a[0])*.7,cw*.05*f,.3);
  const flanc=(p0,p1)=>{g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]-h*p1[2]);g.lineTo(p1[0],p1[1]);g.closePath();const gr=g.createLinearGradient(0,p1[1]-h*p1[2],0,p1[1]);gr.addColorStop(0,'#c58a4c');gr.addColorStop(1,'#7a4a22');g.fillStyle=gr;g.fill();g.lineWidth=Math.max(1,2*f);g.strokeStyle='#4a2810';g.stroke()};
  flanc(a,a2);flanc(b,b2);
  const gr=g.createLinearGradient(0,a[1],0,a2[1]-h*a2[2]);gr.addColorStop(0,'#bfe0ff');gr.addColorStop(.6,'#f0f8ff');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b2[0],b2[1]-h*b2[2]);g.lineTo(a2[0],a2[1]-h*a2[2]);g.closePath();g.fill();
  // rails de bois sur les deux bords + lèvre lumineuse en haut
  for(const sd of[-1,1]){const o0=P(c+sd*.42,r-.4),o1=P(c+sd*.42,r+.4),i0=P(c+sd*.34,r-.4),i1=P(c+sd*.34,r+.4);
    g.fillStyle=sd<0?'#a86a32':'#8a5426';g.beginPath();g.moveTo(o0[0],o0[1]);g.lineTo(o1[0],o1[1]-h*o1[2]);g.lineTo(i1[0],i1[1]-h*i1[2]);g.lineTo(i0[0],i0[1]);g.closePath();g.fill();g.strokeStyle='#4a2810';g.lineWidth=Math.max(1,1.6*f);g.stroke()}
  g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=Math.max(2,5*f);g.beginPath();g.moveTo(a2[0]+cw*.03*f,a2[1]-h*a2[2]);g.lineTo(b2[0]-cw*.03*f,b2[1]-h*b2[2]);g.stroke();
  // chevrons lumineux
  for(let i=0;i<3;i++){const t0=.1+i*.27,q0=P(c,r-.4+.8*t0),q1=P(c,r-.4+.8*(t0+.14)),y0=q0[1]-h*t0*q0[2],y1=q1[1]-h*(t0+.14)*q1[2],w=cw*.2;
    const on=.65+.35*Math.sin(tm*6-i*1.4);g.fillStyle='rgba(255,170,30,'+on+')';g.beginPath();g.moveTo(q0[0]-w*q0[2],y0);g.lineTo(q0[0],y0-cw*.07*q0[2]);g.lineTo(q0[0]+w*q0[2],y0);g.lineTo(q1[0]+w*q1[2]*.75,y1);g.lineTo(q1[0],y1-cw*.04*q1[2]);g.lineTo(q1[0]-w*q1[2]*.75,y1);g.closePath();g.fill()}
  // ampoules sur les deux bords
  for(const sd of[-1,1])for(let i=0;i<5;i++){const t=i/4,q=P(c+sd*.42,r-.4+.8*t),yy=q[1]-h*t*q[2],cl=['255,80,70','255,214,70','110,200,255'][i%3],on=.6+.4*Math.sin(tm*5+i*1.3+sd);mjgLueur(g,q[0],yy,Math.max(5,9*f),cl,.5*on);g.fillStyle='rgb('+cl+')';g.beginPath();g.arc(q[0],yy,Math.max(1.4,3*f),0,6.283);g.fill()}
}
function mjgArrivee(g,a,b,f,cw,tm,r){
  const hh=cw*1.35*f,w=Math.max(6,14*f);
  mjgOmbre(g,(a[0]+b[0])/2,a[1],(b[0]-a[0])*.55,cw*.05*f,.25);
  mjgPiquet(g,a[0],a[1],hh,w,'#d8303a','#fff');mjgPiquet(g,b[0],b[1],hh,w,'#d8303a','#fff');
  // arche en cannes qui se recourbent + bandeau damier + panneau « ARRIVÉE »
  const bh=cw*.3*f,yt=a[1]-hh,n=18,ww=(b[0]-a[0])/n;
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#1d1d24';g.fillRect(a[0]+i*ww,yt+j*bh/2,ww+.6,bh/2+.6)}
  g.strokeStyle='#d8303a';g.lineWidth=Math.max(1.5,3*f);g.strokeRect(a[0],yt,b[0]-a[0],bh);
  const mx=(a[0]+b[0])/2,pw=(b[0]-a[0])*.3,ph=cw*.2*f,py=yt+bh+cw*.06*f;
  g.strokeStyle='#2b3a30';g.lineWidth=Math.max(1,2*f);g.beginPath();g.moveTo(mx-pw*.35,yt+bh);g.lineTo(mx-pw*.35,py);g.moveTo(mx+pw*.35,yt+bh);g.lineTo(mx+pw*.35,py);g.stroke();
  const gr=g.createLinearGradient(0,py,0,py+ph);gr.addColorStop(0,'#e23b3b');gr.addColorStop(1,'#a81f28');g.fillStyle=gr;rrect(g,mx-pw/2,py,pw,ph,ph*.25);g.fill();g.lineWidth=Math.max(1.5,3*f);g.strokeStyle='#ffd23a';g.stroke();
  g.fillStyle='#fff';g.font='bold '+Math.max(8,ph*.62)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ARRIVÉE',mx,py+ph*.54);
  mjgGuirlande(g,a[0],yt+bh,mx-pw*.5,py+ph*.2,cw*.08*f,4,tm,1,f);mjgGuirlande(g,mx+pw*.5,py+ph*.2,b[0],yt+bh,cw*.08*f,4,tm,3,f);
  for(const p of[a,b]){g.fillStyle='#ffd23a';g.beginPath();g.arc(p[0],p[1]-hh-w*.4,w*.85,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(p[0]-w*.25,p[1]-hh-w*.65,w*.25,0,6.283);g.fill()}
  g.fillStyle='rgba(216,58,58,.5)';g.fillRect(a[0],a[1]-3*f,b[0]-a[0],6*f);
}
/* chalet de village (dessiné une fois par variante) */
function mjgChaletSpr(v){
  return mjgCv('chalet'+v,320,300,(g,w,h)=>{
    const WALL=['#b4583a','#4a6fa5','#b08d3e','#5f8a5c'][v%4],cx=w/2,bw=210,bx=cx-bw/2,by=h-34,bh=120;
    g.fillStyle='#e8f1fb';g.beginPath();g.ellipse(cx,h-22,bw*.62,18,0,0,6.283);g.fill();
    let gr=g.createLinearGradient(0,by-bh,0,by);gr.addColorStop(0,WALL);gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=WALL;g.fillRect(bx,by-bh,bw,bh);g.fillStyle=gr;g.fillRect(bx,by-bh,bw,bh);
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(let i=1;i<7;i++){g.beginPath();g.moveTo(bx,by-bh+i*bh/7);g.lineTo(bx+bw,by-bh+i*bh/7);g.stroke()}   // planches
    // cheminée + fumée
    g.fillStyle='#6b4636';g.fillRect(cx+50,by-bh-70,26,60);g.fillStyle='#f4fbff';g.fillRect(cx+46,by-bh-76,34,12);
    g.fillStyle='rgba(235,240,250,.75)';for(let i=0;i<3;i++){g.beginPath();g.arc(cx+63+i*9,by-bh-90-i*22,10+i*4,0,6.283);g.fill()}
    // toit épais couvert de neige, bords festonnés
    g.fillStyle='#4b3328';g.beginPath();g.moveTo(bx-18,by-bh+4);g.lineTo(cx,by-bh-86);g.lineTo(bx+bw+18,by-bh+4);g.closePath();g.fill();
    g.beginPath();g.moveTo(bx-26,by-bh+8);g.lineTo(cx,by-bh-96);g.lineTo(bx+bw+26,by-bh+8);
    for(let k=0;k<8;k++){const x0=bx+bw+26-(bw+52)*k/8,x1=bx+bw+26-(bw+52)*(k+1)/8;g.quadraticCurveTo((x0+x1)/2,by-bh+24+(k%2)*8,x1,by-bh+8)}
    g.closePath();gr=g.createLinearGradient(bx,0,bx+bw,0);gr.addColorStop(0,'#cfe0f2');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fill();
    g.fillStyle='rgba(170,200,232,.9)';for(let k=0;k<4;k++){const ix=bx-10+k*(bw+20)/3.5;g.beginPath();g.moveTo(ix,by-bh+16);g.lineTo(ix+5,by-bh+16);g.lineTo(ix+2.5,by-bh+30+(k%2)*8);g.closePath();g.fill()}   // glaçons
    // fenêtres éclairées + volets + porte à couronne
    const win=(x0)=>{g.fillStyle='#3a2a20';g.fillRect(x0-5,by-bh+28,40,44);gr=g.createLinearGradient(0,by-bh+32,0,by-bh+68);gr.addColorStop(0,'#fff2b0');gr.addColorStop(1,'#ffb84d');g.fillStyle=gr;g.fillRect(x0,by-bh+33,30,34);g.fillStyle='#3a2a20';g.fillRect(x0+13,by-bh+33,4,34);g.fillRect(x0,by-bh+48,30,4);g.fillStyle='#f4fbff';g.fillRect(x0-6,by-bh+70,42,5);mjgLueur(g,x0+15,by-bh+50,44,'255,200,90',.35)};
    win(bx+22);win(bx+bw-52);
    g.fillStyle='#4a2c18';rrect(g,cx-17,by-62,34,62,6);g.fill();g.fillStyle='#e8c14a';g.beginPath();g.arc(cx+9,by-30,2.5,0,6.283);g.fill();
    g.strokeStyle='#2c7a45';g.lineWidth=5;g.beginPath();g.arc(cx,by-76+14,13,0,6.283);g.stroke();g.fillStyle='#d83a3a';g.beginPath();g.arc(cx,by-76+28,4,0,6.283);g.fill();
    // guirlande lumineuse le long du toit
    const C=['255,80,70','255,214,70','110,200,255','120,230,130'];for(let i=0;i<14;i++){const t=i/13,x=bx-14+(bw+28)*t,y=by-bh+14+Math.sin(t*Math.PI*4)*3,c=C[i%4];mjgLueur(g,x,y,9,c,.55);g.fillStyle='rgb('+c+')';g.beginPath();g.arc(x,y,3,0,6.283);g.fill()}
    // buisson enneigé
    g.fillStyle='#1f5d3a';g.beginPath();g.ellipse(bx+14,by-8,22,14,0,0,6.283);g.fill();g.fillStyle='#f4fbff';g.beginPath();g.ellipse(bx+14,by-17,19,7,0,0,6.283);g.fill();
  });
}
function mjgChalet(g,x,y,hs,seed){const c=mjgChaletSpr((seed|0)%4),w=hs*1.9,h=w*300/320;mjgLueur(g,x,y-h*.3,w*.8,'255,200,100',.12);g.drawImage(c,x-w/2,y-h*.92,w,h)}
function mjgLampe(g,x,y,hs,tm){
  mjgLueur(g,x,y,hs*.55,'255,225,140',.35);
  g.strokeStyle='#2f3846';g.lineCap='round';g.lineWidth=Math.max(2,hs*.04);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-hs*.88);g.stroke();
  g.lineWidth=Math.max(3,hs*.075);g.beginPath();g.moveTo(x,y-hs*.02);g.lineTo(x,y-hs*.1);g.stroke();
  const ly=y-hs*.98,lw=hs*.11,lh=hs*.2;
  mjgLueur(g,x,ly,hs*.5,'255,225,140',.8+.1*Math.sin(tm*3+x));
  g.fillStyle='#2f3846';g.beginPath();g.moveTo(x-lw*1.2,ly-lh*.5);g.lineTo(x,ly-lh*.5-lh*.45);g.lineTo(x+lw*1.2,ly-lh*.5);g.closePath();g.fill();
  const gr=g.createLinearGradient(0,ly-lh/2,0,ly+lh/2);gr.addColorStop(0,'#fff6c8');gr.addColorStop(1,'#ffc65a');g.fillStyle=gr;g.fillRect(x-lw,ly-lh/2,lw*2,lh);g.strokeStyle='#2f3846';g.lineWidth=Math.max(1,hs*.014);g.strokeRect(x-lw,ly-lh/2,lw*2,lh);
  g.fillStyle='#f4fbff';g.beginPath();g.ellipse(x,ly-lh*.5-lh*.25,lw*.9,lh*.14,0,Math.PI,6.283);g.fill();
}
/* falaise : strates de roche, fissures, corniche de neige */
function mjgFalaise(g,a,b,hn,hf,r,sd){
  const v=Math.round(96+mjtHash(r,8+sd)*10),Q=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,hn+(hf-hn)*t];
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b[0],b[1]-hf);g.lineTo(a[0],a[1]-hn);g.closePath();
  const gr=g.createLinearGradient(0,Math.min(a[1],b[1])-Math.max(hn,hf),0,Math.max(a[1],b[1]));gr.addColorStop(0,'rgb('+(v+26)+','+(v+34)+','+(v+52)+')');gr.addColorStop(1,'rgb('+(v-26)+','+(v-18)+','+(v+2)+')');g.fillStyle=gr;g.fill();
  g.save();g.clip();
  for(let k=1;k<6;k++){const fr=k/6+(mjtHash(r,k+20)-.5)*.05;g.strokeStyle='rgba('+(k%2?'20,30,60':'210,225,255')+','+(k%2?.28:.14)+')';g.lineWidth=Math.max(1,(hn+hf)*.012);g.beginPath();g.moveTo(a[0],a[1]-hn*fr);g.lineTo(b[0],b[1]-hf*fr);g.stroke()}
  g.strokeStyle='rgba(15,22,44,.22)';g.lineWidth=Math.max(1,(hn+hf)*.007);for(let k=0;k<2;k++){const t=.2+mjtHash(r,30+k+sd)*.6,p=Q(t);g.beginPath();g.moveTo(p[0],p[1]-p[2]*.15);g.lineTo(p[0]+p[2]*.03,p[1]-p[2]*.5);g.lineTo(p[0]-p[2]*.02,p[1]-p[2]*.85);g.stroke()}
  g.restore();
  // corniche de neige avec bosses et glaçons
  const tf=hf*.16;g.beginPath();g.moveTo(a[0],a[1]-hn);g.lineTo(b[0],b[1]-hf);g.lineTo(b[0],b[1]-hf+tf);
  for(let k=6;k>=0;k--){const t=k/6,p=Q(t),dep=p[2]*(.16+(k%2?.07:0)*(.5+mjtHash(r,40+k)));g.lineTo(p[0],p[1]-p[2]+dep)}g.closePath();
  g.fillStyle='#f6fbff';g.fill();g.fillStyle='rgba(170,200,232,.9)';
  for(let k=0;k<3;k++){const t=.15+mjtHash(r,50+k+sd)*.7,p=Q(t),w=p[2]*.03;g.beginPath();g.moveTo(p[0]-w*.7,p[1]-p[2]+p[2]*.15);g.lineTo(p[0]+w*.7,p[1]-p[2]+p[2]*.15);g.lineTo(p[0],p[1]-p[2]+p[2]*(.24+mjtHash(r,60+k)*.1));g.closePath();g.fill()}
}
/* paroi de glace : facettes, reflets, petits cristaux et lueurs */
function mjgGlace(g,a,b,hn,hf,r,sd){
  const Q=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,hn+(hf-hn)*t],cn=110+Math.round(mjtHash(r,9+sd)*10);
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b[0],b[1]-hf);g.lineTo(a[0],a[1]-hn);g.closePath();
  const gr=g.createLinearGradient(0,Math.min(a[1],b[1])-Math.max(hn,hf),0,Math.max(a[1],b[1]));gr.addColorStop(0,'rgb('+(cn+55)+',215,245)');gr.addColorStop(.5,'rgb('+cn+',190,232)');gr.addColorStop(1,'rgb('+(cn-40)+',150,205)');g.fillStyle=gr;g.fill();
  g.save();g.clip();
  for(let k=0;k<4;k++){const t0=mjtHash(r,70+k+sd),p=Q(t0),p2=Q(Math.min(1,t0+.1+mjtHash(r,80+k)*.1));g.fillStyle='rgba(255,255,255,'+(.1+mjtHash(r,90+k)*.14)+')';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p2[0],p2[1]);g.lineTo(p2[0],p2[1]-p2[2]);g.lineTo(p[0],p[1]-p[2]);g.closePath();g.fill()}
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=Math.max(1,(hn+hf)*.006);const t=.25+mjtHash(r,95+sd)*.5,pp=Q(t);g.beginPath();g.moveTo(pp[0],pp[1]-pp[2]*.2);g.lineTo(pp[0]+pp[2]*.05,pp[1]-pp[2]*.75);g.stroke();
  g.restore();
  if(mjtHash(r,99+sd)<.5){const p=Q(.3+mjtHash(r,98)*.4);g.fillStyle='rgba(235,250,255,.95)';g.strokeStyle='rgba(60,130,190,.8)';g.lineWidth=Math.max(1,p[2]*.01);for(let k=0;k<3;k++){const dx=(k-1)*p[2]*.05,hh=p[2]*(.07+k%2*.05);g.beginPath();g.moveTo(p[0]+dx-p[2]*.02,p[1]);g.lineTo(p[0]+dx,p[1]-hh);g.lineTo(p[0]+dx+p[2]*.02,p[1]);g.closePath();g.fill();g.stroke()}}
}
function mjgArcheGlace(g,P,r,cw,f,tm){
  const arc=(w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let i=0;i<=16;i++){const a=Math.PI-i*Math.PI/16,q=P(1.5+2.35*Math.cos(a),r),yy=q[1]-Math.sin(a)*cw*1.5*f;i?g.lineTo(q[0],yy):g.moveTo(q[0],yy)}g.stroke()};
  g.lineCap='round';arc(Math.max(4,26*f),'rgba(30,95,160,.75)');arc(Math.max(2.5,14*f),'rgba(150,215,245,.9)');arc(Math.max(1,5*f),'rgba(255,255,255,.95)');
  for(let i=1;i<16;i++){if(mjtHash(r,i)<.55)continue;const a=Math.PI-i*Math.PI/16,q=P(1.5+2.35*Math.cos(a),r),yy=q[1]-Math.sin(a)*cw*1.5*f,l=cw*f*(.08+mjtHash(r,i+30)*.12);g.fillStyle='rgba(215,242,255,.95)';g.beginPath();g.moveTo(q[0]-3*f,yy+8*f);g.lineTo(q[0]+3*f,yy+8*f);g.lineTo(q[0],yy+8*f+l);g.closePath();g.fill()}
  for(let i=2;i<16;i+=3){const a=Math.PI-i*Math.PI/16,q=P(1.5+2.35*Math.cos(a),r),yy=q[1]-Math.sin(a)*cw*1.5*f,on=.6+.4*Math.sin(tm*3+i);mjgLueur(g,q[0],yy+6*f,14*f,'255,225,140',.55*on);g.fillStyle='rgba(255,236,170,'+on+')';g.beginPath();g.arc(q[0],yy+6*f,Math.max(1.2,2.6*f),0,6.283);g.fill()}
}
/* luge de bois : patins recourbés en métal, caisse rouge et or, corde */
function mjgLuge(g,cw,f){
  const u=cw*f;g.lineCap='round';
  for(const sx of[-1,1]){const x=sx*u*.14;
    g.strokeStyle='#59636f';g.lineWidth=Math.max(2.5,u*.03);g.beginPath();g.moveTo(x,-u*.1);g.lineTo(x,u*.0);g.quadraticCurveTo(x+sx*u*.01,u*.055,x+sx*u*.0,u*.055);g.stroke();
    g.strokeStyle='#cdd6e0';g.lineWidth=Math.max(1.2,u*.012);g.beginPath();g.moveTo(x-sx*u*.005,-u*.03);g.lineTo(x-sx*u*.005,u*.045);g.stroke()}
  const gr=g.createLinearGradient(0,-u*.11,0,-u*.03);gr.addColorStop(0,'#d63a3a');gr.addColorStop(1,'#8e1f26');g.fillStyle=gr;rrect(g,-u*.19,-u*.11,u*.38,u*.075,u*.035);g.fill();
  g.strokeStyle='#e8c14a';g.lineWidth=Math.max(1.5,u*.014);g.beginPath();g.moveTo(-u*.17,-u*.085);g.lineTo(u*.17,-u*.085);g.stroke();
  g.fillStyle='#7b4a22';g.fillRect(-u*.2,-u*.055,u*.4,u*.014);   // lisse en bois
  g.strokeStyle='#d8b878';g.lineWidth=Math.max(1,u*.012);g.beginPath();g.moveTo(-u*.17,-u*.1);g.quadraticCurveTo(-u*.25,-u*.16,-u*.22,-u*.2);g.stroke();
}
function mjgDraw(g,s,W,H,tm){
  const D0=MJG_D0,cw=H*.34,hy=H*.17,yS=H*.88,pos=s.pos,easy=s.easy,offP=mjgOff(s,pos),hzP=mjgHz(s,pos),vit=easy?0:Math.min(1,Math.max(0,(s.speed-4)/12)),AMP=H*(easy?.09:.15);
  const P=(c,r)=>{const d=r-pos+D0,f=D0/d;return[W/2+(c-1.5+mjgOff(s,r)-offP)*cw*f,hy+(yS-hy)*f+(hzP-mjgHz(s,r))*AMP*f,f]};   // relief : la piste plonge ou remonte devant soi
  // décor du fond (fondu quand le décor change)
  const th=mjgTheme(s,pos+10);
  if(s.thCur==null){s.thCur=th;s.thPrev=th;s.thT0=-9}
  if(th!==s.thCur){s.thPrev=s.thCur;s.thCur=th;s.thT0=tm}
  const fa=Math.min(1,(tm-s.thT0)/1.5);
  g.drawImage(mjgBG(s,W,H,s.thPrev),0,0);if(fa>0&&s.thPrev!==s.thCur){g.globalAlpha=fa;g.drawImage(mjgBG(s,W,H,s.thCur),0,0);g.globalAlpha=1}
  g.save();
  const tilt=Math.max(-.05,Math.min(.05,(mjgOff(s,pos+5)-offP)*.06));
  const bob=Math.sin(tm*17)*H*.004*vit+(Math.random()-.5)*H*.006*vit*vit;
  g.translate(W/2,H*.62+bob);g.rotate(tilt);g.scale(1.06+.07*vit,1.06+.07*vit);g.translate(-W/2,-H*.62);
  const r0=Math.floor(pos)-1,r1=Math.floor(pos)+27;
  // la piste
  for(let r=r1;r>=r0;r--){
    const rn=Math.max(r-.5,pos-D0+.7),rf=r+.5;if(rn>=rf)continue;
    const a=P(-.6,rn),b=P(3.6,rn),c=P(3.6,rf),d=P(-.6,rf),v=Math.round(246+Math.sin(r*.3)*3);
    g.fillStyle='rgb('+(v-4)+','+v+',255)';g.beginPath();g.moveTo(a[0]-1,a[1]+1);g.lineTo(b[0]+1,b[1]+1);g.lineTo(c[0]+1,c[1]);g.lineTo(d[0]-1,d[1]);g.closePath();g.fill();
  }
  // v3.106 : bancs de neige arrondis sur les bords + scintillements sur la piste
  for(const sd of[0,1]){
    const c0=sd?3.6:-.6,c1=sd?4.4:-1.4;g.beginPath();let st=false;
    for(let r=r1+.5;r>=Math.max(r0,pos-D0+.8);r-=.5){const p=P(c0,r);st?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);st=true}
    for(let r=Math.max(r0,pos-D0+.8);r<=r1+.5;r+=.5){const p=P(c1,r);g.lineTo(p[0],p[1])}
    g.closePath();g.fillStyle='rgba(176,200,232,.38)';g.fill();
  }
  for(let r=r1;r>=Math.max(r0,Math.floor(pos)+1);r--){
    for(let k=0;k<3;k++){const h=mjtHash(r,100+k);if(h>.55)continue;const c=-.4+mjtHash(r,110+k)*4,q=P(c,r+mjtHash(r,120+k)-.5),sz=Math.max(.8,3.2*q[2]),on=.5+.5*Math.sin(tm*3+r*1.7+k);
      g.fillStyle='rgba(255,255,255,'+(.35+.5*on)+')';g.fillRect(q[0]-sz,q[1]-sz*.2,sz*2,sz*.4);g.fillRect(q[0]-sz*.2,q[1]-sz,sz*.4,sz*2)}
  }
  const line=(c,col,w)=>{g.strokeStyle=col;g.beginPath();let st=false;for(let r=r1+.5;r>=Math.max(r0,pos-D0+.8);r-=.5){const p=P(c,r);g.lineWidth=Math.max(1,w*p[2]);st?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);st=true}g.stroke()};
  g.lineCap='round';line(.5,'rgba(120,160,205,.22)',3);line(1.5,'rgba(120,160,205,.22)',3);line(2.5,'rgba(120,160,205,.22)',3);line(-.6,'rgba(90,130,185,.55)',7);line(3.6,'rgba(90,130,185,.55)',7);
  // brume de l'horizon
  const fg=g.createLinearGradient(0,hy-4,0,hy+H*.09);fg.addColorStop(0,'rgba(220,235,250,.9)');fg.addColorStop(1,'rgba(220,235,250,0)');g.fillStyle=fg;g.fillRect(0,hy-4,W,H*.09);
  let santaDone=false;
  const drawSanta=()=>{
    santaDone=true;
    const dy=pos+.2,p0=P(s.lx,dy),f=p0[2],x=p0[0],y=p0[1],moving=Math.abs(s.lane-s.lx)>.12;
    const air=s.air?Math.sin(Math.PI*s.air.t/s.air.dur):0,lift=air*cw*.55*f;
    g.fillStyle='rgba(10,30,70,.3)';g.beginPath();g.ellipse(x,y,cw*.22*f*(1-air*.35),cw*.05*f,0,0,6.283);g.fill();
    for(let i=0;i<8&&!s.air;i++){const age=(tm*3.2+i/8)%1;g.fillStyle='rgba(255,255,255,'+(.75*(1-age))+')';g.beginPath();g.arc(x+(mjtHash(i,3)-.5)*cw*.5*f*(.3+age),y+age*cw*.22*f,(3+7*age)*f,0,6.283);g.fill()}
    g.save();g.translate(x,y-lift);g.rotate((s.lane-s.lx)*.16+Math.sin(tm*9)*.012);
    mjgLuge(g,cw,f);
    let key='B11_santa_dos',flip=false,alpha=1;
    if(s.air)key='B11_santa_saut';
    else if(s.inv>.55)key=Math.floor(s.t*8)%2?'B11_santa_etourdi1':'B11_santa_etourdi2';
    else if(moving){key='B11_santa_droite';flip=s.lane<s.lx}
    else if(s.fin&&!s.fin.lose)key='B11_santa_content';
    if(s.inv>0&&s.inv<=.55&&Math.floor(s.t*14)%2===0)alpha=.5;
    let h=cw*.58*f;if(s.pop>0)h*=1+Math.sin((1-s.pop/.35)*Math.PI)*.1;
    mjtSpr(g,key,0,-cw*.05*f,h,flip,alpha);
    g.restore();
  };
  // les objets, du plus loin au plus proche
  for(let r=r1;r>=r0;r--){
    if(!santaDone&&r<pos+.2)drawSanta();
    const R=s.rows[r];if(!R&&r!==s.N+1)continue;
    const p=P(1,r),d=r-pos+D0;if(d<.8)continue;const f=p[2],T=mjgTheme(s,r);
    // décor des bords
    if(r>2){
      const L=P(-1.6-mjtHash(r,1)*1.2,r),Rr=P(4.6+mjtHash(r,2)*1.2,r),hs=cw*f;
      if(T===0){
        if(mjtHash(r,3)<.7)mjgSapin(g,L[0],L[1],hs*(1.2+mjtHash(r,5)*.7),Math.floor(mjtHash(r,15)*6));
        if(mjtHash(r,4)<.7)mjgSapin(g,Rr[0],Rr[1],hs*(1.2+mjtHash(r,6)*.7),Math.floor(mjtHash(r,16)*6));
      }else if(T===1){
        for(const sd of[0,1]){const a=P(sd?3.9:-.9,r-.5),b=P(sd?3.9:-.9,r+.5),hh=cw*(1.7+mjtHash(r,7+sd)*.5);
          mjgFalaise(g,a,b,hh*a[2],hh*b[2],r,sd)}
      }else if(T===2){
        if(r%3===0){for(const sd of[0,1]){const q=sd?P(4.4,r):P(-1.5,r);mjgChalet(g,q[0],q[1],hs,Math.floor(mjtHash(r,10+sd)*4))}}
        if(r%4===1){const q=P(-.95,r);mjgLampe(g,q[0],q[1],hs,tm)}
      }else{
        for(const sd of[0,1]){const a=P(sd?3.8:-.8,r-.5),b=P(sd?3.8:-.8,r+.5),hh=cw*2.2;mjgGlace(g,a,b,hh*a[2],hh*b[2],r,sd)}
        if(r%3===0)mjgArcheGlace(g,P,r,cw,f,tm);
      }
      if(r%4===0){for(const c of[-.75,3.75]){const q=P(c,r);mjgBorne(g,q[0],q[1],cw*.55*f,f)}}
    }
    if(r===s.N+1||r===s.N){
      if(r===s.N+1)continue;
      mjgArrivee(g,P(-.75,r),P(3.75,r),f,cw,tm,r);
      continue;
    }
    // porte de slalom
    if(R.g>=0)mjgPorte(g,P(R.g-.46,r),P(R.g+.46,r),f,cw,R.gs,tm,r);
    // tremplin
    if(R.r>=0)mjgTremplin(g,P,R.r,r,cw,f,tm);
    // étoiles au-dessus du tremplin
    if(R.st>=0&&!R.stg){const q=P(R.st,r);mjgStar(g,q[0],q[1]-cw*.55*f+Math.sin(tm*4+r)*cw*.03*f,cw*.13*f,tm*2+r,tm)}
    // obstacles
    if(R&&R.o.length)for(const o of R.o){
      if(o.hit&&o.kind!=='deer'&&o.kind!=='hog'&&o.kind!=='fox'&&r<pos+1)g.globalAlpha=.55;
      let c=o.lane,mv=false,dir=1;
      if(o.kind==='deer'||o.kind==='hog'||o.kind==='fox'){const q=Math.max(0,Math.min(1,(8-(r-pos))/6));c=o.from+(o.lane-o.from)*q;mv=q>0&&q<1;dir=o.lane>=o.from?1:-1;if(o.lane===o.from)dir=1}
      const q=P(c,r),sz=cw*f*(easy?1.25:1);
      if(o.kind==='rock'||o.kind==='stal')mjgRock(g,q[0],q[1],sz,o.seed);else if(o.kind==='trunk')mjgTrunk(g,q[0],q[1],sz);
      else if(o.kind==='snow')mjgSnowman(g,q[0],q[1],sz);else mjgDeer(g,q[0],q[1],sz,tm,dir,mv);
      g.globalAlpha=1;
    }
  }
  if(!santaDone)drawSanta();
  g.restore();
  // v3.104 : sensation de vitesse — traits blancs qui filent vers les bords, bords du regard sombres (flou de vitesse)
  if(vit>.05){
    g.save();g.lineCap='round';
    for(let i=0;i<26;i++){const a=mjtHash(i,11)*6.283,ph=(tm*(1.2+vit*2.4)+mjtHash(i,12))%1,r0=H*(.25+ph*.55),r1=r0+H*(.05+.35*vit)*ph;
      g.strokeStyle='rgba(255,255,255,'+(.5*vit*(1-ph))+')';g.lineWidth=1+3*ph;g.beginPath();g.moveTo(W/2+Math.cos(a)*r0*1.5,H*.55+Math.sin(a)*r0*.9);g.lineTo(W/2+Math.cos(a)*r1*1.5,H*.55+Math.sin(a)*r1*.9);g.stroke()}
    const vg=g.createRadialGradient(W/2,H*.55,H*.3,W/2,H*.55,H*.95);vg.addColorStop(0,'rgba(10,30,80,0)');vg.addColorStop(1,'rgba(10,30,80,'+(.55*vit)+')');g.fillStyle=vg;g.fillRect(0,0,W,H);
    g.restore();
  }
  // flocons
  g.fillStyle='#fff';for(let i=0;i<34;i++){const x=(mjtHash(i,1)*W+Math.sin(tm*.8+i)*18+W)%W,y=(mjtHash(i,2)*H+tm*(90+mjtHash(i,3)*110)+s.speed*30)%H;g.globalAlpha=.35+mjtHash(i,4)*.4;const rf=1.5+mjtHash(i,5)*2.2;if(i%4===0){g.strokeStyle='#fff';g.lineWidth=1.2;g.beginPath();for(let a=0;a<3;a++){const an=a*1.047+tm*.5;g.moveTo(x-Math.cos(an)*rf*2.4,y-Math.sin(an)*rf*2.4);g.lineTo(x+Math.cos(an)*rf*2.4,y+Math.sin(an)*rf*2.4)}g.stroke()}else{g.beginPath();g.arc(x,y,rf,0,6.283);g.fill()}}g.globalAlpha=1;
  // flash en cas de choc
  if(s.inv>.7){g.fillStyle='rgba(255,60,40,'+((s.inv-.7)*1.6)+')';g.fillRect(0,0,W,H)}
  // compteur de portes (v3.108 : colonne de droite)
  {
    const u=H/720,tx=s.nG>0?(s.gates+' / '+s.nG):'';
    mjHudPastille(g,W,H,310*u,'🚩 '+tx,null,s.easy||s.gates>=s.need?'#ffe48a':'#fff');
    if(s.stars>0){g.save();g.fillStyle='#ffd23a';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='right';g.textBaseline='middle';g.fillText('★ '+s.stars,W-24*u,380*u);g.restore()}
  }
  if(s.t<(easy?12:8)&&!s.fin){g.save();g.globalAlpha=.75+.25*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.046}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a2250';const m='Passe entre les piquets, évite les obstacles !';g.strokeText(m,W/2,H*.12);g.fillStyle='#fff';g.fillText(m,W/2,H*.12);g.restore()}
  if(s.fin&&s.fin.lose){g.save();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.07}px Georgia,serif`;g.lineWidth=7;g.strokeStyle='#0a2250';const m='Pas assez de portes !';g.strokeText(m,W/2,H*.4);g.fillStyle='#ffb0a0';g.fillText(m,W/2,H*.4);g.restore()}
}
function mjgHud(g,s,W,H,me,tm){mjtHud(g,s,W,H,me,tm);mjBtnDessin(g,s,W,H)}   // adultes : les deux flèches rondes du traîneau
function mjLugeClassique(me){
  return mjRunner(me,{
    mode:'2D',
    son:{voie:[['whoosh_swipe',1.4,.2]],porte:[['chime',1.2,.5]],rate:[['thud_snow',.8,.35]],saut:[['whoosh_deep',1.1,.55],['sleigh_bells',1,.5,.05]],atterri:[['thud_snow',1,.5]],etoile:[['twinkle',1.2,.5]],coeur:[['bells_hit',1.1,.6]],
      'choc.rock':[['hit_crate',1,.8]],'choc.stal':[['ice_crack',1,.8],['hit_crate',1.2,.5]],'choc.trunk':[['ob_treefall',1,.6],['hit_crate',.8,.6]],'choc.snow':[['snowball_hit2',.8,.8]],'choc.deer':[['reindeer',1,.6],['thud_snow',.9,.6]],'choc.fox':[['thud_snow',1.3,.7],['hit_crate',1.5,.4]],
      fin:[['fireworks',1,.7],['hohoho',1,.8]]},
    nouveau:mjgNew,maj:mjgUpdate,dessin:mjgDraw,hud:mjgHud,
    boutons:true,boutonsAlix:true,moitie:true,bouton:(s,c)=>mjgMove(s,c==='l'?-1:1),   // adultes : moitié gauche / droite de l'écran = une voie
    clavier:(s,k)=>mjgKey(s,k),
    evenement:(e,s,fx,cv)=>{if(e.k==='choc'){cv.style.transform='translate('+(Math.random()*12-6)+'px,'+(Math.random()*8-4)+'px)'}},
    intro:['La descente en luge !','Appuie sur la flèche gauche ou droite : une voie à chaque appui','Passe entre les piquets, saute sur les tremplins, évite les obstacles !']
  });
}

/* v3.169 : dans la vraie partie, la luge utilise WebGL (réglable dans « 🧪 Tester un élément ») ; sinon la version classique */
function mjLuge(me){return(localStorage.getItem('roue_lugegl')!=='0'&&mjglInit())?mjLugeGL(me):mjLugeClassique(me)}
