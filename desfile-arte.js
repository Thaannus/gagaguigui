/* desfile-arte.js — bonecos, roupas e cenários do "Desfile Fashion".
   Origem do boneco: entre os pés, no chão. Altura ~355. */
(function(){
'use strict';
var D=window.DESFILE,TAU=Math.PI*2,K='#3b2c4d',c,GY=[-240,0];
var IX={};D.cats.forEach(function(q,i){IX[q.id]=i;});
var PELE=['#ffe0cc','#ffcfa8','#eab07c','#c98a5a','#96603f','#6a4130','#a5dc8c','#cdb4f5','#cfd8e6'];
function esc(h,f){var n=parseInt(h.slice(1),16),r=function(v){return Math.max(0,Math.min(255,Math.round(v*f)));};return'rgb('+r(n>>16)+','+r(n>>8&255)+','+r(n&255)+')';}
/* cor da paleta → tinta (ouro, prata e arco-íris são degradês) */
function tinta(i,x0,x1){
  var v=D.cores[i],g;if(v.charAt(0)==='#')return v;
  if(v==='arco'){g=c.createLinearGradient(0,GY[0],0,GY[1]);['#ff5d6c','#ff9f43','#ffe14d','#5fd06f','#4db5f5','#9b6bea'].forEach(function(q,k){g.addColorStop(k/5,q);});return g;}
  g=c.createLinearGradient(x0===undefined?-45:x0,GY[0],x1===undefined?45:x1,GY[1]);
  (v==='ouro'?['#ffe48a','#e9ab2e','#fff3bd','#d8932a','#ffdc70']:['#f4f7fc','#aeb9cb','#ffffff','#9eabc0','#dfe6f0']).forEach(function(q,k){g.addColorStop(k/4,q);});return g;
}
function escura(i){var v=D.cores[i];return v==='arco'?'#6b4bb0':v==='ouro'?'#b0761c':v==='prata'?'#8490a6':esc(v,.78);}
function P(d){return new Path2D(d);}
function cor(d,f,l,s){var p=typeof d==='string'?P(d):d;if(f){c.fillStyle=f;c.fill(p);}if(l!==0){c.strokeStyle=s||K;c.lineWidth=l||4;c.lineJoin=c.lineCap='round';c.stroke(p);}return p;}
function el(x,y,a,b,f,l,s,r){var p=new Path2D();p.ellipse(x,y,a,b,r||0,0,TAU);return cor(p,f,l,s);}
function fio(d,s,l){cor(d,null,l||4,s);}
function estrela(x,y,r,f,l,s){var p=new Path2D();for(var i=0;i<10;i++){var a=-Math.PI/2+i*TAU/10,q=i%2?r*.5:r;p[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}p.closePath();cor(p,f,l,s);}
function coracao(x,y,r,f,l,s){cor('M'+x+' '+(y+r)+'C'+(x-r*1.9)+' '+(y-r*.2)+' '+(x-r)+' '+(y-r*1.3)+' '+x+' '+(y-r*.35)+'C'+(x+r)+' '+(y-r*1.3)+' '+(x+r*1.9)+' '+(y-r*.2)+' '+x+' '+(y+r)+'Z',f,l,s);}
function florzinha(x,y,r,f,m,l){for(var i=0;i<5;i++){var a=i*TAU/5-Math.PI/2;el(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.5,r*.5,f,l===undefined?2.5:l);}el(x,y,r*.36,r*.36,m||'#ffd23f',0);}
/* estampa dentro de uma peça já recortada */
function estampa(e,i,x0,y0,x1,y1){
  if(!e)return;var claro=[0,2,5,8,12,14,16,18].indexOf(i)>=0,f=claro?(i===0?'#ff7fa9':escura(i)):'rgba(255,255,255,.82)',x,y,k=0;c.fillStyle=f;
  if(e===1){for(y=y0+4;y<y1;y+=15)c.fillRect(x0,y,x1-x0,6);return;}
  if(e===5){c.globalAlpha=.5;for(y=y0;y<y1;y+=18)c.fillRect(x0,y,x1-x0,8);for(x=Math.ceil(x0/18)*18-4;x<x1;x+=18)c.fillRect(x,y0,8,y1-y0);c.globalAlpha=1;return;}
  var p=e===7?12:19;for(y=y0+6;y<y1+p;y+=p*.86,k++)for(x=-Math.ceil(-x0/p+1)*p+(k%2?p/2:0);x<x1+p;x+=p){
    if(e===2)el(x,y,4,4,f,0);else if(e===3)coracao(x,y,5,f,0);else if(e===4)estrela(x,y,6.5,f,0);else if(e===6)florzinha(x,y,7,f,claro?'#fff':'#ffd23f',0);
    else{var t=((k*7+Math.round(x))%5+5)%5;c.globalAlpha=.35+t*.15;estrela(x+t*1.5,y+t,t%2?2.6:4.4,'#fff',0);c.globalAlpha=1;}}
}
/* uma peça de roupa: tinta, estampa, sombra de um lado e contorno */
function peca(d,it,l){
  var p=typeof d==='string'?P(d):d;c.fillStyle=tinta(it[1]);c.fill(p);c.save();c.clip(p);estampa(it[2],it[1],-110,-245,110,8);
  c.globalAlpha=.13;c.fillStyle='#2a1440';c.fillRect(13,-260,120,280);c.globalAlpha=1;c.restore();cor(p,null,l||4);return p;
}
function membro(pt,f,w){var d='M'+pt[0]+' '+pt[1]+'Q'+pt[2]+' '+pt[3]+' '+pt[4]+' '+pt[5];fio(d,K,w+8);fio(d,f,w);}
function corta(pt,t){var ax=pt[0]+(pt[2]-pt[0])*t,ay=pt[1]+(pt[3]-pt[1])*t,bx=pt[2]+(pt[4]-pt[2])*t,by=pt[3]+(pt[5]-pt[3])*t;return[pt[0],pt[1],ax,ay,ax+(bx-ax)*t,ay+(by-ay)*t];}

/* ---------- cabelo ---------- */
function cabeloTras(h,a){
  var f=tinta(h[1]),e=escura(h[1]),i=h[0];
  if(i===1)cor('M-60 -300C-72 -262 -68 -246 -58 -240Q0 -230 58 -240C68 -246 72 -262 60 -300Z',f);
  if(i===2)cor('M-58 -310C-74 -240 -70 -190 -62 -158Q0 -142 62 -158C70 -190 74 -240 58 -310Z',f);
  if(i===3)cor('M-58 -312C-84 -284 -62 -262 -76 -238C-88 -214 -64 -202 -72 -176Q-60 -152 -40 -166Q0 -150 40 -166Q60 -152 72 -176C64 -202 88 -214 76 -238C62 -262 84 -284 58 -312Z',f);
  if(i===4){var p=new Path2D();for(var k=0;k<14;k++){var g=Math.PI*.86+k*Math.PI*1.28/13;p.moveTo(Math.cos(g)*66+24,-312+Math.sin(g)*62);p.arc(Math.cos(g)*66,-312+Math.sin(g)*62,24,0,TAU);}cor(p,f,8);el(0,-312,74,68,f,0);c.fillStyle=f;c.fill(p);}
  if(i===5){c.save();c.translate(34,-340);c.rotate(-.12+Math.sin(a*6)*.06);cor('M0 0C60 -30 74 40 54 92Q48 122 30 134Q38 84 18 52Q4 34 -6 18Z',f);fio('M26 8Q50 40 40 92',e,3);c.restore();}
  if(i===6)[-1,1].forEach(function(s){c.save();c.scale(s,1);c.translate(56,-318);c.rotate(Math.sin(a*6)*.05);cor('M0 0C44 -34 62 14 48 54Q42 88 22 96Q28 56 8 34Z',f);fio('M22 2Q42 30 32 66',e,3);c.restore();});
  if(i===8)[-1,1].forEach(function(s){for(var k=0;k<6;k++)el(s*(57+k%2*2),-268+k*21,14-k*.9,13,f,4);el(s*57,-144,9,6,'#ff4f93',3);cor('M'+(s*57-8)+' -138L'+(s*57+8)+' -138L'+s*57+' -120Z',f,3.5);});
  if(i===10){var q=new Path2D();[[-62,-300],[-70,-272],[-68,-242],[-60,-214],[-44,-194],[62,-300],[70,-272],[68,-242],[60,-214],[44,-194],[-22,-200],[22,-200],[0,-206]].forEach(function(z){q.moveTo(z[0]+20,z[1]);q.arc(z[0],z[1],20,0,TAU);});cor(q,f,8);c.fillStyle=f;c.fill(q);c.fillRect(-60,-310,120,110);}
}
function cabeloFrente(h){
  var f=tinta(h[1]),e=escura(h[1]),i=h[0];
  var lado='M-60 -290C-66 -372 66 -372 60 -290C56 -312 42 -326 24 -334C4 -316 -30 -312 -47 -312Q-56 -304 -60 -290Z',
      reta='M-61 -284C-68 -374 68 -374 61 -284Q56 -302 47 -312Q24 -318 0 -317Q-24 -318 -47 -312Q-56 -302 -61 -284Z',
      meio='M-60 -288C-66 -372 66 -372 60 -288C56 -312 30 -326 2 -342C-28 -326 -56 -312 -60 -288Z';
  if(i===7){el(0,-372,25,22,f,4);fio('M-12 -378Q0 -388 13 -374M-8 -366Q4 -372 12 -364',e,3);}
  if(i===9){cor('M-57 -302Q-58 -346 -20 -350L20 -350Q58 -346 57 -302Q50 -326 30 -334L-30 -334Q-50 -326 -57 -302Z',e);cor('M-22 -326L-28 -372L-14 -358L-8 -392L4 -364L16 -390L18 -360L32 -374L22 -326Q0 -318 -22 -326Z',f);return;}
  cor(i===1||i===6?reta:(i===2||i===5||i===8||i===7)?meio:lado,f);
  c.save();c.globalAlpha=.55;fio('M-38 -331Q-22 -343 -2 -345','#fff',5);c.restore();
  if(i===0)cor('M-8 -354Q2 -374 20 -372Q12 -362 14 -352Z',f);
  if(i===5)el(30,-347,9,7,'#ff4f93',3.5);
  if(i===6){el(-58,-320,7,8,'#ff4f93',3.5);el(58,-320,7,8,'#ff4f93',3.5);}
  if(i===3)[-1,1].forEach(function(s){cor('M'+s*56+' -306Q'+s*70+' -284 '+s*58+' -262Q'+s*50+' -284 '+s*56+' -306Z',f,3.5);});
  if(i===10||i===4){[-44,-22,0,22,44].forEach(function(x,k){el(x,-336+Math.abs(k-2)*7,15,14,f,3.5);});}
}
/* ---------- rosto ---------- */
function rosto(i,bot,t){
  var pisca=(t%3.4)<.12;
  function olho(s,fechado){var x=s*22,y=-296;
    if(fechado||pisca){fio('M'+(x-9)+' '+y+'Q'+x+' '+(y+9)+' '+(x+9)+' '+y,K,4.5);return;}
    el(x,y,9.5,12,'#fff',3.5);el(x,y+1,7,9.5,bot?'#2aa6c9':'#5b3a86',0);el(x,y+2,4.5,6.5,K,0);el(x-2.5,y-3.5,3,3.5,'#fff',0);el(x+3,y+5,1.7,1.7,'#fff',0);
    if(i===2||i===5)fio('M'+(x+s*9)+' '+(y-7)+'L'+(x+s*16)+' '+(y-12)+'M'+(x+s*10)+' '+(y-2)+'L'+(x+s*17)+' '+(y-4),K,3.5);}
  olho(-1);olho(1,i===1);
  if(i!==2){fio('M-31 -314Q-23 -320 -14 -316M14 -316Q23 -320 31 -314',K,3);}else fio('M-32 -314L-13 -318M13 -318L32 -314',K,4);
  c.globalAlpha=.5;el(-37,-278,9,6,'#ff7d9c',0);el(37,-278,9,6,'#ff7d9c',0);if(i===3){el(-37,-278,12,8,'#ff5f86',0);el(37,-278,12,8,'#ff5f86',0);}c.globalAlpha=1;
  if(i===0||i===1||i===5)cor('M-12 -277Q0 -274 12 -277Q10 -261 0 -261Q-10 -261 -12 -277Z','#d6425f',3.5);
  else if(i===2)cor('M-9 -272Q-4 -277 0 -274Q4 -277 9 -272Q0 -264 -9 -272Z','#e0426c',3);
  else if(i===3)fio('M-7 -274Q0 -266 7 -274',K,4);
  else if(i===4){cor('M-14 -277Q0 -272 14 -277Q10 -260 0 -260Q-10 -260 -14 -277Z','#a92547',3.5);cor('M-9 -275L-3 -274L-6 -266Z','#fff',0);cor('M9 -275L3 -274L6 -266Z','#fff',0);}
  else{cor('M-5 -284L5 -284L0 -278Z','#ff7d9c',3);fio('M0 -278Q-4 -268 -11 -273M0 -278Q4 -268 11 -273',K,3.5);fio('M-30 -277L-50 -281M-30 -271L-49 -269M30 -277L50 -281M30 -271L49 -269',K,3);}
  if(i===5){estrela(-41,-287,5,'#ffd23f',0);estrela(41,-287,5,'#ff8fd0',0);estrela(-46,-276,3.5,'#8fe6ff',0);estrela(47,-276,3.5,'#ffd23f',0);}
}
/* ---------- costas ---------- */
function costas(it,t){
  var i=it[0],f,e,b=Math.sin(t*4)*.07;if(!i)return;GY=[-300,-60];f=tinta(it[1],-90,90);e=escura(it[1]);
  if(i<4)[-1,1].forEach(function(s){c.save();c.scale(s,1);c.translate(14,-205);c.rotate(b);
    if(i===1){c.globalAlpha=.9;cor('M0 0C30 -84 116 -92 106 -34C102 -4 50 12 0 8Z',f);cor('M0 8C50 6 92 24 78 62C64 88 24 50 0 8Z',f);c.globalAlpha=.6;el(76,-38,13,10,'#fff',0);el(56,38,8,8,'#fff',0);fio('M6 2Q46 -34 88 -58','#fff',3);c.globalAlpha=1;}
    if(i===2){cor('M0 -4C20 -76 92 -92 112 -60C112 -46 104 -38 98 -36C104 -18 92 -8 84 -8C86 8 70 18 60 14C56 28 24 30 0 14Z',f);fio('M30 -22Q62 -46 98 -36M28 -4Q56 -18 84 -8M26 10Q44 2 60 14',e,3);}
    if(i===3){cor('M0 -2C24 -70 70 -76 112 -66Q96 -44 100 -18Q84 -24 74 -4Q60 -14 48 10Q30 -2 0 12Z',f);fio('M4 0Q50 -40 110 -65M6 2L74 -5',e,3);}
    c.restore();});
  if(i===7||i===8)[-1,1].forEach(function(s){c.save();c.scale(s,1);c.translate(14,-205);c.rotate(b);
    if(i===7){[['M0 0L34 -74L112 -100L104 -44L56 -4Z',1],['M0 4L60 2L98 22L84 62L44 76Z',.9]].forEach(function(q){c.globalAlpha=.88;cor(q[0],f);c.globalAlpha=1;});c.globalAlpha=.75;cor('M6 -4L40 -66L70 -52L50 -10Z','#fff',0);cor('M14 12L54 10L46 52Z','#fff',0);fio('M0 0L70 -52L112 -100M70 -52L104 -44M0 4L64 34L98 22M64 34L44 76','#fff',3);c.globalAlpha=.5+.5*Math.sin(t*5+s);estrela(100,-80,9,'#fff',0);estrela(80,50,7,'#fff',0);c.globalAlpha=1;}
    else{cor('M0 0C16 -60 50 -92 92 -108L96 -124L106 -106C124 -84 128 -50 122 -14Q106 -30 94 -6Q78 -22 64 8Q46 -8 30 24Q14 12 0 16Z',f);fio('M6 2Q46 -56 98 -106L122 -20M98 -106L94 -10M98 -106Q72 -60 64 4',e,4);cor('M88 -106L96 -128L108 -106Z','#ffd23f',3);}
    c.restore();});
  if(i===4){cor('M-34 -234Q0 -222 34 -234C58 -160 '+(78+b*60)+' -80 '+(72+b*90)+' -26Q36 -14 0 -24Q-36 -14 '+(-72+b*90)+' -26C'+(-78+b*60)+' -80 -58 -160 -34 -234Z',f);fio('M-40 -130L-50 -34M40 -130L50 -34M0 -120L0 -36',e,3);}
  if(i===5){cor('M-54 -222Q0 -250 54 -222Q74 -180 64 -128Q0 -116 -64 -128Q-74 -180 -54 -222Z',f);fio('M-62 -160Q-52 -154 -44 -158M62 -160Q52 -154 44 -158',e,4);}
  if(i===6)[-1,1].forEach(function(s){c.save();c.translate(s*54,-190);cor('M-8 46L8 46L'+(3)+' '+(66+Math.sin(t*22+s)*10)+'L0 76L-4 64Z','#ff9f43',3);cor('M-6 46L6 46L0 62Z','#ffe14d',0);cor('M-15 44L-15 -24Q0 -56 15 -24L15 44Z',f);cor('M-15 -22Q0 -56 15 -22Z','#ea3b45');fio('M-15 20L15 20',e,3);c.restore();});
}
function alcas(it){if(it[0]===5||it[0]===6)fio('M-25 -233Q-30 -200 -27 -172M25 -233Q30 -200 27 -172',escura(it[1]),7);if(it[0]===4){GY=[-300,-60];fio('M-30 -234Q0 -218 30 -234',K,13);fio('M-30 -234Q0 -218 30 -234',tinta(it[1]),6);el(0,-225,6,6,'#ffd23f',3);}}
/* ---------- sapatos: um pé por vez, chão em y=0 ---------- */
function sapato(it,s,dy,longa){
  var i=it[0],f,e=escura(it[1]);GY=[-45,2];f=tinta(it[1],-20,20);c.save();c.translate(s*16,dy);c.scale(s,1);
  var pe='M-11 -16Q-12 0 -6 0L16 0Q24 -2 20 -10Q14 -16 10 -18Z';
  if(i===0){cor('M-12 -20Q-13 -3 -8 -3L18 -3Q24 -6 19 -12Q12 -16 10 -22Z',f);cor('M-12 -4L20 -4Q22 2 16 2L-9 2Q-13 2 -12 -4Z','#fff',3);if(!longa)fio('M-2 -15L9 -13',it[1]?'#fff':'#ff6b8a',3);}
  if(i===1){if(!longa)cor('M-13 -48Q0 -44 13 -48L12 -18L-12 -18Z',f);cor(pe,f);if(!longa)fio('M-12 -38L12 -38',e,3);}
  if(i===2){cor('M-11 -12Q-12 1 -6 1L15 1Q22 -1 18 -8Q4 -2 -4 -14Z',f);cor('M4 -8L-3 -14L-3 -3ZM4 -8L12 -14L12 -3Z',f,2.5);}
  if(i===3){cor('M-12 -24L11 -24Q20 -18 20 -12L-12 -12Z',f);cor('M-13 -13L21 -13L20 2L-12 2Z',D.cores[it[1]]==='#ffffff'?'#ffd23f':'#fff');fio('M-10 -5L18 -5',e,3);}
  if(i===4){if(!longa)cor('M-14 -44L14 -44L12 -14L-12 -14Z',f);cor('M-12 -18Q-15 1 -8 1L16 1Q26 -3 20 -12Q14 -18 11 -20Z',f);if(!longa)fio('M-14 -40L14 -40','#fff',4);fio('M8 -12Q14 -12 16 -8','#fff',3);}
  if(i===5){cor('M-12 -3L18 -3Q22 2 16 2L-10 2Z',f,3.5);fio('M-10 -4Q2 -18 15 -4M-9 -14L9 -14',K,8);fio('M-10 -4Q2 -18 15 -4M-9 -14L9 -14',tinta(it[1],-20,20),4);}
  if(i===6){el(4,-9,18,12,f);el(-4,-21,4,7,f,3);el(10,-21,4,7,f,3);el(0,-9,1.8,2.2,K,0);el(11,-9,1.8,2.2,K,0);el(5.5,-5,2.4,1.8,'#ff7d9c',0);}
  if(i===7){cor('M-12 -36L12 -36L11 -14L-11 -14Z',f);cor('M-13 -18Q-15 1 -8 1L17 1Q25 -3 20 -13Q12 -20 10 -20Z',f);el(-9,-38,7,6,'#fff',3);el(9,-38,7,6,'#fff',3);el(0,-39,8,7,'#fff',3);}
  if(i===8){cor('M-13 -17Q-13 1 -6 2L16 2Q23 0 19 -8Q6 -2 -3 -17Z',f);cor('M-13 -12L-7 -8L-8 2L-13 2Z',f,3);c.globalAlpha=.8;fio('M2 -4L14 -2','#fff',3);c.globalAlpha=1;estrela(4,-13,8,'#fff',2.5);}
  if(i===9){c.globalAlpha=.45;el(4,2,25,7,D.cores[it[1]].charAt(0)==='#'&&it[1]>2?D.cores[it[1]]:'#5ff2ff',0);c.globalAlpha=1;if(!longa){cor('M-13 -36Q0 -32 11 -36L12 -18L-12 -18Z',f);}cor('M-12 -22Q-13 -3 -8 -3L18 -3Q24 -6 19 -12Q12 -16 10 -23Z',f);cor('M-12 -5L20 -5Q22 2 16 2L-9 2Q-13 2 -12 -5Z','#5ff2ff',3);cor('M-1 -19L9 -19L3 -13L10 -13L-2 -5L1 -11L-5 -11Z','#ffd23f',2);}
  c.restore();
}
/* ---------- parte de baixo ---------- */
function calca(a,b,w1,w2,y){return'M-28 -160L28 -160L'+(w1)+' '+(y+b)+'L'+(16-w2)+' '+(y+b)+'Q6 -96 0 -122Q-6 -96 '+(-16+w2)+' '+(y+a)+'L'+(-w1)+' '+(y+a)+'Z';}
function baixo(it,a,b,t){
  var i=it[0],e=escura(it[1]),w=Math.sin(t*6)*3;GY=[-165,-10];
  if(i===0)peca(calca(a,b,31,12,-12),it);
  if(i===1)peca('M-27 -160L27 -160Q27 -70 44 '+(-8+b)+'Q24 '+(-2+b)+' 2 '+(-8+b)+'Q9 -80 0 -122Q-9 -80 -2 '+(-8+a)+'Q-24 '+(-2+a)+' -44 '+(-8+a)+'Q-27 -70 -27 -160Z',it);
  if(i===2){peca('M-28 -160L28 -160L35 -92Q20 -86 4 -91L0 -118L-4 -91Q-20 -86 -35 -92Z',it);}
  if(i===3){peca('M-27 -160L27 -160Q44 -122 '+(58+w)+' -84Q46 -72 32 -80Q16 -68 0 -79Q-16 -68 -32 -80Q-46 -72 '+(-58+w)+' -84Q-44 -122 -27 -160Z',it);fio('M-15 -140L-30 -88M15 -140L30 -88M0 -138L0 -86',e,2.5);}
  if(i===4){peca('M-27 -160L27 -160Q40 -80 '+(48+w)+' -24Q0 -10 '+(-48+w)+' -24Q-40 -80 -27 -160Z',it);fio('M-13 -138L-24 -28M13 -138L24 -28',e,2.5);}
  if(i===5){[[62,-90],[54,-104],[44,-118]].forEach(function(q,k){var d='M-26 -158L26 -158Q'+q[0]+' -142 '+(q[0]+w)+' '+q[1];for(var x=q[0]-14;x>=-q[0]+10;x-=18)d+='Q'+(x+9)+' '+(q[1]+14)+' '+(x-4+w)+' '+q[1];d+='Q'+(-q[0])+' -142 -26 -158Z';c.globalAlpha=k?1:.9;peca(d,it,3.5);c.globalAlpha=1;});}
  if(i===6){peca(calca(a,b,29,11,-14),it);fio('M-26 -66L-12 -62M-25 -58L-13 -56M12 -84L25 -88M13 -76L24 -79','#fff',4);}
  if(i<5||i===6)cor('M-28 -162L28 -162L29 -151L-29 -151Z',i===3||i===4?tinta(it[1]):e,3.5);
  if(i===0||i===6)cor('M-5 -161L6 -161L6 -152L-5 -152Z','#ffd23f',2.5);
}
/* ---------- blusas (devolve o comprimento e a largura da manga) ---------- */
var TORSO='M-25 -237Q0 -222 25 -237Q36 -234 38 -226L30 -198Q27 -174 29 -150L-29 -150Q-27 -174 -30 -198L-38 -226Q-36 -234 -25 -237Z';
var MANGA=[[.5,20],[.9,21],0,[.5,19],[.9,21],[.34,27],[.45,21],[.86,18]];
function cima(it){
  var i=it[0],e=escura(it[1]);GY=[-240,-145];
  if(i===1){peca('M-25 -237Q0 -218 25 -237Q38 -234 40 -226L34 -198Q34 -170 34 -146Q0 -140 -34 -146Q-34 -170 -34 -198L-40 -226Q-38 -234 -25 -237Z',it);cor('M-30 -236Q0 -250 30 -236Q20 -216 0 -215Q-20 -216 -30 -236Z',e);cor('M-18 -152L-13 -174L13 -174L18 -152Z',e,3);fio('M-7 -216L-8 -198M7 -216L8 -198','#fff',3);return;}
  if(i===2){peca('M-22 -238L-14 -238Q-12 -214 0 -214Q12 -214 14 -238L22 -238Q24 -212 32 -206Q27 -174 29 -148L-29 -148Q-27 -174 -32 -206Q-24 -212 -22 -238Z',it);return;}
  if(i===4){cor(TORSO,'#fff');peca('M-25 -238L-8 -226L-9 -148L-32 -148Q-28 -174 -31 -198L-39 -226Q-36 -234 -25 -238Z',it);peca('M25 -238L8 -226L9 -148L32 -148Q28 -174 31 -198L39 -226Q36 -234 25 -238Z',it);cor('M-27 -240L-6 -222L-22 -204L-30 -222Z',e,3);cor('M27 -240L6 -222L22 -204L30 -222Z',e,3);fio('M-9 -200L-9 -152','#dfe6f0',3);return;}
  if(i===7){peca('M-54 -250L-24 -236Q0 -222 24 -236L54 -250Q48 -222 30 -200L30 -150L0 -140L-30 -150L-30 -200Q-48 -222 -54 -250Z',it);cor('M0 -214L16 -196L0 -174L-16 -196Z','#7ef0e6',3);fio('M-28 -160L0 -151L28 -160','#7ef0e6',4);return;}
  peca(TORSO,it);
  if(i===0)fio('M-19 -234Q0 -221 19 -234',e,4);
  if(i===3){cor('M-4 -226L4 -226L7 -176L0 -166L-7 -176Z',it[1]===3?'#3c6fe0':'#ea3b45',3);cor('M-22 -240L0 -224L-14 -212Z','#fff',3);cor('M22 -240L0 -224L14 -212Z','#fff',3);}
  if(i===5){cor('M-22 -238Q-20 -226 -12 -228Q-8 -220 0 -224Q8 -220 12 -228Q20 -226 22 -238Q0 -226 -22 -238Z','#fff',3);el(0,-206,3,3,'#fff',2.5);el(0,-190,3,3,'#fff',2.5);el(0,-174,3,3,'#fff',2.5);}
  if(i===6){fio('M-31 -226L-25 -152M31 -226L25 -152','#fff',5);c.fillStyle='#fff';c.strokeStyle=K;c.lineWidth=5;c.font='800 38px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeText('10',0,-187);c.fillText('10',0,-187);}
}
/* ---------- looks inteiros ---------- */
var MANGAV=[0,[.34,27],0,0,0,[.5,20],[.9,23],[.92,20],[.9,24],0,[.4,26],[.95,19],0,[.34,27],0,[.92,20],[.93,22],[.93,21]];
function vestido(it,a,b,t){
  var i=it[0],e=escura(it[1]),f,w=Math.sin(t*6)*4;GY=[-238,-10];f=tinta(it[1]);
  var busto='M-30 -222Q-16 -232 0 -220Q16 -232 30 -222L27 -158L-27 -158Z',alca='M-22 -226L-20 -240M22 -226L20 -240';
  if(i===1){peca('M-26 -164L26 -164C58 -150 '+(92+w)+' -76 '+(94+w)+' -12Q48 2 0 -6Q-48 2 '+(-94+w)+' -12C-92 -76 -58 -150 -26 -164Z',it);
    for(var k=-2;k<=2;k++)fio('M'+(k*34-17+w)+' -48Q'+(k*34+w)+' -24 '+(k*34+17+w)+' -48','#fff',5);for(k=-2;k<=3;k++)el(k*34-17+w,-50,5,5,'#ffd23f',2.5);
    peca(busto,it);fio('M-11 -214L11 -198M11 -214L-11 -198M-11 -196L11 -180M11 -196L-11 -180','#fff',3);cor('M-28 -166Q0 -156 28 -166L28 -156Q0 -146 -28 -156Z','#ffd23f',3);}
  if(i===2){fio(alca,K,9);fio(alca,f,4);peca('M-26 -166L26 -166Q48 -122 '+(56+w)+' -72Q0 -58 '+(-56+w)+' -72Q-48 -122 -26 -166Z',it);peca(busto,it);fio('M'+(-52+w)+' -82Q0 -68 '+(52+w)+' -82','#fff',4);cor('M0 -160L-15 -170L-15 -150ZM0 -160L15 -170L15 -150Z','#fff',3);}
  if(i===3){peca('M-30 -222Q-16 -232 0 -220Q16 -232 30 -222C26 -190 24 -170 32 -140C36 -110 26 -84 30 -66Q62 -40 '+(76+w)+' -6Q0 8 '+(-76+w)+' -6Q-62 -40 -30 -66C-26 -84 -36 -110 -32 -140C-24 -170 -26 -190 -30 -222Z',it);fio('M-28 -64Q0 -52 28 -64M-14 -54L-30 -8M14 -54L30 -8',e,3);cor('M-27 -174L27 -160L27 -150L-27 -164Z','#fff',3);estrela(14,-162,9,'#ffd23f',2.5);}
  if(i===4){fio(alca,K,9);fio(alca,f,4);[-52,-30,-8,14,36].concat([-40,-18,4,26]).forEach(function(x,k){var y=k<5?-72:-92;peca('M'+(x*.45)+' -166L'+(x*.45+12)+' -166Q'+(x+24+w)+' -110 '+(x+8+w)+' '+(y+10)+'Q'+(x-12+w)+' -110 '+(x*.45)+' -166Z',it,3.5);});peca(busto,it);florzinha(0,-164,12,'#fff');florzinha(-18,-164,8,'#ffb6d0');florzinha(18,-164,8,'#ffb6d0');}
  if(i===5){cor(TORSO,'#fff');fio('M-30 -214L30 -214M-28 -196L-20 -196M20 -196L28 -196','#ff8fb0',5);GY=[-215,-10];peca(calca(a,b,32,13,-12),it);peca('M-18 -206L18 -206L24 -170L30 -152L-30 -152L-24 -170Z',it);fio('M-16 -204L-22 -236M16 -204L22 -236',K,12);fio('M-16 -204L-22 -236M16 -204L22 -236',f,6);el(-16,-200,4,4,'#ffd23f',2.5);el(16,-200,4,4,'#ffd23f',2.5);cor('M-11 -190L11 -190L9 -174L0 -170L-9 -174Z',e,3);}
  if(i===6){peca(calca(a,b,36,16,-16),it);peca('M-28 -240Q0 -226 28 -240Q44 -234 44 -222L36 -196L36 -146Q0 -138 -36 -146L-36 -196L-44 -222Q-44 -234 -28 -240Z',it);cor('M-28 -240Q0 -222 28 -240L24 -228Q0 -214 -24 -228Z','#c5cfdd',3);cor('M-19 -204L19 -204L19 -172L-19 -172Z','#dfe6f0',3.5);el(-10,-194,4,4,'#ea3b45',2);el(1,-194,4,4,'#ffd23f',2);el(11,-194,4,4,'#4fb860',2);fio('M-12 -181L12 -181','#3c6fe0',4);fio('M-36 -152Q0 -143 36 -152','#ff8b3d',6);}
  if(i===7){peca(calca(a,b,30,12,-12),it);cor(TORSO,'#fff');peca('M-25 -238L-3 -178L-8 -146L-34 -146Q-29 -174 -31 -198L-39 -226Q-36 -234 -25 -238Z',it);peca('M25 -238L3 -178L8 -146L34 -146Q29 -174 31 -198L39 -226Q36 -234 25 -238Z',it);cor('M-25 -238L-4 -180L-22 -206Z',e,3);cor('M25 -238L4 -180L22 -206Z',e,3);cor('M0 -221L-14 -229L-14 -213ZM0 -221L14 -229L14 -213Z','#ea3b45',3);el(0,-170,3,3,'#ffd23f',2.5);el(0,-158,3,3,'#ffd23f',2.5);cor('M-26 -202L-14 -202L-17 -194L-24 -194Z','#ffb6d0',2.5);}
  if(i===8){peca('M-27 -240Q0 -226 27 -240Q42 -234 42 -224L33 -192Q36 -140 '+(50+w*.5)+' -72Q0 -60 '+(-50+w*.5)+' -72Q-36 -140 -33 -192L-42 -224Q-42 -234 -27 -240Z',it);for(k=-4;k<=4;k++)el(k*11.5+w*.5,-70+Math.abs(k)*-.6,9,8,'#fff',3);for(k=-3;k<=3;k++)el(k*10,-232-Math.abs(k)*2,9,9,'#fff',3);fio('M0 -222L0 -80',e,3);[-206,-180,-130].forEach(function(y){el(-7,y,4,4,'#ffd23f',2.5);el(8,y,4,4,'#ffd23f',2.5);});cor('M-34 -164Q0 -154 34 -164L35 -152Q0 -142 -35 -152Z',e,3);}
  if(i===9){peca('M-30 -168Q0 -156 30 -168C42 -128 38 -84 18 -50L12 -34Q52 -40 '+(60+w)+' -4Q30 -12 2 -18Q-30 -12 '+(-60+w)+' -4Q-52 -40 -12 -34L-18 -50C-38 -84 -42 -128 -30 -168Z',it);c.save();c.globalAlpha=.55;for(var r=0;r<5;r++)for(k=-2;k<=2;k++){var s=1-r*.17,x=(k*14+(r%2?7:0))*s;if(Math.abs(x)<28*s)fio('M'+(x-7*s)+' '+(-146+r*18)+'Q'+x+' '+(-136+r*18)+' '+(x+7*s)+' '+(-146+r*18),'#fff',3);}c.restore();
    peca(busto,it);[-1,1].forEach(function(s){cor('M0 -206Q'+s*12+' -230 '+s*29+' -218Q'+s*31+' -198 '+s*12+' -193Q0 -194 0 -206Z','#ffb6d0',3);fio('M'+s*5+' -199L'+s*12+' -215M'+s*9+' -196L'+s*23+' -211','#e0709a',2.5);});fio(alca,K,9);fio(alca,f,4);}
  if(i===10){peca('M-26 -166L26 -166Q56 -130 '+(70+w)+' -74Q0 -52 '+(-70+w)+' -74Q-56 -130 -26 -166Z',it);for(k=-3;k<=3;k++)fio('M'+(k*19-9+w)+' -76Q'+(k*19+w)+' -62 '+(k*19+9+w)+' -76','#fff',5);cor('M-34 -116L-18 -118L-16 -102L-33 -100Z','#ffd23f',3);cor('M14 -104L31 -107L33 -90L16 -87Z','#3fc9b5',3);fio('M-50 -124Q0 -106 50 -124','#fff',4);peca(TORSO,it);cor('M-24 -237Q-18 -220 -9 -224Q0 -214 9 -224Q18 -220 24 -237Q0 -224 -24 -237Z','#fff',3);cor('M-28 -164Q0 -154 28 -164L28 -154Q0 -144 -28 -154Z','#ea3b45',3);}
  if(i===11){GY=[-240,0];peca('M-25 -237Q0 -222 25 -237Q38 -234 40 -226L31 -198Q28 -174 29 -150L29 '+(-16+b)+'L6 '+(-16+b)+'Q5 -96 0 -122Q-5 -96 -6 '+(-16+a)+'L-29 '+(-16+a)+'L-29 -150Q-28 -174 -31 -198L-40 -226Q-38 -234 -25 -237Z',it);cor('M-29 -160L29 -160L30 -130Q14 -128 0 -112Q-14 -128 -30 -130Z',e,3.5);cor('M-30 -164L30 -164L30 -152L-30 -152Z','#ffd23f',3.5);el(0,-158,8,7,'#fff',3);estrela(0,-198,20,'#ffd23f',3.5);}
}
/* ---------- looks VIP (12 a 14: Agnes e amigas; 15 a 17: menino) ---------- */
function looksVip(it,a,b,t){
  var i=it[0],e=escura(it[1]),f,k,w=Math.sin(t*6)*4,busto='M-30 -222Q-16 -232 0 -220Q16 -232 30 -222L27 -158L-27 -158Z',alca='M-22 -226L-20 -240M22 -226L20 -240',calc=calca(a,b,31,13,-12);GY=[-238,-10];f=tinta(it[1]);
  if(i===12){var br=[it[0],it[1],it[2]||7];fio(alca,K,9);fio(alca,'#ffd23f',4);
    for(k=-6;k<=6;k++)cor('M'+(k*4.4-4)+' -130L'+(k*4.4+4)+' -130L'+(k*9+5+w*(k%2?1:.5))+' -66L'+(k*9-5+w*(k%2?1:.5))+' -66Z',k%2?'#ffd23f':f,2.5);
    peca('M-27 -164L27 -164Q42 -138 '+(50+w*.5)+' -104L'+(33+w*.5)+' -94L'+(16+w*.5)+' -104L'+w*.5+' -92L'+(-16+w*.5)+' -104L'+(-33+w*.5)+' -94L'+(-50+w*.5)+' -104Q-42 -138 -27 -164Z',br);peca(busto,br);
    cor('M-28 -168Q0 -158 28 -168L28 -154Q0 -144 -28 -154Z','#ffd23f',3);estrela(0,-159,13,'#fff',3);estrela(0,-198,15,'#ffd23f',3);c.globalAlpha=.5+.5*Math.sin(t*5);estrela(-36,-116,6,'#fff',0);estrela(30,-128,5,'#fff',0);c.globalAlpha=1;}
  if(i===13){var bt=Math.sin(t*3)*.05;[-1,1].forEach(function(s){c.save();c.scale(s,1);c.translate(0,-160);c.rotate(-bt);
      cor('M0 0C40 -34 112 -14 102 42C96 78 44 84 4 62Z',K);cor('M8 6C44 -18 98 -4 90 40C84 66 46 70 12 54Z',f,0);
      cor('M0 50C60 46 104 96 78 132C52 158 8 130 0 128Z',K);cor('M6 62C52 58 88 98 68 122C48 142 16 122 6 118Z',f,0);
      fio('M8 14L74 18M8 30L70 48M8 76L56 104',K,3);el(88,16,4,4,'#fff',0);el(95,32,4.5,4.5,'#fff',0);el(88,54,4,4,'#fff',0);el(82,104,4,4,'#fff',0);el(74,122,4,4,'#fff',0);c.globalAlpha=.75;el(56,26,10,8,'#ffd23f',0);el(48,98,9,9,'#fff',0);c.globalAlpha=1;c.restore();});
    peca('M-26 -166L26 -166Q34 -100 26 -26Q0 -14 -26 -26Q-34 -100 -26 -166Z',it);for(k=0;k<4;k++)estrela(0,-136+k*28,6,'#ffd23f',0);peca(busto,it);cor('M-5 -206Q0 -214 5 -206L4 -172Q0 -164 -4 -172Z',K,0);[-1,1].forEach(function(s){cor('M0 -196C'+s*8+' -218 '+s*26+' -214 '+s*22+' -198C'+s*24+' -182 '+s*8+' -182 0 -192Z','#ffd23f',3);});}
  if(i===14){peca('M-26 -164L26 -164C64 -140 '+(104+w)+' -66 '+(112+w)+' -8Q56 6 0 -4Q-56 6 '+(-112+w)+' -8C-104 -66 -64 -140 -26 -164Z',it);
    cor('M-7 -162L7 -162C20 -110 '+(34+w)+' -52 '+(40+w)+' -6Q0 2 '+(-40+w)+' -6C'+(-34+w)+' -52 -20 -110 -7 -162Z','#fff',3.5);for(k=0;k<4;k++)fio('M'+(-9-k*8+w*k/4)+' '+(-116+k*30)+'Q'+w*k/4+' '+(-100+k*30)+' '+(9+k*8+w*k/4)+' '+(-116+k*30),'#c9dcf5',4);
    [[-62,-70],[-80,-34],[-48,-30],[62,-76],[82,-38],[52,-26],[-44,-104],[44,-108]].forEach(function(q,n){diamante(q[0]+w*.7,q[1],7+n%2*2,n%3?'#fff':'#bfeaff');});
    peca(busto,it);diamante(0,-200,11,'#bfeaff');fio('M-26 -222Q-14 -206 0 -210Q14 -206 26 -222','#fff',4);
    cor('M0 -160C-18 -188 -52 -182 -46 -158C-50 -138 -18 -138 0 -156C18 -138 50 -138 46 -158C52 -182 18 -188 0 -160Z',f);fio('M-10 -160L-32 -164M10 -160L32 -164',e,3);diamante(0,-159,9,'#fff');}
  if(i===15){var pr=c.createLinearGradient(-36,0,36,0);['#eef2f8','#b3bfd1','#fff','#a3b0c6','#dfe6f0'].forEach(function(q,n){pr.addColorStop(n/4,q);});
    cor(calc,pr);[[-17,a],[17,b]].forEach(function(q){el(q[0],-76+q[1],13,12,pr,3.5);fio('M'+(q[0]-10)+' '+(-42+q[1])+'L'+(q[0]+10)+' '+(-42+q[1]),'#7c89a0',3);});
    cor(TORSO,pr);peca('M-22 -232Q0 -218 22 -232L24 -152L'+(30+w*.5)+' -92L'+w*.5+' -76L'+(-30+w*.5)+' -92L-24 -152Z',it);cor('M-15 -212L15 -212Q17 -186 0 -174Q-17 -186 -15 -212Z','#ffd23f',3.5);coracao(0,-197,8,f,2.5);
    cor('M-30 -164L30 -164L30 -152L-30 -152Z','#8a5a3b',3.5);cor('M-8 -167L8 -167L8 -149L-8 -149Z','#ffd23f',3);}
  if(i===16){cor('M20 -150C70 -140 86 -104 '+(76+w*2)+' -62Q'+(88+w*2)+' -52 '+(92+w*2)+' -36L'+(68+w*2)+' -44Q'+(58+w*2)+' -90 14 -112Z',f);[[62,-128],[77,-106],[82,-82]].forEach(function(q){cor('M'+(q[0]-6)+' '+(q[1]-8)+'L'+(q[0]+15)+' '+(q[1]-10)+'L'+(q[0]+4)+' '+(q[1]+9)+'Z','#ffd23f',3);});
    peca(calc,it);peca('M-25 -238Q0 -222 25 -238Q40 -234 42 -224L34 -196Q36 -170 34 -148Q0 -138 -34 -148Q-36 -170 -34 -196L-42 -224Q-40 -234 -25 -238Z',it);
    cor('M-17 -214Q0 -224 17 -214Q24 -182 19 -150Q0 -142 -19 -150Q-24 -182 -17 -214Z','#fff0b8',3.5);fio('M-18 -200Q0 -192 18 -200M-20 -184Q0 -176 20 -184M-20 -168Q0 -160 20 -168','#e0b25a',3);
    [-1,1].forEach(function(s){[[28,-240,46,-256,44,-228],[38,-226,60,-234,42,-210]].forEach(function(q){cor('M'+s*q[0]+' '+q[1]+'L'+s*q[2]+' '+q[3]+'L'+s*q[4]+' '+q[5]+'Z','#ffd23f',3);});});cor('M-26 -240Q0 -222 26 -240L22 -226Q0 -212 -22 -226Z',e,3);}
  if(i===17){peca(calc,it);cor('M-30 -150L-22 -150L-20 '+(-14+a)+'L-29 '+(-14+a)+'Z','#fff',2.5);cor('M30 -150L22 -150L20 '+(-14+b)+'L29 '+(-14+b)+'Z','#fff',2.5);peca('M-25 -238Q0 -224 25 -238Q40 -234 41 -225L33 -198Q32 -172 33 -148Q0 -140 -33 -148Q-32 -172 -33 -198L-41 -225Q-40 -234 -25 -238Z',it);
    cor('M-33 -198L33 -214L33 -196L-33 -180Z','#fff',3);for(k=0;k<8;k++){c.fillStyle=K;c.save();c.transform(1,-.242,0,1,0,0);c.fillRect(-32+k*8,-207+(k%2)*8,8,8);c.restore();}
    fio('M0 -226L0 -150',e,3);cor('M-22 -242Q0 -228 22 -242L20 -230Q0 -216 -20 -230Z','#fff',3);cor('M-33 -162L33 -162L33 -151L-33 -151Z',K,2);cor('M-7 -165L7 -165L7 -149L-7 -149Z','#ffd23f',3);el(18,-176,8,8,'#ffd23f',3);c.fillStyle=K;c.font='800 13px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('1',18,-175);cor('M-25 -174L-10 -178L-10 -168L-25 -164Z','#7ed0f5',2.5);}
}
function diamante(x,y,r,f){cor('M'+(x-r)+' '+(y-r*.25)+'L'+(x-r*.5)+' '+(y-r*.9)+'L'+(x+r*.5)+' '+(y-r*.9)+'L'+(x+r)+' '+(y-r*.25)+'L'+x+' '+(y+r)+'Z',f,2.5);fio('M'+(x-r*.9)+' '+(y-r*.25)+'L'+(x+r*.9)+' '+(y-r*.25),'#8fc6e8',1.6);}
/* ---------- pescoço ---------- */
function joia(it){
  var i=it[0],f,e=escura(it[1]),k;if(!i)return;GY=[-250,-170];f=tinta(it[1],-25,25);
  if(i===1)for(k=-4;k<=4;k++)el(k*6.6,-218-k*k*.95,4.6,4.6,f,2.5);
  if(i===2){fio('M-22 -236Q0 -196 22 -236','#e9ab2e',3);coracao(0,-208,10,f,3);}
  if(i===3){cor('M8 -226L26 -224L30 -164L10 -166Z',f);fio('M12 -174L28 -173M12 -184L28 -183',e,3);cor('M-32 -242Q0 -222 32 -242Q36 -226 28 -220Q0 -206 -28 -220Q-36 -226 -32 -242Z',f);}
  if(i===4){cor('M0 -224L-19 -235L-19 -212ZM0 -224L19 -235L19 -212Z',f,3.5);el(0,-224,5,6,f,3);}
  if(i===5){fio('M-20 -236L0 -196L20 -236',K,10);fio('M-20 -236L0 -196L20 -236','#ea3b45',5);el(0,-186,13,13,f);estrela(0,-186,7,'#fff',0);}
  if(i===6)for(k=-3;k<=3;k++)florzinha(k*9,-206-k*k*3.4,9,k%2?'#fff':f,null,2);
}
/* ---------- óculos ---------- */
function oculos(it){
  var i=it[0],f;if(!i)return;GY=[-315,-280];f=tinta(it[1],-40,40);
  if(i===6){fio('M-54 -322L50 -286',K,5);cor('M8 -309L36 -306Q40 -282 23 -279Q8 -282 8 -309Z',f);return;}
  if(i===5){cor('M-56 -304Q-30 -322 0 -310Q30 -322 56 -304Q54 -278 24 -278Q8 -278 0 -288Q-8 -278 -24 -278Q-54 -278 -56 -304Z',f);el(-22,-296,11,9,'#fff',3);el(22,-296,11,9,'#fff',3);el(-21,-295,5,6,K,0);el(21,-295,5,6,K,0);return;}
  fio('M-10 -299Q0 -304 10 -299M-40 -299L-55 -303M40 -299L55 -303',K,5);
  [-1,1].forEach(function(s){var x=s*23;if(i===1){cor('M'+(x-16)+' -306L'+(x+16)+' -306Q'+(x+17)+' -280 '+x+' -280Q'+(x-17)+' -280 '+(x-16)+' -306Z',f);c.globalAlpha=.55;fio('M'+(x-8)+' -290L'+x+' -300','#fff',4);c.globalAlpha=1;}
    if(i===2){c.globalAlpha=.28;el(x,-296,17,17,'#bfeaff',0);c.globalAlpha=1;el(x,-296,17,17,null,8);c.strokeStyle=f;c.lineWidth=3.5;c.beginPath();c.arc(x,-296,17,0,TAU);c.stroke();}
    if(i===3){coracao(x,-294,17,f,4);fio('M'+(x-9)+' -299L'+(x-5)+' -302','#fff',4);}
    if(i===4){estrela(x,-296,21,f,4);fio('M'+(x-5)+' -299L'+x+' -303','#fff',4);}});
}
/* ---------- cabeça ---------- */
function cabeca(it,t){
  var i=it[0],f,e=escura(it[1]),k;if(!i)return;GY=[-420,-320];f=tinta(it[1],-50,50);
  if(i===1){cor('M-36 -344L-42 -386L-20 -366L0 -396L20 -366L42 -386L36 -344Q0 -334 -36 -344Z',f);el(0,-356,6,6,'#ff4f93',2.5);el(-22,-357,4.5,4.5,'#7ed0f5',2.5);el(22,-357,4.5,4.5,'#7ed0f5',2.5);el(-42,-388,5,5,f,3);el(0,-398,5,5,f,3);el(42,-388,5,5,f,3);}
  if(i===2){cor('M-58 -326Q-58 -378 0 -380Q58 -378 58 -326Q0 -344 -58 -326Z',f);cor('M-50 -330Q0 -346 50 -330Q72 -318 62 -312Q0 -332 -62 -312Q-72 -318 -50 -330Z',e);el(0,-380,5,4,e,3);estrela(0,-356,11,'#fff',2.5);}
  if(i===3||i===13){cor('M-96 -326Q-88 -348 0 -348Q88 -348 96 -326Q60 -312 0 -328Q-60 -312 -96 -326Z',f);cor('M-50 -338Q-50 -390 0 -390Q50 -390 50 -338Q0 -328 -50 -338Z',f);cor('M-51 -348Q0 -336 51 -348L51 -336Q0 -324 -51 -336Z',i===3?'#ff4f93':'#ea3b45',3.5);if(i===13){fio('M-34 -366Q0 -358 34 -366M-22 -380Q0 -375 22 -380M-82 -328L-66 -338M82 -328L66 -338M-96 -326L-104 -320M96 -326L104 -321',e,3);}else florzinha(34,-344,13,'#fff');}
  if(i===4){cor('M-88 -328Q0 -352 88 -328Q0 -308 -88 -328Z',f);cor('M-48 -338Q-26 -372 -12 -418Q10 -430 42 -410Q24 -408 20 -398Q34 -360 48 -338Q0 -324 -48 -338Z',f);cor('M-47 -346Q0 -332 46 -346L49 -336Q0 -322 -49 -336Z','#8e55d9',3);cor('M-9 -347L9 -347L9 -331L-9 -331Z','#ffd23f',3.5);}
  if(i===5){cor('M-78 -330Q-70 -350 -44 -356Q-24 -398 0 -398Q24 -398 44 -356Q70 -350 78 -330Q0 -350 -78 -330Z',f);fio('M-66 -338Q0 -358 66 -338','#ffd23f',4);el(0,-372,11,10,'#fff',3);el(-4,-373,2.4,3,K,0);el(4,-373,2.4,3,K,0);fio('M-13 -358L13 -352M13 -358L-13 -352','#fff',4);}
  if(i===6){[-1,1].forEach(function(s){cor('M'+s*16+' -346Q'+s*30+' -388 '+s*52+' -392Q'+s*62 +' -360 '+s*52+' -322Z',f);cor('M'+s*29+' -350Q'+s*38+' -374 '+s*48+' -378Q'+s*52+' -358 '+s*48+' -338Z','#ffb6d0',0);});}
  if(i===7){c.save();c.translate(26,-356);c.rotate(.25);cor('M0 0C-20 -30 -44 -26 -40 0C-44 26 -20 26 0 0C20 -30 44 -26 40 0C44 26 20 26 0 0Z',f);fio('M-12 -2L-28 -6M12 -2L28 -6',e,3);el(0,0,8,9,f);c.restore();}
  if(i===8){cor('M-11 -348L0 -412L11 -348Q0 -342 -11 -348Z',f);fio('M-8 -362L9 -368M-6 -378L6 -384M-3 -394L4 -398',e,3);[-1,1].forEach(function(s){cor('M'+s*28+' -342Q'+s*36+' -372 '+s*50+' -376Q'+s*56+' -350 '+s*48+' -328Z','#fff');});florzinha(-17,-347,9,'#ffb6d0');florzinha(17,-347,9,'#cbb0ff');}
  if(i===9){c.globalAlpha=.25;el(0,-304,80,76,'#bfeaff',0);c.globalAlpha=1;el(0,-304,80,76,null,13);c.strokeStyle=f;c.lineWidth=7;c.beginPath();c.ellipse(0,-304,80,76,0,0,TAU);c.stroke();c.globalAlpha=.8;fio('M-56 -328Q-44 -356 -18 -362','#fff',7);c.globalAlpha=1;cor('M-40 -240Q0 -226 40 -240L36 -226Q0 -214 -36 -226Z',f);}
  if(i===10)for(k=-3;k<=3;k++)florzinha(k*17,-351+k*k*3.4,k%2?11:14,k%2?'#fff':f);
  if(i===11)[-1,1].forEach(function(s){var b=Math.sin(t*7+s)*5;fio('M'+s*18+' -346Q'+s*20+' -376 '+(s*34+b)+' -396',K,4);estrela(s*34+b,-400,13,f,3.5);});
  if(i===12){cor('M-58 -326Q-56 -386 0 -386Q56 -386 58 -326Z',f);fio('M-24 -378Q-32 -358 -30 -344M24 -378Q32 -358 30 -344M0 -384L0 -344',e,3);cor('M-62 -344Q0 -356 62 -344L62 -322Q0 -336 -62 -322Z','#fff');el(0,-394,15,14,'#fff');}
  if(i===15){cor('M-46 -338Q-40 -356 -28 -352L-22 -372L-12 -358L0 -398L12 -358L22 -372L28 -352Q40 -356 46 -338Q0 -354 -46 -338Z',f);diamante(0,-366,9,'#bfeaff');diamante(-21,-356,5.5,'#ffb6d0');diamante(21,-356,5.5,'#ffb6d0');c.globalAlpha=.5+.5*Math.sin(t*5);estrela(0,-402,10,'#fff',0);c.globalAlpha=1;}
  if(i===16){var pr=c.createLinearGradient(-64,0,64,0);['#dfe6f0','#aab6ca','#fff','#9daac0','#dfe6f0'].forEach(function(q,n){pr.addColorStop(n/4,q);});cor('M0 -372C-10 -412 34 -432 66 -404C86 -386 84 -362 72 -346C66 -370 34 -388 6 -366Z',f);fio('M18 -392Q46 -404 64 -378',e,3);
    cor('M-64 -258Q-72 -382 0 -382Q72 -382 64 -258L42 -250Q52 -286 46 -322Q0 -336 -46 -322Q-52 -286 -42 -250Z',pr);cor('M-50 -322Q0 -340 50 -322L50 -334Q0 -352 -50 -334Z','#ffd23f',3.5);fio('M0 -380L0 -346','#7c89a0',4);el(-57,-290,4,4,'#ffd23f',2.5);el(57,-290,4,4,'#ffd23f',2.5);}
  if(i===17){cor('M-44 -352Q-58 -398 0 -404Q58 -398 44 -352Z',f);cor('M-47 -344L-56 -392L-28 -372L0 -408L28 -372L56 -392L47 -344Z',null,0);['M-46 -350Q-58 -384 -26 -398L-20 -396Q-44 -380 -36 -350Z','M46 -350Q58 -384 26 -398L20 -396Q44 -380 36 -350Z','M-7 -350L-7 -404L7 -404L7 -350Z'].forEach(function(q){cor(q,'#ffd23f',3.5);});el(0,-412,9,9,'#ffd23f',3.5);cor('M-52 -354Q0 -368 52 -354L52 -334Q0 -348 -52 -334Z','#fff');[-36,-12,12,36].forEach(function(x){el(x,-348+Math.abs(x)*.12,2.4,4,K,0);});diamante(0,-380,7,'#ea3b45');}
  if(i===14){cor('M-62 -338Q0 -356 62 -338Q0 -322 -62 -338Z',f);cor('M-37 -340L-42 -404Q0 -416 42 -404L37 -340Q0 -330 -37 -340Z',f);cor('M-38 -354Q0 -344 38 -354L37 -340Q0 -330 -37 -340Z','#ea3b45',3);}
}
/* ---------- na mão (origem na mão) ---------- */
function mao(it,t){
  var i=it[0],f,e=escura(it[1]),k;if(!i)return;GY=[-50,50];f=tinta(it[1],-30,30);
  if(i===1){fio('M-14 26Q0 -18 14 26',K,8);fio('M-14 26Q0 -18 14 26',e,3.5);cor('M-22 24L22 24L26 56Q0 62 -26 56Z',f);cor('M-22 24Q0 48 22 24Z',e,3);el(0,37,4,4,'#ffd23f',2.5);}
  if(i===2){fio('M0 16L14 -50',K,9);fio('M0 16L14 -50','#fff',4);estrela(16,-62,21,f);c.globalAlpha=.6+.4*Math.sin(t*6);estrela(42,-78,6,'#fff',0);estrela(-10,-82,5,'#fff',0);c.globalAlpha=1;}
  if(i===3){c.rotate(-.5);cor('M-6 -12L6 -12L4 26L-4 26Z',f);el(0,-20,12,13,'#8b93a8');fio('M-8 -24L8 -24M-9 -17L9 -17',K,2);}
  if(i===4){cor('M-4 4L4 4L9 30L-9 30Z','#4fb860',3.5);cor('M-26 -18L26 -18L5 12L-5 12Z','#fff');florzinha(-16,-24,13,f);florzinha(16,-24,13,f);florzinha(0,-36,14,'#fff');}
  if(i===5){c.rotate(.6);fio('M0 34Q-2 44 -10 38M0 34L0 -120',K,7);cor('M-80 -98Q-66 -172 0 -174Q66 -172 80 -98Q66 -112 52 -98Q40 -112 26 -98Q14 -112 0 -98Q-14 -112 -26 -98Q-40 -112 -52 -98Q-66 -112 -80 -98Z',f);fio('M0 -172Q-26 -140 -26 -100M0 -172Q26 -140 26 -100M0 -172L0 -182',K,3);}
  if(i===6){cor('M-12 -14L12 -14L0 22Z','#e3a862');fio('M-6 -8L4 6M6 -8L-3 6','#a86f33',2.5);el(0,-24,16,14,f);el(0,-42,12,12,'#fff');el(0,-55,4.5,4.5,'#ea3b45',3);}
  if(i===7){c.rotate(.35);cor('M-5 -14L-5 -76L0 -88L5 -76L5 -14Z',f);cor('M-16 -16L16 -16L16 -9L-16 -9Z','#ffd23f',3);cor('M-4 -9L4 -9L4 12L-4 12Z','#8a5a3b',3);}
  if(i===8){cor('M-20 -26L18 -30L22 14L-16 18Z',f);fio('M-12 -25L-8 16',e,4);estrela(5,-7,9,'#ffd23f',2.5);}
  if(i===9){el(6,20,22,22,f);fio('M6 -2Q-8 20 6 42M6 -2Q20 20 6 42M-16 20L28 20','#fff',3);}
  if(i===10){c.translate(-26,14);c.rotate(-.75);cor('M-6 -12L6 -12L6 -96L-6 -96Z','#8a5a3b');cor('M-9 -94L9 -94L12 -116L-12 -116Z',f);cor('M0 50Q-38 54 -36 22Q-34 6 -22 0Q-26 -18 -10 -22L10 -22Q26 -18 22 0Q34 6 36 22Q38 54 0 50Z',f);el(0,14,9,9,'#fff',3);fio('M-2 32L-2 -96M3 32L3 -96','#fff',1.6);}
  if(i===12){c.translate(6,0);fio('M-20 26Q0 -22 20 26',K,8);fio('M-20 26Q0 -22 20 26','#ffd23f',3.5);el(-17,16,7,13,'#8a5a3b',3.5,K,.35);el(17,16,7,13,'#8a5a3b',3.5,K,-.35);el(0,16,18,17,'#efd3a2',3.5);el(0,22,10,8,'#6b4d3f',0);el(-7,12,3,3.6,K,0);el(7,12,3,3.6,K,0);el(-8,11,1.1,1.1,'#fff',0);el(6,11,1.1,1.1,'#fff',0);el(0,19,3.6,2.6,K,0);cor('M-2.5 25L2.5 25L2 31Q0 33 -2 31Z','#ff7d9c',1.5);cor('M-28 30L28 30L32 64Q0 72 -32 64Z',f);el(-11,31,6,5,'#efd3a2',3);el(11,31,6,5,'#efd3a2',3);coracao(0,51,8,'#fff',2.5);}
  if(i===13){c.translate(14,20);c.rotate(.12);el(13,-42,7,7,'#fff',3.5);el(13,40,7,7,'#fff',3.5);cor('M-14 -52Q-14 -74 0 -74Q12 -74 12 -52L12 52Q12 74 0 74Q-14 74 -14 52Z',f);cor('M3 -30L-9 2L-1 2L-5 30L8 -6L0 -6Z','#ffd23f',2.5);el(0,-56,2,2,K,0);el(0,56,2,2,K,0);}
  if(i===11){fio('M0 20L2 -30',K,8);fio('M0 20L2 -30','#fff',4);el(2,-46,22,22,f);fio('M2 -46Q8 -54 12 -46Q12 -34 0 -34Q-12 -36 -11 -48Q-8 -62 6 -61','#fff',4);}
}
/* braços por pose: ombro, cotovelo, mão. Lado esquerdo e direito de quem olha */
var BR=[[[-33,-226,-48,-192,-46,-152],[33,-226,66,-216,68,-268]],[[-33,-226,-78,-196,-32,-162],[33,-226,48,-192,46,-152]],[[-33,-226,-92,-226,-88,-300],[33,-226,92,-226,88,-300]],[[-33,-226,-78,-196,-32,-162],[33,-226,92,-232,68,-278]]];
var ANDA=[[-33,-226,-46,-192,-44,-152],[33,-226,46,-192,44,-152]],SEG=[33,-226,52,-196,64,-178];

/* look: lista de trincas na ordem das categorias. o: {t, anda (0..1), pose:bool, bot, semCorpo} */
function boneco(g,look,o){
  c=g;o=o||{};var t=o.t||0,L=function(id){return look[IX[id]];},an=o.anda||0,ph=t*7,a=-Math.max(0,Math.sin(ph))*11*an,b=-Math.max(0,-Math.sin(ph))*11*an;
  var v=L('vestido'),V=v[0],pele=PELE[o.bot?8:L('pele')[0]],sereia=V===9,h=L('cabelo'),mo=L('mao'),cb=L('cabeca');
  var br=(o.pose?BR[L('pose')[0]]:ANDA).map(function(q){return q.slice();});if(mo[0]&&!(o.pose&&L('pose')[0]===2&&[2,3,4,6,11].indexOf(mo[0])>=0))br[1]=SEG.slice();
  br.forEach(function(q,k){var s=Math.sin(ph+k*Math.PI)*6*an;q[4]+=s;q[5]-=Math.abs(s)*.6;if(o.pose&&L('pose')[0]===0&&k&&!mo[0])q[4]+=Math.sin(t*9)*9;});
  c.save();c.lineJoin=c.lineCap='round';c.rotate(Math.sin(ph)*.018*an);c.translate(0,-Math.abs(Math.cos(ph))*3*an);
  costas(L('costas'),t);GY=[-380,-140];cabeloTras(h,t);
  if(!sereia){var per='M-16 -150L-16 '+(-10+a),pd='M16 -150L16 '+(-10+b);fio(per,K,26);fio(pd,K,26);fio(per,pele,18);fio(pd,pele,18);
    if(o.bot){fio('M-24 '+(-60+a)+'L-8 '+(-60+a)+'M8 '+(-60+b)+'L24 '+(-60+b),'#8592aa',4);}
    var lg=(V===0&&(L('baixo')[0]===0||L('baixo')[0]===1||L('baixo')[0]===6))||V===5||V===6||V===7||V>14;
    sapato(L('sapato'),-1,a,lg);sapato(L('sapato'),1,b,lg);}
  fio('M0 -256L0 -236',K,26);fio('M0 -256L0 -232',pele,18);
  cor(TORSO,pele);
  if(!V){baixo(L('baixo'),a,b,t);cima(L('cima'));}else if(V>11)looksVip(v,a,b,t);else vestido(v,a,b,t);
  var mg=V?MANGAV[V]:MANGA[L('cima')[0]],mt=V?v:L('cima');
  br.forEach(function(q){membro(q,pele,14);el(q[4],q[5],10,10,V===6?'#dfe6f0':pele);if(mg){GY=[-240,-145];membro(corta(q,mg[0]),V===15?tinta(2):tinta(mt[1]),mg[1]-4);if(mg[0]>.8&&V!==11)fio('M'+q[4]+' '+(q[5])+'l0 0',K,0.1);}});
  alcas(L('costas'));joia(L('joia'));
  /* cabeça */
  el(-56,-294,9,11,pele);el(56,-294,9,11,pele);el(0,-300,57,53,pele);
  if(o.bot){fio('M-51 -322L-45 -322M45 -322L51 -322',K,3);el(-56,-294,5,6,'#ffd23f',3);el(56,-294,5,6,'#ffd23f',3);}
  rosto(L('rosto')[0],o.bot,t);GY=[-380,-280];cabeloFrente(h);oculos(L('oculos'));
  if(o.bot&&!cb[0]){var bz=Math.sin(t*6)*3;fio('M0 -352Q-2 -376 '+bz+' -388',K,5);el(bz,-393,8,8,Math.sin(t*8)>0?'#ff5b6e':'#ffd23f');}
  cabeca(cb,t);
  c.save();c.translate(br[1][4],br[1][5]);mao(mo,t);c.restore();if(mo[0])el(br[1][4],br[1][5],9,9,V===6?'#dfe6f0':pele,3.5);
  c.restore();
}
/* ---------- desenhos do cenário ---------- */
function motivo(g,m,x,y,r,f){
  c=g;c.save();c.translate(x,y);var k;
  if(m==='estrela')estrela(0,0,r,f,0);
  else if(m==='coroa')cor('M-1 .6L-1.1 -.6L-.5 0L0 -.9L.5 0L1.1 -.6L1 .6Z'.replace(/-?\d*\.?\d+/g,function(q){return q*r;}),f,0);
  else if(m==='bolha'){el(0,0,r,r,null,r*.16,f);el(-r*.35,-r*.35,r*.2,r*.2,f,0);}
  else if(m==='lua'){var p=new Path2D();p.arc(0,0,r,.6,TAU-.9);p.arc(r*.45,-r*.12,r*.78,TAU-1.35,1.05,true);p.closePath();cor(p,f,0);}
  else if(m==='planeta'){el(0,0,r*.72,r*.72,f,0);el(0,0,r*1.25,r*.3,null,r*.14,f,-.35);}
  else if(m==='sol'){el(0,0,r*.6,r*.6,f,0);for(k=0;k<8;k++){c.rotate(TAU/8);fio('M'+r*.78+' 0L'+r*1.1+' 0',f,r*.18);}}
  else if(m==='floco')for(k=0;k<6;k++){c.rotate(TAU/6);fio('M0 0L0 '+-r+'M0 '+-r*.6+'L'+r*.28+' '+-r*.85+'M0 '+-r*.6+'L'+-r*.28+' '+-r*.85,f,r*.13);}
  else if(m==='folha'){c.rotate(.6);cor('M0 '+-r+'Q'+r+' 0 0 '+r+'Q'+-r+' 0 0 '+-r+'Z',f,0);}
  else if(m==='onda')fio('M'+-r*1.3+' 0Q'+-r*.9+' '+-r*.7+' '+-r*.4+' 0T'+r*.5+' 0T'+r*1.4+' 0',f,r*.22);
  else if(m==='raio')cor('M'+r*.2+' '+-r+'L'+-r*.6+' '+r*.15+'L'+-r*.05+' '+r*.15+'L'+-r*.25+' '+r+'L'+r*.6+' '+-r*.25+'L'+r*.05+' '+-r*.25+'Z',f,0);
  else if(m==='bandeira')cor('M'+-r*.7+' '+-r*.8+'L'+r*.7+' '+-r*.8+'L'+r*.7+' '+r*.9+'L0 '+r*.35+'L'+-r*.7+' '+r*.9+'Z',f,0);
  else if(m==='arco')for(k=0;k<3;k++){c.beginPath();c.arc(0,r*.4,r*(1-k*.27),Math.PI,0);c.strokeStyle=f;c.lineWidth=r*.17;c.stroke();}
  else if(m==='doce'){el(0,0,r*.55,r*.55,f,0);cor('M'+r*.5+' 0L'+r*1.15+' '+-r*.45+'L'+r*1.15+' '+r*.45+'ZM'+-r*.5+' 0L'+-r*1.15+' '+-r*.45+'L'+-r*1.15+' '+r*.45+'Z',f,0);}
  else if(m==='bola'){el(0,0,r,r,null,r*.15,f);fio('M0 '+-r+'L0 '+r+'M'+-r+' 0Q0 '+r*.5+' '+r+' 0',f,r*.12);}
  else if(m==='pata'){el(0,r*.3,r*.55,r*.45,f,0);[[-.7,-.15],[-.27,-.6],[.27,-.6],[.7,-.15]].forEach(function(q){el(q[0]*r,q[1]*r,r*.21,r*.27,f,0);});}
  else if(m==='gota')cor('M0 '+-r+'C'+r*.9+' '+r*.2+' '+r*.6+' '+r+' 0 '+r+'C'+-r*.6+' '+r+' '+-r*.9+' '+r*.2+' 0 '+-r+'Z',f,0);
  else florzinha(0,0,r,f,'rgba(255,255,255,.5)',0);
  c.restore();
}
window.Arte={boneco:boneco,motivo:motivo,pele:PELE,ix:IX,tintaCss:function(i){var v=D.cores[i];return v==='ouro'?'linear-gradient(135deg,#ffe48a,#e0a02c 45%,#fff3bd 55%,#d8932a)':v==='prata'?'linear-gradient(135deg,#f4f7fc,#aeb9cb 45%,#fff 55%,#9eabc0)':v==='arco'?'linear-gradient(180deg,#ff5d6c,#ff9f43,#ffe14d,#5fd06f,#4db5f5,#9b6bea)':v;}};
})();
