/* ============ LUGE : version WEBGL (v3.169) ============
   Mêmes règles que la luge classique (mjgNew / mjgUpdate / mjgCross du fichier 2-minijeu-luge.js) ; seul le DESSIN change :
   la scène est une vraie 3D envoyée à la carte graphique (WebGL), copiée ensuite dans la toile 2D du jeu ; le ciel, les textes,
   les cœurs et le chrono restent dessinés en 2D par-dessus / par-dessous.
   Unités du monde : 1 = largeur d'une voie ; x = voie − 1,5 + virage ; y = hauteur ; z = rangée − position du joueur (caméra à z ≈ −2,5). */
const MJGL={on:null,cv:null,gl:null,tex:{},cur:null,mesh:null,track:null};
const mjglV=(r,g,b,e)=>[r/255,g/255,b/255,e||0];
/* ---------- petits outils de maths ---------- */
function mjglMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let t=0;for(let k=0;k<4;k++)t+=a[k*4+r]*b[c*4+k];o[c*4+r]=t}return o}
function mjglVP(eye,yaw,pitch,roll,fov,asp){
  const cp=Math.cos(pitch),f=[Math.sin(yaw)*cp,-Math.sin(pitch),Math.cos(yaw)*cp];
  let s=[-f[2],0,f[0]];const ls=Math.hypot(s[0],s[2])||1;s=[s[0]/ls,0,s[2]/ls];            // s = f × (0,1,0)
  let u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]];
  const cr=Math.cos(roll),sr=Math.sin(roll),s2=[s[0]*cr+u[0]*sr,s[1]*cr+u[1]*sr,s[2]*cr+u[2]*sr],u2=[-s[0]*sr+u[0]*cr,-s[1]*sr+u[1]*cr,-s[2]*sr+u[2]*cr];
  const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const V=new Float32Array([s2[0],u2[0],-f[0],0, s2[1],u2[1],-f[1],0, s2[2],u2[2],-f[2],0, -d(s2,eye),-d(u2,eye),d(f,eye),1]);
  const t=1/Math.tan(fov/2),n=.3,fa=90,P=new Float32Array([-t/asp,0,0,0, 0,t,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]);   // x inversé : notre monde est « gaucher »
  return mjglMul(P,V);
}
/* ---------- constructeur de maillages (triangles non indexés, normales à plat, 2 faces) ---------- */
function gbNew(){return{p:[],n:[],c:[],ctr:null,up:false}}
function gbTri(b,A,B,C,cA,cB,cC){
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  if(b.up){if(ny<0){nx=-nx;ny=-ny;nz=-nz}}
  else if(b.ctr){const mx=(A[0]+B[0]+C[0])/3-b.ctr[0],my=(A[1]+B[1]+C[1])/3-b.ctr[1],mz=(A[2]+B[2]+C[2])/3-b.ctr[2];if(nx*mx+ny*my+nz*mz<0){nx=-nx;ny=-ny;nz=-nz}}
  b.p.push(A[0],A[1],A[2],B[0],B[1],B[2],C[0],C[1],C[2]);b.n.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);
  const a=cA,bb=cB||cA,c=cC||cA;b.c.push(a[0],a[1],a[2],a[3],bb[0],bb[1],bb[2],bb[3],c[0],c[1],c[2],c[3]);
}
function gbQuad(b,p0,p1,p2,p3,c0,c1,c2,c3){gbTri(b,p0,p1,p2,c0,c1||c0,c2||c0);gbTri(b,p0,p2,p3,c0,c2||c0,c3||c0)}
function gbBox(b,cx,cy,cz,w,h,d,col,colTop){
  const x0=cx-w/2,x1=cx+w/2,y0=cy,y1=cy+h,z0=cz-d/2,z1=cz+d/2,ct=colTop||col;const o=b.ctr;b.ctr=[cx,cy+h/2,cz];
  gbQuad(b,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],col);gbQuad(b,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
  gbQuad(b,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);gbQuad(b,[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],col);
  gbQuad(b,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],ct);b.ctr=o;
}
const MJGL_DET=2;   /* v3.176 : niveau de détail des formes rondes (1 = v3.175, 2 = polygones doublés) */
function gbCone(b,cx,cy,cz,r,h,seg,cBase,cTop,r2){
  seg=Math.round(seg*MJGL_DET);const o=b.ctr;b.ctr=[cx,cy+h*.3,cz];r2=r2||0;
  for(let i=0;i<seg;i++){const a0=i/seg*6.2832,a1=(i+1)/seg*6.2832,A=[cx+Math.cos(a0)*r,cy,cz+Math.sin(a0)*r],B=[cx+Math.cos(a1)*r,cy,cz+Math.sin(a1)*r];
    if(r2>0){const C=[cx+Math.cos(a1)*r2,cy+h,cz+Math.sin(a1)*r2],D=[cx+Math.cos(a0)*r2,cy+h,cz+Math.sin(a0)*r2];gbQuad(b,A,B,C,D,cBase,cBase,cTop,cTop)}
    else gbTri(b,A,B,[cx,cy+h,cz],cBase,cBase,cTop)}
  b.ctr=o;
}
function gbCyl(b,cx,cy,cz,r,h,seg,col,colTop,r2){gbCone(b,cx,cy,cz,r,h,seg,col,colTop||col,r2==null?r:r2)}
function gbSphere(b,cx,cy,cz,rx,ry,rz,seg,col,colTop){
  seg=Math.round(seg*Math.sqrt(MJGL_DET));const o=b.ctr;b.ctr=[cx,cy,cz];const rows=Math.max(3,seg>>1);
  const P=(i,j)=>{const th=i/rows*Math.PI,ph=j/seg*6.2832;return[cx+Math.sin(th)*Math.cos(ph)*rx,cy+Math.cos(th)*ry,cz+Math.sin(th)*Math.sin(ph)*rz]};
  for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){const cc=colTop&&i<rows/2?colTop:col;gbQuad(b,P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),cc)}
  b.ctr=o;
}
function gbRot(b,from,ax,ang){
  const c=Math.cos(ang),s=Math.sin(ang);
  for(const arr of[b.p,b.n])for(let i=from*3;i<arr.length;i+=3){const x=arr[i],y=arr[i+1],z=arr[i+2];
    if(ax==='z'){arr[i]=x*c-y*s;arr[i+1]=x*s+y*c}else if(ax==='y'){arr[i]=x*c+z*s;arr[i+2]=-x*s+z*c}else{arr[i+1]=y*c-z*s;arr[i+2]=y*s+z*c}}
}
function gbMove(b,from,dx,dy,dz){for(let i=from*3;i<b.p.length;i+=3){b.p[i]+=dx;b.p[i+1]+=dy;b.p[i+2]+=dz}}
function gbN(b){return b.p.length/3}
/* v3.171 : membre = cylindre effilé entre deux points (pattes à 2 segments, épines), normales vers l'extérieur */
function gbLimb(b,P0,P1,r0,r1,seg,c0,c1){
  const dx=P1[0]-P0[0],dy=P1[1]-P0[1],dz=P1[2]-P0[2],L=Math.hypot(dx,dy,dz)||1,ax=[dx/L,dy/L,dz/L];
  let u=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0];let v=[ax[1]*u[2]-ax[2]*u[1],ax[2]*u[0]-ax[0]*u[2],ax[0]*u[1]-ax[1]*u[0]];const lv=Math.hypot(...v)||1;v=v.map(q=>q/lv);
  u=[v[1]*ax[2]-v[2]*ax[1],v[2]*ax[0]-v[0]*ax[2],v[0]*ax[1]-v[1]*ax[0]];
  seg=Math.round(seg*MJGL_DET);const o=b.ctr;b.ctr=[(P0[0]+P1[0])/2,(P0[1]+P1[1])/2,(P0[2]+P1[2])/2];
  const R=(P,r,a)=>[P[0]+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*r,P[1]+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*r,P[2]+(u[2]*Math.cos(a)+v[2]*Math.sin(a))*r];
  for(let i=0;i<seg;i++){const a0=i/seg*6.2832,a1=(i+1)/seg*6.2832;gbQuad(b,R(P0,r0,a0),R(P0,r0,a1),R(P1,r1,a1),R(P1,r1,a0),c0,c0,c1||c0,c1||c0)}
  b.ctr=o;
}
/* quadrilatère dont la normale est orientée vers l'axe (inward) ou à l'opposé de ctr */
function gbQuadO(b,p0,p1,p2,p3,ctr,inward,c0,c1,c2,c3){
  for(const [A,B,C,ca,cb,cc] of[[p0,p1,p2,c0,c1||c0,c2||c0],[p0,p2,p3,c0,c2||c0,c3||c0]]){
    const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const d=((A[0]+B[0]+C[0])/3-ctr[0])*nx+((A[1]+B[1]+C[1])/3-ctr[1])*ny+((A[2]+B[2]+C[2])/3-ctr[2])*nz;
    if((inward?-1:1)*d<0){nx=-nx;ny=-ny;nz=-nz}
    b.p.push(A[0],A[1],A[2],B[0],B[1],B[2],C[0],C[1],C[2]);b.n.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);
    b.c.push(ca[0],ca[1],ca[2],ca[3],cb[0],cb[1],cb[2],cb[3],cc[0],cc[1],cc[2],cc[3]);
  }
}
function gbUpload(gl,b){
  const n=b.p.length/3,a=new Float32Array(n*10);
  for(let i=0;i<n;i++){a[i*10]=b.p[i*3];a[i*10+1]=b.p[i*3+1];a[i*10+2]=b.p[i*3+2];a[i*10+3]=b.n[i*3];a[i*10+4]=b.n[i*3+1];a[i*10+5]=b.n[i*3+2];a[i*10+6]=b.c[i*4];a[i*10+7]=b.c[i*4+1];a[i*10+8]=b.c[i*4+2];a[i*10+9]=b.c[i*4+3]}
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return{vb,n};
}
/* ---------- initialisation WebGL (une seule fois) ---------- */
function mjglInit(){
  if(MJGL.on!==null)return MJGL.on?MJGL:null;
  MJGL.on=false;
  try{
    const cv=document.createElement('canvas');cv.width=640;cv.height=360;
    const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,depth:true,powerPreference:'high-performance'});if(!gl)return null;
    const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
    const prog=(vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
    const p1=prog(`attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec4 vC;varying float vD;varying vec3 vW;
      void main(){vec4 w=uM*vec4(aP,1.);gl_Position=uVP*w;vN=mat3(uM)*aN;vC=aC;vW=w.xyz;vD=length(w.xyz-vec3(0.,1.,-2.5));}`,
     `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vN;varying vec4 vC;varying float vD;varying vec3 vW;uniform vec3 uTint;uniform vec3 uFog;uniform float uAlpha;uniform vec2 uF;uniform float uDark;uniform int uNL;uniform vec4 uL[8];uniform vec3 uLC[8];
      void main(){vec3 n=normalize(vN);float d=max(dot(n,normalize(vec3(-.35,.8,-.5))),0.);
        vec3 lit=vC.rgb*uTint*(vec3(.50,.56,.70)+vec3(1.,.95,.86)*d*.70)*uDark;
        if(uNL>0){vec3 add=vec3(0.);for(int i=0;i<8;i++){if(i>=uNL)break;vec3 dv=uL[i].xyz-vW;float dd=length(dv);float a=clamp(1.-dd/uL[i].w,0.,1.);a*=a;add+=uLC[i]*a*(.35+.65*max(dot(n,dv/max(dd,.001)),0.));}
          lit+=vC.rgb*uTint*add;}
        vec3 col=mix(lit,vC.rgb*uTint*mix(.55,1.,uDark),vC.a);
        float f=clamp((vD-uF.x)/(uF.y-uF.x),0.,1.);col=mix(col,uFog,f*f*(3.-2.*f));gl_FragColor=vec4(col*uAlpha,uAlpha);}`);
    const p2=prog(`attribute vec2 aQ;uniform mat4 uVP;uniform vec3 uC;uniform vec2 uS;uniform float uRot;uniform float uFl;varying vec2 vU;
      void main(){float x=aQ.x*uFl;vec2 q=vec2(x*uS.x,aQ.y*uS.y);float c=cos(uRot),s=sin(uRot);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);gl_Position=uVP*vec4(uC+vec3(q,0.),1.);vU=vec2(aQ.x+.5,1.-aQ.y);}`,
     `precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform float uAlpha;uniform vec3 uTint;void main(){vec4 t=texture2D(uT,vU);gl_FragColor=vec4(t.rgb*uTint,t.a)*uAlpha;}`);
    const p3=prog(`precision mediump float;attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec4 vC;varying float vD;varying vec3 vW;
      void main(){vec4 w=uM*vec4(aP,1.);gl_Position=uVP*w;vN=mat3(uM)*aN;vC=aC;vW=w.xyz;vD=length(w.xyz-vec3(0.,1.,-2.5));}`,
     `precision mediump float;varying vec3 vN;varying vec4 vC;varying float vD;varying vec3 vW;uniform vec3 uTint;uniform vec3 uFog;uniform float uAlpha;uniform vec2 uF;uniform vec3 uEye;
      void main(){vec3 n=normalize(vN);vec3 V=normalize(uEye-vW);float fr=pow(1.-abs(dot(n,V)),2.3);vec3 L=normalize(vec3(-.35,.8,-.5));float d=max(dot(n,L),0.);vec3 H=normalize(L+V);float sp=pow(max(dot(n,H),0.),40.);
        vec3 base=vC.rgb*uTint;vec3 col=base*(.55+.6*d)+vec3(1.)*fr*.26+vec3(1.)*sp*.8+base*vC.a*1.05;float a=clamp(uAlpha*(.52+.45*fr+vC.a*.3)+sp*.3,0.,1.);
        float f=clamp((vD-uF.x)/(uF.y-uF.x),0.,1.);col=mix(col,uFog,f*f*(3.-2.*f));gl_FragColor=vec4(col*a,a);}`);
    const U=(p,names)=>{const o={};for(const n of names)o[n]=gl.getUniformLocation(p,n);return o};
    const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,.5,1,-.5,0,.5,1,-.5,1]),gl.STATIC_DRAW);
    Object.assign(MJGL,{on:true,cv,gl,p1,p2,p3,u3:U(p3,['uVP','uM','uTint','uFog','uAlpha','uF','uEye']),u1:U(p1,['uVP','uM','uTint','uFog','uAlpha','uF','uDark','uNL','uL','uLC']),u2:U(p2,['uVP','uC','uS','uRot','uFl','uT','uAlpha','uTint']),qb,tex:{},mesh:null,track:null,cur:null});
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();MJGL.on=false});
    return MJGL;
  }catch(e){MJGL.on=false;return null}
}
function mjglTex(key,src){
  const gl=MJGL.gl;if(MJGL.tex[key])return MJGL.tex[key];
  const im=src||MJ.img[key];if(!im||(im.naturalWidth===0&&!im.getContext))return null;
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  MJGL.tex[key]=t;return t;
}
/* ---------- les modèles 3D (construits une seule fois) ---------- */
function mjglMeshes(){
  if(MJGL.mesh)return MJGL.mesh;
  const gl=MJGL.gl,M={},up=b=>gbUpload(gl,b);
  const rnd=(a,b)=>mjtHash(a,b);
  // sapin (3 étages vert foncé → neige au sommet, tronc)
  for(let v=0;v<3;v++){const b=gbNew(),G0=mjglV(20+v*8,70+v*10,58),G1=mjglV(226,238,250),T=mjglV(96,62,36);
    gbCyl(b,0,0,0,.07,.22,6,T);
    const st=[[.46,.40,.20],[.36,.36,.48],[.25,.32,.72]];
    for(const [r,h,y] of st)gbCone(b,0,y,0,r,h+.2,9,G0,G1);
    M['tree'+v]=up(b)}
  // rocher v3.177 : ellipsoïde fin (1280 faces) taillé par des plans (arêtes franches mais raccordées), bruit doux,
  // normales lissées par sommet, couleur de pierre variable et neige qui se fond sur les faces du haut
  {const h3=(i,j,k,sd)=>{const x=Math.sin(i*127.1+j*311.7+k*74.7+sd*19.19)*43758.5453;return x-Math.floor(x)};
   const sm=t=>t*t*(3-2*t);
   const vn=(x,y,z,sd)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),fx=sm(x-i),fy=sm(y-j),fz=sm(z-k),L=(a,b,c)=>h3(i+a,j+b,k+c,sd);
     const l=(a,b,t)=>a+(b-a)*t;return l(l(l(L(0,0,0),L(1,0,0),fx),l(L(0,1,0),L(1,1,0),fx),fy),l(l(L(0,0,1),L(1,0,1),fx),l(L(0,1,1),L(1,1,1),fx),fy),fz)*2-1};
   const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
   const SH=[[.54,.38,.47],[.44,.44,.42],[.60,.28,.50]];
   for(let v=0;v<3;v++){
    const t=(1+Math.sqrt(5))/2;
    let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(q=>q/l)});
    let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    for(let lv=0;lv<3;lv++){const cache={},F2=[];
      const mid=(i,j)=>{const key=i<j?i+'_'+j:j+'_'+i;if(cache[key]!=null)return cache[key];const a=V[i],c=V[j],m=[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],l=Math.hypot(...m);V.push(m.map(q=>q/l));return cache[key]=V.length-1};
      for(const [a,c,d] of F){const x=mid(a,c),y=mid(c,d),z=mid(d,a);F2.push([a,x,z],[c,y,x],[d,z,y],[x,y,z])}F=F2}
    const R=SH[v],sd=v*7+1.3;
    // plans de taille (normale, distance) : donnent les faces planes d'un vrai bloc de roche
    const planes=[];for(let i=0;i<7;i++){const a=h3(i,v,1,3)*6.2832,e=(h3(i,v,2,3)*.9-.1),nx=Math.cos(a)*Math.cos(e),nz=Math.sin(a)*Math.cos(e),ny=Math.sin(e),l=Math.hypot(nx,ny,nz);planes.push([nx/l,ny/l,nz/l,.66+h3(i,v,3,3)*.22])}
    const P=V.map(u=>{
      let x=u[0]*R[0],y=u[1]*R[1],z=u[2]*R[2];
      const bump=vn(u[0]*1.5+sd,u[1]*1.5,u[2]*1.5,1)*.13+vn(u[0]*3.4,u[1]*3.4+sd,u[2]*3.4,2)*.05+vn(u[0]*8,u[1]*8,u[2]*8+sd,3)*.016;
      x*=1+bump;y*=1+bump;z*=1+bump;
      for(const [nx,ny,nz,d] of planes){const dd=(x/R[0])*nx+(y/R[1])*ny+(z/R[2])*nz;if(dd>d){const k=(dd-d);x-=k*nx*R[0]*.97;y-=k*ny*R[1]*.97;z-=k*nz*R[2]*.97}}
      if(y<-R[1]*.55)y=-R[1]*.55+(y+R[1]*.55)*.15;                                                               // base presque plate, enfoncée dans la neige
      return[x,y+R[1]*.5,z]});
    // normales lissées : somme des normales de faces autour de chaque sommet
    const N=P.map(()=>[0,0,0]);
    for(const [a,c,d] of F){const A=P[a],B=P[c],C=P[d],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const m=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3-R[1]*.5,(A[2]+B[2]+C[2])/3];
      if(nx*m[0]+ny*m[1]+nz*m[2]<0){nx=-nx;ny=-ny;nz=-nz}
      for(const q of[a,c,d]){N[q][0]+=nx;N[q][1]+=ny;N[q][2]+=nz}}
    for(const n of N){const l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l}
    const col=P.map((p,i)=>{
      const n=N[i],gr=vn(p[0]*4+sd,p[1]*4,p[2]*4,5),st=vn(p[0]*9,p[1]*9,p[2]*9+sd,6);
      let k=.82+gr*.16+st*.07-(1-n[1])*.04;                                                                       // veines et grain
      const warm=vn(p[0]*2,p[1]*2+sd,p[2]*2,8)*.5+.5;                                                              // gris bleuté ↔ gris brun
      let r=(98+warm*22)*k,g=(104+warm*12)*k,bl=(120-warm*14)*k;
      if(p[1]<R[1]*.28){r*=.82;g*=.84;bl*=.9}                                                                       // pied plus sombre, humide
      const sn=sstep(.42,.78,n[1]+vn(p[0]*5,p[1]*5,p[2]*5,9)*.16);                                                  // neige : fondu doux
      r+= (238-r)*sn;g+= (245-g)*sn;bl+= (253-bl)*sn;
      return mjglV(r,g,bl)});
    const b=gbNew();
    for(const [a,c,d] of F){for(const q of[a,c,d]){b.p.push(P[q][0],P[q][1],P[q][2]);b.n.push(N[q][0],N[q][1],N[q][2]);const cc=col[q];b.c.push(cc[0],cc[1],cc[2],cc[3])}}
    M['rock'+v]=up(b)}}
  // tronc couché en travers de la voie (axe x, centré sur la voie)
  {const b=gbNew(),T=mjglV(104,70,42),T2=mjglV(176,132,84),S=mjglV(240,246,253),S2=mjglV(214,228,246);
    let i0=gbN(b);gbCyl(b,0,0,0,.2,1,12,T,T);gbRot(b,i0,'z',Math.PI/2);gbMove(b,i0,.5,.21,0);          // fût : x de -.5 à .5
    for(const x of[-.505,.505]){i0=gbN(b);gbCyl(b,0,0,0,.17,.012,12,T2,T2);gbRot(b,i0,'z',Math.PI/2);gbMove(b,i0,x+.006,.21,0);}
    gbSphere(b,0,.07,0,.5,.03,.12,8,mjglV(150,160,176));                                              // ombre d'appui
    for(const [x,rz,ry] of[[-.32,.14,.06],[-.08,.16,.075],[.16,.15,.065],[.36,.12,.05]])gbSphere(b,x,.385,.0,.2,ry,rz,8,S2,S);   // petits tas de neige sur le dessus
    for(const x of[-.28,.3]){i0=gbN(b);gbCyl(b,0,0,0,.03,.14,6,T,T,.02);gbRot(b,i0,'x',.9);gbMove(b,i0,x,.3,-.17)}   // moignons de branches
    M.trunk=up(b)}
  // bonhomme de neige (face vers la caméra = −z)
  {const b=gbNew(),W=mjglV(244,248,255),W2=mjglV(214,226,244);
    gbSphere(b,0,.30,0,.31,.30,.31,12,W2,W);gbSphere(b,0,.70,0,.23,.23,.23,12,W2,W);gbSphere(b,0,1.04,0,.17,.17,.17,12,W2,W);
    gbCyl(b,0,1.17,0,.13,.17,10,mjglV(30,30,38));gbCyl(b,0,1.17,0,.21,.025,10,mjglV(30,30,38));gbCyl(b,0,1.19,0,.135,.035,10,mjglV(200,40,50));
    const i0=gbN(b);gbCone(b,0,0,0,.035,.2,6,mjglV(255,140,30),mjglV(255,110,20));gbRot(b,i0,'x',-Math.PI/2);gbMove(b,i0,0,1.03,-.15);
    gbCyl(b,0,.88,0,.19,.05,10,mjglV(210,40,50));gbSphere(b,-.06,1.09,-.145,.022,.022,.022,6,mjglV(20,20,24));gbSphere(b,.06,1.09,-.145,.022,.022,.022,6,mjglV(20,20,24));
    for(const y of[.76,.66,.57])gbSphere(b,0,y,-.215,.025,.025,.025,6,mjglV(20,20,24));
    for(const sx of[-1,1]){const j=gbN(b);gbCyl(b,0,0,0,.016,.38,5,mjglV(100,64,36));gbRot(b,j,'z',sx*1.15);gbMove(b,j,sx*.2,.72,0)}
    M.snow=up(b)}
  // renne (regarde vers +x) : v3.172 proportions « C » (corps long, cou moyen, collerette claire, bois à andouillers), pattes à 2 segments, 6 poses de marche
  for(let pose=0;pose<6;pose++){const b=gbNew(),B=mjglV(128,88,54),B2=mjglV(96,64,40),CR=mjglV(224,206,176),DK=mjglV(40,30,26);
    const by=.74,bl=.38,bry=.17,brz=.15,L1=.31,L2=.36,th=.038,ph=pose/6*6.2832;
    gbSphere(b,0,by,0,bl,bry,brz,14,CR,B);gbSphere(b,-bl*.62,by+.01,0,bl*.55,bry*1.02,brz*1.02,10,B,B);gbSphere(b,bl*.6,by+.03,0,bl*.5,bry*1.05,brz*1.02,10,B,B);
    gbSphere(b,bl*.75,by-.03,0,bl*.4,bry*.8,brz*.8,8,CR,CR);                                                          // plastron clair
    const sh=[bl*.8,by+bry*.5,0],hb=[sh[0]+.38*Math.sin(.62),sh[1]+.38*Math.cos(.62),0];
    gbLimb(b,[bl*.55,by+bry*.2,0],hb,.095,.06,8,B,B);                                                                 // cou
    gbSphere(b,(sh[0]+hb[0])/2,(sh[1]+hb[1])/2-.05,0,.105,.16,.105,8,CR,CR);                                          // collerette claire
    const hm=[hb[0]+.22*Math.cos(.6),hb[1]-.22*Math.sin(.6),0];
    gbLimb(b,hb,hm,.06,.033,8,B,B2);gbSphere(b,hm[0]+.01,hm[1],0,.037,.03,.03,6,CR,CR);gbSphere(b,hm[0]+.033,hm[1]+.005,0,.022,.02,.02,6,DK);   // tête, museau, truffe
    for(const sz of[-1,1]){gbSphere(b,hb[0]+.1,hb[1]+.02,sz*.048,.014,.014,.014,4,DK);                                   // yeux
      gbLimb(b,[hb[0]-.03,hb[1]+.04,sz*.05],[hb[0]-.12,hb[1]+.1,sz*.12],.03,.012,5,B2,B2);                             // oreilles
      const s=.7,A0=[hb[0]-.01,hb[1]+.06,sz*.045];let pt=A0;                                                          // bois : perche + 3 andouillers
      const seg=(dx,dy,dz,r0,r1)=>{const n=[pt[0]+dx*s,pt[1]+dy*s,pt[2]+dz*s];gbLimb(b,pt,n,r0,r1,5,CR,CR);pt=n};
      seg(-.05,.2,sz*.05,.016,.013);const m1=pt;seg(-.04,.2,sz*.09,.013,.011);const m2=pt;seg(.03,.17,sz*.07,.011,.007);
      gbLimb(b,m1,[m1[0]+.14*s,m1[1]+.07*s,m1[2]+sz*.02],.011,.005,4,CR,CR);gbLimb(b,m2,[m2[0]+.12*s,m2[1]+.08*s,m2[2]+sz*.04],.01,.005,4,CR,CR);
      gbLimb(b,A0,[A0[0]+.1*s,A0[1]+.08*s,A0[2]+sz*.01],.012,.005,4,CR,CR)}
    gbLimb(b,[-bl*.95,by+.04,0],[-bl*1.12,by+.1,0],.04,.012,6,CR,CR);                                                  // petite queue claire
    // pattes : hanche → genou (cuisse L1) → pied (canon L2) ; angle depuis la verticale, + = vers l'avant (+x)
    const list=[],feet=[];
    for(const [lx,lz,pp,hind] of[[bl*.62,-brz*.55,0,false],[-bl*.62,brz*.55,0,true],[bl*.62,brz*.55,Math.PI,false],[-bl*.62,-brz*.55,Math.PI,true]]){
      const s=Math.sin(ph+pp),c=Math.cos(ph+pp),lift=Math.max(0,c);
      const ta=(hind?.32:.06)+(hind?.42:.5)*s,sa=(hind?-.38:.04)+(hind?.42:.5)*s-(hind?.95:1.15)*lift;
      const hip=[lx,by-bry*.6,lz],kn=[hip[0]+L1*Math.sin(ta),hip[1]-L1*Math.cos(ta),lz],ft=[kn[0]+L2*Math.sin(sa),kn[1]-L2*Math.cos(sa),lz];
      list.push([hip,kn,ft,hind]);feet.push(ft[1])}
    const dy=-Math.min(...feet)+.02;
    for(const [hip,kn,ft,hind] of list){gbLimb(b,hip,kn,hind?th*1.15:th,th*.62,6,B2,B2);gbSphere(b,kn[0],kn[1],kn[2],th*.8,th*.8,th*.8,6,B2);gbLimb(b,kn,ft,th*.6,th*.36,6,B2,B2);
      gbLimb(b,ft,[ft[0]+.04,ft[1]-.03,ft[2]],th*.58,th*.5,6,DK,DK)}
    gbMove(b,0,0,dy,0);                                                                                                // le pied le plus bas touche le sol
    M['deer'+pose]=up(b)}
  // hérisson (regarde vers +x) : v3.172 gros piquants (73), grosse tête, 2 poses de marche
  for(let pose=0;pose<2;pose++){const b=gbNew(),SP=mjglV(92,66,48),SP2=mjglV(210,184,140),FC=mjglV(226,198,164),DK=mjglV(36,28,26);
    const rx=.3,ry=.24,rz=.25,cy=ry+.05,hr=.11,sn=.15;
    gbSphere(b,0,cy,0,rx,ry,rz,14,mjglV(60,44,34),mjglV(60,44,34));
    const n=95;
    for(let i=0;i<n;i++){const y=1-(i+.5)/n*1.8,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996;let ux=Math.cos(a)*r,uy=y,uz=Math.sin(a)*r;
      if(ux>.5&&uy<.55)continue;if(uy<-.7)continue;                                                                      // pas de piquants sur le museau ni sous le ventre
      const px=ux*rx,py=cy+uy*ry,pz=uz*rz,dx=ux*.8-.3,dy2=uy*.9+.15,dz=uz*.8,dl=Math.hypot(dx,dy2,dz)||1,len=.17*(.8+rnd(i,3)*.4)*(1+.2*(1-ux));
      const alt=(i%2)?SP:mjglV(SP[0]*255*.75,SP[1]*255*.75,SP[2]*255*.75);
      gbLimb(b,[px,py,pz],[px+dx/dl*len,py+dy2/dl*len,pz+dz/dl*len],.05,.004,4,alt,SP2)}
    const fx=rx*1.0,hy=cy-ry*.38;
    gbLimb(b,[fx-.02,hy+.01,0],[fx+sn,hy-.04,0],hr*.9,.016,8,FC,FC);gbSphere(b,fx+sn+.01,hy-.04,0,.032,.03,.03,6,DK);   // museau, truffe
    gbSphere(b,fx-.02,hy+.02,0,hr*1.15,hr*1.05,hr*1.1,10,FC,FC);                                                       // tête
    for(const sz of[-1,1]){gbSphere(b,fx+.05,hy+.07,sz*hr*.92,.03,.03,.03,6,DK);gbSphere(b,fx+.058,hy+.078,sz*hr*.98,.011,.011,.011,4,mjglV(255,255,255));
      gbSphere(b,fx-.07,hy+.13,sz*hr*1.15,.05,.045,.025,6,FC,mjglV(210,160,140))}
    for(const [fx2,fz,k] of[[.17,.1,0],[.17,-.1,1],[-.2,.1,1],[-.2,-.1,0]]){const d=(k===pose?.05:-.05);gbLimb(b,[fx2+d,.07,fz],[fx2+d*1.3,0,fz],.032,.028,5,FC,FC)}
    M['hog'+pose]=up(b)}
  // lampe de tunnel (sphère lumineuse + support)
  {const b=gbNew();gbBox(b,0,-.06,0,.1,.22,.1,mjglV(60,52,50));gbSphere(b,0,.1,0,.13,.13,.13,8,mjglV(255,214,140,1));M.tlamp=up(b)}
  // arbre nu (2 variantes) : tronc fin, branches avec neige
  for(let v=0;v<2;v++){const b=gbNew(),T=mjglV(84,66,56),S=mjglV(238,244,252);
    gbLimb(b,[0,0,0],[0,1.5+v*.3,0],.09,.04,6,T,T);
    for(let i=0;i<7;i++){const a=rnd(i+v*9,41)*6.2832,y0=.55+i*.2,len=.55-i*.04+rnd(i,42)*.2,up2=.4+rnd(i,43)*.4,e=[Math.cos(a)*len,y0+up2*len*.8,Math.sin(a)*len];
      gbLimb(b,[0,y0,0],e,.035,.012,5,T,T);gbSphere(b,e[0]*.55,y0+(e[1]-y0)*.55+.04,e[2]*.55,.1,.025,.1,5,S)}
    M['bare'+v]=up(b)}
  // igloo (dôme de blocs de neige + entrée)
  {const b=gbNew(),W1=mjglV(232,242,252),W2=mjglV(196,216,238),DK=mjglV(34,48,76);
    gbSphere(b,0,0,0,1.05,.85,1.05,14,W2,W1);gbBox(b,0,0,-.88,.5,.42,.5,W1,W1);gbQuad(b,[-.18,0,-1.14],[.18,0,-1.14],[.18,.3,-1.14],[-.18,.3,-1.14],DK);
    M.igloo=up(b)}
  // clôture (le long de la piste, 1 rangée de long)
  {const b=gbNew(),Wd=mjglV(150,106,64),S=mjglV(240,246,253);
    for(const z of[-.45,.45]){gbBox(b,0,0,z,.09,.62,.09,Wd,S)}
    for(const y of[.2,.42])gbBox(b,0,y,0,.06,.07,1,Wd,S);M.fence=up(b)}
  // souche enneigée
  {const b=gbNew(),T=mjglV(112,76,46);gbCyl(b,0,0,0,.26,.3,10,T,mjglV(190,150,100));gbSphere(b,0,.3,0,.27,.05,.27,8,mjglV(244,248,255));M.stump=up(b)}
  // poteau rayé (porte de slalom / borne) : 4 variantes
  const pole=(c1,c2,hc)=>{const b=gbNew(),n=6;for(let i=0;i<n;i++)gbCyl(b,0,i/n*.8,0,.045,.8/n,8,i%2?c1:c2);gbSphere(b,0,.84,0,.07,.07,.07,8,hc);return up(b)};
  M.poleR=pole(mjglV(226,52,56),mjglV(250,250,252),mjglV(226,52,56));M.poleG=pole(mjglV(36,176,82),mjglV(250,250,252),mjglV(36,176,82));
  M.poleY=pole(mjglV(255,210,58),mjglV(255,243,184),mjglV(255,210,58,.6));M.poleX=pole(mjglV(122,135,148),mjglV(170,180,190),mjglV(122,135,148));
  // fanion entre deux poteaux (largeur 1)
  const ban=(a,m,c)=>{const b=gbNew();b.ctr=[0,.6,5];for(let i=0;i<8;i++){const x0=i/8-.5,x1=(i+1)/8-.5,k0=i/8,k1=(i+1)/8,col=(k)=>k<.5?[a[0]+(m[0]-a[0])*k*2,a[1]+(m[1]-a[1])*k*2,a[2]+(m[2]-a[2])*k*2,.5]:[m[0]+(c[0]-m[0])*(k-.5)*2,m[1]+(c[1]-m[1])*(k-.5)*2,m[2]+(c[2]-m[2])*(k-.5)*2,.5];
      gbQuad(b,[x0,.74,0],[x1,.74,0],[x1,.62,0],[x0,.62,0],col(k0+.06),col(k1-.06),col(k1-.06),col(k0+.06))}return up(b)};
  M.banR=ban(mjglV(226,52,56),mjglV(255,255,255),mjglV(36,176,82));M.banY=ban(mjglV(255,210,58),mjglV(255,243,184),mjglV(255,210,58));M.banX=ban(mjglV(122,135,148),mjglV(170,180,190),mjglV(122,135,148));
  // tremplin
  {const b=gbNew(),Wd=mjglV(176,116,62),Wd2=mjglV(124,76,38),S=mjglV(232,244,255),S2=mjglV(255,255,255),O=mjglV(255,160,30,1);b.ctr=[0,.12,0];
    const w=.84,l=.8,h=.3;
    gbQuad(b,[-w/2,0,-l/2],[w/2,0,-l/2],[w/2,h,l/2],[-w/2,h,l/2],S,S,S2,S2);
    for(const sx of[-1,1]){gbTri(b,[sx*w/2,0,-l/2],[sx*w/2,0,l/2],[sx*w/2,h,l/2],Wd2);gbQuad(b,[sx*w/2,0,-l/2],[sx*(w/2-.08),0,-l/2],[sx*(w/2-.08),h,l/2],[sx*w/2,h,l/2],Wd);gbBox(b,sx*(w/2-.04),.03,0,.1,.04,.01,Wd)}
    gbQuad(b,[-w/2,0,l/2],[w/2,0,l/2],[w/2,h,l/2],[-w/2,h,l/2],Wd2);
    for(let i=0;i<3;i++){const t0=.12+i*.27,t1=t0+.12,y0=h*t0+.012,y1=h*t1+.012,z0=-l/2+l*t0,z1=-l/2+l*t1;gbQuad(b,[-.18,y0,z0],[0,y0+.002,z0+.07],[.18,y0,z0],[.12,y1,z1],O);gbQuad(b,[-.18,y0,z0],[.18,y0,z0],[.12,y1,z1],[-.12,y1,z1],O)}
    gbQuad(b,[-w/2,h,l/2],[w/2,h,l/2],[w/2,h+.012,l/2],[-w/2,h+.012,l/2],mjglV(255,255,255,1));
    M.ramp=up(b)}
  // étoile (prisme à 5 branches, brillante)
  {const b=gbNew(),Y=mjglV(255,214,60,.85),Y2=mjglV(255,240,150,.95),n=5,o=[],i2=[];for(let i=0;i<10;i++){const a=i/10*6.2832-1.5708,r=i%2?.45:1;o.push([Math.cos(a)*r,Math.sin(a)*r])}
    b.ctr=[0,0,0];for(let i=0;i<10;i++){const A=o[i],B=o[(i+1)%10];gbTri(b,[0,0,.12],[A[0],A[1],.0],[B[0],B[1],.0],Y2);gbTri(b,[0,0,-.12],[A[0],A[1],.0],[B[0],B[1],.0],Y2);gbQuad(b,[A[0],A[1],.12*0],[B[0],B[1],0],[B[0],B[1],.0],[A[0],A[1],0],Y)}M.star=up(b)}
  // chalet (4 variantes de murs)
  for(let v=0;v<4;v++){const b=gbNew(),Wl=[[196,98,72],[222,176,96],[104,138,166],[170,84,92]][v].map((q,i)=>q/255),w=1.9,d=1.4,h=1.05,R=[.34,.2,.17,.24][v];
    const wc=[Wl[0],Wl[1],Wl[2],0],roof=mjglV(238,244,252),dark=mjglV(60,40,36);
    gbBox(b,0,0,0,w,h,d,wc,wc);
    b.ctr=[0,h+.3,0];const ry=h+.55;                       // toit à 2 pans (faîtage le long de x)
    gbQuad(b,[-w/2-.12,h,-d/2-.1],[w/2+.12,h,-d/2-.1],[w/2+.12,ry,0],[-w/2-.12,ry,0],roof);gbQuad(b,[-w/2-.12,h,d/2+.1],[w/2+.12,h,d/2+.1],[w/2+.12,ry,0],[-w/2-.12,ry,0],roof);
    gbTri(b,[-w/2,h,-d/2],[-w/2,h,d/2],[-w/2,ry-.03,0],wc);gbTri(b,[w/2,h,-d/2],[w/2,h,d/2],[w/2,ry-.03,0],wc);
    gbBox(b,w*.28,h+.22,0,.2,.5,.2,mjglV(120,70,60),roof);
    const win=mjglV(255,214,120,1);b.ctr=null;b.up=false;
    for(const [wx,wy] of[[-.55,.52],[.1,.52],[.65,.52]])gbQuad(b,[wx-.14,wy-.14,-d/2-.01],[wx+.14,wy-.14,-d/2-.01],[wx+.14,wy+.16,-d/2-.01],[wx-.14,wy+.16,-d/2-.01],win);
    gbQuad(b,[-.12,.0,-d/2-.012],[.12,.0,-d/2-.012],[.12,.42,-d/2-.012],[-.12,.42,-d/2-.012],dark);
    M['chalet'+v]=up(b)}
  // lampadaire
  {const b=gbNew();gbCyl(b,0,0,0,.035,1.1,6,mjglV(40,44,56),mjglV(40,44,56),.025);gbSphere(b,0,1.16,0,.1,.1,.1,8,mjglV(255,226,150,1));gbCyl(b,0,1.27,0,.11,.03,8,mjglV(40,44,56));M.lamp=up(b)}
  // falaise (bloc de roche à sommet irrégulier, neige dessus)
  for(let v=0;v<3;v++){const b=gbNew(),R1=mjglV(94,74,100),R2=mjglV(150,126,150),S=mjglV(244,240,248);b.ctr=[0,.8,0];
    const tp=[[-.5,.7+rnd(v,1)*.5,-.5],[.5,.9+rnd(v,2)*.5,-.5],[.5,.8+rnd(v,3)*.5,.5],[-.5,1.0+rnd(v,4)*.4,.5]];
    gbQuad(b,[-.5,0,-.5],[.5,0,-.5],tp[1],tp[0],R1,R1,R2,R2);gbQuad(b,[-.5,0,.5],[.5,0,.5],tp[2],tp[3],R1,R1,R2,R2);
    gbQuad(b,[-.5,0,-.5],[-.5,0,.5],tp[3],tp[0],R1,R1,R2,R2);gbQuad(b,[.5,0,-.5],[.5,0,.5],tp[2],tp[1],R1,R1,R2,R2);gbQuad(b,tp[0],tp[1],tp[2],tp[3],S);M['cliff'+v]=up(b)}
  // cristal de glace
  for(let v=0;v<2;v++){const b=gbNew(),C0=mjglV(120,200,236,.25),C1=mjglV(226,248,255,.45);gbCone(b,0,0,0,.26,.8,6,C0,C1,.02);gbCone(b,.28,0,.1,.15,.5,5,C0,C1,.01);gbCone(b,-.24,0,-.1,.12,.38,5,C0,C1,.01);M['ice'+v]=up(b)}
  // arche de glace (demi-couronne de blocs + lumières)
  {const b=gbNew(),n=14,Ra=2.35,A0=mjglV(70,150,210,.1),A1=mjglV(210,240,255,.55);
    for(let i=0;i<n;i++){const a0=Math.PI-i*Math.PI/n,a1=Math.PI-(i+1)*Math.PI/n,x0=Math.cos(a0)*Ra,y0=Math.sin(a0)*Ra*.72,x1=Math.cos(a1)*Ra,y1=Math.sin(a1)*Ra*.72,t=.22;
      b.ctr=[0,0,0];gbQuad(b,[x0,y0,-t],[x1,y1,-t],[x1,y1,t],[x0,y0,t],A1);gbQuad(b,[x0*.88,y0*.88,-t],[x1*.88,y1*.88,-t],[x1*.88,y1*.88,t],[x0*.88,y0*.88,t],A0);
      gbQuad(b,[x0,y0,-t],[x1,y1,-t],[x1*.88,y1*.88,-t],[x0*.88,y0*.88,-t],A1);gbQuad(b,[x0,y0,t],[x1,y1,t],[x1*.88,y1*.88,t],[x0*.88,y0*.88,t],A1);
      if(i%2&&i<n-1)gbCone(b,x0*.9,y0*.9-.28,0,.05,.28,4,mjglV(200,236,255,.5),mjglV(240,252,255,.7),.0);
      if(i%3===1)gbSphere(b,x0*.92,y0*.92-.07,-.1,.05,.05,.05,6,mjglV(255,232,150,1))}
    M.arche=up(b)}
  // v3.179 : grotte de cristal (cristaux en verre, stalactites de glace, roches de caverne)
  {const C=CRL;
    for(let v=0;v<3;v++){M['cry'+v]=up(C.mkCrystals(v+2,v===0?7:9,v===1?1.5:1.1,null))}
    for(let v=0;v<2;v++)M['stal'+v]=up(C.mkStalactite(v+3,1.45,.2));
    M.stalC=up(C.mkStalCluster(5));M.shards=up(C.mkShards(4));M.bir=[1,2,3,4].map(v=>up(C.mkBirch(v)));M.fox=[0,1,2,3,4,5].map(p=>up(C.mkFox(p/6)));{const stl=[0,1].map(v=>{const o=C.mkStall(v);return{m:up(o.mesh),gl:o.glows}}),tre=C.mkXmasTree(1),lmp=C.mkLamp();
      const lt=[0,1].map(v=>up(C.mkStall(v,true).mesh));M.stallLite=lt;M.stall=stl;M.xtree=up(tre.mesh);M.xtreeG=tre.glows;M.xlamp=up(lmp.mesh);M.xlampG=lmp.glows;M.mkInfo={stall:stl.map(s=>s.m.n),lite:lt.map(s=>s.n),tree:M.xtree.n,lamp:M.xlamp.n,g:[stl[0].gl.length,tre.glows.length,lmp.glows.length]}}M.ring=up(C.mkRing(.4,.55,[255,70,60]));
  }
  // luge Davos en bois (patins cintrés, volute à l'avant, assise tressée rouge / crème / noir)
  {const b=gbNew(),V=mjglV,W=V(184,116,58),W2=V(122,74,34),L=V(222,180,118),Rr=V(196,40,48),Cr=V(240,228,205),Bk=V(30,24,26);
    const tube=(p,q,r,c,c2)=>gbLimb(b,p,q,r,r,6,c,c2||c);
    for(const sx of[-1,1]){const x=sx*.17;
      tube([x,.045,-.52],[x,.045,.4],.032,W,W2);
      let pp=null;for(let i=0;i<=10;i++){const a=-Math.PI/2+Math.PI*1.45*i/10,p=[x,.18+.135*Math.sin(a),.4+.135*Math.cos(a)];if(pp)tube(pp,p,.028,W,W2);pp=p}
      for(const z of[-.28,.18])tube([x,.05,z],[x*.95,.2,z],.022,L,W);
      tube([x*1.02,.225,-.42],[x*1.02,.225,.3],.02,L,W2)}
    const SC=[Rr,Cr,Bk,Cr,Rr,Cr,Bk];for(let i=0;i<7;i++)gbBox(b,0,.205,-.3+i*.062,.34,.022,.05,SC[i],SC[i]);
    gbBox(b,0,.18,-.3,.36,.03,.03,W2,W);gbBox(b,0,.18,.14,.36,.03,.03,W2,W);
    M.luge=up(b)}
  // ombre ronde (disque à plat) et disque lumineux
  {const b=gbNew(),D=mjglV(8,26,60,1);b.up=true;for(let i=0;i<14;i++){const a0=i/14*6.2832,a1=(i+1)/14*6.2832;gbTri(b,[0,0,0],[Math.cos(a0),0,Math.sin(a0)],[Math.cos(a1),0,Math.sin(a1)],D)}M.blob=up(b)}
  // arche d'arrivée (poteaux + damier + traverse)
  {const b=gbNew(),R=mjglV(216,58,58),W=mjglV(250,250,252),K=mjglV(30,30,38),Y=mjglV(255,210,58,.6);b.ctr=[0,1,0];
    for(const sx of[-1,1])for(let i=0;i<8;i++)gbCyl(b,sx*2.25,i*.22,0,.1,.22,10,i%2?R:W);
    for(const sx of[-1,1])gbSphere(b,sx*2.25,1.8,0,.16,.16,.16,8,Y);
    const n=18,x0=-2.25,dx=4.5/n;b.ctr=null;
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){const c=(i+j)%2?W:K,xa=x0+i*dx,ya=1.55+j*.17;gbQuad(b,[xa,ya,-.02],[xa+dx,ya,-.02],[xa+dx,ya+.17,-.02],[xa,ya+.17,-.02],c)}
    gbBox(b,0,1.52,0,4.5,.03,.08,R);gbBox(b,0,1.9,0,4.5,.03,.08,R);
    M.fin=up(b)}
  // petite borne (poteau rouge/blanc court)
  M.borne=pole(mjglV(216,48,58),mjglV(255,255,255),mjglV(216,48,58));
  return MJGL.mesh=M;
}
/* ---------- terrain : ruban continu (une fois par partie) ---------- */
const MJGL_X=[-30,-12,-6,-3.4,-2.5,-2.15,-2.05,-1.03,-.97,-.03,.03,.97,1.03,2.05,2.15,2.5,3.4,6,12,30];
const MJGL_DY=[.7,.9,.5,.42,.3,.05,0,0,0,0,0,0,0,0,.05,.3,.42,.5,.9,.7];
function mjglTerrain(s){
  const gl=MJGL.gl,easy=s.easy,yK=mjglYK(s);
  const THC=[[[222,236,252],[246,250,255]],[[255,226,232],[255,244,242]],[[150,168,216],[176,190,236]],[[172,218,250],[212,240,255]],[[78,64,138],[116,100,184]],[[228,237,250],[250,252,255]],[[196,206,232],[226,232,248]]];
  const b=gbNew();b.up=true;const R0=-3,R1=s.N+80,hz=r=>mjgHz(s,r)*yK;
  const col=(th,k,r)=>{const T=THC[th],v=.97+Math.sin(r*.7+k)*.03;let c;
    if(k===5||k===13)c=[96,128,180];else if(k===7||k===9||k===11)c=[170,190,226];else if(k>=6&&k<=12)c=T[1];else if(k===4||k===14||k===15)c=[T[0][0]-26,T[0][1]-14,T[0][2]-2];else c=T[0];
    return mjglV(c[0]*v,c[1]*v,c[2]*v)};
  for(let r=R0;r<R1;r++){
    const th0=mjgTheme(s,Math.max(0,r)),o0=mjgOff(s,r),o1=mjgOff(s,r+1),h0=hz(r),h1=hz(r+1);
    for(let k=0;k<MJGL_X.length-1;k++){
      const xa=MJGL_X[k],xb=MJGL_X[k+1],bump=(x,rr)=>(Math.abs(x)>2.4?.22*Math.sin(rr*.37+x*.8)+.12*Math.sin(rr*.91-x*.5):0);
      const A=[xa+o0,h0+MJGL_DY[k]+bump(xa,r),r],B=[xb+o0,h0+MJGL_DY[k+1]+bump(xb,r),r],C=[xb+o1,h1+MJGL_DY[k+1]+bump(xb,r+1),r+1],D=[xa+o1,h1+MJGL_DY[k]+bump(xa,r+1),r+1];
      gbQuad(b,A,B,C,D,col(th0,k,r));
    }
  }
  const t=gbUpload(gl,b);t.perRow=(MJGL_X.length-1)*6;t.r0=R0;t.r1=R1;return t;
}
/* ---------- v3.171 : tunnels dans la montagne (un maillage par tunnel, construit une fois par partie) ---------- */
const MJGL_TJ=16;
function mjglTunnel(s){
  const gl=MJGL.gl,yK=mjglYK(s),J=MJGL_TJ,RI=3.15,HI=3.05,res=[],hz=r=>mjgHz(s,r)*yK;
  const SN=mjglV(238,245,253),SN2=mjglV(206,220,240);
  for(const T of s.tun){
    const b=gbNew(),perRow=J*12;
    const inn=(r,j)=>{const a=j/J*Math.PI;return[mjgOff(s,r)+RI*Math.cos(a),hz(r)-.05+HI*Math.sin(a),r]};
    const fr=(r,j)=>{const a=j/J*Math.PI;return[mjgOff(s,r)+(RI+.55)*Math.cos(a),hz(r)-.05+(HI+.5)*Math.sin(a),r]};
    const hull=(r,j)=>{const a=j/J*Math.PI,k=1+.13*Math.sin(r*.31+j*1.7)+(mjtHash(r,j+60)-.5)*.2,w=1+.1*Math.sin(r*.19);
      return[mjgOff(s,r)+(RI+3.5*k*w)*Math.cos(a),hz(r)-.45+(HI+3.1*k)*Math.sin(a),r]};
    const rock=(r,j,k)=>{const q=.82+mjtHash(r*3+j,k)*.3;return mjglV(112*q,102*q,124*q)};
    const top=(j)=>Math.sin((j+.5)/J*Math.PI)>.6;
    for(let r=T.a;r<T.b;r++){
      const ax=[mjgOff(s,r+.5),hz(r+.5)+1.2,r+.5];
      for(let j=0;j<J;j++){
        const wood=r%4===0,c=wood?mjglV(66,50,44):rock(r,j,5),c2=wood?mjglV(66,50,44):rock(r+1,j,5);
        gbQuadO(b,inn(r,j),inn(r,j+1),inn(r+1,j+1),inn(r+1,j),ax,true,mjglV(c[0]*255*.62,c[1]*255*.62,c[2]*255*.7),mjglV(c[0]*255*.62,c[1]*255*.62,c[2]*255*.7),mjglV(c2[0]*255*.62,c2[1]*255*.62,c2[2]*255*.7),mjglV(c2[0]*255*.62,c2[1]*255*.62,c2[2]*255*.7))}
      for(let j=0;j<J;j++){
        const cc=top(j)?(mjtHash(r,j+90)<.3?SN2:SN):rock(r,j,6);
        gbQuadO(b,hull(r,j),hull(r,j+1),hull(r+1,j+1),hull(r+1,j),ax,false,cc)}
    }
    for(const [r,sg] of[[T.a,-1],[T.b,1]]){
      const ctr=[mjgOff(s,r),hz(r)+1.5,r-sg*6];
      for(let j=0;j<J;j++){
        gbQuadO(b,inn(r,j),inn(r,j+1),fr(r,j+1),fr(r,j),ctr,false,mjglV(176,170,190));
        const cc=top(j)?SN:rock(r,j,7);gbQuadO(b,fr(r,j),fr(r,j+1),hull(r,j+1),hull(r,j),ctr,false,cc,cc,cc,cc)}
    }
    res.push({m:gbUpload(gl,b),a:T.a,b:T.b,perRow});
  }
  return res;
}
/* ---------- v3.180 : la grotte = un vrai boyau creusé dans la roche (maillage lisse, bosselé, normales lissées) ---------- */
const MJGL_CJ=40,MJGL_CS=2;   // 40 segments autour de la section, 2 échantillons par rangée
// décalage (x,y) d'un point de la paroi par rapport à l'axe de la piste, rangée r (réelle), angle a (0 = droite, π/2 = plafond, π = gauche)
function mjglCaveP(s,r,a){
  const cv=mjgCaveRange(s),vn=CRL.vn,ca=Math.cos(a),sa=Math.sin(a);
  const m=CRL.sstep(0,12,Math.min(r-cv.a,cv.b-r));                       // 0 = bouche de la grotte (très évasée), 1 = plein boyau
  const bx=6.1+1.0*Math.sin(r*.043+s.ph[1])+.6*Math.sin(r*.11+s.ph[0]*2),by=5.9+.9*Math.sin(r*.06+s.ph[2])+.6*Math.sin(r*.17+s.ph[3]);
  const n1=vn(ca*1.6+s.ph[0],sa*1.6,r*.13,3),n2=vn(ca*3.4,sa*3.4+s.ph[1],r*.31,5),n3=vn(ca*8,sa*8,r*.7,9);
  const k=1+.14*n1+.07*n2+.03*n3;
  const alc=Math.max(0,vn(ca*1.2+4,sa*1.2,r*.07,11)-.38)*1.9;              // alcôves : renfoncements plus profonds
  const rx=(bx*k+alc*2.2)*(1+(1-m)*1.8),ry=(by*k+alc*1.4)*(1+(1-m)*1.1);
  return[rx*ca,ry*sa-.15*by]
}
function mjglCave(s){
  const gl=MJGL.gl,yK=mjglYK(s),cv=mjgCaveRange(s),J=MJGL_CJ,SS=MJGL_CS,rows=Math.max(1,Math.round((cv.b-cv.a)*SS)),hz=r=>mjgHz(s,r)*yK;
  const vn=CRL.vn,ss=CRL.sstep,A0=-.13*Math.PI,A1=1.13*Math.PI;
  const P=[],C=[];
  for(let i=0;i<=rows;i++){const r=cv.a+i/SS,ox=mjgOff(s,r),oy=hz(r);
    for(let j=0;j<=J;j++){const a=A0+(A1-A0)*j/J,d=mjglCaveP(s,r,a),x=ox+d[0],y=oy+d[1];
      P.push([x,y,r]);
      // couleur : roche violette, strates, taches ; veines minérales lumineuses (émissives)
      const ca=Math.cos(a),sa=Math.sin(a),n=vn(ca*2+s.ph[2],sa*2,r*.17,21),n2=vn(ca*6,sa*6,r*.5,22),st=.5+.5*Math.sin(y*2.6+n*3);
      let q=.7+.32*n+.14*n2+.1*st,col=[74*q,62*q,118*q];
      if(sa>.55)col=[col[0]*1.0,col[1]*.95,col[2]*1.06];
      const vv=vn(ca*2.4+7,sa*2.4+s.ph[3],r*.2,31),w=1-ss(0,.1,Math.abs(vv)),hue=vn(ca+2,sa,r*.05,33)>0;
      const e=w*(1-.5*ss(.3,1,Math.abs(sa)));
      if(w>0){const vc=hue?[60,230,255]:[255,80,210];col=[col[0]+(vc[0]-col[0])*w,col[1]+(vc[1]-col[1])*w,col[2]+(vc[2]-col[2])*w]}
      C.push(mjglV(col[0],col[1],col[2],e*.9))}}
  // normales lissées (dirigées vers l'axe)
  const N=P.map(()=>[0,0,0]),id=(i,j)=>i*(J+1)+j;
  const tri=(a,b,c)=>{const A=P[a],B=P[b],Cc=P[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=Cc[0]-A[0],vy=Cc[1]-A[1],vz=Cc[2]-A[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const ax=(A[0]+B[0]+Cc[0])/3,ay=(A[1]+B[1]+Cc[1])/3,az=(A[2]+B[2]+Cc[2])/3,r=az,cx=mjgOff(s,r),cy=hz(r)+1.2;
    if(nx*(cx-ax)+ny*(cy-ay)<0){nx=-nx;ny=-ny;nz=-nz}
    for(const q of[a,b,c]){N[q][0]+=nx;N[q][1]+=ny;N[q][2]+=nz}};
  for(let i=0;i<rows;i++)for(let j=0;j<J;j++){tri(id(i,j),id(i,j+1),id(i+1,j+1));tri(id(i,j),id(i+1,j+1),id(i+1,j))}
  for(const n of N){const l=Math.hypot(n[0],n[1],n[2])||1;n[0]/=l;n[1]/=l;n[2]/=l}
  const b=gbNew(),push=q=>{b.p.push(P[q][0],P[q][1],P[q][2]);b.n.push(N[q][0],N[q][1],N[q][2]);b.c.push(C[q][0],C[q][1],C[q][2],C[q][3])};
  for(let i=0;i<rows;i++)for(let j=0;j<J;j++){push(id(i,j));push(id(i,j+1));push(id(i+1,j+1));push(id(i,j));push(id(i+1,j+1));push(id(i+1,j))}
  const m=gbUpload(gl,b);m.perRow=J*6*1;m.rows=rows;m.a=cv.a;m.b=cv.b;return m;
}
/* ---------- affichage ---------- */
let mjglHaloT=null,mjglPuffT=null,mjglSignT=null,mjglVig=null;
function mjglCircleTex(){
  if(mjglHaloT)return mjglHaloT;
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  return mjglHaloT=mjglTex('halo',c);
}
function mjglSignTex(){
  if(mjglSignT)return mjglSignT;
  const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,80);gr.addColorStop(0,'#e23b3b');gr.addColorStop(1,'#a81f28');g.fillStyle=gr;rrect(g,4,4,248,72,16);g.fill();g.lineWidth=6;g.strokeStyle='#ffd23a';g.stroke();
  g.fillStyle='#fff';g.font='bold 44px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ARRIVÉE',128,42);
  return mjglSignT=mjglTex('sign',c);
}
const MJGL_CRC=[[40,225,255],[255,70,200],[255,190,50],[70,255,150],[155,95,255]];
const MJGL_TINT=[[1,1,1],[1.04,.92,.88],[.62,.70,.92],[.86,1,1.12],[.8,.8,1.02],[1.03,1.01,1.04],[.8,.82,1.02]],MJGL_FOG=[[226,238,252],[250,232,238],[150,168,214],[176,214,244],[12,9,28],[228,226,240],[58,64,108]];
// v3.185 : relief plus marqué (×1,7) + pente ressentie : la luge et la caméra suivent la pente, secousses sur les bosses
const mjglYK=s=>(s.easy?.09:.15)/.34*1.7;
const mjglBump=r=>Math.sin(r*4.9)*.5+Math.sin(r*11.3+1)*.3+Math.sin(r*23.1+2)*.2;
function mjgDrawGL(g,s,W,H,tm){
  const G=mjglInit();
  if(!G){return mjgDraw(g,s,W,H,tm)}
  const gl=G.gl,M=mjglMeshes(),pos=s.pos,easy=s.easy,yK=mjglYK(s);
  if(!s.glTrack){if(G.track)gl.deleteBuffer(G.track.vb);G.track=mjglTerrain(s);s.glTrack=true;
    if(G.tunM)for(const q of G.tunM)gl.deleteBuffer(q.m.vb);G.tunM=mjglTunnel(s);
    if(G.caveM)gl.deleteBuffer(G.caveM.vb);G.caveM=mjglCave(s)}
  // v3.171 : caméra qui bascule vers une vue basse dans un tunnel (retour doux à la sortie)
  {const dts=Math.min(.1,Math.max(0,tm-(s.tkT==null?tm:s.tkT)));s.tkT=tm;
    const inT=s.tun.some(T=>pos>=T.a-3&&pos<=T.b+.5)?1:0;s.tk+=(inT-s.tk)*(1-Math.exp(-(inT?5:2.6)*dts))}
  const tk=s.tk;
  const vit=easy?0:Math.min(1,Math.max(0,(s.speed-4)/12));
  // fond (ciel) en 2D, avec fondu quand le décor change
  const th=mjgTheme(s,pos+10);
  if(s.thCur==null){s.thCur=th;s.thPrev=th;s.thT0=-9}
  if(th!==s.thCur){s.thPrev=s.thCur;s.thCur=th;s.thT0=tm}
  const fa=Math.min(1,(tm-s.thT0)/1.5);
  g.drawImage(mjgBG(s,W,H,s.thPrev),0,0);if(fa>0&&s.thPrev!==s.thCur){g.globalAlpha=fa;g.drawImage(mjgBG(s,W,H,s.thCur),0,0);g.globalAlpha=1}
  // caméra
  const cvw=g.canvas.width,cvh=g.canvas.height;if(G.cv.width!==cvw||G.cv.height!==cvh){G.cv.width=cvw;G.cv.height=cvh}
  const offP=mjgOff(s,pos),hzP=mjgHz(s,pos)*yK,bob=Math.sin(tm*17)*.012*vit+(Math.random()-.5)*.03*vit*vit;
  // pente sous la luge (montée > 0, descente < 0) lissée, et petites bosses fines qui secouent plus fort quand on va vite
  const slN=(mjgHz(s,pos+1.2)-mjgHz(s,pos-.4))*yK/1.6;
  {const dts2=Math.min(.1,Math.max(0,tm-(s.slT==null?tm:s.slT)));s.slT=tm;s.slS=(s.slS==null?slN:s.slS)+(slN-(s.slS==null?slN:s.slS))*(1-Math.exp(-7*dts2))}
  const slope=s.slS,slAng=Math.atan(slope),bmp=mjglBump(pos)*(.25+.75*Math.min(1,s.speed/12))*(s.air?0:1);
  const fov=(58+9*vit)*Math.PI/180,pitch=Math.atan((.6-.17*tk)*Math.tan(fov/2))-Math.max(-.2,Math.min(.2,slAng>0?slAng*.25:slAng*.55)),yaw=Math.max(-.12,Math.min(.12,(mjgOff(s,pos+8)-offP)*.05)),roll=-Math.max(-.05,Math.min(.05,(mjgOff(s,pos+5)-offP)*.06));
  const eye=[offP,hzP+MJGL_CAMH-.85*tk+bob+bmp*.035,-2.55],VP=mjglVP(eye,yaw,pitch,roll,fov,cvw/cvh);
  gl.viewport(0,0,cvw,cvh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  // couleur de brume = mélange des décors
  const fc0=MJGL_FOG[s.thPrev],fc1=MJGL_FOG[s.thCur],fog=[0,1,2].map(i=>((fc0[i]+(fc1[i]-fc0[i])*(fa>0?fa:1))*(1-.5*tk)+[70,78,120][i]*.5*tk)/255);
  const gl1=gl.useProgram(G.p1),U=G.u1;gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3f(U.uFog,fog[0],fog[1],fog[2]);gl.uniform2f(U.uF,10,40);gl.uniform1f(U.uAlpha,1);
  // grotte : obscurité + lumières ponctuelles portées par les cristaux proches
  {const kc=(s.thCur===4?(fa>0?fa:1):0)+(s.thPrev===4&&s.thCur!==4?1-(fa>0?fa:1):0),cK=Math.max(0,Math.min(1,kc));
    gl.uniform1f(U.uDark,1-.8*cK);let nl=0;
    if(cK>0){const c=[],hh=mjtHash,r0c=Math.floor(pos)-1,r1c=Math.floor(pos)+30;
      for(let r=r0c;r<=r1c;r++){if(r<0||mjgTheme(s,r)!==4)continue;const z=r-pos,yy=mjgHz(s,r)*yK,ox=mjgOff(s,r);
        for(const sd of[-1,1]){const wp=Math.abs(mjglCaveP(s,r,sd>0?.02:Math.PI-.02)[0]);
          if(r%2===(sd>0?0:1)){const k=(r+(sd>0?1:2))%3,sc=.9+hh(r,86)*.9;c.push({x:sd*Math.max(2.9,Math.min(wp-1.1,3.2+hh(r,85)*2.4))+ox,y:yy+.7*sc,z,R:6+sc*1.6,k:(r+k)%MJGL_CRC.length,w:1})}
          if(r%13===(sd>0?4:10)){const sc=2.4+hh(r,90)*.8,k=(r+3)%3;c.push({x:sd*(wp-1.6)+ox,y:yy+1.4*sc,z,R:10,k:(r*2+k)%MJGL_CRC.length,w:1.5})}}}
      c.sort((a,b)=>Math.abs(a.z-4)-Math.abs(b.z-4));
      const LP=new Float32Array(32),LC=new Float32Array(24);nl=Math.min(8,c.length);
      for(let i=0;i<nl;i++){const o=c[i],col=MJGL_CRC[o.k];LP.set([o.x,o.y,o.z,o.R],i*4);LC.set([col[0]/255*.85*o.w*cK,col[1]/255*.85*o.w*cK,col[2]/255*.85*o.w*cK],i*3)}
      gl.uniform4fv(U.uL,LP);gl.uniform3fv(U.uLC,LC)}
    gl.uniform1i(U.uNL,nl)}
  const A=G.p1;if(!G.loc){G.loc={p:gl.getAttribLocation(A,'aP'),n:gl.getAttribLocation(A,'aN'),c:gl.getAttribLocation(A,'aC')};}
  let bound=null;const L=G.loc;
  const bind=m=>{if(bound===m)return;bound=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.enableVertexAttribArray(L.p);gl.enableVertexAttribArray(L.n);gl.enableVertexAttribArray(L.c);
    gl.vertexAttribPointer(L.p,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(L.n,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(L.c,4,gl.FLOAT,false,40,24)};
  const M4=new Float32Array(16);
  const draw=(m,x,y,z,sx,sy,sz,ry,tint,alpha,first,count,pt)=>{
    bind(m);const c=Math.cos(ry||0),sn=Math.sin(ry||0),cp=Math.cos(pt||0),sp=Math.sin(pt||0);   // pt = tangage (nez en l'air si > 0)
    M4[0]=sx*c;M4[1]=0;M4[2]=-sx*sn;M4[3]=0;M4[4]=-sy*sn*sp;M4[5]=sy*cp;M4[6]=-sy*c*sp;M4[7]=0;M4[8]=sz*sn*cp;M4[9]=sz*sp;M4[10]=sz*c*cp;M4[11]=0;M4[12]=x;M4[13]=y;M4[14]=z;M4[15]=1;
    gl.uniformMatrix4fv(U.uM,false,M4);gl.uniform3f(U.uTint,tint[0],tint[1],tint[2]);gl.uniform1f(U.uAlpha,alpha==null?1:alpha);
    gl.drawArrays(gl.TRIANGLES,first||0,count||m.n);
  };
  const wx=(r,c)=>mjgOff(s,r)+c,wy=r=>mjgHz(s,r)*yK;
  const TI=r=>MJGL_TINT[mjgTheme(s,Math.max(0,r))],one=[1,1,1];
  // terrain
  const T=G.track,rA=Math.max(T.r0,Math.floor(pos)-3),rB=Math.min(T.r1-1,Math.floor(pos)+44);
  {const tt=TI(pos+8),k2=1-.4*tk;draw(T,0,0,-pos,1,1,1,0,[tt[0]*k2,tt[1]*k2,tt[2]*k2],1,(rA-T.r0)*T.perRow,(rB-rA+1)*T.perRow)}
  const tunTint=[.82,.86,1.0],tunOf=r=>{for(const q of s.tun)if(r>=q.a-1&&r<=q.b+1)return q;return null};
  if(G.tunM)for(const q of G.tunM){
    const ra=Math.max(q.a,Math.floor(pos)-3),rb=Math.min(q.b-1,Math.floor(pos)+38);
    if(rb>=ra)draw(q.m,0,0,-pos,1,1,1,0,tunTint,1,(ra-q.a)*q.perRow,(rb-ra+1)*q.perRow);
    const fb=(q.b-q.a)*q.perRow,fc=MJGL_TJ*12;
    if(q.a-pos<40&&q.a-pos>-8)draw(q.m,0,0,-pos,1,1,1,0,tunTint,1,fb,fc);
    if(q.b-pos<40&&q.b-pos>-8)draw(q.m,0,0,-pos,1,1,1,0,tunTint,1,fb+fc,fc);
  }
  if(G.caveM){const q=G.caveM,ra=Math.max(q.a,Math.floor(pos)-3),rb=Math.min(q.b-1,Math.floor(pos)+40);
    if(rb>=ra){const i0=Math.floor((ra-q.a)*MJGL_CS),i1=Math.min(q.rows-1,Math.ceil((rb+1-q.a)*MJGL_CS));draw(q,0,0,-pos,1,1,1,0,[1.3,1.25,1.45],1,i0*q.perRow,(i1-i0+1)*q.perRow)}}
  const r0=Math.floor(pos)-2,r1=Math.floor(pos)+34;
  const shadows=[],glows=[],glass=[];
  // décor des bords + obstacles (profondeur gérée par le tampon de profondeur)
  for(let r=r1;r>=r0;r--){
    const z=r-pos,Rw=s.rows[r],y=wy(r),Tt=mjgTheme(s,Math.max(0,r)),h1=mjtHash,tq=tunOf(r),dansT=tq&&r>=tq.a&&r<=tq.b,tn=dansT?tunTint:TI(r);
    if(dansT&&r%4===2){for(const sd of[-1,1]){const lx=sd*2.4+mjgOff(s,r);draw(M.tlamp,lx,y+1.75,z,1,1,1,0,one);glows.push([lx,y+1.9,z,1.5,[255,206,130]])}}
    if(dansT&&r===tq.b)glows.push([mjgOff(s,r),y+1.4,z,7,[255,255,255]]);
    if(r>2&&!tq){
      if(Tt===0){
        for(const sd of[-1,1]){if(r%5===(sd>0?1:3)&&h1(r,50+sd)<.8)draw(M['bare'+(r%2)],sd*(3.3+h1(r,51)*1.2)+mjgOff(s,r),y+.1,z,1.1+h1(r,52)*.5,1.1+h1(r,53)*.5,1.1,h1(r,54)*6,tn);
          if(r%7===(sd>0?2:5))draw(M.stump,sd*(2.9+h1(r,55)*.8)+mjgOff(s,r),y+.05,z,1,1,1,0,tn);
          if(h1(Math.floor(r/5),56+sd)<.42)draw(M.fence,sd*2.85+mjgOff(s,r),y+.02,z,1,1,1,0,tn)}
        for(const sd of[-1,1]){if(h1(r,sd>0?4:3)<.72){const sc=1.2+h1(r,sd>0?6:5)*.8,x=sd*(2.6+h1(r,sd>0?2:1)*1.5)+mjgOff(s,r);draw(M['tree'+Math.floor(h1(r,15+sd)*3)],x,y+Math.sin(r*.37+x*.8)*.22,z,sc*.9,sc,sc*.9,h1(r,9)*6,tn)}
          if(r%2===0&&h1(r,20+sd)<.85){const sc=1.6+h1(r,22)*.9,x=sd*(6+h1(r,23)*5)+mjgOff(s,r);draw(M['tree'+Math.floor(h1(r,24)*3)],x,y+.3,z,sc,sc*1.05,sc,h1(r,25)*6,tn)}}
      }else if(Tt===1){
        for(const sd of[-1,1]){if(r%3===(sd>0?0:1))draw(M['rock'+(r%3)],sd*(2.8+h1(r,60)*.9)+mjgOff(s,r),y+.05,z,1+h1(r,61),1+h1(r,62)*.6,1+h1(r,63),h1(r,64)*6,tn);
          if(r%6===(sd>0?2:4))draw(M['bare'+(r%2)],sd*(8.5+h1(r,65)*3)+mjgOff(s,r),y+.6,z,1.4,1.5,1.4,h1(r,66)*6,tn)}
        for(const sd of[-1,1]){const hh=1.8+h1(r,7+(sd>0?1:0))*1.4;draw(M['cliff'+(r%3)],sd*(3.4+1.2)+mjgOff(s,r),y+.1,z,3.2,hh*1.5,1.05,0,tn)}
      }else if(Tt===2){
        if(r%11===5)draw(M.igloo,(h1(r,70)<.5?-1:1)*(3.6+h1(r,71)*.6)+mjgOff(s,r),y+.05,z,1,1,1,0,tn);
        if(r%9===4)for(const sd of[-1,1])draw(M.snow,sd*(2.9+h1(r,72)*.5)+mjgOff(s,r),y,z,.85,.85,.85,sd*.5,tn);
        if(h1(Math.floor(r/4),73)<.4)for(const sd of[-1,1])draw(M.fence,sd*2.85+mjgOff(s,r),y+.02,z,1,1,1,0,tn);
        if(r%3===0)for(const sd of[-1,1])draw(M['chalet'+Math.floor(h1(r,10+(sd>0?1:0))*4)],sd*(3.7+h1(r,40)*.4)+mjgOff(s,r),y+.1,z,1,1,1,sd>0?Math.PI/2*0:0,tn);
        if(r%4===1){draw(M.lamp,-2.7+mjgOff(s,r),y,z,1,1,1,0,tn);draw(M.lamp,2.7+mjgOff(s,r),y,z,1,1,1,0,tn);glows.push([-2.7+mjgOff(s,r),y+1.16,z,.8,[255,226,150]],[2.7+mjgOff(s,r),y+1.16,z,.8,[255,226,150]])}
        if(r%2===0)for(const sd of[-1,1]){const sc=1.3+h1(r,30)*.6;draw(M['tree'+(r%3)],sd*(7.5+h1(r,31)*3)+mjgOff(s,r),y+.3,z,sc,sc,sc,0,tn)}
      }else if(Tt===4){
        for(const sd of[-1,1]){const ox=mjgOff(s,r);
          // cristaux posés contre la paroi (près du bord de la grotte)
          if(r%2===(sd>0?0:1)){const k=(r+(sd>0?1:2))%3,wp=Math.abs(mjglCaveP(s,r,sd>0?.02:Math.PI-.02)[0]),x=sd*Math.max(2.9,Math.min(wp-1.1,3.2+h1(r,85)*2.4))+ox,sc=.9+h1(r,86)*.9;
            glass.push([M['cry'+k],x,y+.02,z,sc,sc,sc,h1(r,87)*6,tn]);if(r<pos+24)glows.push([x,y+.7*sc,z,1.2*sc,MJGL_CRC[(r+k)%MJGL_CRC.length].map(v=>v*.55)])}
          // gros cristal géant dans une alcôve
          if(r%13===(sd>0?4:10)){const wp=Math.abs(mjglCaveP(s,r,sd>0?.02:Math.PI-.02)[0]),x=sd*(wp-1.6)+ox,sc=2.4+h1(r,90)*.8,k=(r+3)%3;
            glass.push([M['cry'+k],x,y-.1,z,sc,sc,sc,h1(r,91)*6,tn]);glows.push([x,y+1.4*sc,z,2.4*sc,MJGL_CRC[(r*2+k)%MJGL_CRC.length].map(v=>v*.6)])}
          // grappes de stalactites accrochées à la voûte
          if(r%3===(sd>0?1:2)){const a=Math.PI/2+sd*(.12+h1(r,88)*.55),d=mjglCaveP(s,r,a);
            draw(M.stalC,ox+d[0]*.96,y+d[1]+.15,z,1.7+h1(r,92)*.9,1.7+h1(r,93)*.9,1.7+h1(r,92)*.9,h1(r,89)*6,tn)}}
      }else if(Tt===5){   // v3.182 : forêt de bouleaux enneigés
        for(const sd of[-1,1]){const ox=mjgOff(s,r);
          if(r%2===(sd>0?0:1)){const sc=.95+h1(r,100)*.5;draw(M.bir[(r+(sd>0?1:0))%4],sd*(3.15+h1(r,101)*3.2)+ox,y+.05,z,sc,sc*(.95+h1(r,102)*.25),sc,h1(r,103)*6,tn)}
          if(r%3===(sd>0?1:2)){const sc=1.2+h1(r,104)*.6;draw(M.bir[(r*2+(sd>0?0:3))%4],sd*(7+h1(r,105)*4.5)+ox,y+.05,z,sc,sc*1.1,sc,h1(r,106)*6,tn)}
          if(r%9===(sd>0?3:7))draw(M.stump,sd*(2.9+h1(r,107)*.7)+ox,y+.05,z,1,1,1,0,tn)}
      }else if(Tt===6){   // v3.183 : marché de Noël
        const rot=(g,sd)=>{const a=sd>0?Math.PI/2:-Math.PI/2,c=Math.cos(a),sn=Math.sin(a);return g};
        for(const sd of[-1,1]){const ox=mjgOff(s,r),ry=sd>0?Math.PI/2:-Math.PI/2,cc=Math.cos(ry),sn=Math.sin(ry);
          const put=(m,gl,x,zz,yy)=>{draw(m,x+ox,y+.02,z+zz,1,1,1,ry,tn);if(gl&&r<pos+22)for(const q of gl)glows.push([x+ox+q[0]*cc+q[2]*sn,y+.02+q[1],z+zz-q[0]*sn+q[2]*cc,q[3],q[4]])};
          if(r%4===(sd>0?0:2)){const v=(r+(sd>0?1:0))%2;if(z<12)put(M.stall[v].m,M.stall[v].gl,sd*4.3,0);else draw(M.stallLite[v],sd*4.3+ox,y+.02,z,1,1,1,ry,tn)}
          if(r%4===(sd>0?1:3)){draw(M.xlamp,sd*2.75+ox,y,z,1,1,1,sd>0?Math.PI:0,one);if(r<pos+22)for(const q of M.xlampG)glows.push([sd*2.75+ox+q[0]*(sd>0?-1:1),y+q[1],z,q[3],q[4]])}
          if(r%19===(sd>0?6:15)){draw(M.xtree,sd*7.2+ox,y,z,1.1,1.1,1.1,h1(r,120)*6,one);if(r<pos+26)for(const q of M.xtreeG)glows.push([sd*7.2+ox+q[0]*1.1,y+q[1]*1.1,z+q[2]*1.1,q[3]*1.1,q[4]])}}
      }else{
        for(const sd of[-1,1]){draw(M['ice'+(r%2)],sd*(2.9+h1(r,5)*.8)+mjgOff(s,r),y+.05,z,1.6,1.5+h1(r,6),1.6,h1(r,7)*6,tn);if(r%2)draw(M['ice'+((r+1)%2)],sd*(4.4+h1(r,8)*1.5)+mjgOff(s,r),y+.1,z,2.1,2.2+h1(r,9)*1.5,2.1,h1(r,3)*6,tn)}
        if(r%3===1)for(const sd of[-1,1])draw(M['tree'+(r%3)],sd*(7+h1(r,75)*4)+mjgOff(s,r),y+.3,z,1.8,1.9,1.8,h1(r,76)*6,tn);
        if(r%7===2)draw(M['bare'+(r%2)],(h1(r,77)<.5?-1:1)*(3.3+h1(r,78))+mjgOff(s,r),y+.1,z,1.2,1.2,1.2,h1(r,79)*6,tn);
      }
      if(r%4===0)for(const sx of[-2.25,2.25])draw(M.borne,sx+mjgOff(s,r),y,z,1,.8,1,0,tn);
    }
    if(r===s.N){draw(M.fin,mjgOff(s,r),y,z,1,1,1,0,tn);glows.push([mjgOff(s,r)-2.25,y+1.8,z,.7,[255,210,58]],[mjgOff(s,r)+2.25,y+1.8,z,.7,[255,210,58]]);continue}
    if(!Rw||r>s.N)continue;
    if(Rw.g>=0){const x0=wx(r,Rw.g-1.5-.46),x1=wx(r,Rw.g-1.5+.46),st=Rw.gs,pa=st==='ok'?M.poleY:(st==='ko'?M.poleX:M.poleR),pb=st==='ok'?M.poleY:(st==='ko'?M.poleX:M.poleG),bn=st==='ok'?M.banY:(st==='ko'?M.banX:M.banR);
      draw(pa,x0,y,z,1,1.1,1,0,tn);draw(pb,x1,y,z,1,1.1,1,0,tn);draw(bn,(x0+x1)/2,y+Math.sin(tm*5+r)*.01,z,x1-x0,1.1,1,0,tn,st==='ko'?.7:1);
      shadows.push([(x0+x1)/2,y+.01,z,.5,.08,.28])}
    if(Rw.r>=0){const x=wx(r,Rw.r-1.5);draw(M.ramp,x,y,z,1,1,1,0,tn);shadows.push([x,y+.01,z,.5,.5,.3])}
    if(Rw.st>=0&&!Rw.stg){const x=wx(r,Rw.st-1.5),yy=y+.95+Math.sin(tm*4+r)*.07;draw(M.star,x,yy,z,.3,.3,.3,tm*2+r,one);glows.push([x,yy+.1,z,.9,[255,210,60]])}
    for(const o of Rw.o){
      let c=o.lane,mv=false,dir=1;
      if(o.kind==='deer'||o.kind==='hog'||o.kind==='fox'){const q=Math.max(0,Math.min(1,(8-(r-pos))/6));c=o.from+(o.lane-o.from)*q;mv=q>0&&q<1;dir=o.lane>=o.from?1:-1;if(o.lane===o.from)dir=1}
      const x=wx(r,c-1.5),sc=easy?1.25:1,al=(o.hit&&o.kind!=='deer'&&o.kind!=='hog'&&o.kind!=='fox'&&r<pos+1)?.55:1;
      if(o.kind==='rock')draw(M['rock'+(Math.floor(o.seed)%3)],x,y,z,sc*(1+o.seed%.2),sc,sc*(1+o.seed%.2),o.seed,tn,al);
      else if(o.kind==='trunk')draw(M.trunk,x,y,z,sc,sc,sc,0,tn,al);
      else if(o.kind==='snow')draw(M.snow,x,y,z,sc,sc,sc,0,tn,al);
      else if(o.kind==='stal'){const dd=r-pos;   // anneau rouge au sol, puis la stalactite tombe et se plante
        if(dd<18&&dd>-1){const ra=Math.min(1,(18-dd)/6),pu=.55+.45*Math.sin(tm*9);if(dd>5.5)draw(M.ring,x,y+.03,z,sc*(1.5+.15*Math.sin(tm*9)),1,sc*(1.5+.15*Math.sin(tm*9)),0,one,Math.min(1,ra*pu*1.4));
          const hf=dd>9?6:dd>5.5?(dd-5.5)/3.5*6:0;
          if(dd<=9){draw(M['stal'+(Math.floor(o.seed)%2)],x,y+1.42*sc+hf,z,sc,sc,sc,o.seed,tn,al);if(dd<=5.5){draw(M.shards,x,y,z,sc*1.2,sc,sc*1.2,o.seed,tn,al)}}}}
      else if(o.kind==='hog')draw(M['hog'+(mv&&Math.floor(tm*9)%2?1:0)],x,y,z,dir*sc*.69,sc*.69,sc*.69,0,tn);
      else if(o.kind==='fox')draw(M.fox[mv?Math.floor(tm*12+o.seed)%6:0],x,y,z,dir*sc*.88,sc*.88,sc*.88,0,tn);
      else draw(M['deer'+(mv?Math.floor(tm*7+o.seed)%6:0)],x,y,z,dir*sc*1.05,sc*1.05,sc,0,tn);
      shadows.push([x,y+.01,z,.42*sc,.3*sc,.28]);
    }
  }
  // v3.179 : cristaux en verre (transparents, du plus loin au plus proche)
  if(glass.length){gl.useProgram(G.p3);const U3=G.u3,L3=G.loc3||(G.loc3={p:gl.getAttribLocation(G.p3,'aP'),n:gl.getAttribLocation(G.p3,'aN'),c:gl.getAttribLocation(G.p3,'aC')});
    gl.uniformMatrix4fv(U3.uVP,false,VP);gl.uniform3f(U3.uFog,fog[0],fog[1],fog[2]);gl.uniform2f(U3.uF,10,40);gl.uniform3f(U3.uEye,eye[0],eye[1],eye[2]);gl.depthMask(false);
    for(const q of glass){const m=q[0];gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.enableVertexAttribArray(L3.p);gl.enableVertexAttribArray(L3.n);gl.enableVertexAttribArray(L3.c);
      gl.vertexAttribPointer(L3.p,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(L3.n,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(L3.c,4,gl.FLOAT,false,40,24);
      const c=Math.cos(q[7]),sn=Math.sin(q[7]);M4[0]=q[4]*c;M4[1]=0;M4[2]=-q[4]*sn;M4[3]=0;M4[4]=0;M4[5]=q[5];M4[6]=0;M4[7]=0;M4[8]=q[6]*sn;M4[9]=0;M4[10]=q[6]*c;M4[11]=0;M4[12]=q[1];M4[13]=q[2];M4[14]=q[3];M4[15]=1;
      gl.uniformMatrix4fv(U3.uM,false,M4);gl.uniform3f(U3.uTint,q[8][0],q[8][1],q[8][2]);gl.uniform1f(U3.uAlpha,.74);gl.drawArrays(gl.TRIANGLES,0,m.n)}
    gl.disableVertexAttribArray(L3.n);gl.disableVertexAttribArray(L3.c);gl.enableVertexAttribArray(L.p);bound=null;gl.useProgram(G.p1)}
  // ombres rondes + halos lumineux (transparents)
  gl.depthMask(false);gl.useProgram(G.p1);
  const sx0=wx(pos+.2,s.lx-1.5),syP=wy(pos+.2),air=s.air?Math.sin(Math.PI*s.air.t/s.air.dur):0;
  shadows.push([sx0,syP+.01,pos+.2-pos,.3*(1-air*.35),.22*(1-air*.35),.3]);
  for(const [x,y,z,rx,rz,a] of shadows)draw(M.blob,x,y,z,rx,1,rz,0,one,a);
  // luge + Père Noël (image)
  gl.depthMask(true);
  // rampe (v3.175) : la luge monte la pente (tangage), décolle, plane (nez qui s'abaisse), retombe et se rééquilibre
  const RL=.52,SL=.375,hR=u=>SL*Math.max(0,Math.min(.8,u));let tang=0,lift=0;
  if(s.air){const a=Math.min(1,s.air.t/s.air.dur);tang=.27-.5*a;lift=.165*(1-a)+.55*Math.sin(Math.PI*a)}
  else{
    for(let k=Math.floor(pos)-1;k<=Math.floor(pos)+2;k++){const Rk=s.rows[k];
      if(Rk&&Rk.r===s.lane&&k<=s.N){const xc=pos+.2-(k-.4),hf=hR(xc+RL),hr=hR(xc-RL);if(xc+RL>0&&xc-RL<.8){tang=Math.atan2(hf-hr,2*RL);lift=(hf+hr)/2}}}
    if(s.pop>0&&!lift){const tau=.35-s.pop;tang=-.23*Math.exp(-9*tau)*Math.cos(15*tau)}
  }
  if(tang<0)lift=Math.max(lift,RL*Math.sin(-tang));         // le nez ne s'enfonce jamais dans la neige
  if(!s.air){tang+=Math.max(-.5,Math.min(.5,slAng*.9));lift+=Math.max(0,bmp)*.05}
  if(tang<0)lift=Math.max(lift,RL*Math.sin(-tang));
  const sz=.2,sxw=sx0,sy=syP+lift,cpt=Math.cos(tang),spt=Math.sin(tang);
  draw(M.luge,sxw,sy,sz,1,1,1,(s.lane-s.lx)*.3,TI(pos),1,undefined,undefined,tang);
  // sprites : Père Noël, poussière de neige, halos
  gl.depthMask(false);gl.useProgram(G.p2);const U2=G.u2;gl.uniformMatrix4fv(U2.uVP,false,VP);gl.uniform1i(U2.uT,0);gl.activeTexture(gl.TEXTURE0);
  const aq=gl.getAttribLocation(G.p2,'aQ');gl.bindBuffer(gl.ARRAY_BUFFER,G.qb);gl.enableVertexAttribArray(aq);gl.vertexAttribPointer(aq,2,gl.FLOAT,false,0,0);
  if(bound){gl.disableVertexAttribArray(L.n);gl.disableVertexAttribArray(L.c)}
  const spr=(tex,x,y,z,w,h,rot,fl,al,tint)=>{if(!tex)return;gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform3f(U2.uC,x,y,z);gl.uniform2f(U2.uS,w,h);gl.uniform1f(U2.uRot,rot||0);gl.uniform1f(U2.uFl,fl||1);gl.uniform1f(U2.uAlpha,al==null?1:al);const t=tint||one;gl.uniform3f(U2.uTint,t[0],t[1],t[2]);gl.drawArrays(gl.TRIANGLES,0,6)};
  const ht=mjglCircleTex();
  // poussière de neige derrière la luge
  if(!s.air)for(let i=0;i<7;i++){const age=(tm*2.6+i/7)%1;spr(ht,sx0+(mjtHash(i,3)-.5)*.5*(.3+age),syP+.1+age*.35,.2-age*.55,.28+.55*age,.28+.55*age,0,1,.55*(1-age),[1,1,1])}
  const dl=s.lane-s.lx;let key='B47_santa_luge_droit';
  if(s.fin&&!s.fin.lose)key='B47_santa_luge_victoire';else if(!s.air&&dl>.12)key='B47_santa_luge_droite';else if(!s.air&&dl<-.12)key='B47_santa_luge_gauche';
  let al=1;if(s.inv>0&&s.inv<=.55&&Math.floor(s.t*14)%2===0)al=.5;
  let hh=.62;if(s.pop>0)hh*=1+Math.sin((1-s.pop/.35)*Math.PI)*.1;
  const shk=s.inv>.55?Math.sin(s.t*60)*.03:0;
  const im=MJ.img[key];if(im&&im.naturalWidth){const tx=mjglTex(key),tn2=TI(pos);spr(tx,sx0+shk,sy+.1*(cpt-spt),sz-.1*(spt+cpt),hh*im.naturalWidth/im.naturalHeight,hh,dl*.16,1,al,[Math.min(1,tn2[0]),Math.min(1,tn2[1]),Math.min(1,tn2[2])])}
  if(s.pw&&s.pw.length){const tq=TI(pos),pt=[Math.min(1,tq[0]*.9+.12),Math.min(1,tq[1]*.9+.12),Math.min(1,tq[2]*.9+.14)];
    for(let i=0;i<s.pw.length;i++){const p=s.pw[i],k=p.a/p.L,fa=Math.min(1,p.a*14)*Math.pow(1-k,1.2),sz2=p.r*(1+1.5*k);
      if(p.r>.22)spr(ht,sx0+p.x+.03,syP+p.y-.04,.22+p.z,sz2*1.1,sz2*1.1,0,1,fa*.5,[.55*tq[0],.66*tq[1],.86*tq[2]]);   // ombre bleutée = volume
      spr(ht,sx0+p.x,syP+p.y,.2+p.z,sz2,sz2,0,1,fa*(i%3?.95:.7),pt)}}
  for(const [x,y,z,r,c] of glows)spr(ht,x,y,z,r,r,0,1,.55,[c[0]/255,c[1]/255,c[2]/255]);
  if(s.fin||r1>s.N&&s.N-pos<30){const x=mjgOff(s,s.N),yF=wy(s.N);spr(mjglSignTex(),x,yF+1.0,s.N-pos-.05,1.35,.42,0,-1,1,one)}
  gl.depthMask(true);gl.disable(gl.DEPTH_TEST);
  // copie dans la toile 2D du jeu
  g.drawImage(G.cv,0,0,W,H);
  mjgOverlay(g,s,W,H,tm,vit);
}
const MJGL_CAMH=2.3;
/* ---------- couche 2D par-dessus : traits de vitesse, flocons, textes, compteur de portes ---------- */
function mjgOverlay(g,s,W,H,tm,vit){
  const easy=s.easy;
  if(vit>.05){
    g.save();g.lineCap='round';
    for(let i=0;i<22;i++){const a=mjtHash(i,11)*6.283,ph=(tm*(1.2+vit*2.4)+mjtHash(i,12))%1,r0=H*(.25+ph*.55),r1=r0+H*(.05+.35*vit)*ph;
      g.strokeStyle='rgba(255,255,255,'+(.5*vit*(1-ph))+')';g.lineWidth=1+3*ph;g.beginPath();g.moveTo(W/2+Math.cos(a)*r0*1.5,H*.55+Math.sin(a)*r0*.9);g.lineTo(W/2+Math.cos(a)*r1*1.5,H*.55+Math.sin(a)*r1*.9);g.stroke()}
    if(!mjglVig||mjglVig.w!==W||mjglVig.h!==H){const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),vg=q.createRadialGradient(W/2,H*.55,H*.3,W/2,H*.55,H*.95);vg.addColorStop(0,'rgba(10,30,80,0)');vg.addColorStop(1,'rgba(10,30,80,.55)');q.fillStyle=vg;q.fillRect(0,0,W,H);mjglVig={c,w:W,h:H}}
    g.globalAlpha=vit;g.drawImage(mjglVig.c,0,0);g.globalAlpha=1;g.restore();
  }
  g.fillStyle='#fff';for(let i=0;i<30;i++){const x=(mjtHash(i,1)*W+Math.sin(tm*.8+i)*18+W)%W,y=(mjtHash(i,2)*H+tm*(90+mjtHash(i,3)*110)+s.speed*30)%H;g.globalAlpha=.35+mjtHash(i,4)*.4;const rf=1.5+mjtHash(i,5)*2.2;g.beginPath();g.arc(x,y,rf,0,6.283);g.fill()}g.globalAlpha=1;
  if(s.inv>.7){g.fillStyle='rgba(255,60,40,'+((s.inv-.7)*1.6)+')';g.fillRect(0,0,W,H)}
  {const u=H/720,tx=s.nG>0?(s.gates+' / '+s.nG):'';
    mjHudPastille(g,W,H,310*u,'🚩 '+tx,null,s.easy||s.gates>=s.need?'#ffe48a':'#fff');
    if(s.stars>0){g.save();g.fillStyle='#ffd23a';g.font=`bold ${24*u}px Georgia,serif`;g.textAlign='right';g.textBaseline='middle';g.fillText('★ '+s.stars,W-24*u,380*u);g.restore()}}
  if(s.t<(easy?12:8)&&!s.fin){g.save();g.globalAlpha=.75+.25*Math.sin(tm*5);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.046}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#0a2250';const m='Passe entre les piquets, évite les obstacles !';g.strokeText(m,W/2,H*.12);g.fillStyle='#fff';g.fillText(m,W/2,H*.12);g.restore()}
  if(s.fin&&s.fin.lose){g.save();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.07}px Georgia,serif`;g.lineWidth=7;g.strokeStyle='#0a2250';const m='Pas assez de portes !';g.strokeText(m,W/2,H*.4);g.fillStyle='#ffb0a0';g.fillText(m,W/2,H*.4);g.restore()}
}
/* libère les gros tampons du terrain quand la partie est finie */
function mjglLibere(){try{if(MJGL.on&&MJGL.track){MJGL.gl.deleteBuffer(MJGL.track.vb);MJGL.track=null}}catch(e){}}
/* ---------- la partie ---------- */
function mjLugeGL(me){
  if(!mjglInit())return mjLugeClassique(me);
  return mjRunner(me,{
    son:{voie:[['whoosh_swipe',1.4,.2]],porte:[['chime',1.2,.5]],rate:[['thud_snow',.8,.35]],saut:[['whoosh_deep',1.1,.55],['sleigh_bells',1,.5,.05]],atterri:[['thud_snow',1,.5]],etoile:[['twinkle',1.2,.5]],coeur:[['bells_hit',1.1,.6]],
      'choc.rock':[['hit_crate',1,.8]],'choc.stal':[['ice_crack',1,.8],['hit_crate',1.2,.5]],'choc.trunk':[['ob_treefall',1,.6],['hit_crate',.8,.6]],'choc.snow':[['snowball_hit2',.8,.8]],'choc.deer':[['reindeer',1,.6],['thud_snow',.9,.6]],'choc.fox':[['thud_snow',1.3,.7],['hit_crate',1.5,.4]],
      fin:[['fireworks',1,.7],['hohoho',1,.8]]},
    nouveau:mjgNew,maj:mjgUpdate,dessin:mjgDrawGL,hud:mjgHud,mode:'WebGL',
    boutons:true,boutonsAlix:true,moitie:true,bouton:(s,c)=>mjgMove(s,c==='l'?-1:1),
    clavier:(s,k)=>mjgKey(s,k),
    evenement:(e,s,fx,cv)=>{if(e.k==='choc'){cv.style.transform='translate('+(Math.random()*12-6)+'px,'+(Math.random()*8-4)+'px)'}},
    intro:['La descente en luge !','Appuie sur la flèche gauche ou droite : une voie à chaque appui','Passe entre les piquets, saute sur les tremplins, évite les obstacles !']
  }).then(r=>{mjglLibere();return r});
}
