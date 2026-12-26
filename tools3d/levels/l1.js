// Уровень 1. Квартира в новогодний вечер: гостиная, кухня, прихожая, спальня, ванная, кладовка, балкон
'use strict';
const{Level}=require('../level.js'),{room,wallC,reveal}=require('../arch.js'),{P,A,OAK,WAL,BIR,DARK}=require('../props.js'),{m}=require('../mats.js'),{PI,TAU,rnd,pick,mix,V}=require('../geo.js');
module.exports=()=>{const H=2.7,L=new Level('l1',{spp:110,shs:56,aw:1536,sky:[.010,.016,.040,.055,.060,.085,.020,.020,.026,3],meta:{amb:[.003,.0033,.0042],outdoor:1,skyTex:'winter',skyI:.75,expo:1.3,key:.24,fog:[.010,.014,.026,.004],fogH:[0,0,.35,0],far:60,title:'Дома никого',shafts:[]}});
 const W1=[1.3,3.3,.8,2.3],BD=[4.15,4.95,0,2.15],W2=[6.6,8.0,1.08,2.3],D1=[3.95,4.75,0,2.05],D2=[6.2,7.0,0,2.05],OP=[2.5,3.4,0,2.15],D3=[3.2,4.0,0,2.05],D4=[5.2,5.95,0,2.05],D5=[5.0,5.7,0,2.05],W3=[7.4,8.9,.8,2.3];
 L.zone('living',[0,0,0],[5.4,H,4.4],{keys:['lampL','moonN'],env:[2.6,1.0,2.3],see:['kitchen','hall','balcony','bed'],step:.4});
 L.zone('kitchen',[5.4,0,0],[9,H,4.4],{keys:['pend','moonN'],env:[7.0,1.25,1.7],see:['living','hall','bath'],step:.4});
 L.zone('hall',[2.9,0,4.4],[9,H,6.2],{keys:['hallA','hallB'],env:[5.6,1.2,5.4],see:['living','kitchen','bed','bath','closet'],step:.4});
 L.zone('bed',[0,0,6.2],[4.4,H,9.8],{keys:['bedL','streetW'],env:[2.4,1.2,7.6],see:['hall','living'],step:.4});
 L.zone('bath',[4.4,0,6.2],[7.05,H,8.5],{keys:['bathA'],env:[5.8,1.2,7.2],see:['hall','kitchen'],step:.4});
 L.zone('closet',[0,0,4.4],[2.9,H,6.2],{keys:['closA'],env:[1.5,1.2,5.3],see:['hall'],step:.4});
 L.zone('balcony',[.6,0,-1.7],[5.6,H,0],{keys:['moonN','balL'],env:[3.6,1.1,-.8],indoor:0,see:['living'],step:.45});
 // ---- свет ----
 L.light('lampL',{p:[.38,1.45,3.86],c:'#ffc27a',I:1.9,size:.07,range:8,up:1.0,side:.42,down:1.0,rad:.23,grp:1});
 L.light('pend',{type:'spot',p:[6.95,1.80,2.75],d:[0,-1,0],c:'#ffcf94',I:2.7,size:.05,range:7,ci:.62,co:.30,rad:.2,grp:1});
 L.light('hallA',{p:[4.6,2.28,5.35],c:'#ffc98c',I:.95,size:.08,range:7,up:.7,side:.9,down:1,rad:.3,grp:1});L.light('hallB',{p:[7.6,2.28,5.35],c:'#ffc98c',I:.75,size:.08,range:7,up:.7,side:.9,down:1,rad:.3,grp:1});
 L.light('bedL',{p:[.72,.90,9.52],c:'#ffb870',I:.85,size:.05,range:6.5,up:1,side:.45,down:1,rad:.15,grp:1});
 L.light('bathA',{p:[5.75,2.62,7.2],type:'spot',d:[0,-1,0],c:'#ffe6c4',I:2.4,size:.05,range:5,ci:.75,co:.02,rad:.06,grp:1});
 L.light('closA',{p:[1.6,2.4,5.3],c:'#ffd9a8',I:.03,size:.05,range:4,grp:1});
 L.light('moonN',{type:'dir',d:[.34,-.62,.86],c:'#9db8ff',I:.42,size:.012});L.light('streetW',{type:'dir',d:[.88,-.60,.16],c:'#ffb27a',I:.34,size:.02});
 L.light('balL',{p:[1.2,2.1,-.45],c:'#ffc27a',I:.22,size:.04,range:5,grp:2});
 L.light('hood',{type:'spot',p:[8.68,1.50,.95],d:[0,-1,0],c:'#ffe2b0',I:.55,size:.04,range:3,ci:.6,co:.1,rad:.03});
 for(const[p,u,v,d]of[[[2.3,1.55,-.05],[.92,0,0],[0,.68,0],[0,0,1]],[[4.55,1.12,-.05],[.30,0,0],[0,.92,0],[0,0,1]],[[7.3,1.69,-.05],[.62,0,0],[0,.54,0],[0,0,1]],[[.05,1.55,8.15],[0,0,.68],[0,.68,0],[1,0,0]]])L.light('sky'+p[0],{type:'rect',p,u,v,d,c:'#7f9ad6',I:.10});
 // ---- комнаты ----
 room(L,'living',0,5.4,0,4.4,H,{floor:m.parquet,frot:1,fd:32,wall:m.damask,wc:{n:'#cfdccf',s:'#cfdccf',w:'#cfdccf',e:'#cfdccf'},n:[W1,BD],s:[D1],e:[OP],cor:1});
 room(L,'kitchen',5.52,9,0,4.4,H,{floor:m.tilef,wall:m.plaster,wcol:'#e2d3b4',n:[W2],s:[D2],w:[OP],cor:1,snd:'tile'});
 room(L,'hall',2.9,9,4.52,6.2,H,{floor:m.lam,wall:m.plaster,wcol:'#dfe3da',half:{m:m.wood,h:1.0,c:'#6e8a78'},n:[D1,D2],s:[D3,D4],w:[D5],cor:1});
 room(L,'bed',0,4.4,6.32,9.8,H,{floor:m.lam,wall:m.stripe,n:[D3],w:[W3],cor:1});
 room(L,'bath',4.52,7.05,6.32,8.5,H,{floor:m.tilef,wall:m.plaster,wcol:'#d5e2e0',half:{m:m.tilew,h:1.5,c:'#dfeeee'},n:[D4],noPl:1,snd:'tile'});
 room(L,'closet',0,2.78,4.52,6.2,H,{floor:m.concrete,wall:m.plaster,wcol:'#c9c0b0',e:[D5],noPl:1,snd:'stone'});
 // коллайдеры стен
 wallC(L,'x',-.3,0,-.3,9.3,H,[W1,BD,W2]);wallC(L,'z',-.3,0,0,9.8,H,[W3]);wallC(L,'z',9,9.3,0,6.4,H);wallC(L,'x',4.4,4.52,0,9,H,[D1,D2]);wallC(L,'z',5.4,5.52,0,4.4,H,[OP]);wallC(L,'x',6.2,6.32,0,9,H,[D3,D4]);wallC(L,'z',2.78,2.9,4.52,6.2,H,[D5]);wallC(L,'z',4.4,4.52,6.32,9.8,H);wallC(L,'z',7.05,7.2,6.32,8.5,H);wallC(L,'x',8.5,8.7,4.5,7.2,H);wallC(L,'x',9.8,10.1,0,4.6,H);
 for(const[ax,c0,c1,h,z]of[['x',-.10,0,W1,'living'],['x',-.10,0,W2,'kitchen'],['z',-.10,0,W3,'bed']])reveal(L,ax,c0,c1,h,m.plaster,z);
 const fr=(x,z,ry,h,zn,t=.12)=>L.add(P.casing(h[1]-h[0],h[3],t),x,0,z,ry,{z:zn,d:18});fr(4.35,4.46,0,D1,'living');fr(6.6,4.46,0,D2,'kitchen');fr(5.46,2.95,PI/2,OP,'living');fr(3.6,6.26,0,D3,'hall');fr(5.575,6.26,0,D4,'hall');fr(2.84,5.35,PI/2,D5,'hall');
 for(const[x0,x1,z0,z1,mt,z]of[[3.95,4.75,4.4,4.52,m.woodG,'living'],[6.2,7.0,4.4,4.52,m.woodG,'kitchen'],[3.2,4.0,6.2,6.32,m.woodG,'hall'],[5.2,5.95,6.2,6.32,m.woodG,'hall']])L.add(g=>{g.tint(OAK);g.b(mt,x0,x1,-.01,.006,z0,z1,.002,{skip:'y-'})},0,0,0,0,{z,d:16});L.add(g=>{g.tint(OAK);g.b(m.woodG,5.4,5.52,-.01,.006,2.5,3.4,.002,{skip:'y-'});g.b(m.woodG,2.78,2.9,-.01,.006,5.0,5.7,.002,{skip:'y-'})},0,0,0,0,{z:'living',d:16});
 // окна
 L.add(P.window(2.0,1.5,{n:2}),2.3,.8,-.10,0,{z:'living'});L.add(P.sill(2.0,.30),2.3,.8,-.06,0,{z:'living'});L.add(P.window(1.4,1.22,{n:2}),7.3,1.08,-.10,0,{z:'kitchen'});L.add(P.sill(1.4,.16),7.3,1.08,-.06,0,{z:'kitchen'});L.add(P.window(1.5,1.5,{n:2}),-.10,.8,8.15,PI/2,{z:'bed'});L.add(P.sill(1.5,.30),-.06,.8,8.15,PI/2,{z:'bed'});
 L.add(P.radiator(14,.52),2.3,.12,.10,0,{z:'living'});L.add(P.radiator(10,.52),.10,.12,8.15,PI/2,{z:'bed'});
 // ================= ГОСТИНАЯ =================
 L.add(P.rug(2.6,1.8),2.45,0,2.25,PI/2*0,{z:'living',d:34});
 L.add(P.sofa({w:2.15,c:'#8a3a36'}),.50,0,2.42,PI/2,{d:30});L.add(P.cushion('#c99a45',.44),.40,.46,1.72,PI/2+.3,{rx:-.95,d:26});L.add(P.cushion('#3f6470',.42),.42,.46,3.08,PI/2-.25,{rx:-.95,d:26});
 L.add(g=>{g.tint('#c9bda6');const A2=rnd(9);g.grid(m.knit,30,30,(u,v)=>{const x=(u-.5)*.95,s=v*1.75;let y,z;if(s<.42){y=.62+s*.72+.0;z=-.30-.10*(1-s/.42)*0}y=s<.35?.55+s*1.0:s<.62?.90+.03*Math.sin((s-.35)/.27*PI):.90-(s-.62)*.62;z=s<.35?.13:s<.62?mix(.13,-.12,(s-.35)/.27):-.14-(s-.62)*.02;return[x+.02*Math.sin(s*9+A2),y+.010*Math.sin(x*17+s*7),(s<.35?-.17+.02:-.17)+(z)*1.0+.010*Math.sin(x*23+A2)]},{two:1,k:.8})},.47,0,2.55,PI/2,{d:24,z:'living'});
 L.add(P.roundTable(.46,.44,WAL),2.05,0,2.35,.4);L.add(P.floorLamp('#f1e2c2'),.38,0,3.86,0,{vl:false,d:20});
 L.add(P.armchair('#355c56'),3.62,0,.86,-.55,{d:26});L.add(P.cushion('#b5613c',.38),3.60,.47,.80,-.55,{rx:-1.0,d:24});
 L.add(P.cabinet(1.7,.44,.40,WAL,{m:m.woodG,dr:1,do:3,split:.45,cols:3,legs:1,leg:.12,lc:WAL,top:m.woodG,tc:WAL,tt:.022,ov:.01}),5.19,0,1.25,-PI/2);L.add(P.tv(1.22),5.24,.462,1.25,-PI/2);
 const fillB=k=>(g,i,y,x0,x1,d)=>{const sp=[[.55,.3],[.42,0],[.72,.2],[.5,0],[.62,0]][(i+k*2)%5];g.at(x0+.01,y,d/2-.05,0,0,0,1,P.books((x1-x0)*sp[0],.26,.18,{lean:1}));if(i===0)g.at(x1-.13,y,0,0,0,0,1,P.boxShut(.2,.18,.22));if(i===2&&k)g.at(x1-.14,y,.02,0,.4,0,1,P.plant('sans','#c9b79a',.55));if(i===3)g.at(x1-.32,y,d/2-.04,0,0,0,1,P.books(.2,.22,.17));if(i===4)for(let q=0;q<4;q++)g.at(x1-.14,y+q*.031,.0,0,.1*q-.2,0,1,P.book(q+k*3))};
 L.add(P.bookcase(.92,2.05,.32,5,WAL,{fill:fillB(0)}),1.62,0,4.235,PI,{d:22});L.add(P.bookcase(.92,2.05,.32,5,WAL,{fill:fillB(1)}),2.56,0,4.235,PI,{d:22});
 L.add(P.shelf(1.5,.22,WAL),.0,1.52,2.42,PI/2);L.add(P.picture('pic1',.74,.53,m.gold,'#d9b46a',.035),.004,2.06,2.42,PI/2);L.add(P.picture('pic3',.40,.48,m.woodG,DARK,.03),3.42,1.62,4.396,PI);
 L.add(P.catTree('#cbbfa9'),5.05,0,3.98,-PI/2-.0,{d:22});L.add(P.plant('ficus','#c9c2b4',1.18),3.02,0,.34+.02,0,{});L.add(P.clock(.15),5.396,2.05,1.25,-PI/2);
 L.add(P.rod(2.7),2.3,2.44,.11);L.add(P.curtain(m.curt,.62,2.36,{c:1}),1.10,.05,.12,0,{c:'#8f3d38',d:20});L.add(P.curtain(m.curt,.62,2.36),3.50,.05,.12,0,{c:'#8f3d38',d:20});
 L.add(g=>{g.col(-.3,.3,0,2.4,-.05,.05,{climb:1,thin:1,scr:'curtain'})},1.10,0,.12);L.add(g=>{g.col(-.3,.3,0,2.4,-.05,.05,{climb:1,thin:1,scr:'curtain'})},3.50,0,.12);
 // ёлка: подвижная, но в просчёт света идёт «призраком»
 const tips=[],TX=.80,TZ=.78;const sd=require('../geo.js').seed;sd(5);L.add(P.xtree(2.02,tips,0),TX,0,TZ,0,{ghost:1});sd(5);tips.length=0;L.obj('xtree',P.xtree(2.02,tips,84),TX,0,TZ,0,{});L.add(g=>g.col(-.10,.10,0,1.7,-.10,.10,{climb:1,tree:1}),TX,0,TZ);
 sd(9);const bc=['#c2342e','#d9a83a','#b8c4cc','#2f6fa8','#c2342e','#3f8a5a','#d9a83a','#8a3f8f'];const T2=tips.filter(t=>t.l>0&&t.l<15).sort((a,b)=>Math.sin(a.a*7+a.l*3)-Math.sin(b.a*7+b.l*3));let nb=0;for(const t of T2){if(nb>=26)break;const p=[TX+t.p[0]*.93,t.p[1]-.055,TZ+t.p[2]*.93];if(p[0]<.09||p[2]<.09)continue;L.obj('bauble',P.bauble(bc[nb%8],nb),p[0],p[1],p[2],rnd(6),{c:bc[nb%8],hang:1,mesh:'bb'+nb%24});nb++}L.obj('star',P.star(),TX,2.10,TZ,.6,{hang:1});
 for(let i=0;i<22;i++){const q=(i+.5)/22,y=mix(.4,1.85,q),R=mix(.62,.12,Math.pow(q,.85)),a=i*2.4;L.light('g'+i,{p:[TX+Math.cos(a)*R,y,TZ+Math.sin(a)*R],c:['#ffc98a','#ffd9a0','#ff7a5a','#ffcf94','#8ab8ff','#ffb05a'][i%6],I:.052,size:.01,range:4.5,grp:2})}
 const gf=[[.95,.18,.20,.30,'#2f6f5a','#d9b46a',.2],[1.35,.14,.28,.22,'#b5342e','#f1e4c8',-.3],[.55,.22,.24,.24,'#d9c9a2','#a8302c',.6],[1.22,.10,.16,.16,'#2c4a78','#e8d9b0',.9]];[[1.30,1.0],[1.18,1.36],[.72,1.42],[1.52,.62]].forEach(([x,z],i)=>{const[,h,w,d,c,r,a]=gf[i];L.add(P.gift(w,h,d,c,r),x,0,z,a,{d:26});L.add(g=>g.col(-w/2,w/2,0,h,-d/2,d/2,{top:1}),x,0,z,a)});
 // гирлянда-занавес на окне
 L.add(g=>{const c=['#ffd9a0','#ffc98a','#ffe3b8'];for(let i=0;i<13;i++){const x=1.42+i*.147,n=3+(i*5)%6;g.tint('#2a3a2e');g.cylT(m.rubber,[x,2.27,-.03],[x,2.27-n*.115,-.03],.0012,3);for(let k=0;k<n;k++){g.tint(c[(i+k)%3]);g.sph(m.eGar,x,2.22-k*.115,-.03,.006,.008,.006,6,{nv:4})}}g.tint(1)},0,0,0,0,{vl:true,z:'living'});for(let i=0;i<6;i++)L.light('gw'+i,{p:[1.55+i*.3,1.95,.0],c:'#ffcf94',I:.030,size:.02,range:4,grp:2});
 // ================= КУХНЯ =================
 const GR='#5d7a6c';L.add(P.counter(2.2,{do:4,c:GR}),7.3,0,.31);L.add(P.counter(.6,{c:GR}),8.7,0,.31);L.add(P.sink(),7.3,.03,.32);L.add(P.faucet(),7.3,.902,.10);
 L.add(P.stove(),8.69,0,.93,-PI/2);L.add(P.counter(.62,{dr:3,split:1,c:GR}),8.69,0,1.55,-PI/2);L.add(P.fridge('#cfe0dc'),8.68,0,2.20,-PI/2);L.add(P.hood(),8.99,1.58,.93,-PI/2);
 L.add(P.tiles(1.08,.50),6.06,.902,.004);L.add(P.tiles(1.0,.62),8.5,.902,.004);L.add(P.tiles(1.45,.66),6.9+.4,.902+.0,.0035,0,{});L.add(P.tiles(1.9,.68),8.996,.902,.95,-PI/2);
 L.add(P.wallCab(.86,.72,GR,2),8.55,1.56,.175);L.add(P.wallCab(.62,.72,GR,1),8.825,1.56,1.55,-PI/2);L.add(P.shelf(.85,.2,OAK),6.02,1.62,.0);L.add(P.shelf(.85,.2,OAK),6.02,1.98,.0);
 L.add(P.table(1.25,.82,.75,OAK),6.95,0,2.75);L.add(P.pendant(.86,'#2f4a44',.21),6.95,H,2.75,0,{d:26});for(const[x,z,r]of[[6.62,2.12,.1],[7.30,2.10,-.12],[6.60,3.42,PI-.15],[7.42,3.55,PI+.6]])L.add(P.chair(OAK,'#a8483c'),x,0,z,r+0,{d:20});
 // стол накрыт: скатерть
 L.add(g=>{g.tint('#efe8da');const w=1.32,d=.90,a=1.25/2+.004,b=.41+.004;g.grid(m.linenS,44,32,(u,v)=>{const x=(u-.5)*(w+.34),z=(v-.5)*(d+.34);const ox=Math.max(0,Math.abs(x)-a),oz=Math.max(0,Math.abs(z)-b),o=Math.max(ox,oz);const wv=Math.sin((Math.abs(x)>a?z:x)*19)*.018*Math.min(1,o*8);return[Math.sign(x)*Math.min(Math.abs(x),a+.004+(ox>0?wv+ox*.10:0)),.7575-o*.985,Math.sign(z)*Math.min(Math.abs(z),b+.004+(oz>0?wv+oz*.10:0))]},{two:1});},6.95,0,2.75,0,{d:24});
 L.add(P.cabinet(1.0,.88,.40,'#e9e1cf',{do:2,dr:2,cols:2,split:.28,panel:1,legs:1,leg:.12,lc:OAK,top:m.woodG,tc:OAK,ov:.015}),8.05,0,4.19,PI);L.add(P.picture('pic4',.34,.46,m.woodG,OAK,.022),7.60,1.62,4.396,PI);L.add(P.poster('cal',.24,.32),5.524,1.55,1.95,PI/2);L.add(P.poster('note',.10,.10),8.352,1.12,2.32,-PI/2);
 L.add(P.catBowl('#b5433a','food'),5.80,0,1.55,.2);L.add(P.catBowl('#3f6f9e','water'),5.80,0,1.78,.1);L.add(g=>{g.tint('#8aa39a');g.b(m.rubber,-.16,.16,0,.004,-.26,.26,.002)},5.80,0,1.66);
 L.add(P.rod(1.7),7.3,2.42,.09);L.add(P.curtain(m.tulle,1.55,.52,{f:14,a:.02}),7.3,1.90,.08,0,{c:'#f3ede0',d:16});
 L.add(g=>{for(let i=0;i<5;i++)g.at(5.66+i*.10,1.98,.10,0,rnd(6),0,1,P.jar(['#7a4a20','#e8d9b0','#a8402f','#d9a23a','#5d7a3a'][i],['#b5433a','#3f6f9e','#d9a441'][i%3],['lspice','lsalt','ljam','lhoney','lspice2'][i]));g.at(6.28,1.98,.10,0,0,0,1,P.pack('tea',.11,.09,.07));g.at(5.76,1.62,.1,0,.1,0,1,P.pack('buck',.10,.17,.06));g.at(5.88,1.62,.1,0,-.1,0,1,P.pack('flour',.11,.18,.07))},0,0,0,0,{z:'kitchen',vl:true});
 L.add(g=>{g.at(8.62,.89,.18,0,.4,0,1,P.kettle('#c9543c'));g.at(8.63,.91,1.08,0,.3,0,1,P.pot('#e6dfd0'));g.at(6.55,.902,.17,0,.2,0,1,P.bottle('#2f4a2c','#c9a24a','lwine'));g.at(6.42,.902,.20,0,.5,0,1,P.pack('milk',.075,.21,.075))},0,0,0,0,{z:'kitchen',d:18});
 L.add(g=>g.with({c:'#c99a62'},g=>{g.b(m.woodG,-.19,.19,0,.02,-.13,.13,.008,{g:'x'})}),8.60,.902,1.52,-PI/2+.1);
 // ================= ПРИХОЖАЯ =================
 L.add(P.door(.92,2.06,{m:m.leather}),8.955,0,4.92,-PI/2,{c:'#5b2f24',z:'hall'});L.add(P.casing(.98,2.10,.10),8.97,0,5.40,PI/2,{z:'hall'});L.add(g=>g.b(m.dark,-.49,.49,0,2.08,-.01,0,0),8.999,0,5.40,-PI/2,{z:'hall'});
 L.add(P.hangerBar(1.3),7.75,1.72,6.196,PI);[['#4a5b49',.98,7.25],['#7a3b2c',.88,7.60],['#2f3a4a',1.05,7.98]].forEach(([c,l,x])=>{L.add(P.coat(c,l),x,1.70,6.18,PI,{d:18});L.add(g=>g.col(-.2,.2,-l,-.1,0,.14,{climb:1,thin:1,scr:'coat'}),x,1.70,6.18,PI)});
 L.add(P.shoeRack(.95),7.75,0,6.03,PI);[[7.45,.08,'#2a2523'],[7.62,.08,'#7a4a2c'],[7.9,.08,'#b5433a'],[8.05,.265,'#efe9dc'],[7.48,.265,'#3f5a78']].forEach(([x,y,c],i)=>{for(const s of[-1,1])L.add(P.shoe(c),x+s*.055,y,6.02,PI/2*0+PI/2+s*.06,{s:.92,d:18})});
 L.add(P.mirrorF(.55,1.25,'#c9a35a'),7.9,1.22,4.524,0,{z:'hall'});L.add(P.cabinet(.62,.80,.28,'#6e4a30',{m:m.woodG,dr:1,split:1,legs:1,leg:.52,lc:DARK,top:m.woodG,tc:'#6e4a30',tt:.02}),7.9,0,4.67);
 L.add(P.umbrellaStand(),8.72,0,4.72);L.add(P.pouf('#b98a3a'),6.72+.45,0,6.0-.05,0,{});L.add(P.chandelier(.34),4.6,H,5.35);L.add(P.chandelier(.34),7.6,H,5.35);
 L.add(P.rug(1.9,.75,m.pile),5.6,0,5.36,0,{c:'#a8583f',d:26});L.add(g=>{g.tint('#6b5a44');g.b(m.pile,-.24,.24,0,.016,-.38,.38,.004)},8.62,0,5.40);L.add(P.boxOpen(.52,.34,.44,{cell:'fragile',a:2.25,b:2.05,s:2.15}),4.95-.35+.6,0,4.86,.12,{d:26});
 L.add(P.picture('pic5',.60,.35,m.woodG,WAL,.025),5.5,1.62,4.524,0,{z:'hall'});L.add(P.switch(),3.80,1.25,4.522,0,{z:'hall'});L.add(P.picture('ph2',.2,.27,m.gold,'#c9a35a',.02),4.6,1.60,6.198,PI,{z:'hall'});L.add(P.picture('ph1',.2,.27,m.gold,'#c9a35a',.02),4.92,1.68,6.198,PI,{z:'hall'});
 // ================= СПАЛЬНЯ =================
 L.add(P.bed(1.62,{bc:'#4f6a86',c:WAL}),2.0,0,8.72,PI,{d:26});L.add(P.nightstand(WAL),.72,0,9.60,PI);L.add(P.nightstand(WAL),3.28,0,9.60,PI);L.add(P.wardrobe(1.5,2.2,'#d8d2c4'),4.10,0,8.42,-PI/2);
 L.add(P.drawersDresser('#e4ddcf'),1.15,0,6.55,0);L.add(P.mirrorF(.62,.78,'#c9a35a'),1.15,1.52,6.324,0,{z:'bed'});L.add(P.roundRug(.62,'#d9cfbb'),2.0,0,7.18,0,{d:24});L.add(P.picture('pic2',.42,.53,m.blackM,'#ffffff',.018),2.0,1.72,9.796,PI,{z:'bed'});
 L.add(P.table(1.0,.52,.74,OAK,{l:.045}),.62+.0,0,7.30-.35,0,{});L.add(P.stool(.45,OAK),.95,0,7.45);
 L.add(P.rod(2.1),.11,2.44,8.15,PI/2);L.add(P.curtain(m.curt,.52,2.36),.12,.05,7.20+.02,PI/2,{c:'#54708a',d:20});L.add(P.curtain(m.curt,.52,2.36),.12,.05,9.12,PI/2,{c:'#54708a',d:20});for(const z of[7.22,9.12])L.add(g=>g.col(-.05,.05,0,2.4,-.25,.25,{climb:1,thin:1,scr:'curtain'}),.12,0,z);
 // ================= ВАННАЯ =================
 L.add(P.tub(),5.98,0,8.12,PI,{d:26});L.add(P.basin(.62,'#7f9f97'),4.745,0,7.15,PI/2);L.add(P.mirrorF(.52,.72,'#c9a35a'),4.524,1.45,7.15,PI/2,{z:'bath'});L.add(P.washer(),4.80,0,7.82,PI/2);L.add(P.toilet(),6.70,0,7.02,-PI/2);L.add(P.spotCeil(),5.75,H,7.2);L.add(P.pipeRail(.46,.75),7.02,.95,7.62,-PI/2);L.add(P.towel('#c9785a',.40,.5),6.99,1.64,7.62,-PI/2,{d:20});
 L.add(P.shelf(.9,.16,'#dcd3c2'),6.0,1.42,8.5,PI);L.add(P.rug(.8,.5,m.pile),5.85,0,7.42,0,{c:'#8fb0ac',d:26});L.add(P.hamper('#d9bf93'),6.78,0,6.55);L.add(P.vent(),6.6,2.35,6.324,0,{z:'bath'});
 L.add(g=>{g.tint('#ffffff');for(let i=0;i<70;i++){const a=rnd(TAU),r=Math.sqrt(rnd());g.sph(m.wax,Math.cos(a)*r*.62,.40+rnd(.03),Math.sin(a)*r*.24,rnd(.025,.05),rnd(.02,.035),rnd(.025,.05),8,{nv:5})}},5.98,0,8.12,PI,{vl:true});L.add(g=>g.lathe(m.water,[[.64,0],[0,0]],28,{}),5.98,.385,8.12,0,{s:1,d:8,z:'bath'});
 // ================= КЛАДОВКА =================
 L.add(P.bookcase(1.1,1.9,.40,4,OAK,{fill:(g,i,y,x0,x1,d)=>{if(i===0)g.at(-.2,y,0,0,.05,0,1,P.boxShut(.46,.34,.34,'toysL'));if(i===1){g.at(-.25,y,0,0,-.06,0,1,P.boxShut(.4,.28,.32,'fragile'));g.at(.2,y,0,0,.1,0,1,P.can('peas',.04,.11));g.at(.3,y,.05,0,.6,0,1,P.can('cond',.038,.09))}if(i===2){for(let q=0;q<6;q++)g.at(-.42+q*.10,y,.05,0,rnd(6),0,1,P.jar(pick(['#7a2a30','#a86a2a','#5d7a3a']),'#d9a441',q%2?'ljam':'lhoney'));g.at(.3,y,0,0,.1,0,1,P.boxShut(.28,.2,.26))}if(i===3)g.at(.0,y,0,0,.0,0,1,P.boxShut(.6,.3,.34,'fishL'))}}),1.15,0,4.73,0,{d:18});
 L.add(P.boxShut(.55,.40,.42,'fragile'),.42,0,5.78,.15);L.add(P.boxShut(.42,.30,.34,'toysL'),.46,.402,5.80,-.2);L.add(P.boxOpen(.50,.36,.42,{cell:'toysL',a:2.3,b:1.9,s:2.1}),1.35,0,5.80,PI+.1,{d:24});
 L.add(g=>{g.tint('#8a8f94');for(const s of[-1,1]){g.cylT(m.steelD,[s*.2,0,.0],[s*.16,1.7,-.32],.014,8);g.cylT(m.steelD,[s*.2,0,-.62],[s*.16,1.7,-.34],.011,8)}for(let i=0;i<5;i++)g.b(m.steelD,-.19,.19,.28+i*.3,.295+i*.3,-.05-i*.055,.03-i*.055,.003)},2.35,0,6.05,PI/2*0+PI*.5,{d:14});
 // ================= БАЛКОН =================
 const bz=-1.5;L.add(P.plane(m.deck,.6,5.6,bz,0,-.02,1,{}),0,0,0,0,{z:'balcony',d:20});L.cols.push({p:[3.1,-.27,-.75],h:[2.6,.25,.85],x:[1,0,0],y:[0,1,0],z:[0,0,1],floor:1,mat:'wood'});
 L.add(P.wall(m.brick,'x',-.30,-.6,9.4,-3,5.6,-1,[[1.3,3.3,.8,2.3],[4.15,4.95,0,2.15],[6.6,8,1.08,2.3]]),0,0,0,0,{z:'balcony',big:'w',d:14});reveal(L,'x',-.30,-.13,W1,m.concrete,'balcony');reveal(L,'x',-.3,0,BD,m.plaster,'balcony',{floor:m.concrete});
 L.add(g=>{for(const x of[.6,5.6]){g.b(m.brick,x-.10,x+.10,-3,3.0,bz-.05,-.3,.004,{c:1})}g.b(m.concrete,.5,5.7,-.30,-.02,bz-.08,0,.006,{skip:'y+'});g.b(m.concrete,.5,5.7,2.72,2.92,bz-.08,0,.006)},0,0,0,0,{z:'balcony',d:12});
 L.add(g=>{g.tint('#54606a');for(let i=0;i<25;i++){const x=.78+i*.194;g.b(m.iron,x-.007,x+.007,.0,.98,bz+.02,bz+.034,.002)}g.b(m.iron,.7,5.5,.98,1.03,bz-.005,bz+.06,.006,{c:{top:1}});g.b(m.iron,.7,5.5,.06,.09,bz+.012,bz+.042,.003);g.tint(1);g.col(.7,5.5,0,1.0,bz,bz+.05);g.b(m.snow,.72,5.48,1.03,1.052,bz-.002,bz+.056,.010)},0,0,0,0,{z:'balcony',d:14});
 L.add(g=>{for(let i=0;i<46;i++){const x=.78+i*.103,y=.96-.05*Math.abs(Math.sin(i*.62))-.02;g.tint(['#ffd9a0','#ffc98a','#ff8a6a','#8ab8ff'][i%4]);g.sph(m.eGar,x,y,bz+.072,.007,.010,.007,6,{nv:4})}g.tint(1)},0,0,0,0,{z:'balcony',vl:true});for(let i=0;i<9;i++)L.light('bg'+i,{p:[1.0+i*.52,.92,bz+.12],c:['#ffcf94','#ffb27a','#a8c4ff'][i%3],I:.030,size:.02,range:3.5,grp:2});
 L.add(g=>{for(let i=0;i<5;i++)g.b(m.snow,.62+rnd(.0,.02),1.2+i*.9,-.02,.004+rnd(.012),bz,-.95+rnd(.3),.01,{skip:'y-'})},0,0,0,0,{z:'balcony',d:12});
 L.add(P.boxShut(.52,.42,.40,'fishL'),1.05,-.02,-.62,.1,{z:'balcony'});L.add(P.boxShut(.40,.32,.34,'fragile'),1.02,.402,-.60,-.15,{z:'balcony'});L.add(P.stool(.45,BIR),2.35,-.02,-.75,.3,{z:'balcony'});L.add(P.plant('fern','#a8583f',1.0),5.15,-.02,-.55,0,{z:'balcony'});L.add(P.plant('sans','#7f8a90',1.0),4.85,-.02,-1.2,0,{z:'balcony'});
 // ---- подвижные вещи ----
 const O=(k,f,x,y,z,ry,o)=>L.obj(k,f,x,y,z,ry??rnd(TAU),o);
 O('vase',P.vase('#2f6f9e',0),.115,1.522,1.95);O('nest',P.nesting(0),.11,1.522,2.22);O('nest',P.nesting(1),.11,1.522,2.33);O('nest',P.nesting(2),.11,1.522,2.43);O('fig',P.figCat('#d8b04a'),.11,1.522,2.62);O('vase',P.vase('#c26a4a',2),.115,1.522,2.92);O('snowg',P.snowglobe(),.11,1.522,2.78);
 O('mug',P.mug('#c2543c'),1.98,.442,2.60,.5);O('book',P.book(0),2.22,.442,2.20,.4);O('remote',P.remote(),1.86,.442,2.18,2.2);O('mandarin',P.mandarin(),2.12,.442,2.45);O('mandarin',P.mandarin(),2.18,.442,2.52);O('mandarin',P.mandarin(),2.05,.442,2.48);O('candle',P.candle(.09,.024,'#b5433a'),1.78,.442,2.42);
 O('frame',P.frame('ph0'),5.16,.462,.56,-PI/2-.3);O('frame',P.frame('ph3'),5.14,.462,1.98,-PI/2+.3);O('vase',P.vase('#d9d2c4',1),5.22,.462,.68);O('fig',P.figCat('#8a8f98'),5.10,.462,1.86,-PI/2);O('candle',P.candle(.13,.022),5.06,.462,.62);
 O('yarn',P.yarn('#c2543c'),3.05,.0,2.95);O('ball',P.ball('#d9a32e',.032),3.6,0,2.4);O('globe',P.globe(),1.62,2.075,4.23,2.4);O('vase',P.vase('#6a4f8a',0),2.30,2.075,4.22);O('boxs',P.boxShut(.24,.14,.18),2.72,2.075,4.24,.2);
 O('plantS',P.plant('sans','#c2543c',.5),1.75,.802,.10);O('plantS',P.plant('spider','#5f8a90',.5),2.75,.802,.10);O('frame',P.frame('ph2'),2.25,.802,.12,.1);
 // кухня
 O('salad',P.salad(),6.80,.7582,2.72);O('champB',P.bottle('#1f3a26','#d9b04a','lchamp',.32,.043),7.10,.7582,2.86,.4);for(const[x,z]of[[7.26,2.62],[7.33,2.70],[6.52,2.96]])O('champ',P.champ(),x,.7582,z);for(const[x,z]of[[6.55,2.52],[7.32,2.94],[6.93,3.03]])O('plate',P.plate(),x,.7582,z);O('fruit',P.fruitBowl(),7.08,.7582,2.50);O('candle',P.candle(.16,.013,'#c2342e'),6.95,.7582,2.92);O('candle',P.candle(.16,.013,'#c2342e'),6.62,.7582,2.86);
 O('mug',P.mug('#3f6f9e'),6.86,.902,.40);O('mug',P.mug('#e4dccb'),7.72,.902,.36);O('glassT',P.glassT(),7.84,.902,.30);O('bottleS',P.bottle('#c9a83a','#5d7a3a','lspice2',.24,.032),6.22,.902,.18);O('jar',P.jar('#a8402f','#d9a441','ljam'),6.10,.902,.24);O('can',P.can('sprat',.045,.035),8.62,.902,1.38);O('can',P.can('catcan',.04,.04),8.60,.902,1.72);O('cup',P.cup('#f3efe6'),8.55,.902,1.62);
 O('plantS',P.plant('spider','#d9a441',.45),7.0,1.082,.03);O('mug',P.mug('#8a5a8f'),7.62,1.082,.03);O('teapot',P.kettle('#dfe6e2'),8.10,.912,4.20,PI);O('cup',P.cup('#dfe6e2'),7.86,.912,4.12);O('cup',P.cup('#dfe6e2'),8.36,.912,4.14);O('vase',P.vase('#c9a24a',2),7.70,.912,4.24);O('candy',P.pack('candy',.20,.035,.13),8.26,.912,4.28,.1);
 O('plate',P.plate('#dfe6e2',.10),6.16,1.622,.10);O('glassT',P.glassT(),6.28,1.622,.10);O('glassT',P.glassT(),6.36,1.622,.09);O('feed',P.pack('feed',.17,.25,.08),8.66,1.862,2.05,-PI/2+.2);O('boxs',P.boxShut(.3,.2,.24),8.72,1.862,2.32,.1);
 // прихожая
 O('keys',P.phone(),7.78,.822,4.66,.4);O('vase',P.vase('#3f7a6a',1),8.08,.822,4.64);O('candle',P.candle(.08,.03,'#d9c9a2'),7.92,.822,4.62);
 // спальня
 O('lampT',P.tableLamp('#7fa39a','#f3e2c2',1.0),.72,.502,9.60,0);O('phone',P.phone(),.86,.502,9.48,.3);O('alarm',P.alarm(),3.22,.502,9.56,PI);O('book',P.book(3),3.36,.502,9.62,.2);O('glassT',P.glassT(),3.12,.502,9.66);
 O('laptop',P.laptop(),.62,.742,6.98,PI*0+.0,{});O('pencil',P.pencilCup(),.24,.742,6.86);O('mug',P.mug('#d9a441'),1.02,.742,6.90);O('perfume',P.shampoo('#d98aa8','#d9b46a'),.86,.872,6.52);O('snowg',P.snowglobe(),1.42,.872,6.50);O('frame',P.frame('ph1'),1.60,.872,6.50,.1);O('vase',P.vase('#e4dccb',0),.70,.872,6.50);O('jewel',P.boxShut(.16,.07,.11),1.15,.872,6.54,.1);
 O('teddy',P.teddy('#a8794c',1.0),2.34,.52,9.30,PI-.2);
 // ванная
 O('duck',P.duck(),5.40,.562,7.80,2);O('duck',P.duck(),6.55,.562,7.81,4);O('shamp',P.shampoo('#5fa3c9','#f3f1ec','lshamp2'),5.70,1.422,8.42);O('shamp',P.shampoo('#e08ab0','#f3f1ec','lshamp'),5.82,1.422,8.42);O('shamp',P.shampoo('#7fb58a','#3f6f5a'),5.94,1.422,8.42);O('duck',P.duck(),6.22,1.422,8.41);O('tooth',P.toothcup(),4.62,.802,6.92);O('soap',P.shampoo('#f3efe6','#c0c6cc'),4.62,.802,7.36);O('tproll',P.tproll(),6.92,.806,6.94,PI/2*0);O('tproll',P.tproll(),6.92,.806,7.10);O('jar',P.jar('#e4dccb','#8fb0ac'),4.72,.852,7.72);O('vase',P.vase('#8fb0ac',2),4.68,.852,7.95);
 O('plantS',P.plant('fern','#e4dccb',.5),.10,.802,8.35);O('fig',P.figCat('#c26a4a'),.10,.802,7.95,PI/2);
 // балкон
 O('jar',P.jar('#7a2a30','#d9a441','ljam'),.95,.722,-.55);
 // пылесос
 O('robo',P.vacuumR(),1.95,0,5.05,PI/2);
 // ---- места и события ----
 const M=(k,x,y,z,o={})=>L.marks.push({k,p:[x,y,z],...o});
 M('spawn',2.75,0,3.15,{ry:-2.4});M('nap',.62,.47,2.45,{ry:PI/2,n:'диван'});M('nap',2.3,.803,.12,{ry:.1,n:'подоконник над батареей'});M('nap',2.0,.53,8.5,{ry:1,n:'хозяйская кровать'});M('nap',-.12+5.05,1.47,4.10,{ry:2.6,n:'когтеточка'});
 M('door',4.55,0,0,{id:'balc',w:.8,ax:'x'});M('exit',3.2,1.05,-1.47,{});M('fish',.35,0,4.15,{});M('fish',8.45,2.33,.18,{});M('fish',4.10,2.23,8.0,{});M('fish',2.5,.0,5.95,{});M('fish',3.0,2.10,4.2,{});for(const[x,y,z]of[[.35,0,4.15],[8.45,2.33,.18],[4.10,2.23,8.0],[2.5,0,5.95],[3.0,2.10,4.2]])O('gfish',P.goldFish(),x,y,z,0,{});M('drink',5.80,.03,1.78,{ry:-PI/2});M('eat',5.80,.03,1.55,{ry:-PI/2});M('plug',.16,.0,.22,{});M('vacdock',1.95,0,5.05,{});M('switch',3.80,1.25,4.56,{z:'hall'});
 for(const[x,z,n]of[[.99,2.42,[1,0,0]],[.5,3.52,[0,0,1]],[.5,1.33,[0,0,-1]]])M('scr',x,.32,z,{t:'sofa',n,w:n[0]?1.9:.8,d:.45});M('scr',3.62,.3,1.30,{t:'chair',n:[-.52,0,.85],w:.6,d:.35});M('scr',2.0,.32,7.68,{t:'bed',n:[0,0,-1],w:1.4,d:.35});
 // двери-полотна: приоткрыты
 L.obj('door',P.door(.78,2.02),3.96,0,4.46,-1.95+.0,{hinge:1,w:.78});L.obj('door',P.door(.78,2.02,{glass:1}),6.99,0,4.46,PI+1.75,{hinge:1,w:.78});L.obj('door',P.door(.78,2.02),3.21,0,6.26,-1.25,{hinge:1,w:.78,ajar:1});L.obj('door',P.door(.73,2.02),5.21,0,6.26,-1.60,{hinge:1,w:.73});L.obj('door',P.door(.68,2.02),2.84,0,5.69,PI/2+.42,{hinge:1,w:.68,ajar:1});
 L.obj('bdoor',P.bdoor(.80,2.13),4.16,0,-.08,0,{hinge:1,w:.80});
 return L};
