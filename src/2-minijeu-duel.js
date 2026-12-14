/* ============ v3.119 : « DUEL DE LA BOMBE » — un pong à deux doigts (case « Duel » de la roue) ============
   Téléphone couché : le joueur de gauche utilise la barre de défilement de gauche, celui de droite celle de droite (elles sont À CÔTÉ du terrain).
   Une bombe rebondit entre les deux barres et accélère sans cesse. Sa mèche brûle entre 45 s et 1 min (durée tirée au hasard, jamais affichée en chiffres).
   Le joueur qui la rate, OU dans le camp duquel elle explose quand la mèche est finie, PERD. Victoire en 2 manches sur 3 (v3.124).
   Alix : barre plus grande, et la bombe n'accélère pas du tout quand il joue.
   Règles testables sans écran : mjdNew / mjdUpdate. Dessin : mjdDraw. La partie : mjDuel(a,b) → renvoie l'indice du gagnant. */
function mjdNew(a,b,W,H){
  const al=[PLAYERS[a].name==='Alix',PLAYERS[b].name==='Alix'],calme=al[0]||al[1];
  const len=al.map(x=>H*(x?.36:.2)),sw=H*.24,th=H*.03,bw=H*.11;   // bw = épaisseur de l'eau au-dessus et au-dessous de la banquise
  const fuse=45+Math.random()*15;
  return{W,H,a,b,al,calme,len,sw,th,bw,yp:[H*.5,H*.5],fl:1.5+(fuse-45)/15*1.7,r:H*.04,fx0:sw,fx1:W-sw,
    px:[sw+H*.04,W-sw-H*.04],y:[H*.5,H*.5],ty:[H*.5,H*.5],vyb:[0,0],vm:al.map(x=>H*(x?3.6:2.8)),sw2:[0,0],
    v0:H*.65,vmax:H*2.3,acc:calme?0:H*.022,mul:calme?1:1.04,   // accélération continue + petit coup à chaque renvoi (jamais quand Alix joue)
    fuse,tf:0,k:1,
    ball:{x:W/2,y:H/2,vx:0,vy:0,sp:0},state:'serve',st:0,dir:Math.random()<.5?1:-1,t:0,ev:[],done:false,winner:-1,loser:-1,why:'',hits:0,boom:null};
}
function mjdBornes(s,i){return[s.bw+s.len[i]/2,s.H-s.bw-s.len[i]/2]}   // la barre peut couvrir tout le terrain, de haut en bas
function mjdBoom(s,loser,why){
  s.state='fin';s.done=true;s.loser=loser;s.winner=loser===0?s.b:s.a;s.why=why;s.boom={x:s.ball.x,y:s.ball.y};
  s.ev.push({k:'boom',side:loser,x:s.ball.x,y:s.ball.y,why});
}
function mjdUpdate(s,dt){
  s.t+=dt;const H=s.H;
  for(let i=0;i<2;i++){   // la barre est AU doigt, sans aucun retard : plus de vitesse limitée (la position est déjà posée par l'événement tactile)
    const [lo,hi]=mjdBornes(s,i);s.ty[i]=Math.max(lo,Math.min(hi,s.ty[i]));s.y[i]=s.ty[i];
    const v=dt>0?(s.y[i]-s.yp[i])/dt:0;s.yp[i]=s.y[i];s.vyb[i]=Math.max(-H*2.5,Math.min(H*2.5,s.vyb[i]*.5+v*.5));   // vitesse de la barre (pour l'effet), lissée
    s.sw2[i]=Math.max(0,s.sw2[i]-dt/.25);
  }
  if(s.state==='serve'){
    s.st+=dt;s.ball.x=s.W/2;s.ball.y=H/2;
    if(s.st>=1){const ang=(Math.random()-.5)*.8;s.ball.rot=0;s.ball.spin=0;s.ball.sp=s.v0;s.ball.vx=s.dir*Math.cos(ang)*s.v0;s.ball.vy=Math.sin(ang)*s.v0;s.state='ball';s.ev.push({k:'lance'})}
  }else if(s.state==='ball'){
    const b=s.ball,r=s.r;
    s.tf+=dt;s.k=Math.max(0,1-s.tf/s.fuse);
    b.rot=(b.rot||0)+((b.vx*.55+b.vy*.2)/r+(b.spin||0))*dt;b.spin=(b.spin||0)*Math.max(0,1-1.5*dt);   // la bombe tourne comme une balle : plus vite quand elle va plus vite, l'effet de la barre s'ajoute et s'éteint
    if(s.acc>0&&b.sp<s.vmax){const ns=Math.min(s.vmax,b.sp+s.acc*dt),f=ns/b.sp;b.vx*=f;b.vy*=f;b.sp=ns}   // accélération continue
    const n=Math.max(1,Math.ceil(b.sp*dt/(r*.45))),h=dt/n;
    for(let q=0;q<n&&s.state==='ball';q++){
      b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.y<r+s.bw){b.y=r+s.bw;b.vy=Math.abs(b.vy);s.ev.push({k:'mur',x:b.x,y:s.bw})}   // rebonds élastiques en haut et en bas
      else if(b.y>H-r-s.bw){b.y=H-r-s.bw;b.vy=-Math.abs(b.vy);s.ev.push({k:'mur',x:b.x,y:H-s.bw})}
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
          b.sp=sp;b.vx=vx;b.vy=vy;b.x=face+dir*r;b.spin=-dir*s.vyb[i]/r*.5;s.hits++;s.sw2[i]=1;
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
const lgr=(c,x0,y0,x1,y1,st)=>{const q=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,col])=>q.addColorStop(o,col));return q};
function mjdBg(s){
  const W=s.W,H=s.H,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  // v3.122 : BANQUISE — une dalle de glace épaisse flotte sur l'eau noire (sans fissures)
  const x0=s.fx0,x1=s.fx1,fw=x1-x0,mid=W/2,bw=s.bw;let seed=44;const rd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  g.fillStyle=lgr(g,0,0,0,H,[[0,'#04101f'],[.5,'#08203a'],[1,'#04101f']]);g.fillRect(x0,0,fw,H);
  for(const top of[1,0]){   // l'eau noire (haut et bas) avec petites vagues, reflets d'aurore et blocs de glace qui flottent
    const yb=top?0:H-bw;g.fillStyle=lgr(g,0,top?0:H,0,top?bw:H-bw,[[0,'#020812'],[1,'#0b2c4c']]);g.fillRect(x0,yb,fw,bw);
    for(let k=0;k<26;k++){const y=top?rd()*bw*.7:H-bw+rd()*bw*.7,x=x0+rd()*fw;g.strokeStyle='rgba(120,200,255,'+(.1+rd()*.2)+')';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+25,y-5,x+60,y);g.stroke()}
    for(let k=0;k<5;k++){const px=x0+rd()*fw,py=top?bw*(.15+rd()*.3):H-bw*(.15+rd()*.3),r=H*(.015+rd()*.025);g.fillStyle='#e6f6ff';g.beginPath();g.ellipse(px,py,r*1.6,r,0,0,6.283);g.fill();g.fillStyle='rgba(120,190,240,.7)';g.beginPath();g.ellipse(px,py+r*.5,r*1.6,r*.6,0,0,Math.PI);g.fill()}
    g.fillStyle='rgba(70,255,170,.12)';g.fillRect(x0,yb,fw,bw)}
  const edge=H*.035;   // la tranche de la dalle (montre son épaisseur)
  for(const top of[1,0]){const y=top?bw-edge:H-bw;g.fillStyle=lgr(g,0,y,0,y+edge,top?[[0,'#bff0ff'],[1,'#2a8aa8']]:[[0,'#2a8aa8'],[1,'#0e4a68']]);g.fillRect(x0,y,fw,edge);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x0,top?bw-edge:H-bw,fw,2)}
  g.fillStyle=lgr(g,0,bw,0,H-bw,[[0,'#d7f3ff'],[.5,'#f2fbff'],[1,'#c4ecff']]);g.fillRect(x0,bw,fw,H-2*bw);
  g.fillStyle=lgr(g,x0,0,x1,0,[[0,'rgba(70,255,170,.18)'],[.5,'rgba(120,255,220,0)'],[1,'rgba(160,110,255,.18)']]);g.fillRect(x0,bw,fw,H-2*bw);   // reflet d'aurore
  g.strokeStyle='rgba(60,130,190,.35)';g.lineWidth=H*.006;g.setLineDash([H*.03,H*.025]);g.beginPath();g.moveTo(mid,bw);g.lineTo(mid,H-bw);g.stroke();g.setLineDash([]);g.beginPath();g.arc(mid,H/2,H*.17,0,6.283);g.stroke();
  for(const x of[x0,x1]){g.strokeStyle='rgba(255,80,60,.9)';g.lineWidth=5;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}   // fond du terrain (là où la bombe est ratée)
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
function mjdBombe(g,x,y,r,tm,k,calme,fl,rot){   // la bombe : corps noir qui TOURNE sur lui-même (rot en radians), mèche qui brûle pour de vrai ; feu et fumée restent toujours vers le haut
  fl=fl||2.2;rot=rot||0;const urg=1-k,blink=!calme&&urg>.55&&Math.sin(tm*(8+urg*30))>.35,co=Math.cos(rot),si=Math.sin(rot);
  const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,blink?'#ff8a80':'#7b8494');gr.addColorStop(.4,blink?'#d32f2f':'#232a3a');gr.addColorStop(1,blink?'#5a0808':'#05070d');
  g.fillStyle='rgba(255,170,60,'+(.1+.2*urg)+')';g.beginPath();g.arc(x,y,r*(1.5+.3*urg*Math.abs(Math.sin(tm*10))),0,6.283);g.fill();
  g.fillStyle=gr;g.strokeStyle='#000';g.lineWidth=r*.09;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.stroke();
  const by=-r*1.18,P=u=>[r*.45*Math.sin(u*3.4),by-u*r*fl];   // mèche ondulée (repère de la bombe) de longueur totale r·fl, qui dépend de la durée de la partie
  const f=Math.max(.03,k),n=Math.max(2,Math.round(26*f));
  g.save();g.translate(x,y);g.rotate(rot);   // tout ce qui est fixé sur le corps tourne avec lui
  g.save();g.beginPath();g.arc(0,0,r*.96,0,6.283);g.clip();   // repères sur la surface (bande et rivets) pour voir la rotation
  g.strokeStyle='rgba(160,172,195,.35)';g.lineWidth=r*.1;g.beginPath();g.arc(0,0,r*.62,.35,Math.PI-.35);g.stroke();
  g.fillStyle='rgba(170,182,205,.5)';for(let i=0;i<5;i++){const a=.55+i*.55;g.beginPath();g.arc(Math.cos(a)*r*.62,Math.sin(a)*r*.62+r*.0,r*.055,0,6.283);g.fill()}
  g.fillStyle='rgba(170,182,205,.3)';g.beginPath();g.arc(-r*.5,-r*.15,r*.07,0,6.283);g.arc(r*.35,-r*.55,r*.06,0,6.283);g.fill();
  g.restore();
  g.fillStyle='#8f98a8';g.strokeStyle='#000';g.lineWidth=r*.08;rrect(g,-r*.28,by+r*.34,r*.56,r*.34,r*.06);g.fill();g.stroke();
  g.lineCap='round';g.lineJoin='round';
  g.strokeStyle='#5b4326';g.lineWidth=r*.15;g.beginPath();for(let i=0;i<=n;i++){const q=P(f*i/n);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();
  g.strokeStyle='#d6b77c';g.lineWidth=r*.1;g.beginPath();for(let i=0;i<=n;i++){const q=P(f*i/n);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();
  g.strokeStyle='rgba(90,60,25,.55)';g.lineWidth=r*.1;g.setLineDash([r*.07,r*.09]);g.beginPath();for(let i=0;i<=n;i++){const q=P(f*i/n);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();g.setLineDash([]);
  const le=P(f),lp=P(Math.max(0,f-.06));g.strokeStyle='#2a1a08';g.lineWidth=r*.12;g.beginPath();g.moveTo(lp[0],lp[1]);g.lineTo(le[0],le[1]);g.stroke();   // partie déjà brûlée (noircie)
  g.restore();
  g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(x-r*.4,y-r*.4,r*.22,r*.13,-.7,0,6.283);g.fill();   // reflet de lumière : ne tourne pas
  const le2=P(f),e=[x+le2[0]*co-le2[1]*si,y+le2[0]*si+le2[1]*co];   // bout de la mèche dans l'écran
  for(let i=0;i<3;i++){const ph=(tm*1.3+i/3)%1;g.fillStyle='rgba(190,190,200,'+(.35*(1-ph))+')';g.beginPath();g.arc(e[0]+Math.sin(tm*3+i*2)*r*.15*ph,e[1]-ph*r*.9,r*(.1+.2*ph),0,6.283);g.fill()}   // fumée (toujours vers le haut)
  const sp=r*(.2+.1*Math.sin(tm*40));g.fillStyle='rgba(255,150,30,.55)';g.beginPath();g.arc(e[0],e[1],sp*1.9,0,6.283);g.fill();
  g.fillStyle='#fff7b0';g.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6+tm*9,rr=i%2?sp*.45:sp;g.lineTo(e[0]+Math.cos(a)*rr*1.6,e[1]+Math.sin(a)*rr*1.6)}g.closePath();g.fill();
  g.strokeStyle='#ffd23a';g.lineWidth=r*.04;for(let i=0;i<6;i++){const a=((tm*7+i*1.047+Math.sin(i*5.3+tm*11)*.8)%6.283),l=r*(.25+.35*((tm*9+i*.37)%1));g.beginPath();g.moveTo(e[0],e[1]);g.lineTo(e[0]+Math.cos(a)*l,e[1]+Math.sin(a)*l);g.stroke()}   // étincelles de la mèche
}
function mjdFx(s,fx,dt){   // étincelles (visuel seulement)
  for(const e of s.ev){
    if(e.k==='rebond'){
      const n=8+Math.round(e.pw*10);
      for(let i=0;i<n;i++){const a=(e.side===0?0:Math.PI)+(Math.random()-.5)*2.4,v=s.H*(.35+Math.random()*1.1);fx.p.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.3+Math.random()*.3,age:0,c:Math.random()<.5?'#fff6c0':'#ffd23a',w:s.H*(.005+Math.random()*.007)})}
      fx.ring.push({x:e.x,y:e.y,t:0,R:.4});fx.shake=Math.max(fx.shake,.2+.5*e.pw);
    }else if(e.k==='boom'){   // EXPLOSION MAGISTRALE : gerbe de ~600 étincelles, braises, fumée, 6 ondes de choc, boule de feu géante, flash, gros tremblement
      const C=['#fff6c0','#ffd23a','#ff8c1a','#ff3b1a','#ffffff'];
      for(let i=0;i<460;i++){const a=Math.random()*6.283,v=s.H*(.3+Math.pow(Math.random(),.6)*3.2);fx.p.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s.H*.3,life:.7+Math.random()*1.5,age:0,c:C[i%5],w:s.H*(.006+Math.random()*.014)})}
      for(let i=0;i<70;i++){const a=Math.random()*6.283,v=s.H*(.2+Math.random()*1.1);fx.p.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s.H*.9,life:1.6+Math.random()*1.6,age:0,c:i%2?'#ff7a1a':'#ffb347',w:s.H*(.014+Math.random()*.02)})}   // grosses braises qui retombent
      fx.smoke=fx.smoke||[];for(let i=0;i<22;i++){const a=Math.random()*6.283,v=s.H*(.05+Math.random()*.35);fx.smoke.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s.H*.12,r:s.H*(.05+Math.random()*.08),age:-Math.random()*.25,life:1.6+Math.random()*.9})}
      for(let i=0;i<6;i++)fx.ring.push({x:e.x,y:e.y,t:-i*.1,R:1.2+i*.55});
      fx.shake=3;fx.flash=1.4;fx.fire={x:e.x,y:e.y,t:0};
    }
  }
  for(const q of fx.p){q.age+=dt;q.vy+=s.H*1.2*dt;q.vx*=1-.5*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  fx.p=fx.p.filter(q=>q.age<q.life);for(const r of fx.ring)r.t+=dt;fx.ring=fx.ring.filter(r=>r.t<.8);
  if(fx.smoke){for(const m of fx.smoke){m.age+=dt;if(m.age>0){m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx*=1-1.2*dt;m.vy-=s.H*.05*dt}}fx.smoke=fx.smoke.filter(m=>m.age<m.life)}
  if(fx.fire){fx.fire.t+=dt;if(fx.fire.t>1.8)fx.fire=null}
  fx.shake=Math.max(0,fx.shake-dt*1.4);fx.flash=Math.max(0,fx.flash-dt*1.6);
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
  const x0=i===0?0:s.fx1,cx=x0+s.sw/2,P=mjdPiste(s),th=Math.max(H*.05,s.len[i]/H*P.h),ty=P.top+(s.y[i]/H)*P.h-th/2,gw=H*.15;
  const ty2=Math.max(P.top,Math.min(P.top+P.h-th,ty));
  const gr=g.createLinearGradient(cx-gw/2,0,cx+gw/2,0);gr.addColorStop(0,mjdRgba(pl.col,.7));gr.addColorStop(.5,pl.col);gr.addColorStop(1,mjdRgba(pl.col,.7));
  g.fillStyle=gr;g.strokeStyle='#fff';g.lineWidth=H*.005;rrect(g,cx-gw/2,ty2,gw,th,gw*.3);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.8)';for(let k=-1;k<=1;k++)g.fillRect(cx-gw*.28,ty2+th/2+k*H*.012-1,gw*.56,2);
}
function mjdDraw(g,s,W,H,tm,fx,ph){   // ph = phase de l'écran : {etat:'intro'|'count'|'play'|'end', ready:[b,b], n:compte, t:temps}
  if(!s.bg)s.bg=mjdBg(s);
  g.save();
  if(fx.shake>0){const k=fx.shake;g.translate(W/2+(Math.random()-.5)*H*.06*k,H/2+(Math.random()-.5)*H*.06*k);if(k>1)g.rotate((Math.random()-.5)*.03*k);g.translate(-W/2,-H/2)}   // tremblement (très fort à l'explosion)
  g.drawImage(s.bg,0,0,W,H);
  const txt=(t,x,y,size,col,al,st)=>{g.textAlign=al||'center';g.textBaseline='middle';g.font=`italic 900 ${size}px Georgia,serif`;g.lineWidth=size*.13;g.lineJoin='round';g.strokeStyle=st||'#10204a';g.strokeText(t,x,y);g.fillStyle=col||'#fff';g.fillText(t,x,y)};
  const pl=[PLAYERS[s.a],PLAYERS[s.b]];
  // colonnes de commande (toute la hauteur de l'écran, rien dessus) ; le personnage choisi par chaque joueur est dans son camp, en haut
  for(let i=0;i<2;i++){
    const cx=s.fx0+(s.fx1-s.fx0)*(i===0?.2:.8);
    g.globalAlpha=.8;g.font=`${H*.08}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[i],cx-H*.05,H*.085,H*.085);
    txt(pl[i].name,cx,H*.17,H*.04,'#fff');g.globalAlpha=1;
    for(let k=0;k<2;k++){const px=cx+(k-.5)*H*.06,won=ph.score&&ph.score[i]>k;g.fillStyle=won?'#ffd23a':'rgba(0,20,50,.35)';g.strokeStyle='#fff';g.lineWidth=H*.004;g.beginPath();g.arc(px,H*.225,H*.017,0,6.283);g.fill();g.stroke()}   // manches gagnées (2 pastilles)
    mjdCommande(g,s,i,H,pl[i]);
  }
  for(let i=0;i<2;i++)mjdBarre(g,s,i,H,pl[i]);
  // bombe + traînée
  const b=s.ball;
  if(s.state==='ball'||s.state==='serve'){
    if(s.state==='ball'){s.trail=s.trail||[];s.trail.push([b.x,b.y]);if(s.trail.length>9)s.trail.shift();
      for(let i=0;i<s.trail.length-1;i++){g.fillStyle='rgba(255,170,80,'+(.05+.2*i/s.trail.length)+')';g.beginPath();g.arc(s.trail[i][0],s.trail[i][1],s.r*(.35+.5*i/s.trail.length),0,6.283);g.fill()}}
    else s.trail=[];
    mjdBombe(g,b.x,b.y,s.r*(s.state==='serve'?1+.1*Math.sin(tm*14):1),tm,s.k,s.calme,s.fl,s.ball.rot);
  }
  // explosion magistrale
  if(fx.smoke)for(const m of fx.smoke){if(m.age<=0)continue;const k=m.age/m.life,R=m.r*(1+k*1.6),al=.55*(1-k),sg=g.createRadialGradient(m.x,m.y,0,m.x,m.y,R);sg.addColorStop(0,'rgba(45,40,50,'+al+')');sg.addColorStop(1,'rgba(45,40,50,0)');g.fillStyle=sg;g.beginPath();g.arc(m.x,m.y,R,0,6.283);g.fill()}   // fumée douce (dégradé, pas de bord dur)
  if(fx.fire){const f=fx.fire,t=f.t,R=H*(.18+.85*Math.min(1,t/.4)),a=Math.max(0,1-t/1.6),gr=g.createRadialGradient(f.x,f.y,0,f.x,f.y,R);gr.addColorStop(0,'rgba(255,255,240,'+a+')');gr.addColorStop(.25,'rgba(255,220,90,'+a*.95+')');gr.addColorStop(.55,'rgba(255,110,20,'+a*.75+')');gr.addColorStop(.85,'rgba(150,25,0,'+a*.4+')');gr.addColorStop(1,'rgba(60,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(f.x,f.y,R,0,6.283);g.fill();
    g.save();g.translate(f.x,f.y);g.globalAlpha=a*.8;g.fillStyle='#fff3b0';for(let i=0;i<14;i++){const an=i*6.283/14+i*.7,L=R*(.9+.5*((i*37)%5)/5);g.save();g.rotate(an);g.beginPath();g.moveTo(0,-H*.012);g.lineTo(L,0);g.lineTo(0,H*.012);g.fill();g.restore()}g.restore()}   // rayons de lumière
  for(const r of fx.ring){if(r.t<0)continue;const k=r.t/.8;g.strokeStyle='rgba(255,'+Math.round(255-120*k)+','+Math.round(220-180*k)+','+(1-k)+')';g.lineWidth=H*.03*(1-k)+1;g.beginPath();g.arc(r.x,r.y,H*.03+k*H*.75*(r.R||1),0,6.283);g.stroke()}
  for(const q of fx.p){g.globalAlpha=Math.max(0,1-q.age/q.life);g.fillStyle=q.c;g.fillRect(q.x-q.w/2,q.y-q.w/2,q.w,q.w)}g.globalAlpha=1;
  if(fx.flash>0){g.fillStyle='rgba(255,250,230,'+Math.min(1,fx.flash*.7)+')';g.fillRect(-W*.1,-H*.1,W*1.2,H*1.2)}
  // phases
  if(ph.etat==='intro'||ph.etat==='count'){
    g.fillStyle='rgba(6,10,36,.74)';g.fillRect(0,0,W,H);
    if(ph.etat==='intro'){
      txt('DUEL DE LA BOMBE !',W/2,H*.12,H*.11,'#ffe48a','center','#6b3d00');
      mjdBombe(g,W/2,H*.47,H*.11,tm,.8-.2*Math.abs(Math.sin(tm*2)),true);
      txt('Renvoie la bombe avec ta barre !',W/2,H*.7,H*.05,'#fff');
      txt('Si tu la rates ou si elle explose dans ton camp, tu perds la manche !',W/2,H*.77,H*.043,'#ffb0a0');
      txt('Le premier à gagner 2 manches gagne le duel',W/2,H*.83,H*.04,'#ffe48a');
      for(let i=0;i<2;i++){
        const cx=s.fx0+(s.fx1-s.fx0)*(i===0?.2:.8),rd=ph.ready[i];
        g.font=`${H*.16}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[i],cx-H*.08,H*.4,H*.16);
        txt(pl[i].name,cx,H*.55,H*.06,'#fff');
        if(rd)txt('PRÊT !',cx,H*.9,H*.085,'#9dffb0');
        else{g.globalAlpha=.65+.35*Math.sin(tm*5);txt('Pose ton doigt sur ta barre',cx,H*.9,H*.045,'#fff');g.globalAlpha=1;
          const dd=MJ.img.B6_doigt,cxx=(i===0?0:s.fx1)+s.sw/2;if(dd&&dd.naturalWidth){const hh=H*.14,off=Math.sin(tm*3)*H*.08;g.drawImage(dd,cxx-hh*.3,H*.55+off,hh*dd.naturalWidth/dd.naturalHeight,hh)}}
      }
    }else{
      if(ph.man>1)txt('MANCHE '+ph.man,W/2,H*.2,H*.09,'#fff');
      const n=ph.n;txt(n>0?String(n):'Go !',W/2,H*.45,n>0?H*.3:H*.2,n>0?'#ffe48a':'#9dffb0','center','#6b3d00');
      mjdBombe(g,W/2,H*.72,H*.08,tm,.9,true);
    }
  }
  if(ph.etat==='end'){
    const t=ph.t;
    if(t<1.9){txt(s.why==='temps'?'BOUM !':'RATÉ !',W/2,H*.4,H*.2+Math.max(0,.8-t)*H*.25,'#ffd23a','center','#7a1500')}
    else{
      g.fillStyle='rgba(6,10,36,.6)';g.fillRect(0,0,W,H);
      const w=s.winner===s.a?0:1;
      g.font=`${H*.3}px ${EMOJI}`;g.textBaseline='middle';avDraw(g,pl[w],W/2-H*.15,H*.38,H*.3);
      txt(ph.fin?pl[w].name+' GAGNE LE DUEL !':pl[w].name+' gagne la manche !',W/2,H*.68,ph.fin?H*.1:H*.09,'#ffe48a','center','#6b3d00');
      if(ph.score)txt(ph.score[0]+'  -  '+ph.score[1],W/2,H*.82,H*.08,'#fff');
    }
  }
  g.restore();
}
/* ---------- la partie ---------- */
function mjDuel(a,b){
  return new Promise(async res=>{
    await mjLoad();
    MJ.active=true;document.body.classList.add('mjOn');
    const el=ov('<canvas class="mjc"></canvas>','mj'),cv=el.querySelector('canvas'),g=cv.getContext('2d',{desynchronized:true});cv.style.touchAction='none';   // desynchronized = affichage direct, moins de retard
    const H=720,W=Math.round(H*Math.max(1.5,BW/BH));
    let rs=MJ.rsMem||1,accDt=0,nDt=0,calme=40;const applyRes=()=>{cv.width=Math.round(W*rs);cv.height=Math.round(H*rs)};applyRes();
    const pa=mjPauseBtn(el,'left:50%;bottom:3%;margin-left:-26px');   /* v3.133 : pause, la musique continue */
    ['pointerdown','pointermove'].forEach(k=>cv.addEventListener(k,e=>{if(pa.paused)e.stopImmediatePropagation()},true));
    let s=mjdNew(a,b,W,H);const fx={p:[],ring:[],shake:0,flash:0,fire:null},score=[0,0];   // meilleur des 3 : premier à 2 manches
    let etat='intro',tIntro=0,tm=0,last=performance.now(),raf=0,endT=0,lastN=4,tick=0;
    const ready=MJ.test?[true,true]:[false,false],ptr=new Map(),kb=[0,0];
    let rc=cv.getBoundingClientRect();const pos=e=>({x:(e.clientX-rc.left)/rc.width,y:(e.clientY-rc.top)/rc.height*H});
    const pose=(i,y)=>{const [lo,hi]=mjdBornes(s,i);s.ty[i]=y;s.y[i]=Math.max(lo,Math.min(hi,y))};   // la barre se place TOUT DE SUITE, sans attendre l'image suivante
    cv.addEventListener('pointerdown',e=>{
      try{cv.setPointerCapture(e.pointerId)}catch(_){}
      rc=cv.getBoundingClientRect();e.preventDefault();const p=pos(e),side=p.x<.5?0:1;ptr.set(e.pointerId,side);pose(side,p.y);   // la barre suit le doigt (tout ton côté de l'écran répond, la glissière sert de repère)
      if(etat==='intro'&&!ready[side]){ready[side]=true;AE.p&&AE.p('click',1.2,.7);AE.init&&AE.init()}
    });
    const mv=e=>{if(!ptr.has(e.pointerId))return;const ce=e.getCoalescedEvents?e.getCoalescedEvents():null,l=ce&&ce.length?ce[ce.length-1]:e;pose(ptr.get(e.pointerId),pos(l).y);if(etat==='play'&&performance.now()-lastR>7)render()};   // la raquette est REDESSINÉE tout de suite, sans attendre l'image suivante
    cv.addEventListener('pointermove',mv);if('onpointerrawupdate' in cv)cv.addEventListener('pointerrawupdate',mv);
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
      else if(e.k==='boom'){AE.p('explosion',.75,1);AE.p('explosion',1.3,.7,.07);AE.p('fireworks',1,.5,.15)}
    };
    let lastR=0;
    function render(){lastR=performance.now();g.setTransform(rs,0,0,rs,0,0);g.clearRect(0,0,W,H);
      mjdDraw(g,s,W,H,tm,fx,{etat,ready,n:3-Math.floor(tIntro/.8),t:endT,score,fin:score[0]>=2||score[1]>=2,man:score[0]+score[1]+(etat==='end'&&s.pt?0:1)});if(pa.paused)mjPauseTexte(g,W,H)}
    function loop(now){
      const raw=(now-last)/1000,dt=pa.paused?0:Math.min(.05,raw);last=now;tm+=dt;pa.show(etat==='count'||etat==='play');
      if(calme>0)calme--;else if(raw<.12&&!pa.paused){accDt+=raw;if(++nDt>=24){const moy=accDt/nDt;accDt=0;nDt=0;if(moy>.024&&rs>.6){rs=rs>.9?.75:.6;MJ.rsMem=rs;applyRes();calme=30}}}
      if(pa.paused){}else if(etat==='intro'){tIntro+=dt;if(ready[0]&&ready[1]&&tIntro>.6){etat='count';tIntro=0;lastN=4}}
      else if(etat==='count'){tIntro+=dt;const nn=3-Math.floor(tIntro/.8);if(nn!==lastN&&nn>=0){lastN=nn;if(AE.p){if(nn>0)AE.p('countdown',1,.6);else AE.p('whoosh_deep',1,.7)}}if(tIntro>=2.4)etat='play'}
      else if(etat==='play'||etat==='end'){
        for(let i=0;i<2;i++)if(kb[i])pose(i,s.ty[i]+kb[i]*s.vm[i]*dt);
        if(etat==='play'){
          mjdUpdate(s,dt);for(const e of s.ev)son(e);mjdFx(s,fx,dt);
          if(s.state==='ball'&&AE.p){tick-=dt;if(tick<=0){tick=.1+.9*s.k*s.k;AE.p('click',1.6+(1-s.k)*1.2,.18)}}   // tic-tac de plus en plus rapide
          if(s.done){etat='end';endT=0}
        }else{endT+=dt;mjdFx(s,fx,dt);
          if(endT>=1.9&&!s.pt){s.pt=true;score[s.winner===s.a?0:1]++;if(score[0]>=2||score[1]>=2){AE.p&&AE.p('applause',1,.7)}}
          if(endT>(score[0]>=2||score[1]>=2?4.4:4)){
            if(score[0]>=2||score[1]>=2){finish(score[0]>=2?s.a:s.b);return}
            const bg=s.bg;s=mjdNew(a,b,W,H);s.bg=bg;fx.p.length=0;fx.ring.length=0;if(fx.smoke)fx.smoke.length=0;fx.fire=null;fx.flash=0;fx.shake=0;etat='count';tIntro=0;lastN=4;endT=0;tick=0;   // manche suivante : on repart avec un nouveau 3-2-1
          }}
        s.ev.length=0;
      }
      render();
      raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
  });
}
