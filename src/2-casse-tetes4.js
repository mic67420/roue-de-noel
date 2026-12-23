/* ============ CASSE-TÊTE 4 : « Le laser » (v3.205, adultes seulement pour l'instant) ============
   Plateau Gemini futuriste (assets/casse-tetes/c4_ferme.jpg = coffre fermé, c4_ouvert.jpg = coffre ouvert, 1344×756) :
   un émetteur laser à gauche, un coffre-fort à récepteur optique à droite, une grille 8×5 au milieu.
   Règles : des MIROIRS (on les TOUCHE : ils tournent d'un quart de tour, « / » ↔ « \ »), des MURS (le rayon s'arrête), des CRISTAUX
   (le rayon doit les traverser pour les allumer, ils ne dévient rien). Il faut allumer tous les cristaux ET envoyer le rayon dans le récepteur du coffre.
   Chaque partie : un trajet de rayon tiré au hasard (jamais deux fois le même), miroirs-leurres, murs ; toujours résoluble (la solution est cherchée à la fin du chrono et rejouée). */
const MZ4={C:8,R:5,GX:404,GY:210,CS:67,SX:28,SY:30,SW:1288,SH:696,EY:2,LX:350,RX:995,SAFEX:1150,SAFEY:378,D:90};
const MZ4_V=[[1,0],[0,1],[-1,0],[0,-1]];   // 0 = est, 1 = sud, 2 = ouest, 3 = nord
function mz4Dir(dx,dy){return MZ4_V.findIndex(v=>v[0]===dx&&v[1]===dy)}
function mz4Refl(d,o){const dx=MZ4_V[d][0],dy=MZ4_V[d][1];return o?mz4Dir(dy,dx):mz4Dir(-dy,-dx)}   // o = 0 : miroir « / », 1 : miroir « \ »
/* le rayon : liste de points (en cases), cristaux traversés, miroirs touchés, comment il finit */
function mz4Trace(s,or){
  const C=MZ4.C,R=MZ4.R,EY=MZ4.EY,pts=[{x:(MZ4.LX-MZ4.GX)/MZ4.CS,y:EY+.5}],lit=new Array(C*R).fill(false),hits=[];
  let x=0,y=EY,d=0,end='out',n=0;
  while(n++<260){
    if(x<0||y<0||x>=C||y>=R){
      if(x>=C&&y===EY&&d===0){end='ok';pts.push({x:(MZ4.RX-MZ4.GX)/MZ4.CS,y:EY+.5})}
      else pts.push({x:Math.max(0,Math.min(C,x+.5-MZ4_V[d][0]*.5)),y:Math.max(0,Math.min(R,y+.5-MZ4_V[d][1]*.5))});   // le rayon quitte la grille par un autre côté
      break;
    }
    const i=y*C+x,k=s.k[i];
    if(k===1){end='wall';pts.push({x:x+.5-MZ4_V[d][0]*.5,y:y+.5-MZ4_V[d][1]*.5});break}
    if(k===3)lit[i]=true;
    if(k===2){pts.push({x:x+.5,y:y+.5});hits.push(i);d=mz4Refl(d,or(i))}
    x+=MZ4_V[d][0];y+=MZ4_V[d][1];
  }
  return{pts,lit,hits,end};
}
function mz4Orient(s){return i=>s.rot[i]&1}
function mz4Solved(s){
  const t=s.tr||mz4Trace(s,mz4Orient(s));if(t.end!=='ok')return false;
  for(let i=0;i<s.N;i++)if(s.k[i]===3&&!t.lit[i])return false;return true;
}
/* génération : une marche aléatoire de la lumière (tout droit ou virage sur un miroir) qui part de l'émetteur et sort exactement par le récepteur */
function mz4Gen(opt){
  const C=MZ4.C,R=MZ4.R,EY=MZ4.EY,n=C*R;
  for(let att=0;att<40000;att++){
    const vis=new Array(n).fill(0),pidx=new Array(n).fill(-1),path=[];   // vis : 1 horizontal, 2 vertical, 3 virage, 4 croisement
    let x=0,y=EY,d=0,turns=0,ok=true,st=0;
    while(true){
      if(x<0||y<0||x>=C||y>=R){ok=(x>=C&&y===EY&&d===0);break}
      if(++st>44){ok=false;break}
      const i=y*C+x;let nd=d;
      if(Math.random()<opt.pt){
        if(vis[i]){ok=false;break}
        nd=(d+(Math.random()<.5?1:3))&3;turns++;vis[i]=3;pidx[i]=path.length;path.push({i,x,y,di:d,dout:nd,turn:true,cross:false});
      }else{
        const ax=(d&1)?2:1;
        if(vis[i]===3||vis[i]===4||vis[i]===ax){ok=false;break}
        if(vis[i]){vis[i]=4;path[pidx[i]].cross=true;path.push({i,x,y,di:d,dout:d,turn:false,cross:true})}
        else{vis[i]=ax;pidx[i]=path.length;path.push({i,x,y,di:d,dout:d,turn:false,cross:false})}
      }
      d=nd;x+=MZ4_V[d][0];y+=MZ4_V[d][1];
    }
    if(!ok||turns<opt.minT||turns>opt.maxT||path.length<opt.minL)continue;
    const k=new Array(n).fill(0),sol=new Array(n).fill(0);
    for(const p of path)if(p.turn){k[p.i]=2;sol[p.i]=mz4Refl(p.di,0)===p.dout?0:1}
    const cand=path.filter(p=>!p.turn&&!p.cross&&p.i!==EY*C&&p.i!==EY*C+C-1);
    for(let a=cand.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[cand[a],cand[b]]=[cand[b],cand[a]]}
    if(cand.length<opt.cry)continue;
    for(const p of cand.slice(0,opt.cry))k[p.i]=3;
    const libres=[];for(let i=0;i<n;i++)if(!vis[i])libres.push(i);
    for(let a=libres.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[libres[a],libres[b]]=[libres[b],libres[a]]}
    const nd=Math.min(opt.decoy,libres.length),nw=Math.min(opt.wall,libres.length-nd);
    libres.slice(0,nd).forEach(i=>{k[i]=2;sol[i]=Math.random()<.5?0:1});
    libres.slice(nd,nd+nw).forEach(i=>{k[i]=1});
    return{k,sol,path,turns};
  }
  return null;
}
/* solution depuis l'état actuel : on suit le rayon en essayant les 2 orientations de chaque miroir touché, on garde le chemin qui allume tout et ressort par le coffre avec le MOINS de quarts de tour */
function mz4Solve(s){
  const C=MZ4.C,R=MZ4.R,EY=MZ4.EY,as=new Int8Array(s.N).fill(-1),idx={};let nc=0;
  for(let i=0;i<s.N;i++)if(s.k[i]===3)idx[i]=nc++;
  const tout=(1<<nc)-1;let best=null,bestN=99;const ordre=[];
  const rec=(x,y,d,lit,cost,steps)=>{
    for(;steps<260;steps++){
      if(cost>=bestN)return;
      if(x<0||y<0||x>=C||y>=R){if(x>=C&&y===EY&&d===0&&lit===tout){bestN=cost;best=ordre.slice()}return}
      const i=y*C+x,k=s.k[i];
      if(k===1)return;
      if(k===3)lit|=1<<idx[i];
      if(k===2){
        if(as[i]<0){
          for(const o of[s.rot[i]&1,(s.rot[i]&1)^1]){as[i]=o;ordre.push({i,o});rec(x+MZ4_V[mz4Refl(d,o)][0],y+MZ4_V[mz4Refl(d,o)][1],mz4Refl(d,o),lit,cost+(o!==(s.rot[i]&1)?1:0),steps+1);ordre.pop();as[i]=-1}
          return;
        }
        d=mz4Refl(d,as[i]);
      }
      x+=MZ4_V[d][0];y+=MZ4_V[d][1];
    }
  };
  rec(0,EY,0,0,0,0);
  return best;
}
function mz4Plan(s){const b=mz4Solve(s);return b?b.filter(e=>e.o!==(s.rot[e.i]&1)).map(e=>({i:e.i})):[]}
function mz4Niveau(easy){
  const k=easy?.6:(typeof MJK==='function'?MJK():1);
  if(easy)return{pt:.4,minT:2,maxT:4,minL:8,cry:0,decoy:2,wall:0,wrong:1,taps:2};   // v3.234 : version d'Alix (2 ou 3 miroirs, sans cristaux ni murs, sans chrono)
  return k>=1.2?{pt:.42,minT:9,maxT:13,minL:22,cry:5,decoy:8,wall:5,wrong:.8,taps:8}:{pt:.4,minT:7,maxT:10,minL:18,cry:4,decoy:8,wall:4,wrong:.75,taps:6};
}
function mz4New(easy){
  const N=MZ4.C*MZ4.R,P=mz4Niveau(easy);let s=null;
  for(let essai=0;essai<60&&!s;essai++){
    const g=mz4Gen(P);if(!g)continue;
    const rot=new Array(N).fill(0);let nPath=0,nWrong=0;
    const surChemin=new Array(N).fill(false);g.path.forEach(p=>surChemin[p.i]=true);
    for(let i=0;i<N;i++)if(g.k[i]===2){
      let par;
      if(surChemin[i]){nPath++;const faux=Math.random()<P.wrong;par=faux?g.sol[i]^1:g.sol[i];if(faux)nWrong++}
      else par=Math.random()<.5?0:1;
      rot[i]=par+2*Math.floor(Math.random()*2);
    }
    if(nWrong<Math.min(3,nPath))continue;
    const t={easy,D:easy?99999:MZ4.D,notimer:!!easy,t:0,al:0,bip:99,ev:[],done:0,k:g.k,rot,ang:rot.slice(),sol:g.sol,path:g.path,N,turns:0,win:null,rev:null,lit:0,hl:-1,
             fx:{sp:[]},flash:0,shake:0,gb:null,cl:new Array(N).fill(false),tr:null,nlit:0,ncry:g.k.filter(v=>v===3).length};
    t.tr=mz4Trace(t,mz4Orient(t));
    t.vt=new Array(t.ncry).fill(null);t.ct={};
    for(let i=0;i<N;i++)if(g.k[i]===3&&t.tr.lit[i]){t.cl[i]=true;t.nlit++;t.ct[i]=-9}
    for(let k=0;k<t.nlit;k++)t.vt[k]=-9;
    if(mz4Solved(t))continue;
    const plan=mz4Plan(t);if(plan.length<P.taps)continue;
    t.minTaps=plan.length;s=t;
  }
  if(!s)throw new Error('mz4New : aucun départ trouvé');
  return s;
}
/* un geste sur la case i : quart de tour d'un miroir (utilisé par le toucher et par le robot de test) */
function mz4Retrace(s){
  s.tr=mz4Trace(s,mz4Orient(s));let n=0;
  for(let i=0;i<s.N;i++)if(s.k[i]===3){if(s.tr.lit[i]){n++;if(!s.cl[i]){s.ev.push({k:'cristal'});s.ct[i]=s.t}}s.cl[i]=s.tr.lit[i]}
  s.nlit=n;
  for(let k=0;k<s.ncry;k++){if(k<n){if(s.vt[k]==null)s.vt[k]=s.t}else s.vt[k]=null}
}
function mz4Tourne(s,i){
  if(s.done||s.rev||s.win||i<0||i>=s.N||s.k[i]!==2)return false;
  s.rot[i]++;s.turns++;s.ev.push({k:'pose'});mz4Retrace(s);
  if(mz4Solved(s)){s.win={t:0};s.flash=1;s.shake=.6;s.ev.push({k:'fin'})}
  return true;
}
function mz4Update(s,dt){
  const v=(s.rev?3.2:13)*dt;
  for(let i=0;i<s.N;i++)if(s.k[i]===2){const d=s.rot[i]-s.ang[i];if(d)s.ang[i]+=Math.sign(d)*Math.min(Math.abs(d),v)}
  mz4FxMaj(s,dt);
  if(s.done)return;
  if(s.win||(s.rev&&s.rev.fin))s.lit=Math.min(1,s.lit+dt*1.7);
  if(s.win){s.win.t+=dt;if(s.win.t>2.6)s.done='win';return}
  if(s.rev){mz4RevMaj(s,dt);return}
  s.t+=dt;if(s.t>=s.D){s.t=s.D;s.al=0;mz4Grosse(s);mz4Revele(s);return}
  mz2Alerte(s,dt);   // alerte des 15 dernières secondes : même mécanique que la guirlande
}
function mz4FxMaj(s,dt){
  if(s.gb)s.gb.t+=dt;
  s.flash=Math.max(0,s.flash-dt*2.4);s.shake=Math.max(0,s.shake-dt*1.5);
  const F=s.fx,t=s.tr,R=Math.random;
  if(t&&(t.end==='wall'||t.end==='out')&&!s.win&&s.k){   // gerbe d'étincelles là où le rayon s'arrête
    const p=t.pts[t.pts.length-1],m=t.end==='wall'?2:1;
    for(let k=0;k<m;k++){const a=R()*6.283,sp=1.4+R()*3.6;F.sp.push({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.8,age:0,life:.25+R()*.5,c:0})}
  }
  for(const p of F.sp){p.age+=dt;p.vy+=6*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  F.sp=F.sp.filter(p=>p.age<p.life);if(F.sp.length>700)F.sp.splice(0,F.sp.length-700);
}
/* temps écoulé : surcharge du laser (flash, secousse, étincelles rouges), puis la solution se joue miroir par miroir */
function mz4Grosse(s){
  const R=Math.random,F=s.fx,C=MZ4.C,Rw=MZ4.R;
  s.gb={t:0};s.flash=1.5;s.shake=2.2;s.ev.push({k:'grosse'});
  for(let k=0;k<420;k++){const a=R()*6.283,sp=3+R()*R()*16;F.sp.push({x:C/2+(R()-.5)*C*.6,y:Rw/2+(R()-.5)*Rw*.6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,age:0,life:.6+R()*1.4,c:1})}
}
function mz4Revele(s){s.rev={plan:mz4Plan(s),k:0,t:-1.7,cur:null,fin:false,ft:0}}
function mz4RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.fin){R.ft+=dt;if(R.ft>2.4)s.done='temps';return}
  if(R.t<0)return;
  if(!R.cur){
    if(R.k>=R.plan.length){R.fin=true;s.hl=-1;mz4Retrace(s);if(mz4Solved(s))s.ev.push({k:'fin'});return}
    const e=R.plan[R.k];R.cur=e;s.hl=e.i;s.rot[e.i]++;s.ev.push({k:'pose'});return;
  }
  const i=R.cur.i;
  if(Math.abs(s.rot[i]-s.ang[i])<.001){mz4Retrace(s);R.cur=null;R.k++;R.t=-.35}
}
/* ---- géométrie et gestes ---- */
function mz4Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ4.SH,(W-250*u)/MZ4.SW),ox=Math.max(0,(W-250*u-MZ4.SW*sc)/2),oy=(H-MZ4.SH*sc)/2;
  return{u,sc,ox,oy,cs:MZ4.CS*sc,x0:ox+(MZ4.GX-MZ4.SX)*sc,y0:oy+(MZ4.GY-MZ4.SY)*sc};
}
function mz4Tap(s,fx,fy,W,H){
  const G=mz4Geo(W,H),c=Math.floor((fx*W-G.x0)/G.cs),r=Math.floor((fy*H-G.y0)/G.cs);
  if(c<0||r<0||c>=MZ4.C||r>=MZ4.R)return;mz4Tourne(s,r*MZ4.C+c);
}
/* ---- dessin ---- */
function mz4Fond(s,W,H,lit){
  const cle=lit?'bgl':'bgc',G=mz4Geo(W,H);
  if(!s[cle]||s[cle].w!==W||s[cle].h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=MJ.img[lit?'c4_ouvert':'c4_ferme'];let col='#16191d';
    try{if(im&&im.naturalWidth){const t=document.createElement('canvas');t.width=4;t.height=4;const tc=t.getContext('2d');tc.drawImage(im,0,0,24,24,0,0,4,4);const d=tc.getImageData(0,0,4,4).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]}const n=d.length/4;col='rgb('+Math.round(r/n)+','+Math.round(gg/n)+','+Math.round(b/n)+')'}}catch(e){}
    c.fillStyle=col;c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,MZ4.SX,MZ4.SY,MZ4.SW,MZ4.SH,G.ox,G.oy,MZ4.SW*G.sc,MZ4.SH*G.sc);
    else{c.fillStyle='#262b31';c.fillRect(G.x0,G.y0,G.cs*MZ4.C,G.cs*MZ4.R);c.strokeStyle='#58626d';c.lineWidth=1;for(let i=0;i<=MZ4.C;i++){c.beginPath();c.moveTo(G.x0+i*G.cs,G.y0);c.lineTo(G.x0+i*G.cs,G.y0+MZ4.R*G.cs);c.stroke()}for(let j=0;j<=MZ4.R;j++){c.beginPath();c.moveTo(G.x0,G.y0+j*G.cs);c.lineTo(G.x0+MZ4.C*G.cs,G.y0+j*G.cs);c.stroke()}}
    s[cle]={w:W,h:H,cv};
  }
  return s[cle].cv;
}
function mz4Mur(g,x,y,cs,G){   // bloc de métal sombre à bords biseautés et bande de danger
  const m=cs*.07,w=cs-2*m;
  g.save();g.fillStyle='rgba(0,0,0,.45)';rrect(g,x+m+cs*.03,y+m+cs*.04,w,w,cs*.09);g.fill();
  const gr=g.createLinearGradient(x,y,x+cs,y+cs);gr.addColorStop(0,'#4a5059');gr.addColorStop(.5,'#2a2f36');gr.addColorStop(1,'#14171b');
  g.fillStyle=gr;rrect(g,x+m,y+m,w,w,cs*.09);g.fill();g.strokeStyle='rgba(150,165,185,.55)';g.lineWidth=1.6*G.sc;g.stroke();
  g.save();rrect(g,x+m+cs*.07,y+m+cs*.07,w-cs*.14,w-cs*.14,cs*.05);g.clip();
  g.fillStyle='rgba(255,170,30,.30)';for(let k=-6;k<10;k++){g.beginPath();g.moveTo(x+k*cs*.2,y+cs);g.lineTo(x+k*cs*.2+cs*.1,y+cs);g.lineTo(x+k*cs*.2+cs*1.1,y);g.lineTo(x+k*cs*.2+cs,y);g.closePath();g.fill()}
  g.restore();
  g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.4*G.sc;rrect(g,x+m+cs*.07,y+m+cs*.07,w-cs*.14,w-cs*.14,cs*.05);g.stroke();
  for(const [bx,by] of [[.2,.2],[.8,.2],[.2,.8],[.8,.8]]){g.fillStyle='#9aa4b2';g.beginPath();g.arc(x+bx*cs,y+by*cs,cs*.035,0,6.283);g.fill()}
  g.restore();
}
function mz4Cristal(g,cx,cy,r,on,tm,seed){
  const pul=.5+.5*Math.sin(tm*4+seed);
  g.save();g.translate(cx,cy);
  if(on){g.globalCompositeOperation='lighter';const hg=g.createRadialGradient(0,0,0,0,0,r*2.7);hg.addColorStop(0,'rgba(120,245,255,'+(.6+.25*pul)+')');hg.addColorStop(.45,'rgba(40,170,255,'+(.3+.12*pul)+')');hg.addColorStop(1,'rgba(0,100,255,0)');g.fillStyle=hg;g.beginPath();g.arc(0,0,r*2.7,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
  const P=[[0,-1],[.66,-.32],[.66,.42],[0,.98],[-.66,.42],[-.66,-.32]];
  const gr=g.createLinearGradient(-r*.7,-r,r*.7,r);if(on){gr.addColorStop(0,'#f2ffff');gr.addColorStop(.45,'#47e6ff');gr.addColorStop(1,'#0a74c8')}else{gr.addColorStop(0,'#36485b');gr.addColorStop(1,'#10192a')}
  g.fillStyle=gr;g.beginPath();P.forEach((p,i)=>{i?g.lineTo(p[0]*r,p[1]*r):g.moveTo(p[0]*r,p[1]*r)});g.closePath();g.fill();
  g.strokeStyle=on?'rgba(255,255,255,.55)':'rgba(120,150,185,.35)';g.lineWidth=1.2;g.beginPath();for(const p of P){g.moveTo(0,-.05*r);g.lineTo(p[0]*r,p[1]*r)}g.stroke();
  g.strokeStyle=on?'#c9fbff':'#5b7390';g.lineWidth=2;g.beginPath();P.forEach((p,i)=>{i?g.lineTo(p[0]*r,p[1]*r):g.moveTo(p[0]*r,p[1]*r)});g.closePath();g.stroke();
  g.fillStyle='rgba(255,255,255,'+(on?.75:.3)+')';g.beginPath();g.ellipse(-.26*r,-.38*r,.1*r,.24*r,.5,0,6.283);g.fill();
  if(on){g.globalCompositeOperation='lighter';g.strokeStyle='rgba(180,250,255,'+(.4+.3*pul)+')';g.lineWidth=1.6;for(let k=0;k<4;k++){const a=tm*.8+k*1.571,L=r*(1.5+.5*pul);g.beginPath();g.moveTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9);g.lineTo(Math.cos(a)*L,Math.sin(a)*L);g.stroke()}}
  g.restore();
}
function mz4Miroir(g,cx,cy,cs,ang,hit,tm,pulse,G){   // base à pivot + lame chromée ; ang = nombre de quarts de tour (animé)
  g.save();g.translate(cx,cy);
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(cs*.025,cs*.04,cs*.24,cs*.22,0,0,6.283);g.fill();
  const bg=g.createRadialGradient(-cs*.06,-cs*.07,cs*.02,0,0,cs*.24);bg.addColorStop(0,'#5a6472');bg.addColorStop(1,'#1b2026');
  g.fillStyle=bg;g.beginPath();g.arc(0,0,cs*.22,0,6.283);g.fill();g.strokeStyle='#8b97a8';g.lineWidth=1.8*G.sc;g.stroke();
  if(pulse>0){g.strokeStyle='rgba(120,235,255,'+(.25+.4*pulse)+')';g.lineWidth=2.4*G.sc;g.beginPath();g.arc(0,0,cs*(.34+.04*pulse),0,6.283);g.stroke()}
  g.rotate((ang*90-45)*Math.PI/180);
  const L=cs*.92,t=cs*.085;
  g.fillStyle='rgba(0,0,0,.35)';rrect(g,-L/2+cs*.02,-t/2+cs*.03,L,t,t/2);g.fill();
  const lg=g.createLinearGradient(0,-t/2,0,t/2);lg.addColorStop(0,'#f4fbff');lg.addColorStop(.45,'#9cc9e6');lg.addColorStop(1,'#3d6a8a');
  g.fillStyle=lg;rrect(g,-L/2,-t/2,L,t,t/2);g.fill();g.strokeStyle='rgba(20,40,60,.85)';g.lineWidth=1.2*G.sc;g.stroke();
  const sh=g.createLinearGradient(-L/2,0,L/2,0);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.35,'rgba(255,255,255,.65)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=sh;rrect(g,-L/2+t*.3,-t*.34,L-t*.6,t*.3,t*.15);g.fill();
  if(hit>0){g.globalCompositeOperation='lighter';const hg=g.createRadialGradient(0,0,0,0,0,cs*.5);hg.addColorStop(0,'rgba(190,250,255,'+(.8*hit)+')');hg.addColorStop(1,'rgba(40,180,255,0)');g.fillStyle=hg;g.beginPath();g.arc(0,0,cs*.5,0,6.283);g.fill()}
  g.restore();
  g.fillStyle='#cfd8e3';g.beginPath();g.arc(cx,cy,cs*.04,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1*G.sc;g.stroke();
}
/* les voyants du coffre : un par cristal, rouge = éteint, vert = le rayon est passé par ce cristal */
function mz4Voyants(g,s,G,tm){
  if(!s.ncry)return;
  const n=s.ncry,sc=G.sc,pas=50*sc,w=n*pas+26*sc,h=56*sc,cx=G.ox+(1150-MZ4.SX)*sc,cy=G.oy+(166-MZ4.SY)*sc;
  const tout=s.nlit>=n;
  g.save();
  g.fillStyle='rgba(6,10,24,.92)';rrect(g,cx-w/2,cy-h/2,w,h,h*.28);g.fill();
  g.strokeStyle=tout?'rgba(125,252,255,.95)':'rgba(150,170,200,.55)';g.lineWidth=2.2*sc;rrect(g,cx-w/2,cy-h/2,w,h,h*.28);g.stroke();
  for(let k=0;k<n;k++){
    const x=cx-(n-1)*pas/2+k*pas,on=k<s.nlit,r=15*sc,pu=.5+.5*Math.sin(tm*5+k);
    const age=on&&s.vt[k]!=null?s.t-s.vt[k]:9;
    g.fillStyle='#10131c';g.beginPath();g.arc(x,cy,r+4*sc,0,6.283);g.fill();
    if(on){
      g.globalCompositeOperation='lighter';
      let gr=g.createRadialGradient(x,cy,0,x,cy,r*2.6);gr.addColorStop(0,'rgba(90,255,150,.55)');gr.addColorStop(1,'rgba(90,255,150,0)');
      g.fillStyle=gr;g.beginPath();g.arc(x,cy,r*2.6,0,6.283);g.fill();
      g.globalCompositeOperation='source-over';
      gr=g.createRadialGradient(x-r*.3,cy-r*.3,0,x,cy,r);gr.addColorStop(0,'#eafff0');gr.addColorStop(.4,'#4dff8a');gr.addColorStop(1,'#0c8a3c');
      g.fillStyle=gr;g.beginPath();g.arc(x,cy,r,0,6.283);g.fill();
      if(age<.7){g.strokeStyle='rgba(180,255,210,'+(1-age/.7)+')';g.lineWidth=3*sc;g.beginPath();g.arc(x,cy,r*(1+age*2.6),0,6.283);g.stroke()}
    }else{
      const gr=g.createRadialGradient(x-r*.3,cy-r*.3,0,x,cy,r);gr.addColorStop(0,'rgba(255,150,140,'+(.55+.25*pu)+')');gr.addColorStop(.5,'rgba(215,40,40,'+(.7+.2*pu)+')');gr.addColorStop(1,'rgba(90,10,15,.95)');
      g.fillStyle=gr;g.beginPath();g.arc(x,cy,r,0,6.283);g.fill();
    }
  }
  g.restore();
}
function mz4Draw(g,s,W,H,tm){
  const G=mz4Geo(W,H),cs=G.cs,C=MZ4.C,u=G.u,t=s.tr;
  const sk=Math.max(s.shake*s.shake,s.al>0?Math.pow(s.al,2.2)*1.15:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz4Fond(s,W,H,false),0,0);
  if(!s.bgl&&s.t>.5)mz4Fond(s,W,H,true);   // l'image « coffre ouvert » est préparée à l'avance : pas d'à-coup au moment de la victoire
  if(s.lit>0){g.globalAlpha=Math.min(1,s.lit);g.drawImage(mz4Fond(s,W,H,true),0,0);g.globalAlpha=1}
  const PX=c=>G.x0+c*cs,PY=r=>G.y0+r*cs;
  mz4Voyants(g,s,G,tm);
  // murs et cristaux (sous le rayon)
  for(let i=0;i<s.N;i++){
    const x=PX(i%C),y=PY(Math.floor(i/C));
    if(s.k[i]===1)mz4Mur(g,x,y,cs,G);
    else if(s.k[i]===3)mz4Cristal(g,x+cs/2,y+cs/2,cs*.34,!!(t&&t.lit[i]),tm,i*1.7);
  }
  // le rayon : halo large, corps, cœur blanc, et « énergie » qui défile
  const pts=t.pts.map(p=>[PX(p.x),PY(p.y)]),rouge=s.gb&&s.gb.t<2.4&&!s.rev;
  const cA=rouge?'255,70,50':'60,200,255',cB=rouge?'255,170,120':'150,240,255';
  const ent=s.win?1+s.win.t*.6:1,al=s.rev&&!s.rev.fin?.9:1;
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
  const trace=()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};
  g.strokeStyle='rgba('+cA+','+.13*al+')';g.lineWidth=cs*.5*ent;trace();g.stroke();
  g.strokeStyle='rgba('+cA+','+.28*al+')';g.lineWidth=cs*.24*ent;trace();g.stroke();
  g.strokeStyle='rgba('+cB+','+.8*al+')';g.lineWidth=cs*.1;trace();g.stroke();
  g.strokeStyle='rgba(255,255,255,'+.95*al+')';g.lineWidth=cs*.036;trace();g.stroke();
  g.setLineDash([cs*.16,cs*.62]);g.lineDashOffset=-tm*cs*5.2;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=cs*.09;trace();g.stroke();g.setLineDash([]);
  // source (lentille de l'émetteur) et fin du rayon
  const sx=pts[0][0],sy=pts[0][1],pu=.5+.5*Math.sin(tm*9);
  let gr=g.createRadialGradient(sx,sy,0,sx,sy,cs*.9);gr.addColorStop(0,'rgba(255,255,255,'+(.9)+')');gr.addColorStop(.3,'rgba('+cA+','+(.55+.2*pu)+')');gr.addColorStop(1,'rgba('+cA+',0)');g.fillStyle=gr;g.beginPath();g.arc(sx,sy,cs*.9,0,6.283);g.fill();
  const e=pts[pts.length-1],er=t.end==='ok'?cs*(1.1+.5*(s.lit)+.12*pu):cs*(.34+.08*pu);
  gr=g.createRadialGradient(e[0],e[1],0,e[0],e[1],er);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.35,'rgba('+(t.end==='ok'?cA:'255,190,90')+',.6)');gr.addColorStop(1,'rgba('+(t.end==='ok'?cA:'255,120,30')+',0)');g.fillStyle=gr;g.beginPath();g.arc(e[0],e[1],er,0,6.283);g.fill();
  g.restore();
  // gros halo lumineux des cristaux traversés par le laser (dessiné PAR-DESSUS le rayon)
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<s.N;i++)if(s.k[i]===3&&t.lit[i]){
    const x=PX(i%C)+cs/2,y=PY(Math.floor(i/C))+cs/2,pu=.5+.5*Math.sin(tm*4+i*1.7),age=Math.max(0,s.t-(s.ct[i]==null?-9:s.ct[i]));
    const R=cs*(1.9+.25*pu),gr=g.createRadialGradient(x,y,0,x,y,R);
    gr.addColorStop(0,'rgba(120,235,255,.3)');gr.addColorStop(.2,'rgba(90,225,255,.55)');gr.addColorStop(.5,'rgba(40,190,255,.34)');gr.addColorStop(1,'rgba(0,100,255,0)');
    g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,6.283);g.fill();
    g.lineCap='round';
    for(let k=0;k<8;k++){const an=tm*.6+k*.7854,L=cs*(.75+.35*Math.sin(tm*3+k*2+i)+(k%2?0:.25));g.strokeStyle='rgba(200,252,255,'+(.5+.25*pu)+')';g.lineWidth=(k%2?2.2:3.4)*G.sc;g.beginPath();g.moveTo(x+Math.cos(an)*cs*.28,y+Math.sin(an)*cs*.28);g.lineTo(x+Math.cos(an)*L,y+Math.sin(an)*L);g.stroke()}
    if(age<.9){const q=age/.9;g.strokeStyle='rgba(190,252,255,'+(.95*(1-q))+')';g.lineWidth=(7*(1-q)+1.5)*G.sc;g.beginPath();g.arc(x,y,cs*(.3+1.9*q),0,6.283);g.stroke();
      g.fillStyle='rgba(180,250,255,'+(.3*(1-q))+')';g.beginPath();g.arc(x,y,cs*.6*(1-q*.4),0,6.283);g.fill()}
  }
  g.restore();
  // miroirs (sur le rayon)
  const touches={};t.hits.forEach(i=>touches[i]=1);
  const aide=s.t<9&&!s.rev&&!s.win,pul=aide?.5+.5*Math.sin(tm*5):0;
  for(let i=0;i<s.N;i++)if(s.k[i]===2){
    const x=PX(i%C),y=PY(Math.floor(i/C)),sur=i===s.hl;
    mz4Miroir(g,x+cs/2,y+cs/2,cs,s.ang[i],touches[i]?1:0,tm,sur?1:pul,G);
    if(sur){g.strokeStyle='rgba(255,240,140,.95)';g.lineWidth=4*G.sc;rrect(g,x+cs*.05,y+cs*.05,cs*.9,cs*.9,cs*.1);g.stroke()}
  }
  // victoire : le coffre s'ouvre (fondu vers l'image ouverte), lumière qui jaillit, rayons
  if(s.lit>0){
    const k=Math.min(1,s.lit),bx=G.ox+(MZ4.SAFEX-MZ4.SX)*G.sc,by=G.oy+(MZ4.SAFEY-MZ4.SY)*G.sc;
    g.globalCompositeOperation='lighter';
    const rr=cs*(1.5+1.1*k+.15*Math.sin(tm*6)),lg=g.createRadialGradient(bx,by,0,bx,by,rr);lg.addColorStop(0,'rgba(210,252,255,'+.55*k+')');lg.addColorStop(.4,'rgba(60,200,255,'+.3*k+')');lg.addColorStop(1,'rgba(0,120,255,0)');g.fillStyle=lg;g.beginPath();g.arc(bx,by,rr,0,6.283);g.fill();
    for(let r=0;r<12;r++){const an=r/12*6.283+tm*.35,L=rr*(1.1+.5*Math.sin(r*3.1+tm*2));g.strokeStyle='rgba(170,240,255,'+.18*k+')';g.lineWidth=7*G.sc;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(an)*L,by+Math.sin(an)*L);g.stroke()}
    g.globalCompositeOperation='source-over';
  }
  // étincelles
  g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const p of s.fx.sp){const k=p.age/p.life,X=PX(p.x),Y=PY(p.y),a=Math.pow(1-k,.7);g.strokeStyle=p.c?(k<.3?'rgba(255,250,225,'+a+')':k<.65?'rgba(255,170,60,'+a+')':'rgba(255,80,25,'+a+')'):(k<.4?'rgba(230,255,255,'+a+')':'rgba(70,200,255,'+a+')');g.lineWidth=(2.4*(1-k)+.6)*G.sc*1.4;g.beginPath();g.moveTo(X-p.vx*.04*cs,Y-p.vy*.04*cs);g.lineTo(X,Y);g.stroke()}
  if(s.gb&&s.gb.t<1.9){const tt=s.gb.t,kk=1-tt/1.9,cx=PX(C/2),cy=PY(MZ4.R/2),rr=cs*(1.5+7*Math.pow(tt/1.9,.55));
    const gr2=g.createRadialGradient(cx,cy,0,cx,cy,rr);gr2.addColorStop(0,'rgba(255,255,230,'+kk+')');gr2.addColorStop(.3,'rgba(255,120,60,'+kk*.75+')');gr2.addColorStop(1,'rgba(255,30,0,0)');
    g.fillStyle=gr2;g.beginPath();g.arc(cx,cy,rr,0,6.283);g.fill();
    for(let o=0;o<3;o++){const q=tt-o*.2;if(q<0||q>1.3)continue;g.strokeStyle='rgba(255,200,170,'+(.8*(1-q/1.3))+')';g.lineWidth=(9-o*2)*G.sc*(1-q/1.5);g.beginPath();g.arc(cx,cy,cs*(1+q*10),0,6.283);g.stroke()}}
  g.globalCompositeOperation='source-over';
  if(s.al>0&&!s.rev)mz2AlerteDessin(g,s,W,H,tm);
  if(s.flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(.95,s.flash*.95)+')';g.fillRect(-20,-20,W+40,H+40)}
  g.restore();
}
function mz4Hud(g,s,W,H,me,tm){
  const u=H/720;mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,s.rev?'Solution : '+Math.min(s.rev.k+(s.rev.cur?1:0),s.rev.plan.length)+'/'+s.rev.plan.length:(s.ncry?'💎 '+s.nlit+' / '+s.ncry:'Coups : '+s.turns),null,s.nlit===s.ncry?'#7dfcff':'#fff');
  const bx=(W-250*u)/2,by=H*.065;
  if(s.rev){g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  else if(s.al>0){const f=Math.floor(tm*6)%2===0;g.fillStyle=f?'rgba(210,0,0,.95)':'rgba(120,0,0,.95)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${28*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🚨 ALERTE ! Plus que '+Math.ceil(s.D-s.t)+' s',bx,by)}
  const c=mjCol(W,H);g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#7dfcff';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Ouvre le coffre ➜',c.r-105*u,399*u);
}
function mjCasse4(me){
  return mjRunner(me,{
    son:{pose:[['click',1.2,.55],['ob_metal',1.7,.18]],cristal:[['chime',1.5,.6],['glimmer',1.3,.4]],alerte:[['alarme_warning',1,1]],bip:[['ob_beep',1.1,.55]],bip2:[['ob_beep',1.6,.75]],grosse:[['explosion',.6,1],['eclair_crack',.8,1],['ob_break',.7,.8,.1],['explosion_far',.9,.8,.3]],fin:[['eclair_zap',1,.6],['ob_chest',1,.7,.25],['fireworks',1,.6,.4],['bells_hit',1.2,.4,.5]]},
    nouveau:mz4New,maj:mz4Update,dessin:mz4Draw,hud:mz4Hud,tap:mz4Tap,
    intro:PLAYERS[me]&&PLAYERS[me].name==='Alix'?['Le laser !','Touche les miroirs pour les tourner','Envoie le rayon jusqu\'au coffre !']:['Le laser !','Touche les miroirs : le rayon doit passer par chaque cristal 💎','Tous les voyants du coffre au vert, puis envoie-lui le rayon !']
  });
}
