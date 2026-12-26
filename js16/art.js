/* Кошачий беспредел 16-бит: спрайты из 3D-моделей, запечённый свет с растром, новые предметы и враги */
'use strict';
const S16={};
function load16(id){const m=window.SPR16&&window.SPR16[id],o=S16[id]={m,ok:false};if(!m)return;const im=new Image();im.onload=()=>{const [c,g]=mk(im.width,im.height);g.translate(im.width,0);g.scale(-1,1);g.drawImage(im,0,0);o.img=im;o.flip=c;o.ok=true;};im.src='assets/sprites16/'+id+'.png';}
['persik','barsik','stray','bublik','guard','rat','ratking'].forEach(load16);
function spr16(g,id,a,i,x,y,dir,k){const s=S16[id];if(!s||!s.ok)return false;const m=s.m,q=m.a[a]||m.a.idle,f=q[0]+((Math.floor(i)%q[1])+q[1])%q[1],c=f%m.cols,r=Math.floor(f/m.cols);k=k||1;
 if(dir>0)g.drawImage(s.img,c*m.w,r*m.h,m.w,m.h,Math.round(x)-m.ax*k,Math.round(y)-m.ay*k,m.w*k,m.h*k);
 else g.drawImage(s.flip,(m.cols-1-c)*m.w,r*m.h,m.w,m.h,Math.round(x)-(m.w-m.ax)*k,Math.round(y)-m.ay*k,m.w*k,m.h*k);return true;}

/* ---------- запечённый свет: полосы яркости с растровыми переходами, палитра 9 бит ---------- */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const MDI=(()=>{const t=new Uint8Array(512);for(let v=0;v<512;v++){let b=0,e=1e9;for(const m of MDL){const q=Math.abs(m-v);if(q<e){e=q;b=m;}}t[v]=b;}return t;})();
const NB=9;
function lightAt(L,x,y,o){let r=L.amb[0],g=L.amb[1],b=L.amb[2];
 for(const q of L.pts){if(x<q.x-q.r||x>q.x+q.r)continue;const dx=x-q.x,dy=(y-q.y)*(q.sq||1),d=(dx*dx+dy*dy)/(q.r*q.r);if(d<1){const f=(1-d)*(1-d)*q.k;r+=q.c[0]*f;g+=q.c[1]*f;b+=q.c[2]*f;}}
 for(const q of L.cones){if(y<q.y0||y>q.y1)continue;const u=(y-q.y0)/(q.y1-q.y0),cx=q.x+(q.sk||0)*u,w=q.w0+(q.w1-q.w0)*u,d=Math.abs(x-cx)/w;if(d<1){const e=d>.82?(1-d)/.18:1,f=q.k*(1-u*(q.fd===undefined?.55:q.fd))*e;r+=q.c[0]*f;g+=q.c[1]*f;b+=q.c[2]*f;}}
 o[0]=r;o[1]=g;o[2]=b;}
function relight(raw,out,L,x0,y0,w,h){x0=Math.max(0,x0);y0=Math.max(0,y0);w=Math.min(raw.width-x0,w);h=Math.min(raw.height-y0,h);if(w<=0||h<=0)return;const g=raw.getContext('2d'),im=g.getImageData(x0,y0,w,h),d=im.data,o=[0,0,0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(!d[k+3])continue;const X=x+x0,Y=y+y0;lightAt(L,X,Y,o);const I=Math.max(o[0],o[1],o[2],.001);let t=I*NB,f=Math.floor(t);t-=f;const th=BAY[(Y&3)*4+(X&3)];if(t>.66||t>.34&&(t-.34)/.32>th)f++;const J=f/NB/I;
  d[k]=MDI[Math.min(511,d[k]*o[0]*J)|0];d[k+1]=MDI[Math.min(511,d[k+1]*o[1]*J)|0];d[k+2]=MDI[Math.min(511,d[k+2]*o[2]*J)|0];d[k+3]=255;}
 out.getContext('2d').putImageData(im,x0,y0);}
function litLevel(wall,furn,wins,L,sh){const W=wall.width,H=wall.height;const [raw,g]=mk(W,H);g.drawImage(wall,0,0);for(const w of wins||[])g.clearRect(w.x,w.y,w.w,w.h);
 if(furn){const [s,q]=mk(W,H);q.drawImage(furn,0,0);q.globalCompositeOperation='source-in';q.fillStyle='rgba(12,0,24,.5)';q.fillRect(0,0,W,H);const a=sh||[5,4];g.save();if(wins&&wins.length){g.beginPath();g.rect(0,0,W,H);for(const w of wins)g.rect(w.x,w.y,w.w,w.h);g.clip('evenodd');}g.drawImage(s,a[0],a[1]);g.restore();g.drawImage(furn,0,0);for(const w of wins||[]){/* переплёт рисует слой мебели */}}
 for(const w of wins||[]){L.cones.push({x:w.x+w.w/2+10,y0:w.y+6,y1:VH,w0:w.w*.42,w1:w.w*.62,sk:46,c:[.36,.46,.95],k:.42,fd:.35});L.pts.push({x:w.x+w.w/2,y:w.y+w.h/2,r:w.w*1.1,c:[.4,.5,1],k:.34});}
 const [out]=mk(W,H);out.lit={raw,L};relight(raw,out,L,0,0,W,H);return out;}
function pendant(g,x,c1,c2,y){y=y||16;Ln(g,x,14,x,y+12,C.ink);tri(g,x-4,y+12,x+4,y+12,x+13,y+22,c1);tri(g,x-4,y+12,x+13,y+22,x-13,y+22,c1);for(let i=0;i<9;i++)P(g,x-8+i,y+14+Math.floor((8-i)*.8),c2);R(g,x-13,y+21,27,2,c2);R(g,x-3,y+23,7,2,'#ffffdb');}
const LMP=(x,o)=>{o=o||{};const y=o.y||40,c=o.c||[1,.84,.56];return{p:{x,y,r:o.r||150,c,k:o.k||.62},c:{x,y0:y-2,y1:VH,w0:10,w1:o.w||84,c,k:o.ck||.34}};};
function lamps(a,amb,ext){const L={amb:amb||[.46,.42,.66],pts:[],cones:[]};for(const q of a){const m=LMP(q[0],q[1]);L.pts.push(m.p);L.cones.push(m.c);}if(ext)L.pts.push(...ext);return L;}

/* ---------- кот и пёс ---------- */
function catAnim16(c){const t=frameN/60,d=c.dist||0;
 if(c.climb)return c.clawT>0?['climb',t*16]:c.climbMv?['climb',d/6]:['hang',0];
 if(c.dashT>0)return['run',d/4];if(c.slam)return['down',1];
 if(!c.onGround)return c.vy<-180?['up',0]:c.vy<-60?['up',1]:c.vy<60?['mid',0]:c.vy<200?['down',0]:['down',1];
 if(c.kbT>0||c.hissT>0)return['hiss',t*10];if(c.pawT>0)return['swipe',(1-c.pawT/.22)*7];if(c.clawT>0)return['claw',t*22];if(c.meowT>0)return['meow',(1-c.meowT/.5)*4];
 if(c.landT>0)return['land',c.landT>.06?0:1];if(Math.abs(c.vx)>1)return['run',d/4.6];
 const q=c.idle||0;return q<2.6?['idle',t*3.4]:q<6.5?['sit',t*2.4]:q<12?['groom',t*8]:q<17?['loaf',t*1.5]:['sleep',t*1.6];}
drawCatSpr=function(g,ox){const c=cat;if(c.inv>0&&Math.floor(c.inv*14)%2===0)return;const x=Math.round(c.x+9-ox),y=Math.round(c.b)+1,[a,i]=catAnim16(c);
 if((c.dashT>0||c.pow>0||c.slam)&&c.tr)for(let k=0;k<c.tr.length;k+=2){const q=c.tr[k];if((k/2+frameN)&1){g.globalAlpha=.55;spr16(g,catKey,q.a,q.i,q.x-ox,q.y+1,q.d);g.globalAlpha=1;}}
 if(!spr16(g,catKey,a,i,x,y,c.dir)){const f=FR.idle[c.dir>0?0:1];g.drawImage(f,c.dir>0?x-16:x-24,y-27);}
 if(c.pow>0&&frameN%4<2)for(let k=0;k<4;k++)P(g,x+(Math.random()*34-17),y-Math.random()*28,[C.y1,C.g1,C.white][k%3]);
 if(c.idle>17&&c.onGround){const z=(frameN*.012)%1;T(g,'Z',x+c.dir*12+z*6,y-20-z*16,C.c1,{outline:C.ink});}
 if(c.meowT>0)T(g,'~',x+c.dir*20,y-26,C.white,{outline:C.ink});};
drawDog16=function(g,ox){const d=dog;if(!d)return;const x=Math.round(d.x-ox);if(x<-60||x>VW+60)return;drawShadow(g,x,FLOOR+1,20);const v=Math.abs(d.vx),t=frameN/60;let a='idle',i=t*3.4;
 if(d.state==='sleep'){a='sleep';i=t*1.8;}else if(d.rear>.35){a='air';i=0;}else if(v>44){a='run';i=d.anim*7;}else if(v>1){a='walk';i=d.anim*7;}else if(d.barkA>0||d.state==='angry'){a='bark';i=d.barkA>0?1+Math.floor((.2-d.barkA)*14):0;}else if(d.idleT>1.3){a='sniff';i=t*5;}
 const id=LV&&LV.dogK||'bublik';if(!spr16(g,id,a,i,x-(a==='air'?6*d.dir:0),FLOOR+1,d.dir))g.drawImage(DOGF.idle[d.dir>0?0:1],x-22,FLOOR-28);
 if(d.state==='sleep'){const z=(d.t*.7)%1;T(g,'Z',x+d.dir*20+z*6,FLOOR-24-z*14,C.c1,{outline:C.ink});}};
