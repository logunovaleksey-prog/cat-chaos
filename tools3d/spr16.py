# Спрайты для версии «Сега»: уменьшение, палитра 9 бит, чёрный контур. python3 spr16.py [имена]
import cv2,json,sys,os,numpy as np
from PIL import Image
SRC='/home/claude/w3d';OUT='/home/claude/cat-chaos/assets/sprites16';os.makedirs(OUT,exist_ok=True)
MDL=np.array([0,36,73,109,146,182,219,255],np.float32)
PPM=84
CFG={'persik':dict(n=14,sat=1.32,gain=1.16),'barsik':dict(n=14,sat=1.22,gain=1.34),'stray':dict(n=13,sat=1.0,gain=1.22),'bublik':dict(n=14,sat=1.22,gain=1.12),'guard':dict(n=12,sat=1.1,gain=1.62),'rat':dict(n=9,sat=1.0,gain=1.7),'ratking':dict(n=13,sat=.62,gain=1.75,src='rat',ppm=500)}
INK=np.array([36,0,36],np.float32) # B,G,R
def snap(c):return MDL[np.abs(c[...,None]-MDL).argmin(-1)]
meta={}
for id in (sys.argv[1:] or list(CFG)):
    C=CFG[id];src=C.get('src',id);j=json.load(open(f'{SRC}/spr_{src}.json'));im=cv2.imread(f'{SRC}/spr_{src}.png',-1).astype(np.float32);ppm=C.get('ppm',PPM*(1.16 if id=='rat' else 1.0))
    k=ppm/j['ppm'];w,h,cols=j['w'],j['h'],j['cols'];N=max(a+b for a,b in j['a'].values())
    W=int(np.ceil(w*k))+4;H=int(np.ceil(h*k))+4;ax=round(j['ax']*k)+2;ay=round(j['ay']*k)+2;F=[]
    for i in range(N):
        r,c=divmod(i,cols);f=im[r*h:(r+1)*h,c*w:(c+1)*w];a=f[...,3:4]/255;p=np.dstack([f[...,:3]*a,a*255])
        # якорь попадает ровно в пиксель
        M=np.float32([[k,0,ax+.5-j['ax']*k-.5],[0,k,ay-j['ay']*k]]);s=4;Ms=M.copy();Ms*=s
        big=cv2.warpAffine(p,Ms,(W*s,H*s),flags=cv2.INTER_AREA if k*s<1 else cv2.INTER_LINEAR);q=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA)
        al=q[...,3:4]/255;rgb=q[...,:3]/np.maximum(al,1e-3);F.append((rgb,al[...,0]))
    R=np.stack([f[0] for f in F]);A=np.stack([f[1] for f in F]);R=np.clip(R*C['gain'],0,255)
    g=R.mean(-1,keepdims=True);R=np.clip(g+(R-g)*C['sat'],0,255)
    # местный контраст
    for i in range(N):
        b=cv2.GaussianBlur(R[i]*A[i][...,None],(0,0),1.0)/np.maximum(cv2.GaussianBlur(A[i],(0,0),1.0),.05)[...,None];R[i]=np.clip(R[i]+(R[i]-b)*.7,0,255)
    m=A>.46;P=R[m];Z=P[np.random.default_rng(1).choice(len(P),min(60000,len(P)),replace=False)].astype(np.float32)
    cv2.setRNGSeed(3);_,_,cen=cv2.kmeans(Z,C['n'],None,(3,60,.3),4,cv2.KMEANS_PP_CENTERS);cen=np.unique(snap(cen),axis=0)
    lab=np.array([.55,1.0,.8],np.float32);D=((R[...,None,:]-cen)*lab);idx=(D*D).sum(-1).argmin(-1);out=cen[idx]
    rows=int(np.ceil(N/cols));sh=np.zeros((rows*H,cols*W,4),np.uint8)
    for i in range(N):
        mk=m[i].copy()
        # убираем одиночные пиксели
        nb=cv2.filter2D(mk.astype(np.uint8),-1,np.ones((3,3),np.uint8),borderType=cv2.BORDER_CONSTANT);mk&=nb>2
        o=cv2.dilate(mk.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3)))>0
        f=np.zeros((H,W,4),np.uint8);f[o]=[*INK,255];f[mk,:3]=out[i][mk];f[mk,3]=255
        r,c=divmod(i,cols);sh[r*H:(r+1)*H,c*W:(c+1)*W]=f
    Image.fromarray(cv2.cvtColor(sh,cv2.COLOR_BGRA2RGBA)).quantize(64,method=Image.FASTOCTREE,dither=0).save(f'{OUT}/{id}.png',optimize=False)
    meta[id]=dict(w=W,h=H,ax=ax,ay=ay,cols=cols,a=j['a'])
    if id=='ratking':
        hd=[]
        for i in range(N):
            ys,xs=np.where(m[i][:,ax+10:]);t=ys.min();q=xs[ys<=t+3].mean();hd.append([int(round(q+10)),int(t-ay)])
        meta[id]['hd']=hd
    print(id,W,H,len(cen),'цветов',os.path.getsize(f'{OUT}/{id}.png')>>10,'К')
p=f'{OUT}/sprites16.js'
if os.path.exists(p) and sys.argv[1:]:
    old=json.loads(open(p).read().split('=',1)[1].rstrip(';\n'));old.update(meta);meta=old
open(p,'w').write('window.SPR16='+json.dumps(meta,separators=(',',':'))+';\n')
