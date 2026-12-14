/* ============ v3.119 : « DUEL DE LA BOMBE » — un pong à deux doigts (case « Duel » de la roue) ============
   Téléphone couché : le joueur de gauche utilise la barre de défilement de gauche, celui de droite celle de droite (elles sont À CÔTÉ du terrain).
   Une bombe rebondit entre les deux barres et accélère sans cesse. Sa mèche brûle entre 45 s et 1 min (durée tirée au hasard, jamais affichée en chiffres).
   Le joueur qui la rate, OU dans le camp duquel elle explose quand la mèche est finie, PERD. Une seule manche.
   Alix : barre plus grande, et la bombe n'accélère pas du tout quand il joue.
   Règles testables sans écran : mjdNew / mjdUpdate. Dessin : mjdDraw. La partie : mjDuel(a,b) → renvoie l'indice du gagnant. */
function mjdNew(a,b,W,H){
  const al=[PLAYERS[a].name==='Alix',PLAYERS[b].name==='Alix'],calme=al[0]||al[1];
  const len=al.map(x=>H*(x?.36:.2)),sw=H*.17,th=H*.03;
  return{W,H,a,b,al,calme,len,sw,th,r:H*.04,fx0:sw,fx1:W-sw,
    px:[sw+H*.04,W-sw-H*.04],y:[H*.5,H*.5],ty:[H*.5,H*.5],vyb:[0,0],vm:al.map(x=>H*(x?3.6:2.8)),sw2:[0,0],
    v0:H*.65,vmax:H*2.3,acc:calme?0:H*.022,mul:calme?1:1.04,   // accélération continue + petit coup à chaque renvoi (jamais quand Alix joue)
    fuse:45+Math.random()*15,tf:0,k:1,
    ball:{x:W/2,y:H/2,vx:0,vy:0,sp:0},state:'serve',st:0,dir:Math.random()<.5?1:-1,t:0,ev:[],done:false,winner:-1,loser:-1,why:'',hits:0,boom:null};
}
function mjdBornes(s,i){return[s.len[i]/2,s.H-s.len[i]/2]}   // la barre peut couvrir tout le terrain, de haut en bas
function mjdBoom(s,loser,why){
  s.state='fin';s.done=true;s.loser=loser;s.winner=loser===0?s.b:s.a;s.why=why;s.boom={x:s.ball.x,y:s.ball.y};
  s.ev.push({k:'boom',side:loser,x:s.ball.x,y:s.ball.y,why});
}
function mjdUpdate(s,dt){
  s.t+=dt;const H=s.H;
  for(let i=0;i<2;i++){   // chaque barre suit le doigt, à vitesse limitée (même règle pour tous) ; on mesure sa vitesse pour l'effet sur la bombe
    const [lo,hi]=mjdBornes(s,i);s.ty[i]=Math.max(lo,Math.min(hi,s.ty[i]));
    const d=s.ty[i]-s.y[i],m=s.vm[i]*dt,old=s.y[i];s.y[i]+=Math.abs(d)<m?d:Math.sign(d)*m;
    s.y[i]=Math.max(lo,Math.min(hi,s.y[i]));s.vyb[i]=dt>0?(s.y[i]-old)/dt:0;
    s.sw2[i]=Math.max(0,s.sw2[i]-dt/.25);
  }
  if(s.state==='serve'){
    s.st+=dt;s.ball.x=s.W/2;s.ball.y=H/2;
    if(s.st>=1){const ang=(Math.random()-.5)*.8;s.ball.sp=s.v0;s.ball.vx=s.dir*Math.cos(ang)*s.v0;s.ball.vy=Math.sin(ang)*s.v0;s.state='ball';s.ev.push({k:'lance'})}
  }else if(s.state==='ball'){
    const b=s.ball,r=s.r;
    s.tf+=dt;s.k=Math.max(0,1-s.tf/s.fuse);
    if(s.acc>0&&b.sp<s.vmax){const ns=Math.min(s.vmax,b.sp+s.acc*dt),f=ns/b.sp;b.vx*=f;b.vy*=f;b.sp=ns}   // accélération continue
    const n=Math.max(1,Math.ceil(b.sp*dt/(r*.45))),h=dt/n;
    for(let q=0;q<n&&s.state==='ball';q++){
      b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.y<r){b.y=r;b.vy=Math.abs(b.vy);s.ev.push({k:'mur',x:b.x,y:0})}   // rebonds élastiques en haut et en bas
      else if(b.y>H-r){b.y=H-r;b.vy=-Math.abs(b.vy);s.ev.push({k:'mur',x:b.x,y:H})}
      for(let i=0;i<2;i++){
        const dir=i===0?1:-1;
        if(!((i===0&&b.vx<0)||(i===1&&b.vx>0)))continue;
        const face=s.px[i]+dir*s.th/2,edge=b.x-dir*r;
        if(dir*(edge-face)<=0&&dir*(edge-face)>=-s.th*1.6&&Math.abs(b.y-s.y[i])<=s.len[i]/2+r*.6){
          // rebond : l'angle dépend de l'endroit touché sur la barre, et le mouvement de la barre « donne de l'effet »
          const rel=Math.max(-1,Math.min(1,(b.y-s.y[i])/(s.len[i]/2+r*.6))),ang=rel*.85;
          const sp=Math.min(s.vmax,b.sp*s.mul);let vx=dir*Math.cos(ang)*sp,vy=Math.sin(ang)*sp+s.vyb[i]*.25;
          const m=Math.hypot(vx,vy)||1;vx*=sp/m;vy*=sp/m;
          if(Math.abs(vx)<.35*sp){vx=dir*.35*sp;vy=Math.sign(vy||1)*Math.sqrt(Math.max(0,sp*sp-vx*vx))}   // la bombe ne reste jamais « collée » à la barre
          b.sp=sp;b.vx=vx;b.vy=vy;b.x=face+dir*r;s.hits++;s.sw2[i]=1;
          s.ev.push({k:'rebond',side:i,x:face,y:b.y,pw:sp/s.vmax});
        }
      }
      if(b.x-r<=s.fx0)mjdBoom(s,0,'rate');         // elle a passé la barre de gauche : le joueur de gauche a perdu
      else if(b.x+r>=s.fx1)mjdBoom(s,1,'rate');
    }
    if(s.state==='ball'&&s.tf>=s.fuse)mjdBoom(s,b.x<s.W/2?0:1,'temps');   // fin de la mèche : explose dans le camp où elle se trouve
  }
}
/* ---------- dessin ---------- */
const mjdRgba=(c,a)=>{const n=parseInt(String(c).slice(1),16);return isNaN(n)?c:`rgba(${n>>16},${(n>>8)&255},${n&255},${a})`};
const mjdPiste=s=>({top:s.H*.03,h:s.H*.94});   // la glissière des barres de défilement
function mjdBg(s){
  const W=s.W,H=s.H,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#070d2e');sk.addColorStop(.55,'#14246a');sk.addColorStop(1,'#2a4a8c');g.fillStyle=sk;g.fillRect(0,0,W,H);
  for(let i=0;i<2;i++){   // aurore
    const au=g.createLinearGradient(0,H*.1,0,H*.6);au.addColorStop(0,'rgba(60,255,160,0)');au.addColorStop(.5,i?'rgba(150,90,255,.16)':'rgba(60,255,170,.18)');au.addColorStop(1,'rgba(60,255,160,0)');
    g.fillStyle=au;g.beginPath();g.moveTo(0,H*.15);for(let x=0;x<=W;x+=W/24)g.lineTo(x,H*(.22+i*.12)+Math.sin(x*.006+i*2)*H*.06);g.lineTo(W,H*.7);g.lineTo(0,H*.7);g.fill();
  }
  g.fillStyle='#fff';for(let i=0;i<90;i++){const x=(i*7919%W),y=(i*104729%Math.floor(H*.8));g.globalAlpha=.25+(i%5)*.12;g.fillRect(x,y,1+(i%3===0),1+(i%3===0))}g.globalAlpha=1;
  // le terrain (entre les deux barres de défilement) : chaque camp a la couleur de son joueur
  const mid=W/2;
  g.fillStyle=mjdRgba(PLAYERS[s.a].col,.2);g.fillRect(s.fx0,0,mid-s.fx0,H);g.fillStyle=mjdRgba(PLAYERS[s.b].col,.2);g.fillRect(mid,0,s.fx1-mid,H);
  g.fillStyle='rgba(190,225,255,.5)';g.fillRect(s.fx0,0,s.fx1-s.fx0,H*.012);g.fillRect(s.fx0,H*.988,s.fx1-s.fx0,H*.012);   // murs de glace (la bombe rebondit dessus)
  g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=4;g.setLineDash([H*.035,H*.03]);g.beginPath();g.moveTo(mid,H*.03);g.lineTo(mid,H*.97);g.stroke();g.setLineDash([]);
  g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=4;g.beginPath();g.arc(mid,H/2,H*.16,0,6.283);g.stroke();
  for(const x of[s.fx0,s.fx1]){g.strokeStyle='rgba(255,70,50,.8)';g.lineWidth=5;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();g.strokeStyle='rgba(255,140,90,.28)';g.lineWidth=H*.02;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}   // ligne de danger derrière chaque barre
  // les deux colonnes de commande, HORS du terrain
  for(let i=0;i<2;i++){
    const x0=i===0?0:s.fx1,pl=PLAYERS[i===0?s.a:s.b],cx=x0+s.sw/2,P=mjdPiste(s);
    g.fillStyle='rgba(6,12,40,.88)';g.fillRect(x0,0,s.sw,H);
    g.fillStyle=pl.col;g.fillRect(i===0?s.sw-6:x0,0,6,H);
    const gw=H*.05,gr=g.createLinearGradient(cx-gw/2,0,cx+gw/2,0);gr.addColorStop(0,'#05081f');gr.addColorStop(.5,'#1a2766');gr.addColorStop(1,'#05081f');
    g.fillStyle=gr;g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;rrect(g,cx-gw/2,P.top,gw,P.h,gw/2);g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.55)';for(let k=1;k<10;k++){const y=P.top+P.h*k/10;g.fillRect(cx-gw*.9,y-1,gw*.35,2);g.fillRect(cx+gw*.55,y-1,gw*.35,2)}   // graduations
  }
  return cv;
}
function mjdBombe(g,x,y,r,tm,k,calme){   // la bombe : corps noir, culot, mèche qui raccourcit et étincelle
  const urg=1-k,blink=!calme&&urg>.55&&Math.sin(tm*(8+urg*30))>.35;
  const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,blink?'#ff8a80':'#7b8494');gr.addColorStop(.4,blink?'#d32f2f':'#232a3a');gr.addColorStop(1,blink?'#5a0808':'#05070d');
  g.fillStyle='rgba(255,170,60,'+(.12+.2*urg)+')';g.beginPath();g.arc(x,y,r*(1.5+.35*urg*Math.abs(Math.sin(tm*10))),0,6.283);g.fill();
  g.fillStyle=gr;g.strokeStyle='#000';g.lineWidth=r*.09;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(x-r*.4,y-r*.4,r*.22,r*.13,-.7,0,6.283);g.fill();   // reflet
  g.fillStyle='#8f98a8';g.strokeStyle='#000';g.lineWidth=r*.08;rrect(g,x-r*.28,y-r*1.18,r*.56,r*.34,r*.06);g.fill();g.stroke();   // culot métallique
  const L=r*(.35+1.5*k),fx=x+L*.55,fy=y-r*1.18-L*.8;   // mèche : plus elle brûle, plus elle est courte
  g.strokeStyle='#c9a46a';g.lineWidth=r*.11;g.lineCap='round';g.beginPath();g.moveTo(x,y-r*1.18);g.quadraticCurveTo(x+L*.05,y-r*1.18-L*.55,fx,fy);g.stroke();
  const sp=r*(.2+.12*Math.sin(tm*40));g.fillStyle='#fff7b0';g.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6+tm*9,rr=i%2?sp*.45:sp;g.lineTo(fx+Math.cos(a)*rr*1.6,fy+Math.sin(a)*rr*1.6)}g.closePath();g.fill();
  g.fillStyle='rgba(255,150,30,.5)';g.beginPath();g.arc(fx,fy,sp*1.6,0,6.283);g.fill();
}
function mjdFx(s,fx,dt){   // étincelles (visuel seulement)
  for(const e of s.ev){
    if(e.k==='rebond'){
      const n=8+Math.round(e.pw*10);
      for(let i=0;i<n;i++){const a=(e.side===0?0:Math.PI)+(Math.random()-.5)*2.4,v=s.H*(.35+Math.random()*1.1);fx.p.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.3+Math.random()*.3,age:0,c:Math.random()<.5?'#fff6c0':'#ffd23a',w:s.H*(.005+Math.random()*.007)})}
      fx.ring.push({x:e.x,y:e.y,t:0,R:.4});fx.shake=Math.max(fx.shake,.2+.5*e.pw);
    }else if(e.k==='boom'){   // jaillissement d'étincelles dans le camp du perdant
      for(let i=0;i<170;i++){const a=Math.random()*6.283,v=s.H*(.3+Math.random()*2.3);fx.p.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s.H*.25,life:.8+Math.random()*1.4,age:0,c:['#fff6c0','#ffd23a','#ff8c1a','#ff3b1a','#ffffff'][i%5],w:s.H*(.006+Math.random()*.012)})}
      for(let i=0;i<3;i++)fx.ring.push({x:e.x,y:e.y,t:-i*.12,R:1.6+i*.5});
      fx.shake=1.6;fx.flash=1;fx.fire={x:e.x,y:e.y,t:0};
    }
  }
  for(const q of fx.p){q.age+=dt;q.vy+=s.H*1.2*dt;q.vx*=1-.5*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  fx.p=fx.p.filter(q=>q.age<q.life);for(const r of fx.ring)r.t+=dt;fx.ring=fx.ring.filter(r=>r.t<.6);
  if(fx.fire){fx.fire.t+=dt;if(fx.fire.t>1.2)fx.fire=null}
  fx.shake=Math.max(0,fx.shake-dt*2.2);fx.flash=Math.max(0,fx.flash-dt*1.8);
}
function mjdBarre(g,s,i,H,pl){   // la barre de Pong : chromée, avec une bande de la couleur du joueur
  const x=s.px[i],y=s.y[i],len=s.len[i],th=s.th,fl=s.sw2[i];
  g.fillStyle='rgba(0,0,40,.28)';g.beginPath();g.ellipse(x+H*.012,y+len/2+H*.012,th*.7,H*.01,0,0,6.283);g.fill();
  const gr=g.createLinearGradient(x-th/2,0,x+th/2,0);gr.addColorStop(0,'#59647a');gr.addColorStop(.35,'#ffffff');gr.addColorStop(.7,'#c3ccd8');gr.addColorStop(1,'#59647a');
  g.fillStyle=gr;g.strokeStyle='#18243a';g.lineWidth=H*.005;rrect(g,x-th/2,y-len/2,th,len,th/2);g.fill();g.stroke();
  g.fillStyle=pl.col;rrect(g,x-th*.18,y-len/2+th*.5,th*.36,len-th,th*.18);g.fill();   // bande de couleur
  if(fl>0){g.fillStyle='rgba(255,255,255,'+(.7*fl)+')';rrect(g,x-th/2,y-len/2,th,len,th/2);g.fill()}
}
function mjdCommande(g,s,i,H,pl){   // la petite barre de défilement : le curseur montre où est la barre sur le terrain
  const x0=i===0?0:s.fx1,cx=x0+s.sw/2,P=mjdPiste(s),th=Math.max(H*.05,s.len[i]/H*P.h),ty=P.top+(s.y[i]/H)*P.h-th/2,gw=H*.085;
  const ty2=Math.max(P.top,Math.min(P.top+P.h-th,ty));
  const gr=g.createLinearGradient(cx-gw/2,0,cx+gw/2,0);gr.addColorStop(0,mjdRgba(pl.col,.7));gr.addColorStop(.5,pl.col);gr.addColorStop(1,mjdRgba(pl.col,.7));
  g.fillStyle=gr;g.strokeStyle='#fff';g.lineWidth=H*.005;rrect(g,cx-gw/2,ty2,gw,th,gw*.3);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.8)';for(let k=-1;k<=1;k++)g.fillRect(cx-gw*.28,ty2+th/2+k*H*.012-1,gw*.56,2);
}
function mjdDraw(g,s,W,H,tm,fx,ph){   // ph = phase de l'écran : {etat:'intro'|'count'|'play'|'end', ready:[b,b], n:compte, t:temps}
  if(!s.bg)s.bg=mjdBg(s);
  g.save();
  if(fx.shake>0)g.translate((Math.random()-.5)*H*.05*fx.shake,(Math.random()-.5)*H*.05*fx.shake);
  g.drawImage(s.bg,0,0,W,H);
  const txt=(t,x,y,size,col,al,st)=>{g.textAlign=al||'center';g.textBaseline='middle';g.font=`italic 900 ${size}px Georgia,serif`;g.lineWidth=size*.13;g.lineJoin='round';g.strokeStyle=st||'#10204a';g.strokeText(t,x,y);g.fillStyle=col||'#fff';g.fillText(t,x,y)};
  const pl=[PLAYERS[s.a],PLAYERS[s.b]];
  // colonnes de commande (toute la hauteur de l'écran, rien dessus) ; le personnage choisi par chaque joueur est dans son camp, en haut
  for(let i=0;i<2;i++){
    const cx=s.fx0+(s.fx1-s.fx0)*(i===0?.2:.8);
    g.globalAlpha=.8;g.font=`${H*.08}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[i],cx-H*.05,H*.085,H*.085);
    txt(pl[i].name,cx,H*.17,H*.04,'#fff');g.globalAlpha=1;
    mjdCommande(g,s,i,H,pl[i]);
  }
  for(let i=0;i<2;i++)mjdBarre(g,s,i,H,pl[i]);
  // bombe + traînée
  const b=s.ball;
  if(s.state==='ball'||s.state==='serve'){
    if(s.state==='ball'){s.trail=s.trail||[];s.trail.push([b.x,b.y]);if(s.trail.length>9)s.trail.shift();
      for(let i=0;i<s.trail.length-1;i++){g.fillStyle='rgba(255,170,80,'+(.05+.2*i/s.trail.length)+')';g.beginPath();g.arc(s.trail[i][0],s.trail[i][1],s.r*(.35+.5*i/s.trail.length),0,6.283);g.fill()}}
    else s.trail=[];
    mjdBombe(g,b.x,b.y,s.r*(s.state==='serve'?1+.1*Math.sin(tm*14):1),tm,s.k,s.calme);
  }
  // explosion
  if(fx.fire){const t=fx.fire.t,R=H*(.12+.5*Math.min(1,t/.35)),a=Math.max(0,1-t/1.1),gr=g.createRadialGradient(fx.fire.x,fx.fire.y,0,fx.fire.x,fx.fire.y,R);gr.addColorStop(0,'rgba(255,255,230,'+a+')');gr.addColorStop(.35,'rgba(255,190,60,'+a*.9+')');gr.addColorStop(.7,'rgba(255,70,20,'+a*.6+')');gr.addColorStop(1,'rgba(120,20,0,0)');g.fillStyle=gr;g.beginPath();g.arc(fx.fire.x,fx.fire.y,R,0,6.283);g.fill()}
  for(const r of fx.ring){if(r.t<0)continue;const k=r.t/.6;g.strokeStyle='rgba(255,255,255,'+(1-k)+')';g.lineWidth=H*.014*(1-k)+1;g.beginPath();g.arc(r.x,r.y,H*.03+k*H*.5*(r.R||1),0,6.283);g.stroke()}
  for(const q of fx.p){g.globalAlpha=Math.max(0,1-q.age/q.life);g.fillStyle=q.c;g.fillRect(q.x-q.w/2,q.y-q.w/2,q.w,q.w)}g.globalAlpha=1;
  if(fx.flash>0){g.fillStyle='rgba(255,255,255,'+fx.flash*.6+')';g.fillRect(0,0,W,H)}
  // phases
  if(ph.etat==='intro'||ph.etat==='count'){
    g.fillStyle='rgba(6,10,36,.74)';g.fillRect(0,0,W,H);
    if(ph.etat==='intro'){
      txt('DUEL DE LA BOMBE !',W/2,H*.12,H*.11,'#ffe48a','center','#6b3d00');
      mjdBombe(g,W/2,H*.47,H*.11,tm,.8-.2*Math.abs(Math.sin(tm*2)),true);
      txt('Renvoie la bombe avec ta barre !',W/2,H*.7,H*.05,'#fff');
      txt('Si tu la rates ou si elle explose dans ton camp, tu perds !',W/2,H*.77,H*.043,'#ffb0a0');
      for(let i=0;i<2;i++){
        const cx=s.fx0+(s.fx1-s.fx0)*(i===0?.2:.8),rd=ph.ready[i];
        g.font=`${H*.16}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[i],cx-H*.08,H*.4,H*.16);
        txt(pl[i].name,cx,H*.55,H*.06,'#fff');
        if(rd)txt('PRÊT !',cx,H*.9,H*.085,'#9dffb0');
        else{g.globalAlpha=.65+.35*Math.sin(tm*5);txt('Pose ton doigt sur ta barre',cx,H*.9,H*.045,'#fff');g.globalAlpha=1;
          const dd=MJ.img.B6_doigt,cxx=(i===0?0:s.fx1)+s.sw/2;if(dd&&dd.naturalWidth){const hh=H*.14,off=Math.sin(tm*3)*H*.08;g.drawImage(dd,cxx-hh*.3,H*.55+off,hh*dd.naturalWidth/dd.naturalHeight,hh)}}
      }
    }else{
      const n=ph.n;txt(n>0?String(n):'Go !',W/2,H*.45,n>0?H*.3:H*.2,n>0?'#ffe48a':'#9dffb0','center','#6b3d00');
      mjdBombe(g,W/2,H*.72,H*.08,tm,.9,true);
    }
  }
  if(ph.etat==='end'){
    const t=ph.t;
    if(t<1.1){txt(s.why==='temps'?'BOUM !':'RATÉ !',W/2,H*.4,H*.2,'#ffd23a','center','#7a1500')}
    else{
      g.fillStyle='rgba(6,10,36,.6)';g.fillRect(0,0,W,H);
      const w=s.winner===s.a?0:1;
      g.font=`${H*.3}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[w],W/2-H*.15,H*.38,H*.3);
      txt(pl[w].name+' GAGNE !',W/2,H*.68,H*.12,'#ffe48a','center','#6b3d00');
    }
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
    const s=mjdNew(a,b,W,H),fx={p:[],ring:[],shake:0,flash:0,fire:null};
    let etat='intro',tIntro=0,tm=0,last=performance.now(),raf=0,endT=0,lastN=4,tick=0;
    const ready=[false,false],ptr=new Map(),kb=[0,0];
    const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height*H}};
    cv.addEventListener('pointerdown',e=>{
      try{cv.setPointerCapture(e.pointerId)}catch(_){}
      const p=pos(e),side=p.x<.5?0:1;ptr.set(e.pointerId,side);s.ty[side]=p.y;   // la barre suit le doigt (tout ton côté de l'écran répond, la glissière sert de repère)
      if(etat==='intro'&&!ready[side]){ready[side]=true;AE.p&&AE.p('click',1.2,.7);AE.init&&AE.init()}
    });
    cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;s.ty[ptr.get(e.pointerId)]=pos(e).y});
    const lache=e=>{ptr.delete(e.pointerId)};cv.addEventListener('pointerup',lache);cv.addEventListener('pointercancel',lache);
    const kd=e=>{if(etat==='intro'&&(e.key==='w'||e.key==='s'))ready[0]=true;if(etat==='intro'&&(e.key==='ArrowUp'||e.key==='ArrowDown'))ready[1]=true;
      if(e.key==='w')kb[0]=-1;else if(e.key==='s')kb[0]=1;else if(e.key==='ArrowUp')kb[1]=-1;else if(e.key==='ArrowDown')kb[1]=1};
    const ku=e=>{if(e.key==='w'||e.key==='s')kb[0]=0;if(e.key==='ArrowUp'||e.key==='ArrowDown')kb[1]=0};
    window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
    AE.init&&AE.init();AE.mode&&AE.mode('jeu');
    const finish=w=>{AE.mode&&AE.mode('roue');MJ.active=false;document.body.classList.remove('mjOn');cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);res(w)};
    if(MJ.test){const croix=document.createElement('button');croix.textContent='✕';croix.setAttribute('aria-label','Fermer');croix.style.cssText='position:absolute;left:50%;top:1.5%;margin-left:-28px;width:56px;height:56px;border-radius:50%;border:3px solid #fff;background:rgba(190,30,30,.9);color:#fff;font:bold 30px sans-serif;z-index:5;cursor:pointer';croix.addEventListener('pointerdown',e=>e.stopPropagation());croix.addEventListener('click',e=>{e.stopPropagation();finish(-1)});el.appendChild(croix)}
    const son=e=>{
      if(!AE.p)return;
      if(e.k==='rebond'){AE.p('ob_metal',.8+Math.random()*.3+e.pw*.4,.7)}
      else if(e.k==='mur')AE.p('click',.6,.35);
      else if(e.k==='lance')AE.p('whoosh_swipe',1.2,.35);
      else if(e.k==='boom'){AE.p('explosion',1,.95);AE.p('fireworks',1,.4,.1)}
    };
    function loop(now){
      const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;tm+=dt;
      if(calme>0)calme--;else if(raw<.12){accDt+=raw;if(++nDt>=24){const moy=accDt/nDt;accDt=0;nDt=0;if(moy>.024&&rs>.6){rs=rs>.9?.75:.6;MJ.rsMem=rs;applyRes();calme=30}}}
      if(etat==='intro'){tIntro+=dt;if(ready[0]&&ready[1]&&tIntro>.6){etat='count';tIntro=0;lastN=4}}
      else if(etat==='count'){tIntro+=dt;const nn=3-Math.floor(tIntro/.8);if(nn!==lastN&&nn>=0){lastN=nn;if(AE.p){if(nn>0)AE.p('countdown',1,.6);else AE.p('whoosh_deep',1,.7)}}if(tIntro>=2.4)etat='play'}
      else if(etat==='play'||etat==='end'){
        for(let i=0;i<2;i++)if(kb[i])s.ty[i]+=kb[i]*s.vm[i]*dt;
        if(etat==='play'){
          mjdUpdate(s,dt);for(const e of s.ev)son(e);mjdFx(s,fx,dt);
          if(s.state==='ball'&&AE.p){tick-=dt;if(tick<=0){tick=.1+.9*s.k*s.k;AE.p('click',1.6+(1-s.k)*1.2,.18)}}   // tic-tac de plus en plus rapide
          if(s.done){etat='end';endT=0}
        }else{endT+=dt;mjdFx(s,fx,dt);if(endT>3.6){finish(s.winner);return}}
        s.ev.length=0;
      }
      g.setTransform(rs,0,0,rs,0,0);g.clearRect(0,0,W,H);
      mjdDraw(g,s,W,H,tm,fx,{etat,ready,n:3-Math.floor(tIntro/.8),t:endT});
      raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
  });
}
