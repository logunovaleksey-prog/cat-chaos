/* Кошачий беспредел 16-бит: боссы зон 3–5, выбор зоны, финал, музыка */
'use strict';
const ZN={1:['КВАРТИРА','ДОЙДИ ДО ВЫХОДА!'],2:['ДОМ С БУБЛИКОМ','ПРЯЧЬСЯ ОТ ПСА В КОРОБКУ!'],3:['КРЫШИ','НЕ УПАДИ! ВЕРЁВКИ ПРУЖИНЯТ'],4:['ПОДВАЛ','ЛАПОЙ ПО ВЕНТИЛЮ - ПАР УЙДЁТ'],5:['РЫБНЫЙ РЫНОК','НАВЕСЫ ПРУЖИНЯТ. ПОЛКАН НЕ СПИТ']};
const ZS=['','КВАРТИРА','БУБЛИК','КРЫШИ','ПОДВАЛ','РЫНОК'];
const BN={1:['ПЫЛЕСОСИЩЕ','СКИДЫВАЙ НА НЕГО КНИГИ'],2:['ЗЛОЙ ВЕНИК','ПРЫГНИ НА НЕГО, КОГДА УСТАНЕТ'],3:['КОРОЛЬ ГОЛУБЕЙ','УВЕРНИСЬ И ПРЫГНИ СВЕРХУ'],4:['КРЫСИНЫЙ КОРОЛЬ','ВЕРНИ ЕМУ СЫР ЛАПОЙ'],5:['КАПИТАН КРАБ','КЛЕШНЯ ЗАСТРЯЛА - БЕЙ!']};
const NBZ={3:[['ТЁТЯ ЛЮБА','КТО ТОПАЕТ ПО КРЫШЕ?!'],['ДВОРНИК','ОПЯТЬ КОТЫ!'],['АСТРОНОМ','НЕ ЗАСЛОНЯЙ ЛУНУ!'],['ТЁТЯ ЛЮБА','У МЕНЯ ПОТОЛОК СЫПЕТСЯ!'],['ДВОРНИК','СЕЙЧАС ШВАБРУ ВОЗЬМУ!'],['ГОЛУБЯТНИК','МОИ ГОЛУБИ!!!']],
 4:[['САНТЕХНИК','ЧТО ЗА ГРОХОТ?!'],['ТЁТЯ ЗОЯ','МОИ ОГУРЦЫ!'],['САНТЕХНИК','ТРУБЫ НЕ ТРОГАЙ!'],['ТЁТЯ ЗОЯ','МОЁ ВАРЕНЬЕ!'],['КОТЕЛЬЩИК','ДАВЛЕНИЕ ПАДАЕТ!'],['ТЁТЯ ЗОЯ','СПУСКАЮСЬ СО СКАЛКОЙ!']],
 5:[['ПРОДАВЕЦ','ДЕРЖИ КОТА!'],['БОЦМАН','ПОЛУНДРА!'],['ПРОДАВЕЦ','МОЯ СЁМГА!'],['ПОВАР','ЭТО БЫЛ УЖИН!'],['БОЦМАН','СВИСТАТЬ ВСЕХ НАВЕРХ!'],['ПРОДАВЕЦ','ПОЛКАН, ФАС!']]};
function hitBoss(n,x,y,l){const b=boss;if(b.hp<=0||b.hitT>0)return false;b.hp-=n;b.hitT=1;shake=.5;SFX.boom();burst(x,y,[C.y1,C.white,C.r1],20,120);addChaos(300,x,y-26,l||'БАМ!');if(b.hp<=0){b.dead=1;b.t=0;stopMusic();setTimeout(()=>SFX.life(),600);}return true;}
function bossDie(dt,cy){const b=boss;b.t+=dt;if(Math.random()<.45)burst(b.x+(Math.random()-.5)*70,(cy||FLOOR-30)+(Math.random()-.5)*50,[C.y1,C.o1,C.r1,C.white],4,90);if(Math.random()<.1)SFX.boom();if(b.t>2.6)finishAct(true);}
function arena(c0,x){Object.assign(cat,{x:x||20,b:FLOOR,vx:0,vy:0,climb:null,slam:0,dashT:0,on:null,tr:[]});parts=[];pops=[];foes=[];shots=[];cam=0;setState('bossIntro');playMusic('boss');}
const BP3=[{x:18,y:116,w:70},{x:232,y:116,w:70},{x:122,y:88,w:76}];
/* ---------- 3: Король голубей ---------- */
function kingS(f){return spr(110,92,g=>{const a=c9('#6d6d92'),b=c9('#9292b6'),c=c9('#b6b6db'),d=c9('#494970');const u=f===0?-26:f===1?-4:20;
 tri(g,6,58,30,48,30,64,d);tri(g,2,64,30,52,30,68,a);
 E(g,48,54,26,20,d);E(g,48,52,26,18,a);E(g,46,48,22,13,b);E(g,42,44,14,7,c);
 E(g,66,50,13,14,c9('#249270'));E(g,68,46,11,10,c9('#49b692'));E(g,70,54,8,7,c9('#9249b6'));for(let i=0;i<8;i++)P(g,62+i*2,44+(i%3)*3,c9('#92dbb6'));
 E(g,78,28,13,12,d);E(g,78,27,12,11,a);E(g,76,24,9,6,b);
 E(g,82,25,5,5,C.white);E(g,83,25,3.4,3.6,C.r1);R(g,82,23,3,4,C.ink);P(g,82,23,C.white);Ln(g,75,18,87,22,C.ink,2);
 tri(g,88,26,104,31,88,34,C.o2);tri(g,88,26,104,31,90,29,C.y1);R(g,86,27,3,3,C.white);
 tri(g,66,18,69,4,73,16,C.y2);tri(g,73,16,78,0,83,15,C.y2);tri(g,83,15,89,5,90,19,C.y2);R(g,66,14,25,6,C.y2);R(g,66,14,25,1,C.y1);R(g,66,18,25,2,C.o1);for(const x of[69,78,87])P(g,x,16,C.r1);P(g,78,17,C.c2);P(g,69,4,C.white);P(g,78,1,C.white);P(g,88,5,C.white);
 if(f<3){tri(g,28,44,58,46,18,44+u,C.ink);tri(g,30,44,56,46,20,44+u,c);tri(g,30,46,50,47,22,46+u*.7,b);tri(g,34,48,46,48,26,48+u*.45,d);for(let i=0;i<4;i++)Ln(g,36+i*5,46,24+i*6,45+u*(.9-i*.12),d);}
 else{E(g,42,52,18,10,d);E(g,42,51,17,8,b);for(let i=0;i<4;i++)Ln(g,28+i*7,52,34+i*7,58,d);}
 for(const x of[44,56]){Ln(g,x,70,x,82,C.pink2,2);Ln(g,x-4,83,x+6,83,C.pink2,2);}
},C.ink);}
let KNG=null;function startPigeon(){KNG=KNG||[0,1,2,3].map(kingS).map(c=>[c,flipC(c)]);const w0=mk(VW,VH),g=w0[1],L={amb:[.5,.52,.86],pts:[{x:54,y:110,r:80,c:[1,.4,.5],k:.5},{x:266,y:110,r:80,c:[.3,.9,1],k:.5},{x:160,y:80,r:90,c:[1,.8,.5],k:.4}],cones:[]};
 roofB(g,-6,VW+6,182,0,41,L);const f=mk(VW,VH),q=f[1];for(const p of BP3){shelfPix(q,p.x,p.y,p.w);R(q,p.x+8,p.y+3,3,182-p.y,C.ink);R(q,p.x+p.w-11,p.y+3,3,182-p.y,C.ink);R(q,p.x+9,p.y+3,1,182-p.y,C.grey);R(q,p.x+p.w-10,p.y+3,1,182-p.y,C.grey);for(let y=p.y+16;y<176;y+=22){Ln(q,p.x+9,y,p.x+p.w-10,y+16,C.grey3);}}bossBg=litLevel(w0[0],f[0],[],L,[4,3]);
 const L3=LV;boss={type:'pigeon',plats:BP3,hp:5,hitT:0,t:0,x:240,y:70,dir:-1,st:'fly',st0:0,egg:1.4,w:80,sky:q=>L3.sky&&L3.sky(q,1900+frameN*.2),upd(dt){const b=this,c=cat,cx=c.x+9;if(b.hp<=0){b.y=Math.min(FLOOR-34,b.y+90*dt);bossDie(dt,b.y);return;}b.hitT=Math.max(0,b.hitT-dt);b.st0+=dt;const k=1+(5-b.hp)*.16;
  if(b.st==='fly'){const tx=cx+Math.sin(b.st0*1.7)*70;b.x+=clamp(tx-b.x,-90*k*dt,90*k*dt);b.y+=(62+Math.sin(b.st0*3)*8-b.y)*Math.min(1,dt*4);if(Math.abs(cx-b.x)>8)b.dir=Math.sign(cx-b.x);b.egg-=dt;if(b.egg<=0){b.egg=1.5/k;shots.push({k:'egg',x:b.x-b.dir*10,y:b.y+26,vx:b.dir*20,vy:30});SFX.coo();}if(b.st0>3.6/k){b.st='aim';b.st0=0;SFX.caw();pop(b.x,b.y-40,'КУРЛЫК!!!',C.r1);}}
  else if(b.st==='aim'){b.y-=26*dt;b.x+=clamp(cx-b.x,-150*dt,150*dt);if(b.st0>.62){b.st='dive';b.st0=0;}}
  else if(b.st==='dive'){b.y+=370*k*dt;if(b.y>=FLOOR-34){b.y=FLOOR-34;b.st='stuck';b.st0=0;shake=.4;SFX.boom();burst(b.x,FLOOR-2,[C.grey,C.off,C.r2],16,90);pop(b.x,b.y-44,'ЗАСТРЯЛ!',C.g1);}}
  else if(b.st==='stuck'){if(b.st0>2.1/k){b.st='rise';b.st0=0;}}
  else{b.y-=150*dt;if(b.y<70){b.st='fly';b.st0=0;}}
  const dx=cx-b.x,hx=30,top=b.y-(b.st==='stuck'?22:14);if(Math.abs(dx)<hx&&c.b>top-4&&c.b-14<b.y+30){if(c.vy>30&&c.b<top+20){c.vy=-300;c.slam=0;c.abil=1;if(b.st==='stuck'||b.st==='dive'){if(hitBoss(1,b.x,b.y))for(let i=0;i<14;i++)parts.push({x:b.x+(Math.random()-.5)*50,y:b.y-10,vx:(Math.random()-.5)*90,vy:-60*Math.random(),col:i%2?C.white:C.grey,t:1.6,kind:'feather'});b.st='rise';b.st0=0;}else{SFX.stomp();}}else if(b.st!=='stuck'&&b.st!=='rise'&&b.hitT<=0)hurt(dx>0?1:-1);}
  updShots(dt);},
 slam(x,y){if(this.st==='stuck'&&Math.abs(x-this.x)<56){hitBoss(1,this.x,this.y);this.st='rise';this.st0=0;}},
 draw(g){const b=this;if(b.hp<=0&&b.t>2.2)return;drawShadow(g,b.x,FLOOR+1,Math.max(10,Math.round(34-(FLOOR-b.y)*.14)));if(b.st==='aim'&&frameN%8<5){const x=Math.round(b.x);tri(g,x-7,FLOOR-14,x+7,FLOOR-14,x,FLOOR-4,C.r1);}drawShots(g);if(b.hitT>0&&frameN%4<2)return;const f=b.st==='dive'||b.st==='stuck'?3:[0,1,2,1][(frameN>>2)%4],im=KNG[f][b.dir>0?0:1];g.save();g.translate(Math.round(b.x+(b.st==='stuck'?Math.sin(frameN*.6)*2:0)),Math.round(b.y));if(b.st==='dive'||b.st==='stuck')g.rotate(b.dir*.9);if(b.hp<=0)g.rotate(b.t*2);g.drawImage(im,-55,-52);g.restore();if(b.st==='stuck')for(let i=0;i<3;i++){const a=frameN*.12+i*2.1;T(g,'*',b.x+Math.cos(a)*22,b.y-46+Math.sin(a)*5,C.y1,{outline:C.ink});}}};arena();}
/* снаряды */
function updShots(dt){const c=cat;for(const s of shots){s.t=(s.t||0)+dt;s.x+=s.vx*dt;if(s.k==='egg'){s.vy+=300*dt;s.y+=s.vy*dt;if(s.y>=FLOOR-3){s.dead=1;burst(s.x,FLOOR-2,[C.y1,C.white,C.off],9,60);SFX.thud();}}
  else if(s.k==='cheese'){s.vy+=420*dt;s.y+=s.vy*dt;if(s.y>=FLOOR-9){s.y=FLOOR-9;s.vy=-Math.abs(s.vy)*(s.back?.6:.72);if(Math.abs(s.vy)<40)s.vy=-(s.hop||150);SFX.land();}if(s.x<-20||s.x>VW+20)s.dead=1;}
  else if(s.k==='wave'){if(s.x<-10||s.x>VW+10)s.dead=1;}
  else if(s.k==='bub'){s.y+=Math.sin(s.t*4)*22*dt+s.vy*dt;if(s.t>5)s.dead=1;}
  const w={egg:5,cheese:9,wave:8,bub:7}[s.k];if(!s.dead&&!s.back&&Math.abs(s.x-(c.x+9))<w+6&&c.b>s.y-w&&c.b-15<s.y+w){if(s.k==='bub'&&c.vy>40&&c.b<s.y){s.dead=1;c.vy=-250;c.abil=1;SFX.boing();}else{hurt(c.x+9>s.x?1:-1);if(s.k!=='wave')s.dead=1;}}}shots=shots.filter(s=>!s.dead);}
function drawShots(g){for(const s of shots){const x=Math.round(s.x),y=Math.round(s.y);if(s.k==='egg'){E(g,x,y,4,5,C.ink);E(g,x,y,3,4,C.white);P(g,x-1,y-2,C.white);P(g,x+1,y+1,C.beige);}
  else if(s.k==='cheese'){g.save();g.translate(x,y);g.rotate(Math.round(s.x*.12/(Math.PI/4))*(Math.PI/4));E(g,0,0,10,10,C.ink);E(g,0,0,9,9,C.y2);E(g,-1,-1,7,7,C.y1);for(const[a,b,r]of[[-3,-2,2],[3,2,2.4],[2,-4,1.4],[-2,4,1.6]])E(g,a,b,r,r,C.o1);g.restore();if(s.back&&frameN%2)P(g,x-s.vx*.05,y,C.white);}
  else if(s.k==='wave'){for(let i=0;i<5;i++){const h=10-Math.abs(i-2)*3+(frameN&1);R(g,x-10+i*4,FLOOR-h,4,h,i%2?C.white:C.c1);R(g,x-10+i*4,FLOOR-h,4,2,C.white);}}
  else{E(g,x,y,8,8,'rgba(182,255,255,.35)');for(let a=0;a<18;a++)P(g,x+Math.cos(a/18*TAU)*7.4,y+Math.sin(a/18*TAU)*7.4,a%3?C.c1:C.white);R(g,x-4,y-4,2,2,C.white);}}}
/* ---------- 4: Крысиный король ---------- */
const BP4=[{x:14,y:124,w:64},{x:242,y:124,w:64},{x:112,y:92,w:96}];
function startRat(){const a=mk(VW,VH),w=a[1],f=mk(VW,VH),g=f[1],r=rnd(5),L={amb:[.30,.30,.52],pts:[],cones:[]};for(let y=0,k=0;y<182;y+=7,k++)for(let x=(k%2)*-8;x<VW;x+=16){const q=r();R(w,x,y,16,7,c9('#240049'));R(w,x,y,15,6,q<.14?c9('#926d6d'):q<.3?c9('#494949'):c9('#6d4949'));R(w,x,y,15,1,c9('#926d6d'));}
 R(w,0,182,VW,42,c9('#49496d'));R(w,0,182,VW,2,C.off);for(let i=0;i<900;i++)P(w,r()*VW,185+r()*38,r()<.5?C.grey3:c9('#6d6d92'));pipeH(g,0,20,VW,c9('#926d49'),c9('#dbb66d'),c9('#6d4924'));for(const p of BP4)pipeH(g,p.x,p.y,p.w,c9('#498f6d'),c9('#92dbb6'),c9('#246d49'));pipeV(g,40,134,48,c9('#498f6d'),c9('#92dbb6'),c9('#246d49'));pipeV(g,270,134,48,c9('#498f6d'),c9('#92dbb6'),c9('#246d49'));
 // сырная гора
 for(let i=0;i<9;i++){const x=128+i*8,h=8+((i*37)%18);tri(g,x,182,x+22,182,x+4,182-h,i%2?C.y2:C.o1);tri(g,x+2,181,x+18,181,x+5,184-h,C.y1);E(g,x+8,178,2,1.6,C.o1);}for(const x of[6,300]){R(g,x,166,16,16,C.ink);E(g,x+8,168,8,7,C.ink);}bulb(g,160,48,L,1);bulb(g,40,54,L,.6);bulb(g,280,54,L,.6);bossBg=litLevel(a[0],f[0],[],L,[5,5]);
 boss={type:'rat',plats:BP4,hp:5,hitT:0,t:0,x:262,dir:-1,st:'idle',st0:0,n:0,y:0,vy:0,w:80,upd(dt){const b=this,c=cat,cx=c.x+9;if(b.hp<=0){bossDie(dt);return;}b.hitT=Math.max(0,b.hitT-dt);b.st0+=dt;const k=1+(5-b.hp)*.15;b.vy+=700*dt;b.y=Math.min(0,b.y+b.vy*dt);if(b.y===0)b.vy=0;
  if(b.st==='idle'){b.dir=Math.sign(cx-b.x)||1;if(b.st0>1/k){b.st='throw';b.st0=0;b.sh=0;}}
  else if(b.st==='throw'){b.dir=Math.sign(cx-b.x)||1;if(!b.sh&&b.st0>.45){b.sh=1;b.n++;shots.push({k:'cheese',x:b.x+b.dir*44,y:FLOOR-46,vx:b.dir*(112+Math.random()*30)*k,vy:-150,hop:120+Math.random()*50});SFX.paw();pop(b.x,FLOOR-76,'НА, ЛОВИ!',C.y1);}if(b.st0>1.5/k){b.st0=0;b.sh=0;if(b.n%3===0){b.st='warn';SFX.roar();}else b.st='throw';}}
  else if(b.st==='warn'){if(b.st0>.7){b.st='run';b.st0=0;b.dir=b.x>160?-1:1;if(foes.length<2){foes.push({k:'rat',x:b.x>160?20:300,y:FLOOR,x0:8,x1:312,t:0,dir:b.x>160?1:-1,vx:0,vy:0,hp:1,y0:FLOOR,dead:0});}}}
  else if(b.st==='run'){b.x+=b.dir*190*k*dt;if(b.dir<0&&b.x<58||b.dir>0&&b.x>262){b.x=b.dir<0?58:262;b.st='idle';b.st0=0;}}
  else if(b.st==='dizzy'){if(b.st0>1.5){b.st='idle';b.st0=0;}}
  for(const s of shots)if(s.back&&Math.abs(s.x-b.x)<42&&s.y>FLOOR-62){s.dead=1;hitBoss(1,b.x,FLOOR-40,'СЫРОМ!');b.st='dizzy';b.st0=0;}
  const dx=cx-b.x;if(Math.abs(dx)<44&&c.b>FLOOR-40&&b.hitT<=0){if(c.vy>30&&c.b<FLOOR-22){c.vy=-300;c.slam=0;c.abil=1;if(b.st==='dizzy')hitBoss(1,b.x,FLOOR-40);else{SFX.stomp();if(!(b.ht>0)){b.ht=2;pop(cx,c.b-24,'ВЕРНИ ЕМУ СЫР!',C.c1);}}}else if(b.st!=='dizzy')hurt(dx>0?1:-1);}b.ht=Math.max(0,(b.ht||0)-dt);
  updFoes(dt);updShots(dt);},
 paw(x0,x1,y0,y1){for(const s of shots)if(s.k==='cheese'&&!s.back&&s.x>x0-10&&s.x<x1+10&&s.y>y0-8&&s.y<y1+8){s.back=1;s.vx=Math.sign(this.x-(cat.x+9))*230;s.vy=-150;SFX.stomp();addChaos(50,s.x,s.y-14,'ОТБИЛ');}},
 dash(x,y){this.paw(x-16,x+16,y-26,y+2);},
 draw(g){const b=this;drawShots(g);for(const f of foes)drawFoe(g,f,0);if(b.hp<=0&&b.t>2.2)return;const x=Math.round(b.x),y=Math.round(FLOOR+b.y)+1;drawShadow(g,x,FLOOR+1,44);if(b.hitT>0&&frameN%4<2)return;const m=S16.ratking&&S16.ratking.m,run=b.st==='run',i=run?frameN*.4:frameN*.06,q=run?2+Math.floor(i)%8:Math.floor(i)%2;
  // мантия
  const d=b.dir,sw=Math.round(Math.sin(frameN*.12)*2);g.save();if(b.hp<=0){g.translate(x,y-20);g.rotate(b.t*1.4);g.translate(-x,-(y-20));}spr16(g,'ratking',run?'run':'idle',i,x,y,d);for(let k=0;k<30;k++){const u=k/29,px=x-d*(2+u*46),h=20+u*8,yy=y-46+u*6+Math.round(Math.sin(u*5+frameN*.15)*1.6);R(g,px,yy-1,1,h+2,C.ink);R(g,px,yy,1,h,k%6<2?C.r1:C.r2);R(g,px,yy+h-4,1,4,k%5?C.white:C.ink);}
  const h=m&&m.hd?m.hd[q]:[40,-50],hx=x+d*h[0],hy=y+h[1]-1;for(const e of[-5,0,5]){tri(g,hx+e-3,hy,hx+e+3,hy,hx+e,hy-8,C.ink);tri(g,hx+e-2,hy,hx+e+2,hy,hx+e,hy-7,C.y2);}R(g,hx-8,hy-1,17,5,C.ink);R(g,hx-7,hy-1,15,4,C.y2);R(g,hx-7,hy-1,15,1,C.y1);P(g,hx-4,hy+1,C.r1);P(g,hx,hy+1,C.c2);P(g,hx+4,hy+1,C.r1);g.restore();
  if(b.st==='throw'&&!b.sh)E(g,x+d*46,y-52,8,8,C.y2);if(b.st==='warn'&&frameN%8<5)T(g,'!!!',x,y-76,C.r1,{align:'center',outline:C.ink,size:16});if(b.st==='dizzy')for(let k=0;k<3;k++){const a=frameN*.12+k*2.1;T(g,'*',hx+Math.cos(a)*14,hy-14+Math.sin(a)*4,C.y1,{outline:C.ink});}}};arena();}
/* ---------- 5: Капитан Краб ---------- */
const BP5=[{x:20,y:128,w:58},{x:242,y:128,w:58},{x:126,y:96,w:68}];
function crabKing(f){return spr(140,84,g=>{const a=C.r2,b=C.r1,c=C.pink,d=C.r3;for(const s of[-1,1])for(let i=0;i<3;i++){const k=((f+i)%2)*2;Ln(g,70+s*(30+i*5),58,70+s*(42+i*7),66-k,a,3);Ln(g,70+s*(42+i*7),66-k,70+s*(46+i*8),80,d,3);}
 E(g,70,52,44,22,d);E(g,70,49,44,20,a);E(g,68,45,38,15,b);E(g,60,38,22,6,c);for(const[x,y]of[[44,52],[96,52],[56,58],[84,58],[104,46],[36,46]])E(g,x,y,3,2,d);
 R(g,46,58,48,5,C.ink);for(let i=0;i<8;i++){tri(g,48+i*6,58,53+i*6,58,50+i*6,62,C.white);}
 for(const s of[-1,1]){R(g,70+s*13-2,22,4,14,a);E(g,70+s*13,20,8,8,C.ink);E(g,70+s*13,20,7,7,C.white);E(g,70+s*13+2,21,3,3.4,C.ink);P(g,70+s*13+1,19,C.white);Ln(g,70+s*21,12,70+s*6,16,d,3);}
 // фуражка
 E(g,70,10,19,5,C.ink);E(g,70,8,18,6,C.white);R(g,52,10,37,5,cB);R(g,52,10,37,1,C.c2);R(g,58,15,25,2,C.ink);E(g,70,8,3.4,3.4,C.y2);R(g,69,4,3,8,C.y1);R(g,66,9,9,1,C.y1);
},C.ink);}
function clawS(o){return spr(44,40,g=>{E(g,20,22,16,13,C.r3);E(g,20,20,16,12,C.r2);E(g,18,17,13,8,C.r1);E(g,14,13,6,3,C.pink);tri(g,30,12,43,4+o,34,20,C.r2);tri(g,30,30,43,36-o,34,20,C.r2);tri(g,31,13,41,6+o,34,17,C.r1);R(g,30,18,8,5,C.ink);for(let i=0;i<3;i++){P(g,33+i*3,12+i+o,C.white);P(g,33+i*3,28-i-o,C.white);}},C.ink);}
let CRB=null;function startCrab(){CRB=CRB||{b:[0,1].map(crabKing),c:[0,3].map(clawS)};CRB.cf=CRB.c.map(flipC);const a=mk(VW,VH),w=a[1],f=mk(VW,VH),g=f[1],r=rnd(6),L={amb:[.88,.74,.78],pts:[],cones:[]};
 for(let x=-4;x<VW;x+=12){R(w,x,182,11,9,[C.w2,C.w1,C.w2,C.w3][(x*7)&3]);R(w,x,182,11,1,C.cream);R(w,x,190,11,2,C.w5);}R(w,0,192,VW,4,C.w5);for(let x=14;x<VW;x+=56){R(w,x,196,10,28,C.ink);R(w,x+1,196,8,28,C.w4);R(w,x+2,196,2,28,C.w2);}
 for(const p of BP5){R(g,p.x,p.y,p.w,7,C.ink);for(let i=0;i<p.w-2;i+=9)R(g,p.x+1+i,p.y,8,6,i%18?C.w2:C.w3);R(g,p.x+1,p.y,p.w-2,1,C.w1);if(p.x<200&&p.x>90){Ln(g,p.x+4,0,p.x+4,p.y,C.grey2);Ln(g,p.x+p.w-5,0,p.x+p.w-5,p.y,C.grey2);}else{for(const q of[6,p.w-10]){R(g,p.x+q,p.y+6,5,54,C.ink);R(g,p.x+q+1,p.y+6,2,54,C.w2);}}}bossBg=litLevel(a[0],f[0],[],L,[4,4]);const L5=LV;
 boss={type:'crab',plats:BP5,hp:6,mh:6,hitT:0,t:0,x:230,dir:-1,st:'walk',st0:0,w:88,cl:0,cx:0,cy:0,sky:q=>L5.sky&&L5.sky(q,2000),upd(dt){const b=this,c=cat,cx=c.x+9;if(b.hp<=0){bossDie(dt);return;}b.hitT=Math.max(0,b.hitT-dt);b.st0+=dt;const k=1+(6-b.hp)*.14;
  if(b.st==='walk'){b.x+=b.dir*46*k*dt;if(b.x<56)b.dir=1;if(b.x>264)b.dir=-1;if(b.st0>2.2/k){b.st0=0;if(b.hp<=4&&Math.random()<.4){b.st='bub';b.n=0;}else{b.st='lift';b.tx=clamp(cx,24,296);SFX.roar();}}}
  else if(b.st==='lift'){b.tx+=clamp(clamp(cx,24,296)-b.tx,-80*dt,80*dt);if(b.st0>.75/k){b.st='slam';b.st0=0;}}
  else if(b.st==='slam'){if(b.st0>.13){b.st='stuck';b.st0=0;shake=.5;SFX.boom();burst(b.tx,FLOOR-2,[C.w1,C.w3,C.c1],16,100);shots.push({k:'wave',x:b.tx-10,y:FLOOR-6,vx:-130*k},{k:'wave',x:b.tx+10,y:FLOOR-6,vx:130*k});pop(b.x,FLOOR-94,'ЗАСТРЯЛА!',C.g1);if(Math.abs(cx-b.tx)<20&&c.b>FLOOR-34)hurt(cx>b.tx?1:-1);}}
  else if(b.st==='stuck'){if(b.st0>2/k){b.st='walk';b.st0=0;b.dir=cx<b.x?-1:1;}}
  else if(b.st==='bub'){if(b.st0>.34){b.st0=0;b.n++;shots.push({k:'bub',x:b.x,y:FLOOR-52,vx:(cx<b.x?-1:1)*(50+Math.random()*60),vy:-10+Math.random()*16});SFX.boing();if(b.n>6){b.st='walk';}}}
  const dx=cx-b.x;if(Math.abs(dx)<44&&c.b>FLOOR-64&&b.hitT<=0){if(c.vy>30&&c.b<FLOOR-34){c.vy=-310;c.slam=0;c.abil=1;if(b.st==='stuck'){hitBoss(1,b.x,FLOOR-50);b.st='walk';b.st0=0;}else{SFX.clang();if(!(b.ht>0)){b.ht=2;pop(cx,c.b-24,'ЖДИ, ПОКА ЗАСТРЯНЕТ!',C.c1);}}}else if(b.st!=='stuck')hurt(dx>0?1:-1);}b.ht=Math.max(0,(b.ht||0)-dt);updShots(dt);},
 slam(x,y){if(this.st==='stuck'&&Math.abs(x-this.x)<60){hitBoss(1,this.x,FLOOR-50);this.st='walk';this.st0=0;}},
 draw(g){const b=this;drawShots(g);if(b.hp<=0&&b.t>2.2)return;const x=Math.round(b.x),bob=b.st==='walk'?((frameN>>3)&1):0;drawShadow(g,x,FLOOR+1,48);const bl=b.hitT>0&&frameN%4<2;g.save();if(b.hp<=0){g.translate(x,FLOOR-40);g.rotate(Math.min(3.1,b.t*2.4));g.translate(-x,-(FLOOR-40));}
  const arm=(sx,sy,ex,ey)=>{for(let i=1;i<5;i++){const u=i/5;E(g,sx+(ex-sx)*u,sy+(ey-sy)*u-Math.sin(u*Math.PI)*8,5,5,C.ink);E(g,sx+(ex-sx)*u,sy+(ey-sy)*u-Math.sin(u*Math.PI)*8,4,4,C.r2);}};
  const s=b.tx!==undefined&&b.st!=='walk'&&b.st!=='bub'?(b.tx<b.x?-1:1):0;let hx,hy;if(b.st==='lift'){hx=b.tx;hy=FLOOR-120;}else if(b.st==='slam'){hx=b.tx;hy=FLOOR-120+b.st0/.13*104;}else if(b.st==='stuck'){hx=b.tx+Math.sin(frameN*.7)*1.5;hy=FLOOR-14;}
  for(const q of[-1,1]){if(q===s)continue;const ex=x+q*54,ey=FLOOR-46+Math.sin(frameN*.1+q)*3;arm(x+q*34,FLOOR-40,ex,ey);if(!bl)g.drawImage((q>0?CRB.c:CRB.cf)[(frameN>>4)%2],ex-(q>0?14:30),ey-22);}
  if(!bl)g.drawImage(CRB.b[(frameN>>3)%2],x-71,FLOOR-84+bob);
  if(s){arm(x+s*30,FLOOR-46,hx,hy-10);g.save();g.translate(Math.round(hx),Math.round(hy));g.rotate(Math.PI/2);g.drawImage(CRB.c[b.st==='stuck'?0:1],-22,-21);g.restore();if(b.st==='lift'&&frameN%8<5)tri(g,hx-6,FLOOR-16,hx+6,FLOOR-16,hx,FLOOR-6,C.r1);}
  g.restore();if(b.st==='stuck'&&frameN%20<13)tri(g,x-5,FLOOR-100,x+5,FLOOR-100,x,FLOOR-92,C.g1);}};arena();}
function startBossN(){if(zone===1)startBoss();else if(zone===2)startBoss2();else[startPigeon,startRat,startCrab][zone-3]();Object.assign(cat,{slam:0,dashT:0,on:null,tr:[]});if(!boss.mh)boss.mh=5;}
const _drawBoss=drawBoss;drawBoss=function(g){if(boss.draw){boss.draw(g);for(const p of parts)if(p.kind==='debris')R(g,p.x,p.y,2,1,p.col);if(!cat.climb)drawShadow(g,cat.x+9,surfaceBelow(cat.x+9,cat.b),CD.fat?13:11);drawCatSpr(g,0);return;}_drawBoss(g);};
const _updBoss=updBoss;updBoss=function(dt){if(boss.upd){boss.upd(dt);return;}_updBoss(dt);};
const _updVacs=updVacs;updVacs=function(dt){_updVacs(dt);updWorld16(dt);};
/* ---------- музыка ---------- */
TRACKS.zone3={bpm:128,lead:[76,-1,-1,79,-1,-1,81,-1,79,-1,76,-1,74,-1,72,-1,74,-1,-1,76,-1,-1,79,-1,76,-1,74,-1,71,-1,-1,-1, 76,-1,-1,79,-1,-1,83,-1,84,-1,83,-1,79,-1,76,-1,81,-1,79,-1,76,-1,74,-1,72,-1,-1,-1,-1,-1,-1,-1],
 bass:[45,-1,52,45,-1,52,45,52,45,-1,52,45,-1,52,45,52,43,-1,50,43,-1,50,43,50,43,-1,50,43,-1,50,43,50, 41,-1,48,41,-1,48,41,48,41,-1,48,41,-1,48,41,48,40,-1,47,40,-1,47,40,47,45,-1,52,45,-1,52,45,47]};
TRACKS.zone4={bpm:112,lead:[57,-1,60,-1,63,-1,62,60,57,-1,-1,-1,56,-1,-1,-1,57,-1,60,-1,63,-1,66,65,63,-1,60,-1,57,-1,-1,-1, 69,-1,68,-1,69,72,-1,68,69,-1,-1,-1,63,-1,60,-1,62,-1,63,62,60,-1,57,-1,56,-1,57,-1,-1,-1,-1,-1],
 bass:[33,-1,33,45,-1,33,-1,45,33,-1,33,45,-1,33,32,44,33,-1,33,45,-1,33,-1,45,36,-1,36,48,-1,36,35,47, 38,-1,38,50,-1,38,-1,50,36,-1,36,48,-1,36,-1,48,34,-1,34,46,-1,34,-1,46,32,-1,32,44,33,-1,33,-1]};
TRACKS.zone5={bpm:152,lead:[79,-1,76,79,-1,76,79,-1,81,79,76,-1,74,-1,72,-1,74,-1,71,74,-1,71,74,-1,76,74,71,-1,69,-1,67,-1, 72,-1,76,-1,79,-1,84,-1,83,84,83,79,-1,76,79,-1,81,-1,77,81,-1,77,74,-1,76,74,72,-1,72,-1,-1,-1],
 bass:[48,55,48,55,48,55,48,55,53,57,53,57,48,55,48,55,43,50,43,50,43,50,43,50,52,55,52,55,45,52,43,50, 48,55,48,55,52,55,52,55,53,57,53,57,48,55,48,55,50,57,50,57,53,57,53,57,55,50,43,50,48,55,48,-1]};
/* ---------- выбор зоны ---------- */
const zPick=n=>{n=clamp(n,1,5);if(n>PR16.o){SFX.hurt();msg2='ПРОЙДИ ЗОНУ '+PR16.o;msg2T=1.6;return;}zone=n;SFX.select();};let msg2='',msg2T=0;
drawSelect=function(g){g.drawImage(SEL_BG,0,0);CATKEYS.forEach((k,i)=>{const x=12+i*102;if(i===selIdx)R(g,x-2,40,96,2,frameN%20<10?C.y1:C.y2);g.drawImage(i===selIdx?CARDS_ON[i]:CARDS_OFF[i],x-2,40);});
 const mx=12+selIdx*102+46;R(g,mx-12,32,24,9,C.r1);tri(g,mx-4,41,mx+4,41,mx,45,C.r1);T(g,'1P',mx,33,C.white,{align:'center'});
 for(let z=1;z<=5;z++){const x=3+(z-1)*63,on=zone===z,lk=z>PR16.o;R(g,x,204,62,19,C.ink);R(g,x+1,205,60,17,lk?C.grey3:on?C.r2:C.navy);if(on){R(g,x+1,205,60,1,C.pink);R(g,x+1,221,60,1,C.r3);}T(g,lk?'?':String(z),x+31,209,lk?C.grey:on?C.y1:C.off,{align:'center',outline:C.ink});if(on&&frameN%30<20){tri(g,x+9,208,x+9,218,x+14,213,C.y1);tri(g,x+53,208,x+53,218,x+48,213,C.y1);}}
 R(g,40,191,240,11,'rgba(0,0,36,.8)');if(msg2T>0){msg2T-=1/60;T(g,msg2,160,193,C.r1,{align:'center',outline:C.ink});}else T(g,frameN%240<120?'ЗОНА '+zone+': '+ZN[zone][0]:ABIL[CATKEYS[selIdx]],160,193,frameN%240<120?C.white:C.g1,{align:'center',outline:C.ink});if(PR16.h)T(g,'РЕКОРД '+PR16.h,316,22,C.c1,{align:'right',outline:C.ink});};
/* ---------- финал ---------- */
let END=null;function drawEnding(g){if(!END){const[c,q]=mk(VW,VH);dg(q,0,0,VW,140,[c9('#24249a'),c9('#6d49b6'),c9('#db6db6'),c9('#ff926d'),C.o1,C.y1]);E(q,160,136,40,40,C.y1);E(q,160,136,33,33,C.white);dg(q,0,140,VW,40,[C.o1,c9('#db6d92'),c9('#6d49b6'),c9('#24249a')]);for(let x=0;x<VW;x+=12){R(q,x,180,11,9,[C.w2,C.w1,C.w3][(x/12)%3|0]);R(q,x,180,11,1,C.cream);}R(q,0,189,VW,35,C.w5);for(let x=16;x<VW;x+=60){R(q,x,189,12,35,C.w4);R(q,x+1,189,3,35,C.w2);}END=c;}
 g.drawImage(END,0,0);const t=stateT;for(let y=142;y<178;y+=3)for(let i=0;i<7;i++){const x=((i*53+y*17+frameN*.3)%340)-10;R(g,x,y,10,1,Math.abs(x-155)<44?C.y1:c9('#db92b6'));}
 for(let i=0;i<4;i++){const x=((frameN*.25+i*97)%380)-30;g.drawImage(BIRDI?BIRDI.g[(frameN>>3)%3]:FISH[0],x,30+i*13+Math.sin(frameN*.03+i)*5);}
 // пир
 E(g,160,182,60,5,C.ink);E(g,160,180,59,5,C.off);E(g,160,179,52,3.6,C.white);for(let i=0;i<9;i++)g.drawImage(IT[i%3===2?'fishR':i%3?'lobst':'fishA'].img,112+i*10,172-(i%2)*4);const o=t<1.2?'walk':'eat';
 spr16(g,'persik',o,frameN*.12,t<1.2?40+t*46:95,181,1);spr16(g,'barsik',o,frameN*.12+1,t<1.2?300-t*56:226,181,-1);spr16(g,'stray',t<2.4?'sit':'eat',frameN*.1,272,181,-1);spr16(g,'bublik','sit',frameN*.04,42,181,1);
 if(t>.8)T(g,'КОШАЧИЙ БЕСПРЕДЕЛ',160,22,null,{size:16,align:'center',grad:[C.y1,C.y2,C.o1,C.r1],outline:C.r3,outline2:C.ink});if(t>1.8)T(g,'ВСЕ ЗОНЫ ПРОЙДЕНЫ!',160,46,C.white,{align:'center',outline:C.ink});if(t>2.6)T(g,'ОЧКИ '+score+'   РЕКОРД '+PR16.h,160,60,C.y1,{align:'center',outline:C.ink});if(t>3.4)T(g,'РЫНОК НАШ. РЫБЫ ХВАТИТ ВСЕМ.',160,200,C.c1,{align:'center',outline:C.ink});if(t>4.4&&frameN%40<28)T(g,'НАЖМИ B',160,212,C.white,{align:'center',outline:C.ink});}
function nextZone(){stopMusic();PR16.h=Math.max(PR16.h,score);PR16.o=Math.max(PR16.o,Math.min(5,zone+1));save16();if(zone<5){zone++;SFX.start();startAct(true);}else{setState('ending');playMusic('title');}}
