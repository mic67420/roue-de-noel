/* ---- Mini-jeu : LE PONT DE GLACE (v3.99, refait en jeu de réflexe en v3.101) ----
   Vue 3D derrière le Père Noël sur un pont de dalles de glace au-dessus d'une eau noire, sous une aurore boréale.
   Les rangées de dalles DÉFILENT TOUTES SEULES vers lui, de plus en plus vite. Il court sur 3 voies (gauche, milieu, droite) :
   on touche la gauche / le milieu / la droite de l'écran (ou on glisse le doigt) et il change de voie tout de suite.
   Les dalles FRAGILES sont rouge-orangé et toutes fissurées (visibles de très loin) : si sa dalle est fragile quand la rangée arrive sous lui,
   elle casse, il tombe à l'eau et perd un cœur (adultes), puis il remonte et ça continue.
   Adultes : ≈ 60 s jusqu'à l'igloo, vitesse 1,5 → 4,5 rangées/s, 3 cœurs, 1 ou 2 dalles fragiles sur 3.
   Alix : vitesse 0,8 → 1,6 rangée/s, 1 seule dalle fragile sur 3, pas de cœurs, pas de chrono, il ne peut pas perdre.
   Règles : mjpNew / mjpUpdate / mjpLane (testables sans écran) ; dessin : mjpDraw. Tout est dessiné en code (sauf le Père Noël, l'igloo et le panneau déjà embarqués). */
const MJP_ADU={v0:1.5,v1:4.5,T:60,gap0:.9,gap1:.5},MJP_ALIX={v0:.8,v1:1.6,T:40,gap0:1.5,gap1:1.2};
const MJP_D0=2.6,MJP_FIN=1.8,MJP_DEP=.9;
function mjpV(t,easy){const P=easy?MJP_ALIX:MJP_ADU,p=Math.min(1,t/P.T);return(P.v0+(P.v1-P.v0)*Math.pow(p,1.4))*(easy?1:MJK())}
function mjpNew(easy){
  const P=easy?MJP_ALIX:MJP_ADU,tr=[0];
  let pos=0,t=0,posT=0;
  while(t<P.T+30){pos+=mjpV(t,easy)*.01;t+=.01;if(Math.abs(t-P.T)<.005)posT=pos;while(tr.length<=Math.floor(pos))tr.push(t)}
  const N=Math.floor(posT)-3,rows=[{t:'start'}];
  const mk=bad=>({t:'ice',sl:[0,1,2].map(c=>({bad:bad.includes(c),gone:false,br:0,seed:Math.random()*1000}))});
  for(let k=1;k<=6;k++)rows.push(mk([]));   // échauffement : tout est solide
  while(rows.length<=N){
    const k=rows.length,p=k/N,vloc=mjpV(tr[Math.min(k,tr.length-1)],easy);
    const gapT=P.gap0+(P.gap1-P.gap0)*p,gaps=Math.max(1,Math.ceil(gapT*vloc));
    for(let i=0;i<gaps&&rows.length<=N;i++)rows.push(mk([]));
    if(rows.length>N)break;
    let bad,L;
    if(easy){bad=[Math.floor(Math.random()*3)];L=2+Math.floor(Math.random()*3)}
    else if(Math.random()<.18+.5*p){const sf=Math.floor(Math.random()*3);bad=[0,1,2].filter(c=>c!==sf);L=3+Math.floor(Math.random()*5)}   // couloir : une seule voie sûre
    else{bad=[Math.floor(Math.random()*3)];L=2+Math.floor(Math.random()*4)}
    for(let i=0;i<L&&rows.length<=N;i++)rows.push(mk(bad));
  }
  rows.push({t:'end'});
  return{D:easy?99999:P.T+8,notimer:easy,t:0,done:null,ev:[],easy,rows,N:N+1,last:N,
    pos:0,speed:P.v0,lane:1,lx:1,nk:1,fall:null,fin:null,pop:0,inv:0,lives:3,max:3,best:0,chutes:0};
}
function mjpLane(s,c){
  if(s.done||s.fin||s.fall)return false;
  c=Math.max(0,Math.min(2,c));if(c===s.lane)return false;
  s.lane=c;s.ev.push({k:'saut'});return true;
}
function mjpKey(s,k){
  if(k==='ArrowLeft'||k==='a')mjpLane(s,s.lane-1);else if(k==='ArrowRight'||k==='d')mjpLane(s,s.lane+1);
  else if(k==='ArrowUp'||k==='w')mjpLane(s,1);
}
function mjpUpdate(s,dt){
  if(s.done)return;
  s.t+=dt;s.pop=Math.max(0,s.pop-dt);s.inv=Math.max(0,s.inv-dt);
  s.lx+=(s.lane-s.lx)*(1-Math.exp(-16*dt));
  for(const R of s.rows)if(R.sl)for(const sl of R.sl)if(sl.gone)sl.br+=dt;
  if(s.fin){
    s.fin.t+=dt;s.pos+=(s.N-s.pos)*(1-Math.exp(-3.5*dt));
    if(s.fin.t>=MJP_FIN)s.done='win';
    return;
  }
  const v=mjpV(s.t,s.easy);s.speed=v;s.pos+=v*dt;if(s.pos>s.best)s.best=s.pos;
  // la rangée k passe sous le Père Noël quand pos atteint k : sa dalle doit être solide
  while(s.nk<=s.last&&s.pos>=s.nk-.12){
    if(!s.fall&&s.inv<=0){
      const sl=s.rows[s.nk].sl[s.lane];
      if(sl.bad&&!sl.gone){s.ev.push({k:'craque'});if(!s.easy)s.lives--;s.chutes++;s.fall={t:0,dur:.8,sl,cut:false}}
    }
    if(s.nk%2===0)s.ev.push({k:'pose'});
    s.nk++;
  }
  if(s.fall){
    const F=s.fall;F.t+=dt;
    if(!F.cut&&F.t>=.12){F.cut=true;F.sl.gone=true;F.sl.br=0;s.ev.push({k:'chute'})}
    if(F.t>=F.dur){
      s.fall=null;s.pop=.4;s.inv=.9;
      // il remonte sur une voie solide de la rangée qui passe sous lui
      const R=s.rows[Math.min(s.last,Math.max(1,Math.round(s.pos)))];
      if(R&&R.sl&&R.sl[s.lane].bad&&!R.sl[s.lane].gone){const ok=[1,0,2].find(c=>!R.sl[c].bad||R.sl[c].gone);if(ok!=null){s.lane=ok;s.lx=ok}}
      if(!s.easy&&s.lives<=0)s.done='lose';
    }
  }
  if(!s.done&&s.pos>=s.N-.6){s.fin={t:0};s.ev.push({k:'fin'})}
  if(!s.done&&!s.fin&&!s.notimer&&s.t>=s.D)s.done='temps';
}
/* ---- dessin ---- */
function mjpGeo(W,H){const cw=H*.34,hy=H*.2,yS=H*.88;return{cw,hy,yS,X:(c,d)=>W/2+(c-1)*cw*MJP_D0/d,Y:d=>hy+(yS-hy)*MJP_D0/d,f:d=>MJP_D0/d}}
function mjpBG(s,W,H){
  if(s.bg&&s.bg.width===W&&s.bg.height===H)return s.bg;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),hy=H*.2;
  let gr=g.createLinearGradient(0,0,0,hy*1.4);gr.addColorStop(0,'#030818');gr.addColorStop(1,'#16346a');g.fillStyle=gr;g.fillRect(0,0,W,hy*1.4);
  g.fillStyle='#fff';for(let i=0;i<110;i++){g.globalAlpha=.25+mjtHash(i,5)*.7;g.beginPath();g.arc(mjtHash(i,1)*W,mjtHash(2,i)*hy*.9,.6+mjtHash(i,i)*1.5,0,6.283);g.fill()}
  g.globalAlpha=1;g.fillStyle='#fff6d0';g.beginPath();g.arc(W*.86,hy*.38,H*.035,0,6.283);g.fill();g.fillStyle='#16346a';g.beginPath();g.arc(W*.86+H*.014,hy*.38-H*.006,H*.032,0,6.283);g.fill();
  // montagnes de glace à l'horizon
  g.fillStyle='#2b4f86';g.beginPath();g.moveTo(0,hy);for(let i=0;i<=40;i++){const x=W*i/40;g.lineTo(x,hy-H*(.03+.07*Math.abs(Math.sin(i*.9+1))*(.5+.5*Math.sin(i*.37))))}g.lineTo(W,hy);g.fill();
  g.fillStyle='#d6e8ff';g.globalAlpha=.55;g.beginPath();g.moveTo(0,hy);for(let i=0;i<=40;i++){const x=W*i/40;g.lineTo(x,hy-H*(.03+.07*Math.abs(Math.sin(i*.9+1))*(.5+.5*Math.sin(i*.37)))+H*.012)}g.lineTo(W,hy);g.fill();g.globalAlpha=1;
  // l'eau (dégradé fixe)
  gr=g.createLinearGradient(0,hy,0,H);gr.addColorStop(0,'#25588f');gr.addColorStop(.25,'#0f3361');gr.addColorStop(1,'#020c1c');g.fillStyle=gr;g.fillRect(0,hy,W,H-hy);
  s.bg=cv;return cv;
}
function mjpCrack(g,P,seed,a,f){
  // grosse fissure ramifiée (coordonnées u de -1 à 1, v de 0 à 1), sombre avec un halo clair pour bien ressortir sur le rouge
  const r=i=>mjtHash(seed,i),u0=-.5+r(1)*1,pts=[[u0,.02],[u0+(r(2)-.5)*.6,.3],[u0+(r(3)-.5)*.8,.55],[u0+(r(4)-.5)*.7,.78],[u0+(r(5)-.5)*.6,.98]];
  const lw=3.2*f+.8;
  g.save();g.lineCap='round';g.lineJoin='round';
  const tr=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>{const z=P(q[0],q[1]);i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])});g.stroke()};
  const br1=[pts[1],[pts[1][0]+(r(6)-.3)*.9,pts[1][1]+.22],[pts[1][0]+(r(7)-.3)*1.2,pts[1][1]+.4]],br2=[pts[3],[pts[3][0]-(r(8)-.3)*.9,pts[3][1]-.18],[pts[3][0]-(r(9)-.3)*1.1,pts[3][1]-.34]];
  g.globalAlpha=a;
  for(const p of[pts,br1,br2]){tr(p,'rgba(255,225,170,.9)',lw*2.2);tr(p,'#2a0905',p===pts?lw:lw*.7)}
  g.restore();
}
function mjpSlab(g,G,s,tm,d,c,hw,dep,o){
  // o : {bad (dalle fragile : rouge et fissurée), wob (tremblement), sink (0..1 : dalle qui coule), seed, a (opacité), det (détails)}
  const dn=d-dep/2,df=d+dep/2;if(dn<.7)return;
  const f=G.f(dn),yn=G.Y(dn),yf=G.Y(df),xl=G.X(c-hw,dn),xr=G.X(c+hw,dn),xlf=G.X(c-hw,df),xrf=G.X(c+hw,df);
  let oy=o.wob?Math.sin(tm*38+o.seed)*o.wob*G.cw*f:0;
  if(o.sink)oy+=o.sink*o.sink*G.cw*f*1.3;
  const th=G.cw*.17*f,bad=!!o.bad;
  g.save();if(o.a!=null)g.globalAlpha=Math.max(0,o.a);g.translate(0,oy);
  // face de côté puis face avant
  const cx=(c-1);
  g.fillStyle=bad?'#7a2410':'#3d7fb0';
  if(cx<-.01){g.beginPath();g.moveTo(xr,yn);g.lineTo(xrf,yf);g.lineTo(xrf,yf+th*(G.f(df)/f));g.lineTo(xr,yn+th);g.fill()}
  else if(cx>.01){g.beginPath();g.moveTo(xl,yn);g.lineTo(xlf,yf);g.lineTo(xlf,yf+th*(G.f(df)/f));g.lineTo(xl,yn+th);g.fill()}
  let gr=g.createLinearGradient(0,yn,0,yn+th);if(bad){gr.addColorStop(0,'#d8622d');gr.addColorStop(1,'#6f1d0c')}else{gr.addColorStop(0,'#78b8de');gr.addColorStop(1,'#2a6797')}g.fillStyle=gr;g.fillRect(xl,yn,xr-xl,th);
  // dessus
  gr=g.createLinearGradient(0,yf,0,yn);if(bad){gr.addColorStop(0,'#b3351a');gr.addColorStop(1,'#ff9650')}else{gr.addColorStop(0,'#b6defa');gr.addColorStop(1,'#f0fbff')}g.fillStyle=gr;
  g.beginPath();g.moveTo(xl,yn);g.lineTo(xr,yn);g.lineTo(xrf,yf);g.lineTo(xlf,yf);g.closePath();g.fill();
  const P=(u,v)=>{const t=(u+1)/2,xn=xl+(xr-xl)*t,xf=xlf+(xrf-xlf)*t;return[xn+(xf-xn)*v,yn+(yf-yn)*v]};
  if(!bad){
    // reflets de la glace
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=Math.max(1,2.2*f);g.lineCap='round';
    for(let i=0;i<2;i++){const u=-.6+mjtHash(o.seed,i)*1.2,a=P(u,.25+mjtHash(i,o.seed)*.2),b=P(u+.25,.5+mjtHash(o.seed,i+3)*.3);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(1,2.4*f);g.beginPath();g.moveTo(xl,yn);g.lineTo(xr,yn);g.lineTo(xrf,yf);g.stroke();
    g.strokeStyle='rgba(30,80,130,.55)';g.lineWidth=Math.max(1,1.5*f);g.beginPath();g.moveTo(xlf,yf);g.lineTo(xl,yn);g.stroke();
  }else{
    // dalle fragile : liseré rouge vif qui clignote + grosses fissures
    const bl=.55+.45*Math.sin(tm*9+o.seed);
    g.strokeStyle='rgba(255,70,40,'+bl+')';g.lineWidth=Math.max(2,5*f);g.lineJoin='round';
    g.beginPath();g.moveTo(xl,yn);g.lineTo(xr,yn);g.lineTo(xrf,yf);g.lineTo(xlf,yf);g.closePath();g.stroke();
    if(o.det!==false){mjpCrack(g,P,o.seed,1,f);mjpCrack(g,P,o.seed+7.3,.85,f)}
    else{g.strokeStyle='#2a0905';g.lineWidth=Math.max(2,4*f);g.beginPath();const a=P(-.4,.05),b=P(.3,.95),m=P(0,.5);g.moveTo(a[0],a[1]);g.lineTo(m[0],m[1]);g.lineTo(b[0],b[1]);g.stroke()}
  }
  g.restore();
}
function mjpLamp(g,G,tm,d,c,k){
  const dn=d-.3;if(dn<.9)return;const f=G.f(d),x=G.X(c,d),y=G.Y(d),hh=G.cw*.62*f;
  g.strokeStyle='#9cc8ea';g.lineWidth=Math.max(1.5,4*f);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-hh);g.stroke();
  g.fillStyle='rgba(30,70,120,.55)';g.beginPath();g.ellipse(x,y,G.cw*.1*f,G.cw*.03*f,0,0,6.283);g.fill();
  const bl=.85+.15*Math.sin(tm*5+k*1.7),r=G.cw*.2*f*bl;
  const gr=g.createRadialGradient(x,y-hh,0,x,y-hh,r);gr.addColorStop(0,'rgba(255,230,150,.95)');gr.addColorStop(.25,'rgba(255,200,90,.5)');gr.addColorStop(1,'rgba(255,200,90,0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y-hh,r,0,6.283);g.fill();
  g.fillStyle='#fff6c8';g.beginPath();g.arc(x,y-hh,Math.max(2,G.cw*.035*f),0,6.283);g.fill();
  g.fillStyle='rgba(255,210,120,'+(.18*bl)+')';g.beginPath();g.ellipse(x,y+G.cw*.04*f,G.cw*.05*f,G.cw*.18*f,0,0,6.283);g.fill();
}
function mjpDraw(g,s,W,H,tm){
  const G=mjpGeo(W,H),pos=s.pos,easy=s.easy;
  g.drawImage(mjpBG(s,W,H),0,0);
  // aurore boréale (3 rubans qui ondulent)
  g.save();g.globalCompositeOperation='lighter';
  const AU=[['70,255,170',.07],['60,200,255',.12],['190,110,255',.17]];
  for(let k=0;k<3;k++){
    const y0=H*(AU[k][1]),amp=H*.035;
    const top=x=>y0+Math.sin(x*.0045+tm*.35+k*2.1)*amp+Math.sin(x*.011-tm*.5+k)*amp*.5;
    const gr=g.createLinearGradient(0,y0-amp,0,y0+H*.2);gr.addColorStop(0,'rgba('+AU[k][0]+',0)');gr.addColorStop(.18,'rgba('+AU[k][0]+',.34)');gr.addColorStop(1,'rgba('+AU[k][0]+',0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(0,top(0));for(let x=0;x<=W;x+=W/28)g.lineTo(x,top(x));g.lineTo(W,top(W)+H*.2);for(let x=W;x>=0;x-=W/28)g.lineTo(x,top(x)+H*.2+Math.sin(x*.01+k)*H*.02);g.fill();
  }
  g.restore();
  // scintillements de l'eau
  g.fillStyle='#bfe0ff';
  for(let i=0;i<46;i++){const d=1.6+mjtHash(i,4)*13,f=G.f(d),x=mjtHash(i,2)*W,y=G.Y(d);g.globalAlpha=.05+.09*Math.max(0,Math.sin(tm*1.4+i*1.9));g.fillRect(x-30*f,y,60*f,Math.max(1,2*f))}
  g.globalAlpha=1;
  const rMax=Math.min(s.N,Math.floor(pos)+16),rMin=Math.max(0,Math.floor(pos)-2);
  let santaDone=false;
  const drawSanta=()=>{
    santaDone=true;
    const dy=MJP_D0-.2,f=G.f(MJP_D0),x=G.X(s.lx,dy),y=G.Y(dy),moving=Math.abs(s.lane-s.lx)>.12;
    let lift=Math.abs(Math.sin(tm*(5+s.speed*1.6)))*G.cw*.03*f+(moving?Math.sin(Math.min(1,Math.abs(s.lane-s.lx))*Math.PI)*G.cw*.12*f:0),key='B11_santa_dos',flip=false,alpha=1,sink=0;
    if(s.fall){
      const F=s.fall,k=Math.max(0,(F.t-.12)/(F.dur-.12));
      key=Math.floor(s.t*6)%2?'B11_santa_etourdi1':'B11_santa_etourdi2';
      sink=k<.5?0:(k-.5)*2;alpha=1-Math.max(0,(k-.45)*1.8);lift=F.t<.12?Math.sin(F.t/.12*Math.PI)*G.cw*.06*f:0;
      if(F.t>.12){const q=(F.t-.12)/.65;if(q<1){g.save();g.strokeStyle='rgba(220,240,255,'+(1-q)+')';g.lineWidth=Math.max(2,5*f*(1-q));for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y+G.cw*.03*f,G.cw*(.12+q*.45+i*.12)*f,G.cw*(.03+q*.12+i*.03)*f,0,0,6.283);g.stroke()}
        g.fillStyle='rgba(235,247,255,'+(1-q)+')';for(let i=0;i<10;i++){const a=i*.63,rr=G.cw*f*(.1+q*.38),h=Math.sin(Math.min(1,q*1.6)*Math.PI)*G.cw*.5*f*(.4+mjtHash(i,3)*.6);g.beginPath();g.arc(x+Math.cos(a)*rr,y-h*Math.abs(Math.sin(a*1.7)),Math.max(1.5,4*f),0,6.283);g.fill()}g.restore()}}
    }else if(moving){key='B11_santa_droite';flip=s.lane<s.lx}
    else if(s.fin||s.done==='win')key='B11_santa_content';
    else if(s.inv>0&&Math.floor(s.t*14)%2===0)alpha=.45;
    g.fillStyle='rgba(10,30,70,.35)';g.beginPath();g.ellipse(x,y,G.cw*.2*f*(1-lift/(G.cw*f)*.5),G.cw*.05*f,0,0,6.283);g.fill();
    let h=G.cw*.62*f;if(s.pop>0)h*=1+Math.sin((1-s.pop/.4)*Math.PI)*.12;
    g.save();g.beginPath();g.rect(0,0,W,y+(sink?G.cw*.04*f:H));g.clip();
    mjtSpr(g,key,x,y-lift+sink*G.cw*.5*f,h,flip,alpha);g.restore();
  };
  for(let r=rMax;r>=rMin;r--){
    if(!santaDone&&r<pos-.6)drawSanta();
    const R=s.rows[r],d=r-pos+MJP_D0;if(d<.8)continue;
    const f=G.f(d);
    if(R.t==='ice'){
      if(r%2===0){mjpLamp(g,G,tm,d,-.52,r);mjpLamp(g,G,tm,d,2.52,r+1)}
      for(let c=0;c<3;c++){
        const sl=R.sl[c];
        if(sl.gone&&sl.br>1.1)continue;
        const o={bad:sl.bad,seed:sl.seed,a:1,det:d<10,wob:sl.bad&&!sl.gone?(easy?.012:.005):0};
        if(sl.gone){o.sink=Math.min(1,sl.br/1.0);o.a=1-sl.br/1.1;o.wob=0}
        mjpSlab(g,G,s,tm,d,c,.44,MJP_DEP,o);
        if(sl.gone&&sl.br<.9){const x=G.X(c,d),y=G.Y(d),q=sl.br/.9;g.strokeStyle='rgba(210,235,255,'+(.7*(1-q))+')';g.lineWidth=Math.max(1.5,3*f);g.beginPath();g.ellipse(x,y+G.cw*.04*f,G.cw*(.25+q*.4)*f,G.cw*(.07+q*.1)*f,0,0,6.283);g.stroke()}
      }
    }else{
      // plateformes de départ et d'arrivée : grande dalle
      mjpSlab(g,G,s,tm,d,1,1.62,1.5,{seed:r*7+3,a:1});
      mjpLamp(g,G,tm,d,-.42,r+20);mjpLamp(g,G,tm,d,2.42,r+21);
      if(R.t==='start')mjtSpr(g,'B16_panneau',G.X(-.05,d+.2),G.Y(d+.2),G.cw*.75*G.f(d+.2),false);
      else{
        const dd=d+.35,ff=G.f(dd),gx=G.X(1,dd),gy=G.Y(dd)-G.cw*.35*ff,gl=G.cw*1.5*ff;
        const gr=g.createRadialGradient(gx,gy,0,gx,gy,gl);gr.addColorStop(0,'rgba(255,225,140,.7)');gr.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=gr;g.beginPath();g.arc(gx,gy,gl,0,6.283);g.fill();
        mjtSpr(g,'B16_igloo',gx,G.Y(dd),G.cw*1.05*ff,false);
      }
    }
  }
  if(!santaDone)drawSanta();
  // étincelles de la victoire
  if(s.fin){const q=s.fin.t;g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const a=i*2.399+q*1.3,rr=H*(.1+((q*.55+i*.137)%1)*.55);g.globalAlpha=Math.max(0,1-((q*.55+i*.137)%1));g.fillStyle=i%2?'#ffe48a':'#ffffff';g.beginPath();g.arc(W/2+Math.cos(a)*rr*1.3,H*.45-Math.abs(Math.sin(a))*rr*.8,Math.max(2,H*.007),0,6.283);g.fill()}g.restore()}
  // les 3 zones à toucher (gauche / milieu / droite) : bien visibles au début, très discrètes ensuite
  {
    const fade=easy?.55:Math.max(0,Math.min(1,(12-s.t)/4))*.9+.12;
    if(fade>.02&&!s.fin){
      g.save();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.04}px Georgia,serif`;
      const nom=['GAUCHE','MILIEU','DROITE'],ww=W/3,y0=H*.8,hh=H*.17;
      for(let c=0;c<3;c++){
        const act=c===s.lane;g.globalAlpha=Math.min(1,fade)*(act?1:.7);
        g.fillStyle=act?'rgba(255,228,138,.38)':'rgba(255,255,255,.14)';rrect(g,c*ww+W*.012,y0,ww-W*.024,hh,H*.03);g.fill();
        g.lineWidth=3;g.strokeStyle=act?'rgba(255,228,138,.9)':'rgba(255,255,255,.4)';g.stroke();
        g.fillStyle='#fff';g.fillText(nom[c],c*ww+ww/2,y0+hh/2);
      }
      g.restore();
    }
  }
  // consigne
  if(s.t<(easy?12:8)&&!s.fin){g.save();g.globalAlpha=.75+.25*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.05}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a2250';const m='Évite les dalles rouges : change de voie !';g.strokeText(m,W/2,H*.12);g.fillStyle='#fff';g.fillText(m,W/2,H*.12);g.restore()}
}
function mjPont(me){
  return mjRunner(me,{
    son:{saut:[['whoosh_swipe',1.4,.22]],pose:[['step_snow',1.3,.35]],craque:[['ice_crack',1,.9]],chute:[['ob_break',.9,.7],['snowball_hit2',.7,.7,.05]],fin:[['fireworks',1,.7],['hohoho',1,.8]]},
    nouveau:mjpNew,maj:mjpUpdate,dessin:mjpDraw,hud:mjtHud,
    pointeur:(s,f)=>mjpLane(s,f<1/3?0:(f>2/3?2:1)),clavier:(s,k)=>mjpKey(s,k),
    evenement:(e,s,fx,cv)=>{if(e.k==='chute'){cv.style.transform='translate('+(Math.random()*12-6)+'px,'+(Math.random()*8-4)+'px)'}},
    intro:['Le pont de glace !','Touche à gauche, au milieu ou à droite pour changer de voie','Évite les dalles rouges fissurées : elles cassent !']
  });
}
