/* ---- Mini-jeu : LA DESCENTE EN LUGE (v3.102) ----
   Vue 3D derrière le Père Noël sur sa luge. La pente défile toute seule et accélère ; 3 voies (gauche, milieu, droite) :
   il change de voie tout de suite.
   Le parcours est tiré au hasard à chaque partie (virages, 4 décors qui se succèdent dans un ordre différent) :
   - PORTES de slalom (deux piquets) : passer entre les piquets = une porte de gagnée ;
   - TREMPLINS : on décolle, on est en l'air environ 1 s (aucun obstacle ne touche) et on ramasse des étoiles (6 étoiles = +1 cœur) ;
   - OBSTACLES : rochers, troncs, bonhommes de neige, rennes qui traversent la piste. Un choc = −1 cœur et la luge ralentit.
   v3.103 : 4 VOIES ; adultes : deux flèches (gauche / droite, comme le traîneau), chaque appui = UNE voie de décalage (`mjgMove`) ; Alix : il touche directement la voie voulue (écran en 4 zones).
   Adultes : 3 cœurs, ≈ 60 s, 12 portes, il en faut 9 pour gagner, vitesse 3,6 → 16 rangées/s (courbe convexe, v3.104), obstacles de plus en plus serrés (jamais impossibles à atteindre à une voie par appui).
   Alix : vitesse 1,8 → 3,2, pas de chrono ni de cœurs (un choc ne fait que ralentir), 3 portes larges (bonus), il gagne en arrivant en bas.
   Règles : mjgNew / mjgUpdate / mjgLane (testables sans écran) ; dessin : mjgDraw. Tout est dessiné en code (sauf le Père Noël, images déjà embarquées). */
const MJG_ADU={v0:3.6,v1:16,e:2.2,T:60,gap0:.8,gap1:.33,gates:12,need:9,ramps:5},MJG_ALIX={v0:1.8,v1:3.2,e:1.3,T:45,gap0:1.6,gap1:1.2,gates:3,need:0,ramps:4};   // v3.104 : adultes 3,6 → 16 rangées/s, courbe très convexe
const MJG_D0=2.6,MJG_FIN=2;
function mjgV(t,easy){const P=easy?MJG_ALIX:MJG_ADU,p=Math.min(1,t/P.T);return P.v0+(P.v1-P.v0)*Math.pow(p,P.e)}
function mjgOff(s,r){return(Math.sin(r*.035+s.ph[0])+.5*Math.sin(r*.09+s.ph[1]))*Math.min(1,Math.max(0,(r-8)/25))}   // décalage latéral de la piste (virages), en voies
// v3.104 : relief vertical de la pente (bosses et creux) : positif = plus haut ; la piste plonge derrière une crête
function mjgHz(s,r){return(Math.sin(r*.12+s.ph[2])+.7*Math.sin(r*.29+s.ph[3])+.5*Math.sin(r*.05+s.ph[0]))*Math.min(1,Math.max(0,(r-6)/18))}
function mjgTheme(s,r){return s.order[Math.min(3,Math.floor(Math.max(0,r)/s.N*4))]}
function mjgNew(easy){
  const P=easy?MJG_ALIX:MJG_ADU,tr=[0];
  let pos=0,t=0,posT=0;
  while(t<P.T+30){pos+=mjgV(t,easy)*.01;t+=.01;if(Math.abs(t-P.T)<.005)posT=pos;while(tr.length<=Math.floor(pos))tr.push(t)}
  const N=Math.floor(posT)-4,rows=[];
  for(let k=0;k<=N+2;k++)rows.push({o:[],g:-1,gs:null,r:-1,st:-1,stg:false});
  const vAt=k=>mjgV(tr[Math.min(k,tr.length-1)],easy),lib=new Array(N+3).fill(false),gateRows=[];
  for(let i=0;i<P.gates;i++){const k=Math.round(14+(N-30)*(i+.5)/P.gates+(Math.random()-.5)*4);rows[k].g=Math.floor(Math.random()*4);gateRows.push(k)}
  for(let i=0;i<P.ramps;i++){
    let k=Math.round(20+(N-44)*(i+.5)/P.ramps+(Math.random()-.5)*6);
    if(gateRows.some(q=>Math.abs(q-k)<4))k+=5;
    const c=Math.floor(Math.random()*4);rows[k].r=c;for(let j=2;j<=4;j++)rows[k+j].st=c;
    const L=Math.ceil(vAt(k)*1.0)+3;for(let j=-2;j<=L&&k+j<=N;j++)lib[k+j]=true;
  }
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
      const kind=['rock','trunk','snow','deer'][Math.floor(Math.random()*4)],o={kind,lane:c,seed:Math.random()*100,hit:false};
      if(kind==='deer'){const autres=[0,1,2,3].filter(x=>x!==c);o.from=autres[Math.floor(Math.random()*autres.length)]}
      rows[k].o.push(o);
    }
    const libres=[0,1,2,3].filter(c=>!bloques.includes(c)).sort((x,y)=>Math.abs(x-sure)-Math.abs(y-sure));
    if(libres.length)sure=libres[0];
    k+=gaps;
  }
  const order=[0,1,2,3].sort(()=>Math.random()-.5);
  return{D:easy?99999:P.T+8,notimer:easy,t:0,done:null,ev:[],easy,rows,N,last:N,pos:0,speed:P.v0,lane:1,lx:1,nk:1,air:null,fin:null,pop:0,inv:0,slow:0,
    lives:3,max:3,best:0,gates:0,gseen:0,need:P.need,nG:P.gates,stars:0,hits:0,dead:0,ph:[Math.random()*6.28,Math.random()*6.28,Math.random()*6.28,Math.random()*6.28],order};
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
function mjgCross(s,k){
  const R=s.rows[k];
  if(R.g>=0){
    const ok=s.easy?Math.abs(s.lane-R.g)<=1:s.lane===R.g;
    R.gs=ok?'ok':'ko';s.gseen++;
    if(ok){s.gates++;s.ev.push({k:'porte'})}else s.ev.push({k:'rate'});
  }
  if(R.st>=0&&s.air&&s.lane===R.st&&!R.stg){
    R.stg=true;s.stars++;s.ev.push({k:'etoile'});
    if(s.stars%6===0&&!s.easy&&s.lives<s.max){s.lives++;s.ev.push({k:'coeur'})}
  }
  if(R.r>=0&&R.r===s.lane&&!s.air){s.air={t:0,dur:1};s.ev.push({k:'saut'})}
  if(!s.air&&s.inv<=0&&s.dead<=0&&R.o.length){
    for(const o of R.o)if(o.lane===s.lane){
      o.hit=true;s.hits++;s.slow=1;s.inv=.9;s.ev.push({k:'choc',n:o.kind});
      if(!s.easy){s.lives--;if(s.lives<=0)s.dead=.7}
      break;
    }
  }
}
function mjgUpdate(s,dt){
  if(s.done)return;
  s.t+=dt;s.inv=Math.max(0,s.inv-dt);s.slow=Math.max(0,s.slow-dt/1.2);s.pop=Math.max(0,s.pop-dt);
  s.lx+=(s.lane-s.lx)*(1-Math.exp(-16*dt));
  if(s.air){s.air.t+=dt;if(s.air.t>=s.air.dur){s.air=null;s.pop=.35;s.ev.push({k:'atterri'})}}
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
  const SKY=[['#071536','#245a78'],['#3a2a6e','#ff9a6a'],['#050b24','#2a4a8c'],['#07203f','#6cc4ee']][th];
  let gr=g.createLinearGradient(0,0,0,hy*1.1);gr.addColorStop(0,SKY[0]);gr.addColorStop(1,SKY[1]);g.fillStyle=gr;g.fillRect(0,0,W,hy*1.1);
  if(th!==3){g.fillStyle='#fff';for(let i=0;i<(th===2?150:70);i++){g.globalAlpha=(th===1?.2:.3)+mjtHash(i,5)*.6;g.beginPath();g.arc(mjtHash(i,1)*W,mjtHash(2,i)*hy*.9,.6+mjtHash(i,i)*1.4,0,6.283);g.fill()}g.globalAlpha=1}
  if(th===1){g.fillStyle='#ffe9b0';g.beginPath();g.arc(W*.3,hy*.95,H*.06,0,6.283);g.fill()}
  if(th===2||th===0){g.fillStyle='#fff6d0';g.beginPath();g.arc(W*.8,hy*.4,H*.03,0,6.283);g.fill();g.fillStyle=SKY[0];g.beginPath();g.arc(W*.8+H*.012,hy*.4-H*.005,H*.027,0,6.283);g.fill()}
  if(th===3){gr=g.createRadialGradient(W/2,hy,0,W/2,hy,W*.45);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,hy*1.2)}
  const MC=['#1b3b5a','#4b3a7a','#17264d','#2f6e96'][th];
  g.fillStyle=MC;g.beginPath();g.moveTo(0,hy);for(let i=0;i<=44;i++){const x=W*i/44;g.lineTo(x,hy-H*(.025+.07*Math.abs(Math.sin(i*.8+th))*(.5+.5*Math.sin(i*.31+th*2))))}g.lineTo(W,hy);g.fill();
  if(th===2){g.fillStyle='#ffd878';for(let i=0;i<26;i++){g.globalAlpha=.5+mjtHash(i,9)*.5;g.fillRect(mjtHash(i,3)*W,hy-H*(.004+mjtHash(i,4)*.02),2.5,2.5)}g.globalAlpha=1}
  const G0=['#dbe8f6','#f1dfe6','#cdd8f0','#a8d2ee'][th],G1=['#f3f8ff','#fff6f4','#e9eeff','#dff2ff'][th];
  gr=g.createLinearGradient(0,hy,0,H);gr.addColorStop(0,G0);gr.addColorStop(1,G1);g.fillStyle=gr;g.fillRect(0,hy,W,H-hy);
  s.bgs[key]=cv;return cv;
}
function mjgSapin(g,x,y,h){
  g.fillStyle='#5a3a20';g.fillRect(x-h*.04,y-h*.14,h*.08,h*.14);
  for(let i=0;i<3;i++){
    const by=y-h*.1-i*h*.26,wd=h*(.34-i*.08),ty=by-h*.42;
    g.fillStyle=i%2?'#2a7a4b':'#1f5d3a';g.beginPath();g.moveTo(x-wd,by);g.lineTo(x+wd,by);g.lineTo(x,ty);g.closePath();g.fill();
    g.fillStyle='#f4fbff';g.beginPath();g.moveTo(x-wd*.5,by-(by-ty)*.5);g.lineTo(x+wd*.5,by-(by-ty)*.5);g.lineTo(x,ty);g.closePath();g.fill();
  }
}
function mjgRock(g,x,y,s,seed){
  g.fillStyle='rgba(30,50,90,.25)';g.beginPath();g.ellipse(x,y,s*.34,s*.07,0,0,6.283);g.fill();
  const cy=y-s*.17;g.beginPath();
  for(let i=0;i<8;i++){const a=i*.785,r=1+(mjtHash(seed,i)-.5)*.35;const px=x+Math.cos(a)*s*.32*r,py=cy+Math.sin(a)*s*.2*r*1.15;i?g.lineTo(px,py):g.moveTo(px,py)}
  g.closePath();g.fillStyle='#6f7b8a';g.fill();g.lineWidth=Math.max(1,s*.015);g.strokeStyle='#39414d';g.stroke();
  g.fillStyle='#9aa6b5';g.beginPath();g.ellipse(x-s*.08,cy-s*.05,s*.16,s*.08,-.3,0,6.283);g.fill();
  g.fillStyle='#fff';g.beginPath();g.ellipse(x,cy-s*.15,s*.25,s*.07,0,Math.PI,6.283);g.fill();
}
function mjgTrunk(g,x,y,s){
  g.fillStyle='rgba(30,50,90,.25)';g.beginPath();g.ellipse(x,y,s*.46,s*.07,0,0,6.283);g.fill();
  g.fillStyle='#7b4a22';rrect(g,x-s*.42,y-s*.27,s*.84,s*.25,s*.12);g.fill();g.lineWidth=Math.max(1,s*.015);g.strokeStyle='#3b2410';g.stroke();
  g.fillStyle='#a8693a';rrect(g,x-s*.38,y-s*.25,s*.76,s*.08,s*.04);g.fill();
  g.strokeStyle='rgba(50,28,10,.6)';g.lineWidth=Math.max(1,s*.012);for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(x+i*s*.16,y-s*.25);g.lineTo(x+i*s*.16+s*.03,y-s*.04);g.stroke()}
  g.fillStyle='#d9ad74';g.beginPath();g.ellipse(x+s*.42,y-s*.145,s*.045,s*.12,0,0,6.283);g.fill();g.stroke();
  g.fillStyle='#fff';g.beginPath();g.ellipse(x-s*.1,y-s*.27,s*.28,s*.05,0,Math.PI,6.283);g.fill();
}
function mjgSnowman(g,x,y,s){
  g.fillStyle='rgba(30,50,90,.25)';g.beginPath();g.ellipse(x,y,s*.25,s*.06,0,0,6.283);g.fill();
  g.lineWidth=Math.max(1,s*.014);g.strokeStyle='#8fa9c4';g.fillStyle='#f6fbff';
  for(const [cy,r] of [[y-s*.17,s*.19],[y-s*.43,s*.14],[y-s*.64,s*.1]]){g.beginPath();g.arc(x,cy,r,0,6.283);g.fill();g.stroke()}
  g.fillStyle='#d83a3a';g.fillRect(x-s*.1,y-s*.56,s*.2,s*.04);
  g.fillStyle='#222';g.fillRect(x-s*.09,y-s*.78,s*.18,s*.09);g.fillRect(x-s*.13,y-s*.7,s*.26,s*.025);
  g.fillStyle='#ff8a1e';g.beginPath();g.moveTo(x,y-s*.64);g.lineTo(x+s*.02,y-s*.6);g.lineTo(x-s*.02,y-s*.6);g.closePath();g.fill();
  g.fillStyle='#222';g.beginPath();g.arc(x-s*.035,y-s*.67,s*.01,0,6.283);g.arc(x+s*.035,y-s*.67,s*.01,0,6.283);g.fill();
  for(let i=0;i<3;i++){g.beginPath();g.arc(x,y-s*.46+i*s*.07,s*.012,0,6.283);g.fill()}
}
function mjgDeer(g,x,y,s,tm,dir,moving){
  g.fillStyle='rgba(30,50,90,.25)';g.beginPath();g.ellipse(x,y,s*.32,s*.06,0,0,6.283);g.fill();
  g.save();g.translate(x,y);g.scale(dir,1);
  const bob=moving?Math.sin(tm*14)*s*.03:0;
  g.strokeStyle='#4d3018';g.lineCap='round';g.lineWidth=Math.max(2,s*.045);
  for(let i=0;i<4;i++){const lx=(i<2?-1:1)*s*.17+(i%2?s*.05:-s*.05),sw=moving?Math.sin(tm*14+i*1.6)*s*.07:0;g.beginPath();g.moveTo(lx,-s*.3);g.lineTo(lx+sw,-s*.01);g.stroke()}
  g.fillStyle='#8a5a34';g.beginPath();g.ellipse(0,-s*.36+bob,s*.27,s*.13,0,0,6.283);g.fill();
  g.fillStyle='#f3e6d0';g.beginPath();g.ellipse(-s*.04,-s*.31+bob,s*.18,s*.06,0,0,6.283);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(-s*.27,-s*.4+bob,s*.04,0,6.283);g.fill();
  g.strokeStyle='#8a5a34';g.lineWidth=Math.max(3,s*.09);g.beginPath();g.moveTo(s*.2,-s*.42+bob);g.lineTo(s*.3,-s*.6+bob);g.stroke();
  g.fillStyle='#8a5a34';g.beginPath();g.ellipse(s*.33,-s*.62+bob,s*.09,s*.065,.3,0,6.283);g.fill();
  g.strokeStyle='#d8c7a0';g.lineWidth=Math.max(1.5,s*.025);g.beginPath();g.moveTo(s*.3,-s*.67+bob);g.lineTo(s*.27,-s*.82+bob);g.lineTo(s*.2,-s*.9+bob);g.moveTo(s*.27,-s*.82+bob);g.lineTo(s*.32,-s*.9+bob);g.moveTo(s*.34,-s*.67+bob);g.lineTo(s*.4,-s*.8+bob);g.lineTo(s*.46,-s*.86+bob);g.stroke();
  const gl=.6+.4*Math.sin(tm*6);g.fillStyle='rgba(255,60,50,'+gl+')';g.beginPath();g.arc(s*.41,-s*.62+bob,s*.035,0,6.283);g.fill();
  g.restore();
}
function mjgStar(g,x,y,r,rot){
  g.save();g.translate(x,y);g.rotate(rot);g.beginPath();
  for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;i?g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):g.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}
  g.closePath();g.fillStyle='#ffd23a';g.fill();g.lineWidth=Math.max(1,r*.12);g.strokeStyle='#c27a00';g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(-r*.1,-r*.15,r*.18,0,6.283);g.fill();g.restore();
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
    g.strokeStyle='#2a3340';g.lineCap='round';g.lineWidth=Math.max(2,cw*.025*f);
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*cw*.13*f,-cw*.01*f);g.quadraticCurveTo(sx*cw*.14*f,cw*.045*f,sx*cw*.13*f,cw*.05*f);g.lineTo(sx*cw*.13*f,-cw*.06*f);g.stroke()}
    g.fillStyle='#b82a2a';rrect(g,-cw*.17*f,-cw*.09*f,cw*.34*f,cw*.06*f,cw*.03*f);g.fill();g.fillStyle='#e8c14a';g.fillRect(-cw*.16*f,-cw*.09*f,cw*.32*f,cw*.012*f);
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
        if(mjtHash(r,3)<.7)mjgSapin(g,L[0],L[1],hs*(1.2+mjtHash(r,5)*.7));
        if(mjtHash(r,4)<.7)mjgSapin(g,Rr[0],Rr[1],hs*(1.2+mjtHash(r,6)*.7));
      }else if(T===1){
        for(const sd of[0,1]){const a=P(sd?3.9:-.9,r-.5),b=P(sd?3.9:-.9,r+.5),hh=cw*(1.7+mjtHash(r,7+sd)*.5);
          const hn=hh*a[2],hf=hh*b[2],v=Math.round(96+mjtHash(r,8+sd)*10);
          g.fillStyle='rgb('+v+','+(v+8)+','+(v+24)+')';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b[0],b[1]-hf);g.lineTo(a[0],a[1]-hn);g.closePath();g.fill();
          g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.moveTo(a[0],a[1]-hn);g.lineTo(b[0],b[1]-hf);g.lineTo(b[0],b[1]-hf+hf*.12);g.lineTo(a[0],a[1]-hn+hn*.12);g.closePath();g.fill()}
      }else if(T===2){
        if(r%3===0){for(const sd of[0,1]){const q=sd?P(4.4,r):P(-1.5,r),w=hs*1.1,hh=hs*.8;
          g.fillStyle=['#b4583a','#4a6fa5','#a8893a','#6a8f5a'][Math.floor(mjtHash(r,10+sd)*4)];g.fillRect(q[0]-w/2,q[1]-hh,w,hh);
          g.fillStyle='#f4fbff';g.beginPath();g.moveTo(q[0]-w*.62,q[1]-hh);g.lineTo(q[0]+w*.62,q[1]-hh);g.lineTo(q[0],q[1]-hh-hs*.5);g.closePath();g.fill();
          g.fillStyle='#ffd878';g.fillRect(q[0]-w*.32,q[1]-hh*.7,w*.2,w*.2);g.fillRect(q[0]+w*.12,q[1]-hh*.7,w*.2,w*.2);g.fillStyle='#5a3a20';g.fillRect(q[0]-w*.08,q[1]-hh*.4,w*.16,hh*.4)}}
        if(r%4===1){const q=P(-.95,r);g.strokeStyle='#4a5566';g.lineWidth=Math.max(1.5,4*f);g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[0],q[1]-hs*.9);g.stroke();
          const gl=g.createRadialGradient(q[0],q[1]-hs*.9,0,q[0],q[1]-hs*.9,hs*.35);gl.addColorStop(0,'rgba(255,225,140,.95)');gl.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=gl;g.beginPath();g.arc(q[0],q[1]-hs*.9,hs*.35,0,6.283);g.fill()}
      }else{
        for(const sd of[0,1]){const a=P(sd?3.8:-.8,r-.5),b=P(sd?3.8:-.8,r+.5),hh=cw*2.2,hn=hh*a[2],hf=hh*b[2];
          g.fillStyle='rgb('+(110+Math.round(mjtHash(r,9+sd)*10))+',185,230)';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b[0],b[1]-hf);g.lineTo(a[0],a[1]-hn);g.closePath();g.fill()}
        if(r%3===0){const base=P(1,r);g.lineCap='round';
          g.strokeStyle='rgba(40,110,170,.75)';g.lineWidth=Math.max(3,22*f);g.beginPath();for(let i=0;i<=16;i++){const a=Math.PI-i*Math.PI/16,q=P(1.5+2.35*Math.cos(a),r);const yy=q[1]-Math.sin(a)*cw*1.5*f;i?g.lineTo(q[0],yy):g.moveTo(q[0],yy)}g.stroke();
          g.strokeStyle='rgba(200,240,255,.95)';g.lineWidth=Math.max(1.5,8*f);g.beginPath();for(let i=0;i<=16;i++){const a=Math.PI-i*Math.PI/16,q=P(1.5+2.35*Math.cos(a),r);const yy=q[1]-Math.sin(a)*cw*1.5*f;i?g.lineTo(q[0],yy):g.moveTo(q[0],yy)}g.stroke()}
      }
      if(r%4===0){for(const c of[-.75,3.75]){const q=P(c,r),hh=cw*.55*f;g.fillStyle='#fff';g.fillRect(q[0]-3*f,q[1]-hh,6*f,hh);g.fillStyle='#d83a3a';g.fillRect(q[0]-3*f,q[1]-hh,6*f,hh*.35);g.fillRect(q[0]-3*f,q[1]-hh*.55,6*f,hh*.2)}}
    }
    if(r===s.N+1||r===s.N){
      if(r===s.N+1)continue;
      // ligne d'arrivée : portique à damier
      const a=P(-.75,r),b=P(3.75,r),hh=cw*1.35*f,bh=cw*.3*f;
      g.fillStyle='#fff';g.fillRect(a[0]-5*f,a[1]-hh,10*f,hh);g.fillRect(b[0]-5*f,b[1]-hh,10*f,hh);
      g.fillStyle='#d83a3a';for(let i=0;i<5;i++){g.fillRect(a[0]-5*f,a[1]-hh+i*hh/5,10*f,hh/10);g.fillRect(b[0]-5*f,b[1]-hh+i*hh/5,10*f,hh/10)}
      const n=14,w=(b[0]-a[0])/n;for(let i=0;i<n;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#222';g.fillRect(a[0]+i*w,a[1]-hh+j*bh/2,w+.5,bh/2+.5)}
      const cc=g.createLinearGradient(0,a[1]-2*f,0,a[1]+2*f);g.fillStyle='rgba(216,58,58,.55)';g.fillRect(a[0],a[1]-3*f,b[0]-a[0],6*f);
      continue;
    }
    // porte de slalom
    if(R.g>=0){
      const pa=P(R.g-.46,r),pb=P(R.g+.46,r),hh=cw*.8*f;
      const ok=R.gs==='ok',ko=R.gs==='ko',c1=ok?'#ffd23a':(ko?'#7a8794':'#e23b3b'),c2=ok?'#ffd23a':(ko?'#7a8794':'#2fbf5a');
      g.fillStyle='rgba(30,50,90,.2)';g.beginPath();g.ellipse((pa[0]+pb[0])/2,pa[1],(pb[0]-pa[0])*.6,cw*.04*f,0,0,6.283);g.fill();
      g.fillStyle=c1;g.fillRect(pa[0]-5*f,pa[1]-hh,10*f,hh);g.fillStyle=c2;g.fillRect(pb[0]-5*f,pb[1]-hh,10*f,hh);
      const bl=ok?1:(ko?.4:.55+.45*Math.sin(tm*8+r));
      g.fillStyle=ok?'rgba(255,230,120,'+bl+')':(ko?'rgba(120,135,150,.8)':'rgba(255,255,255,'+bl+')');g.fillRect(pa[0],pa[1]-hh,pb[0]-pa[0],cw*.14*f);
      g.fillStyle=ok?'#2f8f3f':'#c0392b';
    }
    // tremplin
    if(R.r>=0){
      const c=R.r,a=P(c-.42,r-.4),b=P(c+.42,r-.4),a2=P(c-.42,r+.4),b2=P(c+.42,r+.4),h=cw*.3;
      g.fillStyle='#6f93b8';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a2[0],a2[1]-h*a2[2]);g.lineTo(a2[0],a2[1]);g.closePath();g.fill();
      g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b2[0],b2[1]-h*b2[2]);g.lineTo(b2[0],b2[1]);g.closePath();g.fill();
      const gr=g.createLinearGradient(0,a[1],0,a2[1]-h*a2[2]);gr.addColorStop(0,'#cfeaff');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b2[0],b2[1]-h*b2[2]);g.lineTo(a2[0],a2[1]-h*a2[2]);g.closePath();g.fill();
      g.lineWidth=Math.max(1.5,3*f);g.strokeStyle='#e8a72a';g.stroke();
      g.fillStyle='rgba(255,170,30,.95)';for(let i=0;i<2;i++){const q0=P(c,r-.25+i*.35),q1=P(c,r-.05+i*.35),hq0=h*(.25+i*.4)*q0[2],hq1=h*(.4+i*.4)*q1[2],w=cw*.2;
        g.beginPath();g.moveTo(q0[0]-w*q0[2],q0[1]-hq0);g.lineTo(q0[0],q0[1]-hq0-cw*.08*q0[2]);g.lineTo(q0[0]+w*q0[2],q0[1]-hq0);g.lineTo(q1[0]+w*q1[2]*.6,q1[1]-hq1);g.lineTo(q1[0],q1[1]-hq1-cw*.04*q1[2]);g.lineTo(q1[0]-w*q1[2]*.6,q1[1]-hq1);g.closePath();g.fill()}
    }
    // étoiles au-dessus du tremplin
    if(R.st>=0&&!R.stg){const q=P(R.st,r);mjgStar(g,q[0],q[1]-cw*.55*f+Math.sin(tm*4+r)*cw*.03*f,cw*.13*f,tm*2+r)}
    // obstacles
    if(R&&R.o.length)for(const o of R.o){
      if(o.hit&&o.kind!=='deer'&&r<pos+1)g.globalAlpha=.55;
      let c=o.lane,mv=false,dir=1;
      if(o.kind==='deer'){const q=Math.max(0,Math.min(1,(8-(r-pos))/6));c=o.from+(o.lane-o.from)*q;mv=q>0&&q<1;dir=o.lane>=o.from?1:-1;if(o.lane===o.from)dir=1}
      const q=P(c,r),sz=cw*f*(easy?1.25:1);
      if(o.kind==='rock')mjgRock(g,q[0],q[1],sz,o.seed);else if(o.kind==='trunk')mjgTrunk(g,q[0],q[1],sz);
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
  g.fillStyle='#fff';for(let i=0;i<34;i++){const x=(mjtHash(i,1)*W+Math.sin(tm*.8+i)*18+W)%W,y=(mjtHash(i,2)*H+tm*(90+mjtHash(i,3)*110)+s.speed*30)%H;g.globalAlpha=.35+mjtHash(i,4)*.4;g.beginPath();g.arc(x,y,1.5+mjtHash(i,5)*2.2,0,6.283);g.fill()}g.globalAlpha=1;
  // flash en cas de choc
  if(s.inv>.7){g.fillStyle='rgba(255,60,40,'+((s.inv-.7)*1.6)+')';g.fillRect(0,0,W,H)}
  // compteur de portes
  {
    const u=H/720,tx=s.nG>0?(s.gates+' / '+s.nG):'',w=150*u;
    g.save();g.fillStyle='rgba(8,14,46,.7)';rrect(g,W/2-w/2,168*u,w,42*u,21*u);g.fill();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${26*u}px Georgia,serif`;g.fillStyle=s.easy||s.gates>=s.need?'#ffe48a':'#fff';g.fillText('🚩 '+tx,W/2,190*u);
    if(s.stars>0){g.fillStyle='#ffd23a';g.font=`bold ${22*u}px Georgia,serif`;g.fillText('★ '+s.stars,W/2,228*u)}
    g.restore();
  }
  // Alix : l'écran est coupé en 4 zones (il touche la voie voulue) ; les adultes ont les deux flèches du HUD
  if(easy&&!s.fin){
    g.save();const ww=W/4,y0=H*.8,hh=H*.17;
    for(let c=0;c<4;c++){const act=c===s.lane;g.globalAlpha=act?.95:.6;g.fillStyle=act?'rgba(255,228,138,.38)':'rgba(255,255,255,.14)';rrect(g,c*ww+W*.008,y0,ww-W*.016,hh,H*.03);g.fill();g.lineWidth=3;g.strokeStyle=act?'rgba(255,228,138,.9)':'rgba(255,255,255,.4)';g.stroke()}
    g.restore();
  }
  if(s.t<(easy?12:8)&&!s.fin){g.save();g.globalAlpha=.75+.25*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.046}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a2250';const m='Passe entre les piquets, évite les obstacles !';g.strokeText(m,W/2,H*.12);g.fillStyle='#fff';g.fillText(m,W/2,H*.12);g.restore()}
  if(s.fin&&s.fin.lose){g.save();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.07}px Georgia,serif`;g.lineWidth=7;g.strokeStyle='#0a2250';const m='Pas assez de portes !';g.strokeText(m,W/2,H*.4);g.fillStyle='#ffb0a0';g.fillText(m,W/2,H*.4);g.restore()}
}
function mjgHud(g,s,W,H,me,tm){mjtHud(g,s,W,H,me,tm);if(!s.easy)mjBtnDessin(g,s,W,H)}   // adultes : les deux flèches rondes du traîneau
function mjLuge(me){
  return mjRunner(me,{
    son:{voie:[['whoosh_swipe',1.4,.2]],porte:[['chime',1.2,.5]],rate:[['thud_snow',.8,.35]],saut:[['whoosh_deep',1.1,.55],['sleigh_bells',1,.5,.05]],atterri:[['thud_snow',1,.5]],etoile:[['twinkle',1.2,.5]],coeur:[['bells_hit',1.1,.6]],
      'choc.rock':[['hit_crate',1,.8]],'choc.trunk':[['ob_treefall',1,.6],['hit_crate',.8,.6]],'choc.snow':[['snowball_hit2',.8,.8]],'choc.deer':[['reindeer',1,.6],['thud_snow',.9,.6]],
      fin:[['fireworks',1,.7],['hohoho',1,.8]]},
    nouveau:mjgNew,maj:mjgUpdate,dessin:mjgDraw,hud:mjgHud,
    boutons:true,moitie:true,bouton:(s,c)=>mjgMove(s,c==='l'?-1:1),   // adultes : moitié gauche / droite de l'écran = une voie
    pointeur:(s,f)=>{if(s.easy)mjgLane(s,Math.min(3,Math.floor(f*4)))},clavier:(s,k)=>mjgKey(s,k),
    evenement:(e,s,fx,cv)=>{if(e.k==='choc'){cv.style.transform='translate('+(Math.random()*12-6)+'px,'+(Math.random()*8-4)+'px)'}},
    intro:['La descente en luge !',PLAYERS[me].name==='Alix'?'Touche l\'écran là où tu veux aller (4 zones)':'Appuie sur la flèche gauche ou droite : une voie à chaque appui','Passe entre les piquets, saute sur les tremplins, évite les obstacles !']
  });
}
