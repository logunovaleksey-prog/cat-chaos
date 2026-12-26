// Материалы. y: 0 обычный, 1 ткань, 2 стекло, 3 листва/тонкое, 4 атлас, 5 экран/вывеска, 6 вода, 7 окно (вид города), 8 ковёр, 9 зеркало, 10 шерсть-простая, 11 снег
'use strict';
const fs=require('fs'),path=require('path'),{hex,Geo}=require('./geo.js');
const TEXDIR=process.env.TEXDIR||'/home/claude/w3d/tex';const TI=JSON.parse(fs.readFileSync(TEXDIR+'/info.json'));
const MATS=[],m={};
function mat(n,o){const t=o.t?TI[o.t]:null;m[n]=MATS.length;MATS.push({n,t:o.t||null,c:typeof o.c==='string'?hex(o.c):o.c||[1,1,1],r:o.r??(t?1:.6),su:(t?t.su:1)*(o.s||1),sv:(t?t.sv:1)*(o.s||1),b:o.b??1,em:o.e?(typeof o.e==='string'?hex(o.e):o.e).map(v=>v*(o.ei||1)):[0,0,0],g:o.g??-1,m:o.m||0,y:o.y||0,sh:o.sh||0,k:o.k||0,o:o.o??1,tr:o.tr||0,noocc:o.noocc||0,alb:o.alb||null,dt:o.dt??1,cut:o.cut||0})}
// --- полы и стены ---
mat('parquet',{t:'parquet'});mat('lam',{t:'lam'});mat('tilef',{t:'tilef'});mat('tilew',{t:'tilew'});mat('damask',{t:'damaskw'});mat('stripe',{t:'stripew'});mat('kidsw',{t:'kidsw'});mat('plaster',{t:'plaster'});mat('oldwall',{t:'oldwall'});mat('terrazzo',{t:'terrazzo'});mat('marble',{t:'marble'});
// --- дерево и крашеное ---
mat('wood',{t:'wood'});mat('woodG',{t:'wood',r:.72,k:.6});mat('mdf',{r:.42,c:'#f1eee8'});mat('mdfG',{r:.16,c:'#f4f2ee',k:.5});mat('deck',{t:'deck'});mat('paint',{t:'scratched',b:.4,r:.9});
// --- ткани --- 
mat('chen',{t:'chenille',y:1,sh:.5});mat('linen',{t:'linen',y:1,sh:.4});mat('linenS',{t:'linen',y:1,sh:.4,s:3.2});mat('curt',{t:'linen',y:1,sh:.5,tr:.32,s:1.6});mat('tulle',{t:'linen',y:3,sh:.3,tr:.6,o:.55,s:1.2});mat('knit',{t:'knit',y:1,sh:.6});mat('knitB',{t:'knit',y:1,sh:.6,s:2});mat('velvet',{t:'velvet',y:1,sh:1.1});mat('pile',{t:'pile',y:1,sh:.5});mat('rug',{t:'rug',y:8,sh:.45});mat('leather',{t:'leather',k:.15});mat('shade',{t:'linen',y:3,tr:.55,e:'#ffcf94',ei:1.0,g:1,s:2});
// --- бумага, картон ---
mat('card',{t:'card'});mat('paper',{r:.85,c:'#f0ebe0'});mat('atlas',{y:4,r:.55});mat('atlasG',{y:4,r:.22,k:.4});mat('atlasP',{y:4,r:.8});
// --- посуда, пластик, металл ---
mat('ceram',{r:.14,k:.7});mat('ceramM',{r:.48});mat('plast',{r:.38});mat('plastG',{r:.18,k:.5});mat('rubber',{r:.78});mat('chrome',{r:.07,m:1,c:[.86,.87,.88]});mat('steel',{t:'steel',m:1,r:.95});mat('steelD',{t:'steel',m:1,c:[.42,.43,.45]});mat('brass',{r:.24,m:1,c:[.88,.66,.33]});mat('gold',{r:.16,m:1,c:[1,.74,.34]});mat('copper',{r:.26,m:1,c:[.93,.55,.40]});mat('blackM',{r:.36,m:.4,c:[.028,.028,.03]});mat('iron',{r:.55,m:.7,c:[.12,.12,.125]});mat('scratched',{t:'scratched'});mat('rust',{t:'rust'});mat('corrug',{t:'corrug',m:.35});mat('zinc',{t:'steel',m:.8,r:1.4,c:[.62,.65,.68]});
mat('glass',{y:2,r:.03,o:.10,c:[.93,.97,.97],noocc:1});mat('glassC',{y:2,r:.04,o:.42,noocc:1});mat('mirror',{y:9,r:.02,m:1,c:[.92,.94,.94]});mat('window',{y:7,r:.03,noocc:1});mat('water',{y:6,r:.03,o:.35,c:[.30,.42,.45],noocc:1});mat('liquid',{r:.05,k:.5});
// --- природа ---
mat('leaf',{y:3,r:.42,tr:.35,c:'#5d8a46'});mat('fir',{y:3,r:.6,tr:.2,o:.42,cut:1});mat('bark',{t:'bark'});mat('soil',{t:'soil'});mat('snow',{t:'snow',y:11});mat('wax',{r:.35,tr:0,c:'#efe6d2'});mat('food',{r:.5});mat('icem',{t:'ice',k:.4});mat('skinP',{r:.42,c:'#d99a92'});
// --- улица, подвал ---
mat('brick',{t:'brick'});mat('concrete',{t:'concrete'});mat('bitumen',{t:'bitumen'});mat('asphalt',{t:'asphalt'});mat('cobble',{t:'cobble'});mat('tarp',{t:'tarp',y:1,sh:.2,tr:.22});mat('foil',{t:'leather',m:1,r:.6,c:[.72,.73,.75],s:3,b:3});
// --- светящееся: e — цвет, g — группа яркости (0 база, 1 лампы, 2 праздник/мигание, 3..7 особые) ---
mat('eBulb',{e:'#ffd9a0',ei:26,g:1,c:[.9,.9,.9]});mat('eCool',{e:'#dfe9ff',ei:18,g:1});mat('eWarm0',{e:'#ffcf94',ei:14,g:0});mat('eLed',{e:'#ffd6a0',ei:9,g:1});mat('eGar',{y:12,e:[1,1,1],ei:9,g:2});mat('eScreen',{y:5,r:.12,g:3,ei:1,e:[1,1,1]});mat('eSign',{y:5,r:.4,g:4,e:[1,1,1]});mat('eSignA',{y:13,r:.3,e:[1,1,1],ei:7,g:4});mat('eNeon',{y:12,e:[1,1,1],ei:9,g:4});mat('eNeon2',{y:12,e:[1,1,1],ei:9,g:5});mat('eFire',{e:'#ffb35a',ei:16,g:0});mat('eRed',{e:'#ff3020',ei:7,g:0});mat('eGreen',{e:'#40ff70',ei:5,g:0});mat('eBlue',{e:'#5aa8ff',ei:6,g:0});mat('eWin',{y:12,e:[1,1,1],ei:1.6,g:0});mat('eWinR',{y:14,e:[1,1,1],ei:1.6,g:0,alb:[.10,.10,.11]});
mat('dark',{r:.95,c:[.012,.012,.013]});mat('white',{r:.6,c:'#ece9e3'});
Geo.up=new Set([m.brick,m.oldwall,m.corrug]); // у этих материалов верх рисунка всегда вверх: кладка лежит рядами
const isBlend=i=>{const y=MATS[i].y;return y===2||y===6};
const albedo=i=>{const q=MATS[i],t=q.t?TI[q.t].avg:[1,1,1];return q.alb||q.c.map((v,k)=>Math.min(.92,v*t[k]*(q.m>.5?.75:1)))};
module.exports={MATS,m,mat,isBlend,albedo,TI,TEXDIR};
