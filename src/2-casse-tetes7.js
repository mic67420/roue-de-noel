/* ============ CASSE-TÊTE 7 : « Les tuyaux du Père Noël » (v3.215, adultes seulement) — remplace « Le poids du cadeau »
   Plateau vertical au centre de l'écran couché (6 colonnes × 8 lignes). L'eau arrive par la source en BAS et l'eau monte tout le plateau (le niveau
   monte tout seul : une case sous l'eau n'est plus constructible). Le joueur choisit une pièce de sa main (à gauche), la tourne en la retouchant,
   puis la pose sur une case libre : droit, coude, T (dérivation), croix. Il faut relier la source à la sortie du HAUT avant que l'eau ne recouvre tout.
   L'eau circule déjà dans les tuyaux reliés à la source (un bout ouvert = une fuite : le niveau monte plus vite). Un tuyau mouillé ne se touche plus.
   Chaque partie : un chemin tiré au hasard (jamais le même), pièces fixes (acier), rochers, pièces en trop dans la pioche.
   Fin du chrono : l'eau recouvre tout, puis la solution est posée pièce par pièce (règle commune des casse-têtes). */
const MZ7={C:6,R:8,DX:[0,1,0,-1],DY:[-1,0,1,0],BASE:[5,3,7,15,1],START:8,HAND:5,JV:8.5,GR:16};   // directions : 0 haut, 1 droite, 2 bas, 3 gauche ; masque : 1 haut, 2 droite, 4 bas, 8 gauche
function mz7Rot(m,r){for(let k=0;k<(r&3);k++)m=((m<<1)|(m>>3))&15;return m}
function mz7Mask(t,r){return mz7Rot(MZ7.BASE[t],r)}
function mz7Niveau(easy){
  if(easy)return{minL:8,maxL:11,fix:0,rocks:0,deco:0,up:0,D:99999};   // v3.234 : version d'Alix (chemin court, pièces simples, sans chrono)
  const k=(typeof MJK==='function'?MJK():1);
  if(k>=1.37)return{minL:14,fix:.22,rocks:9,deco:3,up:.4,D:Math.round(170/Math.pow(k,.8))};
  if(k>1.1)return{minL:13,fix:.3,rocks:8,deco:3,up:.3,D:Math.round(170/Math.pow(k,.8))};
  return{minL:11,fix:.4,rocks:6,deco:2,up:.2,D:170};
}
function mz7Shuf(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mz7Type(straight,up){
  const r=Math.random();
  if(r<1-up)return straight?0:1;
  return r<1-up*.28?2:3;
}
/* chemin au hasard de la source (bas) à la sortie (haut) : monte, ou va de côté (3 cases de côté au plus de suite), jamais en arrière */
function mz7Gen(P){
  const C=MZ7.C,R=MZ7.R;
  for(let att=0;att<500;att++){
    const sc=Math.floor(Math.random()*C),path=[{x:sc,y:R-1}],seen=new Set([(R-1)*C+sc]),mv=[];let run=0,last=-1,ok=true;
    while(path[path.length-1].y>0){
      const p=path[path.length-1],opts=[];
      for(const d of [0,1,3]){
        const nx=p.x+MZ7.DX[d],ny=p.y+MZ7.DY[d];
        if(nx<0||nx>=C||ny<0||seen.has(ny*C+nx))continue;
        if((d===1||d===3)&&last===d&&run>=2)continue;
        for(let k=0;k<(d===0?(P.maxL?6:3):2);k++)opts.push(d);
      }
      if(!opts.length){ok=false;break}
      const d=opts[Math.floor(Math.random()*opts.length)];
      if(d===0){run=0;last=0}else{run=(d===last)?run+1:1;last=d}
      mv.push(d);const q={x:p.x+MZ7.DX[d],y:p.y+MZ7.DY[d]};path.push(q);seen.add(q.y*C+q.x);
    }
    if(!ok||(path.length<P.minL&&att<480)||(P.maxL&&path.length>P.maxL&&att<480))continue;
    const sol=[];
    for(let k=0;k<path.length;k++){
      const inb=k===0?2:(mv[k-1]+2)&3,out=k===path.length-1?0:mv[k],need=(1<<inb)|(1<<out),straight=((inb+2)&3)===out,t=mz7Type(straight,P.up);
      const px=path[k].x,py=path[k].y,dedans=r=>{const m=mz7Mask(t,r);for(let d=0;d<4;d++)if(m&(1<<d)){const nx=px+MZ7.DX[d],ny=py+MZ7.DY[d];if(nx<0||ny<0||nx>=C||ny>=R)return false}return true};
      let rs=[0,1,2,3].filter(r=>(mz7Mask(t,r)&need)===need);const rd=rs.filter(dedans);if(rd.length)rs=rd;const r=rs[Math.floor(Math.random()*rs.length)];
      sol.push({i:path[k].y*C+path[k].x,t,r,need,fix:false});
    }
    return{sc,ei:sol[sol.length-1].i,sol};
  }
  const sol=[];for(let y=MZ7.R-1;y>=0;y--)sol.push({i:y*C+3,t:0,r:0,fix:y===MZ7.R-1});
  return{sc:3,ei:3,sol};
}
function mz7New(easy){
  const P=mz7Niveau(easy),C=MZ7.C,R=MZ7.R,N=C*R;let s=null;
  for(let essai=0;essai<20&&!s;essai++){
    const g=mz7Gen(P),cell=new Array(N).fill(null),rock=new Array(N).fill(false);
    for(const e of g.sol)if(e.fix)cell[e.i]={t:e.t,r:e.r,fix:true};
            const need=g.sol.filter(e=>!e.fix).map(e=>({t:e.t,r:Math.floor(Math.random()*4)}));
    const dk=easy?0:Math.ceil(need.length*.4)+2,decoys=[];
    for(let k=0;k<dk;k++){const r=Math.random();decoys.push({t:r<.22?0:r<.46?1:r<.62?2:r<.72?3:4,r:Math.floor(Math.random()*4)})}
    if(!easy)decoys.push({t:4,r:Math.floor(Math.random()*4)},{t:4,r:Math.floor(Math.random()*4)});
    const head=need.slice(0,3),rest=mz7Shuf(need.slice(3).concat(decoys)),first=mz7Shuf(head.concat(rest.splice(0,2)));
    const deck=first.concat(rest),hand=deck.splice(0,MZ7.HAND);
    s={easy:!!easy,notimer:!!easy,D:P.D,t:0,al:0,bip:99,ev:[],done:0,C,R,N,cell,rock,sol:g.sol,sx:g.sc,ei:g.ei,st:(R-1)*C+g.sc,deck,hand,sel:0,rm:false,
       mill:0,pr:0,pe:0,wa:0,wsp:0,mfin:0,wet:{},leak:0,leaks:[],win:null,rev:null,fx:[],flash:0,shake:0,fl:0,pu:new Array(N).fill(0),ex:0,rip:[],nope:0,msg:'',msgT:0,placed:0,reach:null};
    s.reach=mz7Reach(s);
    if(s.reach.ok)s=null;   // jamais déjà résolu au départ
  }
  return s;
}
function mz7Reach(s){
  const C=s.C,R=s.R,seen=new Set(),c0=s.cell[s.st];
  if(!c0||!(mz7Mask(c0.t,c0.r)&4))return{ok:false,set:seen};
  const q=[s.st];seen.add(s.st);
  while(q.length){
    const i=q.pop(),c=s.cell[i],m=mz7Mask(c.t,c.r),x=i%C,y=(i/C)|0;
    for(let d=0;d<4;d++)if(m&(1<<d)){
      const nx=x+MZ7.DX[d],ny=y+MZ7.DY[d];if(nx<0||ny<0||nx>=C||ny>=R)continue;
      const j=ny*C+nx,cj=s.cell[j];if(!cj||seen.has(j))continue;
      if(mz7Mask(cj.t,cj.r)&(1<<((d+2)&3))){seen.add(j);q.push(j)}
    }
  }
  const ce=s.cell[s.ei];
  return{ok:seen.has(s.ei)&&!!ce&&(mz7Mask(ce.t,ce.r)&1)>0,set:seen};
}
/* le niveau de l'eau (en lignes) selon le temps ; une ligne est « sous l'eau » quand l'eau en recouvre plus de la moitié */
function mz7Niv(s){return s.rev?s.fl:Math.min(s.R,s.R*Math.max(0,Math.min(1,s.t/s.D))+(s.ex||0))}
function mz7Sub(s,y){return s.fl>(s.R-1-y)+.8}
/* v3.225 : « dernière pièce de la série » = pièce mouillée qui n'alimente aucune autre pièce mouillée : la seule qu'on peut encore retirer sous l'eau */
function mz7Tip(s,i){
  if(!s.wet[i])return false;
  for(const k in s.wet){const w=s.wet[k],j=+k;if(j===i||!w)continue;
    const nx=(j%s.C)+MZ7.DX[w.e],ny=((j/s.C)|0)+MZ7.DY[w.e];if(ny*s.C+nx===i&&nx>=0&&nx<s.C&&ny>=0&&ny<s.R)return false}
  return true}
/* circulation de l'eau dans les tuyaux reliés à la source */
function mz7Flow(s,dt,vite){
  const C=s.C,R=s.R,sp=(vite?5:1.95),nouv=[];let leaks=[];
  if(!s.wet[s.st]&&(s.t>0||s.rev)){const c=s.cell[s.st];if(c&&(mz7Mask(c.t,c.r)&4))s.wet[s.st]={e:2,p:0}}
  for(const k in s.wet){
    const w=s.wet[k],i=+k,c=s.cell[i];if(!c)continue;
    if(w.p<1)w.p=Math.min(1,w.p+dt*sp);
    if(w.p<1)continue;
    const m=mz7Mask(c.t,c.r),x=i%C,y=(i/C)|0;
    for(let d=0;d<4;d++){
      if(!(m&(1<<d))||d===w.e)continue;
      const nx=x+MZ7.DX[d],ny=y+MZ7.DY[d];
      if(nx<0||ny<0||nx>=C||ny>=R){if(!(i===s.ei&&d===0))leaks.push({i,d});continue}
      const j=ny*C+nx,cj=s.cell[j];
      if(cj&&(mz7Mask(cj.t,cj.r)&(1<<((d+2)&3)))){if(!s.wet[j])nouv.push([j,(d+2)&3])}
      else leaks.push({i,d});
    }
  }
  for(const [j,e] of nouv)if(!s.wet[j])s.wet[j]={e,p:0};
  s.leaks=leaks;s.leak=leaks.length;
}
function mz7Fx(s,dt){
  const R=Math.random;
  s.flash=Math.max(0,s.flash-dt*2.4);s.shake=Math.max(0,s.shake-dt*1.5);s.nope=Math.max(0,s.nope-dt*3);s.msgT=Math.max(0,s.msgT-dt);
  for(let i=0;i<s.N;i++)if(s.pu[i]>0)s.pu[i]=Math.max(0,s.pu[i]-dt*3.2);
  /* v3.230 : jets sous pression. Chaque bout ouvert d'un tuyau mouillé (coude, T, croix : chaque branche) crache un jet de gouttes, avec gravité, frottement de l'air,
     rebonds sur les parois du plateau et sur les tuyaux ; une goutte qui retombe dans l'eau ajoute au niveau et éclabousse. */
  if(!s.rev){const nl=Math.max(1,s.leaks.length),kd=1/nl,kv=Math.pow(kd,.6);   /* v3.231 : le débit total est partagé entre les sorties ouvertes */
    for(const l of s.leaks){const n=140*kd*dt,ci=l.i%s.C,ri=(l.i/s.C)|0;
    for(let k=0;k<(n|0)+(R()<n%1?1:0);k++){const sp=MZ7.JV*kv*(.85+R()*.3),a=(R()-.5)*.26,dx=MZ7.DX[l.d],dy=MZ7.DY[l.d];
      const ux=dx*Math.cos(a)-dy*Math.sin(a),uy=dx*Math.sin(a)+dy*Math.cos(a);
      s.fx.push({x:ci+.5+dx*.46+(R()-.5)*.08*Math.abs(dy),y:ri+.5+dy*.46+(R()-.5)*.08*Math.abs(dx),vx:ux*sp,vy:uy*sp,age:0,life:2.6+R(),d:1,r:.03+R()*.035,o:l.i,n:0})}}}
  const surf=s.R-(s.rev?s.fl:mz7Niv(s)),C=s.C,Rr=s.R;
  for(const p of s.fx){p.age+=dt;p.vy+=MZ7.GR*dt;
    if(!p.d){p.x+=p.vx*dt;p.y+=p.vy*dt;continue}
    const dr=Math.max(0,1-.35*dt);p.vx*=dr;p.vy*=dr;
    const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.x<0){p.x=0;p.vx=-p.vx*.45;p.vy*=.9;p.n++}else if(p.x>C){p.x=C;p.vx=-p.vx*.45;p.vy*=.9;p.n++}
    if(p.y<0){p.y=0;p.vy=-p.vy*.4;p.vx*=.9;p.n++}
    if(p.age>.07){const ci=Math.floor(p.x),ri=Math.floor(p.y),idx=ri*C+ci;
      if(ci>=0&&ci<C&&ri>=0&&ri<Rr&&s.cell[idx]&&idx!==p.o){   // tuyau : on rebondit sur sa paroi
        const pc=Math.floor(ox),pr=Math.floor(oy);
        if(pc!==ci&&pr===ri){p.x=ox;p.vx=-p.vx*.35;p.vy*=.85}else if(pr!==ri&&pc===ci){p.y=oy;p.vy=-p.vy*.3;p.vx*=.85}else{p.x=ox;p.y=oy;p.vx=-p.vx*.3;p.vy=-p.vy*.3}
        p.n++}}
    if(p.y>=surf||p.y>=Rr){
      if(p.d===1&&p.x>=0&&p.x<=C){s.ex=Math.min(s.R,(s.ex||0)+.0001);
        if(R()<.07)s.rip.push({x:p.x,y:Math.min(surf,s.R),t:0});
        if(R()<.45)s.fx.push({x:p.x,y:Math.min(surf,s.R)-.02,vx:(R()-.5)*2.6,vy:-Math.min(5,Math.abs(p.vy)*.3)*(.4+R()*.6),age:0,life:.9,d:2,r:.02+R()*.02,o:-1,n:0})}
      p.age=99}
  }
  for(const q of s.rip)q.t+=dt;s.rip=s.rip.filter(q=>q.t<.6);
  s.fx=s.fx.filter(p=>p.age<p.life);if(s.fx.length>1100)s.fx.splice(0,s.fx.length-1100);
}
function mz7Update(s,dt){
  if(s.rb>0)s.rb=Math.max(0,s.rb-dt*5);
  mz7Fx(s,dt);
  if(s.done)return;
  if(s.win){
    s.win.t+=dt;s.t+=dt;s.fl=mz7Niv(s);mz7Flow(s,dt,true);
    const w=s.wet[s.ei],arr=!!(w&&w.p>=1&&s.reach&&s.reach.ok);
    s.arr=arr;
    {const T=arr?1/(1+.15*s.leaks.length):0;   // v3.232 : pression = 1 sans fuite ; chaque sortie ouverte la fait baisser
     if(s.pr<T)s.pr=Math.min(T,s.pr+.3*dt);else s.pr=Math.max(T,s.pr-(arr?.5:.4)*dt);
     if(s.pr>=.4&&!s.pe){s.pe=1;s.ev.push({k:'rot'})}
     if(s.mill<1&&s.pr>.4){s.mill=Math.min(1,s.mill+(s.pr-.4)*.35*dt);if(s.mill>=1){s.ev.push({k:'fin'});s.flash=.8}}}
    if(s.mill>=1){s.mfin+=dt;if(s.mfin>3.2)s.done='win';return}
    if(s.t>=s.D||mz7Niv(s)>=s.R){s.win=null;s.t=s.D;s.fl=s.R;s.al=0;mz7Grosse(s);mz7Revele(s);return}
    mz2Alerte(s,dt);return;
  }
  if(s.rev){mz7RevMaj(s,dt);return}
  s.t+=dt;s.fl=mz7Niv(s);
  if(!s.easy||(s.reach&&s.reach.ok))mz7Flow(s,dt,false);   // Alix : l'eau ne coule que quand le chemin est complet (rien ne se verrouille avant)
  if(s.reach&&s.reach.ok){s.win={t:0};s.ev.push({k:'rot'});return}
  if(s.t>=s.D||mz7Niv(s)>=s.R){s.t=s.D;s.fl=s.R;s.al=0;mz7Grosse(s);mz7Revele(s);return}
  mz2Alerte(s,dt);
}
/* temps écoulé : l'eau recouvre tout, puis se retire ; la solution est posée pièce par pièce depuis la source */
function mz7Grosse(s){
  const R=Math.random;s.flash=1.2;s.shake=2;s.ev.push({k:'grosse'});
  for(let k=0;k<160;k++)s.fx.push({x:R()*s.C,y:s.R*.4+R()*s.R*.6,vx:(R()-.5)*5,vy:-4-R()*8,age:0,life:.8+R()*1.2});
}
function mz7Plan(s){
  const plan=[];
  for(const e of s.sol){if(e.fix)continue;const c=s.cell[e.i];if(c&&c.t===e.t&&c.r===e.r)continue;plan.push({i:e.i,t:e.t,r:e.r})}
  return plan;
}
function mz7Revele(s){s.wet={};s.win=null;s.rev={plan:mz7Plan(s),k:0,t:-1.9,fin:false,ft:0,w:0};s.msg='';}
function mz7RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  s.fl=Math.max(0,s.fl-dt*s.R/1.6);
  if(R.fin){R.ft+=dt;mz7Flow(s,dt,true);if(R.ft>2.4)s.done='temps';return}
  if(R.t<0)return;
  mz7Flow(s,dt,true);
  if(R.k<R.plan.length){
    if(R.t>=.42){R.t=0;const e=R.plan[R.k++];s.cell[e.i]={t:e.t,r:e.r,fix:false};s.pu[e.i]=1;s.ev.push({k:'pose'});s.reach=mz7Reach(s)}
    return;
  }
  R.w+=dt;s.reach=mz7Reach(s);
  if(s.reach.ok||R.w>1.5){R.fin=true;if(s.reach.ok)s.ev.push({k:'fin'})}
}
/* une pièce couvre un besoin si l'une de ses rotations contient les deux ouvertures voulues (renvoie la rotation, ou -1) */
function mz7Covers(h,need){if(!h)return -1;for(let r=0;r<4;r++)if((mz7Mask(h.t,r)&need)===need)return r;return -1}
/* pioche : la main contient toujours de quoi poser la prochaine case du chemin (sinon on sort de la pioche la pièce voulue) */
function mz7Refill(s,k,pt){
  const nxt=s.sol.find(e=>!e.fix&&(!s.cell[e.i]||mz7Covers(s.cell[e.i],e.need)<0)&&!s.rock[e.i]);
  let h=null;
  if(nxt&&!s.hand.some((x,j)=>j!==k&&mz7Covers(x,nxt.need)>=0)){
    const d=s.deck.findIndex(x=>mz7Covers(x,nxt.need)>=0);
    if(d>=0)h=s.deck.splice(d,1)[0];else h={t:nxt.t,r:Math.floor(Math.random()*4)};
  }
  if(!h&&pt>=2&&!s.hand.some((x,j)=>j!==k&&x&&x.t===4))h={t:4,r:Math.floor(Math.random()*4)};   // v3.218 : un tuyau à 3 ou 4 branches = un bouchon dans la main
  s.hand[k]=h||(s.deck.length?s.deck.shift():{t:[0,0,1,1,1,2,3,4,4][Math.floor(Math.random()*9)],r:Math.floor(Math.random()*4)});
}
/* ---- géométrie et gestes ---- */
function mz7Geo(W,H){
  const u=H/720,cs=72*u,ox=(W-250*u)/2-3*cs+70*u,oy=64*u,hx=ox-152*u;   // v3.219 : plateau sur toute la hauteur
  const bh=8*cs,X0=ox+6*cs+30*u,X1=Math.min(W-258*u,X0+370*u),Yb=oy+bh-6*u,Db=oy+bh-24*u;   // v3.232 : vérin + porte blindée à droite du plateau
  const xv=X0+70*u,dl=xv+40*u,dr=Math.max(dl+60*u,X1-16*u);
  return{u,cs,ox,oy,hx,ht:88*u,hg:116*u,hy:84*u,bw:6*cs,bh,hp:k=>({x:hx,y:84*u+k*116*u}),gy:oy-.42*cs,px:X0+18*u,xv,dl,dr,Dt:Db-440*u,Db,Yb,bt:Yb-170*u,yin:Yb-22*u};
}
function mz7Btn(W,H){const G=mz7Geo(W,H),u=G.u;const c=mjCol(W,H);return{x:c.r-210*u,y:440*u,w:210*u,h:52*u}}
/* v3.227 : gros bouton rond en bas à gauche (main gauche) : il tourne de 90° la pièce tenue au doigt, sinon la pièce choisie dans la main */
function mz7Rb(W,H){const G=mz7Geo(W,H),u=G.u;const r=Math.max(40*u,Math.min(96*u,G.hx/2-14*u));return{x:G.hx/2,y:H-r-26*u,r}}
function mz7Tourne(s){
  if(s.done||s.rev)return false;
  const d=s.dg;let o=null;
  if(d&&d.from!==undefined){const c=s.cell[d.from];if(c&&!c.fix&&!s.wet[d.from])o=c}
  else if(d&&d.k!==undefined)o=s.hand[d.k];
  else{const l=s.last,c=l>=0?s.cell[l]:null;o=(c&&!c.fix&&!s.wet[l])?c:s.hand[s.sel]}   // v3.228 : on continue à tourner la dernière pièce posée tant que l'eau n'y est pas
  if(!o)return false;
  o.r=(o.r+1)&3;s.rb=1;s.ev.push({k:'rot'});if(!d||d.from!==undefined)s.reach=mz7Reach(s);return true;
}
function mz7Tap(s,fx,fy,W,H,id){
  if(s.done||s.rev)return;
  const G=mz7Geo(W,H),px=fx*W,py=fy*H,B=mz7Btn(W,H),RB=mz7Rb(W,H);
  if(Math.hypot(px-RB.x,py-RB.y)<=RB.r*1.12){mz7Tourne(s);return}
  if(px>=B.x&&px<=B.x+B.w&&py>=B.y&&py<=B.y+B.h){s.rm=!s.rm;s.ev.push({k:'rot'});return}
  for(let k=0;k<MZ7.HAND;k++){
    const {x,y}=G.hp(k);
    if(px>=x-6*G.u&&px<=x+G.ht+6*G.u&&py>=y-4*G.u&&py<=y+G.ht+4*G.u){
      if(s.hand[k]){s.sel=k;s.last=-1;s.rm=false;s.dg={k,x:px,y:py,sx:px,sy:py,mv:false,id}}
      return;
    }
  }
  const c=Math.floor((px-G.ox)/G.cs),r=Math.floor((py-G.oy)/G.cs);
  if(c<0||r<0||c>=s.C||r>=s.R)return;
  const i=r*s.C+c,cc=s.cell[i];
  if(!s.rm&&cc&&!cc.fix&&!s.wet[i]&&!s.rock[i]){s.dg={from:i,x:px,y:py,sx:px,sy:py,mv:false,id};return}   // v3.218 : une pièce posée et sèche se prend, se tourne ou se déplace
  if(!cc&&!s.rm)return;   // v3.226 : toucher une case vide du plateau ne pose rien (les pièces se glissent depuis la gauche)
  mz7Case(s,i);
}
/* glisser-déposer : on tient une pièce de la main et on la lâche sur une case ; un simple toucher la tourne de 90° */
function mz7Cible(s,W,H){
  const d=s.dg;if(!d||!d.mv)return -1;const G=mz7Geo(W,H);
  const c=Math.floor((d.x-G.ox)/G.cs),r=Math.floor((d.y-56*G.u-G.oy)/G.cs);
  return(c<0||r<0||c>=s.C||r>=s.R)?-1:r*s.C+c;
}
function mz7Drag(s,fx,fy,W,H,id){
  const d=s.dg;if(!d||(d.id!==undefined&&id!==undefined&&id!==d.id))return;const u=H/720;
  d.x=fx*W;d.y=fy*H;if(!d.mv&&Math.hypot(d.x-d.sx,d.y-d.sy)>12*u)d.mv=true;
}
function mz7Up(s,id){
  const d=s.dg;if(!d||(d.id!==undefined&&id!==undefined&&id!==d.id))return;s.dg=null;
  if(s.done||s.rev)return;
  if(d.from!==undefined){
    if(!d.mv)return;   // v3.227 : un simple toucher sur le plateau ne tourne plus rien
    const W=s.W||405,H=s.H||900;s.dg=d;const i=mz7Cible(s,W,H);s.dg=null;
    if(i<0||i===d.from)return;
    const c=s.cell[d.from];if(!c||s.wet[d.from])return;
    if(s.cell[i]||s.rock[i]||mz7Sub(s,(i/s.C)|0)){s.nope=1;s.ev.push({k:'nope'});return}
    s.cell[i]=c;s.cell[d.from]=null;s.last=i;s.pu[i]=1;s.ev.push({k:'pose'});s.reach=mz7Reach(s);return;
  }
  const h=s.hand[d.k];if(!h)return;
  if(!d.mv)return;   // v3.227 : un simple toucher choisit la pièce ; le bouton rond la tourne
  const W=s.W||1280,H=s.H||720;s.dg=d;const i=mz7Cible(s,W,H);s.dg=null;
  if(i<0)return;
  if(s.cell[i]){s.nope=1;s.ev.push({k:'nope'});return}
  s.sel=d.k;s.rm=false;mz7Case(s,i);
}
function mz7Case(s,i){
  const y=(i/s.C)|0,c=s.cell[i],non=()=>{s.nope=1;s.ev.push({k:'nope'});return false};
  if(s.rm&&c&&!c.fix&&s.wet[i]&&mz7Tip(s,i)){s.cell[i]=null;delete s.wet[i];s.pu[i]=1;s.ev.push({k:'pose'});s.reach=mz7Reach(s);return true}   // v3.225 : la dernière pièce de la série se retire même sous l'eau
  if(s.rock[i]||mz7Sub(s,y))return non();
  if(s.rm){if(c&&!c.fix&&!s.wet[i]){s.cell[i]=null;s.pu[i]=1;s.ev.push({k:'pose'});s.reach=mz7Reach(s);return true}return non()}
  if(!c){
    const h=s.hand[s.sel];if(!h)return non();
    s.cell[i]={t:h.t,r:h.r,fix:false};s.pu[i]=1;s.placed++;s.last=i;
    mz7Refill(s,s.sel,h.t);
    s.ev.push({k:'pose'});s.reach=mz7Reach(s);return true;
  }
  return non();   // v3.227 : plus de rotation sur le plateau
}
/* ---- dessin ---- */
const MZ7_COL={cuivre:['#5a2f10','#c97d36','#f6c27a'],acier:['#1c2733','#7d90a3','#d4e0ea']};
function mz7Pipe(g,x,y,cs,mask,fix,glow){
  const cx=x+cs/2,cy=y+cs/2,tw=cs*.34,col=fix?MZ7_COL.acier:MZ7_COL.cuivre;
  const seg=(w,st)=>{g.strokeStyle=st;g.lineWidth=w;g.beginPath();for(let d=0;d<4;d++)if(mask&(1<<d)){g.moveTo(cx,cy);g.lineTo(cx+MZ7.DX[d]*cs/2,cy+MZ7.DY[d]*cs/2)}g.stroke()};
  g.lineCap='butt';
  seg(tw+cs*.1,'#0b0f14');seg(tw,col[1]);
  g.save();g.translate(-tw*.16,-tw*.16);seg(tw*.26,col[2]);g.restore();
  const hub=mask===5||mask===10?0:1,cap=mask===1||mask===2||mask===4||mask===8;
  if(hub){g.fillStyle='#0b0f14';g.beginPath();g.arc(cx,cy,tw*.78,0,6.283);g.fill();g.fillStyle=col[1];g.beginPath();g.arc(cx,cy,tw*.62,0,6.283);g.fill();g.fillStyle=col[2];g.beginPath();g.arc(cx-tw*.16,cy-tw*.16,tw*.2,0,6.283);g.fill()}
  if(cap){g.fillStyle='#0b0f14';g.beginPath();g.arc(cx,cy,tw*.98,0,6.283);g.fill();g.fillStyle=col[1];g.beginPath();g.arc(cx,cy,tw*.86,0,6.283);g.fill();g.strokeStyle=col[0];g.lineWidth=tw*.16;g.beginPath();g.arc(cx,cy,tw*.62,0,6.283);g.stroke();g.fillStyle=col[2];g.beginPath();g.arc(cx-tw*.2,cy-tw*.2,tw*.24,0,6.283);g.fill()}
  const fw=tw*1.5,fh=cs*.085;
  for(let d=0;d<4;d++)if(mask&(1<<d)){
    const ex=cx+MZ7.DX[d]*(cs/2-fh/2-cs*.012),ey=cy+MZ7.DY[d]*(cs/2-fh/2-cs*.012),hz=d&1?[fh,fw]:[fw,fh];
    g.fillStyle='#0b0f14';g.fillRect(ex-hz[0]/2-1,ey-hz[1]/2-1,hz[0]+2,hz[1]+2);g.fillStyle=col[0];g.fillRect(ex-hz[0]/2,ey-hz[1]/2,hz[0],hz[1]);
    g.fillStyle=col[1];g.fillRect(ex-hz[0]/2+1,ey-hz[1]/2+1,hz[0]-2,hz[1]*.45);
  }
  if(fix){g.fillStyle='#e9f1f7';for(const [bx,by] of [[-1,-1],[1,-1],[-1,1],[1,1]]){g.beginPath();g.arc(cx+bx*cs*.3,cy+by*cs*.3,cs*.025,0,6.283);g.fill()}}
}
function mz7Wet(g,x,y,cs,mask,e,p){
  const cx=x+cs/2,cy=y+cs/2,ww=cs*.2,ex=cx+MZ7.DX[e]*cs/2,ey=cy+MZ7.DY[e]*cs/2;
  g.lineCap='butt';
  const line=(ax,ay,bx,by,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()};
  for(const [w,c] of [[ww,'#2aa1e8'],[ww*.45,'#9fe3ff']]){
    if(p<.5){const q=p*2;line(ex,ey,ex+(cx-ex)*q,ey+(cy-ey)*q,w,c)}
    else{
      line(ex,ey,cx,cy,w,c);const q=(p-.5)*2;
      for(let d=0;d<4;d++)if((mask&(1<<d))&&d!==e)line(cx,cy,cx+MZ7.DX[d]*cs/2*q,cy+MZ7.DY[d]*cs/2*q,w,c);
    }
  }
  if(p>=.5){g.fillStyle='#2aa1e8';g.beginPath();g.arc(cx,cy,ww*.52,0,6.283);g.fill()}
}
function mz7Rock(g,x,y,cs,i){
  const cx=x+cs/2,cy=y+cs*.56,r=cs*.4;g.save();
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(cx,cy+r*.62,r*1.05,r*.3,0,0,6.283);g.fill();
  g.beginPath();const n=9;for(let k=0;k<=n;k++){const a=k/n*6.283,w=1+.18*Math.sin(i*3.1+k*2.3)+.1*Math.cos(i+k*1.7);const px=cx+Math.cos(a)*r*w*1.08,py=cy+Math.sin(a)*r*w*.78;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
  const gr=g.createLinearGradient(cx-r,cy-r,cx+r,cy+r);gr.addColorStop(0,'#9aa7b3');gr.addColorStop(1,'#46515c');g.fillStyle=gr;g.fill();g.strokeStyle='#1b2229';g.lineWidth=cs*.03;g.stroke();
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(cx-r*.1,cy-r*.45,r*.62,r*.22,-.1,0,6.283);g.fill();g.restore();
}
function mz7Fond(s,W,H){
  if(s.bg&&s.bg.width===W&&s.bg.height===H)return s.bg;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),G=mz7Geo(W,H),cs=G.cs,u=G.u;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0e2236');gr.addColorStop(1,'#071522');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(120,170,210,.06)';g.lineWidth=1;
  for(let y=0;y<H;y+=44*u){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  for(let r=0,y=0;y<H;y+=44*u,r++)for(let x=(r%2)*60*u;x<W;x+=120*u){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+44*u);g.stroke()}
  // tuyau d'arrivée (bas) et de sortie (haut)
  const sx=G.ox+(s.sx+.5)*cs,ex=G.ox+((s.ei%s.C)+.5)*cs,by=G.oy+G.bh;
  const tube=(x,y0,y1)=>{g.fillStyle='#0b0f14';g.fillRect(x-cs*.22,y0,cs*.44,y1-y0);g.fillStyle=MZ7_COL.cuivre[1];g.fillRect(x-cs*.17,y0,cs*.34,y1-y0);g.fillStyle=MZ7_COL.cuivre[2];g.fillRect(x-cs*.1,y0,cs*.07,y1-y0)};
  tube(sx,by-2,Math.min(H,by+cs*.78));g.fillStyle='#2aa1e8';g.fillRect(sx-cs*.11,by-2,cs*.22,cs*.78);
  g.fillStyle='#b3261e';g.beginPath();g.arc(sx+cs*.38,by+cs*.34,cs*.2,0,6.283);g.fill();g.strokeStyle='#4a0f0c';g.lineWidth=cs*.04;g.stroke();g.fillStyle='#e9e1d8';g.fillRect(sx+cs*.38-cs*.03,by+cs*.34-cs*.18,cs*.06,cs*.36);g.fillRect(sx+cs*.2,by+cs*.34-cs*.03,cs*.36,cs*.06);
  {const gy=G.gy,px=G.px,c=MZ7_COL.cuivre,yI=G.yin,xb=G.xv-27*u;
   tube(ex,gy,G.oy+2);tube(px,gy,yI);
   g.fillStyle='#0b0f14';g.fillRect(ex,gy-cs*.22,px-ex,cs*.44);g.fillStyle=c[1];g.fillRect(ex,gy-cs*.17,px-ex,cs*.34);g.fillStyle=c[2];g.fillRect(ex,gy-cs*.12,px-ex,cs*.06);
   g.fillStyle='#0b0f14';g.fillRect(px,yI-cs*.22,xb-px,cs*.44);g.fillStyle=c[1];g.fillRect(px,yI-cs*.17,xb-px,cs*.34);g.fillStyle=c[2];g.fillRect(px,yI-cs*.12,xb-px,cs*.06);
   for(const [x,y] of [[ex,gy],[px,gy],[px,yI]]){g.fillStyle='#0b0f14';g.beginPath();g.arc(x,y,cs*.27,0,6.283);g.fill();g.fillStyle=c[1];g.beginPath();g.arc(x,y,cs*.21,0,6.283);g.fill();g.fillStyle=c[2];g.beginPath();g.arc(x-cs*.06,y-cs*.06,cs*.07,0,6.283);g.fill()}}
  // cadre et grille
  const fr=g.createLinearGradient(G.ox,G.oy,G.ox+G.bw,G.oy+G.bh);fr.addColorStop(0,'#4d5d6c');fr.addColorStop(1,'#26323d');
  g.fillStyle='#05090e';rrect(g,G.ox-16*u,G.oy-16*u,G.bw+32*u,G.bh+32*u,14*u);g.fill();g.fillStyle=fr;rrect(g,G.ox-12*u,G.oy-12*u,G.bw+24*u,G.bh+24*u,12*u);g.fill();
  g.fillStyle='#0f1a25';g.fillRect(G.ox,G.oy,G.bw,G.bh);
  for(let r=0;r<s.R;r++)for(let c=0;c<s.C;c++){g.fillStyle=(r+c)&1?'#14202d':'#112030';g.fillRect(G.ox+c*cs,G.oy+r*cs,cs,cs)}
  g.strokeStyle='rgba(120,170,210,.1)';g.lineWidth=1;for(let c=0;c<=s.C;c++){g.beginPath();g.moveTo(G.ox+c*cs,G.oy);g.lineTo(G.ox+c*cs,G.oy+G.bh);g.stroke()}for(let r=0;r<=s.R;r++){g.beginPath();g.moveTo(G.ox,G.oy+r*cs);g.lineTo(G.ox+G.bw,G.oy+r*cs);g.stroke()}
  g.fillStyle='#cfd8e0';for(const [px,py] of [[-6,-6],[G.bw+6,-6],[-6,G.bh+6],[G.bw+6,G.bh+6]]){g.beginPath();g.arc(G.ox+px*u,G.oy+py*u,3.4*u,0,6.283);g.fill()}
  // panneau de la main
  g.fillStyle='rgba(8,16,26,.8)';rrect(g,G.hx-22*u,G.hy-36*u,G.ht+44*u,5*G.hg+8*u,16*u);g.fill();
  g.fillStyle='#9fc4e6';g.font=`bold ${19*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('PIÈCES',G.hx+G.ht/2,G.hy-17*u);
  s.bg=cv;return cv;
}
/* v3.232 : le vérin hydraulique. L'eau arrive en haut du plateau, descend dans un gros tuyau jusqu'au vérin ; la PRESSION monte (manomètre) :
   chaque sortie non colmatée la fait baisser. Au-dessus de la moitié de pression le piston pousse et soulève une énorme porte blindée. */
function mz7Verin(g,s,G,tm){
  const u=G.u,cs=G.cs,ex=G.ox+((s.ei%s.C)+.5)*cs,gy=G.gy,px=G.px,xv=G.xv,Yb=G.Yb,yI=G.yin,bt=G.bt;
  const dl=G.dl,dr=G.dr,Dt=G.Dt,Db=G.Db,dh=Db-Dt,dw=dr-dl,dcx=(dl+dr)/2;
  const w=s.wet[s.ei],arr=!!(w&&w.p>=1&&s.reach&&s.reach.ok),m=s.mill||0,pr=s.pr||0,ext=m*dh*.92,sat=pr>=.4;
  // eau dans le gros tuyau
  if(arr&&!s.rev){
    g.save();g.lineCap='butt';g.lineJoin='round';g.setLineDash([14*u,10*u]);g.lineDashOffset=-tm*70*u;
    for(const [w2,c] of [[cs*.2,'#2aa1e8'],[cs*.08,'#bdeaff']]){g.strokeStyle=c;g.lineWidth=w2;g.beginPath();g.moveTo(ex,G.oy);g.lineTo(ex,gy);g.lineTo(px,gy);g.lineTo(px,yI);g.lineTo(xv-20*u,yI);g.stroke()}
    g.restore();
  }
  // corps du vérin : tube de verre avec l'eau sous pression
  const bw=54*u,bx=xv-bw/2;
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(xv,Yb+8*u,bw*.8,8*u,0,0,6.283);g.fill();
  g.fillStyle='#10161d';rrect(g,bx-4*u,bt-6*u,bw+8*u,Yb-bt+12*u,8*u);g.fill();
  g.fillStyle='#1a2733';g.fillRect(bx,bt,bw,Yb-bt);
  const wh=(Yb-bt-8*u)*Math.min(1,pr),ty=Yb-4*u-wh;
  if(wh>1){const wg=g.createLinearGradient(0,ty,0,Yb);wg.addColorStop(0,'rgba(120,205,255,.95)');wg.addColorStop(1,'rgba(30,120,200,.95)');g.fillStyle=wg;g.fillRect(bx+4*u,ty,bw-8*u,wh);
    g.fillStyle='rgba(255,255,255,.55)';for(let k=0;k<4;k++){const a=(tm*.9+k*.27)%1;g.beginPath();g.arc(xv+Math.sin(k*2.3+tm)*bw*.28,Yb-6*u-a*wh,(1.6+k%2)*u,0,6.283);g.fill()}}
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(bx+6*u,bt+4*u,5*u,Yb-bt-8*u);
  for(const yy of [bt+10*u,Yb-16*u]){const bg2=g.createLinearGradient(bx-6*u,0,bx+bw+6*u,0);bg2.addColorStop(0,'#7a5a1f');bg2.addColorStop(.35,'#e2b858');bg2.addColorStop(1,'#6a4a15');g.fillStyle=bg2;g.fillRect(bx-6*u,yy,bw+12*u,10*u)}
  // coude d'arrivée
  g.fillStyle='#e2b858';g.fillRect(xv-bw/2-12*u,yI-cs*.2,12*u,cs*.4);
  // tige chromée
  const rt=bt+8*u-ext,rg=g.createLinearGradient(xv-8*u,0,xv+8*u,0);rg.addColorStop(0,'#8a9aa8');rg.addColorStop(.35,'#f4f8fb');rg.addColorStop(1,'#6c7b88');
  g.fillStyle=rg;g.fillRect(xv-8*u,rt,16*u,bt-rt+4*u);
  g.fillStyle='#3a4652';g.fillRect(xv-20*u,bt-12*u,40*u,12*u);
  // porte : cadre fixe + pièce derrière + panneau coulissant
  g.save();
  const fr=g.createLinearGradient(dl,Dt,dr,Db);fr.addColorStop(0,'#5a6978');fr.addColorStop(1,'#222c36');
  g.fillStyle='#05090e';rrect(g,dl-20*u,Dt-20*u,dw+40*u,dh+34*u,10*u);g.fill();g.fillStyle=fr;rrect(g,dl-16*u,Dt-16*u,dw+32*u,dh+26*u,8*u);g.fill();
  g.fillStyle='#cfd8e0';for(let y=Dt-8*u;y<Db+8*u;y+=44*u)for(const x of [dl-9*u,dr+9*u]){g.beginPath();g.arc(x,y,3*u,0,6.283);g.fill()}
  g.beginPath();g.rect(dl,Dt,dw,dh);g.clip();
  // pièce derrière la porte
  const rg2=g.createLinearGradient(0,Dt,0,Db);rg2.addColorStop(0,'#1a1006');rg2.addColorStop(1,'#4a3410');g.fillStyle=rg2;g.fillRect(dl,Dt,dw,dh);
  if(m>0.02){g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(dcx,Db-40*u,6*u,dcx,Db-40*u,dh*.7);gl.addColorStop(0,'rgba(255,225,130,'+Math.min(.9,m*1.1)+')');gl.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=gl;g.fillRect(dl,Dt,dw,dh);g.globalCompositeOperation='source-over'}
  if(m>=1){const k=Math.min(1,s.mfin/1.2),pu=Math.abs(Math.sin(tm*6)),cy=Db-62*u;
    g.save();g.globalCompositeOperation='lighter';for(let r=0;r<12;r++){const an=r*.5236+tm*.5;g.strokeStyle='rgba(255,236,160,.5)';g.lineWidth=6*u;g.beginPath();g.moveTo(dcx,cy);g.lineTo(dcx+Math.cos(an)*dh,cy+Math.sin(an)*dh);g.stroke()}g.restore();
    g.font=`${Math.min(110*u,dw*.7)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🎁',dcx,cy-k*30*u-pu*8*u)}
  // panneau blindé qui monte
  const py=Dt-ext;
  const pg=g.createLinearGradient(dl,0,dr,0);pg.addColorStop(0,'#46535f');pg.addColorStop(.3,'#8695a3');pg.addColorStop(.55,'#5d6c79');pg.addColorStop(1,'#3a4651');
  g.fillStyle=pg;g.fillRect(dl,py,dw,dh);
  g.strokeStyle='rgba(10,16,22,.75)';g.lineWidth=3*u;g.strokeRect(dl+10*u,py+10*u,dw-20*u,dh-20*u);g.strokeRect(dl+22*u,py+22*u,dw-44*u,dh-44*u);
  g.fillStyle='#c9d3dc';for(let i=0;i<8;i++){const x=dl+14*u+(dw-28*u)*i/7;g.beginPath();g.arc(x,py+16*u,2.6*u,0,6.283);g.fill();g.beginPath();g.arc(x,py+dh-16*u,2.6*u,0,6.283);g.fill()}
  for(let j=1;j<7;j++)for(const x of [dl+16*u,dr-16*u]){g.beginPath();g.arc(x,py+16*u+(dh-32*u)*j/7,2.6*u,0,6.283);g.fill()}
  // bandes de danger (bas)
  g.save();g.beginPath();g.rect(dl+22*u,py+dh-62*u,dw-44*u,26*u);g.clip();g.fillStyle='#e8b923';g.fillRect(dl,py+dh-70*u,dw,40*u);g.fillStyle='#14181c';for(let x=-40*u;x<dw+40*u;x+=34*u){g.beginPath();g.moveTo(dl+x,py+dh-36*u);g.lineTo(dl+x+17*u,py+dh-36*u);g.lineTo(dl+x+37*u,py+dh-70*u);g.lineTo(dl+x+20*u,py+dh-70*u);g.closePath();g.fill()}g.restore();
  // verrous qui se rétractent + volant
  const bo=m*26*u;
  for(let j=0;j<3;j++){const by=py+dh*(.25+.2*j);for(const sd of [-1,1]){const x0=sd<0?dl-bo:dr+bo-22*u;g.fillStyle='#262f38';g.fillRect(x0,by-9*u,22*u,18*u);g.fillStyle='#9aa8b5';g.fillRect(x0+(sd<0?0:2*u),by-7*u,20*u,6*u)}}
  const wx=dcx,wy=py+dh*.42,wr=Math.min(dw*.3,64*u),wa=m*12.5+(sat&&m<1?tm*1.5:0);
  g.fillStyle='#10161d';g.beginPath();g.arc(wx,wy,wr+9*u,0,6.283);g.fill();g.fillStyle='#6b7a88';g.beginPath();g.arc(wx,wy,wr+4*u,0,6.283);g.fill();g.fillStyle='#2a343e';g.beginPath();g.arc(wx,wy,wr-4*u,0,6.283);g.fill();
  g.save();g.translate(wx,wy);g.rotate(wa);g.strokeStyle='#cfd8e0';g.lineWidth=7*u;g.lineCap='round';for(let k=0;k<6;k++){g.save();g.rotate(k*1.0472);g.beginPath();g.moveTo(0,0);g.lineTo(wr-8*u,0);g.stroke();g.fillStyle='#e8b923';g.beginPath();g.arc(wr-8*u,0,6*u,0,6.283);g.fill();g.restore()}
  g.fillStyle='#e8b923';g.beginPath();g.arc(0,0,10*u,0,6.283);g.fill();g.restore();
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(dl+4*u,py,10*u,dh);
  g.restore();
  // bras qui relie la tige à la porte
  const armY=rt;
  g.fillStyle='#10161d';g.fillRect(xv,armY-9*u,dl-xv+4*u,18*u);g.fillStyle='#8f9eac';g.fillRect(xv,armY-6*u,dl-xv,12*u);
  g.fillStyle='#e8b923';g.beginPath();g.arc(xv,armY,9*u,0,6.283);g.fill();g.strokeStyle='#10161d';g.lineWidth=2*u;g.stroke();
  // manomètre
  const gx=dcx,gyc=Dt-62*u,gr=Math.min(34*u,Math.max(24*u,dw*.2));
  g.fillStyle='#05090e';g.beginPath();g.arc(gx,gyc,gr+6*u,0,6.283);g.fill();g.fillStyle='#d9dfe5';g.beginPath();g.arc(gx,gyc,gr+3*u,0,6.283);g.fill();g.fillStyle='#f7f4ea';g.beginPath();g.arc(gx,gyc,gr-2*u,0,6.283);g.fill();
  const a0=Math.PI*(150/180),a1=Math.PI*(246/180),a2=Math.PI*(390/180);
  g.lineWidth=6*u;g.lineCap='butt';g.strokeStyle='#d8432f';g.beginPath();g.arc(gx,gyc,gr*.72,a0,a1);g.stroke();g.strokeStyle='#2fa84f';g.beginPath();g.arc(gx,gyc,gr*.72,a1,a2);g.stroke();
  const jit=(s.leaks&&s.leaks.length&&arr)?Math.sin(tm*31)*.012:0,an=a0+(a2-a0)*Math.min(1,Math.max(0,pr+jit));
  g.strokeStyle='#1b1b1b';g.lineWidth=3*u;g.lineCap='round';g.beginPath();g.moveTo(gx,gyc);g.lineTo(gx+Math.cos(an)*gr*.8,gyc+Math.sin(an)*gr*.8);g.stroke();
  g.fillStyle='#1b1b1b';g.beginPath();g.arc(gx,gyc,3.4*u,0,6.283);g.fill();
  g.fillStyle='#fff';g.font=`bold ${12*u}px Georgia,serif`;g.textAlign='left';g.textBaseline='middle';g.fillText('PRESSION',gx+gr+12*u,gyc);
}
function mz7Draw(g,s,W,H,tm){
  const G=mz7Geo(W,H),cs=G.cs,u=G.u,ok=!!s.win,sk=Math.max(s.shake*s.shake,s.al>0?Math.pow(s.al,2.2)*1.1:0);
  g.save();if(sk>0)g.translate(Math.sin(tm*97)*sk*9*u,Math.cos(tm*83)*sk*7*u);
  g.drawImage(mz7Fond(s,W,H),0,0);
  // flèche d'arrivée d'eau et de sortie
  const sx=G.ox+(s.sx+.5)*cs,bounce=Math.sin(tm*5)*4*u;
  g.fillStyle='#7dd3fc';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';
  g.fillText('💧',sx,G.oy+G.bh+cs*.78+4*u+bounce);
  // rochers et pièces
  for(let i=0;i<s.N;i++){
    const x=G.ox+(i%s.C)*cs,y=G.oy+((i/s.C)|0)*cs;
    if(s.rock[i]){mz7Rock(g,x,y,cs,i);continue}
    const c=s.cell[i];if(!c)continue;
    if(s.dg&&s.dg.mv&&s.dg.from===i)continue;
    const pu=s.pu[i],m=mz7Mask(c.t,c.r);
    g.save();if(pu>0){g.translate(x+cs/2,y+cs/2);const k=1+.22*Math.sin(pu*Math.PI);g.scale(k,k);g.translate(-x-cs/2,-y-cs/2)}
    mz7Pipe(g,x,y,cs,m,c.fix);
    const w=s.wet[i];if(w)mz7Wet(g,x,y,cs,m,w.e,w.p);
    if(s.last===i&&!w&&!s.rm){g.strokeStyle='#fff';g.lineWidth=3*G.u;g.setLineDash([7*G.u,5*G.u]);g.strokeRect(x+2*G.u,y+2*G.u,cs-4*G.u,cs-4*G.u);g.setLineDash([])}
    if(s.rm&&w&&!c.fix&&mz7Tip(s,i)){g.strokeStyle='#ffd24a';g.lineWidth=3*G.u;g.setLineDash([6*G.u,4*G.u]);g.strokeRect(x+3*G.u,y+3*G.u,cs-6*G.u,cs-6*G.u);g.setLineDash([])}
    g.restore();
  }
  // sortie / source : le flux de départ dans le tuyau du bas
  g.fillStyle='rgba(42,161,232,.9)';g.fillRect(sx-cs*.09,G.oy+G.bh-1,cs*.18,cs*.04);
  // case refusée
  if(s.nope>0){g.fillStyle='rgba(255,60,40,'+(.2*s.nope)+')';g.fillRect(G.ox,G.oy,G.bw,G.bh)}
  // le niveau de l'eau
  const fl=s.rev?s.fl:mz7Niv(s);
  if(fl>.01){
    const yS=G.oy+G.bh-Math.min(fl,s.R)*cs;g.save();g.beginPath();g.rect(G.ox,G.oy,G.bw,G.bh);g.clip();
    g.beginPath();g.moveTo(G.ox,G.oy+G.bh);g.lineTo(G.ox,yS);
    for(let x=0;x<=G.bw;x+=8*u)g.lineTo(G.ox+x,yS+Math.sin(tm*2.4+x*.035/u)*3.2*u);
    g.lineTo(G.ox+G.bw,G.oy+G.bh);g.closePath();
    const wg=g.createLinearGradient(0,yS,0,G.oy+G.bh);wg.addColorStop(0,'rgba(70,170,240,.55)');wg.addColorStop(1,'rgba(10,60,150,.78)');g.fillStyle=wg;g.fill();
    g.strokeStyle='rgba(190,235,255,.8)';g.lineWidth=2.2*u;g.beginPath();for(let x=0;x<=G.bw;x+=8*u){const yy=yS+Math.sin(tm*2.4+x*.035/u)*3.2*u;x?g.lineTo(G.ox+x,yy):g.moveTo(G.ox+x,yy)}g.stroke();
    g.fillStyle='rgba(220,245,255,.5)';for(let k=0;k<9;k++){const bx=G.ox+((k*83+tm*14*(1+k%3))%G.bw),by=G.oy+G.bh-((k*47+tm*30*(1+k%2))%Math.max(10,G.oy+G.bh-yS));g.beginPath();g.arc(bx,by,(2+k%3)*u,0,6.283);g.fill()}
    g.restore();
  }
  // gouttes et jets
  {const jets=[],vieux=[];for(const p of s.fx)(p.d?jets:vieux).push(p);
   g.fillStyle='rgba(150,220,255,.92)';for(const p of vieux){g.globalAlpha=Math.max(0,1-p.age/p.life);g.beginPath();g.arc(G.ox+p.x*cs,G.oy+p.y*cs,3.2*u,0,6.283);g.fill()}g.globalAlpha=1;
   if(jets.length){g.lineCap='round';
    for(const pass of[0,1,2]){g.beginPath();
     for(const p of jets){const v=Math.hypot(p.vx,p.vy),L=Math.min(.42,v*.028),px=G.ox+p.x*cs,py=G.oy+p.y*cs,k=L/(v||1);
      if(pass===2&&v<5)continue;
      g.moveTo(px,py);g.lineTo(px-p.vx*k*cs,py-p.vy*k*cs)}
     if(pass===0){g.strokeStyle='rgba(70,150,230,.5)';g.lineWidth=7.5*u}else if(pass===1){g.strokeStyle='rgba(165,222,255,.85)';g.lineWidth=4.4*u}else{g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.8*u}
     g.stroke()}}}

  g.strokeStyle='rgba(200,240,255,.8)';g.lineWidth=2*u;for(const q of s.rip){g.globalAlpha=1-q.t/.6;g.beginPath();g.ellipse(G.ox+q.x*cs,G.oy+q.y*cs,(5+q.t*40)*u,(2+q.t*10)*u,0,0,6.283);g.stroke()}g.globalAlpha=1;
  mz7Verin(g,s,G,tm);
  // main : les pièces à poser
  for(let k=0;k<MZ7.HAND;k++){
    const h=s.hand[k],{x,y}=G.hp(k),sel=k===s.sel&&!s.rm;
    g.fillStyle=sel?'rgba(255,214,90,.2)':'rgba(255,255,255,.05)';rrect(g,x-8*u,y-6*u,G.ht+16*u,G.ht+12*u,12*u);g.fill();
    g.strokeStyle=sel?'#ffd24a':'rgba(160,190,220,.35)';g.lineWidth=(sel?3.5:1.5)*u;rrect(g,x-8*u,y-6*u,G.ht+16*u,G.ht+12*u,12*u);g.stroke();
    if(h)mz7Pipe(g,x,y,G.ht,mz7Mask(h.t,h.r),false);
    if(sel){g.fillStyle='#ffd24a';g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='left';g.textBaseline='middle';g.fillText('↻',x+G.ht-12*u,y+10*u)}
  }
  s.W=W;s.H=H;
  if(s.dg&&s.dg.mv&&(s.dg.from!==undefined?s.cell[s.dg.from]:s.hand[s.dg.k])){
    const i=mz7Cible(s,W,H),h=s.dg.from!==undefined?s.cell[s.dg.from]:s.hand[s.dg.k];
    if(i>=0){const c=i%s.C,r=(i/s.C)|0,ok2=(!s.cell[i]||i===s.dg.from)&&!s.rock[i]&&!mz7Sub(s,r);
      g.fillStyle=ok2?'rgba(80,220,120,.35)':'rgba(240,70,60,.4)';g.fillRect(G.ox+c*cs,G.oy+r*cs,cs,cs);
      g.strokeStyle=ok2?'#69f0ae':'#ff5252';g.lineWidth=3*u;g.strokeRect(G.ox+c*cs+1.5*u,G.oy+r*cs+1.5*u,cs-3*u,cs-3*u)}
    g.save();g.globalAlpha=.92;mz7Pipe(g,s.dg.x-cs/2,s.dg.y-56*u-cs/2,cs,mz7Mask(h.t,h.r),false);g.restore();
  }
  if(ok){g.fillStyle='rgba(255,255,255,'+Math.max(0,.5-s.win.t)+')';g.fillRect(0,0,W,H)}
  if(s.flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(.8,s.flash*.5)+')';g.fillRect(0,0,W,H)}
  g.restore();
  if(s.al>0&&!s.rev)mz2AlerteDessin(g,s,W,H,tm);
}
function mz7RbDessin(g,s,W,H,tm){
  const R=mz7Rb(W,H),k=s.rb||0,r=R.r*(1-.08*k),u=H/720;
  g.save();g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(R.x+3*u,R.y+6*u,r,0,7);g.fill();
  const gr=g.createRadialGradient(R.x-r*.3,R.y-r*.35,r*.1,R.x,R.y,r);gr.addColorStop(0,k>0?'#ffe8a8':'#f6c27a');gr.addColorStop(1,k>0?'#e0a040':'#a85d20');
  g.fillStyle=gr;g.beginPath();g.arc(R.x,R.y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4*u;g.stroke();
  g.translate(R.x,R.y);g.rotate(k*1.5);g.strokeStyle='#3a1a06';g.lineWidth=r*.16;g.lineCap='round';
  g.beginPath();g.arc(0,0,r*.5,-Math.PI*.15,Math.PI*1.35);g.stroke();
  g.fillStyle='#3a1a06';const a=Math.PI*1.35,ax=Math.cos(a)*r*.5,ay=Math.sin(a)*r*.5;g.save();g.translate(ax,ay);g.rotate(a+Math.PI/2);g.beginPath();g.moveTo(-r*.22,0);g.lineTo(r*.22,0);g.lineTo(0,r*.3);g.closePath();g.fill();g.restore();
  g.restore();
  g.fillStyle='#fff';g.font=`bold ${Math.round(Math.max(14*u,r*.2))}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('TOURNER',R.x,R.y-r-14*u);
}
function mz7Hud(g,s,W,H,me,tm){
  const G=mz7Geo(W,H),u=G.u,pc=Math.round(Math.min(1,(s.rev?s.fl:mz7Niv(s))/s.R)*100);
  const txtPc=s.rev?'Solution : '+Math.min(s.rev.k,s.rev.plan.length)+'/'+s.rev.plan.length:'💧 '+pc+' %',colPc=pc>=75?'#ff8a80':'#fff';
  mz7RbDessin(g,s,W,H,tm);
  mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,txtPc,null,colPc);
  {const c=mjCol(W,H),f=Math.floor(tm*6)%2===0;
   const pill=(y,txt,col,fs)=>{g.fillStyle=col;rrect(g,c.r-210*u,y,210*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${fs*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.r-105*u,y+26*u)};
   if(s.rev)pill(510*u,'⏱ Solution…','rgba(120,10,10,.85)',21);
   else if(s.al>0)pill(510*u,'🚨 Plus que '+Math.ceil(s.D-s.t)+' s',f?'rgba(210,0,0,.95)':'rgba(120,0,0,.95)',22);
   else if(s.leak>0)pill(510*u,'💦 Fuite !','rgba(20,90,160,.85)',22);
   if(s.win)pill(570*u,(s.mill>0?'🚪 Porte ':'🔧 Pression ')+Math.round((s.mill>0?s.mill:s.pr)*100)+' %','rgba(8,14,46,.65)',21);}
  const c=mjCol(W,H);g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#7dd3fc';g.font=`bold ${22*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':(s.win?(s.leaks.length&&s.pr<.6?'Bouche les fuites !':'Monte la pression !'):'Relie la source ➜'),c.r-105*u,399*u);
  const B=mz7Btn(W,H);g.fillStyle=s.rm?'rgba(200,60,40,.92)':'rgba(8,14,46,.65)';rrect(g,B.x,B.y,B.w,B.h,26*u);g.fill();
  g.strokeStyle=s.rm?'#ffd24a':'rgba(160,190,220,.4)';g.lineWidth=2*u;rrect(g,B.x,B.y,B.w,B.h,26*u);g.stroke();
  g.fillStyle='#fff';g.font=`bold ${22*u}px Georgia,serif`;g.fillText(s.rm?'🧹 Touche un tuyau':'🧹 Retirer',B.x+B.w/2,B.y+B.h/2);
}
function mjCasse7(me){
  return mjRunner(me,{
    son:{pose:[['ob_metal',1.3,.5],['click',1.1,.4]],rot:[['click',1.6,.45]],nope:[['buzzer',1.8,.25]],alerte:[['alarme_warning',1,1]],bip:[['ob_beep',1.1,.55]],bip2:[['ob_beep',1.6,.75]],grosse:[['explosion',.6,.9],['ob_break',.7,.7,.1]],fin:[['chime',1,.7],['fireworks',1,.5,.3],['bells_hit',1.2,.4,.45]]},
    nouveau:mz7New,maj:mz7Update,dessin:mz7Draw,hud:mz7Hud,tap:mz7Tap,drag:mz7Drag,up:mz7Up,
    intro:PLAYERS[me]&&PLAYERS[me].name==='Alix'?['Les tuyaux !','Glisse les tuyaux sur le plateau, du bas vers le haut','Le gros bouton rond les fait tourner','Quand le chemin est fini, l\'eau soulève la porte !']:['Les tuyaux !','Glisse une pièce sur le plateau ; le gros bouton rond (main gauche) la tourne','L\'eau monte tout de suite : fais vite !','Relie la source au vérin : l\'eau sous pression soulève la porte blindée ! Bouche les fuites pour garder la pression.']
  });
}
