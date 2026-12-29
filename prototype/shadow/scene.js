import * as T from 'three'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const rng=s=>()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
const LIGHT=`
uniform vec3 L,A;uniform float power,cone;uniform vec4 rect;uniform sampler2D maskT,depthT;
vec2 wuv(vec2 p){return (p-rect.xy)/rect.zw;}
float spot(vec3 P){vec3 d=normalize(P-L),a=normalize(A-L);float c=acos(clamp(dot(d,a),-1.,1.));
 float s=1.-smoothstep(cone*.45,cone,c);s=s*s*.92+.08*exp(-c*c*4.);float r=length(A-L)/max(.5,length(P-L));return power*s*r*r;}
vec2 toWall(vec3 P){vec3 d=P-L;return L.xy+d.xy*(-L.z/min(d.z,-.001));}
`
// shards whose shadows, from light K, tile the target silhouette exactly
export function shards(pieces,K,C,scale,opt={}){
  const r=rng(opt.seed??3),[t0,t1]=opt.t??[.42,.7],pos=[],nor=[],sd=[]
  for(const p of pieces){
    const W=p.v.map(([x,y])=>V(C.x+x*scale,C.y+y*scale,0))
    const c=W.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/W.length)
    const t=t0+(t1-t0)*r(),ray=c.clone().sub(K),P0=K.clone().addScaledVector(ray,t),n=ray.clone().normalize()
    n.add(V(r()-.5,r()-.5,r()-.5).multiplyScalar(opt.tilt??1.1)).normalize()
    const hit=w=>{const d=w.clone().sub(K);return K.clone().addScaledVector(d,P0.clone().sub(K).dot(n)/d.dot(n))}
    const F=W.map(hit),th=(opt.thick??.012)*(0.6+r()*1.6),B=F.map(v=>K.clone().add(v.clone().sub(K).multiplyScalar(1+th))),s=r()
    const tri=(a,b,c)=>{const m=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(const v of[a,b,c]){pos.push(v.x,v.y,v.z);nor.push(m.x,m.y,m.z);sd.push(s)}}
    for(let i=0;i<p.t.length;i+=3){const[a,b,c]=p.t.slice(i,i+3);tri(F[a],F[b],F[c]);tri(B[a],B[c],B[b])}
    let o=0;for(const e of p.r){for(let i=o;i<e;i++){const j=i+1<e?i+1:o;tri(F[i],B[i],F[j]);tri(F[j],B[i],B[j])}o=e}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('sd',new T.Float32BufferAttribute(sd,1));return g
}
export function render(canvas,W,H,o){
  const R=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false
  const SS=o.ss??1.5,w=Math.round(W*SS),h=Math.round(H*SS)
  const rt=(a,b,x={})=>new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,...x})
  const rect=new T.Vector4(o.C.x-(o.rw??20)/2,o.C.y-(o.rw??20)*.3,o.rw??20,(o.rw??20)*.6),mw=3600,mh=2160
  const U={L:{value:o.L},A:{value:o.A??o.C},power:{value:o.power??1},cone:{value:o.cone??.36},rect:{value:rect},maskT:{value:null},depthT:{value:null},cam:{value:V(0,0,0)},warm:{value:new T.Color(...(o.warm??[1,.8,.58]))},lift:{value:o.lift??1}}
  const M=(vs,fs,u={},x={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...U,...u},...x})
  const geo=o.geo
  // 1 shadow on the wall from an area light, 2 depth along the light
  const proj=`uniform vec3 S;uniform vec4 rect;varying float t;void main(){vec3 d=position-S;t=(S.z-position.z)/S.z;vec2 q=S.xy+d.xy/t;gl_Position=vec4((q-rect.xy)/rect.zw*2.-1.,t*2.-1.,1.);}`
  const pm=M(proj,`varying float t;void main(){gl_FragColor=vec4(t,1.,1.,1.);}`,{S:{value:V(0,0,0)}},{side:T.DoubleSide})
  const sP=new T.Scene();sP.add(Object.assign(new T.Mesh(geo,pm),{frustumCulled:false}));const cam0=new T.Camera()
  const one=rt(mw,mh),acc=rt(mw,mh,{minFilter:T.LinearFilter}),dep=rt(mw,mh,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const quad=(m)=>{const s=new T.Scene();s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));return s}
  const FV=`varying vec2 uv_;void main(){uv_=uv;gl_Position=vec4(position.xy,0.,1.);}`
  const N=o.samples??28,add=quad(M(FV,`varying vec2 uv_;uniform sampler2D s;void main(){gl_FragColor=vec4(texture2D(s,uv_).g/${N.toFixed(1)});}`,{s:{value:one.texture}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,transparent:true}))
  R.setClearColor(0,0);R.setRenderTarget(acc);R.clear()
  const ax=o.C.clone().sub(o.L).normalize(),sx=ax.clone().cross(V(0,1,0)).normalize(),sy=sx.clone().cross(ax)
  for(let i=0;i<N;i++){const a=i*2.39996,q=Math.sqrt((i+.5)/N)*(o.size??.035);pm.uniforms.S.value.copy(o.L).addScaledVector(sx,Math.cos(a)*q).addScaledVector(sy,Math.sin(a)*q)
    R.setRenderTarget(one);R.clear();R.render(sP,cam0);R.setRenderTarget(acc);R.render(add,cam0)}
  pm.uniforms.S.value.copy(o.L);R.setClearColor(0xffffff,1);R.setRenderTarget(dep);R.clear();R.render(sP,cam0);R.setClearColor(0,1)
  U.maskT.value=acc.texture;U.depthT.value=dep.texture
  // room
  const cam=new T.PerspectiveCamera(o.fov??34,W/H,.1,60);cam.position.copy(o.cam);cam.lookAt(o.look);cam.updateMatrixWorld();U.cam.value.copy(cam.position)
  const VP=`varying vec3 P,Nn;varying float sdv;attribute float sd;void main(){P=(modelMatrix*vec4(position,1.)).xyz;Nn=normal;sdv=sd;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`
  const VPw=VP.replace('attribute float sd;','').replace('sdv=sd;','sdv=0.;')
  const wall=new T.Mesh(new T.PlaneGeometry(60,30),M(VPw,`precision highp float;varying vec3 P;uniform vec3 warm;uniform float lift;${NOISE}${LIGHT}
  float hgt(vec2 p){return fbm(p*vec2(.9,.7))*.55+fbm(p*4.+7.)*.035+fbm(p*vec2(17.,23.))*.009+fbm(p*60.)*.004;}
  void main(){vec2 p=P.xy;float e=.012;float a=hgt(p);vec3 n=normalize(vec3(-(hgt(p+vec2(e,0))-a)/e*.3,-(hgt(p+vec2(0,e))-a)/e*.3,1.));
   vec3 l=normalize(L-P);float nl=max(0.,dot(n,l));float m=texture2D(maskT,wuv(p)).r;vec2 q=wuv(p);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)m=0.;
   float alb=.50+.22*(fbm(p*.5+3.)-.5)+.10*(fbm(p*6.)-.5);
   // board marks and tie holes, as in cast concrete
   vec2 b=vec2(p.x/3.2+.36,p.y/1.62+.02),bf=abs(fract(b)-.5);float j=smoothstep(.4965,.4995,bf.x)+smoothstep(.494,.499,bf.y);alb*=1.-.28*min(j,1.);
   vec2 th=(fract(b)-vec2(.5));th=abs(th)-vec2(.36,.30);float hole=1.-smoothstep(.022,.032,length(th*vec2(3.2,1.62)));alb*=1.-.5*hole;
   float dir=spot(P)*nl*(1.-m);
   vec2 c=(p-A.xy)*vec2(.8,1.);float amb=power*(.026*exp(-dot(c,c)*.04)+.006);
   gl_FragColor=vec4(alb*(dir*warm*1.55+amb*lift*vec3(.5,.74,1.12)),1.);}`))
  wall.position.y=15
  const floorM=(refl)=>M(VPw,`precision highp float;varying vec3 P;uniform vec3 warm,cam;uniform sampler2D refl;uniform vec2 res;${NOISE}${LIGHT}
  void main(){vec2 u=gl_FragCoord.xy/res;float z=P.z;float rough=.35+.65*fbm(P.xz*1.3);vec3 s=vec3(0.);float W=0.;
   float bl=(.002+.0045*z)*(.6+rough*.8);for(int i=0;i<40;i++){float fi=float(i),a=fi*2.39996+h2(gl_FragCoord.xy)*6.28,r=sqrt((fi+.5)/40.);vec2 o=vec2(cos(a)*.45,sin(a)*2.3)*r*bl;s+=texture2D(refl,u+o+vec2(0.,(fbm(P.xz*3.)-.5)*.004)).rgb;}s/=40.;
   vec3 v=normalize(cam-P);float f=.05+.95*pow(1.-max(v.y,0.),4.);
   float glow=power*.11/(1.+z*z*.35)*exp(-pow((P.x-A.x)*.24,2.));float alb=.10+.08*fbm(P.xz*2.);
   vec3 c=s*f*.62+alb*glow*warm+alb*spot(P)*max(0.,normalize(L-P).y)*warm;
   gl_FragColor=vec4(c,1.);}`,{refl:{value:refl},res:{value:new T.Vector2(w,h)}})
  const shardM=M(VP,`precision highp float;varying vec3 P,Nn;varying float sdv;uniform vec3 warm,cam;uniform float lift;${NOISE}${LIGHT}
  void main(){vec3 v=normalize(cam-P),n=normalize(Nn);if(dot(n,v)<0.)n=-n;vec3 l=normalize(L-P);float nl=dot(n,l);
   vec2 q=wuv(toWall(P));float t=(L.z-P.z)/L.z;float lit=step(t-.012,texture2D(depthT,q).r);
   vec3 hv=normalize(l+v);float sp=pow(max(0.,dot(n,hv)),46.)*2.4+pow(max(0.,dot(n,hv)),9.)*.35;
   float g=.9+.2*fbm(P.xy*vec2(40.,6.)+sdv*30.);float I=spot(P)*lit;
   vec3 steel=mix(vec3(.17,.17,.18),vec3(.34,.33,.32),sdv)*g;
   vec3 r=reflect(-v,n);// the bright wall seen in the metal
   float wallz=r.z<-.02?1.:0.;vec3 hp=P+r*(P.z/max(.02,-r.z));float wl=wallz*exp(-dot((hp.xy-A.xy)*.42,(hp.xy-A.xy)*.42))*power;
   float fr=pow(1.-max(0.,dot(n,v)),3.);
   vec3 c=steel*warm*max(0.,nl)*I*1.25+sp*I*warm*.75+wl*warm*(.10+.5*fr)+steel*.05*lift*power*vec3(.6,.75,1.);
   gl_FragColor=vec4(c,1.);}`,{},{side:T.DoubleSide})
  const mesh=new T.Mesh(geo,shardM);mesh.frustumCulled=false
  const sc=new T.Scene();sc.add(wall,mesh)
  const main=rt(w,h,{depthTexture:new T.DepthTexture(w,h,T.FloatType)}),ref=rt(w,h)
  // mirror: the same room below the floor
  const mc=cam.clone();const flip=new T.Matrix4().makeScale(1,-1,1);mc.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(flip);mc.matrixAutoUpdate=false;mc.matrixWorldAutoUpdate=false
  wall.material.side=T.DoubleSide
  R.setRenderTarget(ref);R.clear();
  const mr=(s)=>{const old=mc.updateMatrixWorld;mc.updateMatrixWorld=()=>{};R.render(s,mc);mc.updateMatrixWorld=old};mr(sc)
  const fl=new T.Mesh(new T.PlaneGeometry(60,14),floorM(ref.texture));fl.rotation.x=-Math.PI/2;fl.position.z=7;sc.add(fl)
  R.setRenderTarget(main);R.clear();R.render(sc,cam)
  // haze: the beam, cut by every shard
  const inv=new T.Matrix4().multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  const vol=rt(w,h);const vs=quad(M(FV,`precision highp float;varying vec2 uv_;uniform vec3 cam,warm;uniform mat4 inv;uniform sampler2D dz;uniform float haze;${NOISE}${LIGHT}
  void main(){float d=texture2D(dz,uv_).r;vec4 q=inv*vec4(uv_*2.-1.,d*2.-1.,1.);vec3 E=q.xyz/q.w,D=E-cam;float len=min(length(D),24.);D=normalize(D);float s=0.;const int K=110;float dt=len/float(K),j=h2(gl_FragCoord.xy*.731);
   for(int i=0;i<K;i++){vec3 P=cam+D*(float(i)+j)*dt;if(P.y<0.||P.z<0.||P.z>L.z)continue;float sp=spot(P);if(sp<.002)continue;float t=(L.z-P.z)/L.z;vec2 u=wuv(toWall(P));float o=step(t,texture2D(depthT,u).r);
    float n=.35+1.3*n3(P*vec3(.9,1.3,.9)+4.)*n3(P*2.7);float ph=.6+.5*pow(max(0.,dot(normalize(P-L),D*-1.)*.5+.5),2.);s+=sp*o*n*ph*dt;}
   gl_FragColor=vec4(warm*s*haze,1.);}`,{inv:{value:inv},dz:{value:main.depthTexture},haze:{value:o.haze??.015}}))
  R.setRenderTarget(vol);R.clear();R.render(vs,cam0)
  const pass=(src,fs,a,b,u={})=>{const t=rt(a,b);R.setRenderTarget(t);R.render(quad(M(FV,`precision highp float;varying vec2 uv_;uniform sampler2D s;uniform vec2 px;${fs}`,{s:{value:src.texture},px:{value:new T.Vector2(1/a,1/b)},...u})),cam0);return t}
  const G=(dx,dy,k)=>`void main(){vec3 c=vec3(0.);float W=0.;for(int i=-12;i<=12;i++){float f=float(i),g=exp(-f*f/50.);c+=texture2D(s,uv_+vec2(${dx},${dy})*px*f*${k}).rgb*g;W+=g;}gl_FragColor=vec4(c/W,1.);}`
  let v1=pass(vol,G('1.','0.','.6'),w,h);v1=pass(v1,G('0.','1.','.6'),w,h)
  let bl=pass(main,`void main(){vec3 c=texture2D(s,uv_).rgb;gl_FragColor=vec4(max(c-.55,0.),1.);}`,w>>2,h>>2);bl=pass(bl,G('1.','0.','1.6'),w>>2,h>>2);bl=pass(bl,G('0.','1.','1.6'),w>>2,h>>2)
  R.setRenderTarget(null);R.render(quad(M(FV,`precision highp float;varying vec2 uv_;uniform sampler2D a,b,c;uniform float expo;uniform vec2 res;${NOISE}
  vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec3 x=texture2D(a,uv_).rgb+texture2D(b,uv_).rgb+texture2D(c,uv_).rgb*.22;vec2 q=uv_-.5;x*=1.-dot(q,q)*.75;x=aces(x*expo);x=pow(x,vec3(.4545));
   float l=dot(x,vec3(.3,.6,.1));x=mix(vec3(l),x,.95);x=mix(x*vec3(.86,.97,1.10),x*vec3(1.02,1.,.985),smoothstep(.05,.55,l));x=mix(x,x*x*(3.-2.*x),.35);x+=(h2(gl_FragCoord.xy+3.)+h2(gl_FragCoord.yx*1.7)-1.)*.022*(1.-l*.5);gl_FragColor=vec4(x,1.);}`,{a:{value:main.texture},b:{value:v1.texture},c:{value:bl.texture},expo:{value:o.expo??1.15},res:{value:new T.Vector2(W,H)}})),cam0)
}
