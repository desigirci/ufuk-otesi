// GLSL parçaları: gürültü, gökyüzü, gezegen pişirme, atmosfer, yıldız, kara delik.
export const NOISE = /* glsl */`
float hash1(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 hash3(vec3 p){ return vec3(hash1(p),hash1(p+17.3),hash1(p+41.7)); }
float vnoise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(hash1(i),hash1(i+vec3(1,0,0)),f.x),mix(hash1(i+vec3(0,1,0)),hash1(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash1(i+vec3(0,0,1)),hash1(i+vec3(1,0,1)),f.x),mix(hash1(i+vec3(0,1,1)),hash1(i+vec3(1,1,1)),f.x),f.y),f.z); }
const mat3 ROT=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*vnoise(p); p=ROT*p*2.03; a*=.5; } return s; }
float ridged(vec3 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*(1.-abs(2.*vnoise(p)-1.)); p=ROT*p*2.07; a*=.5; } return s; }
`;

export const SKY = /* glsl */`
uniform sampler2D uMilky, uNebula; uniform float uMilkyI, uNebI;
vec3 skyColor(vec3 d){
  vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5, asin(clamp(d.y,-1.,1.))*.31830989+.5);
  vec3 m=textureLod(uMilky,uv,0.).rgb; m=pow(m,vec3(1.35))*uMilkyI;
  return m+textureLod(uNebula,uv,0.).rgb*uNebI;
}`;

export const skyVert = `varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }`;
export const skyFrag = `varying vec3 vDir; ${SKY} void main(){ gl_FragColor=vec4(skyColor(normalize(vDir)),1.); }`;

export const quadVert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

export const nebulaFrag = `#define OCT 7
varying vec2 vUv; uniform vec3 cA,cB,cC; uniform float seed,dens; ${NOISE}
void main(){ float lo=(vUv.x-.5)*6.2831853, la=(vUv.y-.5)*3.1415927; vec3 d=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo));
 vec3 p=d*1.7+seed; vec3 w=vec3(fbm(p),fbm(p+5.2),fbm(p+9.1)); float n=fbm(p+w*2.4); float r=ridged(p*1.3+w*1.6);
 float m=smoothstep(1.-dens,1.25-dens*.6,n+.25*w.x); float dust=smoothstep(.42,.72,fbm(p*2.3+w*2.));
 vec3 c=mix(cA,cB,smoothstep(.3,.7,w.y)); c=mix(c,cC,pow(r,4.)*.9); c*=m*(.35+1.6*pow(r,3.)); c*=1.-.8*dust*m;
 gl_FragColor=vec4(c,1.); }`;

// uMode: 0 renk, 1 yükseklik, 2 ek (denizde pürüzlülük / lavda ışıma)
export const planetBakeFrag = `#define OCT 8
varying vec2 vUv; uniform int uType,uMode; uniform float seed; uniform vec3 c1,c2,c3,c4; ${NOISE}
float craters(vec3 p){ float s=0.,a=1.; for(int k=0;k<4;k++){ vec3 i=floor(p),f=fract(p); float d=9.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 h=hash3(i+g); d=min(d,length(g+h*.8-f)/(.35+.5*h.x)); }
  s+=a*(smoothstep(.55,.75,d)*(1.-smoothstep(.75,1.05,d))*.5-(1.-smoothstep(.2,.7,d))*.8); p=p*2.1+7.; a*=.55; } return s; }
void main(){ float lo=(vUv.x-.5)*6.2831853, la=(vUv.y-.5)*3.1415927; vec3 d=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo));
 vec3 p=d*2.+seed; float h=0.; vec3 c=vec3(0.); vec3 ex=vec3(0.);
 vec3 w=vec3(fbm(p*1.1),fbm(p*1.1+3.7),fbm(p*1.1+8.3))-.5;
 if(uType==0){ h=fbm(p*1.1+w*1.5)*.75+ridged(p*2.6+w)*.28; float sea=.555; float l=smoothstep(sea,sea+.012,h);
   float t=clamp((h-sea)/.22,0.,1.); vec3 land=mix(c2,c3,smoothstep(.1,.65,t+.4*(fbm(p*6.)-.5))); land*=.65+.7*fbm(p*14.);
   vec3 oc=mix(c1*.35,c1,smoothstep(sea-.16,sea,h)); c=mix(oc,land,l); float pole=smoothstep(.74,.86,abs(d.y)+.22*(fbm(p*5.)-.5));
   c=mix(c,c4,max(pole,smoothstep(.6,.85,t)*.8)); ex=vec3(0.,mix(.32,.95,max(l,pole)),0.); h=mix(sea,h,l); }
 else if(uType==1){ float cr=craters(p*2.4); h=fbm(p*1.6+w)*.7+ridged(p*3.)*.25+cr*.16; c=mix(c1,c2,smoothstep(.35,.7,fbm(p*1.3+w*2.))); c=mix(c,c3,smoothstep(.5,.8,h)); c*=.6+.7*fbm(p*18.)+cr*.25; }
 else if(uType==2){ float k=pow(ridged(p*2.2+w*2.),5.); float k2=pow(ridged(p*6.+w*3.),6.); h=fbm(p*2.)*.5-k*.35-k2*.1+craters(p*2.)*.05; c=mix(c1,c2,fbm(p*3.+w)); c=mix(c,c3,clamp(k*1.5+k2*.7,0.,1.)); c*=.8+.35*fbm(p*20.); }
 else if(uType==3){ float k=pow(ridged(p*1.8+w*1.6),7.)+.6*pow(ridged(p*5.+w*2.),9.); h=fbm(p*2.5)*.8-k*.4; c=mix(c1,c2,fbm(p*4.))*(.5+fbm(p*15.)); k=smoothstep(.12,.75,k); ex=mix(c3,c4,k)*k*2.2; }
 else if(uType==4){ vec3 q=vec3(d.x*1.2,d.y*1.,d.z*1.2)+seed; float turb=fbm(q*vec3(2.5,9.,2.5)+w*1.2)-.5; float b=d.y*9.+turb*2.4; float s=.5+.5*sin(b*2.1), s2=.5+.5*sin(b*5.3+1.7);
   c=mix(c1,c2,s); c=mix(c,c3,s2*.45); float st=smoothstep(.62,.85,fbm(q*vec3(5.,14.,5.)+w*4.)); c=mix(c,c4,st*.7); c*=.82+.3*fbm(q*vec3(8.,40.,8.)); h=.5; }
 else { float n=fbm(p*1.6+w*3.); float n2=fbm(p*5.+w*4.); h=smoothstep(.5,.78,n*.75+n2*.3); c=vec3(1.); gl_FragColor=vec4(vec3(h),h); return; }
 gl_FragColor=vec4(uMode==0?max(c,0.):uMode==1?vec3(h):ex,1.); }`;

const VERT_REL = `#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vRel,vN; varying vec2 vUv; uniform vec3 uCenter;
void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vRel=w.xyz-uCenter; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`;
export const relVert = VERT_REL;

export const atmoFrag = `#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vRel; uniform vec3 uCenter,uSun,uCol; uniform float uR,uRa,uI;
void main(){
#include <logdepthbuf_fragment>
 vec3 cam=cameraPosition-uCenter, rd=normalize(vRel-cam); float t=-dot(cam,rd); vec3 cp=cam+rd*t; float b=length(cp); vec3 s=normalize(uSun-uCenter);
 float a; vec3 n; if(b>uR){ float h=clamp((b-uR)/(uRa-uR),0.,1.); a=pow(1.-h,3.2); n=cp/b; }
 else { float k=b/uR; a=pow(k,7.)*.85+.05; n=normalize(cam+rd*(t-sqrt(uR*uR-b*b))); }
 float mu=dot(n,s), day=smoothstep(-.22,.45,mu); vec3 col=mix(vec3(1.,.42,.18),uCol,smoothstep(-.1,.4,mu)); 
 float fw=pow(max(dot(rd,s),0.),12.)*1.5;
 gl_FragColor=vec4(col*a*day*uI*(1.+fw),1.); }`;

export const ringFrag = `#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vRel,vN; varying vec2 vUv; uniform sampler2D uTex; uniform vec3 uCenter,uSun,uTint; uniform float uR,uIn,uOut; uniform bool uProc;
float h(float x){ return fract(sin(floor(x)*127.1)*43758.5); } float n1(float x){ return mix(h(x),h(x+1.),smoothstep(0.,1.,fract(x))); }
void main(){
#include <logdepthbuf_fragment>
 float r=(length(vRel)-uIn)/(uOut-uIn); if(r<0.||r>1.) discard; vec4 c;
 if(uProc){ float a=n1(r*14.)*.5+n1(r*70.)*.3+n1(r*260.)*.2; a*=smoothstep(0.,.06,r)*smoothstep(1.,.92,r)*step(.035,abs(r-.62)); c=vec4(uTint*(.6+.6*n1(r*40.)),a); }
 else c=texture2D(uTex,vec2(r,.5))*vec4(uTint,1.);
 vec3 s=normalize(uSun-uCenter-vRel); float t=dot(-vRel,s); float d=length(vRel+s*t); float sh=t>0.?smoothstep(uR*.985,uR*1.02,d):1.;
 vec3 v=normalize(cameraPosition-uCenter-vRel); float back=dot(v,s)<0.?.75:1.;
 gl_FragColor=vec4(c.rgb*(.03+sh*1.15*back),c.a); }`;

export const starFrag = `#define OCT 5
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vRel,vN; uniform vec3 uCenter,uCol; uniform float uTime; ${NOISE}
void main(){
#include <logdepthbuf_fragment>
 vec3 d=normalize(vRel), v=normalize(cameraPosition-uCenter-vRel); float mu=max(dot(d,v),0.);
 float g=ridged(d*7.+uTime*.02); float g2=fbm(d*28.+uTime*.05); float sp=smoothstep(.36,.3,fbm(d*3.+4.));
 vec3 c=uCol*(1.7+1.6*g*g+.7*g2)*(.45+.55*pow(mu,.5)); c*=1.-.65*sp; gl_FragColor=vec4(c,1.); }`;

export const holeFrag = `#define OCT 4
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vRel; uniform vec3 uCenter; uniform float uRs,uRb,uTime; uniform mat3 uTilt; ${SKY} ${NOISE}
void main(){
#include <logdepthbuf_fragment>
 vec3 cam=(cameraPosition-uCenter)/uRs, rd=normalize(vRel/uRs-cam); float Rb=uRb/uRs; float b=dot(cam,rd), q=dot(cam,cam)-Rb*Rb; float disc=b*b-q; if(disc<0.) discard;
 vec3 p=cam+rd*max(-b-sqrt(disc),0.); vec3 rd0=rd; float edge=1.-length(cross(cam,rd))/Rb; p=uTilt*p; vec3 v=uTilt*rd;
 vec3 acc=vec3(0.); float tr=1.; bool fell=false; vec3 L=cross(p,v); float h2=dot(L,L);
 for(int i=0;i<150;i++){ float r=length(p); if(r<1.){ fell=true; break; } if(r>Rb*1.001&&dot(p,v)>0.) break;
  float dt=clamp(.12*(r-.6),.04,.9); float fall=smoothstep(Rb,Rb*.55,r); v+=-1.5*h2*p/pow(r,5.)*dt*fall; vec3 np=p+v*dt;
  if(p.y*np.y<0.){ float f=p.y/(p.y-np.y); vec3 x=mix(p,np,f); float rr=length(x.xz); if(rr>2.6&&rr<9.5){
    float an=atan(x.z,x.x), sp=uTime*2.2/pow(rr,1.5); vec3 k=vec3(cos(an+sp)*rr,rr*2.6,sin(an+sp)*rr); float n=fbm(k*.9)*.7+ridged(vec3(rr*5.,an*.3,2.))*.45;
    float d=smoothstep(2.6,3.2,rr)*smoothstep(9.5,5.,rr); d*=smoothstep(.25,.85,n); vec3 tv=normalize(vec3(-x.z,0.,x.x)); float dop=1.+.62*dot(tv,-normalize(v)); 
    float T=clamp((9.5-rr)/7.,0.,1.); vec3 c=mix(vec3(1.,.25,.05),vec3(1.,.78,.5),T)*(.4+1.9*T*T)*pow(dop,2.2); acc+=tr*c*d; tr*=1.-d*.8; } }
  p=np; }
 vec3 bg=fell?vec3(0.):skyColor(normalize(transpose(uTilt)*v)); float a=smoothstep(0.,.12,edge); gl_FragColor=vec4(acc+bg*tr,max(a,fell?1.:0.)); }`;

export const tunnelFrag = `#define OCT 5
varying vec2 vUv; uniform float uTime,uA; uniform vec3 uCol; ${NOISE}
void main(){ float a=vUv.x*6.2831853; float z=vUv.y; vec3 p=vec3(cos(a)*1.6,sin(a)*1.6,z*5.-uTime*3.2); float n=ridged(p); float s=pow(vnoise(vec3(cos(a)*22.,sin(a)*22.,z*3.-uTime*7.)),7.);
 vec3 c=uCol*pow(n,5.)*1.9+vec3(.8,.9,1.)*s*2.2; float end=smoothstep(.55,1.,z); c=mix(c,vec3(1.1,1.3,1.6)*1.4,end*end*.8); gl_FragColor=vec4(c,uA); }`;

export const shieldFrag = `#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vRel,vN; uniform vec3 uCenter,uCol,uHit; uniform float uA,uTime;
void main(){
#include <logdepthbuf_fragment>
 vec3 v=normalize(cameraPosition-uCenter-vRel); float f=pow(1.-abs(dot(vN,v)),2.); float d=distance(normalize(vRel),uHit); float w=exp(-d*2.2)*(.6+.4*sin(d*26.-uTime*22.));
 vec3 g=abs(fract(vRel*1.1)-.5); float hx=smoothstep(.42,.5,max(g.x,max(g.y,g.z))); gl_FragColor=vec4(uCol*(f*.35+w*(1.2+hx*1.5))*uA,1.); }`;
