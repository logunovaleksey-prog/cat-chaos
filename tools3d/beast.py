# Звери: форма из полей расстояний -> сетка -> кости -> шерсть. python3 beast.py [cat|dog|rat|pigeon ...]
import numpy as np, json, base64, zlib, sys, os
from skimage.measure import marching_cubes
OUT=os.environ.get('OUT','/home/claude/cat-chaos/data3d')
A=lambda *a:np.array(a,np.float64)
ln=lambda v:np.sqrt((v*v).sum(-1))
nz=lambda v:v/np.maximum(ln(v),1e-9)[...,None]
cl=np.clip
def ss(a,b,x):
    t=cl((x-a)/(b-a),0,1); return t*t*(3-2*t)
mix=lambda a,b,t:a+(b-a)*t
def rotm(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return A([cy,0,sy],[0,1,0],[-sy,0,cy])@A([1,0,0],[0,cx,-sx],[0,sx,cx])@A([cz,-sz,0],[sz,cz,0],[0,0,1])
# ---- примитивы ----
def el(c,r,rot=(0,0,0)):
    c=A(*c); r=A(*r); R=rotm(*rot)
    def f(p):
        q=(p-c)@R; k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
    return f
def rc(a,b,ra,rb,sx=1.,sy=1.):
    a=A(*a); b=A(*b); s=A(sx,sy,1.)
    def f(p):
        P=(p-a)/s+a; ba=b-a; l2=(ba*ba).sum(); h=cl(((P-a)@ba)/l2,0,1); q=P-(a+h[...,None]*ba); return ln(q)-(ra+(rb-ra)*h)
    return f
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def sym(f): return lambda p:np.minimum(f(p),f(p*A(-1,1,1)))
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
# ---- шум по точкам ----
def vn(p,f,seed=0):
    q=p*f+seed*7.31; i=np.floor(q).astype(np.int64); t=q-i; t=t*t*(3-2*t); r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=(i[...,0]+a)*374761393+(i[...,1]+b)*668265263+(i[...,2]+c)*2147483647+seed*1274126177; h=(h^(h>>13))*1274126177; h=((h^(h>>16))&0xffffff)/0xffffff
                r=r+h*(t[...,0] if a else 1-t[...,0])*(t[...,1] if b else 1-t[...,1])*(t[...,2] if c else 1-t[...,2])
    return r
fbm=lambda p,f,s=0:(vn(p,f,s)*.55+vn(p,f*2.1,s+1)*.3+vn(p,f*4.3,s+2)*.15)
def axis(*seg):
    # участки (от, до, шаг) со сглаженным шагом
    lo,hi=seg[0][0],seg[-1][1]; xs=np.linspace(lo,hi,4000); st=np.zeros_like(xs)
    for a,b,s in seg: st[(xs>=a)&(xs<=b)]=s
    k=np.hanning(161); k/=k.sum(); st=np.convolve(np.pad(st,80,mode='edge'),k,'valid'); cum=np.concatenate([[0],np.cumsum((xs[1]-xs[0])/((st[1:]+st[:-1])/2))]); n=int(np.ceil(cum[-1])); return np.interp(np.linspace(0,cum[-1],n+1),cum,xs)
def grad(f,p,e=.0006):
    g=np.stack([f(p+A(e,0,0))-f(p-A(e,0,0)),f(p+A(0,e,0))-f(p-A(0,e,0)),f(p+A(0,0,e))-f(p-A(0,0,e))],-1); return nz(g)
def mesh(f,X,Y,Z,relax=8):
    g=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1); D=np.empty(g.shape[:3])
    for i in range(len(X)): D[i]=f(g[i])
    v,t,_,_=marching_cubes(D,0.); v=np.stack([np.interp(v[:,k],np.arange(len(a)),a) for k,a in enumerate((X,Y,Z))],-1)
    # ориентация наружу
    n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); gd=grad(f,v[t].mean(1)); 
    if (n*gd).sum(-1).mean()<0: t=t[:,::-1]
    v,t=weld(v,t,1e-5); E=np.unique(np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0)
    def proj(v,k=2):
        for _ in range(k): v=v-(f(v)*.9)[:,None]*grad(f,v)
        return v
    v=proj(v)
    for _ in range(relax):
        s=np.zeros_like(v); c=np.zeros(len(v)); np.add.at(s,E[:,0],v[E[:,1]]); np.add.at(s,E[:,1],v[E[:,0]]); np.add.at(c,E[:,0],1); np.add.at(c,E[:,1],1); m=s/np.maximum(c,1)[:,None]-v; n=grad(f,v); m-=n*(m*n).sum(-1)[:,None]; v=proj(v+m*.55,1)
    # схлопнуть крошечные рёбра
    L=ln(v[E[:,0]]-v[E[:,1]]); par=np.arange(len(v)); med=np.median(L)
    def fd(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    used=np.zeros(len(v),bool)
    for k in np.argsort(L):
        if L[k]>med*.38: break
        a,b=E[k]
        if used[a] or used[b]: continue
        par[b]=a; used[a]=used[b]=True
    mp=np.array([fd(i) for i in range(len(v))]); t=mp[t]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]; u,inv=np.unique(t,return_inverse=True); v=proj(v[u]); t=inv.reshape(-1,3); return v,t.astype(np.int64),grad(f,v)
def weld(v,t,e):
    k=np.round(v/e).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); t=inv.reshape(-1)[t]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]; return v[i],t
def segd(p,a,b):
    a=A(*a); b=A(*b); ba=b-a; h=cl(((p-a)@ba)/(ba*ba).sum(),0,1); return ln(p-(a+h[...,None]*ba)),h
class Beast:
    def __init__(s,name,bones):
        s.name=name; s.bn=[b[0] for b in bones]; s.par=[(s.bn.index(b[1]) if b[1] else -1) for b in bones]; s.pos=np.array([b[2] for b in bones],float); s.P=[]; s.T=[]; s.nv=0; s.meta={}
    def b(s,n): return s.bn.index(n)
    def add(s,v,t,n,W,dir_,len_,col,part):
        # W: веса (n,кости); dir_: направление укладки; len_: длина в метрах; col: словарь окрас->(n,3) sRGB; part: 0 шерсть, 1 кожа
        d=dir_-n*(dir_*n).sum(-1)[:,None]; d=nz(d); part=np.broadcast_to(part,(len(v),)).copy(); len_=np.broadcast_to(len_,(len(v),)).copy(); s.P.append((v,n,W,d,len_,{k:np.broadcast_to(c,(len(v),3)).copy() for k,c in col.items()},part)); s.T.append(t+s.nv); s.nv+=len(v)
    def done(s,extra=None):
        cat=lambda i:np.concatenate([p[i] for p in s.P]); v,n,W,d,L,part=cat(0),cat(1),cat(2),cat(3),cat(4),cat(6); T=np.concatenate(s.T); fur=((part[T]==0)&(L[T]>.0004)).any(1); T=np.concatenate([T[fur],T[~fur]]); nf=int(fur.sum())*3
        ix=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ix,1); w/=np.maximum(w.sum(1,keepdims=True),1e-9); wq=np.round(w*255).astype(int); wq[:,0]+=255-wq.sum(1); lo=v.min(0); hi=v.max(0); sc=(hi-lo).max()/65534; of=(hi+lo)/2
        buf=[]; off=[]
        def put(a): off.append([sum(len(b) for b in buf),a.nbytes]); buf.append(a.tobytes())
        put(np.round((v-of)/sc).astype('<i2')); put(np.round(cl(n,-1,1)*127).astype('i1')); put(np.round(cl(d,-1,1)*127).astype('i1')); put(np.round(cl(L/.03)*255 if False else np.clip(L/.03,0,1)*255).astype('u1')); put(ix.astype('u1')); put(wq.astype('u1')); put(np.where(part>0,1,0).astype('u1'))
        coats=list(s.P[0][5].keys())
        for c in coats: put(np.round(np.sqrt(np.clip(lin(np.concatenate([p[5][c] for p in s.P])),0,1))*255).astype('u1'))
        put(T.reshape(-1).astype('<u2' if len(v)<65536 else '<u4')); raw=b''.join(buf); z=zlib.compressobj(9,zlib.DEFLATED,-15); zz=z.compress(raw)+z.flush()
        m=dict(nv=len(v),n=int(T.size),nf=nf,sc=float(sc),of=[round(float(x),6) for x in of],bones=s.bn,par=s.par,pos=[[round(float(x),5) for x in p] for p in s.pos],off=off,coats=coats,rn=len(raw),**s.meta,bin=base64.b64encode(zz).decode()); print(f'{s.name}: вершин {len(v)}, треугольников {T.size//3} (шерсть {nf//3}), костей {len(s.bn)}, {len(zz)//1024} КБ'); return m
lin=lambda c:np.where(c<=.04045,c/12.92,((np.maximum(c,.04045)+.055)/1.055)**2.4)
def smoothW(W,T,it=3,k=.5):
    E=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
    for _ in range(it):
        s=np.zeros_like(W); c=np.zeros(len(W)); np.add.at(s,E[:,0],W[E[:,1]]); np.add.at(s,E[:,1],W[E[:,0]]); np.add.at(c,E[:,0],1); np.add.at(c,E[:,1],1); W=W*(1-k)+s/np.maximum(c,1)[:,None]*k
    return W
# ---- простые добавки ----
def ball(c,r,n=10,m=7,rot=(0,0,0)):
    a=np.linspace(0,2*np.pi,n+1); b=np.linspace(0,np.pi,m+1); B,A_=np.meshgrid(b,a,indexing='ij'); u=np.stack([np.sin(B)*np.cos(A_),np.cos(B),np.sin(B)*np.sin(A_)],-1).reshape(-1,3); r=A(*r); R=rotm(*rot); v=(u*r)@R.T+A(*c); nn=nz(u/r)@R.T; t=[]
    for j in range(m):
        for i in range(n): a0=j*(n+1)+i; t+= [[a0,a0+1,a0+n+2],[a0,a0+n+2,a0+n+1]]
    return v,np.array(t),nn
def cone(a,b,r,n=6,bend=(0,0,0)):
    a=A(*a); b=A(*b); d=nz(b-a); x=nz(np.cross(d,A(0,0,1) if abs(d[2])<.9 else A(1,0,0))); y=np.cross(d,x); v=[]; nn=[]; ks=[0,.4,.75,1]
    for k in ks:
        for i in range(n+1): an=i/n*2*np.pi; o=x*np.cos(an)+y*np.sin(an); v.append(a+(b-a)*k+A(*bend)*k*k+o*r*(1-k)**.8); nn.append(o)
    t=[]
    for j in range(len(ks)-1):
        for i in range(n): p=j*(n+1)+i; t+=[[p,p+1,p+n+2],[p,p+n+2,p+n+1]]
    return np.array(v),np.array(t),np.array(nn)
def fixw(v,t,n):
    q=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); s=(q*n[t].mean(1)).sum(-1); t=t.copy(); t[s<0]=t[s<0][:,::-1]; return t
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'beasts_def.py')).read())
if __name__=='__main__':
    names=[a for a in sys.argv[1:]] or list(DEFS); p=OUT+'/beasts.json'; D=json.load(open(p)) if os.path.exists(p) else {}
    for n in names: D[n]=DEFS[n]()
    json.dump(D,open(p,'w'),separators=(',',':')); open(OUT+'/beasts.js','w').write('window.CAT3D=window.CAT3D||{L:{}};CAT3D.B='+json.dumps(D,separators=(',',':'))+';\n'); print('beasts.js',os.path.getsize(OUT+'/beasts.js')//1024,'КБ')
