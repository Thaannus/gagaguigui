/* quitanda-cenas.js — os cenários das historinhas. Palco de 1600x900; o chão começa perto de y=600. */
(function(){
'use strict';
var c,TAU=Math.PI*2,INK='#4a3b5c';
function R(x,y,w,h,f,r,s,l){c.beginPath();c.roundRect(x,y,w,h,r||0);if(f){c.fillStyle=f;c.fill();}if(s!==0){c.strokeStyle=s||INK;c.lineWidth=l||6;c.stroke();}}
function P(d,f,s,l){var p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p);}if(s){c.strokeStyle=s;c.lineWidth=l||6;c.lineJoin=c.lineCap='round';c.stroke(p);}}
function O(x,y,a,b,f,s,l){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=l||6;c.stroke();}}
function ceu(a,b,h){var g=c.createLinearGradient(0,0,0,h||620);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,1600,900);}
function T(t,x,y,s,f,o){c.font='800 '+s+'px "Baloo 2",Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';if(o){c.strokeStyle=o;c.lineWidth=s/5;c.lineJoin='round';c.strokeText(t,x,y);}c.fillStyle=f;c.fillText(t,x,y);}
function nuvem(x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fff';[[0,0,60,38],[-52,12,42,28],[54,12,46,28],[10,-22,42,34]].forEach(function(b){c.beginPath();c.ellipse(b[0],b[1],b[2],b[3],0,0,TAU);c.fill();});c.restore();}
function arvore(x,y,s){c.save();c.translate(x,y);c.scale(s,s);P('M-18 0L-12 -130H12L18 0Z','#9a6238',INK);O(0,-200,96,90,'#57b765',INK);O(-34,-222,26,20,'#7ad08f');O(36,-180,20,15,'#7ad08f');c.restore();}
function toldo(x,y,w,n,a,b){var q=w/n;for(var i=0;i<n;i++){c.beginPath();c.moveTo(x+i*q,y);c.lineTo(x+(i+1)*q,y);c.lineTo(x+(i+1)*q,y+56);c.arc(x+(i+.5)*q,y+56,q/2,0,Math.PI);c.closePath();c.fillStyle=i%2?a:b;c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();}}
function caixa(x,y,cor,n){for(var i=0;i<n;i++)O(x+22+i*30,y-4-(i%2)*9,20,20,cor,INK,4);R(x,y,n*30+16,58,'#d9a066',6);P('M'+(x+6)+' '+(y+29)+'h'+(n*30+4),null,'#a8743c',4);}
function fogos(n,f){for(var i=0;i<n;i++)O((i*397)%1600,(i*211)%520+10,i%4?2.5:5,i%4?2.5:5,f);}
var CENAS={
vila:{n:'Vila',i:'🏘️',d:function(){
  ceu('#8fd6ff','#e6f7ff');O(1420,110,62,62,'#ffd23f',INK);nuvem(260,130,1.1);nuvem(900,90,.9);nuvem(1180,210,.7);
  P('M0 560Q300 430 640 540T1250 510T1600 540V700H0Z','#a5e0a0');
  c.fillStyle='#8ed284';c.fillRect(0,600,1600,300);P('M0 690Q800 640 1600 690V830Q800 790 0 830Z','#f0d9a8');
  arvore(70,625,1);arvore(1530,630,1.05);arvore(800,612,.75);
  R(190,300,480,310,'#fff1d6',8);P('M165 306L430 170L695 306Z','#ff8f6b',INK);O(430,250,30,30,'#fff',INK);P('M430 250V232M430 250H444',null,INK,5);
  [230,330,500,600].forEach(function(x){R(x,370,30,200,'#fff',6);});R(385,450,90,160,'#b0713f',[45,45,0,0]);O(460,535,6,6,'#ffd23f');R(290,318,280,42,'#fff',12);T('PREFEITURA',430,341,30,'#d62b30');R(175,596,510,22,'#e6cfa2',6);
  R(930,330,470,280,'#fff6ef',8);toldo(905,300,520,10,'#57b765','#fff');R(1010,232,310,62,'#ffd23f',16);T('QUITANDA',1165,265,42,INK);
  R(970,410,110,190,'#7fc8e8',10);R(1110,420,260,90,'#cdeefb',8);caixa(1105,540,'#ff6b5e',3);caixa(1215,540,'#ffb03a',3);caixa(1320,540,'#9fd33a',2);
}},
quitanda:{n:'Quitanda',i:'🍎',d:function(){
  ceu('#ffe9b8','#fff3d6');for(var i=0;i<16;i++){c.fillStyle=i%2?'rgba(255,190,90,.18)':'transparent';c.fillRect(i*100,0,100,600);}
  c.fillStyle='#e0a86a';c.fillRect(0,600,1600,300);for(i=0;i<5;i++)P('M0 '+(650+i*58)+'H1600',null,'#c98f52',4);
  toldo(0,0,1600,20,'#57b765','#fff');
  [[90,'#ff6b5e','#ffb03a'],[1090,'#9fd33a','#b07bff']].forEach(function(q){R(q[0],190,420,400,'#c98b4e',10);for(var r=0;r<3;r++){R(q[0]+20,215+r*125,380,105,'#8f5b30',6);for(var k=0;k<6;k++)O(q[0]+55+k*62,286+r*125,27,27,(r+k)%2?q[1]:q[2],INK,4);}});
  R(590,400,420,200,'#d9a066',10);R(570,380,460,34,'#f0c58c',10);T('QUITANDA',800,500,56,'#fff',INK);R(860,300,110,80,'#7d8cff',10);R(876,312,78,26,'#e6f7ff',5);
  R(640,150,320,110,'#3f5d4a',10,'#8f5b30',12);T('Hoje: tudo fresquinho!',800,207,27,'#fff');
}},
horta:{n:'Horta',i:'🥕',d:function(){
  ceu('#a7e3ff','#f3fbe0');O(180,120,64,64,'#ffd23f',INK);nuvem(620,120,1);nuvem(1260,150,1.1);
  P('M0 520Q400 400 800 510T1600 480V640H0Z','#b6e59a');c.fillStyle='#8ed284';c.fillRect(0,590,1600,310);
  for(var i=0;i<21;i++)R(i*80-12,480,34,130,'#fff',[16,16,0,0]);R(-10,520,1620,18,'#fff',4);
  for(var r=0;r<2;r++){R(60+r*40,628+r*70,620,44,'#9a6238',20);R(900-r*30,628+r*70,620,44,'#9a6238',20);
   for(i=0;i<8;i++){P('M'+(110+r*40+i*74)+' '+(634+r*70)+'q-22 -30 -16 -48M'+(110+r*40+i*74)+' '+(634+r*70)+'v-56M'+(110+r*40+i*74)+' '+(634+r*70)+'q22 -30 16 -48',null,'#3e9a4a',8);O(950-r*30+i*74,618+r*70,27,22,r?'#9fd33a':'#57b765',INK,4);}}
  P('M1330 600V330M1230 400H1430',null,'#9a6238',16);R(1275,385,110,130,'#ff8f6b',14);O(1330,330,48,46,'#ffe2a8',INK);P('M1262 306H1398L1372 290L1356 236H1304L1288 290Z','#ffd23f',INK);O(1314,326,5,7,INK);O(1346,326,5,7,INK);P('M1312 346q18 14 36 0',null,INK,5);
}},
praia:{n:'Praia',i:'🏖️',d:function(){
  ceu('#6fcdf5','#d9f5ff',430);O(1330,120,72,72,'#ffd23f',INK);nuvem(330,110,1.1);nuvem(820,160,.8);
  c.fillStyle='#37b3d9';c.fillRect(0,400,1600,220);for(var i=0;i<7;i++)P('M'+((i*270)%1500)+' '+(440+i%4*34)+'q28 -18 56 0t56 0',null,'#a9e8f8',6);
  P('M560 396h150l-26 40h-98Z','#ff6b5e',INK);P('M632 392V286L712 380Z','#fff',INK);
  P('M0 590Q200 560 400 590T800 590T1200 590T1600 590V900H0Z','#fff');P('M0 608Q200 580 400 608T800 608T1200 608T1600 608V900H0Z','#ffe3a3');
  for(i=0;i<60;i++)O((i*311)%1600,640+(i*97)%250,3,2,'#e8bf74');
  P('M140 640Q170 440 130 300',null,INK,38);P('M140 640Q170 440 130 300',null,'#b0793f',28);
  [[-150,-10],[-120,-90],[10,-130],[130,-70],[140,20]].forEach(function(f){P('M130 300Q'+(130+f[0]*.5)+' '+(270+f[1])+' '+(130+f[0])+' '+(320+f[1])+'Q'+(130+f[0]*.4)+' '+(310+f[1]*.4)+' 130 300Z','#57b765',INK,5);});
  P('M1400 650V370',null,INK,16);P('M1400 650V370',null,'#fff',7);P('M1230 440Q1250 320 1400 310Q1550 320 1570 440Q1530 410 1485 440Q1440 410 1400 440Q1355 410 1315 440Q1270 410 1230 440Z','#ff8fb0',INK);P('M1400 310Q1330 350 1315 440Q1355 410 1400 440Q1440 410 1485 440Q1470 350 1400 310','#fff',INK,5);
}},
casa:{n:'Casa',i:'🏠',d:function(){
  ceu('#ffd9e6','#ffe9f1');for(var i=0;i<70;i++)O((i*173)%1600,(i*89)%560+20,7,7,'rgba(255,255,255,.75)');
  c.fillStyle='#e9bd85';c.fillRect(0,600,1600,300);for(i=0;i<9;i++)P('M'+(i*200)+' 600L'+(i*260-240)+' 900',null,'#d3a267',4);R(-10,580,1620,24,'#fff',0);
  R(640,120,320,260,'#a7e3ff',14,'#fff',16);R(630,110,340,280,null,18);P('M800 120V380M640 250H960',null,'#fff',12);nuvem(730,190,.5);P('M610 90Q650 250 600 410H690Q700 250 690 90ZM990 90Q950 250 1000 410H910Q900 250 910 90Z','#b98cff',INK);P('M580 92H1020',null,'#9a6238',16);
  R(90,420,420,190,'#7d8cff',40);R(60,480,80,130,'#96a3ff',28);R(460,480,80,130,'#96a3ff',28);R(140,510,320,70,'#aab4ff',20);O(210,500,42,36,'#ffd23f',INK);
  R(1120,360,380,250,'#c98b4e',12);R(1150,390,150,90,'#e6b27a',8);R(1320,390,150,90,'#e6b27a',8);R(1150,500,320,90,'#e6b27a',8);[1225,1395,1310].forEach(function(x,i){O(x,i<2?435:545,8,8,INK);});
  R(1200,250,150,110,'#3a4a5c',12);R(1214,262,122,76,'#8fe0ff',8);P('M1275 250l-26 -44M1275 250l26 -44',null,INK,6);O(1430,330,26,30,'#ff8fb0',INK);P('M1430 300q-20 -40 -34 -40M1430 300q4 -46 24 -56',null,'#57b765',8);
  R(560,660,480,120,'#ff8fb0',60);R(590,678,420,84,null,42,'#fff',6);
}},
palco:{n:'Palco',i:'🎭',d:function(){
  ceu('#3b2550','#6a3f8f');[[400,'rgba(255,240,170,.28)'],[800,'rgba(255,255,255,.25)'],[1200,'rgba(255,180,220,.28)']].forEach(function(q){P('M'+q[0]+' 60L'+(q[0]-190)+' 800H'+(q[0]+190)+'Z',q[1]);});
  c.fillStyle='#c98b4e';c.fillRect(0,600,1600,300);for(var i=0;i<6;i++)P('M0 '+(640+i*46)+'H1600',null,'#a8703a',4);
  fogos(40,'#ffd23f');T('SHOW DA TURMA',800,190,92,'#ffd23f',INK);
  for(i=0;i<5;i++){P('M'+(i*62)+' 0Q'+(i*62+50)+' 320 '+(i*40-20)+' 640H'+(i*40+50)+'Q'+(i*62+100)+' 320 '+(i*62+62)+' 0Z',i%2?'#d93a50':'#f0566b',INK,4);P('M'+(1600-i*62)+' 0Q'+(1550-i*62)+' 320 '+(1620-i*40)+' 640H'+(1550-i*40)+'Q'+(1500-i*62)+' 320 '+(1538-i*62)+' 0Z',i%2?'#d93a50':'#f0566b',INK,4);}
  toldo(0,-10,1600,16,'#d93a50','#f0566b');for(i=0;i<12;i++)O(70+i*133,878,26,22,'#fff3b0',INK);
}},
acampamento:{n:'Acampamento',i:'⛺',d:function(){
  ceu('#1d2352','#4b4a8f');fogos(70,'#fff6cf');O(1340,130,66,66,'#fff3c4');O(1316,112,12,12,'#e8d99c');O(1362,150,17,17,'#e8d99c');
  P('M0 540Q300 420 700 520T1600 480V640H0Z','#2c4f4a');for(var i=0;i<11;i++){var x=i*160+20;P('M'+(x-70)+' 600L'+x+' 380L'+(x+70)+' 600Z',i%2?'#2f6b52':'#275a46',INK,5);}
  c.fillStyle='#4f8f5c';c.fillRect(0,590,1600,310);
  P('M170 660L400 350L630 660Z','#ff9a3f',INK);P('M400 350L330 660H470Z','#7a3f1a',INK);P('M400 350L380 330M400 350L420 330',null,INK,6);
  var g=c.createRadialGradient(1060,640,10,1060,640,330);g.addColorStop(0,'rgba(255,190,80,.6)');g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.fillRect(700,300,760,600);
  P('M980 690L1140 650M980 650L1140 690',null,INK,30);P('M980 690L1140 650M980 650L1140 690',null,'#9a6238',20);P('M1060 510C1130 590 1120 660 1060 662C1000 660 990 600 1030 570C1030 600 1050 590 1060 510Z','#ff7a2f',INK,5);P('M1062 580C1094 620 1086 654 1060 655C1036 654 1034 624 1062 580Z','#ffd23f');
  R(1280,640,210,46,'#9a6238',22);O(1482,663,16,22,'#e6b27a',INK,5);
}},
espaco:{n:'Espaço',i:'🚀',d:function(){
  ceu('#140f33','#3a2a6e',900);fogos(130,'#fff');O(300,170,90,90,'#ff9a5e',INK);c.save();c.translate(300,170);c.rotate(-.3);O(0,0,160,30,null,'#ffe2a8',14);c.restore();O(1330,210,120,120,'#5ec6e6',INK);P('M1250 180q50 -50 90 -10t-20 60t-70 -50ZM1360 250q40 -20 60 10t-50 30Z','#7ad08f');
  P('M0 650Q400 570 800 620T1600 600V900H0Z','#cfc6e8',INK);[[180,760,90],[620,700,60],[1100,810,110],[1430,690,66],[820,850,50]].forEach(function(q){O(q[0],q[1],q[2],q[2]*.3,'#aea3cf',INK,4);});
  P('M980 620L940 660V560L980 510ZM1120 620L1160 660V560L1120 510Z','#ff6b8a',INK);P('M980 630V400Q990 290 1050 240Q1110 290 1120 400V630Z','#fff',INK);P('M992 360Q1004 290 1050 240Q1096 290 1108 360Z','#ff6b8a',INK);O(1050,430,38,38,'#8fe0ff',INK);
}}};
var cache={};
window.Cenas={lista:CENAS,pega:function(id){
  if(cache[id])return cache[id];var k=document.createElement('canvas');k.width=1600;k.height=900;c=k.getContext('2d');(CENAS[id]||CENAS.vila).d();return cache[id]=k;},
  limpa:function(){cache={};}};
})();
