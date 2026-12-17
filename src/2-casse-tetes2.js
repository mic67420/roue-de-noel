/* ============ CASSE-TÊTE 2 : « La guirlande » (v3.198, adultes seulement pour l'instant) ============
   Plateau Gemini (assets/casse-tetes/c2_eteint.jpg = étoile éteinte, c2_allume.jpg = étoile allumée) : une prise à gauche, une étoile à droite.
   Grille 7×5 de tuiles de câble (ampoules de Noël) : on TOUCHE une tuile pour la faire pivoter d'un quart de tour ; il faut relier la prise
   à l'étoile. Chaque partie : un arbre de câbles tiré au hasard (jamais deux fois le même), toujours résoluble. Temps écoulé = la solution se joue. */
const MZ2={C:7,R:5,EX:2,CS:87,X0:208,Y0:294.5,SX:40,SY:190,SW:945,SH:650,PX:146,STX:877,STY:511};
const MZ2_V=[[0,-1],[1,0],[0,1],[-1,0]];   // bits : 1 = haut, 2 = droite, 4 = bas, 8 = gauche
function mz2Rot(m,r){r&=3;return((m<<r)|(m>>(4-r)))&15}
function mz2Gen(){   // arbre couvrant tiré au hasard (Prim) : masques de câbles + chemin prise → étoile
  const C=MZ2.C,R=MZ2.R,n=C*R,start=MZ2.EX*C,end=MZ2.EX*C+C-1,m=new Array(n).fill(0),par=new Array(n).fill(-1),dedans=new Array(n).fill(false);
  dedans[start]=true;let fr=[];const ajoute=i=>{const x=i%C,y=Math.floor(i/C);for(let d=0;d<4;d++){const nx=x+MZ2_V[d][0],ny=y+MZ2_V[d][1];if(nx>=0&&ny>=0&&nx<C&&ny<R&&!dedans[ny*C+nx])fr.push([i,d,ny*C+nx])}};
  ajoute(start);
  while(fr.length){const k=Math.floor(Math.random()*fr.length),[a,d,b]=fr[k];fr[k]=fr[fr.length-1];fr.pop();if(dedans[b])continue;dedans[b]=true;par[b]=a;m[a]|=1<<d;m[b]|=1<<((d+2)&3);ajoute(b)}
  const chemin=[];for(let i=end;i!==-1;i=par[i])chemin.push(i);chemin.reverse();
  m[start]|=8;m[end]|=2;   // la prise (gauche) et l'étoile (droite)
  return{m,chemin,start,end};
}
function mz2Cur(s,i){return mz2Rot(s.m[i],s.rot[i])}
function mz2Flood(s){   // cases alimentées depuis la prise
  const C=MZ2.C,R=MZ2.R,pw=new Array(C*R).fill(false);if(!(mz2Cur(s,s.start)&8))return pw;
  pw[s.start]=true;const q=[s.start];
  while(q.length){const i=q.pop(),x=i%C,y=Math.floor(i/C),ci=mz2Cur(s,i);for(let d=0;d<4;d++){if(!(ci&(1<<d)))continue;const nx=x+MZ2_V[d][0],ny=y+MZ2_V[d][1];if(nx<0||ny<0||nx>=C||ny>=R)continue;const j=ny*C+nx;if(!pw[j]&&(mz2Cur(s,j)&(1<<((d+2)&3)))){pw[j]=true;q.push(j)}}}
  return pw;
}
function mz2Solved(s){const pw=mz2Flood(s);return pw[s.end]&&!!(mz2Cur(s,s.end)&2)}
function mz2New(easy){
  const k=easy?.6:(typeof MJK==='function'?MJK():1),garde=Math.max(.05,.42-(k-1)*.3);let g,rot,s;
  for(let essai=0;essai<50;essai++){
    g=mz2Gen();rot=g.m.map(()=>Math.random()<garde?0:Math.floor(Math.random()*4));
    s={easy,D:120,t:0,ev:[],done:0,m:g.m,rot,ang:rot.slice(),chemin:g.chemin,start:g.start,end:g.end,turns:0,win:null,rev:null,lit:0,hl:-1,N:g.m.length};
    if(!mz2Solved(s))break;
  }
  return s;
}
/* un quart de tour sur la tuile i (utilisé par le toucher et par le robot de test) */
function mz2Tourne(s,i){
  if(s.done||s.rev||s.win||i<0||i>=s.N)return false;
  s.rot[i]++;s.turns++;s.ev.push({k:'pose'});
  if(mz2Solved(s)){s.win={t:0};s.ev.push({k:'fin'})}
  return true;
}
/* plan de la solution depuis l'état actuel : [{i,q}] = quarts de tour à donner à chaque tuile du chemin, de la prise à l'étoile */
function mz2Plan(s){
  const C=MZ2.C,ch=s.chemin,plan=[];
  for(let j=0;j<ch.length;j++){
    const i=ch[j],x=i%C,y=Math.floor(i/C);let req=0;
    if(j===0)req|=8;else{const p=ch[j-1],dx=p%C-x,dy=Math.floor(p/C)-y;req|=1<<MZ2_V.findIndex(v=>v[0]===dx&&v[1]===dy)}
    if(j===ch.length-1)req|=2;else{const p=ch[j+1],dx=p%C-x,dy=Math.floor(p/C)-y;req|=1<<MZ2_V.findIndex(v=>v[0]===dx&&v[1]===dy)}
    for(let q=0;q<4;q++)if((mz2Rot(s.m[i],s.rot[i]+q)&req)===req){if(q)plan.push({i,q});break}
  }
  return plan;
}
function mz2Update(s,dt){
  // animation des quarts de tour (plus lente pendant la solution montrée)
  const v=(s.rev?3.2:11)*dt;for(let i=0;i<s.N;i++){const d=s.rot[i]-s.ang[i];if(d)s.ang[i]+=Math.sign(d)*Math.min(Math.abs(d),v)}
  if(s.done)return;
  if(s.win||(s.rev&&s.rev.fin))s.lit=Math.min(1,s.lit+dt*2.2);
  if(s.win){s.win.t+=dt;if(s.win.t>2)s.done='win';return}
  if(s.rev){mz2RevMaj(s,dt);return}
  s.t+=dt;if(s.t>=s.D){s.t=s.D;mz2Revele(s)}
}
function mz2Revele(s){s.rev={plan:mz2Plan(s),k:0,t:-1.7,cur:null,fin:false,ft:0}}
function mz2RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>2.2)s.done='temps';return}
  if(R.t<0)return;
  if(!R.cur){
    if(R.k>=R.plan.length){R.fin=true;s.hl=-1;return}
    const e=R.plan[R.k];R.cur=e;s.hl=e.i;s.rot[e.i]+=e.q;s.turns+=0;return;
  }
  const i=R.cur.i;if(Math.abs(s.rot[i]-s.ang[i])<.001){s.ev.push({k:'pose'});R.cur=null;R.k++;R.t=-.25}
}
/* ---- géométrie et gestes ---- */
function mz2Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ2.SH,(W-250*u)/MZ2.SW),ox=Math.max(0,(W-250*u-MZ2.SW*sc)/2),oy=(H-MZ2.SH*sc)/2;
  return{u,sc,ox,oy,cs:MZ2.CS*sc,x0:ox+(MZ2.X0-MZ2.SX)*sc,y0:oy+(MZ2.Y0-MZ2.SY)*sc};
}
function mz2Tap(s,fx,fy,W,H){
  const G=mz2Geo(W,H),c=Math.floor((fx*W-G.x0)/G.cs),r=Math.floor((fy*H-G.y0)/G.cs);
  if(c<0||r<0||c>=MZ2.C||r>=MZ2.R)return;mz2Tourne(s,r*MZ2.C+c);
}
/* ---- dessin ---- */
const MZ2_AMP=['#ff4a4a','#4aa8ff','#4ade80','#ffd24a','#ff7ad9'];
function mz2Fond(s,g,W,H,lit){
  const cle=lit?'bgl':'bgc',G=mz2Geo(W,H);
  if(!s[cle]||s[cle].w!==W||s[cle].h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=MJ.img[lit?'c2_allume':'c2_eteint'];let col='#4a4c4c';
    try{if(im&&im.naturalWidth){const t=document.createElement('canvas');t.width=4;t.height=4;const tc=t.getContext('2d');tc.drawImage(im,0,0,30,30,0,0,4,4);const d=tc.getImageData(0,0,4,4).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]}const n=d.length/4;col='rgb('+Math.round(r/n)+','+Math.round(gg/n)+','+Math.round(b/n)+')'}}catch(e){}
    c.fillStyle=col;c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,MZ2.SX,MZ2.SY,MZ2.SW,MZ2.SH,G.ox,G.oy,MZ2.SW*G.sc,MZ2.SH*G.sc);
    else{c.fillStyle='#5a3a24';c.fillRect(G.x0,G.y0,G.cs*MZ2.C,G.cs*MZ2.R)}
    s[cle]={w:W,h:H,cv};
  }
  return s[cle].cv;
}
function mz2Draw(g,s,W,H,tm){
  const G=mz2Geo(W,H),cs=G.cs,C=MZ2.C;
  g.drawImage(mz2Fond(s,g,W,H,false),0,0);
  if(s.lit>0){g.globalAlpha=Math.min(1,s.lit);g.drawImage(mz2Fond(s,g,W,H,true),0,0);g.globalAlpha=1}
  const pw=mz2Flood(s),ok=s.win||(s.rev&&s.rev.fin);
  for(let i=0;i<s.N;i++){
    const x=G.x0+(i%C)*cs,y=G.y0+Math.floor(i/C)*cs,cx=x+cs/2,cy=y+cs/2,p=pw[i]||(ok&&s.chemin.includes(i)),m=s.m[i];
    // tuile : creux sombre dans le bois
    g.fillStyle='rgba(20,8,0,.28)';rrect(g,x+cs*.05,y+cs*.05,cs*.9,cs*.9,cs*.1);g.fill();
    g.strokeStyle=i===s.hl?'rgba(255,230,120,.95)':'rgba(214,170,80,.28)';g.lineWidth=(i===s.hl?4:1.5)*G.sc*1.4;rrect(g,x+cs*.05,y+cs*.05,cs*.9,cs*.9,cs*.1);g.stroke();
    g.save();g.translate(cx,cy);g.rotate(s.ang[i]*Math.PI/2);
    // câbles
    for(const [w,col] of [[.2,p?'#8a5a00':'#101a10'],[.13,p?'#ffcf5a':'#2f4a2f']]){
      g.strokeStyle=col;g.lineWidth=w*cs;g.lineCap='round';
      if(p&&w===.13){g.shadowColor='rgba(255,200,80,.9)';g.shadowBlur=14*G.sc}
      g.beginPath();for(let b=0;b<4;b++)if(m&(1<<b)){g.moveTo(0,0);g.lineTo(MZ2_V[b][0]*cs*.5,MZ2_V[b][1]*cs*.5)}g.stroke();g.shadowBlur=0;
    }
    g.restore();
    // ampoule (reste droite)
    const col=MZ2_AMP[(i*7+3)%5],r=cs*.17;
    if(p){const gr=g.createRadialGradient(cx,cy,0,cx,cy,r*3.2);gr.addColorStop(0,'rgba(255,240,170,.85)');gr.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r*3.2,0,6.283);g.fill()}
    g.fillStyle=p?col:'#223022';g.beginPath();g.arc(cx,cy,r,0,6.283);g.fill();
    g.fillStyle=p?'rgba(255,255,255,.75)':'rgba(255,255,255,.12)';g.beginPath();g.arc(cx-r*.3,cy-r*.3,r*.35,0,6.283);g.fill();
    g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=2*G.sc;g.beginPath();g.arc(cx,cy,r,0,6.283);g.stroke();
  }
  // câble de la prise (toujours alimenté) jusqu'à la première tuile
  const ry=G.y0+(MZ2.EX+.5)*cs,px=G.ox+(MZ2.PX+25-MZ2.SX)*G.sc;
  g.strokeStyle='#ffcf5a';g.lineWidth=.13*cs;g.lineCap='round';g.shadowColor='rgba(255,200,80,.9)';g.shadowBlur=10*G.sc;g.beginPath();g.moveTo(px,ry);g.lineTo(G.x0+cs*.05,ry);g.stroke();g.shadowBlur=0;
  // étoile qui s'allume
  if(s.lit>0){const sx=G.ox+(MZ2.STX-MZ2.SX)*G.sc,sy=G.oy+(MZ2.STY-MZ2.SY)*G.sc,k=Math.min(1,s.lit),gr=g.createRadialGradient(sx,sy,0,sx,sy,cs*(1.1+.12*Math.sin(tm*6)));gr.addColorStop(0,`rgba(255,235,150,${.7*k})`);gr.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gr;g.beginPath();g.arc(sx,sy,cs*1.3,0,6.283);g.fill()}
}
function mz2Hud(g,s,W,H,me,tm){
  const u=H/720;mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,s.rev?'Solution : '+Math.min(s.rev.k+(s.rev.cur?1:0),s.rev.plan.length)+'/'+s.rev.plan.length:'Tours : '+s.turns,null,'#fff');
  if(s.rev){const bx=(W-250*u)/2,by=H*.065;g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  const c=mjCol(W,H);g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#ffd24a';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Allume l\'étoile ➜',c.r-105*u,399*u);
}
function mjCasse2(me){
  return mjRunner(me,{
    son:{pose:[['click',1.1,.55]],fin:[['fireworks',1,.6],['bells_hit',1.2,.5]]},
    nouveau:mz2New,maj:mz2Update,dessin:mz2Draw,hud:mz2Hud,tap:mz2Tap,
    intro:['La guirlande !','Touche une tuile pour la faire pivoter','Relie la prise à l\'étoile : elle s\'allumera !']
  });
}
