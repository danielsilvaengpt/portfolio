// GLSL ES 3.00. Distances are metres, more or less: the wall is z = 0, the floor y = 0.
const HEAD = `#version 300 es
precision highp float;
precision highp int;
`

const NOISE = `
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float dither(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`

// Colours are kept as the square root of light over four, which fits 10 bits well
const PACK = `
vec3 pack(vec3 c){return sqrt(clamp(c*.25,0.,1.));}
vec3 unpack(vec3 c){return c*c*4.;}
`

const LIGHT = `
uniform vec3 uLight,uAim,uWarm;uniform float uPower,uCone;uniform vec4 uRect;
vec2 onMap(vec2 p){return (p-uRect.xy)/uRect.zw;}
float spot(vec3 P){vec3 d=normalize(P-uLight),a=normalize(uAim-uLight);float c=acos(clamp(dot(d,a),-1.,1.));
 float s=1.-smoothstep(uCone*.45,uCone,c);s=s*s*.92+.08*exp(-c*c*4.);
 float r=length(uAim-uLight)/max(1.2,length(P-uLight));return uPower*s*r*r;}
vec2 trace(vec3 P){vec3 d=P-uLight;return uLight.xy+d.xy*(-uLight.z/min(d.z,-.001));}
`

// A pixel is a point on the plane of the wall. Below the skirting line it is a point on the floor.
const VIEW = `
uniform vec3 uCam;uniform vec2 uHalf;uniform float uBase;
vec3 onWall(vec2 uv){vec2 n=uv*2.-1.;return vec3(n.x*uHalf.x,(n.y-uBase)*uHalf.y,0.);}
vec3 hit(vec3 w){return w.y>=0.?w:uCam+(w-uCam)*(uCam.y/(uCam.y-w.y));}
`

// Shards on their way from one scene to the next. Growing or shrinking along the line to the light
// leaves the shadow as it was, so they can breathe while the picture stays still.
const PLACE = `
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec2 aId;
uniform sampler2D uCentres;uniform int uRow,uOther;uniform vec2 uCount;uniform float uMix,uSide,uTime,uSpread;uniform vec3 uKey;
vec3 place(out vec3 nor){
 float s=aId.y;vec3 c=texelFetch(uCentres,ivec2(int(aId.x),uRow),0).xyz,v=aPos;nor=aNor;
 if(uMix>0.&&uMix<1.){
  vec3 o=texelFetch(uCentres,ivec2(int((aId.x+.5)/uCount.x*uCount.y),uOther),0).xyz;
  float p=clamp(uMix*1.5-s*.5,0.,1.);p=p*p*(3.-2.*p);
  float a=(p-uSide)*(5.+5.*s),size=uSide<.5?1.-smoothstep(.42,.66,p):smoothstep(.34,.58,p);
  vec3 k=normalize(vec3(sin(s*91.),cos(s*57.),sin(s*133.)+.01));float q=cos(a),w=sin(a);
  v=(v*q+cross(k,v)*w+k*dot(k,v)*(1.-q))*size;nor=nor*q+cross(k,nor)*w+k*dot(k,nor)*(1.-q);
  c=uSide<.5?mix(c,o,p):mix(o,c,p);
  c+=vec3(sin(s*71.)*1.1,sin(s*47.)*.9+.15,sin(s*29.)*.9)*sin(p*3.14159)*uSpread;
 }
 vec3 P=c+v;return uKey+(P-uKey)*(1.+.022*sin(uTime*(.35+.4*s)+s*40.));}
`

export const QUAD = `${HEAD}out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`

/** Cast concrete: surface slope, tone. Drawn once. */
export const BAKE = `${HEAD}in vec2 uv;out vec4 o;uniform vec2 uSize;${NOISE}
float hgt(vec2 p){return fbm(p*vec2(.9,.7))*.55+fbm(p*4.+7.)*.035+fbm(p*vec2(17.,23.))*.009+fbm(p*60.)*.004;}
void main(){vec2 p=(uv-vec2(.5,0.))*uSize+vec2(40.,40.);float e=.012,a=hgt(p);
 vec2 g=vec2(hgt(p+vec2(e,0))-a,hgt(p+vec2(0,e))-a)/e*.3;
 float alb=.50+.22*(fbm(p*.5+3.)-.5)+.10*(fbm(p*6.)-.5);
 vec2 q=(uv-vec2(.5,0.))*uSize,b=vec2(q.x/3.2+.36,q.y/1.62+.02),f=abs(fract(b)-.5);
 float line=smoothstep(.4955,.4992,f.x)+smoothstep(.4925,.4985,f.y);alb*=1.-.3*min(line,1.);
 vec2 h=(abs(fract(b)-.5)-vec2(.36,.30))*vec2(3.2,1.62);alb*=1.-.5*(1.-smoothstep(.022,.032,length(h)));
 o=vec4(g*.5+.5,alb,1.);}`

/** Shadow of the shards on the wall from one point of the lamp; also their distance along its light */
export const CAST_VERT = `${HEAD}${PLACE}uniform vec3 uFrom;uniform vec4 uRect;
void main(){vec3 n;vec3 P=place(n),d=P-uFrom;float t=max((uFrom.z-P.z)/uFrom.z,.05);
 gl_Position=vec4((uFrom.xy+d.xy/t-uRect.xy)/uRect.zw*2.-1.,t*2.-1.,1.);}`
export const CAST_FRAG = `${HEAD}out vec4 o;void main(){o=vec4(1.);}`

/** Every colour channel holds one point of the lamp: their mean is a soft shadow */
export const SOFTEN = `${HEAD}in vec2 uv;out vec4 o;uniform sampler2D uA,uB,uC;uniform vec2 uPx;uniform float uSets;
float m(vec2 p){float s=dot(texture(uA,p),vec4(1.))+dot(texture(uB,p),vec4(1.));if(uSets>2.5)s+=dot(texture(uC,p),vec4(1.));return s/(uSets*4.);}
void main(){float s=m(uv)*.2;for(int i=0;i<8;i++){float a=float(i)*.7854;s+=.1*m(uv+vec2(cos(a),sin(a))*uPx*(i%2==0?1.5:2.6));}o=vec4(s);}`

export const WALL = `${HEAD}in vec2 uv;out vec4 o;uniform sampler2D uMask,uBake;uniform vec2 uSize;${PACK}${LIGHT}${VIEW}
void main(){vec3 P=onWall(uv);if(P.y<-.02){o=vec4(0.);return;}
 vec4 b=texture(uBake,P.xy/uSize+vec2(.5,0.));vec3 n=normalize(vec3(-(b.xy*2.-1.),1.));
 float nl=max(0.,dot(n,normalize(uLight-P))),dir=spot(P)*nl*(1.-texture(uMask,onMap(P.xy)).r);
 vec2 c=(P.xy-uAim.xy)*vec2(.8,1.);float amb=uPower*(.026*exp(-dot(c,c)*.04)+.006);
 o=vec4(pack(b.z*(dir*uWarm*1.55+amb*vec3(.5,.74,1.12))),0.);}`

export const SHARD_VERT = `${HEAD}${PLACE}${VIEW}out vec3 vP,vN;out float vS;
void main(){vP=place(vN);vS=aId.y;float d=max(uCam.z-vP.z,.3);vec2 w=uCam.xy+(vP.xy-uCam.xy)*uCam.z/d;
 gl_Position=vec4(vec2(w.x,w.y+uBase*uHalf.y)/uHalf*d,d-1.,d);}`
export const SHARD_FRAG = `${HEAD}in vec3 vP,vN;in float vS;out vec4 o;uniform sampler2D uDepth;uniform vec2 uDepthPx;${NOISE}${PACK}${LIGHT}uniform vec3 uCam;
void main(){vec3 v=normalize(uCam-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 l=normalize(uLight-vP);float nl=dot(n,l);
 vec2 q=onMap(trace(vP));float t=(uLight.z-vP.z)/uLight.z,lit=0.;
 for(int i=0;i<4;i++)lit+=step(t-.012,texture(uDepth,q+(vec2(i&1,i>>1)*2.-1.)*uDepthPx*.7).r)*.25;
 vec3 h=normalize(l+v);float sp=pow(max(0.,dot(n,h)),46.)*2.4+pow(max(0.,dot(n,h)),9.)*.35;
 float I=min(spot(vP),6.*uPower)*lit;
 vec3 steel=mix(vec3(.17,.17,.18),vec3(.34,.33,.32),vS)*(.9+.2*vn(vP.xy*vec2(40.,6.)+vS*30.));
 vec3 r=reflect(-v,n),hp=vP+r*(vP.z/max(.02,-r.z));vec2 a=(hp.xy-uAim.xy)*.42;float seen=r.z<-.02?exp(-dot(a,a))*uPower:0.;
 float fr=pow(1.-max(0.,dot(n,v)),3.);
 o=vec4(pack(steel*uWarm*max(0.,nl)*I*1.25+sp*I*uWarm*.75+seen*uWarm*(.10+.5*fr)+steel*.05*uPower*vec3(.6,.75,1.)),1.);}`

/** Haze in the beam, cut by every shard */
export const HAZE = `${HEAD}in vec2 uv;out vec4 o;uniform sampler2D uDepth;uniform float uTime,uSteps;${NOISE}${PACK}${LIGHT}${VIEW}
float drift(vec3 p){return vn(p.xy+p.z*.7)*.5+vn(p.yz*1.3+p.x*.6+9.)*.5;}
void main(){vec3 E=hit(onWall(uv)),D=E-uCam;float len=min(length(D),20.);D=normalize(D);float s=0.,dt=len/uSteps,j=dither(gl_FragCoord.xy);
 for(float i=0.;i<uSteps;i++){vec3 P=uCam+D*(i+j)*dt;if(P.z>uLight.z)continue;float b=spot(P);if(b<.004)continue;
  float t=(uLight.z-P.z)/uLight.z,open=step(t,texture(uDepth,onMap(trace(P))).r);
  float n=.3+1.1*drift(P*1.4+vec3(uTime*.05,-uTime*.03,0.));
  s+=min(b,8.)*open*n*(.6+.5*pow(max(0.,dot(normalize(P-uLight),-D)*.5+.5),2.))*dt;}
 o=vec4(pack(uWarm*s*.015),1.);}`

export const BLUR = `${HEAD}in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uStep;uniform float uCut;${PACK}
void main(){vec3 c=vec3(0.);float W=0.;for(int i=-6;i<=6;i++){float f=float(i),g=exp(-f*f/14.);c+=max(unpack(texture(uTex,uv+uStep*f).rgb)-uCut,0.)*g;W+=g;}o=vec4(pack(c/W),1.);}`

/** Floor, bloom, film */
export const FINISH = `${HEAD}in vec2 uv;out vec4 o;uniform sampler2D uTex,uSoft,uBloom,uHaze;uniform vec2 uHazePx;uniform float uGrain;${NOISE}${PACK}${LIGHT}${VIEW}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 t=texture(uTex,uv);vec3 c=unpack(t.rgb),w=onWall(uv);
 if(w.y<0.){vec3 P=hit(w);float line=(uBase+1.)*.5,z=P.z,j=dither(gl_FragCoord.xy)*6.283,rough=.35+.65*vn(P.xz*1.7),r=(.003+.010*z)*(.6+rough*.8);vec3 s=vec3(0.);
  vec2 m=vec2(uv.x,2.*line-uv.y);
  for(int i=0;i<10;i++){float a=float(i)*2.4+j,k=sqrt((float(i)+.5)/10.);vec2 q=m+vec2(cos(a)*.4,sin(a)*2.)*k*r;q.y=max(q.y,line+.002);s+=mix(unpack(texture(uTex,q).rgb),unpack(texture(uSoft,q).rgb),clamp(z*.9,.15,1.));}
  vec3 v=normalize(uCam-P);float f=.05+.95*pow(1.-max(v.y,0.),4.),alb=.10+.08*vn(P.xz*2.);
  float glow=uPower*.11/(1.+z*z*.35)*exp(-pow((P.x-uAim.x)*.24,2.));
  vec3 g=s*.1*f*.62+alb*glow*uWarm+alb*spot(P)*max(0.,normalize(uLight-P).y)*uWarm;c=mix(g,c,t.a);}
 vec3 hz=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.39996+dither(gl_FragCoord.yx+7.)*6.283;hz+=unpack(texture(uHaze,uv+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*3.2*uHazePx).rgb)/12.;}
 vec3 x=c+hz+unpack(texture(uBloom,uv).rgb)*.22;vec2 q=uv-.5;x*=1.-dot(q,q)*.75;x=pow(aces(x*1.1),vec3(.4545));
 float l=dot(x,vec3(.3,.6,.1));x=mix(vec3(l),x,.95);x=mix(x*vec3(.86,.97,1.10),x*vec3(1.02,1.,.985),smoothstep(.05,.55,l));x=mix(x,x*x*(3.-2.*x),.35);
 float g=h2(gl_FragCoord.xy*.37+uGrain)+h2(gl_FragCoord.yx*.61+uGrain*1.7)-1.;x+=g*.022*(1.-l*.5);o=vec4(x,1.);}`
