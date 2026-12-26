// Шейдеры: физические материалы, карты света, мягкие тени, отражения, туман, шерсть, постобработка
'use strict';
const SH={};
SH.common=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;precision highp sampler2DArray;precision highp sampler2DArrayShadow;
#define PI 3.14159265
uniform float uEnc;vec3 enc(vec3 c){return uEnc>.5?c/(1.+max(c.r,max(c.g,c.b))):c;}
vec3 dcd(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 octE(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z);vec2 p=d.xz;if(d.y<0.)p=(1.-abs(p.yx))*vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);return p*.5+.5;}
vec3 octD(vec2 e){e=e*2.-1.;vec3 v=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(v.y<0.)v.xz=(1.-abs(v.zx))*vec2(v.x<0.?-1.:1.,v.z<0.?-1.:1.);return normalize(v);}
`;
// ---------- вершины мира ----------
SH.worldVS=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aU;layout(location=3)in vec2 aL;layout(location=4)in vec4 aC;layout(location=5)in vec4 aQ;layout(location=6)in float aW;
uniform mat4 uVP,uM;uniform vec4 uOS;uniform float uTime,uWind,uVmax;uniform vec4 uCatV;out vec3 vW,vN,vC;out vec2 vU;centroid out vec2 vL;out vec3 vI;flat out ivec2 vM;
void main(){vec4 w=uM*vec4(aP*uOS.w+uOS.xyz,1.);if(aW>0.){float t=uTime*1.3+w.x*2.1+w.z*1.7;vec3 d=w.xyz-uCatV.xyz;d.y*=.35;float k=exp(-dot(d,d)*9.)*uCatV.w;w.xyz+=aW*(uWind*vec3(sin(t)*.05+sin(t*2.7+w.y*4.)*.018,sin(t*1.9)*.008,cos(t*.83)*.05)+normalize(d+1e-4)*k*.12);}
vW=w.xyz;vN=mat3(uM)*aN.xyz;int fl=int(aN.w*127.+.5);vU=aU*(fl>7?64.:8.);vL=aL;vC=aC.yzw*aC.yzw;vM=ivec2(int(aC.x*255.+.5),fl&7);vI=aQ.rgb*aQ.rgb*uVmax;gl_Position=uVP*w;}`;
SH.depthVS=`layout(location=0)in vec3 aP;uniform mat4 uVP,uM;uniform vec4 uOS;void main(){gl_Position=uVP*(uM*vec4(aP*uOS.w+uOS.xyz,1.));}`;
SH.depthFS=`void main(){}`;
// ---------- общий свет ----------
SH.light=`
uniform sampler2DArray uEnv;uniform sampler2DArrayShadow uShC;uniform sampler2DArray uShD;uniform sampler2D uAO,uRef;
uniform vec3 uCam;uniform vec2 uRes;uniform float uTime;uniform int uMode;
uniform vec4 uK0[3],uK1[3],uK2[3],uK3[3];uniform mat4 uSM[3];uniform vec4 uSI[3];
uniform vec4 uX0[4],uX1[4];uniform vec3 uZA,uZB,uEP;uniform float uEL;uniform vec4 uFog,uFogH;uniform vec4 uRefP;uniform float uRain;
#ifndef TAPS
#define TAPS 8
#endif
vec2 vogel(int i,float n,float r){float a=float(i)*2.39996+r;return sqrt((float(i)+.5)/n)*vec2(cos(a),sin(a));}
float shmap(int l,float add,vec3 P,vec3 N,float size,float rot){vec4 q=uSM[l]*vec4(P+N*uSI[l].x,1.);if(q.w<=0.)return 1.;q.xyz/=q.w;vec2 e=abs(q.xy);if(max(e.x,e.y)>.985||q.z>1.)return 1.;vec3 s=q.xyz*.5+.5;float lay=float(l)+add,ref=s.z-uSI[l].y;float pen=size*uSI[l].z;
 #ifdef PCSS
 float n=uSI[l].w,zb=0.,nb=0.;if(n<0.)pen=clamp(pen*.35,.0012,.02);else{float zr=n*30./(30.-ref*(30.-n));for(int i=0;i<6;i++){vec2 o=vogel(i,6.,rot)*pen*.9;float d=texture(uShD,vec3(s.xy+o,lay)).r;if(d<ref-.00002){zb+=n*30./(30.-d*(30.-n));nb+=1.;}}if(nb<.5)return 1.;zb/=nb;pen=clamp(pen*(zr-zb)/zb*2.2,.0012,.05);}
 #else
 pen=clamp(pen*.16,.0014,.02);
 #endif
 float a=0.;for(int i=0;i<TAPS;i++)a+=texture(uShC,vec4(s.xy+vogel(i,float(TAPS),rot)*pen,lay,ref));a/=float(TAPS);float f=smoothstep(.985,.86,max(e.x,e.y));return mix(1.,a,f);}
float D_G(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_S(float nv,float nl,float a){float k=a*.5+.0001;return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}
vec3 envS(vec3 P,vec3 R,float rough){vec3 d=R;if(uZB.y>-90.){vec3 r=R+vec3(1e-5);vec3 t=max((uZB-P)/r,(uZA-P)/r);float k=max(min(min(t.x,t.y),t.z),0.);d=mix(normalize(P+r*k-uEP),R,rough*rough*.6);}float l=rough*(1.7-.7*rough)*5.;return textureLod(uEnv,vec3(octE(d)*.984+.008,uEL),l).rgb;}
// лампа k: направление, расстояние, облучённость без видимости
bool lamp(int k,vec3 P,out vec3 L,out float d,out vec3 E){if(uK1[k].w<=0.)return false;if(uK0[k].w>2.5){L=-uK2[k].xyz;d=30.;E=uK1[k].rgb;return true;}L=uK0[k].xyz-P;d=length(L);if(d>uK1[k].w)return false;L/=d;float pf;if(uK0[k].w>.5){pf=smoothstep(uK3[k].y,uK3[k].x,-dot(L,uK2[k].xyz));}else{float s=uK3[k].y;pf=s+(uK3[k].z-s)*smoothstep(.15,.8,L.y)+(uK3[k].x-s)*smoothstep(.15,.8,-L.y);}float w=1.-pow(d/uK1[k].w,4.);w=max(w,0.);E=uK1[k].rgb*(pf*w*w/(d*d+.01));return true;}
// туман с подсветкой от ламп: точный интеграл 1/d² вдоль луча
vec3 fog(vec3 c,vec3 P){if(uFog.w<=0.)return c;vec3 D=P-uCam;float T=length(D);D/=T;float y=mix(uCam.y,P.y,.5);float den=uFog.w*exp(-max(y-uFogH.x,0.)*uFogH.y);float a=1.-exp(-T*den);vec3 g=vec3(0.);for(int k=0;k<3;k++){if(uK1[k].w<=0.||uK0[k].w>2.5)continue;vec3 q=uCam-uK0[k].xyz;float b=dot(D,q),cc=dot(q,q)-b*b;float s=1./sqrt(max(cc,.0025));float I=s*(atan((T+b)*s)-atan(b*s));g+=uK1[k].rgb*I;}for(int k=0;k<4;k++){if(uX1[k].w<=0.)continue;vec3 q=uCam-uX0[k].xyz;float b=dot(D,q),cc=dot(q,q)-b*b;float s=1./sqrt(max(cc,.0025));g+=uX1[k].rgb*s*(atan((T+b)*s)-atan(b*s));}return mix(c,uFog.rgb,a)+g*den*uFogH.z*.08;}
vec4 san(vec4 c){return (c.r+c.g+c.b<9e4&&c.r+c.g+c.b>-9e4)?min(max(c,vec4(0.)),vec4(180.)):vec4(0.,0.,0.,1.);}
`;
// ---------- поверхности мира ----------
SH.worldFS=`
in vec3 vW,vN,vC;in vec2 vU;centroid in vec2 vL;in vec3 vI;flat in ivec2 vM;layout(location=0)out vec4 oC;
uniform sampler2DArray uTA,uTB;uniform sampler2D uMat,uLM,uLD,uLK,uAt,uSky,uDet;
uniform vec4 uClip;uniform vec4 uSHr,uSHg,uSHb;uniform vec4 uKV;uniform vec4 uG[8];uniform float uHi;uniform vec4 uTint;uniform vec4 uOc[12];uniform int uON;uniform vec4 uScr[4];
vec3 pano(vec3 d){vec2 u=vec2(atan(d.z,d.x)/(2.*PI)+.5,clamp((PI/3.-asin(clamp(d.y,-1.,1.)))/(PI/2.),.002,.998));vec3 c=textureLod(uSky,u,0.).rgb;return c*c*uG[7].a;}
vec3 hsv(float h){return clamp(abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.);}
// окно фасада: откос, переплёт и комната за стеклом считаются по лучу взгляда — объём без единого лишнего треугольника
void facWin(vec3 V,vec3 Ng,vec2 dx,vec2 dy,vec3 sx,vec3 sy,vec3 Lc,inout vec3 alb,inout float rough,inout vec3 emi,inout vec3 N){
 vec2 id=floor(vU),q=clamp((fract(vU)-.02)/.96,0.,1.);float det=dx.x*dy.y-dx.y*dy.x;alb=vec3(.02);rough=.05;if(abs(det)<1e-14){emi=Lc*.6;return;}
 vec3 T=(sx*dy.y-sy*dx.y)/det*.96,B=(sy*dx.x-sx*dy.x)/det*.96;vec2 S=vec2(length(T),length(B));T/=S.x;B/=S.y;float px=max(length(sx),length(sy))*1.2;
 vec3 d=vec3(-dot(V,T),-dot(V,B),max(dot(V,Ng),.05));d.xy+=vec2(lessThan(abs(d.xy),vec2(1e-4)))*2e-4;vec2 p=(q-.5)*S;float s1=h12(id+.5),s2=h12(id+7.3),s3=h12(id+13.1),s4=h12(id+29.7);
 float rv=.12/d.z;vec2 tt=(sign(d.xy)*S*.5-p)/d.xy;float tm=min(tt.x,tt.y);
 if(tm<rv){bool sd=tt.x<tt.y;float z=tm*d.z/.12;N=sd?-sign(d.x)*T:-sign(d.y)*B;alb=vec3(.58,.56,.53)*mix(1.,.5,z);if(!sd&&d.y<0.)alb=vec3(.80,.83,.87);rough=.85;emi=Lc*.09*z*z;return;}
 p+=d.xy*rv;vec2 e=S*.5-abs(p);float fr=min(e.x,e.y)-.055;float mx=s4<.55?0.:(s4<.8?S.x*.16:-S.x*.16);if(S.x>.75)fr=min(fr,abs(p.x-mx)-.034);if(s2>.4&&S.y>1.)fr=min(fr,max(abs(p.y-S.y*.5+.40)-.026,s2>.7?-1.:(p.x-mx)*(s1-.5>0.?1.:-1.)));
 float f=smoothstep(px*.6,-px*.6,fr);
 float RX=S.x*.5+mix(.3,1.1,s1),cy=S.y*.5+.28,fy=S.y*.5+.85,D=mix(2.3,4.2,s3);vec3 t3=vec3((sign(d.x)*RX-p.x)/d.x,((d.y>0.?cy:-fy)-p.y)/d.y,D/d.z);float t=min(t3.x,min(t3.y,t3.z));vec3 h=vec3(p,0.)+d*t;
 vec3 Lp=vec3((s2-.5)*.7,cy-.42,D*.42),wc=mix(vec3(.80,.73,.60),.52+.34*cos(6.283*(s1*1.7+vec3(0.,.33,.67))),.42),c;
 if(t==t3.z){c=wc*(.93+.07*step(.5,fract(h.x*4.)));vec2 a=abs(h.xy-vec2((s3-.5)*1.3,.18))-vec2(.34,.24);float m=max(a.x,a.y);c=mix(c,mix(vec3(.16,.10,.07),.5+.4*cos(6.283*(s4+h.y*1.3+vec3(0.,.3,.6))),step(m,-.03)),step(m,0.));float ck=(s2-.5)*2.2;if(abs(h.x-ck)<.55&&h.y<mix(-.1,.7,s4)){c=vec3(.30,.19,.12)*(.8+.4*step(.03,abs(h.x-ck)));}}
 else if(t==t3.x){c=wc*.86;if(h.z>D*.55&&h.y<.75)c=vec3(.36,.25,.17)*(.85+.3*step(.5,fract(h.y*2.6)));}else c=d.y>0.?vec3(.86):vec3(.34,.23,.15);
 float dl=distance(h,Lp);vec3 rm=c*(.20+1.7/(1.+2.*dl*dl));vec3 nd=normalize(d),oc=vec3(p,0.)-Lp;float bq=dot(oc,nd),dc=bq*bq-dot(oc,oc)+.030;if(dc>0.&&bq<0.&&Lc.r+Lc.b>.2)rm=mix(rm,vec3(3.6,3.3,2.9),smoothstep(0.,.012,dc));
 float cw=mix(.09,.33,s2)*S.x*(1.-.22*smoothstep(-.2,.5,p.y/S.y)),fo=mix(.72+.28*sin(p.x*44.+sin(p.y*2.6+s1*6.)*1.4+s4*9.),.72,smoothstep(.02,.07,px)),cm=s3>.80?1.:smoothstep(px,-px,e.x-cw);vec3 cc=mix(vec3(.98,.82,.60),.55+.40*cos(6.283*(s4*1.3+vec3(0.,.28,.6))),.45);rm=mix(rm,cc*fo*(.42+.34*smoothstep(-.5,.5,p.y/S.y)),cm*(s3>.80?.97:.9));if(s1>.55)rm=mix(rm,vec3(.62,.57,.50)*(.9+.1*fo),.34);
 float y0=p.y+S.y*.5-.055;if(s4>.36&&s4<.80){vec2 w=vec2(p.x-(s1-.5)*S.x*.55,y0);float r=length(w-vec2(0.,.12)),an=atan(w.x,w.y-.10),lf=r-.27*(.5+.5*abs(cos(an*3.5+s2*6.)))*step(-.02,w.y-.10),pt=max(abs(w.x)-.065-w.y*.16,w.y-.125);rm=mix(rm,vec3(.05,.075,.04)+rm*.08,smoothstep(px,-px,min(lf,pt)));}
 else if(s4>.93){vec2 w=vec2(p.x-(s1-.5)*S.x*.5,y0);float k=min(length((w-vec2(0.,.12))/vec2(.085,.15))-1.,min(length((w-vec2(.012,.31))/vec2(.062,.056))-1.,min(max(abs(w.x+.025)*2.2+(w.y-.40),.33-w.y)/.06,max(abs(w.x-.048)*2.2+(w.y-.40),.33-w.y)/.06)))*.07;rm=mix(rm,vec3(.03,.024,.02),smoothstep(px,-px,k));}
 if(s1>.90)Lc*=vec3(.42,.72,1.5)*(.62+.38*sin(uTime*5.+s2*20.)*sin(uTime*2.3+s3*9.));
 N=normalize(Ng+(T*(s1-.5)+B*(s2-.5))*.035+T*sin(p.y*7.+s3*9.)*.006);emi=Lc*rm*1.25*(1.-f);alb=mix(alb,s3>.3?vec3(.78,.77,.74):vec3(.40,.27,.18),f);rough=mix(rough,.5,f);if(f>.5)N=Ng;}
void mainI(){
 if(dot(uClip.xyz,vW)<uClip.w)discard;
 int mi=vM.x;vec4 m0=texelFetch(uMat,ivec2(0,mi),0),m1=texelFetch(uMat,ivec2(1,mi),0),m2=texelFetch(uMat,ivec2(2,mi),0),m3=texelFetch(uMat,ivec2(3,mi),0),m4=texelFetch(uMat,ivec2(4,mi),0);
 int ty=int(m3.y+.5);vec3 V=uCam-vW;float dist=length(V);V/=dist;if(ty==3&&uMode==0&&dist<.75&&ign(gl_FragCoord.xy)>smoothstep(.25,.75,dist))discard;vec3 Ng=normalize(vN);if(dot(Ng,V)<0.&&(ty==3||ty==2||ty==6))Ng=-Ng;vec3 N=Ng;
 vec3 alb=m0.rgb*vC*uTint.rgb;float rough=m0.a,met=m3.x,alpha=m4.x,cav=1.;
 vec2 dx=dFdx(vU),dy=dFdy(vU);vec3 sx=dFdx(vW),sy=dFdy(vW);
 if(m1.x>=0.){vec2 uv=vU*m1.yz;vec2 ux=dx*m1.yz,uy=dy*m1.yz;vec3 t=textureGrad(uTA,vec3(uv.x,-uv.y,m1.x),vec2(ux.x,-ux.y),vec2(uy.x,-uy.y)).rgb,b=textureGrad(uTB,vec3(uv.x,-uv.y,m1.x),vec2(ux.x,-ux.y),vec2(uy.x,-uy.y)).rgb;alb*=t;rough=clamp(b.b*rough,.03,1.);
  vec2 n2=(b.rg*2.-1.)*m1.w;
  if(m4.y>0.&&dist<2.2){vec3 dt=texture(uDet,vU*7.1).rgb;float f=(1.-smoothstep(.7,2.2,dist))*m4.y;alb*=1.+(dt.b-.5)*.30*f;n2+=(dt.rg*2.-1.)*.22*f*min(1.,rough*2.5);rough=clamp(rough+(dt.b-.5)*.12*f,.03,1.);}
  float det=dx.x*dy.y-dx.y*dy.x;if(abs(det)>1e-14){vec3 T=(sx*dy.y-sy*dx.y)/det,B=(sy*dx.x-sx*dy.x)/det;T=T-Ng*dot(T,Ng);B=B-Ng*dot(B,Ng);float lt=length(T),lb=length(B);if(lt>1e-6&&lb>1e-6)N=normalize(Ng*sqrt(max(1.-dot(n2,n2),.05))+T/lt*n2.x+B/lb*n2.y);}
 }else if(ty==4){vec4 t=texture(uAt,vU*.5);alb*=t.rgb;}
 if(m4.w>.5){float x=abs(vU.x-.5)*2.,y=vU.y;float ev=mix(.55,1.,smoothstep(0.,.35,y))*sqrt(clamp(1.02-y,0.,1.))*1.15;float t=y*22.-x*6.5,n=abs(fract(t)-.5)*2.,w=mix(.66,.30,x),st=smoothstep(.09,.05,x);if((n>w||x>ev)&&st<.5)discard;alb*=mix(.62,1.25,x);}
 vec3 emi=m2.rgb;int gr=int(m2.w);
 if(ty==12){emi*=vC;alb=vec3(.02);if(gr==2){float h=h13(floor(vW*40.));emi*=.35+.65*pow(.5+.5*sin(uTime*(1.+h*1.5)+h*40.),3.)*2.;}}
 if(ty==5){int s=clamp(int(floor(vU.x)),0,3);vec2 q=fract(vU);vec4 c=uScr[s];emi*=texture(uAt,(c.xy+q*c.zw)).rgb;emi*=emi;alb=vec3(.01);}
 if(ty==13){vec3 t=texture(uAt,vU*.5).rgb;emi*=t*t*(1.+3.*t);alb=vec3(.015);}
 if(gr>=0)emi*=uG[gr].rgb*uG[gr].a;
 if(ty==14)facWin(V,Ng,dx,dy,sx,sy,emi*vC,alb,rough,emi,N);
 float nv=max(dot(N,V),1e-3);vec3 R=reflect(-V,N);
 if(ty==7){vec3 ex=pano(-V);float fr=.04+.96*pow(1.-max(dot(Ng,V),0.),5.);vec3 rf=uMode>0?vec3(0.):envS(vW,reflect(-V,Ng),.04);oC=vec4(ex*(1.-fr)+rf*(fr+.02),1.);return;}
 float wet=0.;if(uRain>0.&&N.y>.55&&vM.y==0){if(rough<.12){vec2 c=vW.xz*7.;vec2 ci=floor(c);for(int i=0;i<2;i++){vec2 o=ci+vec2(float(i),0.);float h=h12(o),t=fract(uTime*.9+h*7.);vec2 q=c-o-.2-.6*vec2(h,fract(h*17.));float d=length(q),w=sin((d-t*.5)*42.)*exp(-abs(d-t*.5)*16.)*(1.-t);N.xz+=q/(d+.02)*w*.16*uRain;}N=normalize(N);nv=max(dot(N,V),1e-3);R=reflect(-V,N);}}
 // --- отражённый и второстепенный свет ---
 vec3 G,msk=vec3(1.),Ld=vec3(0.);bool lmap=vM.y==0;
 if(lmap){G=texture(uLM,vL).rgb;Ld=texture(uLD,vL).rgb*2.-1.;msk=texture(uLK,vL).rgb;float q=(dot(N,Ld)+.55)/max(dot(Ng,Ld)+.55,.12);G*=clamp(q,.15,2.2);}
 else if(vM.y==1){G=vI;msk=vec3(0.);}
 else{vec4 n=vec4(N,1.);vec3 av=vec3(uSHr.w,uSHg.w,uSHb.w);G=max(vec3(dot(uSHr,n),dot(uSHg,n),dot(uSHb,n)),av*.18);msk=uKV.xyz;}
 if(vM.y<2)G+=uG[7].rgb*(.8+.2*N.y);
 float ao=uMode==0?texture(uAO,gl_FragCoord.xy/uRes).r:1.;
 float oc=1.;for(int i=0;i<uON;i++){vec3 d=uOc[i].xyz-vW;float d2=dot(d,d),r=uOc[i].w;if(d2>r*r*30.)continue;float l=sqrt(d2);float c=dot(Ng,d)/l;float h=l/r;oc*=1.-clamp(max(c+.25,0.)/1.25/(h*h),0.,.92);}
 G*=oc;
 vec3 F0=mix(vec3(.04),alb,met),dif=alb*(1.-met);float a=max(rough*rough,.0025);float rot=ign(gl_FragCoord.xy)*6.2832;vec3 Lo=vec3(0.),Ls=vec3(0.);bool cloth=ty==1||ty==8;float tr=m4.z;
 for(int k=0;k<3;k++){vec3 L,E;float d;if(!lamp(k,vW,L,d,E))continue;float nl=dot(N,L);if(nl<=0.&&tr<=0.&&!cloth)continue;float v=k==0?msk.x:k==1?msk.y:msk.z;int sl=int(uK3[k].w);
  if(sl>=0&&uMode==0){float s=shmap(sl,0.,vW,Ng,uK2[k].w,rot);if(vM.y==2){s=min(s,shmap(sl,3.,vW,Ng,uK2[k].w,rot));vec4 q=uSM[sl]*vec4(vW,1.);vec2 e=abs(q.xy/q.w);v=mix(v,1.,smoothstep(.985,.8,max(e.x,e.y))*step(0.,q.w));}v=min(v,s);}
  if(v<=.002)continue;E*=v;float wr=cloth?max((nl+.22)/1.22,0.):max(nl,0.);if(tr>0.)wr=mix(wr,.5*abs(nl)+.12,tr);Lo+=E*wr/PI;
  if(nl>0.){float sz=uK2[k].w;vec3 c2=dot(L*d,R)*R-L*d;vec3 l2=normalize(L*d+c2*clamp(sz/max(length(c2),1e-4),0.,1.));vec3 H=normalize(l2+V);float n2=max(dot(N,l2),0.),nh=max(dot(N,H),0.);float a2=min(1.,a+sz/(2.*d));vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);Ls+=E*min(D_G(nh,a)*(a/a2)*(a/a2)*V_S(nv,n2,a),50.)*F*n2;if(m3.w>0.)Ls+=E*min(D_G(max(dot(Ng,H),0.),.008)*.2,30.)*.04*m3.w*n2;if(cloth){float ih=1.-nh*nh;Ls+=E*m3.z*alb*.5*pow(ih,2.)*nl/PI;}}}
 for(int k=0;k<4;k++){if(uX1[k].w<=0.)continue;vec3 L=uX0[k].xyz-vW;float d2=dot(L,L);float I=1./(d2+.02),w=max(1.-d2*d2/pow(uX1[k].w,4.),0.);if(w<=0.)continue;L*=inversesqrt(d2);float nl=max(dot(N,L),0.);vec3 E=uX1[k].rgb*I*w*w;Lo+=E*nl/PI;vec3 H=normalize(L+V);Ls+=E*min(D_G(max(dot(N,H),0.),max(a,.02)),20.)*.05*nl;}
 // блик от запечённого света по главному направлению
 if(lmap&&uMode==0){float dl=length(Ld);if(dl>.15){vec3 L=Ld/dl,H=normalize(L+V);float nl=max(dot(N,L),0.),aw=min(1.,a+.10+(1.-dl)*.5);vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);Ls+=G*PI*dl*dl*.8*min(D_G(max(dot(N,H),0.),aw),12.)*V_S(nv,nl,aw)*F*nl;}}
 vec3 amb=G*mix(vec3(ao),pow(vec3(ao),1.4-alb*.8),.5);vec3 col=dif*(Lo*mix(1.,ao*.6+.4,.5)*mix(1.,oc,.25)+amb);
 if(tr>0.)col+=dif*G*tr*.6;
 if(cloth){float rim=pow(1.-nv,3.)*m3.z;col+=sqrt(alb)*rim*(amb*.55+Lo*.15);}
 float so=clamp(pow(nv+ao*oc,exp2(-8.*rough-1.))-1.+ao*oc,0.,1.);vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
 if(uMode==0||uMode==3){vec3 e=envS(vW,R,rough);float loc=dot(G,vec3(.333))+dot(Lo,vec3(.2))+.0015,lm=dot(e,vec3(.333))+.0015;float occ=clamp(loc/lm*2.6,.10,1.);occ=mix(1.,occ,.35+.65*rough);
  if(uRefP.w>0.&&abs(vW.y-uRefP.x)<.02&&Ng.y>.97&&rough<.62){float w=uRefP.w*(1.-smoothstep(.30,.62,rough))*(1.-smoothstep(uRefP.y,uRefP.z,dist));vec2 su=gl_FragCoord.xy/uRes+N.xz*vec2(.055,-.055)*min(1.,1.2/dist);float lod=clamp(rough*7.5,0.,4.6);vec3 rf=textureLod(uRef,su,lod).rgb;e=mix(e,rf,w);occ=mix(occ,1.,w);}
  Ls+=e*Fe*(1.-max(rough-.2,0.)*.5)*so*occ;if(m3.w>0.){float fc=(.04+.96*pow(1.-max(dot(Ng,V),0.),5.))*m3.w;col*=1.-fc;Ls+=envS(vW,reflect(-V,Ng),.05)*fc*so*mix(occ,1.,.5);}}else Ls+=G*Fe*.8;
 if(ty==11&&uMode==0){vec3 c=floor(vW*vec3(420.));float h=h13(c);vec3 q=normalize(vec3(h,fract(h*31.7),fract(h*57.3))*2.-1.);float g=pow(max(dot(q,normalize(V+vec3(.2,.9,.1))),0.),60.)*step(.55,h);col+=(amb+Lo)*g*9.*max(0.,1.-dist*.25);}
 col+=Ls+emi+uHi*(vec3(.06,.05,.035)+alb*.18+pow(1.-nv,2.)*vec3(.35,.27,.14));
 if(ty==2){float fr=.04+.96*pow(1.-nv,5.);vec3 e=uMode==1?G:envS(vW,R,rough);vec3 c=dif*(Lo+amb)*alpha+e*(fr+.02)+Ls*.7;oC=vec4(uMode==0?fog(c,vW)*1.:c,clamp(alpha+fr*.6,0.,1.));return;}
 if(ty==6){vec3 n=normalize(vec3(sin(vW.x*31.+uTime*2.2)+sin(vW.z*23.-uTime*1.7+vW.x*9.),28.,cos(vW.z*29.+uTime*2.)+sin(vW.x*19.+uTime*1.3)));float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 e=envS(vW,reflect(-V,n),.05);if(uRefP.w>0.&&abs(vW.y-uRefP.x)<.02)e=textureLod(uRef,gl_FragCoord.xy/uRes+n.xz*.5,.5).rgb;vec3 c=e*(fr+.03)+alb*(amb+Lo)*alpha+Ls*.6;oC=vec4(fog(c,vW),clamp(alpha+fr,0.,1.));return;}
 oC=vec4(uMode==1?col:fog(col,vW),1.);}
void main(){mainI();oC=san(oC);oC.rgb=enc(oC.rgb);}`;
// ---------- кот и другие звери: скиннинг + шерсть слоями ----------
SH.furVS=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aT;layout(location=3)in vec4 aB;layout(location=4)in vec4 aBW;layout(location=5)in vec4 aC;
uniform mat4 uVP;uniform vec4 uB[150];uniform float uShell,uTime;uniform vec4 uFW;uniform float uLen,uWet;out vec3 vW,vN,vT,vR,vTr,vNr;out vec4 vC;out float vL;
void main(){vTr=aT.xyz;vNr=aN.xyz;vec4 p=vec4(aP,1.);ivec4 b=ivec4(aB+.5)*3;vec4 r0=uB[b.x]*aBW.x+uB[b.y]*aBW.y+uB[b.z]*aBW.z+uB[b.w]*aBW.w,r1=uB[b.x+1]*aBW.x+uB[b.y+1]*aBW.y+uB[b.z+1]*aBW.z+uB[b.w+1]*aBW.w,r2=uB[b.x+2]*aBW.x+uB[b.y+2]*aBW.y+uB[b.z+2]*aBW.z+uB[b.w+2]*aBW.w;
 vec3 w=vec3(dot(r0,p),dot(r1,p),dot(r2,p));vec3 n=normalize(vec3(dot(r0.xyz,aN.xyz),dot(r1.xyz,aN.xyz),dot(r2.xyz,aN.xyz))),t=normalize(vec3(dot(r0.xyz,aT.xyz),dot(r1.xyz,aT.xyz),dot(r2.xyz,aT.xyz))+1e-5);
 float L=aT.w*.03*uLen*(1.-uWet*.45);vL=L;float s=uShell;vec3 g=vec3(0.,-.35,0.)+uFW.xyz*uFW.w*(.6+.4*sin(uTime*7.+aP.z*30.));w+=(n*s*(1.-.32*s)+t*s*s*(.62+uWet*.3)+g*s*s*.45)*L;vW=w;vN=n;vT=t;vR=aP;vC=aC;gl_Position=uVP*vec4(w,1.);}`;
SH.furDepthVS=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aT;layout(location=3)in vec4 aB;layout(location=4)in vec4 aBW;uniform mat4 uVP;uniform vec4 uB[150];
void main(){vec4 p=vec4(aP+aN.xyz*aT.w*.012,1.);ivec4 b=ivec4(aB+.5)*3;vec4 r0=uB[b.x]*aBW.x+uB[b.y]*aBW.y+uB[b.z]*aBW.z+uB[b.w]*aBW.w,r1=uB[b.x+1]*aBW.x+uB[b.y+1]*aBW.y+uB[b.z+1]*aBW.z+uB[b.w+1]*aBW.w,r2=uB[b.x+2]*aBW.x+uB[b.y+2]*aBW.y+uB[b.z+2]*aBW.z+uB[b.w+2]*aBW.w;gl_Position=uVP*vec4(dot(r0,p),dot(r1,p),dot(r2,p),1.);}`;
SH.furFS=`
in vec3 vW,vN,vT,vR,vTr,vNr;in vec4 vC;in float vL;layout(location=0)out vec4 oC;uniform sampler2D uDet;
uniform vec4 uSHr,uSHg,uSHb,uKV,uClip;uniform float uShell,uCell,uWet,uGlow;uniform vec4 uPup;uniform vec3 uEyeC;
void mainF(){
 if(dot(uClip.xyz,vW)<uClip.w)discard;float s=uShell;int part=int(vC.a*255.+.5);vec3 V=uCam-vW;float dist=length(V);if(uMode==0&&dist<.36&&ign(gl_FragCoord.xy)>smoothstep(.17,.36,dist))discard;V/=dist;vec3 N=normalize(vN),T=normalize(vT);vec3 alb=vC.rgb*vC.rgb;float A=1.;
 if(part==0){ // шерсть
  vec3 Tr=normalize(vTr+1e-5),sq=vR-Tr*dot(vR,Tr)*.86,an=abs(vNr);vec2 su=an.x>an.y&&an.x>an.z?sq.yz:an.y>an.z?sq.xz:sq.xy;float st1=texture(uDet,su*5.5).b,st2=texture(uDet,su*2.1+.37).b;
  if(s>0.){vec3 q=vR*uCell;vec3 c=floor(q),f=fract(q)-.5;float h=h13(c),h2=h13(c+17.3);vec3 o=(vec3(h,h2,fract(h*37.1))-.5)*.5;float r=length(f-o);float len=(.45+.55*h)*(.55+.62*st2);float w=mix(.66,.16,s/len);float px=dist*uCell*1.35/uRes.y;float A1=smoothstep(w+px*.5+.06,w-px*.5-.06,r)*step(s,len);float A2=.80*smoothstep(1.02,.10,s/(.62+.55*st2))*(.55+.9*st1);A=mix(A1,min(A2,1.),clamp(px*.8-.30,0.,1.));if(A<.05)discard;alb*=mix(.80+.34*h2,1.,clamp(px*.8-.3,0.,.7));}
  float d=s;alb*=mix(.46,1.10,pow(d,.7))*(.70+.62*st1)*(.86+.28*st2);alb=mix(alb,alb*alb*1.1,uWet*.6);
 }else if(vL<.001&&part==1){alb=vC.rgb*vC.rgb;}
 float sk=part==1?1.:0.; // нос, подушечки, пасть: влажная кожа
 vec4 n4=vec4(N,1.);vec3 av=vec3(uSHr.w,uSHg.w,uSHb.w);vec3 G=max(vec3(dot(uSHr,n4),dot(uSHg,n4),dot(uSHb,n4)),av*.25);
 float occ=mix(.45,1.,sqrt(s));if(sk>0.)occ=.9;vec3 col=alb*G*occ*1.05;float nv=clamp(dot(N,V),0.,1.);float rot=ign(gl_FragCoord.xy)*6.2832;
 for(int k=0;k<3;k++){vec3 L,E;float d;if(!lamp(k,vW,L,d,E))continue;float v=k==0?uKV.x:k==1?uKV.y:uKV.z;int sl=int(uK3[k].w);if(sl>=0&&uMode==0){float q=min(shmap(sl,0.,vW,N*1.8,uK2[k].w,rot),shmap(sl,3.,vW,N,uK2[k].w,rot));v=q;}if(v<=.002)continue;E*=v;float nl=dot(N,L);
  if(sk>0.){vec3 H=normalize(L+V);col+=alb*E*max(nl,0.)/PI+E*D_G(max(dot(N,H),0.),.12)*.05*max(nl,0.);continue;}
  float df=max((nl+.38)/1.38,0.);df*=df;float back=pow(max(dot(-V,L),0.),3.)*pow(1.-nv,1.5)*.9;float tl=dot(T,L),tv=dot(T,V);float st=sqrt(max(1.-tl*tl,0.)),sv=sqrt(max(1.-tv*tv,0.));float c1=max(st*sv-tl*tv,0.);float sp=pow(c1,mix(22.,60.,uWet))*(.10+.35*uWet)+pow(c1,7.)*.045;col+=E/PI*(alb*(df*mix(.55,1.,s)+back*s*1.6)+sp*s*mix(alb,vec3(1.),.45)*max(nl+.3,0.));}
 for(int k=0;k<4;k++){if(uX1[k].w<=0.)continue;vec3 L=uX0[k].xyz-vW;float d2=dot(L,L),w=max(1.-d2*d2/pow(uX1[k].w,4.),0.);L*=inversesqrt(d2);col+=alb*uX1[k].rgb/(d2+.02)*w*w*max(dot(N,L)*.7+.3,0.)/PI;}
 if(sk<.5){vec3 R=reflect(-V,N);col+=envS(vW,R,.55)*(.012+.10*pow(1.-nv,4.))*s*(1.+uWet*2.);}else col+=envS(vW,reflect(-V,N),.25)*(.04+.5*pow(1.-nv,5.));
 oC=vec4(fog(col,vW),A);}
void main(){mainF();oC.rgb=enc(san(vec4(oC.rgb,1.)).rgb)*oC.a;}`;
// ---------- глаза ----------
SH.eyeVS=`layout(location=0)in vec3 aP;uniform mat4 uVP,uM;out vec3 vW,vN,vO;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aP;vO=aP;gl_Position=uVP*w;}`;
SH.eyeFS=`
in vec3 vW,vN,vO;layout(location=0)out vec4 oC;uniform vec4 uSHr,uSHg,uSHb,uKV,uClip;uniform vec3 uEyeC,uEyeC2;uniform float uPupil,uGlow;uniform mat4 uM;
void main(){if(dot(uClip.xyz,vW)<uClip.w)discard;vec3 V=normalize(uCam-vW),N=normalize(vN);vec3 o=normalize(vO);vec3 vl=normalize(V*mat3(uM));float th=.34;vec3 rf=refract(-vl,o,1./1.36);vec3 q=o+rf*((o.z-.72)/max(-rf.z,.2))*step(0.,o.z);vec2 p=q.xy;float r=length(p),an=atan(p.y,p.x);
 float iris=smoothstep(.80,.74,r);float fb=.5+.5*sin(an*46.+sin(an*13.)*3.+r*9.);float ring=smoothstep(.22,.62,r);vec3 ic=mix(uEyeC2,uEyeC,ring)*(.62+.38*fb)*(1.-.62*smoothstep(.56,.79,r));float pw=mix(.075,.60,uPupil),ph=mix(.70,.66,uPupil);float e=length(p/vec2(pw,ph));e=mix(max(abs(p.x)/pw*1.0+p.y*p.y/ph/ph,0.),e,smoothstep(.0,.6,uPupil)*.75+.25);float pup=smoothstep(1.08,.92,e);ic=mix(ic,vec3(.004),pup);vec3 alb=mix(vec3(.10,.085,.07),ic,iris);
 vec4 n4=vec4(N,1.);vec3 G=max(vec3(dot(uSHr,n4),dot(uSHg,n4),dot(uSHb,n4)),vec3(uSHr.w,uSHg.w,uSHb.w)*.4);vec3 c=alb*G*1.25;float sp=0.;
 for(int k=0;k<3;k++){vec3 L,E;float d;if(!lamp(k,vW,L,d,E))continue;float v=k==0?uKV.x:k==1?uKV.y:uKV.z;E*=v;float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);c+=alb*E*(nl*.7+.15)/PI*1.4+E*min(D_G(max(dot(N,H),0.),.035),60.)*.03*nl;}
 vec3 e2=envS(vW,reflect(-V,N),.02);float fr=.03+.6*pow(1.-max(dot(N,V),0.),5.);c+=e2*fr*1.6;c+=vec3(.62,1.,.42)*pup*uGlow*pow(max(dot(N,V),0.),8.);oC=san(vec4(fog(c,vW),1.));oC.rgb=enc(oC.rgb);}`;
// ---------- служебные ----------
SH.quad=`out vec2 vU;void main(){vU=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(vU*2.-1.,0.,1.);}`;
SH.lmix=`in vec2 vU;layout(location=0)out vec4 o;uniform sampler2D uA,uB,uC,uZ;uniform vec3 uHiL,uW[16];uniform float uLo;vec3 d(vec3 c,float h){return exp2(uLo+c*(h-uLo))*step(vec3(.004),c);}void main(){vec3 s=vec3(0.);int z=int(texelFetch(uZ,ivec2(gl_FragCoord.xy),0).r*255.+.5)-1;if(z<0){o=vec4(0.,0.,0.,1.);return;}vec3 w=uW[z];if(w.x>0.)s+=d(texture(uA,vU).rgb,uHiL.x)*w.x;if(w.y>0.)s+=d(texture(uB,vU).rgb,uHiL.y)*w.y;if(w.z>0.)s+=d(texture(uC,vU).rgb,uHiL.z)*w.z;o=vec4(s,1.);}`;
SH.oct=`in vec2 vU;out vec4 o;uniform samplerCube uC;uniform float uR;void main(){vec3 n=octD((vU-.008)/.984);if(uR<.01){o=vec4(min(textureLod(uC,n,0.).rgb,vec3(30.)),1.);return;}vec3 s=vec3(0.);float w=0.;vec3 t=normalize(cross(abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),n)),b=cross(n,t);float a=uR*uR;for(int i=0;i<40;i++){float x=(float(i)+.5)/40.,p=float(i)*2.39996;float ct=sqrt((1.-x)/(1.+(a*a-1.)*x)),st=sqrt(1.-ct*ct);vec3 h=t*cos(p)*st+b*sin(p)*st+n*ct;vec3 l=reflect(-n,h);float nl=dot(n,l);if(nl>0.){s+=min(textureLod(uC,l,1.+uR*4.).rgb,vec3(18.))*nl;w+=nl;}}o=vec4(s/w,1.);}`;
SH.ssao=`in vec2 vU;out float o;uniform sampler2D uD;uniform mat4 uIP;uniform vec2 uPx;uniform float uPr;vec3 vp(vec2 u){float d=textureLod(uD,u,0.).r;vec4 p=uIP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 P=vp(vU);if(P.z<-14.){o=1.;return;}vec2 e=uPx;vec3 r=vp(vU+vec2(e.x,0.)),l=vp(vU-vec2(e.x,0.)),t=vp(vU+vec2(0.,e.y)),b=vp(vU-vec2(0.,e.y));vec3 dx=abs(r.z-P.z)<abs(P.z-l.z)?r-P:P-l,dy=abs(t.z-P.z)<abs(P.z-b.z)?t-P:P-b;vec3 N=normalize(cross(dx,dy));float rot=ign(gl_FragCoord.xy)*6.2832,occ=0.;float rad=.16;float pr=min(uPr*rad/-P.z,.22);for(int i=0;i<12;i++){float a=float(i)*2.39996+rot,q=(float(i)+.6)/12.;vec2 u=vU+vec2(cos(a),sin(a)*uPx.y/uPx.x)*pr*q*q;vec3 S=vp(u)-P;float d=length(S);occ+=max(dot(S,N)/(d+1e-4)-.10,0.)*smoothstep(rad*1.4,0.,d);}o=clamp(1.-occ/12.*2.6,0.,1.);}`;
SH.blur=`in vec2 vU;out float o;uniform sampler2D uA,uD;uniform vec2 uDir;uniform vec2 uNF;float lz(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}void main(){float z=lz(texture(uD,vU).r),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=vU+uDir*float(i);float q=lz(texture(uD,u).r);float k=exp(-float(i*i)*.12)*max(0.,1.-abs(q-z)*16./z);s+=texture(uA,u).r*k;w+=k;}o=s/max(w,1e-4);}`;
SH.down=`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uTh;void main(){vec4 k=vec4(-1,-1,1,1);vec3 a=texture(uA,vU+uPx*k.xy).rgb,b=texture(uA,vU+uPx*k.zy).rgb,c=texture(uA,vU+uPx*k.xw).rgb,d=texture(uA,vU+uPx*k.zw).rgb;vec3 s;if(uTh>0.){a=dcd(a);b=dcd(b);c=dcd(c);d=dcd(d);float wa=1./(1.+max(a.r,max(a.g,a.b))),wb=1./(1.+max(b.r,max(b.g,b.b))),wc=1./(1.+max(c.r,max(c.g,c.b))),wd=1./(1.+max(d.r,max(d.g,d.b)));s=(a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd);}else s=(a+b+c+d)*.25;o=vec4(s,1.);}`;
SH.up=`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){vec3 s=texture(uA,vU).rgb*4.;s+=(texture(uA,vU+vec2(uPx.x,0.)).rgb+texture(uA,vU-vec2(uPx.x,0.)).rgb+texture(uA,vU+vec2(0.,uPx.y)).rgb+texture(uA,vU-vec2(0.,uPx.y)).rgb)*2.;s+=texture(uA,vU+uPx).rgb+texture(uA,vU-uPx).rgb+texture(uA,vU+vec2(uPx.x,-uPx.y)).rgb+texture(uA,vU+vec2(-uPx.x,uPx.y)).rgb;o=vec4(s/16.,1.);}`;
SH.expo=`in vec2 vU;out vec4 o;uniform sampler2D uA,uP;uniform vec3 uE;void main(){float s=0.,w=0.;for(int y=0;y<5;y++)for(int x=0;x<7;x++){vec2 u=(vec2(float(x),float(y))+.5)/vec2(7.,5.);float k=1.-.6*length(u-.5);vec3 c=textureLod(uA,u,0.).rgb;s+=log2(dot(c,vec3(.2126,.7152,.0722))+.0006)*k;w+=k;}float l=exp2(s/w);float t=clamp(uE.y/l,uE.y*uE.x*.35,uE.x*5.);float p=texelFetch(uP,ivec2(0),0).r;if(p<=0.||p!=p)p=t;o=vec4(mix(p,t,uE.z));}`;
SH.post=`in vec2 vU;out vec4 o;uniform sampler2D uA,uB,uE,uDp;uniform float uEx,uT,uBl,uFade,uVig,uSat,uDof,uGr,uHurt;uniform vec2 uPx,uNF;uniform vec4 uFoc;uniform vec3 uTn,uLift;
vec3 agx(vec3 v){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=m*v;v=clamp((log2(max(v,1e-6))+12.47393)/16.5,0.,1.);vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.18));v=l+(v-l)*uSat;const mat3 mi=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(mi*v,0.,1.);}
vec3 tA(vec2 u){return dcd(textureLod(uA,u,0.).rgb);}
float lz(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
void main(){vec2 u=vU;vec3 c=tA(u);
 if(uDof>0.){float z=lz(textureLod(uDp,u,0.).r);float co=clamp((abs(z-uFoc.x)-uFoc.y)/uFoc.z,0.,1.)*uDof;if(co>.02){vec3 s=c;float w=1.;float rot=ign(gl_FragCoord.xy)*6.2832;for(int i=0;i<22;i++){float a=float(i)*2.39996+rot,r=sqrt((float(i)+.5)/22.)*co*uFoc.w;vec2 q=u+vec2(cos(a),sin(a)*uPx.y/uPx.x)*r;float z2=lz(textureLod(uDp,q,0.).r);float c2=clamp((abs(z2-uFoc.x)-uFoc.y)/uFoc.z,0.,1.);float k=z2>z-.1?1.:c2;vec3 t=min(tA(q),vec3(24.));k*=1.+dot(t,vec3(.25));s+=t*k;w+=k;}c=s/w;}}
 else{vec3 n=(tA(u+vec2(uPx.x,0.))+tA(u-vec2(uPx.x,0.))+tA(u+vec2(0.,uPx.y))+tA(u-vec2(0.,uPx.y)))*.25;vec3 q=c/(1.+c),w=n/(1.+n);q=clamp(q+(q-w)*.30,0.,.995);c=q/(1.-q);}
 c=mix(c,texture(uB,u).rgb,uBl);vec2 d=u-.5;c*=1.-dot(d,d)*uVig;c=c*uTn+uLift*.01;c=agx(c*texelFetch(uE,ivec2(0),0).r*uEx);c.r+=uHurt*dot(d,d)*1.2;c+=(ign(gl_FragCoord.xy+fract(uT)*61.)-.5)*uGr;o=vec4(c*uFade,1.);}`;
// частицы: искры, снег, дождь, пыль, пар
SH.partVS=`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aS;uniform mat4 uVP;uniform vec3 uRt,uUp,uCam;out vec2 vQ;out vec4 vC;out vec3 vW;void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;vec3 up=uUp,rt=uRt;float h=aP.w;if(aS.w>0.){up=normalize(aS.xyz+1e-5);rt=normalize(cross(up,uCam-aP.xyz));h=aS.w;}vQ=q;vC=aC;vW=aP.xyz+rt*q.x*aP.w+up*q.y*h;gl_Position=uVP*vec4(vW,1.);}`;
SH.partFS=`in vec2 vQ;in vec4 vC;in vec3 vW;out vec4 o;void main(){float a=smoothstep(1.,.0,length(vQ));o=vec4(enc(vC.rgb*a*abs(vC.a)),vC.a>0.?a*vC.a:0.);}`;
// пятна контакта, следы, царапины, лужи: прямоугольники на поверхностях
SH.decVS=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aC;uniform mat4 uVP;out vec2 vU;out vec4 vC;out vec3 vW;void main(){vU=aU;vC=aC;vW=aP;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=.0006*gl_Position.w;}`;
SH.decFS=`in vec2 vU;in vec4 vC;in vec3 vW;out vec4 o;uniform vec4 uClip;void main(){if(dot(uClip.xyz,vW)<uClip.w)discard;float k=floor(vU.x);vec2 q=vec2(fract(vU.x),vU.y)*2.-1.;float a=0.;
 if(k<.5){float r=length(q);a=smoothstep(1.,.15,r);a*=a;}
 else if(k<1.5){float s=0.;for(int i=0;i<4;i++){float x=(float(i)-1.5)*.42+q.y*.10*sin(float(i)*2.3);float w=.07*(1.-q.y*q.y*.8);s=max(s,smoothstep(w,w*.35,abs(q.x-x)));}a=s*smoothstep(1.,.8,abs(q.y));}
 else if(k<2.5){float d=length((q-vec2(0.,-.25))*vec2(1.,1.15))/.46;a=smoothstep(1.,.8,d);for(int i=0;i<4;i++){float t=(float(i)-1.5)*.52;vec2 c=vec2(sin(t)*.72,-.20+cos(t)*.80);a=max(a,smoothstep(1.,.75,length(q-c)/.19));}}
 else if(k>3.5){float e=smoothstep(1.,.93,abs(q.x))*step(abs(q.y),1.);a=e*(.93+.07*sin(q.y*3.1+vW.x*31.+vW.z*23.));}
 else{float n=0.;float an=atan(q.y,q.x);n=.72+.14*sin(an*3.+vC.r*40.)+.08*sin(an*7.+vC.g*50.);a=smoothstep(n,n-.12,length(q));}
 o=vec4(vC.rgb*a*vC.a,a*vC.a);}`;
// световые столбы и ореолы
SH.shaftVS=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;layout(location=2)in vec3 aN;uniform mat4 uVP;out vec4 vC;out vec3 vN,vW;void main(){vC=aC;vN=aN;vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
SH.shaftFS=`in vec4 vC;in vec3 vN,vW;out vec4 o;uniform vec3 uCam;uniform float uTime;void main(){vec3 V=normalize(uCam-vW);float f=abs(dot(normalize(vN),V));float n=.75+.25*sin(vW.x*5.+uTime*.3+sin(vW.y*4.-uTime*.2)*1.5);o=vec4(enc(vC.rgb*vC.a*f*f*n),0.);}`;
SH.skyVS=`out vec2 vQ;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;vQ=p;gl_Position=vec4(p,.99999,1.);}`;
SH.skyFS=`in vec2 vQ;out vec4 o;uniform mat4 uIV;uniform sampler2D uSky;uniform float uI;uniform vec4 uFog;void main(){vec4 a=uIV*vec4(vQ,-1.,1.),b=uIV*vec4(vQ,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);vec2 u=vec2(atan(d.z,d.x)/(2.*PI)+.5,clamp((PI/3.-asin(clamp(d.y,-1.,1.)))/(PI/2.),.002,.998));vec3 c=textureLod(uSky,u,0.).rgb;c=c*c*uI;float h=smoothstep(.30,-.02,d.y)*uFog.w;o=vec4(enc(mix(c,uFog.rgb,clamp(h,0.,.95))),1.);}`;
SH.copy=`in vec2 vU;out vec4 o;uniform sampler2D uA;void main(){o=texture(uA,vU);}`;
