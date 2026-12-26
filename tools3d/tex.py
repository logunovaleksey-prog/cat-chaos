# Генератор бесшовных материалов: цвет + нормаль + шероховатость. python3 tex.py <папка>
import numpy as np, cv2, sys, os, json
from scipy.spatial import cKDTree
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/w3d/tex'; ONLY=set(sys.argv[2:]); N=1024
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); U=(xx+.5)/N; V=(yy+.5)/N
def cl(a,lo=0.,hi=1.): return np.clip(a,lo,hi)
def ss(a,b,x): t=cl((x-a)/(b-a)); return t*t*(3-2*t)
def mix(a,b,t): return a+(b-a)*t
def col(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)
def noise(seed,k0=1,k1=N,beta=1.,ax=1.,ay=1.,n=N):
    "спектральный шум: бесшовный, среднее 0, разброс 1; ax,ay — растяжение вдоль осей"
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; fx=np.fft.rfftfreq(n)*n
    k=np.hypot(fx[None,:]*ax,f[:,None]*ay); a=np.where((k>=k0)&(k<=k1),np.maximum(k,1e-3)**(-beta),0)
    s=a*np.exp(2j*np.pi*r.random(a.shape)); g=np.fft.irfft2(s,(n,n)).astype(np.float32); g-=g.mean(); return g/(g.std()+1e-9)
def cells(seed,n,ax=1.,ay=1.):
    r=np.random.default_rng(seed); p=r.random((n,2)); P=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); q=np.stack([U.ravel()*ax,V.ravel()*ay],1)
    d,i=cKDTree(P*[ax,ay]).query(q,k=2,workers=-1); return d[:,0].reshape(N,N).astype(np.float32),d[:,1].reshape(N,N).astype(np.float32),(i[:,0]%n).reshape(N,N)
def hsh(i,s=0): i=np.asarray(i).astype(np.int64); v=np.sin(i*127.1+s*311.7+.5)*43758.5453; return (v-np.floor(v)).astype(np.float32)
def samp(t,u,v): return cv2.remap(t,((u%1)*N-.5).astype(np.float32),((v%1)*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def blur(a,s): p=int(s*4)+2; b=np.pad(a,((p,p),(p,p))+((0,0),)*(a.ndim-2),'wrap'); return cv2.GaussianBlur(b,(0,0),s)[p:-p,p:-p]
def C3(*c): return np.stack(c,-1)
def tone(c,k): return c*np.asarray(k)[...,None]
INFO={}
def save(name,alb,h,rough,su,sv=None,ao=.6):
    "alb 0..1 sRGB, h — высота в миллиметрах, su,sv — размер плитки в метрах"
    sv=sv or su; h=np.broadcast_to(h,(N,N)).astype(np.float32); rough=np.broadcast_to(rough,(N,N)).astype(np.float32)
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/(su*1000/N); dy=(np.roll(h,-1,0)-np.roll(h,1,0))/2/(sv*1000/N)
    l=np.sqrt(dx*dx+dy*dy+1); nx,ny=-dx/l,dy/l   # ось V вверх
    if ao:
        c=sum((h-blur(h,s))/(s*su*1000/N) for s in(3,9)); alb=tone(alb,cl(1+ao*np.minimum(c,.25*0+c*.3)*1.0,.45,1.12))
    a=(cl(alb)*255+.5).astype(np.uint8); b=(cl(C3(nx*.5+.5,ny*.5+.5,rough))*255+.5).astype(np.uint8)
    for sz in(1024,512):
        A=a if sz==N else cv2.resize(a,(sz,sz),interpolation=cv2.INTER_AREA); B=b if sz==N else cv2.resize(b,(sz,sz),interpolation=cv2.INTER_AREA)
        q=[cv2.IMWRITE_JPEG_QUALITY,84 if sz==1024 else 88]
        cv2.imwrite(f'{OUT}/{name}_a{sz}.jpg',A[...,::-1],q); cv2.imwrite(f'{OUT}/{name}_b{sz}.jpg',B[...,::-1],q+[cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    lin=np.where(alb<=.04045,alb/12.92,((cl(alb)+.055)/1.055)**2.4); INFO[name]=dict(su=su,sv=sv,avg=[float(v) for v in lin.reshape(-1,3).mean(0)],rough=float(rough.mean())); print(name,flush=True)
T={}
def tex(f): T[f.__name__]=f; return f
# ---------- дерево ----------
def grain(seed,rings=9,knots=0):
    "волокна вдоль V; возвращает (тон 0..1, мелкие волокна)"
    w=noise(seed,1,6,1.6,1,3.2)*.055+noise(seed+1,2,24,1.5,1,5)*.02; r=(U+w)*rings
    for k in range(knots):
        g=np.random.default_rng(seed*7+k); cx,cy=g.random(2); dx=(U-cx+.5)%1-.5; dy=((V-cy+.5)%1-.5)*.35; d=np.hypot(dx,dy); r=r+np.exp(-d*d*180)*2.4
    f=r-np.floor(r); t=ss(0,.72,f)*(1-ss(.86,1,f)); fib=noise(seed+2,30,512,.35,1,26); pores=noise(seed+3,60,512,.0,1,40)
    return t,fib,pores
@tex
def wood():   # нейтральный дуб, красится тоном
    t,f,p=grain(11,8,2); L=.86-.16*t*(.6+.4*ss(-1,1.5,noise(5,1,5,1.5)))+f*.022; pr=ss(1.1,2.2,p); L=L-pr*.17
    c=C3(L,L*(.955-.03*t),L*(.90-.07*t)); save('wood',c,-pr*.09+f*.012-t*.02,.44+pr*.25+f*.03,.42,1.25,.4)
def planks(kind,seed):
    G=[grain(seed+i*17,5+i%3,1 if i%2 else 0) for i in range(3)]; tt=np.stack([g[0] for g in G]); ff=np.stack([g[1] for g in G]); pp=np.stack([g[2] for g in G])
    return tt,ff,pp
def plank_col(T3,idn,al,ac,la,lw,seed,pal):
    tt,ff,pp=T3; k=(hsh(idn,1)*3).astype(int); u=(ac*lw/.42+hsh(idn,2)); v=(al*la/1.25+hsh(idn,3)); R=[np.zeros((N,N),np.float32) for _ in range(3)]
    for q in range(3):
        m=k==q
        for j,t in enumerate((tt,ff,pp)): R[j][m]=samp(t[q],u,v)[m]
    t,f,p=R; pr=ss(1.0,2.1,p); br=hsh(idn,4); ci=(hsh(idn,5)*len(pal)).astype(int); base=np.stack([col(c) for c in pal])[ci]
    L=(1-.20*t+f*.03-pr*.2)*(.86+.24*br); return tone(base,L),t,f,pr
@tex
def parquet(): # ёлочка
    n=6; per=2*n; x=U*per; y=V*per; i=np.floor(x).astype(int); j=np.floor(y).astype(int); fx=x-i; fy=y-j; t=(i-j)%per; hz=t<n
    al=np.where(hz,(t+fx)/n,((per-1-t)+fy)/n); ac=np.where(hz,fy,fx); i0=np.where(hz,(i-t)%per,i%per); j0=np.where(hz,j%per,(j-(per-1-t))%per); idn=i0*131+j0*17+hz*7919
    c,tn,f,pr=plank_col(planks(0,31),idn,al,ac,.48,.08,0,['#b98a58','#a97a4b','#c49a68','#9c6d41','#b38450','#c08f5b'])
    e=np.minimum(np.minimum(al,1-al)*n,np.minimum(ac,1-ac)); gap=1-ss(.0,.03,e); bev=1-ss(.0,.07,e); c=tone(c,1-gap*.72)
    tilt=(hsh(idn,8)-.5)*ac*.35; save('parquet',c,-bev*.55-pr*.05+f*.01+tilt,.34+pr*.22+hsh(idn,6)*.08+gap*.3+noise(3,2,20,1.2)*.02,.96,.96,.5)
@tex
def lam():  # длинные доски
    r=6; y=U*r; j=np.floor(y).astype(int); ac=y-j; off=hsh(j,9); x=(V+off)*1.0; i=np.floor(x*2).astype(int)%2; al=(x*2)%1; idn=j*31+i*977
    c,t,f,pr=plank_col(planks(0,77),idn,al,ac,.62,.15,0,['#a8937a','#b7a288','#9b866c','#c0ad95','#a58f72']); e=np.minimum(np.minimum(al,1-al)*4.1,np.minimum(ac,1-ac)); g=1-ss(0,.016,e)
    save('lam',tone(c,1-g*.6),-(1-ss(0,.03,e))*.5-pr*.05,.38+pr*.2+g*.3,.93,1.24,.5)
@tex
def deck():  # старые доски на улице, ящики
    r=5; y=U*r; j=np.floor(y).astype(int); ac=y-j; idn=j*31+5; al=V; c,t,f,pr=plank_col(planks(0,151),idn,al,ac,1.25,.12,0,['#8d8172','#7d7264','#998c7b','#85786a','#746a5e'])
    e=np.minimum(ac,1-ac); g=1-ss(0,.05,e); st=ss(.2,1.8,noise(9,1,30,1.3,1,3)); c=tone(c,(1-g*.75)*(1-.28*st)); cr=ss(1.6,2.6,noise(12,20,300,.4,1,22)); c=tone(c,1-cr*.5)
    save('deck',c,-(1-ss(0,.09,e))*2.2-cr*.9+f*.08-pr*.2+(hsh(idn,8)-.5)*1.4,.74+.1*st+f*.02,.62,1.25,.7)
# ---------- ткани ----------
def weave(k,s=1): # полотняное переплетение k×k нитей
    a=U*k*np.pi; b=V*k*np.pi; sx=np.abs(np.sin(a)); sy=np.abs(np.sin(b)); par=(np.floor(U*k)+np.floor(V*k))%2; h=np.where(par<.5,sx*(.55+.45*np.sqrt(np.maximum(1-(np.cos(b))**2,0))),sy*(.55+.45*np.sqrt(np.maximum(1-(np.cos(a))**2,0)))); return h,par
@tex
def linen():
    h,p=weave(96); th=np.where(p<.5,hsh(np.floor(U*96),1),hsh(np.floor(V*96),2)); L=.72+.22*h+(th-.5)*.10+noise(4,40,512,.2)*.02; save('linen',C3(L,L*.99,L*.97),h*.32+noise(6,2,12,1.)*.05,.88,.12,.12,.6)
@tex
def chenille(): # обивка дивана
    k=34; j=np.floor(U*k); ac=U*k-j; tw=(V*k*1.5+hsh(j,3)*5+ac*.9)%1; h=np.sin(ac*np.pi)**.7*(.7+.3*np.sin(tw*np.pi)); f=noise(8,80,512,.0); L=.62+.30*h+f*.035+noise(2,1,8,1.4)*.03; save('chenille',C3(L,L*.985,L*.97),h*1.0+f*.05,.93,.16,.16,.8)
@tex
def knit():
    k=14; m=22; u=U*k; v=V*m; i=np.floor(u); a=(u-i)*2-1; vv=(v-np.abs(a)*.95); s=vv-np.floor(vv); h=(1-np.abs(np.abs(a)-.5)*2)**.6*(1-(s*2-1)**2*.55); h=cl(h); fz=noise(5,60,512,.1); strand=.5+.5*np.sin((s*3.2+np.abs(a)*4)*np.pi*2); L=.55+.38*h+.05*strand*h+fz*.03
    save('knit',C3(L,L*.985,L*.97),h*3.0+strand*h*.25+fz*.08,.94,.16,.16,.9)
@tex
def velvet():
    f=noise(3,90,512,-.1); c=noise(14,1,12,1.5); L=.74+c*.05+f*.03; save('velvet',C3(L,L*.99,L*.985),f*.06+c*.1,.86,.4,.4,.2)
@tex
def pile():  # ковёр с ворсом
    d,d2,i=cells(21,5200); f=noise(9,120,512,-.2); h=ss(.013,.0,d)*(.6+.4*hsh(i,2)); L=.52+.42*h+f*.03; save('pile',C3(L,L*.99,L*.97),h*5+f*.2,.97,.42,.42,.9)
def rugpat(u,v):
    "персидский узор, u,v 0..1"
    W=col('#7a1f24'); B=col('#1f2c49'); G=col('#c9a25a'); E=col('#e7d8b8'); T=col('#3f6b66'); a=1.45; X=np.abs(u-.5)*2; Y=np.abs(v-.5)*2; dx=(1-X)*a; dy=(1-Y); e=np.minimum(dx,dy)
    c=np.broadcast_to(W,(N,N,3)).copy(); x=(u-.5)*2*a; y=(v-.5)*2; r=np.hypot(x,y*1.12); th=np.arctan2(y*1.12,x)
    def put(m,k): m=cl(m)[...,None]; c[:]=c*(1-m)+k*m
    def ln(d,w=.006): return 1-ss(w,w*1.8,np.abs(d))
    # поле: цветы
    g=6; gx=x*g; gy=y*g; ix=np.floor(gx); iy=np.floor(gy); qx=gx-ix-.5; qy=gy-iy-.5; q=np.hypot(qx,qy); qt=np.arctan2(qy,qx); pet=.27*(.72+.28*np.cos(qt*6)); put(1-ss(pet,pet+.03,q),E); put(1-ss(pet*.62,pet*.62+.03,q),T); put(1-ss(.06,.08,q),G)
    q2=np.abs(((gx)%1)-0)*1.0; vine=np.abs(np.sin(gx*np.pi)*.22-((gy+.5)%1-.5)); put((1-ss(.02,.045,vine))*.8,G)
    # медальон
    md=.52*(1+.10*np.cos(th*8)+.035*np.cos(th*16)); put(1-ss(md,md+.012,r),B); put(ln(r-md*.95),G); md2=md*.72; put(1-ss(md2,md2+.01,r),E); put(ln(r-md2*.94,.008),W); s=.5+.5*np.cos(th*16); put((1-ss(md2*.55,md2*.6,r))*1,W); pt=md2*(.55+.33*np.abs(np.cos(th*4))); put((1-ss(pt,pt+.012,r))*ss(md2*.2,md2*.3,r)*.9,T); put(1-ss(md2*.3,md2*.32,r),G); put(1-ss(md2*.2,md2*.22,r),B)
    # углы
    cr=np.hypot((1-X)*a,(1-Y)); 
    m=1-ss(.50,.512,cr*(1+.06*np.cos(np.arctan2(1-Y,(1-X)*a)*16))); put(m,B); put(ln(cr*(1+.06*np.cos(np.arctan2(1-Y,(1-X)*a)*16))-.49,.007),G)
    # кайма
    b=1-ss(.205,.210,e); put(b,B); along=np.where(dx<dy,y,x); k=9.; p=(along*k)%1-.5; ey=(e-.11)/.2*1.9; q=np.hypot(p,ey); qt=np.arctan2(ey,p); pt=.36*(.7+.3*np.cos(qt*8)); bb=(e<.19)&(e>.03); put((1-ss(pt,pt+.03,q))*bb,E); put((1-ss(pt*.6,pt*.6+.03,q))*bb,W); put((1-ss(.07,.09,q))*bb,G)
    p2=np.abs((along*k+.5)%1-.5); put((1-ss(.10,.13,p2+np.abs(ey)*.55))*bb,T)
    for d,w,k in((.200,.006,G),(.188,.004,E),(.030,.006,G),(.018,.010,W)): put(ln(e-d,w),k)
    return c
@tex
def rug():
    c=rugpat(U,V); k=230; h=np.abs(np.sin(U*k*np.pi))*np.abs(np.sin(V*k*1.45*np.pi)); f=noise(5,60,512,.0); ab=noise(8,1,40,1.1,1,3); c=tone(c,.80+.20*h+f*.04+ab*.045); save('rug',c,h*.8+f*.15,.95,2.6,1.8,.35)
@tex
def leather():
    d,d2,i=cells(5,2600); e=ss(0,.006,d2-d); d3,d4,_=cells(6,700); L=.72+.16*e+noise(3,1,10,1.3)*.03; save('leather',C3(L,L*.98,L*.96),e*.35+noise(4,1,14,1.4)*.15,.42+.18*(1-e),.24,.24,.6)
@tex
def card():  # картон
    c=.5+.5*np.sin(U*58*2*np.pi); f=noise(5,20,512,.3,1,5); s=ss(1.8,2.6,noise(9,40,400,.2)); L=.78+.022*c+f*.02-s*.09; save('card',tone(np.broadcast_to(col('#d3a873')/.78,(N,N,3)),L),c*.10+f*.02,.86,.4,.4,.2)
# ---------- стены ----------
@tex
def plaster():
    h=noise(2,3,60,1.0); f=noise(3,60,400,.4); L=.90+.012*h+f*.008; save('plaster',C3(L,L*.99,L*.972),h*.10+f*.035,.90,1.1,1.1,.25)
def damask(u,v):
    x=(u%1)*2-1; y=(v%1)*2-1; r=np.hypot(x*1.25,y*.86); t=np.arctan2(y*.86,x*1.25); p1=.56+.17*np.cos(t*6+np.pi)+.07*np.cos(t*12); m=1-ss(p1,p1+.03,r); p2=.36+.10*np.cos(t*6+np.pi); m=m*(1-(1-ss(p2,p2+.03,r)))+(1-ss(.25+.07*np.cos(t*6),.28+.07*np.cos(t*6),r)); st=(1-ss(.03,.05,np.abs(np.abs(x)-.05*np.sin(y*6))))*ss(.62,.7,r)*.9; return cl(np.maximum(m,st))
@tex
def damaskw():
    # дамаск: веер лепестков, завитки-аканты и стрельчатая сетка, рисунок со сдвигом на полраппорта
    S=2048; im=np.zeros((S,S),np.uint8); im2=im.copy(); cw,ch=S/4,S/2
    def petal(t,x,y,a,l,w,k=1.):
        q=np.linspace(0,1,26); r=w*np.sin(np.pi*q**.72)**.9; px=np.concatenate([q*l,(q*l)[::-1]]); py=np.concatenate([r,-r[::-1]]); c,s_=np.cos(a),np.sin(a)
        for sx in(1,-1):
            X=(x+px*c-py*s_)*sx; Y=y+px*s_+py*c
            for ox in range(-1,5):
                for oy in range(-1,3):
                    for h in(0,.5):
                        P=np.stack([(ox+h+X)*cw,(oy+h+Y*.62)*ch],1); cv2.fillPoly(t,[np.round(P*16).astype(np.int32)],int(255*k),cv2.LINE_AA,4)
    hp=np.pi/2
    for i,a in enumerate(np.linspace(0,1.95,6)): petal(im,0,.02,-hp+a,.36-.045*i+.02*(i%2),.050-.003*i); petal(im,.0+.36*np.sin(a)*(1.02-.12*i),.02-.36*np.cos(a)*(1.02-.12*i),-hp+a,.03,.012)
    for i,a in enumerate(np.linspace(0,1.7,4)): petal(im2,0,.02,-hp+a,.19-.02*i,.020)
    for t in np.linspace(0,1,15):
        a=-.2+t*4.6; r=.17*(1-t*.62); x=.17+r*np.cos(a+2.6); y=.23+r*np.sin(a+2.6)*1.0; petal(im,x,y,a+2.6+hp+.8,.075*(1-t*.5),.021*(1-t*.4)); petal(im,x,y,a+2.6+hp-.8,.055*(1-t*.5),.015*(1-t*.4)); petal(im,x,y,a+2.6+hp,.05,.011)
    for y,l,w in((.10,.30,.016),(.40,.12,.045),(.46,.10,.030)): petal(im,0,y,hp,l,w)
    petal(im2,0,.41,hp,.08,.018)
    for t in np.linspace(0,1,34):
        yy=-.60+t*1.61/1.0; x=.5*(.5-.5*np.cos(np.pi*np.clip((yy+.60)/.805,0,2)));dy=.05;x2=.5*(.5-.5*np.cos(np.pi*np.clip((yy+dy+.60)/.805,0,2))); a=np.arctan2(dy,x2-x); petal(im,x,yy,a,.062,.0095); petal(im,x,yy,a+.75,.052,.013); petal(im,x,yy,a-.75,.052,.013)
    m=cv2.resize(im,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255; m2=cv2.resize(im2,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255; m=m*(1-m2*.85)
    f=noise(3,40,512,.2); sat=.5+.5*np.sin((V+U*.12)*300*np.pi); ln=.5+.5*np.sin(V*420*np.pi); base=C3(*[np.full((N,N),c) for c in col('#d6cab2')]); g=C3(*[np.full((N,N),c) for c in col('#c2ae86')]); c=base*(1-m[...,None])+g*m[...,None]; c=tone(c,1+f*.012+ln*.022*(1-m)+sat*.03*m); save('damaskw',c,m*.18+ln*.03*(1-m)+sat*.015*m+f*.02,mix(.84,.40,m),1.05,1.05,.3)
@tex
def stripew():
    k=8; x=(U*k)%1; m=ss(.02,.05,x)*(1-ss(.50,.53,x)); l=(1-ss(.012,.02,np.abs(x-.56)))+(1-ss(.012,.02,np.abs(x-.97))); f=noise(3,40,512,.2,1,4); a=col('#8fa59b'); b=col('#a9bbb0'); g=col('#d9cda4'); c=a*(1-m[...,None])+b*m[...,None]; c=c*(1-cl(l)[...,None]*.7)+g*cl(l)[...,None]*.7; save('stripew',tone(c,1+f*.015),l*.12+f*.03+m*.05,.78-.2*cl(l),1.04,1.04,.3)
@tex
def kidsw():
    c=C3(*[np.full((N,N),v) for v in col('#8fb4c9')]); f=noise(3,40,512,.2); r=np.random.default_rng(4); H=np.zeros((N,N),np.float32)
    def put(m,k):
        nonlocal c,H; m=cl(m); c=c*(1-m[...,None])+col(k)*m[...,None]; H=np.maximum(H,m)
    for i in range(16):
        cx=(i%4+.5+((i//4)%2)*.5)/4; cy=(i//4+.5)/4; dx=((U-cx+.5)%1-.5)*4; dy=((V-cy+.5)%1-.5)*4
        if (i+i//4)%3==0:
            m=np.zeros((N,N),np.float32)
            for a,b,q in((0,0,.26),(.26,.05,.18),(-.26,.06,.17),(.1,-.13,.2)): m=np.maximum(m,1-ss(q,q+.02,np.hypot(dx-a,dy-b)))
            put(m*(dy<.16),'#eef4f6')
        elif (i+i//4)%3==1:
            t=np.arctan2(dy,dx)+.3; q=np.hypot(dx,dy); s=.13/np.cos(((t*5/np.pi/2)%1-.5)*np.pi*2/5*1.55); put(1-ss(s*.9,s*.9+.015,q),'#f3d987')
        else:
            q=np.hypot(dx,dy); put((1-ss(.2,.21,q))*ss(.17,.18,np.hypot(dx-.09,dy+.03)),'#f6ecd0')
    save('kidsw',tone(c,1+f*.012),H*.08+f*.03,.84-.1*H,1.6,1.6,.2)
@tex
def tilew():  # белая плитка «кабанчик»
    r=8; y=V*r; j=np.floor(y).astype(int); x=U*4+(j%2)*.5; i=np.floor(x).astype(int)%4; a=(x%1); b=y-j; idn=i*31+j*7; e=np.minimum(np.minimum(a,1-a)*2,np.minimum(b,1-b)); g=1-ss(.018,.034,e); bev=ss(.03,.13,e); n=noise(5,2,18,1.2); L=.93+(hsh(idn,1)-.5)*.045; c=C3(L,L*.995,L*.975); gr=col('#b9b2a6')*(1+noise(6,20,300,.4)[...,None]*.05); c=c*(1-g[...,None])+gr*g[...,None]
    save('tilew',c,bev*1.6-g*.6+n*.05*(1-g)+(hsh(idn,3)-.5)*a*.3,mix(.10,.85,g)+cl(n)*.02,.6,.6,.4)
@tex
def tilef():  # цементная плитка с узором
    k=4; x=U*k; y=V*k; i=np.floor(x); j=np.floor(y); a=(x-i)*2-1; b=(y-j)*2-1; r=np.hypot(a,b); t=np.arctan2(b,a); A=col('#e4ddcd'); B=col('#4f6470'); D=col('#b98d63'); c=np.broadcast_to(A,(N,N,3)).copy()
    def put(m,q): m=cl(m)[...,None]; c[:]=c*(1-m)+q*m
    p=.62*np.abs(np.cos(t*2))**.5; put(1-ss(p,p+.03,r),B); put(1-ss(.30,.33,r),A); p3=.24*np.abs(np.cos(t*4))**.4; put(1-ss(p3,p3+.03,r),D); q=np.hypot(np.abs(a)-1,np.abs(b)-1); put(1-ss(.52,.55,q),D); put(1-ss(.40,.43,q),A); put(1-ss(.27,.30,q),B); put(1-ss(.02,.04,np.abs(np.abs(a)+np.abs(b)-1.12)),B)
    e=np.minimum(1-np.abs(a),1-np.abs(b)); g=1-ss(.014,.026,e); w=noise(7,2,120,1.0); w2=ss(.6,2.2,noise(8,1,60,1.1)); c=tone(c,(1+w*.035)*(1-.10*w2)*(.95+.1*hsh(i*7+j*31,1))); c=c*(1-g[...,None])+col('#8d867a')*g[...,None]
    save('tilef',c,-(1-ss(.0,.05,e))*.9+w*.03,mix(.34,.9,g)+w2*.18+w*.02,.8,.8,.4)
@tex
def terrazzo():
    d,d2,i=cells(3,2600); d3,_,i3=cells(9,9000); c=np.broadcast_to(col('#cfc9be'),(N,N,3)).copy(); pal=np.stack([col(q) for q in('#8b857c','#efeae0','#6f6a66','#b39a7c','#d9b99a','#a6a29b')]); ch=(hsh(i,2)*6).astype(int); rad=.0045+.009*hsh(i,3); m=1-ss(rad,rad+.0012,d*(1+.25*np.sin(np.arctan2(V,U)*3))); c=c*(1-m[...,None])+pal[ch]*m[...,None]; r3=.002+.0025*hsh(i3,1); m3=(1-ss(r3,r3+.0008,d3))*(1-m); c=c*(1-m3[...,None])+pal[(hsh(i3,4)*6).astype(int)]*m3[...,None]; save('terrazzo',tone(c,1+noise(4,30,512,.2)*.012),noise(6,2,20,1.2)*.03,.20+m*.03,.7,.7,.1)
@tex
def marble():
    w=noise(3,1,30,1.5); w2=noise(4,1,30,1.5); v=np.abs(noise(8,1,16,1.35)+w*.25); vn=np.exp(-v*9); v2=np.exp(-np.abs(noise(9,2,40,1.25)+w2*.2)*16)*.6; L=.90-.03*cl(w2,-1,1); c=C3(L,L*.99,L*.98); k=cl(vn*.55+v2*.35)[...,None]; c=c*(1-k)+col('#8b8781')*k; save('marble',c,0,.13+cl(vn)*.08,1.2,1.2,0)
# ---------- металл, камень, улица ----------
@tex
def steel():
    f=noise(3,20,512,.25,1,60); s=ss(2.4,3.2,noise(5,60,500,.1,1,18)); L=.78+f*.025-s*.05; save('steel',C3(L*.99,L*.995,L),f*.012,.30+f*.035+s*.1,.5,.5,0)
@tex
def scratched():  # крашеный металл: сколы, ржавчина
    d=noise(3,3,200,1.05); e=noise(4,2,60,1.3); m=ss(1.45,1.75,d+e*.45); rim=ss(1.15,1.45,d+e*.45)-m; f=noise(6,60,512,.2); st=ss(.4,2,noise(12,1,40,1.2,3,.7)); L=.80+f*.012-st*.10; c=C3(L,L*.99,L*.975); ru=C3(*[np.full((N,N),v) for v in col('#6e4327')])*(1+noise(7,10,300,.7)[...,None]*.18); c=c*(1-m[...,None])+ru*m[...,None]; c=tone(c,1-rim*.18); save('scratched',c,-m*.35+f*.02+noise(9,1,8,1.4)*.25,.42+m*.42+st*.12+f*.03,.9,.9,.4)
@tex
def rust():
    a=noise(3,1,200,1.05); b=noise(4,20,512,.6); c1=col('#7a4a2b'); c2=col('#4a2f22'); c3=col('#a86a3c'); t=ss(-1.3,1.3,a)[...,None]; c=c2*(1-t)+c1*t; k=ss(.6,1.8,b+a*.4)[...,None]; c=c*(1-k)+c3*k; save('rust',tone(c,1+b*.07),a*.18+b*.12,.82+b*.03,.8,.8,.6)
@tex
def corrug():
    k=12; w=np.sin(U*k*2*np.pi); d=noise(3,3,200,1.0); e=noise(5,1,40,1.2,3,.6); m=ss(1.1,1.7,d*.7+e*.7); f=noise(6,60,512,.2); L=.74+f*.015-ss(0,2,e)*.12; c=C3(L*.97,L*.99,L); ru=col('#74482c')*(1+noise(7,10,300,.7)[...,None]*.2); c=c*(1-m[...,None])+ru*m[...,None]; save('corrug',c,w*9+m*.1,.44+m*.4+f*.03,.92,.92,.25)
@tex
def concrete():
    a=noise(3,1,40,1.3); b=noise(4,20,512,.7); p,_,i=cells(5,500); pit=(1-ss(.0015,.005,p))*(hsh(i,2)>.45); cr=np.exp(-np.abs(noise(9,1,30,1.35))*60)*ss(.3,1,noise(10,1,5,1.5)); L=.60+a*.035+b*.022-pit*.18-cr*.25; save('concrete',C3(L,L*.985,L*.955),a*.25+b*.10-pit*1.3-cr*1.2,.84+b*.03-ss(.5,2,a)*.1,1.5,1.5,.6)
@tex
def brick():
    r=14; y=V*r; j=np.floor(y).astype(int); x=U*4+(j%2)*.5; i=np.floor(x).astype(int)%4; wob=noise(5,4,60,1.0)*.012; a=(x%1); b=y-j; e=np.minimum(np.minimum(a,1-a)*3.4,np.minimum(b,1-b))+wob; idn=i*31+j*7; m=ss(.055,.12,e); pal=np.stack([col(q) for q in('#8a4534','#7a3b2e','#96513c','#6d3a30','#a05f48','#84493a')]); c=pal[(hsh(idn,1)*6).astype(int)]; f=noise(6,15,512,.6); g=noise(7,1,40,1.1); c=tone(c,(.92+.2*hsh(idn,2))*(1+f*.09+g*.05)); so=ss(1.0,2.4,noise(11,1,60,1.2)); c=c*(1-so[...,None]*.35)+col('#c9bfb2')*so[...,None]*.35; mo=col('#8f877b')*(1+noise(8,30,512,.4)[...,None]*.09); c=c*m[...,None]+mo*(1-m[...,None])
    save('brick',c,m*5.5+f*.45*m+noise(8,30,512,.4)*.3*(1-m)+(hsh(idn,3)-.5)*1.5*m,.86-m*.05+f*.02,1.0,1.05,.6)
@tex
def bitumen(): # мокрая рулонная кровля
    d,d2,i=cells(3,16000); g=(1-ss(.0,.0055,d))*(.4+.6*hsh(i,2)); L=.155+.16*g*(.6+.8*hsh(i,5)); a=noise(4,1,12,1.4); seam=np.minimum(np.abs(((U*1)%1)-.02),.5); s=1-ss(.004,.012,seam); c=C3(L,L*1.0,L*1.04); c=tone(c,1+a*.10-s*.4); pud=ss(.25,.75,a+noise(6,2,20,1.4)*.25); save('bitumen',tone(c,1-.45*pud),g*1.1*(1-pud)+a*1.2*(1-pud)-s*2,mix(.72,.045,pud)-(1-pud)*g*.05,1.9,1.9,.4)
@tex
def asphalt():
    d,d2,i=cells(3,12000); g=(1-ss(.002,.0062,d)); t=hsh(i,2); a=noise(4,1,14,1.3); L=.17+.13*g*t+noise(8,60,512,.0)*.012; c=C3(L*1.02,L,L*.98); cr=np.exp(-np.abs(noise(9,1,26,1.4))*70)*ss(.0,.8,noise(10,1,5,1.5)); pud=ss(.35,.9,a+noise(6,2,20,1.4)*.2); save('asphalt',tone(c,(1-.42*pud)*(1-cr*.5)),(g*1.4+a*.6)*(1-pud)-cr*2.4*(1-pud),mix(.80,.04,pud),1.7,1.7,.5)
@tex
def cobble(): # гранитная брусчатка рядами, снег в швах
    r=np.random.default_rng(17); R=10; su=1.2; wy=noise(21,1,7,1.6)*.006; wx=noise(22,1,9,1.6)*.005; y=((V+wy)%1)*R; j=np.minimum(np.floor(y).astype(int),R-1); b=(y-j-.5)/R; x=(U+wx)%1
    a=np.zeros((N,N),np.float32); hw=np.zeros((N,N),np.float32); idn=np.zeros((N,N),int)
    for k in range(R):
        w=r.uniform(.78,1.45,9); w/=w.sum(); e=np.concatenate([[0],np.cumsum(w)]); o=r.random(); q=(x+o)%1; m=j==k; c=np.clip(np.searchsorted(e,q[m],side='right')-1,0,8); a[m]=q[m]-(e[c]+e[c+1])/2; hw[m]=w[c]/2; idn[m]=k*17+c+1
    g=.0052/su; hx=hw-g*(1+.5*hsh(idn,7)); hy=.5/R-g*(1+.6*hsh(idn,8)); rr=.017/su*(1+.7*hsh(idn,9)); qx=np.abs(a)-(hx-rr); qy=np.abs(b)-(hy-rr); d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rr; e=-(d*su*1000)+noise(23,14,120,.9)*.9 # мм от края камня
    m=ss(0,1.6,e); dome=np.sqrt(cl(1-(1-cl(e/13))**2)); f=noise(5,10,400,.6); gr=noise(8,90,512,.1); t=hsh(idn,2)
    pal=np.stack([col(q) for q in('#8d8a88','#7b7a7c','#9a918a','#6d6e72','#87807c','#94867e')]); c=pal[(hsh(idn,1)*6).astype(int)]; c=tone(c,(.72+.42*t)*(1+f*.05+gr*.055)); fl=ss(1.5,2.1,gr); c=c*(1-fl[...,None]*.35)+col('#cfcac4')*fl[...,None]*.35
    low=noise(12,1,8,1.5); sn=ss(-.35,.75,low+noise(13,8,60,.8)*.35); jt=col('#3a3530')*(1+noise(30,30,512,.4)[...,None]*.18); jt=jt*(1-sn[...,None])+col('#dfe6ee')*(.93+noise(31,20,300,.5)[...,None]*.03)*sn[...,None]
    c=c*m[...,None]+jt*(1-m[...,None]); tilt=(a*(hsh(idn,3)-.5)+b*(hsh(idn,4)-.5))*su*1000*.07; h=m*(dome*7.5+tilt+(hsh(idn,5)-.5)*3.2+f*.28+gr*.10)+(1-m)*(sn*3.4+noise(31,20,300,.5)*.25)
    w=ss(-.2,1.2,noise(12,1,10,1.5)); save('cobble',c,h,mix(.60,.30,w)*m+(1-m)*mix(.85,.70,sn),su,su,.8)
@tex
def oldwall(): # облупленная штукатурка
    a=noise(3,1,60,1.25); m=ss(.95,1.05,a); f=noise(4,30,512,.4); p=noise(6,1,20,1.4); up=np.broadcast_to(col('#b9b7a3'),(N,N,3)); lo=np.broadcast_to(col('#8d8377'),(N,N,3)); st=ss(.2,2.,noise(12,1,40,1.2,4,.5)); c=tone(up,1+f*.015+p*.04-st*.16)*(1-m[...,None])+tone(lo,1+f*.07)*m[...,None]; rim=ss(.86,.95,a)-m; c=tone(c,1+cl(rim)*.06); save('oldwall',c,-m*2.2+f*.07*(1+3*m)+p*.3,.84+m*.08-st*.12,1.8,1.8,.6)
@tex
def snow():
    a=noise(3,1,40,1.5); b=noise(4,40,512,.2); sp=ss(2.7,3.4,noise(5,200,512,-.2)); L=.93+a*.012+b*.006; save('snow',C3(L*.985,L*.995,cl(L*1.012)),a*4+b*.25,.62-sp*.35,1.2,1.2,.25)
@tex
def bark():
    d,d2,i=cells(4,300,1,.35); e=ss(0,.03,d2-d); f=noise(5,20,512,.5,1,4); L=.30+.20*e+f*.03; save('bark',C3(L*1.1,L*.92,L*.75),e*4+f*.5,.92,.35,.5,.8)
@tex
def tarp():
    h,p=weave(64); w=noise(4,1,12,1.5); L=.80+.10*h+w*.02; save('tarp',C3(L,L,L*.99),h*.18+w*.5,.62,.2,.2,.4)
@tex
def soil():
    d,d2,i=cells(4,2400); h=1-ss(0,.018,d); L=.14+.16*h*hsh(i,2)+noise(3,20,512,.4)*.02; save('soil',C3(L*1.15,L*.92,L*.72),h*5,.95,.35,.35,.9)
@tex
def ice():
    d,d2,i=cells(4,420); e=ss(0,.012,d2-d); f=noise(5,10,200,.8); t=hsh(i,3); L=.80+.12*e+.05*t; save('ice',C3(L*.93,L*.98,cl(L*1.03)),e*5+(t-.5)*6+f*.3,.12+.12*(1-e),.4,.4,.5)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); p=f'{OUT}/info.json'; INFO=json.load(open(p)) if os.path.exists(p) else {}
    for k,f in T.items():
        if not ONLY or k in ONLY: f()
    json.dump(INFO,open(p,'w'))
