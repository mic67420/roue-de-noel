/* ============ v3.118 : « DUEL D'ÉPÉES » — un pong à deux doigts (case « Duel » de la roue) ============
   Le téléphone est couché : le joueur de gauche touche la moitié gauche de l'écran, celui de droite la moitié droite.
   Chacun fait glisser son doigt (haut / bas) pour déplacer son épée, qui renvoie la boule de Noël.
   Premier à 5 points (3 pour Alix : son épée est géante et la boule est plus lente quand il se bat).
   Règles testables sans écran : mjdNew / mjdUpdate. Dessin : mjdDraw. La partie : mjDuel(a,b) → renvoie l'indice du gagnant. */
const MJD_CIBLE=5,MJD_CIBLE_ALIX=3;
function mjdNew(a,b,W,H){
  const al=[PLAYERS[a].name==='Alix',PLAYERS[b].name==='Alix'],slow=al[0]||al[1];
  const len=al.map(x=>H*(x?.36:.2));
  return{W,H,a,b,al,slow,len:len.slice(),len0:len.slice(),hilt:len.map(l=>l*.3),th:H*.032,r:H*.032,
    px:[W*.07,W*.93],y:[H*.4,H*.4],ty:[H*.4,H*.4],vm:al.map(x=>H*(x?3.6:2.7)),sw:[0,0],
    score:[0,0],target:al.map(x=>x?MJD_CIBLE_ALIX:MJD_CIBLE),
    v0:H*(slow?.55:.72),vmax:H*(slow?1.15:1.9),
    ball:{x:W/2,y:H/2,vx:0,vy:0,sp:0},state:'serve',st:0,dir:Math.random()<.5?1:-1,rally:0,t:0,ev:[],done:false,winner:-1,last:-1,hits:0};
}
function mjdBornes(s,i){return[s.len[i]/2,s.H-s.len[i]/2]}   // la lame peut couvrir tout le terrain (la poignée peut sortir de l'écran en bas)
function mjdUpdate(s,dt){
  s.t+=dt;const H=s.H,W=s.W;
  for(let i=0;i<2;i++){   // les épées suivent le doigt, à vitesse limitée (même règle pour tous)
    const [lo,hi]=mjdBornes(s,i);s.ty[i]=Math.max(lo,Math.min(hi,s.ty[i]));
    const d=s.ty[i]-s.y[i],m=s.vm[i]*dt;s.y[i]+=Math.abs(d)<m?d:Math.sign(d)*m;
    s.y[i]=Math.max(lo,Math.min(hi,s.y[i]));
    s.sw[i]=Math.max(0,s.sw[i]-dt/.28);
  }
  if(s.state==='serve'){
    s.st+=dt;s.ball.x=W/2;s.ball.y=H/2;
    if(s.st>=1){   // la boule part vers un des deux joueurs, avec un angle au hasard
      const ang=(Math.random()-.5)*.9;s.ball.sp=s.v0;s.ball.vx=s.dir*Math.cos(ang)*s.v0;s.ball.vy=Math.sin(ang)*s.v0;
      s.state='ball';s.rally=0;s.len=s.len0.slice();s.ev.push({k:'lance'});
    }
  }else if(s.state==='ball'){
    const b=s.ball,r=s.r,n=Math.max(1,Math.ceil(b.sp*dt/(r*.45))),h=dt/n;
    for(let k=0;k<n&&s.state==='ball';k++){
      b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.y<r){b.y=r;b.vy=Math.abs(b.vy);s.ev.push({k:'mur',x:b.x,y:0})}
      else if(b.y>H-r){b.y=H-r;b.vy=-Math.abs(b.vy);s.ev.push({k:'mur',x:b.x,y:H})}
      for(let i=0;i<2;i++){
        const dir=i===0?1:-1;
        if(!((i===0&&b.vx<0)||(i===1&&b.vx>0)))continue;
        const face=s.px[i]+dir*s.th/2,edge=b.x-dir*r;
        if(dir*(edge-face)<=0&&dir*(edge-face)>=-s.th*1.6&&Math.abs(b.y-s.y[i])<=s.len[i]/2+r*.7){
          const rel=Math.max(-1,Math.min(1,(b.y-s.y[i])/(s.len[i]/2+r))),ang=rel*.95;
          b.sp=Math.min(s.vmax,b.sp*1.07);b.vx=dir*Math.cos(ang)*b.sp;b.vy=Math.sin(ang)*b.sp;b.x=face+dir*r;
          s.rally++;s.hits++;s.sw[i]=1;
          s.ev.push({k:'clang',side:i,x:face,y:b.y,pw:b.sp/s.vmax,rel});
          if(s.rally>=10)for(let j=0;j<2;j++)s.len[j]=Math.max(s.len0[j]*.5,s.len[j]*.96);   // mort subite : les épées rétrécissent peu à peu, une partie ne dure jamais indéfiniment
        }
      }
      if(b.x<-r*1.5||b.x>W+r*1.5)mjdPoint(s,b.x<0?1:0);
    }
  }else if(s.state==='pause'){
    s.st+=dt;if(s.st>=1.5){s.state='serve';s.st=0}
  }
}
function mjdPoint(s,w){   // w = côté qui marque (0 gauche, 1 droite)
  s.score[w]++;s.last=w;s.state='pause';s.st=0;s.dir=w===0?1:-1;
  s.ev.push({k:'point',w});
  if(s.score[w]>=s.target[w]){s.state='fin';s.done=true;s.winner=w===0?s.a:s.b;s.ev.push({k:'fin',w})}
}
/* ---------- dessin ---------- */
const mjdRgba=(c,a)=>{const n=parseInt(String(c).slice(1),16);return isNaN(n)?c:`rgba(${n>>16},${(n>>8)&255},${n&255},${a})`};
function mjdBg(s){
  const W=s.W,H=s.H,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#070d2e');sk.addColorStop(.55,'#14246a');sk.addColorStop(1,'#2a4a8c');g.fillStyle=sk;g.fillRect(0,0,W,H);
  for(let i=0;i<2;i++){   // aurore
    const au=g.createLinearGradient(0,H*.1,0,H*.6);au.addColorStop(0,'rgba(60,255,160,0)');au.addColorStop(.5,i?'rgba(150,90,255,.16)':'rgba(60,255,170,.18)');au.addColorStop(1,'rgba(60,255,160,0)');
    g.fillStyle=au;g.beginPath();g.moveTo(0,H*.15);for(let x=0;x<=W;x+=W/24)g.lineTo(x,H*(.22+i*.12)+Math.sin(x*.006+i*2)*H*.06);g.lineTo(W,H*.7);g.lineTo(0,H*.7);g.fill();
  }
  g.fillStyle='#fff';for(let i=0;i<90;i++){const x=(i*7919%W),y=(i*104729%Math.floor(H*.8));g.globalAlpha=.25+(i%5)*.12;g.fillRect(x,y,1+(i%3===0),1+(i%3===0))}g.globalAlpha=1;
  g.fillStyle=mjdRgba(PLAYERS[s.a].col,.22);g.fillRect(0,0,W/2,H);g.fillStyle=mjdRgba(PLAYERS[s.b].col,.22);g.fillRect(W/2,0,W/2,H);   // chaque moitié a la couleur de son joueur
  // sapins lointains + congère en bas
  g.fillStyle='rgba(8,24,60,.7)';for(let x=-10;x<W+20;x+=H*.07){const hh=H*(.05+((x*13)%7)/100);g.beginPath();g.moveTo(x,H);g.lineTo(x+H*.035,H-hh);g.lineTo(x+H*.07,H);g.fill()}
  const sn=g.createLinearGradient(0,H*.965,0,H);sn.addColorStop(0,'#cfe0ff');sn.addColorStop(1,'#8aa4d8');g.fillStyle=sn;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/30)g.lineTo(x,H*.975+Math.sin(x*.02)*H*.006);g.lineTo(W,H);g.fill();
  g.fillStyle='rgba(190,225,255,.55)';g.fillRect(0,0,W,H*.012);   // bandeau de glace en haut
  // ligne centrale
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=5;g.setLineDash([H*.035,H*.03]);g.beginPath();g.moveTo(W/2,H*.03);g.lineTo(W/2,H*.96);g.stroke();g.setLineDash([]);
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=4;g.beginPath();g.arc(W/2,H/2,H*.16,0,6.283);g.stroke();
  return cv;
}
function mjdEpee(g,len,H,col,sk){   // une épée verticale, lame centrée en (0,0), pointe en haut, garde et poignée en dessous
  const w=H*.03,t=-len/2,gd=len/2;
  g.save();g.lineJoin='round';
  const bl=g.createLinearGradient(-w,0,w,0);bl.addColorStop(0,'#6d7888');bl.addColorStop(.35,'#ffffff');bl.addColorStop(.7,'#c3ccd8');bl.addColorStop(1,'#59647a');
  g.fillStyle=bl;g.strokeStyle='#18243a';g.lineWidth=H*.005;
  g.beginPath();g.moveTo(-w,gd);g.lineTo(-w,t+w*2.2);g.lineTo(0,t);g.lineTo(w,t+w*2.2);g.lineTo(w,gd);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(60,80,110,.55)';g.lineWidth=H*.004;g.beginPath();g.moveTo(0,t+w*2.6);g.lineTo(0,gd-H*.01);g.stroke();   // gouttière
  const gl=g.createLinearGradient(0,gd,0,gd+H*.025);gl.addColorStop(0,'#fff3b8');gl.addColorStop(.5,'#e0ac3a');gl.addColorStop(1,'#8a5a10');
  g.fillStyle=gl;g.strokeStyle='#4a2f06';g.lineWidth=H*.005;rrect(g,-w*2.6,gd,w*5.2,H*.026,H*.012);g.fill();g.stroke();   // garde dorée
  g.fillStyle=col;rrect(g,-w*.8,gd+H*.026,w*1.6,len*.22,H*.008);g.fill();g.stroke();   // poignée de la couleur du joueur
  g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=H*.003;for(let i=1;i<4;i++){const y=gd+H*.026+len*.22*i/4;g.beginPath();g.moveTo(-w*.8,y);g.lineTo(w*.8,y);g.stroke()}
  g.fillStyle=gl;g.strokeStyle='#4a2f06';g.lineWidth=H*.005;g.beginPath();g.arc(0,gd+H*.026+len*.22+H*.012,H*.016,0,6.283);g.fill();g.stroke();   // pommeau
  g.restore();
}
function mjdBoule(g,x,y,r,tm){
  const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#ffb3a8');gr.addColorStop(.35,'#e53935');gr.addColorStop(1,'#7a0c0c');
  g.fillStyle='rgba(255,230,140,.22)';g.beginPath();g.arc(x,y,r*1.7+Math.sin(tm*10)*r*.08,0,6.283);g.fill();
  g.fillStyle=gr;g.strokeStyle='#4a0606';g.lineWidth=r*.1;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.stroke();
  g.fillStyle='#e8b53f';g.strokeStyle='#6a4208';g.lineWidth=r*.08;rrect(g,x-r*.3,y-r*1.15,r*.6,r*.35,r*.08);g.fill();g.stroke();   // calotte dorée
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(x-r*.38,y-r*.38,r*.2,r*.12,-.7,0,6.283);g.fill();   // reflet
}
function mjdFx(s,fx,dt){   // étincelles (visuel seulement)
  for(const e of s.ev){
    if(e.k==='clang'){
      const n=10+Math.round(e.pw*14);
      for(let i=0;i<n;i++){const a=(e.side===0?0:Math.PI)+(Math.random()-.5)*2.6,v=s.H*(.4+Math.random()*1.3);fx.p.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.35,age:0,c:Math.random()<.5?'#fff6c0':'#ffd23a',w:s.H*(.006+Math.random()*.008)})}
      fx.ring.push({x:e.x,y:e.y,t:0});fx.shake=Math.max(fx.shake,.25+.6*e.pw);
    }else if(e.k==='point'){fx.flash=.6;for(let i=0;i<40;i++){const a=Math.random()*6.283,v=s.H*(.3+Math.random()*1.2);fx.p.push({x:s.ball.x<0?0:s.ball.x>s.W?s.W:s.ball.x,y:s.ball.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s.H*.2,life:.7+Math.random()*.6,age:0,c:['#ff3b3b','#ffd23a','#3ad06a','#3aa0ff','#fff'][i%5],w:s.H*(.008+Math.random()*.01)})}}
  }
  for(const q of fx.p){q.age+=dt;q.vy+=s.H*1.2*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  fx.p=fx.p.filter(q=>q.age<q.life);for(const r of fx.ring)r.t+=dt;fx.ring=fx.ring.filter(r=>r.t<.35);
  fx.shake=Math.max(0,fx.shake-dt*3);fx.flash=Math.max(0,fx.flash-dt*2.2);
}
function mjdCroix(g,cx,cy,len,H,s,k,tm){   // deux épées qui se croisent au milieu (intro et compte à rebours)
  for(const sg of[-1,1]){
    g.save();g.translate(cx+sg*len*.1*(1-k),cy);g.rotate(sg*(.62-.1*(1-k)));g.translate(0,0);
    mjdEpee(g,len,H,PLAYERS[sg<0?s.a:s.b].col);g.restore();
  }
  if(k>.5){g.save();g.translate(cx,cy-len*.12);g.fillStyle='rgba(255,246,200,'+(.5+.4*Math.sin(tm*14))+')';g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,rr=i%2?H*.03:H*.075;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.restore()}
}
function mjdDraw(g,s,W,H,tm,fx,ph){   // ph = phase de l'écran : {etat:'intro'|'count'|'play'|'end', ready:[b,b], n:compte, t:temps}
  if(!s.bg)s.bg=mjdBg(s);
  g.save();
  if(fx.shake>0)g.translate((Math.random()-.5)*H*.012*fx.shake*4,(Math.random()-.5)*H*.012*fx.shake*4);
  g.drawImage(s.bg,0,0,W,H);
  const txt=(t,x,y,size,col,al,st)=>{g.textAlign=al||'center';g.textBaseline='middle';g.font=`italic 900 ${size}px Georgia,serif`;g.lineWidth=size*.13;g.lineJoin='round';g.strokeStyle=st||'#10204a';g.strokeText(t,x,y);g.fillStyle=col||'#fff';g.fillText(t,x,y)};
  const pl=[PLAYERS[s.a],PLAYERS[s.b]];
  // épées
  for(let i=0;i<2;i++){
    const sg=i===0?1:-1,swing=s.sw[i]*s.sw[i];
    g.fillStyle='rgba(0,0,40,.25)';g.beginPath();g.ellipse(s.px[i]+sg*H*.02,s.y[i]+s.len[i]/2+s.hilt[i]*.9,H*.04,H*.012,0,0,6.283);g.fill();
    g.save();g.translate(s.px[i],s.y[i]);g.translate(0,s.len[i]/2);g.rotate(sg*swing*.42);g.translate(0,-s.len[i]/2);
    mjdEpee(g,s.len[i],H,pl[i].col);g.restore();
  }
  // boule + traînée
  const b=s.ball;
  if(s.state==='ball'||s.state==='serve'){
    if(s.state==='ball'){s.trail=s.trail||[];s.trail.push([b.x,b.y]);if(s.trail.length>9)s.trail.shift();
      for(let i=0;i<s.trail.length-1;i++){g.fillStyle='rgba(255,200,120,'+(.05+.22*i/s.trail.length)+')';g.beginPath();g.arc(s.trail[i][0],s.trail[i][1],s.r*(.4+.5*i/s.trail.length),0,6.283);g.fill()}}
    else s.trail=[];
    const pul=s.state==='serve'?1+.12*Math.sin(tm*14):1;mjdBoule(g,b.x,b.y,s.r*pul,tm);
  }
  // étincelles
  for(const r of fx.ring){g.strokeStyle='rgba(255,255,255,'+(1-r.t/.35)+')';g.lineWidth=H*.012*(1-r.t/.35)+1;g.beginPath();g.arc(r.x,r.y,H*.03+r.t*H*.4,0,6.283);g.stroke()}
  for(const q of fx.p){g.globalAlpha=Math.max(0,1-q.age/q.life);g.fillStyle=q.c;g.fillRect(q.x-q.w/2,q.y-q.w/2,q.w,q.w)}g.globalAlpha=1;
  // en-tête : avatars, noms, scores
  for(let i=0;i<2;i++){
    const left=i===0,x=left?W*.025:W*.975;
    g.font=`${H*.07}px ${EMOJI}`;g.textBaseline='middle';
    if(left)avDraw(g,pl[i],x,H*.085,H*.085);else avDraw(g,pl[i],x-H*.1,H*.085,H*.085);
    txt(pl[i].name,left?x+H*.12:x-H*.14,H*.085,H*.058,pl[i].col==='#f2b01e'?'#ffe48a':'#fff',left?'left':'right');
    const cx=W/2+(left?-1:1)*H*.2;
    txt(String(s.score[i]),cx,H*.15,H*.17,left?'#fff':'#fff');
    const n=s.target[i];for(let k=0;k<n;k++){const px=cx+(k-(n-1)/2)*H*.045,py=H*.27;g.fillStyle=k<s.score[i]?'#ffd23a':'rgba(255,255,255,.22)';g.strokeStyle='#10204a';g.lineWidth=H*.004;g.beginPath();g.arc(px,py,H*.014,0,6.283);g.fill();g.stroke()}
  }
  txt('–',W/2,H*.15,H*.12,'#ffe48a');
  if(fx.flash>0){g.fillStyle='rgba(255,255,255,'+fx.flash*.35+')';g.fillRect(0,0,W,H)}
  // phases
  if(ph.etat==='point'&&s.last>=0)txt('POINT !',s.last===0?W*.28:W*.72,H*.5,H*.14,'#ffe48a');
  if(ph.etat==='intro'||ph.etat==='count'){
    g.fillStyle='rgba(6,10,36,.72)';g.fillRect(0,0,W,H);
    if(ph.etat==='intro'){
      txt('DUEL D’ÉPÉES !',W/2,H*.13,H*.12,'#ffe48a','center','#6b3d00');
      mjdCroix(g,W/2,H*.46,H*.30,H,s,.6,tm);
      for(let i=0;i<2;i++){
        const cx=W*(i===0?.25:.75),rd=ph.ready[i];
        g.font=`${H*.2}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[i],cx-H*.1,H*.5,H*.2);
        txt(pl[i].name,cx,H*.7,H*.075,'#fff');
        if(rd)txt('PRÊT !',cx,H*.84,H*.09,'#9dffb0');
        else{g.globalAlpha=.65+.35*Math.sin(tm*5);txt('Pose ton doigt ici',cx,H*.84,H*.06,'#fff');g.globalAlpha=1;
          const dd=MJ.img.B6_doigt;if(dd&&dd.naturalWidth){const hh=H*.16,off=Math.sin(tm*3)*H*.04;g.drawImage(dd,cx+H*.27,H*.77+off,hh*dd.naturalWidth/dd.naturalHeight,hh)}}
      }
      txt('Glisse ton doigt pour bouger ton épée et renvoyer la boule !',W/2,H*.95,H*.045,'#fff');
      if(s.slow){const al=s.al[0]?0:1;txt('Alix : épée géante, boule lente, 3 points seulement !',W/2,H*.9,H*.04,'#9dffb0')}
    }else{
      const n=ph.n;mjdCroix(g,W/2,H*.5,H*.34,H,s,n<=0?1:.4,tm);
      txt(n>0?String(n):'En garde !',W/2,H*.2,n>0?H*.28:H*.16,n>0?'#ffe48a':'#9dffb0','center','#6b3d00');
    }
  }
  if(ph.etat==='end'){
    g.fillStyle='rgba(6,10,36,.55)';g.fillRect(0,0,W,H);
    const w=s.winner===s.a?0:1;
    g.font=`${H*.3}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[w],W/2-H*.15,H*.38,H*.3);
    txt(pl[w].name+' GAGNE !',W/2,H*.68,H*.12,'#ffe48a','center','#6b3d00');
  }
  g.restore();
}
/* ---------- la partie ---------- */
function mjDuel(a,b){
  return new Promise(async res=>{
    await mjLoad();
    MJ.active=true;document.body.classList.add('mjOn');
    const el=ov('<canvas class="mjc"></canvas>','mj'),cv=el.querySelector('canvas'),g=cv.getContext('2d');
    const H=720,W=Math.round(H*Math.max(1.5,BW/BH));
    let rs=MJ.rsMem||1,accDt=0,nDt=0,calme=40;const applyRes=()=>{cv.width=Math.round(W*rs);cv.height=Math.round(H*rs)};applyRes();
    const s=mjdNew(a,b,W,H),fx={p:[],ring:[],shake:0,flash:0};
    let etat='intro',tIntro=0,tm=0,last=performance.now(),raf=0,endT=0,lastN=4,pauseT=0;
    const ready=[false,false],ptr=new Map(),kb=[0,0];
    const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height*H}};
    cv.addEventListener('pointerdown',e=>{
      try{cv.setPointerCapture(e.pointerId)}catch(_){}
      const p=pos(e),side=p.x<.5?0:1;ptr.set(e.pointerId,side);s.ty[side]=p.y-s.len[side]*.2;   // le doigt tient l'épée un peu sous la pointe
      if(etat==='intro'&&!ready[side]){ready[side]=true;AE.p&&AE.p('click',1.2,.7);AE.init&&AE.init()}
    });
    cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const side=ptr.get(e.pointerId);s.ty[side]=pos(e).y-s.len[side]*.2});
    const lache=e=>{ptr.delete(e.pointerId)};cv.addEventListener('pointerup',lache);cv.addEventListener('pointercancel',lache);
    const kd=e=>{if(etat==='intro'&&(e.key==='w'||e.key==='s'))ready[0]=true;if(etat==='intro'&&(e.key==='ArrowUp'||e.key==='ArrowDown'))ready[1]=true;
      if(e.key==='w')kb[0]=-1;else if(e.key==='s')kb[0]=1;else if(e.key==='ArrowUp')kb[1]=-1;else if(e.key==='ArrowDown')kb[1]=1};
    const ku=e=>{if(e.key==='w'||e.key==='s')kb[0]=0;if(e.key==='ArrowUp'||e.key==='ArrowDown')kb[1]=0};
    window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
    AE.init&&AE.init();AE.mode&&AE.mode('jeu');
    const finish=w=>{AE.mode&&AE.mode('roue');MJ.active=false;document.body.classList.remove('mjOn');cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);res(w)};
    if(MJ.test){const croix=document.createElement('button');croix.textContent='✕';croix.setAttribute('aria-label','Fermer');croix.style.cssText='position:absolute;left:1.2%;top:44%;width:56px;height:56px;border-radius:50%;border:3px solid #fff;background:rgba(190,30,30,.9);color:#fff;font:bold 30px sans-serif;z-index:5;cursor:pointer';croix.addEventListener('pointerdown',e=>e.stopPropagation());croix.addEventListener('click',e=>{e.stopPropagation();finish(-1)});el.appendChild(croix)}
    const son=e=>{
      if(!AE.p)return;
      if(e.k==='clang'){const r=.9+Math.random()*.4+e.pw*.5;AE.p('ob_metal',r*1.4,.75);AE.p('bells_hit',r*2.2,.18,.02)}
      else if(e.k==='mur')AE.p('click',.7,.35);
      else if(e.k==='lance')AE.p('whoosh_swipe',1.2,.35);
      else if(e.k==='point')AE.p('party_pop',1,.7);
      else if(e.k==='fin'){AE.p('applause',1,.7);AE.p('cheer_kids',1,.6,.2)}
    };
    function loop(now){
      const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;tm+=dt;
      if(calme>0)calme--;else if(raw<.12){accDt+=raw;if(++nDt>=24){const moy=accDt/nDt;accDt=0;nDt=0;if(moy>.024&&rs>.6){rs=rs>.9?.75:.6;MJ.rsMem=rs;applyRes();calme=30}}}
      if(etat==='intro'){tIntro+=dt;if(ready[0]&&ready[1]&&tIntro>.6){etat='count';tIntro=0;lastN=4}}
      else if(etat==='count'){tIntro+=dt;const nn=3-Math.floor(tIntro/.8);if(nn!==lastN&&nn>=0){lastN=nn;if(AE.p){if(nn>0)AE.p('countdown',1,.6);else{AE.p('ob_metal',1.2,.9);AE.p('bells_hit',2,.3)}}}if(tIntro>=2.4)etat='play'}
      else if(etat==='play'||etat==='end'){
        for(let i=0;i<2;i++)if(kb[i])s.ty[i]+=kb[i]*s.vm[i]*dt;
        if(etat==='play'){
          mjdUpdate(s,dt);for(const e of s.ev)son(e);mjdFx(s,fx,dt);
          if(s.state==='pause')pauseT+=dt;else pauseT=0;
          if(s.done){etat='end';endT=0}
        }else{endT+=dt;mjdFx(s,fx,dt);s.ev.length=0;if(endT>2.2){finish(s.winner);return}}
        s.ev.length=0;
      }
      g.setTransform(rs,0,0,rs,0,0);g.clearRect(0,0,W,H);
      const nn=3-Math.floor(tIntro/.8);
      mjdDraw(g,s,W,H,tm,fx,{etat:etat==='play'&&s.state==='pause'?'point':etat,ready,n:nn});
      raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
  });
}
