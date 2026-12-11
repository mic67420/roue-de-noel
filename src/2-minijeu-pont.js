/* ---- Mini-jeu : LE PONT DE GLACE (v3.99) ----
   Vue 3D derrière le Père Noël, sur un pont de dalles de glace au-dessus d'une eau noire, sous une aurore boréale.
   Chaque rangée a 3 dalles (gauche, milieu, droite). On TOUCHE l'écran à gauche / au milieu / à droite : il saute sur la dalle de la rangée suivante.
   Certaines dalles sont FRAGILES (fissures) : elles cassent, il tombe à l'eau, perd un cœur et revient sur la dernière dalle solide ; la dalle cassée a disparu.
   Adultes : 60 s, 3 cœurs, 20 rangées, 1 ou 2 dalles fragiles sur 3 (de plus en plus), fissures visibles seulement sur la rangée juste devant ;
             rester plus de 5,5 s sur une dalle la fait casser (la glace se reforme 2 s plus tard).
   Alix : sans chrono ni cœurs, 12 rangées, toujours 1 seule dalle fragile, grosses fissures et tremblement visibles 3 rangées à l'avance.
   Règles (mjpNew/mjpUpdate/mjpHop) testables sans écran ; mjpDraw = dessin. Tout est dessiné en code (aucune image sauf le Père Noël, l'igloo et le panneau déjà embarqués). */
const MJP_HOP=.28,MJP_D0=2.6,MJP_FIN=1.7,MJP_IDLE_W=4,MJP_IDLE_B=5.5;
function mjpNew(easy){
  const N=easy?12:20,rows=[{t:'start'}];
  for(let k=1;k<=N;k++){
    const p=N>1?(k-1)/(N-1):0,nb=easy?1:(Math.random()<.12+.58*p?2:1);
    const bad=[0,1,2].sort(()=>Math.random()-.5).slice(0,nb);
    rows.push({t:'ice',sl:[0,1,2].map(c=>({bad:bad.includes(c),gone:false,br:0,re:0,back:1,seed:Math.random()*1000}))});
  }
  rows.push({t:'end'});
  return{D:easy?99999:60,notimer:easy,t:0,done:null,ev:[],easy,rows,N:N+1,
    r:0,c:1,fr:0,fc:1,pr:0,pc:1,hop:null,q:null,fall:null,fin:null,pop:0,idle:0,warned:false,
    lives:3,max:3,best:0,cam:0};
}
function mjpHop(s,c){
  if(s.done||s.fin||s.fall)return false;
  if(s.hop){s.q=c;return false}
  const tr=s.r+1;if(tr>s.N)return false;
  const R=s.rows[tr];
  if(R.t==='ice'&&R.sl[c].gone){s.ev.push({k:'bump'});return false}
  s.hop={t:0,dur:MJP_HOP,fr:s.r,fc:s.c,tr,tc:c};s.ev.push({k:'saut'});return true;
}
function mjpTap(s,fx,fy,W,H){
  const hw=H*.34*MJP_D0/(MJP_D0+1)*.5,x=fx*W;
  mjpHop(s,x<W/2-hw?0:(x>W/2+hw?2:1));
}
function mjpKey(s,k){
  if(k==='ArrowLeft'||k==='a')mjpHop(s,0);else if(k==='ArrowUp'||k===' '||k==='w')mjpHop(s,1);else if(k==='ArrowRight'||k==='d')mjpHop(s,2);
}
function mjpUpdate(s,dt){
  if(s.done)return;
  if(s.fin){s.fin.t+=dt;s.t+=dt;if(s.fin.t>=MJP_FIN)s.done='win';return}
  s.t+=dt;s.pop=Math.max(0,s.pop-dt);
  for(const R of s.rows)if(R.sl)for(const sl of R.sl){
    if(sl.gone){sl.br+=dt;if(sl.re>0){sl.re-=dt;if(sl.re<=0){sl.gone=false;sl.br=0;sl.back=0;s.ev.push({k:'reforme'})}}}
    else if(sl.back<1)sl.back=Math.min(1,sl.back+dt*2);
  }
  if(s.fall){
    const F=s.fall;F.t+=dt;
    if(!F.cut&&F.t>=.16){F.cut=true;F.sl.gone=true;F.sl.br=0;s.ev.push({k:'chute'})}
    if(F.t>=F.dur){
      s.fall=null;s.r=F.rr;s.c=F.rc;s.fr=F.rr;s.fc=F.rc;s.pop=.4;s.idle=0;s.warned=false;
      if(!s.easy&&s.lives<=0)s.done='lose';
    }
    s.cam+=(s.r-s.cam)*(1-Math.exp(-9*dt));
    return;
  }
  if(s.hop){
    const h=s.hop;h.t+=dt;
    if(h.t>=h.dur){
      s.hop=null;s.r=h.tr;s.c=h.tc;s.idle=0;s.warned=false;
      const R=s.rows[s.r];
      if(R.t==='end'){s.fin={t:0};s.best=s.r;s.ev.push({k:'pose'});s.ev.push({k:'fin'})}
      else{
        const sl=R.sl[s.c];
        if(sl.bad){
          s.ev.push({k:'craque'});if(!s.easy)s.lives--;
          s.fall={t:0,dur:s.easy?.9:1.1,sl,rr:s.fr,rc:s.fc,cut:false};
        }else{
          s.ev.push({k:'pose'});s.pr=s.fr;s.pc=s.fc;s.fr=s.r;s.fc=s.c;if(s.r>s.best)s.best=s.r;
          if(s.q!=null){const q=s.q;s.q=null;mjpHop(s,q)}
        }
      }
    }
  }else if(!s.easy&&s.r>=1&&!s.fin){
    // rester trop longtemps sur une dalle : elle craque puis casse (la glace se reforme 2 s plus tard)
    s.idle+=dt;
    if(s.idle>=MJP_IDLE_W&&!s.warned){s.warned=true;s.ev.push({k:'warn'})}
    if(s.idle>=MJP_IDLE_B){
      const sl=s.rows[s.r].sl[s.c];s.lives--;sl.re=2.2;
      s.fall={t:0,dur:1.1,sl,rr:s.pr,rc:s.pc,cut:false};s.idle=0;s.warned=false;
    }
  }
  const tgt=s.hop?s.hop.fr+(s.hop.tr-s.hop.fr)*Math.min(1,s.hop.t/s.hop.dur):s.r;
  s.cam+=(tgt-s.cam)*(1-Math.exp(-9*dt));
  if(!s.done&&!s.notimer&&s.t>=s.D)s.done='temps';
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
function mjpCrack(g,P,seed,big,a,f){
  // fissure ramifiée dessinée sur la dalle (coordonnées u de -1 à 1, v de 0 à 1)
  const r=i=>mjtHash(seed,i),u0=-.5+r(1)*1,pts=[[u0,.02],[u0+(r(2)-.5)*.6,.3],[u0+(r(3)-.5)*.8,.55],[u0+(r(4)-.5)*.7,.78],[u0+(r(5)-.5)*.6,.98]];
  const lw=(big?3.4:1.3)*f+.5;
  g.save();g.lineCap='round';g.lineJoin='round';
  const tr=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>{const z=P(q[0],q[1]);i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])});g.stroke()};
  const br1=[pts[1],[pts[1][0]+(r(6)-.3)*.9,pts[1][1]+.22],[pts[1][0]+(r(7)-.3)*1.2,pts[1][1]+.4]],br2=[pts[3],[pts[3][0]-(r(8)-.3)*.9,pts[3][1]-.18],[pts[3][0]-(r(9)-.3)*1.1,pts[3][1]-.34]];
  g.globalAlpha=a;
  for(const p of[pts,br1,br2]){if(big)tr(p,'rgba(255,255,255,.9)',lw*2.1);tr(p,big?'#0b2d5a':'#1a4678',p===pts?lw:lw*.7)}
  g.restore();
}
function mjpSlab(g,G,s,tm,d,c,hw,dep,o){
  // o : {wob (tremblement), fis (0..1 : fissures visibles), big, bad, sink (0..1 : dalle qui coule), seed, a (opacité)}
  const dn=d-dep/2,df=d+dep/2;if(dn<.7)return;
  const f=G.f(dn),yn=G.Y(dn),yf=G.Y(df),xl=G.X(c-hw,dn),xr=G.X(c+hw,dn),xlf=G.X(c-hw,df),xrf=G.X(c+hw,df);
  let oy=o.wob?Math.sin(tm*38+o.seed)*o.wob*G.cw*f:0;
  if(o.sink){oy+=o.sink*o.sink*G.cw*f*1.3}
  const th=G.cw*.17*f;
  g.save();if(o.a!=null)g.globalAlpha=Math.max(0,o.a);g.translate(0,oy);
  // face de côté puis face avant
  const cx=(c-1);
  g.fillStyle='#3d7fb0';
  if(cx<-.01){g.beginPath();g.moveTo(xr,yn);g.lineTo(xrf,yf);g.lineTo(xrf,yf+th*(G.f(df)/f));g.lineTo(xr,yn+th);g.fill()}
  else if(cx>.01){g.beginPath();g.moveTo(xl,yn);g.lineTo(xlf,yf);g.lineTo(xlf,yf+th*(G.f(df)/f));g.lineTo(xl,yn+th);g.fill()}
  let gr=g.createLinearGradient(0,yn,0,yn+th);gr.addColorStop(0,'#78b8de');gr.addColorStop(1,'#2a6797');g.fillStyle=gr;g.fillRect(xl,yn,xr-xl,th);
  // dessus
  gr=g.createLinearGradient(0,yf,0,yn);gr.addColorStop(0,'#b6defa');gr.addColorStop(1,'#f0fbff');g.fillStyle=gr;
  g.beginPath();g.moveTo(xl,yn);g.lineTo(xr,yn);g.lineTo(xrf,yf);g.lineTo(xlf,yf);g.closePath();g.fill();
  if(o.bad&&o.tint){g.fillStyle='rgba(60,110,190,'+o.tint+')';g.fill()}
  const P=(u,v)=>{const t=(u+1)/2,xn=xl+(xr-xl)*t,xf=xlf+(xrf-xlf)*t;return[xn+(xf-xn)*v,yn+(yf-yn)*v]};
  // reflets et fines rayures de la glace
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=Math.max(1,2.2*f);g.lineCap='round';
  for(let i=0;i<2;i++){const u=-.6+mjtHash(o.seed,i)*1.2,a=P(u,.25+mjtHash(i,o.seed)*.2),b=P(u+.25,.5+mjtHash(o.seed,i+3)*.3);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(1,2.4*f);g.beginPath();g.moveTo(xl,yn);g.lineTo(xr,yn);g.lineTo(xrf,yf);g.stroke();
  g.strokeStyle='rgba(30,80,130,.55)';g.lineWidth=Math.max(1,1.5*f);g.beginPath();g.moveTo(xlf,yf);g.lineTo(xl,yn);g.stroke();
  // fissures (dalle fragile) ou simple rayure (dalle solide : leurre pour les adultes)
  if(o.bad&&o.fis>0)mjpCrack(g,P,o.seed,o.big,o.fis,f);
  else if(!o.big&&!o.bad){g.save();g.globalAlpha=.3;g.strokeStyle='#1a4678';g.lineWidth=Math.max(1,1.1*f);const a=P(-.3+mjtHash(o.seed,9)*.6,.2),b=P(-.1+mjtHash(o.seed,8)*.6,.55);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.restore()}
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
  // reflet dans l'eau
  g.fillStyle='rgba(255,210,120,'+(.18*bl)+')';g.beginPath();g.ellipse(x,y+G.cw*.04*f,G.cw*.05*f,G.cw*.18*f,0,0,6.283);g.fill();
}
function mjpDraw(g,s,W,H,tm){
  const G=mjpGeo(W,H),cam=s.cam,easy=s.easy;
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
  const rowVis=s.hop?s.hop.fr+(s.hop.tr-s.hop.fr)*Math.min(1,s.hop.t/s.hop.dur):s.r,rSan=s.fall?s.r:Math.round(rowVis);
  const rMax=Math.min(s.N,Math.floor(cam)+14),rMin=Math.max(0,Math.floor(cam)-2);
  let santaDone=false;
  const drawSanta=()=>{
    santaDone=true;
    const p=s.hop?Math.min(1,s.hop.t/s.hop.dur):0,sc=s.hop?s.hop.fc+(s.hop.tc-s.hop.fc)*p:s.c,sr=s.hop?s.hop.fr+(s.hop.tr-s.hop.fr)*p:s.r;
    const d=sr-cam+MJP_D0,dy=d-.2,f=G.f(d),x=G.X(sc,dy),y=G.Y(dy);   // pieds sur la moitié avant de la dalle : la dalle devant reste visible
    let lift=s.hop?Math.sin(p*Math.PI)*G.cw*.5*f:0,key='B11_santa_dos',flip=false,alpha=1,sink=0,rot=0;
    if(s.fall){
      const F=s.fall,k=Math.max(0,(F.t-.16)/(F.dur-.16));
      key=Math.floor(s.t*6)%2?'B11_santa_etourdi1':'B11_santa_etourdi2';
      sink=k<.5?0:(k-.5)*2;lift=k<.5?-Math.sin(k*Math.PI)*G.cw*.1*f*0:0;alpha=1-Math.max(0,(k-.45)*1.8);
      if(F.t<.16)lift=Math.sin(F.t/.16*Math.PI)*G.cw*.06*f;
      // éclaboussure
      if(F.t>.16){const q=(F.t-.16)/.7;if(q<1){g.save();g.strokeStyle='rgba(220,240,255,'+(1-q)+')';g.lineWidth=Math.max(2,5*f*(1-q));for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y+G.cw*.03*f,G.cw*(.12+q*.45+i*.12)*f,G.cw*(.03+q*.12+i*.03)*f,0,0,6.283);g.stroke()}
        g.fillStyle='rgba(235,247,255,'+(1-q)+')';for(let i=0;i<10;i++){const a=i*.63,rr=G.cw*f*(.1+q*.38),h=Math.sin(Math.min(1,q*1.6)*Math.PI)*G.cw*.5*f*(.4+mjtHash(i,3)*.6);g.beginPath();g.arc(x+Math.cos(a)*rr,y-h*Math.abs(Math.sin(a*1.7)),Math.max(1.5,4*f),0,6.283);g.fill()}g.restore()}}
    }else if(s.hop){if(s.hop.tc!==s.hop.fc){key='B11_santa_droite';flip=s.hop.tc<s.hop.fc}else key='B11_santa_saut'}
    else if(s.fin||s.done==='win')key='B11_santa_content';
    g.fillStyle='rgba(10,30,70,.35)';g.beginPath();g.ellipse(x,y,G.cw*.2*f*(1-lift/(G.cw*f)*.5),G.cw*.05*f,0,0,6.283);g.fill();
    let h=G.cw*.62*f;if(s.pop>0)h*=1+Math.sin((1-s.pop/.4)*Math.PI)*.12;
    g.save();g.beginPath();g.rect(0,0,W,y+(sink?G.cw*.04*f:H));g.clip();
    mjtSpr(g,key,x,y-lift+sink*G.cw*.5*f,h,flip,alpha);g.restore();
  };
  for(let r=rMax;r>=rMin;r--){
    const R=s.rows[r],d=r-cam+MJP_D0;if(d<.8)continue;
    const f=G.f(d);
    if(R.t==='ice'){
      if(r%2===0){mjpLamp(g,G,tm,d,-.52,r);mjpLamp(g,G,tm,d,2.52,r+1)}
      const dist=r-s.r;
      for(let c=0;c<3;c++){
        const sl=R.sl[c];
        if(sl.gone&&sl.br>1.1)continue;
        let fis=0,wob=0,tint=0;
        if(sl.bad){
          if(easy){if(dist>=1&&dist<=3){fis=1;wob=.012*(dist===1?1.6:1);tint=.22}}
          else if(dist===1){fis=.5+.12*Math.sin(tm*4);wob=.0035;tint=.06}
        }
        const o={bad:sl.bad,fis,wob,tint,big:easy,seed:sl.seed,a:1};
        if(sl.gone){o.sink=Math.min(1,sl.br/1.0);o.a=1-sl.br/1.1;o.wob=0;o.fis=Math.max(fis,.9)}
        else if(sl.back<1){o.a=sl.back;o.sink=0}
        mjpSlab(g,G,s,tm,d,c,.44,.8,o);
        if(sl.gone&&sl.br<.9){ // anneau sur l'eau là où la dalle a coulé
          const x=G.X(c,d),y=G.Y(d),q=sl.br/.9;g.strokeStyle='rgba(210,235,255,'+(.7*(1-q))+')';g.lineWidth=Math.max(1.5,3*f);g.beginPath();g.ellipse(x,y+G.cw*.04*f,G.cw*(.25+q*.4)*f,G.cw*(.07+q*.1)*f,0,0,6.283);g.stroke()}
      }
    }else{
      // plateformes de départ et d'arrivée : grande dalle
      const dep=1.5,o={seed:r*7+3,a:1,big:true};
      mjpSlab(g,G,s,tm,d,1,1.62,dep,o);
      mjpLamp(g,G,tm,d,-.42,r+20);mjpLamp(g,G,tm,d,2.42,r+21);
      if(R.t==='start')mjtSpr(g,'B16_panneau',G.X(-.05,d+.2),G.Y(d+.2),G.cw*.75*G.f(d+.2),false);
      else{
        const dd=d+.35,ff=G.f(dd),gx=G.X(1,dd),gy=G.Y(dd)-G.cw*.35*ff,gl=G.cw*1.5*ff;
        const gr=g.createRadialGradient(gx,gy,0,gx,gy,gl);gr.addColorStop(0,'rgba(255,225,140,.7)');gr.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=gr;g.beginPath();g.arc(gx,gy,gl,0,6.283);g.fill();
        mjtSpr(g,'B16_igloo',gx,G.Y(dd),G.cw*1.05*ff,false);
      }
    }
    if(r===rSan)drawSanta();
  }
  if(!santaDone)drawSanta();
  // flèches « touche ici » sur les 3 dalles de la rangée suivante (Alix : toute la partie ; adultes : les 3 premiers sauts)
  if((easy||s.best<3)&&!s.fall&&!s.fin&&!s.hop&&s.r<s.N){
    const nr=s.rows[s.r+1],dA=s.r+1-cam+MJP_D0,fA=G.f(dA),bob=Math.sin(tm*6)*G.cw*.04*fA;
    for(let c=0;c<3;c++){
      if(nr.t==='ice'&&nr.sl[c].gone)continue;
      if(nr.t==='end'&&c!==1)continue;
      const ax=G.X(c,dA),ay=G.Y(dA)-G.cw*.2*fA+bob,sz=G.cw*.13*fA;
      g.save();g.lineJoin='round';g.lineWidth=Math.max(3,sz*.28);g.strokeStyle='#0a2250';g.fillStyle='#ffe48a';
      g.beginPath();g.moveTo(ax-sz*.55,ay-sz*1.1);g.lineTo(ax+sz*.55,ay-sz*1.1);g.lineTo(ax+sz*.55,ay-sz*.4);g.lineTo(ax+sz*1.0,ay-sz*.4);g.lineTo(ax,ay+sz*.5);g.lineTo(ax-sz*1.0,ay-sz*.4);g.lineTo(ax-sz*.55,ay-sz*.4);g.closePath();g.stroke();g.fill();g.restore();
    }
  }
  // étincelles de la victoire
  if(s.fin){const q=s.fin.t;g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const a=i*2.399+q*1.3,rr=H*(.1+((q*.55+i*.137)%1)*.55);g.globalAlpha=Math.max(0,1-((q*.55+i*.137)%1));g.fillStyle=i%2?'#ffe48a':'#ffffff';g.beginPath();g.arc(W/2+Math.cos(a)*rr*1.3,H*.45-Math.abs(Math.sin(a))*rr*.8,Math.max(2,H*.007),0,6.283);g.fill()}g.restore()}
  // avertissement : la dalle craque (adultes qui ne bougent pas)
  if(s.warned&&!s.fall&&!s.easy){g.save();g.globalAlpha=.65+.35*Math.sin(tm*14);g.textAlign='center';g.textBaseline='middle';g.font=`italic 900 ${H*.07}px Georgia,serif`;g.lineWidth=H*.012;g.strokeStyle='#5a0f0f';const m='La glace craque ! Saute !';g.strokeText(m,W/2,H*.42);g.fillStyle='#ffd0c0';g.fillText(m,W/2,H*.42);g.restore()}
  // consignes
  const hint=s.best<2&&s.t<12?'Touche la dalle où tu veux sauter !':(easy&&s.best<3&&s.t<20?'Évite les dalles fissurées !':'');
  if(hint&&!s.fall){g.save();g.globalAlpha=.75+.25*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.05}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a2250';g.strokeText(hint,W/2,H*.12);g.fillStyle='#fff';g.fillText(hint,W/2,H*.12);g.restore()}
}
function mjPont(me){
  const alix=PLAYERS[me].name==='Alix';
  return mjRunner(me,{
    son:{saut:[['whoosh_swipe',1.3,.25]],pose:[['step_snow',1.3,.5]],craque:[['ice_crack',1,.9]],warn:[['ice_crack',.8,.7]],chute:[['ob_break',.9,.7],['snowball_hit2',.7,.7,.05]],bump:[['hit_crate',1.2,.3]],reforme:[['glimmer',1.3,.4]],fin:[['fireworks',1,.7],['hohoho',1,.8]]},
    nouveau:mjpNew,maj:mjpUpdate,dessin:mjpDraw,hud:mjtHud,
    tap:(s,fx,fy,W,H)=>mjpTap(s,fx,fy,W,H),clavier:(s,k)=>mjpKey(s,k),
    evenement:(e,s,fx,cv)=>{if(e.k==='chute'){cv.style.transform='translate('+(Math.random()*12-6)+'px,'+(Math.random()*8-4)+'px)'}},
    intro:['Le pont de glace !','Touche la dalle où tu veux sauter','Évite les dalles fissurées : elles cassent !']
  });
}
