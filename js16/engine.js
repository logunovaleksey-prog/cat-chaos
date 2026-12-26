/* Кошачий беспредел 16-бит: новые механики — способности котов, ямы, движущиеся площадки, пружины, пар, враги, ящики, чекпойнты */
'use strict';
const PR16=(()=>{let d={o:2,h:0};try{d=Object.assign(d,JSON.parse(localStorage.getItem('catchaos16')||'{}'));}catch(e){}if(/[?&]all/.test(location.search))d.o=5;return d;})();
const save16=()=>{try{localStorage.setItem('catchaos16',JSON.stringify(PR16));}catch(e){}};
const ABIL={persik:'B В ВОЗДУХЕ - ПУЗО-БОМБА',barsik:'B В ВОЗДУХЕ - ДВОЙНОЙ ПРЫЖОК',stray:'B В ВОЗДУХЕ - РЫВОК'};
let foes=[],shots=[],chk=null,W16=0;
const inBoss=()=>state==='boss'||state==='bossIntro';
const FL0=[{x:-99,w:99999,y:FLOOR,gr:1}];
curPlats=function(){return inBoss()?(boss&&boss.plats||BOSS_PLATS):LV.all||LV.plats;};
const solids=()=>curPlats().concat(!inBoss()&&LV.nofloor?[]:FL0);
surfaceBelow=function(x,y){let best=!inBoss()&&LV.nofloor?999:FLOOR;for(const p of curPlats())if(!p.off&&x>=p.x&&x<=p.x+p.w&&p.y>=y-.5&&p.y<best)best=p.y;return best;};
platAt=function(y,tol){const cx=cat.x+cat.w/2;return curPlats().find(p=>!p.off&&Math.abs(p.y-y)<=tol&&cx>=p.x&&cx<=p.x+p.w);};
/* старт зоны */
const BUILD={1:()=>buildLevel1(),2:()=>buildLevel2(),3:()=>buildZone3(),4:()=>buildZone4(),5:()=>buildZone5()};
function prepZone(){const L=LV;L.mv=(L.mv||[]);L.all=L.plats.concat(L.mv);for(const c of L.crates||[]){c.hp=1;c.p={x:c.x,y:c.y-c.h,w:c.w,crate:c};L.all.push(c.p);}for(const p of L.all)p.off=0;
 foes=(L.foes||[]).map(f=>Object.assign({t:Math.random()*6,dir:-1,vx:0,vy:0,hp:1,y0:f.y,dead:0},f));shots=[];chk={x:24,b:cat.b};W16=0;for(const c of L.checks||[])c.on=0;for(const s of L.steams||[])s.off=0;for(const v of L.valves||[])v.on=0;for(const m of L.mv)Object.assign(m,{x0:m.x0===undefined?m.x:m.x0,y0:m.y0===undefined?m.y:m.y0,st:0,vy:0});
 if(L.start){cat.x=L.start[0];cat.b=L.start[1];chk={x:cat.x,b:cat.b};}cam=clamp(cat.x-120,0,L.w-VW);Object.assign(cat,{dist:0,idle:0,landT:0,hissT:0,dashT:0,slam:0,abil:1,tr:[],on:null});}
{startAct=function(keep){/* сборка зоны и сброс состояния */
 LV=(BUILD[zone]||BUILD[1])();bgL=LV.bg;dog=LV.dog?makeDog16(LV.dog):null;hidden=false;barks=0;actScore=0;computeCover(LV);grid=new Uint8Array(COLS*ROWS);
 cat={x:24,b:FLOOR,w:18,h:12,vx:0,vy:0,dir:1,onGround:true,climb:null,anim:0,pawT:0,clawT:0,clawCd:0,meowT:0,inv:0,pow:0,dropT:0,coyote:0,fallFrom:FLOOR,kbT:0,kbV:0};
 items=(LV.items||[]).map(([k,x,y])=>{const t=IT[k];return{t,x,y,w:t.w,h:t.h,vx:0,vy:0,state:'rest',plat:null,rot:0,scored:false,startY:y};});
 fish=(LV.fish||[]).map(([x,y])=>({x,y,got:0}));vals=(LV.vals||[]).map(([x,y])=>({x,y,got:0}));lifeUps=(LV.lifeUp||[]).map(([x,y])=>({x,y,got:0}));
 vacs=(LV.vacs||[]).map(v=>({x:v.x,x0:v.x0,x1:v.x1,dir:1,stun:0,beep:0}));
 parts=[];pops=[];shake=0;combo=0;comboT=0;mult=1;noise=0;anger=0;broken=0;torn=0;msg=null;timeLeft=LV.time||180;boss=null;
 if(!keep){score=0;fishN=0;lives=9;bonusLife=0;}prepZone();setState('intro');};}
/* ---------- кот ---------- */
updCat=function(dt){const L=held.has('left'),Rt=held.has('right'),U=held.has('up'),Dn=held.has('down'),c=cat;
 for(const k of['pawT','clawT','clawCd','meowT','inv','pow','dropT','coyote','landT','hissT'])c[k]=Math.max(0,(c[k]||0)-dt);
 if(pressed.has('A'))doPaw();if(held.has('C')||pressed.has('C'))doClaw();if(pressed.has('M'))doMeow();
 const spd=CD.speed*(c.pow>0?1.5:1),JV=300*Math.sqrt(CD.jump);c.climbMv=0;c.tr=c.tr||[];
 if(c.climb){const r=c.climb;if(L)c.dir=-1;if(Rt)c.dir=1;const side=platAt(c.b,7);c.slam=0;c.dashT=0;c.idle=0;
  if(pressed.has('B')){c.climb=null;c.vx=c.dir*spd;c.vy=-JV*.78;c.abil=1;SFX.jump();}
  else if((pressed.has('left')||pressed.has('right'))&&side){c.b=side.y;c.climb=null;c.onGround=true;c.vy=0;}
  else{if(U)c.b-=62*dt;else if(Dn)c.b+=80*dt;if(U||Dn){c.anim+=dt;c.climbMv=1;c.dist+=60*dt;}
   if(c.b-4<=r.y){const p=curPlats().find(p=>!p.off&&Math.abs(p.y-r.y)<=4&&c.x+9>=p.x-4&&c.x+9<=p.x+p.w+4);if(p){c.b=p.y;c.climb=null;c.onGround=true;c.vy=0;}else c.b=r.y+4;}
   const f=surfaceBelow(c.x+9,c.b-2);if(c.climb&&(c.b>=r.y+r.h||c.b>=f&&c.b>r.y+12)){c.b=Math.min(f,r.y+r.h);c.climb=null;c.onGround=c.b>=f-1;}}
  c.fallFrom=c.b;return;}
 const want=(Rt?1:0)-(L?1:0);if(want&&!c.slam&&!(c.dashT>0))c.dir=want;const ac=c.onGround?(want?860:980):620;c.vx+=clamp(want*spd-c.vx,-ac*dt,ac*dt);
 if(c.kbT>0){c.kbT-=dt;c.vx=c.kbV;}if(c.dashT>0){c.dashT-=dt;c.vx=c.dir*300;c.vy=0;dashHit();}if(c.slam)c.vx*=.9;
 const nc=overlapsClimb();
 if((pressed.has('up')||U&&!c.onGround&&c.vy>-40&&c.kbT<=0)&&nc&&!(c.onGround&&c.b<=nc.y+3)&&!c.slam){c.climb=nc;c.vx=0;c.vy=0;c.dashT=0;c.x=clamp(c.x,nc.x-6,nc.x+nc.w-12);return;}
 const jb=pressed.has('B')||pressed.has('up')&&!nc;
 if(jb&&(c.onGround||c.coyote>0)){c.vy=-JV;c.onGround=false;c.coyote=0;c.abil=1;c.on=null;SFX.jump();}
 else if(pressed.has('B')&&!c.onGround&&c.abil&&!c.slam&&c.kbT<=0){c.abil=0;
  if(catKey==='barsik'){c.vy=-JV*.84;SFX.jump();SFX.fish();for(let i=0;i<8;i++)parts.push({x:c.x+9,y:c.b,vx:Math.cos(i*.8)*50,vy:Math.sin(i*.8)*18,col:i%2?C.white:C.c1,t:.35,kind:'px'});}
  else if(catKey==='stray'){c.dashT=.26;c.vy=0;SFX.dash();}
  else{c.slam=1;c.vy=-120;c.sl0=.12;SFX.claw();}}
 if(pressed.has('down')&&c.onGround&&!(c.on&&c.on.gr)&&surfaceBelow(c.x+9,c.b)!==FLOOR){c.dropT=.22;c.onGround=false;c.on=null;}
 if(c.vy<-90&&!held.has('B')&&!U&&!c.slam&&!(c.sprT>0))c.vy+=GRAV*dt*1.1;c.sprT=Math.max(0,(c.sprT||0)-dt);
 if(c.slam){c.sl0-=dt;if(c.sl0<=0)c.vy=Math.max(c.vy,430);}if(c.dashT<=0||!c.dashT)c.vy+=GRAV*dt;c.vy=Math.min(c.vy,460);
 for(const f of(!inBoss()&&LV.fans)||[])if(c.x+9>f.x&&c.x+9<f.x+f.w&&c.b>f.y0&&c.b<f.y1&&!c.slam){c.vy=Math.max(c.vy-1500*dt,-190);c.abil=1;}
 const pb=c.b,px=c.x;c.b+=c.vy*dt;c.x=clamp(c.x+c.vx*dt,2,lvW()-c.w-2);c.dist+=Math.abs(c.x-px);const was=c.onGround;c.onGround=false;c.on=null;
 if(c.vy>=0){for(const p of solids()){if(p.off||c.dropT>0&&!p.gr)continue;if(c.x+c.w>p.x+3&&c.x<p.x+p.w-3&&pb<=p.y+(p.kind?4:.5)&&c.b>=p.y){land16(p,was);break;}}}
 if(c.b-c.h<18&&!(LV&&LV.open&&!inBoss())){c.b=18+c.h;c.vy=Math.max(c.vy,0);}
 if(c.onGround){c.coyote=.09;c.fallFrom=c.b;c.abil=1;}else if(was&&c.vy>=0)c.coyote=.09;
 if(!c.onGround&&c.vy<0)c.fallFrom=Math.min(c.fallFrom,c.b);c.anim+=dt*(c.vx?1:0);c.idle=c.onGround&&Math.abs(c.vx)<3&&!c.pawT&&!c.clawT&&!c.meowT?(c.idle||0)+dt:0;
 if(frameN%2===0){const[a,i]=catAnim16(c);c.tr.unshift({x:c.x+9,y:c.b,a,i,d:c.dir});c.tr.length=Math.min(c.tr.length,8);}
 if(c.b>VH+26)fallOut();};
function land16(p,was){const c=cat;c.b=p.y;c.on=p;
 if(c.slam){c.slam=0;slamHit(p);}
 else if(!was){c.landT=.12;if(p.y-c.fallFrom>56){burst(c.x+9,p.y,[C.off,C.grey],5,30);addNoise(3);SFX.thud();}else SFX.land();}
 if(p.spr){c.vy=-p.spr;c.sprT=.5;c.abil=1;p.t=.3;SFX.boing();return;}
 c.vy=0;c.onGround=true;if(p.kind==='fall'&&!p.st){p.st=1;p.t=.55;SFX.tick();}}
function slamHit(p){const c=cat,x=c.x+9;shake=.35;SFX.boom();c.vy=0;c.onGround=true;for(let i=0;i<14;i++)parts.push({x,y:p.y-1,vx:(i-6.5)*22,vy:-30-Math.random()*50,col:i%2?C.off:C.y1,t:.5,kind:'px'});addNoise(10);
 for(const f of foes)if(!f.dead&&Math.abs(f.x-x)<62&&Math.abs(f.y-c.b)<30)killFoe(f,'БУМ');for(const v of vacs)if(Math.abs(v.x+15-x)<70&&p.y>=FLOOR&&v.stun<=0){v.stun=3.5;addChaos(80,v.x+15,FLOOR-22,'ОГЛУШЁН');}
 if(!inBoss())for(const it of items)if(it.state==='rest'&&Math.abs(it.x+it.w/2-x)<78&&Math.abs(it.y-c.b)<90){it.state='move';it.plat=null;it.vx=Math.sign(it.x-x||1)*(30+Math.random()*60);it.vy=-110-Math.random()*50;}
 if(p.crate)breakCrate(p.crate);for(const k of LV.crates||[])if(k.hp&&Math.abs(k.x+k.w/2-x)<34&&Math.abs(k.y-c.b)<24)breakCrate(k);if(dog)dogHear(x,true);if(inBoss()&&boss&&boss.slam)boss.slam(x,c.b);}
function dashHit(){const c=cat,x=c.x+9;for(const f of foes)if(!f.dead&&Math.abs(f.x-x)<18&&Math.abs(f.y-(c.b-6))<20)killFoe(f,'ВЖУХ');for(const k of LV.crates||[])if(k.hp&&x>k.x-8&&x<k.x+k.w+8&&c.b>k.y-k.h-2&&c.b<k.y+6)breakCrate(k);
 if(!inBoss())for(const it of items)if(it.state==='rest'&&Math.abs(it.x+it.w/2-x)<14&&it.y>c.b-16&&it.y-it.h<c.b){it.state='move';it.plat=null;it.vx=c.dir*150;it.vy=-80;}if(inBoss()&&boss&&boss.dash)boss.dash(x,c.b);}
function fallOut(){lives--;SFX.hurt();shake=.3;const l=Math.min(fishN,5);fishN-=l;if(lives<=0){setState('over');stopMusic();return;}Object.assign(cat,{x:chk.x,b:chk.b-2,vx:0,vy:0,inv:2.2,slam:0,dashT:0,climb:null,kbT:0,on:null});if(inBoss())Object.assign(cat,{x:30,b:FLOOR-60});else cam=clamp(cat.x-120,0,LV.w-VW);pop(cat.x+9,cat.b-34,'ОСТОРОЖНЕЙ!',C.c1);}
function killFoe(f,l){f.dead=1;f.dt=0;SFX.stomp();addChaos({bird:80,gull:120,rat:80,crab:100}[f.k]||80,f.x,f.y-22,l||'ХОП');burst(f.x,f.y-6,f.k==='rat'?[C.grey,C.grey2,C.pink]:f.k==='crab'?[C.r1,C.o1,C.white]:[C.white,C.grey,C.off],10,70);if(f.k==='bird'||f.k==='gull')for(let i=0;i<6;i++)parts.push({x:f.x,y:f.y-6,vx:(Math.random()-.5)*60,vy:-30*Math.random(),col:i%2?C.white:C.grey,t:1.4,kind:'feather'});}
function breakCrate(k){if(!k.hp)return;k.hp=0;k.p.off=1;SFX.crash();addChaos(30,k.x+k.w/2,k.y-k.h-8,'ЯЩИК');burst(k.x+k.w/2,k.y-8,[C.w2,C.w3,C.w4],16,90);addNoise(8);const x=k.x+k.w/2;if(k.d==='val')vals.push({x:x-5,y:k.y-4,got:0});else if(k.d==='life')lifeUps.push({x:x-5,y:k.y-6,got:0});else for(let i=0;i<(k.n||4);i++)fish.push({x:x+(i-1.5)*13,y:k.y-14-(i%2)*8,got:0});}
{const paw=doPaw;doPaw=function(){paw();const c=cat,x0=c.dir>0?c.x+c.w-4:c.x-14,x1=x0+18,y0=c.b-26,y1=c.b+2;
 for(const f of foes)if(!f.dead&&f.x>x0-8&&f.x<x1+8&&f.y>y0&&f.y-12<y1)killFoe(f,'ЛАПОЙ');
 if(!inBoss()){for(const k of LV.crates||[])if(k.hp&&k.x+k.w>x0&&k.x<x1&&k.y>y0&&k.y-k.h<y1)breakCrate(k);for(const v of LV.valves||[])if(!v.on&&Math.abs(v.x-(c.x+9+c.dir*6))<16&&Math.abs(v.y-(c.b-10))<22){v.on=1;SFX.power();addChaos(100,v.x,v.y-18,'ВЕНТИЛЬ');for(const s of LV.steams||[])if(s.v===v.id)s.off=1;msg=['ТРУБА','ПАР ПЕРЕКРЫТ!'];msgT=2;}}
 else if(boss&&boss.paw)boss.paw(x0,x1,y0,y1);};}
/* ---------- вещи: крыши вместо пола ---------- */
updItem=function(it,dt,isBoss){if(it.state!=='move')return;if(it.plat){const s=Math.sign(it.vx);it.vx-=s*170*dt;if(Math.sign(it.vx)!==s)it.vx=0;it.x+=it.vx*dt;const cx=it.x+it.w/2;if(it.plat.off||cx<it.plat.x||cx>it.plat.x+it.plat.w){it.plat=null;it.vy=0;}else if(it.vx===0)it.state='rest';return;}
 it.vy+=GRAV*dt;it.x+=it.vx*dt;it.rot+=it.vx*dt*.08;const W2=isBoss?VW:LV.w;if(it.x<2){it.x=2;it.vx*=-.4;}if(it.x>W2-it.w-2){it.x=W2-it.w-2;it.vx*=-.4;}const pb=it.y;it.y+=it.vy*dt;
 if(isBoss&&boss&&boss.hp>0&&!boss.type&&it.vy>0){const bx0=boss.x+14,bx1=boss.x+boss.w-14,by0=FLOOR-44;if(it.x+it.w>bx0&&it.x<bx1&&it.y>=by0&&pb<by0+14){bossHit(it);return;}}
 if(it.y>VH+30){it.state='broken';addChaos(it.t.pts,clamp(it.x,cam+30,cam+VW-30),VH-30,'УЛЕТЕЛО');SFX.crash();return;}
 if(it.vy>0){const cx=it.x+it.w/2;for(const p of solids())if(!p.off&&!p.spr&&cx>=p.x&&cx<=p.x+p.w&&pb<=p.y+.01&&it.y>=p.y){landItem(it,p,isBoss);break;}}};
{const l0=landItem0;landItem0=function(it,p,isBoss){if(!isBoss&&p.gr&&p.y<FLOOR){const v=it.vy;it.y=p.y;it.rot=0;if(it.t.f&&v>160){breakItem(it);return;}if(!it.scored&&it.startY<p.y-6){it.scored=true;addChaos(it.t.f?Math.round(it.t.pts/2):it.t.pts,it.x+it.w/2,p.y-16,it.t.name);addNoise(10);SFX.thud();}else if(v>120){SFX.thud();addNoise(3);}it.vy=0;it.plat=p;it.vx*=.5;if(Math.abs(it.vx)<6){it.vx=0;it.state='rest';}return;}l0(it,p,isBoss);};}
/* ---------- мир зоны ---------- */
function updWorld16(dt){W16+=dt;const c=cat,L=LV;
 for(const m of L.mv){const ox=m.x,oy=m.y;if(m.kind==='fall'){if(m.st===1){m.t-=dt;if(m.t<=0){m.st=2;m.vy=0;}}else if(m.st===2){m.vy+=500*dt;m.y+=m.vy*dt;if(m.y>VH+60){m.st=3;m.t=1.6;m.off=1;}}else if(m.st===3){m.t-=dt;if(m.t<=0){m.st=0;m.y=m.y0;m.off=0;}}}
  else if(m.per){const a=W16/m.per*TAU+(m.ph||0);m.x=m.x0+Math.sin(a)*(m.ax||0);m.y=m.y0+Math.sin(a)*(m.ay||0);}
  if(m.kind==='raft')m.y=m.y0+Math.sin(W16*2+m.x0)*1.4+(c.on===m?3:0);if(c.on===m&&!c.climb&&m.st!==2){c.x=clamp(c.x+m.x-ox,2,L.w-20);c.b=m.y;}}
 for(const p of L.plats)if(p.spr)p.t=Math.max(0,(p.t||0)-dt);
 for(const k of L.checks||[])if(!k.on&&Math.abs(c.x+9-k.x)<14&&Math.abs(c.b-k.y)<26){k.on=1;chk={x:k.x-9,b:k.y};SFX.life();pop(k.x,k.y-40,'МИСКА! СОХРАНЕНО',C.g1);addChaos(20,k.x,k.y-26,null);}
 for(const s of L.steams||[]){s.act=!s.off&&((W16+s.ph)%s.per)<s.on;s.wrn=!s.off&&!s.act&&((W16+s.ph+.5)%s.per)<.5;if(s.act){const x0=s.d==='r'?s.x:s.d==='l'?s.x-s.l:s.x-7,x1=s.d==='r'?s.x+s.l:s.d==='l'?s.x:s.x+7,y0=s.d==='u'?s.y-s.l:s.d==='d'?s.y:s.y-7,y1=s.d==='u'?s.y:s.d==='d'?s.y+s.l:s.y+7;if(c.x+c.w-4>x0&&c.x+4<x1&&c.b>y0&&c.b-14<y1)hurt(c.x+9<(x0+x1)/2?-1:1);if(Math.random()<dt*2&&Math.abs(s.x-c.x)<160)SFX.steam();}}
 if(L.wet&&c.b>L.wet&&c.b<VH+20&&!c.dead){for(let i=0;i<10;i++)parts.push({x:c.x+9,y:L.wet,vx:(Math.random()-.5)*90,vy:-90*Math.random()-40,col:i%2?C.c1:C.c2,t:.6,kind:'px'});SFX.splash();fallOut();return;}
 updFoes(dt);if(L.tick)L.tick(dt);}
function updFoes(dt){const c=cat,cx=c.x+9;for(const f of foes){if(f.dead){f.dt+=dt;f.vy+=GRAV*.8*dt;f.y+=f.vy*dt;f.x+=f.vx*.4*dt;continue;}if(Math.abs(f.x-cx)>420)continue;f.t+=dt;const dx=cx-f.x;
  if(f.k==='bird'){f.x+=f.dir*(f.sp||46)*dt;if(f.x<f.x0)f.dir=1;if(f.x>f.x1)f.dir=-1;f.y=f.y0+Math.sin(f.t*2.1)*(f.amp||14);}
  else if(f.k==='gull'){if(f.sw>0){f.sw-=dt;const u=1-f.sw/1.3;f.x+=f.dir*120*dt;f.y=f.y0+Math.sin(u*Math.PI)*f.dp;}else{f.x+=f.dir*40*dt;if(f.x<f.x0)f.dir=1;if(f.x>f.x1)f.dir=-1;f.y=f.y0+Math.sin(f.t*3)*3;f.cd=(f.cd||0)-dt;if(f.wn>0){f.wn-=dt;if(f.wn<=0){f.sw=1.3;f.cd=4.6;f.dir=Math.sign(dx)||1;f.dp=Math.min(120,c.b-8-f.y0);SFX.caw();}}else if(Math.abs(dx)<70&&f.cd<=0&&c.b>f.y0+40){f.wn=.5;pop(f.x,f.y-14,'!',C.r1);}}}
  else if(f.k==='rat'){const near=Math.abs(dx)<100&&Math.abs(c.b-f.y)<16;if(near&&f.t>.6){f.dir=Math.sign(dx)||1;}const sp=near?88:46;f.vx=f.dir*sp;f.x+=f.vx*dt;if(f.x<f.x0){f.x=f.x0;f.dir=1;f.t=0;}if(f.x>f.x1){f.x=f.x1;f.dir=-1;f.t=0;}if(near&&f.t>.6&&Math.random()<dt*2)SFX.squeak();}
  else if(f.k==='crab'){f.x+=f.dir*(Math.sin(f.t*1.4)>-.4?26:0)*dt;if(f.x<f.x0)f.dir=1;if(f.x>f.x1)f.dir=-1;}
  const hw={bird:9,gull:12,rat:12,crab:11}[f.k],hh={bird:10,gull:10,rat:9,crab:11}[f.k];
  if(c.climb||Math.abs(dx)>hw+7||c.b<f.y-hh-2||c.b-14>f.y)continue;
  if(c.vy>40&&c.b<f.y-hh+9){killFoe(f,'ХОП');c.vy=held.has('B')?-300:-210;c.abil=1;c.slam=0;}else if(c.pow>0)killFoe(f,'ТУРБО');else if(f.k==='rat'&&c.pawT>0)killFoe(f,'ЦАП');else hurt(dx>0?1:-1);}
 foes=foes.filter(f=>!f.dead||f.dt<1.4&&f.y<VH+40);
 for(const p of parts)if(p.kind==='feather'){p.vy=Math.min(p.vy,22);p.vx=Math.sin(p.t*6)*20;}}
Object.assign(SFX,{
 dash(){if(!ac())return;const t=AU.c.currentTime;hiss(t,.2,.25,1200,AU.sfx,'bandpass');tone('square',220,t,.18,.09,AU.sfx,900);},
 steam(){if(!ac())return;const t=AU.c.currentTime;hiss(t,.35,.09,4200,AU.sfx);},
 splash(){if(!ac())return;const t=AU.c.currentTime;hiss(t,.4,.35,700,AU.sfx,'bandpass');tone('sine',300,t,.25,.2,AU.sfx,80);},
 caw(){if(!ac())return;const t=AU.c.currentTime;tone('square',900,t,.12,.07,AU.sfx,1500);tone('square',1400,t+.14,.16,.07,AU.sfx,800);},
 coo(){if(!ac())return;const t=AU.c.currentTime;tone('triangle',330,t,.14,.3,AU.sfx,260);tone('triangle',300,t+.18,.24,.3,AU.sfx,360);},
 roar(){if(!ac())return;const t=AU.c.currentTime;tone('sawtooth',160,t,.5,.16,AU.sfx,60);hiss(t,.45,.25,500,AU.sfx,'lowpass');},
 clang(){if(!ac())return;const t=AU.c.currentTime;tone('square',620,t,.16,.09,AU.sfx,420);tone('square',930,t,.2,.06,AU.sfx,700);hiss(t,.12,.2,2500,AU.sfx);}
});
/* ---------- рисование мира ---------- */
function strip(g,c,x,y){const w=c.width;x=Math.round(x%w);if(x>0)x-=w;for(;x<VW;x+=w)g.drawImage(c,x,y);}
const _dw=drawWorld;
drawWorld=function(g){const ox=inBoss()?0:Math.round(cam);if(inBoss()){if(boss&&boss.sky)boss.sky(g);_dw(g);return;}
 if(LV.sky)LV.sky(g,ox);
 if(LV.sky&&!LV.wins)LV.wins=[];
 _dw(g);};
/* подмена порядка: доп. объекты рисуются перед котом */
const _boxes=drawBoxes;
drawBoxes=function(g,ox,front){if(!front){if(LV.under)LV.under(g,ox);
  for(const p of LV.plats)if(p.spr)drawSpring(g,p,ox);
  for(const m of LV.mv||[])if(!m.off&&m.x+m.w>ox-10&&m.x<ox+VW+10)drawMover(g,m,ox);
  for(const k of LV.crates||[])if(k.hp&&k.x>ox-30&&k.x<ox+VW+10)drawCrate(g,k,ox);
  for(const k of LV.checks||[])if(k.x>ox-20&&k.x<ox+VW+20)drawCheck(g,k,ox);
  for(const f of LV.fans||[])if(f.x+f.w>ox&&f.x<ox+VW)for(let i=0;i<7;i++){const y=f.y1-((frameN*2.2+i*23)%(f.y1-f.y0)),x=f.x+((i*17)%f.w)-ox;R(g,x,y,1,5,'rgba(219,255,255,.5)');}
  for(const v of LV.valves||[])if(v.x>ox-20&&v.x<ox+VW+20)drawValve(g,v,ox);}
 if(front){for(const f of foes)if(f.x>ox-30&&f.x<ox+VW+30)drawFoe(g,f,ox);for(const s of LV.steams||[])if(s.x>ox-60&&s.x<ox+VW+60)drawSteam(g,s,ox);if(LV.over)LV.over(g,ox);}
 _boxes(g,ox,front);};
function drawSpring(g,p,ox){const x=Math.round(p.x-ox),s=p.t>0?Math.round(Math.sin(p.t*28)*3+2):0;if(p.kind==='rope'){for(let i=0;i<=p.w;i+=2){const u=i/p.w,y=p.y+Math.round(Math.sin(u*Math.PI)*(2+s*1.6));R(g,x+i,y,2,1,C.off);}for(let i=0;i<Math.floor(p.w/16);i++){const u=(i*16+9)/p.w,y=p.y+Math.round(Math.sin(u*Math.PI)*(2+s*1.6))+1,cc=[C.r1,C.c2,C.y2,C.g1,C.pink][i%5],w=9;R(g,x+i*16+5,y,w,10+(i%2)*3,cc);R(g,x+i*16+5,y,2,10+(i%2)*3,C.white);R(g,x+i*16+5+w-1,y,1,10+(i%2)*3,C.ink);}}
 else if(p.kind==='awn'){const n=Math.floor(p.w/8);for(let i=0;i<n;i++){const u=i/(n-1)*2-1,dy=Math.round((1-u*u)*s);for(let r=0;r<10;r++)R(g,x+i*8,p.y+dy+r,8,1,i%2?(r<2?C.white:r<7?C.off:C.grey):(r<2?C.pink:r<7?p.c||C.r1:C.r3));E(g,x+i*8+4,p.y+dy+10,3,2.4,i%2?C.grey:C.r3);E(g,x+i*8+4,p.y+dy+9,3,2,i%2?C.off:p.c||C.r1);}R(g,x,p.y,n*8,1,C.white);}
 else{const h=8-Math.max(0,s);R(g,x+2,p.y+8-h,p.w-4,3,C.r1);R(g,x+2,p.y+8-h,p.w-4,1,C.pink);for(let i=0;i<3;i++)Ln(g,x+4,p.y+11-h+i*2,x+p.w-5,p.y+12-h+i*2,i%2?C.grey:C.white);}}
function drawMover(g,m,ox){const x=Math.round(m.x-ox)+(m.st===1?((frameN>>1)&1?1:-1):0),y=Math.round(m.y),w=m.w;
 if(m.kind==='cradle'){Ln(g,x+4,y-60,x+4,y,C.grey2);Ln(g,x+w-5,y-60,x+w-5,y,C.grey2);R(g,x,y,w,6,C.ink);R(g,x+1,y,w-2,5,C.o1);R(g,x+1,y,w-2,1,C.y1);for(let i=0;i<w-4;i+=8){R(g,x+2+i,y+2,4,3,C.ink);}R(g,x+1,y-12,2,12,C.grey);R(g,x+w-3,y-12,2,12,C.grey);R(g,x+8,y-6,6,6,C.c2);R(g,x+8,y-6,6,1,C.white);}
 else if(m.kind==='raft'){R(g,x,y,w,7,C.ink);for(let i=0;i<w-2;i+=7){R(g,x+1+i,y,6,6,i%14?C.w2:C.w3);R(g,x+1+i,y,6,1,C.w1);}R(g,x+6,y+3,w-12,1,C.w5);}
 else if(m.kind==='hook'){const cy=m.cy===undefined?20:m.cy;Ln(g,x+w/2,cy,x+w/2,y-10,C.grey2);R(g,x+w/2-3,y-13,7,4,C.y2);Ln(g,x+w/2,y-9,x+2,y,C.grey);Ln(g,x+w/2,y-9,x+w-3,y,C.grey);R(g,x,y,w,6,C.ink);R(g,x+1,y,w-2,5,C.w3);R(g,x+1,y,w-2,1,C.w1);for(let i=6;i<w-4;i+=8)R(g,x+i,y+1,1,4,C.w5);}
 else{R(g,x,y,w,6,C.ink);R(g,x+1,y,w-2,5,m.st?C.r2:C.w3);R(g,x+1,y,w-2,1,m.st?C.r1:C.w1);R(g,x+4,y+2,2,1,C.ink);R(g,x+w-6,y+2,2,1,C.ink);}}
function drawCrate(g,k,ox){const x=Math.round(k.x-ox),y=k.y-k.h;R(g,x,y,k.w,k.h,C.ink);R(g,x+1,y+1,k.w-2,k.h-2,C.w2);R(g,x+1,y+1,k.w-2,1,C.w1);R(g,x+1,y+1,3,k.h-2,C.w3);R(g,x+k.w-4,y+1,3,k.h-2,C.w3);R(g,x+1,y+k.h-4,k.w-2,3,C.w3);Ln(g,x+4,y+k.h-5,x+k.w-5,y+3,C.w4,2);for(const[a,b]of[[2,2],[k.w-3,2],[2,k.h-3],[k.w-3,k.h-3]])P(g,x+a,y+b,C.y1);if(k.d)T(g,k.d==='life'?'+':'?',x+k.w/2,y+5,C.white,{align:'center',outline:C.ink});}
function drawCheck(g,k,ox){const x=Math.round(k.x-ox),y=k.y;E(g,x,y-3,9,4,C.ink);R(g,x-8,y-6,17,5,k.on?C.g2:C.r2);R(g,x-8,y-6,17,1,k.on?C.g1:C.r1);E(g,x,y-6,7,1.6,k.on?C.o1:C.grey3);if(k.on)for(let i=0;i<4;i++)P(g,x-4+i*3,y-8+(i%2),C.w3);T(g,'<',x+.5,y-5,C.white,{align:'center',size:8});if(k.on&&frameN%40<20)P(g,x-4+((frameN>>3)%9),y-12,C.white);}
function drawValve(g,v,ox){const x=Math.round(v.x-ox),y=v.y,a=v.on?frameN*0+1.1:Math.sin(frameN*.05)*.1;R(g,x-2,y,4,12,C.grey2);E(g,x,y,8,8,C.ink);E(g,x,y,7,7,v.on?C.g2:C.r1);E(g,x,y,4.4,4.4,C.ink);for(let i=0;i<3;i++){const b=a+i*Math.PI/3;Ln(g,x-Math.cos(b)*6,y-Math.sin(b)*6,x+Math.cos(b)*6,y+Math.sin(b)*6,v.on?C.g1:C.pink);}E(g,x,y,1.6,1.6,C.white);if(!v.on&&frameN%36<20)tri(g,x-4,y-18,x+4,y-18,x,y-12,C.y1);}
function drawSteam(g,s,ox){const x=Math.round(s.x-ox),y=s.y;if(s.d==='u'||s.d==='d'){R(g,x-6,s.d==='u'?y-2:y-2,12,4,C.grey2);R(g,x-6,y-2,12,1,C.white);}else R(g,x-2,y-6,4,12,C.grey2);if(s.wrn&&frameN%6<3)for(let i=0;i<3;i++)P(g,x+(Math.random()*8-4),y+(s.d==='u'?-6:6),C.white);
 if(!s.act)return;for(let i=0;i<26;i++){const u=((i*.137+frameN*.045)%1),r=2+u*7,sp=(Math.sin(i*7.1+frameN*.2))*(1+u*5),q=u*s.l;const px=s.d==='r'?x+q:s.d==='l'?x-q:x+sp,py=s.d==='u'?y-q:s.d==='d'?y+q:y+sp;if(((i+frameN)&1)||u<.5)E(g,px,py,r,r*.8,u<.35?C.white:u<.7?'rgba(219,255,255,.75)':'rgba(182,219,255,.45)');}}
let BIRDI=null;
function birdS(f){return spr(24,20,g=>{const u=f===0?-7:f===1?-1:5;E(g,11,11,6,4,snap('#9292b6'));E(g,10,12,5,3,snap('#b6b6db'));E(g,17,8,3,3,snap('#6d6d92'));R(g,15,10,4,2,snap('#49b692'));P(g,17,10,C.vio);R(g,20,8,3,1,C.o1);R(g,18,7,1,1,C.r1);tri(g,1,10,6,9,6,13,snap('#6d6d92'));tri(g,7,10,14,10,8,10+u,snap('#dbdbff'));tri(g,8,10,13,10,9,10+u*.6,snap('#6d6d92'));R(g,10,15,1,2,C.pink);R(g,13,15,1,2,C.pink);},C.ink);}
function gullS(f){return spr(34,22,g=>{const u=f===0?-8:f===1?-2:6;E(g,16,12,8,4,C.white);E(g,15,14,7,2.4,snap('#b6dbff'));E(g,24,9,3.4,3.2,C.white);R(g,27,9,5,2,C.y2);P(g,31,11,C.r1);R(g,25,8,1,1,C.ink);tri(g,2,12,8,11,8,14,snap('#b6b6db'));tri(g,10,11,20,11,8,11+u,snap('#dbdbff'));tri(g,10,11,14,11,6,11+u,C.grey3);R(g,14,17,1,2,C.o1);R(g,18,17,1,2,C.o1);},C.ink);}
function crabFoeS(f){return spr(30,20,g=>{E(g,15,12,9,5,C.r2);E(g,15,11,9,4,C.r1);E(g,13,9,5,1.6,C.pink);for(const s of[-1,1]){for(let i=0;i<3;i++)Ln(g,15+s*(6+i*2),14,15+s*(9+i*2+((f+i)%2)),18,C.r2);Ln(g,15+s*8,10,15+s*11,5+f%2,C.r2,2);E(g,15+s*11,4+f%2,3,2.6,C.r1);R(g,15+s*11,1+f%2,1,3,C.ink);Ln(g,15+s*3,8,15+s*3,4,C.r2);E(g,15+s*3,3,1.6,1.6,C.white);P(g,15+s*3,3,C.ink);}},C.ink);}
function drawFoe(g,f,ox){if(!BIRDI)BIRDI={b:[0,1,2].map(birdS),g:[0,1,2].map(gullS),c:[0,1].map(crabFoeS)},Object.keys(BIRDI).forEach(k=>BIRDI[k+'f']=BIRDI[k].map(flipC));const x=Math.round(f.x-ox),y=Math.round(f.y);
 if(f.dead){g.save();g.translate(x,y-8);g.scale(1,-1);}const X=f.dead?0:x,Y=f.dead?8:y,fr=[0,1,2,1][(frameN>>2)%4];
 if(f.k==='rat')spr16(g,'rat',f.dead?'idle':'run',frameN*.35,X,Y+1,f.dir);
 else if(f.k==='crab'){drawShadow(g,X,Y+1,10);g.drawImage(BIRDI.c[(frameN>>3)%2],X-15,Y-19);}
 else{const s=f.k==='gull'?'g':'b',im=BIRDI[f.dir>0?s:s+'f'][fr];g.drawImage(im,X-(im.width>>1),Y-(im.height>>1)-5);}
 if(f.dead)g.restore();}
