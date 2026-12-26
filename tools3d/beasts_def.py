# Описания зверей. Метры; +z вперёд, +y вверх
def grp(*f):
    def g(p,k=.02):
        d=f[0](p)
        for q in f[1:]: d=smin(d,q(p),k)
        return d
    return g
def feline(K):
    """Кот. K — поправки пропорций."""
    dog=K.get('kind')=='dog'; rat=K.get('kind')=='rat'; E0=A(*K.get('E0',(.0178,.3112,.2338))); ER=K.get('ER',.0102); HO=A(0,-.013,-.019); ho=lambda a:tuple(np.array(a)+HO); hs=K.get('hs',1.05); PV=A(0,.299,.186)
    B=[('hips','',(0,.222,-.112)),('sp1','hips',(0,.231,-.050)),('sp2','sp1',(0,.231,.012)),('chest','sp2',(0,.226,.072)),('nk1','chest',(0,.234,.118)),('nk2','nk1',(0,.260,.144)),('head','nk2',ho((0,.299,.186))),('jaw','head',ho((PV+(A(0,.2965,.2130)-PV)*hs)))]
    for s,x in(('L',1),('R',-1)):
        B+=[(n_+s,'head',ho(PV+(A(x*q[0],q[1],q[2])-PV)*hs)) for n_,q in(('ear',(.0245,.3345,.2030)),('lu',tuple(E0)),('ll',tuple(E0)))]
        B+=[('sc'+s,'chest',(x*.026,.236,.082)),('ua'+s,'sc'+s,(x*.034,.170,.120)),('fa'+s,'ua'+s,(x*.036,.124,.076)),('pw'+s,'fa'+s,(x*.034,.040,.086)),('th'+s,'hips',(x*.030,.196,-.108)),('sh'+s,'th'+s,(x*.036,.130,-.068)),('mt'+s,'sh'+s,(x*.034,.070,-.142)),('tp'+s,'mt'+s,(x*.033,.018,-.116))]
    tz=[-.150-(.0290 if dog else .046 if rat else .0420)*i for i in range(8)]; B+=[('t%d'%i,'hips' if i==0 else 't%d'%(i-1),(0,.228,tz[i])) for i in range(7)]
    S=Beast(K.get('kind','cat'),B)
    torso=grp(el((0,.193,.052),(.0470,.057,.088),(-.12,0,0)),el((0,.186,.108),(.0370,.046,.036)),el((0,.198,-.036),(.0455,.0500,.080),(.05,0,0)),el((0,.205,-.102),(.0450,.0460,.055)),rc((0,.230,-.13),(0,.232,.085),.0215,.024))
    neck=grp(rc((0,.206,.100),tuple(A(0,.292,.186)+HO),.0455,.0345))
    sk=lambda s:lambda p:s(p*A(-1,1,1))
    cran=[el((0,.3165,.2115),(.0322,.0288,.0350)),sym(el((.0190,.2985,.2175),(.0168,.0175,.0210))),el((0,.2962,.2380),(.0158,.0118,.0190)),sym(el((.0066,.2922,.2520),(.0080,.0068,.0084))),rc((0,.3150,.2335),(0,.3040,.2560),.0108,.0052),sym(el((.0158,.3236,.2290),(.0110,.0066,.0110),(0,.3,.25)))]
    if dog: cran=[el((0,.3185,.2080),(.0310,.0280,.0345)),sym(el((.0175,.3000,.2130),(.0165,.0190,.0230))),rc((0,.3040,.2340),(0,.2985,.2800),.0175,.0112),sym(el((.0080,.2920,.2700),(.0082,.0088,.0165))),sym(el((.0150,.3262,.2260),(.0115,.0075,.0115),(0,.3,.2)))]
    if rat: cran=[el((0,.3110,.2080),(.0270,.0240,.0350)),sym(el((.0140,.2990,.2160),(.0140,.0160,.0220))),rc((0,.3040,.2300),(0,.2975,.2690),.0170,.0050),sym(el((.0050,.2925,.2600),(.0055,.0050,.0090)))]
    nose_=grp(el((0,.3055,.2895),(.0078,.0052,.0058)),el((0,.3010,.2905),(.0045,.0045,.0045))) if dog else grp(el((0,.2985,.2735),(.0040,.0034,.0036)),el((0,.2970,.2730),(.0020,.0024,.0024))) if rat else grp(el((0,.3020,.2592),(.0056,.0030,.0036)),el((0,.2990,.2598),(.0028,.0032,.0030)))
    nose=lambda p:nose_(p,.002)
    MC=(0,.2832,.2580) if dog else (0,.2860,.2500) if rat else (0,.2822,.2370); MR=(.0112,.0042,.0270) if dog else (.0060,.0030,.0150) if rat else (.0110,.0040,.0165)
    HL=lambda q:(q-HO-PV)/hs+PV; HW=lambda q:(q-PV)*hs+PV+HO
    def head(p): return headL((p-HO-PV)/hs+PV)*hs
    def headL(p):
        d=grp(*cran)(p,.011); d=smin(d,nose(p),.003); q=p*A(1,1,1); q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1); d=smax(d,-el(tuple(E0),(ER*.96,ER*.88,ER*.96),(0,0,.20))(q),.0045); d=smax(d,-el(MC,MR)(p),.002); return d
    def leg(f): return sym(f)
    scap=leg(grp(el((.0285,.200,.098),(.0150,.043,.029),(.25,0,-.08))))
    fore=leg(grp(rc((.034,.170,.120),(.036,.124,.078),.0195,.0148),rc((.036,.124,.077),(.034,.042,.086),.0140,.0088),el((.034,.0360,.0870),(.0098,.0110,.0098))))
    fpaw=leg(lambda p:grp(el((.034,.0142,.0985),(.0128,.0118,.0190)),*[el((.034+dx,.0092,.1115-abs(dx)*.28),(.0050,.0074,.0098),(0,dx*9,0)) for dx in(-.0118,-.0042,.0042,.0118)])(p,.0035))
    thigh=leg(grp(rc((.027,.196,-.106),(.036,.132,-.072),.0340,.0200,.82),el((.030,.170,-.112),(.0200,.036,.030))))
    shin=leg(grp(rc((.036,.131,-.070),(.034,.071,-.140),.0165,.0082),rc((.035,.122,-.090),(.034,.076,-.143),.0130,.0060)))
    meta=leg(grp(rc((.034,.071,-.141),(.033,.020,-.118),.0084,.0086)))
    hpaw=leg(lambda p:grp(el((.033,.0136,-.106),(.0118,.0112,.0190)),*[el((.033+dx,.0088,-.0925-abs(dx)*.28),(.0047,.0070,.0092),(0,dx*9,0)) for dx in(-.0110,-.0038,.0038,.0110)])(p,.0035))
    tail=rc((0,.228,-.138),(0,.228,-.340),.0115,.0050) if dog else rc((0,.222,-.138),(0,.228,-.470),.0095,.0026) if rat else rc((0,.228,-.138),(0,.228,-.442),.0098,.0058)
    G=dict(torso=torso,neck=neck,head=head,scap=scap,fore=fore,fpaw=fpaw,thigh=thigh,shin=shin,meta=meta,hpaw=hpaw,tail=tail)
    def body(p):
        d=smin(torso(p),neck(p),.036); d=smin(d,scap(p),.020); d=smin(d,fore(p),.013); d=smin(d,fpaw(p),.008); d=smin(d,thigh(p),.024); d=smin(d,shin(p),.012); d=smin(d,meta(p),.008); d=smin(d,hpaw(p),.008); d=smin(d,tail(p),.020); return smin(d,head(p),.016)
    q0=K.get('q',1.); AX=lambda *g_:axis(*[(a_,b_,c_*q0) for a_,b_,c_ in g_])
    X=AX((-.066,-.010,.0044),(-.010,.010,.0018),(.010,.066,.0044)); X=(X-X[::-1])/2
    Y=AX((-.004,.028,.0036),(.028,.248,.0062),(.248,.266,.0036),(.266,.294,.0018),(.294,.312,.0026),(.312,.345,.0036)); Z=AX((-.456,-.16,.0088),(-.16,-.088,.0050),(-.088,.088,.0066),(.088,.124,.0040),(.124,.17,.0055),(.17,.206,.0036),(.206,.232,.0026),(.232,.292 if dog else .275 if rat else .262,.0018))
    v,t,n=mesh(body,X,Y,Z); N=len(v); nb=len(S.bn); W=np.zeros((N,nb)); I=S.b
    # --- веса: доли частей, внутри части — вдоль цепочки ---
    d={k:np.maximum(f(v),0) for k,f in G.items()}; kk=dict(torso=.011,neck=.011,head=.006,scap=.010,fore=.0045,fpaw=.0045,thigh=.0080,shin=.0045,meta=.0040,hpaw=.0040,tail=.0060); g={k:np.exp(-d[k]/kk[k]) for k in d}; g['head']*=ss(.146,.170,v[:,2]+(v[:,1]-.267)*.35); g['neck']*=ss(.050,.100,v[:,2]); s=sum(g.values()); g={k:x/s for k,x in g.items()}
    def chain(w,ks,ps,b=.010):
        D=np.stack([segd(v,ps[i],ps[i+1])[0] for i in range(len(ks))],1); q=np.exp(-(D-D.min(1,keepdims=True))/b); q/=q.sum(1,keepdims=True)
        for i,k in enumerate(ks): W[:,I(k)]+=w*q[:,i]
    zz=v[:,2]; J=[-.085,-.022,.040]; w1,w2,w3=[ss(j-.034,j+.034,zz) for j in J]
    for k,x in(('hips',1-w1),('sp1',w1*(1-w2)),('sp2',w1*w2*(1-w3)),('chest',w1*w2*w3)): W[:,I(k)]+=g['torso']*x
    ax=nz(HO+A(0,.299,.186)-A(0,.224,.092)); u=(v-A(0,.224,.092))@ax; a1=ss(.004,.046,u); a2=ss(.040,.080,u)
    for k,x in(('chest',1-a1),('nk1',a1*(1-a2)),('nk2',a2)): W[:,I(k)]+=g['neck']*x
    W[:,I('head')]+=g['head']
    for s,x in(('L',1),('R',-1)):
        m=ss(-.004,.004,v[:,0]*x); M=lambda q:(q[0]*x,q[1],q[2])
        W[:,I('sc'+s)]+=g['scap']*m*.85; W[:,I('chest')]+=g['scap']*m*.15
        chain(g['fore']*m,['ua'+s,'fa'+s,'pw'+s],[M((.034,.170,.120)),M((.036,.124,.077)),M((.034,.042,.086)),M((.034,.030,.090))],.0055); W[:,I('pw'+s)]+=g['fpaw']*m
        chain(g['thigh']*m,['th'+s,'sh'+s],[M((.030,.200,-.108)),M((.036,.131,-.070)),M((.034,.071,-.141))],.009); chain(g['shin']*m,['th'+s,'sh'+s,'mt'+s],[M((.030,.196,-.108)),M((.036,.131,-.070)),M((.034,.071,-.141)),M((.033,.020,-.118))],.0055)
        chain(g['meta']*m,['sh'+s,'mt'+s,'tp'+s],[M((.036,.131,-.070)),M((.034,.071,-.141)),M((.033,.020,-.118)),M((.033,.012,-.09))],.005); chain(g['hpaw']*m,['mt'+s,'tp'+s],[M((.034,.071,-.141)),M((.033,.022,-.117)),M((.033,.012,-.090))],.005)
    tp=[(0,.228,z) for z in tz]; chain(g['tail'],['t%d'%i for i in range(7)],tp,.012)
    W/=W.sum(1,keepdims=True); W=smoothW(W,t,3); W=np.maximum(W,0); W/=W.sum(1,keepdims=True)
    # --- укладка и длина шерсти ---
    side=np.abs(v[:,0])/.05; o=lambda *a:np.broadcast_to(A(*a),(N,3))
    dT=o(0,-.35,-1)+np.stack([v[:,0]*4,-side*.5,0*side],1); dN=-ax+A(0,-.35,0)*0+o(0,-.25,-.25); hv=HL(v)-A(0,.297,.268); dH=nz(hv)*A(1,.8,1)+A(0,0,-.35); dL=o(0,-1,-.16); dSh=nz(A(.034,.071,-.141)-A(.036,.131,-.070))+o(0,0,-.1); dP=o(0,-.25,1); dTa=o(0,-.06,-1)+np.stack([v[:,0]*10,(v[:,1]-.228)*10,0*side],1); front=ss(.095,.125,zz)*ss(.25,.20,v[:,1]); dT=dT*(1-front)[:,None]+A(0,-1,-.2)*front[:,None]
    F=g['torso'][:,None]*dT+g['neck'][:,None]*dN+g['head'][:,None]*dH+(g['scap']+g['fore']+g['thigh']+g['meta'])[:,None]*dL+g['shin'][:,None]*dSh+(g['fpaw']+g['hpaw'])[:,None]*dP+g['tail'][:,None]*dTa
    vh=HL(v); nd=ln(vh-A(0,.297,.262)); up=n[:,1]; bel=ss(.1,-.7,up)
    lT=.0140+.0060*bel+.005*front; lN=.0175-.004*ss(.0,.8,up)+.004*ss(.2,-.6,up); lH=np.maximum(.0013+.0105*ss(.022,.072,nd)-.0050*ss(.008,.030,vh[:,1]-.300)*ss(.0,.8,up),.0020*ss(.006,.03,nd)+.0011); lH=np.where(np.abs(vh[:,0])>.022,lH+.0045*ss(.305,.285,vh[:,1])*ss(.03,.05,nd),lH); lth=.0120+.006*ss(.2,-.9,n[:,2]); lF=mix(.0040,.0100,ss(.05,.14,v[:,1])); L=g['torso']*lT+g['neck']*lN+g['head']*lH+g['scap']*.0125+g['fore']*lF+g['thigh']*lth+g['shin']*mix(.0045,.0105,ss(.07,.13,v[:,1]))+g['meta']*.0040+(g['fpaw']+g['hpaw'])*.0030+g['tail']*mix(.0155,.0115,ss(-.36,-.44,zz))
    # --- кожа: нос, края век, губы, подушечки ---
    dn=nose(vh); isN=(vh[:,2]>.2865)&(vh[:,1]>.2990)&(np.abs(vh[:,0])<.0086) if dog else (vh[:,2]>.2712) if rat else (vh[:,2]>.2555)&(vh[:,1]>.2958)&(vh[:,1]<.3052)&(np.abs(vh[:,0])<mix(.0016,.0062,ss(.2955,.3030,vh[:,1]))); ed=np.minimum(ln(vh-E0),ln(vh*A(-1,1,1)-E0)); sock=ed<ER*.985; rim=(ed<ER*1.28)&~sock; pal=ln((vh-A(*MC))/A(*MR))<1.10; pad=(v[:,1]<.0052)&(n[:,1]<-.55)
    if dog: L*=np.where(g['head']>.5,.8,.72)
    if rat: L*=.62
    bare=(g['tail']>.6)&(zz<-.165) if rat else np.zeros(N,bool)
    if rat: bare|=(g['fpaw']+g['hpaw'])>.7
    part=np.where(isN|sock|pal|pad|bare,1,0); L=np.where(part==1,0,np.where(rim,.0011,np.maximum(L,.0011)))
    # --- окрасы ---
    P=dict(persik=dict(b='#d98a3c',d='#a85a1e',l='#f0c68c',w='#fbf3e6',pat=1.,ws=1.,nose='#d98b86',pd='#c9807a',rim='#5a2f1c'),barsik=dict(b='#7d573c',d='#33211a',l='#b08a64',w='#c9ab86',pat=1.25,ws=0.,nose='#8a4f45',pd='#3a2a26',rim='#1d1310'),stray=dict(b='#5f5b58',d='#1f1d1e',l='#a39c93',w='#efebe4',pat=1.1,ws=.62,nose='#a9645e',pd='#6b4a47',rim='#151313'))
    if dog: P=dict(bublik=dict(b='#b8763a',d='#2b2320',l='#e0b98a',w='#f4ede2',pat=0,ws=1,nose='#1c1817',pd='#2a2422',rim='#1a1412'),guard=dict(b='#5a4636',d='#1d1917',l='#a5825c',w='#8f7354',pat=0,ws=.5,nose='#151211',pd='#1f1a18',rim='#120f0e'))
    if rat: P=dict(grey=dict(b='#5f564c',d='#2e2925',l='#8d8478',w='#a59c8f',pat=0,ws=.6,nose='#b8827c',pd='#a8837c',rim='#1a1513'))
    def coat(c,v,n,g,hd=True):
        x,y,z=v[:,0],v[:,1],v[:,2]; vL=HL(v); hy_,hz_=vL[:,1],vL[:,2]; w=fbm(v,26,3)-.5; w2=fbm(v,60,5)-.5; ax_=np.abs(x)
        q=(z*1.0+w*.045+(y-.2)*.35)/.030; st=ss(.30,.72,.5+.5*np.sin(q*2*np.pi*.5+w*4.5)); st*=ss(.150,.205,y+w*.03)*ss(.16,.10,np.abs(z+.02)); dors=ss(.017,.006,ax_)*ss(.205,.228,y)*(z<.14)*1.
        lg=ss(.40,.75,.5+.5*np.sin((y+w*.012)/.0125*np.pi)); lgm=(g['fore']+g['shin']+g['thigh']*.8+g['meta'])*ss(.030,.055,y); tl=ss(.35,.7,.5+.5*np.sin((z+w*.006)/.0155*np.pi))*g['tail']; tip=ss(-.395,-.42,z)*g['tail']
        nb_=ss(.35,.7,.5+.5*np.sin((y*1.0+z*.55+w*.02)/.0125*np.pi))*g['neck']*ss(-.9,-.1,n[:,1]); k=st*g['torso']+st*g['scap']*.8+dors*(1-g['tail'])*.8+lg*lgm*.75+tl*.9+tip+nb_*.55
        # морда: «М» на лбу, стрелки у глаз
        hx=np.abs(vL[:,0]); y,z=hy_,hz_; fr=ss(.3205,.3290,y)*ss(.150,.185,z); mm=ss(.30,.75,.5-.5*np.cos(2*np.pi*hx/.0092))*ss(.0215,.0180,hx); ck=ss(.0020,.0008,np.abs(y-.3035+(.245-z)*.30))+ss(.0020,.0008,np.abs(y-.2925+(.245-z)*.18)); ck*=ss(.0205,.0245,hx)*(z<.243)
        y,z=v[:,1],v[:,2]; k=k+g['head']*(cl(mm)*fr*.85+cl(ck)*.7); k=cl(k*c['pat']); b,d,l,wh=hexc(c['b']),hexc(c['d']),hexc(c['l']),hexc(c['w'])
        lt=cl(bel_(n)*.75*(g['torso']+g['neck'])+g['torso']*ss(.17,.145,y)*.5); lt=np.maximum(lt,g['head']*cl(ss(.024,.012,ln((vL-A(0,.291,.252))/A(1.15,.9,1)))+.8*ss(.0165,.0125,np.minimum(ln(vL-E0-A(0,.001,0)),ln(vL*A(-1,1,1)-E0-A(0,.001,0))))))
        col=b*(1+w[:,None]*.22+w2[:,None]*.14); col=col*(1-k[:,None])+d*k[:,None]; col=col*(1-lt[:,None]*.72)+l*lt[:,None]*.72
        if dog: sd=cl(ss(.196,.214,y+w*.03)*ss(.13,.085,z+w*.03)*ss(-.20,-.12,z)*(g['torso']+g['scap']+g['neck']*.5)+g['tail']*ss(.2,.7,n[:,1]+.2)); col=col*(1-sd[:,None])+d*(1+w[:,None]*.4)*sd[:,None]
        if rat: sd=cl(ss(-.1,.8,n[:,1])*.7); col=col*(1-sd[:,None])+d*sd[:,None]*1.1
        wa=np.zeros(len(v)); ch=ss(.012,.030,-(y-.232)+(z-.10)*.9+w*.02)*ss(.052,.080,z+w*.015)*ss(.036,.026,ax_+w*.012)*(y>.10)*(g['torso']+g['neck']+g['scap']); mz=g['head']*np.maximum(ss(.0200,.0165,ln((vL-A(0,.2865,.2515))/A(1.05,.90,1))),ss(.0060,.0030,ax_+(hy_-.300)*.30+w*.004)*ss(.244,.252,hz_)*(hy_<.316)); so=ss(.110 if dog else .052,.090 if dog else .040,y+w*.018)*(g['fore']+g['fpaw']+g['shin']+g['meta']+g['hpaw']); wa=np.maximum(np.maximum(ch,mz),so); bl=ss(-.35,-.75,n[:,1]+w*.5)*g['torso']; wa=cl(np.maximum(wa,bl*.8))*c['ws']
        if dog: wa=np.maximum(wa,c['ws']*g['head']*cl(np.maximum(ss(.246,.256,hz_+w*.006),ss(.0085,.0050,ax_+w*.004)*ss(.215,.225,hz_)))); wa=np.maximum(wa,c['ws']*g['tail']*ss(-.30,-.31,z))
        if rat: wa*=0
        return cl(col*(1-wa[:,None])+wh*wa[:,None],0,1)
    bel_=lambda n:ss(.1,-.7,n[:,1])
    C={}
    for k,c in P.items():
        q=coat(c,v,n,g); pn=hexc(c['nose']); nost=np.minimum(ln((vh-A(.0032,.2996,.2632))/A(1,1,1)),ln((vh-A(-.0032,.2996,.2632)))); q=np.where(isN[:,None],pn*(1-.75*ss(.0021,.0010,nost))[:,None],q); q=np.where(sock[:,None],hexc(c['rim'])*.6,q); r=ss(ER*1.30,ER*1.10,ed); q=q*(1-r[:,None]*.85*(~sock[:,None]))+hexc(c['rim'])*(r[:,None]*.85*(~sock[:,None])); q=np.where(pal[:,None],hexc('#a85f5c'),q); lip=ss(.0022,.0005,np.abs(vh[:,1]-.2856))*(vh[:,2]>.236)*(1-pal); q=q*(1-lip[:,None]*.75)+hexc(c['rim'])*lip[:,None]*.75; ph=ss(.0011,.0004,np.abs(v[:,0]))*(vh[:,1]<.2985)*(vh[:,2]>.257); q=q*(1-ph[:,None]*.7)+hexc(c['rim'])*ph[:,None]*.7; q=np.where(pad[:,None],hexc(c['pd']),q); q=np.where(bare[:,None]&~pad[:,None],hexc('#b08a82')*(.8+.2*np.sin(v[:,2:3]*2600)),q); C[k]=q
    S.add(v,t,n,W,F,L,C,part)
    one=lambda n_,b:np.tile(np.eye(nb)[I(b)],(n_,1))
    # --- нижняя челюсть, язык, зубы ---
    def jaw(p): 
        d=smin(rc((0,.2850,.2160),(0,.2822,.2462),.0098,.0050,1.15)(p),el((0,.2812,.232),(.0115,.0062,.0150))(p),.006)
        if dog: d=smin(rc((0,.2860,.2150),(0,.2828,.2720),.0112,.0056,1.1)(p),el((0,.2815,.240),(.0120,.0065,.0230))(p),.006)
        if rat: d=rc((0,.2890,.2200),(0,.2880,.2560),.0075,.0032)(p)
        return smax(d,p[...,1]-(.2888 if rat else .2868 if dog else .2858),.0012)
    vj,tj,nj=mesh(jaw,np.linspace(-.016,.016,15),np.linspace(.268,.2905,12),np.linspace(.203,.284 if dog else .262 if rat else .259,28 if dog else 20),4); top=nj[:,1]>.75; gj={k:np.zeros(len(vj)) for k in G}; gj['head']+=1; Cj={}
    for k,c in P.items(): q=coat(c,HW(vj),nj,gj); q=np.where(top[:,None],hexc('#9c4f50'),q); lip=ss(.0030,.0008,np.abs(vj[:,1]-.2852))*(~top); q=q*(1-lip[:,None]*.8)+hexc(c['rim'])*lip[:,None]*.8; Cj[k]=q
    S.add(HW(vj),tj,nj,one(len(vj),'jaw'),nz(vj-A(0,.29,.262))+A(0,-.2,-.4),np.where(top,0,.0018+.0045*ss(.245,.215,vj[:,2])),Cj,np.where(top,1,0))
    al=lambda n_,h:{k:np.tile(hexc(h),(n_,1)) for k in P}
    def bit(m,b,h): vv,tt,nn=m; tt=fixw(vv,tt,nn); S.add(HW(vv),tt,nn,one(len(vv),b),np.tile(A(0,0,1.),(len(vv),1)),0,al(len(vv),h),1)
    bit(ball((0,.2868,.2560),(.0070,.0020,.0220),10,6) if dog else ball((0,.2850,.2360),(.0060,.0018,.0125),10,6),'jaw','#d9797c')
    for x in(1,-1) if not (dog or rat) else (): bit(cone((x*.0042,.2842,.2465),(x*.0043,.2880,.2470),.0009),'jaw','#f2ead8'); bit(cone((x*.0052,.2872,.2475),(x*.0052,.2818,.2478),.0011),'head','#f2ead8')
    # --- уши: тонкие чаши ---
    for s,x in(('L',1),('R',-1)):
        nu,nv_=11,13; uu,vv=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv_)); uu=uu.ravel(); vv=vv.ravel(); H=.0395; wd=.0200*np.maximum(1-vv**1.45,0)**.62+.0007; hg=H*vv+.0; 
        cup=.0150*(1-vv*.72); bx=uu*wd*1.0; bz=-cup*(1-uu*uu)+.004*vv; asy=.0055*vv*(1-vv)*2*uu
        if dog: q_=np.clip(vv,0,1); wd=.0165*np.sin(np.pi*np.clip(.18+q_*.80,0,1))**.7+.0006; H=.046
        if rat: wd=.0150*np.sin(np.pi*np.clip(.16+vv*.84,0,1))**.75; H=.030
        def lay(off): 
            if dog: t_=vv; Y=.010*np.sin(np.pi*np.minimum(t_*2.2,1)*.5)-.050*np.maximum(t_-.22,0)**1.05; Z=.004+.020*np.minimum(t_*1.6,1)-.006*(1-uu*uu)*t_; return np.stack([uu*wd,Y,Z+off*1.2],1)
            if rat: bz_=-.010*(1-vv*.5)*(1-uu*uu)+.003*vv; q=np.stack([uu*wd,H*vv-.005,bz_+off],1); return q
            q=np.stack([bx*(1+off*.0),hg-.0060+asy*0,bz+off],1); q[:,0]+=.0030*vv*0; return q
        base=A(x*.0245,.3325,.2045); R=rotm(.0,x*1.15,-x*.10) if dog else rotm(-.05,x*.60,-x*.55) if rat else rotm(-.06,x*.66,-x*.42)
        for inner in(0,1):
            q=lay(-.0006 if not inner else .0008); q[:,0]*=x; vv3=q@R.T+base; T=[]
            for j in range(nv_-1):
                for i in range(nu-1): a=j*nu+i; T+=[[a,a+1,a+nu+1],[a,a+nu+1,a+nu]]
            T=np.array(T); fn=np.cross(vv3[T[:,1]]-vv3[T[:,0]],vv3[T[:,2]]-vv3[T[:,0]]); nn=np.zeros_like(vv3)
            for c_ in range(3): np.add.at(nn,T[:,c_],fn)
            nn=nz(nn); want=(R@A(0,0,1. if inner else -1.)); 
            if (nn@want).mean()<0: nn=-nn
            T=fixw(vv3,T,nn); w=one(len(vv3),'ear'+s); hb=ss(.16,.0,vv)[:,None]*.8; w=w*(1-hb)+one(len(vv3),'head')*hb; edge=ss(.62,.95,np.abs(uu)); Ce={}
            for k,c in P.items():
                b,d_,wh=hexc(c['b']),hexc(c['d']),hexc(c['w']); 
                if inner: q2=hexc('#c98f84' if k!='barsik' else '#8a6354') if not dog else hexc('#a87a68')*np.ones((len(vv3),3))*(.62+.38*vv)[:,None]; q2=q2*(1-edge[:,None]*.7)+mix(b,d_,.3)*edge[:,None]*.7
                else: q2=mix(b,d_,.62 if dog else .45)*np.ones((len(vv3),3)); tp_=ss(.62,1,vv)[:,None]; q2=q2*(1-tp_*.6)+d_*tp_*.6
                Ce[k]=cl(q2,0,1)
            dr=np.tile(R@A(0,1.,.25),(len(vv3),1)) if inner else np.tile(R@A(0,1.,-.1),(len(vv3),1))
            lE=(.0030*(1-vv*.55)) if not inner else (.0016+.0115*ss(.30,.86,np.abs(uu))*ss(.92,.25,vv)); S.add(HW(vv3),T,nn,w,dr,lE,Ce,0)
    # --- веки: чаши вокруг глаза, поворачиваются костями ---
    for s,x in(('L',1),('R',-1)):
        for nm,sg,e0,span in(('lu',1,.62,1.2),('ll',-1,.60,1.0)):
            a=np.linspace(0,1,6); f=np.linspace(-1.42,1.42,11); Aa,Ff=np.meshgrid(a,f,indexing='ij'); Aa=Aa.ravel(); Ff=Ff.ravel(); r=ER*1.05+.0002*(sg>0); an=(e0+Aa*span)*sg; dirs=np.stack([np.sin(Ff),np.cos(Ff)*np.sin(an),np.cos(Ff)*np.cos(an)],1); R=eyeR(x); q=dirs@R.T; vv3=q*r+A(x*E0[0],E0[1],E0[2]); T=[]
            for j in range(5):
                for i in range(10): a0=j*11+i; T+=[[a0,a0+1,a0+12],[a0,a0+12,a0+11]]
            T=fixw(vv3,np.array(T),q); gj={k:np.zeros(len(vv3)) for k in G}; gj['head']+=1; Ce={}
            for k,c in P.items(): e=ss(.16,.02,Aa)[:,None]; Ce[k]=cl(mix(hexc(c['b']),hexc(c['l']),.45)*(1-e)+hexc(c['rim'])*e,0,1)
            S.add(HW(vv3),T,q,one(len(vv3),nm+s),np.tile(A(0,sg*1.,-.6),(len(vv3),1)),.0010*(Aa>.1),Ce,0)
    e_=HW(E0); S.meta=dict(eye=[float(e_[0]),float(e_[1]),float(e_[2]),ER*hs],eyeA=EYEA); return S.done()
EYEA=[-.10,.30,.20]
def eyeR(x): return rotm(EYEA[0],x*EYEA[1],x*EYEA[2])
DEFS={'cat':lambda:feline({}),'catL':lambda:feline(dict(q=1.5)),'dog':lambda:feline(dict(kind='dog',q=1.42,E0=(.0180,.3148,.2290),ER=.0076,hs=1.16)),'rat':lambda:feline(dict(kind='rat',q=2.1,E0=(.0190,.3090,.2290),ER=.0058,hs=1.12))}
