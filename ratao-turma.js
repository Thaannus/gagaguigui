/* ratao-turma.js — desenhos do jogo "A Noite do Ratão"
   Os 11 personagens da Turma da Quitanda (criados por Agnes e Gael) e o Ratão.
   Origem de cada personagem: centro entre os pés, no chão. Altura ~360. */
(function(){
'use strict';
var TAU=Math.PI*2, c=null;

function fs(fill,stroke,w){
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w||5;c.lineJoin=c.lineCap='round';c.stroke();}
}
function D(d,fill,stroke,w){
  var p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w||5;c.lineJoin=c.lineCap='round';c.stroke(p);}
}
function E(x,y,rx,ry,fill,stroke,w){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);fs(fill,stroke,w);}
function A(x,y,r,a,b,stroke,w){c.beginPath();c.arc(x,y,r,a,b);fs(null,stroke,w);}
function L(x0,y0,x1,y1,w,fill,line){ // membro (cápsula com contorno)
  c.lineCap='round';
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);
  c.strokeStyle=line;c.lineWidth=w+8;c.stroke();
  c.strokeStyle=fill;c.lineWidth=w;c.stroke();
}
function clipD(d,fn){c.save();c.clip(new Path2D(d));fn();c.restore();}

/* ---------- emblemas das camisetas ---------- */
function kiwi(x,y,r){E(x,y,r,r,'#3E8A55','#22553A',3.5);
  D('M'+(x-r*.6)+' '+(y-r*.6)+'L'+(x+r*.6)+' '+(y+r*.6)+'M'+(x+r*.6)+' '+(y-r*.6)+'L'+(x-r*.6)+' '+(y+r*.6),null,'#1a1a1a',3);}
function brocolis(x,y,s){c.save();c.translate(x,y);c.scale(s,s);
  D('M-7 0L-9 30L9 30L7 0Z','#5FA84F','#1F5A2A',3.5);
  [[-14,-4,12],[14,-4,12],[0,-14,14],[-6,2,10],[8,2,10]].forEach(function(b){E(b[0],b[1],b[2],b[2],'#2F7A3A','#1F5A2A',3);});c.restore();}
function uvas(x,y){D('M'+x+' '+(y-24)+'q2 -10 10 -14',null,'#3E7A3A',5);
  [[-14,-12],[0,-12],[14,-12],[-7,0],[7,0],[0,12]].forEach(function(b){E(x+b[0],y+b[1],8.5,8.5,'#8E3BB5','#5E1F86',3);});}
function batata(x,y){c.save();c.translate(x,y);D('M-14 -16C4 -26 20 -14 14 0C10 10 16 22 2 22C-14 22 -20 6 -14 -16Z','#9C6A3E','#6B3A1E',3);
  [[-4,-8],[6,4],[-2,10]].forEach(function(b){E(b[0],b[1],2.2,2.2,'#6B3A1E');});c.restore();}
function coco(x,y){E(x,y+4,18,22,'#4A2414','#2E140A',3);D('M'+x+' '+(y-16)+'l-11 -12m11 12v-12m0 12l11 -12',null,'#2E140A',3);E(x-6,y-2,4,6,'#6B3A22');}

/* ---------- rosto padrão (cabeça com centro em 0,0) ---------- */
function olhos(o,p,ex,ey,rx,ry,ir){
  for(var s=-1;s<2;s+=2){var x=ex*s;
    if(p.blink){D('M'+(x-rx*.8)+' '+(ey+4)+'Q'+x+' '+(ey+14)+' '+(x+rx*.8)+' '+(ey+4),null,o.line,5);continue;}
    var k=p.medo?1.14:1;
    E(x,ey,rx*k,ry*k,'#fff');c.save();c.beginPath();c.ellipse(x,ey,rx*k,ry*k,0,0,TAU);c.clip();
    var i=p.medo?ir*.55:ir, ix=x+(p.medo?0:rx*.35);
    E(ix,ey+2,i,i*1.25,o.iris);E(ix+1,ey+4,i*.5,i*.65,'#1a1a1a');E(ix-4,ey-6,i*.3,i*.36,'#fff');
    c.restore();E(x,ey,rx*k,ry*k,null,o.line,4.5);}
}
function nariz(o,y){A(2,y,6.5,3.5,5.93,o.line,4);}
function bocaMedo(o,y){c.beginPath();c.moveTo(-22,y+6);for(var i=0;i<=8;i++)c.lineTo(-22+i*6,y+(i%2?-4:6));fs(null,o.line,4.5);}
function bocaAberta(o,y,m,w){D('M'+(-w)+' '+y+'C'+(-w+4)+' '+(y+m)+' '+w+' '+(y+m)+' '+(w+4)+' '+y+'Z','#fff',o.line,4.5);
  clipD('M'+(-w)+' '+y+'C'+(-w+4)+' '+(y+m)+' '+w+' '+(y+m)+' '+(w+4)+' '+y+'Z',function(){E(2,y+m*.72,w*.62,m*.3,'#E85A5A');});}

/* ---------- elenco ---------- */
var T=[
{id:'coqui',nome:'Coqui',fruta:'coco',skin:'#9C4A2C',line:'#4A1F10',shirt:'#fff',cuff:'#1A1A1A',sl:.5,pants:'#C98B45',shoes:'#fff',iris:'#C98B45',cor:'#C2653C',
 back:function(p){var s=Math.sin(p.t*5)*5;
  D('M-100 -40C-150 0 '+(-140+s)+' 80 '+(-128+s)+' 130C-112 112 -104 122 -94 138C-84 110 -74 100 -60 90L60 90C74 100 84 110 94 138C104 122 112 112 '+(128+s)+' 130C'+(140+s)+' 80 150 0 100 -40Z','#fff','#4A1F10',5);},
 hair:function(){D('M-104 6C-122 -112 -40 -122 0 -112C44 -124 122 -108 104 6C92 -18 78 -34 60 -44C46 -28 26 -34 14 -50C0 -30 -24 -30 -36 -48C-52 -28 -88 -24 -104 6Z','#fff','#4A1F10',5);
  c.save();c.translate(14,-128);c.rotate(.12);E(0,0,34,31,'#241510','#0c0604',5);
  D('M-18 -6l10 5l-10 5M18 -6l-10 5l10 5',null,'#fff',4);D('M-10 12q10 9 20 0',null,'#fff',4);D('M-10 -28l-6 -13M0 -31v-15M10 -28l7 -12',null,'#0c0604',5);c.restore();},
 mouth:function(o,p){nariz(o,30);if(p.medo)return bocaMedo(o,56);
  D('M-28 42Q2 56 32 40Q30 74 2 74Q-24 74 -28 42Z','#1A1A1A',o.line,4.5);D('M-6 60Q-8 98 8 98Q24 98 20 58Q8 66 -6 60Z','#E5383B',o.line,4);D('M7 66v18',null,'#a51e26',3);},
 pat:function(){[[-30,-140],[30,-132],[-34,-92],[32,-88],[-20,-80],[22,-148]].forEach(function(b){E(b[0],b[1],3.5,3.5,'#1A1A1A');});},emb:function(){coco(0,-114);}},

{id:'superovo',nome:'Super Ovo',fruta:'super-herói',cor:'#2F9FE0',ovo:1},

{id:'kiko',nome:'Kiko',fruta:'kiwi',skin:'#B9D63A',line:'#6B4426',shirt:'#fff',cuff:'#7A4A2A',sl:.75,pants:'#9A3B1F',shoes:'#8B5A3A',iris:'#2E7D4F',cor:'#5FA83A',
 hair:function(){c.beginPath();var n=11,q=[];for(var i=0;i<=n;i++){var a=Math.PI*1.02+i*Math.PI*.96/n;q.push([Math.cos(a)*102,-6+Math.sin(a)*96]);}
  c.moveTo(q[0][0],q[0][1]);for(i=0;i<n;i++){var u=q[i],v=q[i+1],mx=(u[0]+v[0])/2,my=(u[1]+v[1])/2+6,d=Math.hypot(mx,my),kx=mx/d*22,ky=my/d*22;c.bezierCurveTo(u[0]+kx,u[1]+ky,v[0]+kx,v[1]+ky,v[0],v[1]);}
  c.bezierCurveTo(88,-30,60,-50,30,-42);c.bezierCurveTo(10,-58,-20,-58,-40,-44);c.bezierCurveTo(-70,-50,-92,-30,q[0][0],q[0][1]);fs('#6E4426','#4A2C17',5);
  [[-50,-75],[-15,-90],[25,-87],[60,-67],[-75,-45],[80,-40]].forEach(function(b){A(b[0],b[1],9,3.5,6.28,'#4A2C17',3.5);});},
 pat:function(){for(var i=0;i<26;i++){var a=i*2.4,r=30+i%4*9;E(Math.cos(a)*r,-115+Math.sin(a)*r,3,3,'#C9E04A');}},emb:function(){kiwi(0,-114,22);}},

{id:'brocolia',nome:'Brocolia',fruta:'brócolis',skin:'#4F8F52',line:'#1f4a2a',shirt:'#D7EC4C',sl:.6,dress:1,legs:'#3F7A45',shoes:'#3E8F48',iris:'#F2A12B',cor:'#3E9A4A',
 back:function(p){var sw=Math.sin(p.t*4)*4;[-1,1].forEach(function(s){for(var k=0;k<6;k++){var x=s*106+s*k*2+sw*k*.3*s,y=-10+k*32;E(x,y,24-k*1.2,24-k*1.2,'#46A85C','#2E8A45',4);A(x-4,y-3,10,.5,4.5,'#2E8A45',3);}
   E(s*66,-92,30,26,'#CDE84A','#7DAF2C',4);});},
 hair:function(){for(var i=0;i<12;i++){var a=Math.PI*1.05+i*Math.PI*.9/11,x=Math.cos(a)*94,y=-4+Math.sin(a)*90;E(x,y,22,22,'#46A85C','#2E8A45',4);A(x+3,y+2,9,.3,4.2,'#2E8A45',3);}},
 eyes:function(o,p){if(p.medo||p.blink)return olhos(o,p,40,0,22,28,14);D('M-60 6Q-40 -18 -20 6',null,o.line,5.5);
  E(40,0,22,30,'#fff');c.save();c.beginPath();c.ellipse(40,0,22,30,0,0,TAU);c.clip();E(46,2,14,20,o.iris);E(47,4,6,9,'#1a1a1a');E(42,-6,4,5,'#fff');c.restore();E(40,0,22,30,null,o.line,4.5);},
 mouth:function(o,p){p.medo?bocaMedo(o,54):bocaAberta(o,44,30,26);},emb:function(){brocolis(-4,-120,.9);}},

{id:'abacaxixo',nome:'Abacaxixo',fruta:'abacaxi',skin:'#F8EF3E',line:'#7A8A24',shirt:'#F8EF3E',sline:'#C9A12A',sl:.5,pants:'#356B35',shoes:'#356B35',iris:'#2E6B35',cor:'#E8B81F',
 hair:function(p){var sw=Math.sin(p.t*5)*3,d='M-100 -20';[[-90,-100],[-70,-60],[-55,-135],[-30,-85],[-10,-160],[12,-92],[35,-150],[52,-80],[78,-125],[85,-60],[100,-70]].forEach(function(b,i){d+='L'+(b[0]+(i%2?sw:-sw))+' '+b[1];});
  d+='L100 -20';for(var i=10;i>=0;i--){var x=-98+i*19.6;d+='L'+x+' '+(-32+(i%2?14:0)+Math.abs(x)*.12);}D(d+'Z','#3D7A3D','#24552A',5);},
 pat:function(){var d='';for(var k=-12;k<12;k++)d+='M'+(k*18-120)+' -168L'+(k*18+120)+' 72M'+(k*18+120)+' -168L'+(k*18-120)+' 72';D(d,null,'#F39A2E',5);},
 body:function(){for(var i=0;i<7;i++)E(-30+i*10,-162+Math.sin(i)*3,8,8,'#4E9A4A','#1F5A2A',3);}},

{id:'vivi',nome:'Vivi',fruta:'uva',skin:'#D9336E',line:'#5a1436',shirt:'#fff',sline:'#2A2A5A',sl:.42,dress:1,legs:'#B02055',shoes:'#2A2A5A',iris:'#333',cor:'#8E3BB5',
 back:function(p){c.save();c.translate(88,-40);c.rotate(Math.sin(p.t*4.5)*.12);c.scale(.8,1);D('M0 -20C80 -40 150 40 150 150C120 120 90 110 70 170C50 110 20 80 0 30Z','#9B3FC4','#5E1F86',5);
  D('M20 0C70 10 100 60 95 140M36 0C86 10 112 60 115 130',null,'#5E1F86',3);for(var k=0;k<5;k++)E(14+k*3,-18+k*12,7,7,'#4E8F52','#2C5A30',2.5);c.restore();},
 hair:function(){D('M-102 10C-108 -90 -10 -120 94 -70C104 -50 104 -30 98 -20C60 -60 10 -60 -20 -40C-50 -30 -80 -20 -102 10Z','#9B3FC4','#5E1F86',5);},
 eyes:function(o,p){if(p.medo)return olhos(o,p,40,2,22,27,15);D('M-56 -10L-30 2L-56 12M56 -10L30 2L56 12',null,'#2A1A3A',5.5);},
 mouth:function(o,p){nariz(o,26);p.medo?bocaMedo(o,54):bocaAberta(o,42,42,30);},
 pat:function(){c.fillStyle='#8C7BE0';c.fillRect(-90,-72,180,40);},emb:function(){uvas(0,-116);}},

{id:'potata',nome:'Potata',fruta:'batata',skin:'#CDA56E',line:'#8A4520',shirt:'#fff',cuff:'#6B3A1E',sl:.55,pants:'#4A2A1A',shoes:'#fff',iris:'#A35A2C',cor:'#B5733A',
 back:function(p){var sw=Math.sin(p.t*4)*.1;[-1,1].forEach(function(s){c.save();c.translate(s*92,-40);c.rotate(sw*s);c.scale(s,1);D('M0 -10C40 -30 70 0 62 30C50 20 30 30 8 34Z','#B8662E','#8A4520',5);E(44,14,12,9,'#D9A06A');c.restore();});},
 hair:function(){D('M-100 -6C-98 -110 98 -110 100 -6C70 -50 30 -52 0 -44C-30 -52 -70 -50 -100 -6Z','#B8662E','#8A4520',5);D('M-40 -80q14 12 14 26M0 -84q10 12 8 30M40 -80q6 12 4 26',null,'#8A4520',3);},
 mouth:function(o,p){nariz(o,32);if(p.medo)return bocaMedo(o,56);E(2,58,13,11,'#fff',o.line,4);E(2,63,7,4,'#E8746A');},emb:function(){batata(0,-116);}},

{id:'laranjito',nome:'Laranjito',fruta:'laranja',skin:'#F7A02E',line:'#B8401E',shirt:'#F3EE4C',sleeve:'#E2632E',sl:.8,pants:'#6B3A22',longa:1,shoes:'#D9B47A',iris:'#2A2A6A',cor:'#F08A1E',
 hair:function(){D('M-100 -14C-94 -112 94 -112 100 -14C80 -54 40 -64 10 -52C-30 -42 -70 -46 -100 -14Z','#E8582C','#C0401E',5);D('M0 -94C-2 -112 8 -122 18 -122',null,'#3E8A3A',7);},
 eyes:function(o,p){olhos(o,p,42,2,21,26,14);D('M-8 0H8M-78 -4L-96 -10M78 -4L96 -10',null,'#D2482A',5.5);E(-42,2,36,36,null,'#D2482A',5.5);E(42,2,36,36,null,'#D2482A',5.5);},
 mouth:function(o,p){nariz(o,38);if(p.medo)return bocaMedo(o,60);D('M-16 54Q2 68 20 52',null,o.line,4.5);D('M-2 60H12V74H-2ZM5 61V73','#fff',o.line,3);},
 body:function(){D('M38 -158H14L18 -70H46Z','#E2632E','#C0401E',4.5);D('M-38 -158H-14L-18 -70H-46Z','#E2632E','#C0401E',4.5);}},

{id:'tomatoinho',nome:'Prefeito Tomatoinho',curto:'Tomatoinho',fruta:'tomate',skin:'#E2363B',line:'#7d1219',shirt:'#fff',cuff:'#1A1A1A',sl:.55,pants:'#1A1A1A',longa:1,shoes:'#fff',iris:'#7A4426',cor:'#D62B30',hx:106,
 hair:function(){D('M0 -86V-130M0 -92Q24 -120 70 -102M0 -92Q-24 -120 -70 -102',null,'#3E9A4A',9);E(-50,-50,18,10,'rgba(255,255,255,.35)');},
 mouth:function(o,p){nariz(o,24);D('M-6 66q8 7 16 0',null,'#3A1A10',4);D('M2 40C20 28 50 36 52 58C40 50 22 62 2 52C-18 62 -36 50 -48 58C-46 36 -16 28 2 40Z','#7A4426','#3A1A10',4);},
 body:function(){D('M-28 -154L-30 -70M28 -154L30 -70',null,'#1A1A1A',7);D('M-20 -160H20',null,'#1A1A1A',12);E(0,-112,13,11,'#1A1A1A');D('M-8 -127l8 8l8 -8M0 -119v-9',null,'#1A1A1A',3);}},

{id:'coquinho',nome:'Coquinho',fruta:'coco',skin:'#8E3F22',line:'#3c170b',shirt:'#D9C39B',sl:.8,pants:'#5b3826',longa:1,shoes:'#E8D8B8',iris:'#C9A06A',cor:'#7A4A2A',
 hair:function(){D('M-102 20C-108 -110 78 -130 100 -30C40 -70 -10 -60 -50 -30C-70 -18 -84 0 -102 20Z','#4A2414','#2E140A',5);D('M-60 -80Q-20 -76 0 -54M-20 -90Q20 -80 36 -58M20 -92Q56 -80 70 -52',null,'#2E140A',3);},emb:function(){coco(0,-112);}},

{id:'limo',nome:'Limó',fruta:'limão',skin:'#C2DE2E',line:'#1E3A22',shirt:'#3E9A4A',sl:.7,pants:'#2F6B35',shoes:'#2F6B35',iris:'#2E6B3A',cor:'#6FA82E',
 hair:function(){var d='M-99 -4C-98 -126 98 -126 99 -4';for(var i=0;i<=12;i++){var x=98-i*16.33;d+='L'+x+' '+(-22+(i%2?12:-2)+x*x/9604*18);}D(d+'Z','#3E7A3E','#1E3A22',5);D('M20 -92l6 -26',null,'#7A3A1E',8);E(8,-122,13,12,'#C2DE2E','#1E3A22',4);},
 mouth:function(o,p){p.medo?bocaMedo(o,46):E(2,42,7,8,o.line);},emb:function(){kiwi(0,-120,16);}}
];

function superOvo(p){
  var ink='#1A1A1A',lk=p.leg*14,sw=Math.sin(p.t*5)*8;
  // capa
  D('M-62 -262C-120 -190 '+(-140+sw)+' -90 '+(-128+sw)+' -34L-84 -48L-44 -30L0 -46L44 -30L84 -48L'+(128+sw)+' -34C'+(140+sw)+' -90 120 -190 62 -262Z','#8CCB3A','#2E6B2E',6);
  D('M-88 -190Q-112 -120 '+(-108+sw)+' -52M88 -190Q112 -120 '+(108+sw)+' -52',null,'#2E6B2E',5);
  [-1,1].forEach(function(s){var u=Math.max(0,s*lk);D('M'+34*s+' -52L'+30*s+' '+(-14-u),null,ink,9);E(33*s,-10-u,17,11,ink);});
  [-1,1].forEach(function(s){var sx=94*s,sy=-190,ex=sx+34*s,ey=p.medo?sy-60:sy+34+lk*s;D('M'+sx+' '+sy+'Q'+(sx+30*s)+' '+(sy+(p.medo?-10:4))+' '+ex+' '+ey,null,ink,9);E(ex,ey,13,13,ink);});
  E(0,-170,102,130,'#FFFDF7','#D9A693',6);E(-6,-118,58,62,'#E3AE58');
  var m='M-100 -246C-50 -262 -10 -236 0 -236C10 -236 50 -262 100 -246L98 -188C50 -206 10 -180 0 -180C-10 -180 -50 -206 -98 -188Z';
  D(m,'#3BA0DD','#1F3F9A',5);D('M-94 -200C-50 -216 -10 -190 0 -190C10 -190 50 -216 94 -200',null,'#2FA84A',6);
  [-1,1].forEach(function(s){if(p.blink)D('M'+(32*s-14)+' -216h28',null,ink,6);else if(p.medo){E(32*s,-218,20,22,'#fff',ink,4);E(32*s,-216,6,7,ink);}else{E(32*s,-217,17,17,ink);E(32*s+5,-223,4.5,4.5,'#fff');}});
  if(p.medo)bocaMedo({line:ink},-158);else D('M-16 -166Q0 -150 18 -168',null,ink,5);
}

function corpo(o,p){
  var ln=o.line,lk=p.leg*20,legc=o.legs||o.skin;
  c.save();c.translate(0,-255+(p.bob||0));if(o.back)o.back(p);c.restore();
  [-1,1].forEach(function(s){var u=Math.max(0,s*lk);L(22*s,-66,22*s,-18-u,20,legc,ln);E(26*s,-12-u,25,13,o.shoes,ln,4.5);
    if(!o.dress){var b=o.longa?-28:-38;L(22*s,-72,22*s,b-u,34,o.pants,ln);}});
  if(!o.dress)D('M-42 -80H42L40 -54H-40Z',o.pants);
  function braco(s){var a=p.medo?2.5:.3+p.leg*.5*s,sx=36*s,sy=-146,ex=sx+Math.sin(a)*78*s,ey=sy+Math.cos(a)*78,f=o.sl||.7;
    L(sx,sy,ex,ey,20,o.skin,ln);if(o.cuff)L(sx,sy,sx+(ex-sx)*f,sy+(ey-sy)*f,26,o.cuff,o.sline||ln);
    var g=o.cuff?f-.13:f;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+(ex-sx)*g,sy+(ey-sy)*g);
    if(!o.cuff){c.strokeStyle=o.sline||ln;c.lineWidth=34;c.stroke();}c.strokeStyle=o.sleeve||o.shirt;c.lineWidth=26;c.stroke();
    E(ex,ey,14,14,o.skin,ln,4.5);}
  braco(-1);
  L(0,-184,0,-158,24,o.skin,ln);
  var d=o.dress?'M-36 -158C-50 -118 -62 -60 -68 -44H68C62 -60 50 -118 36 -158Z':'M-38 -158H38L46 -70H-46Z';
  D(d,o.shirt);if(o.pat)clipD(d,o.pat);D(d,null,o.sline||ln,4.5);
  if(o.emb)o.emb();if(o.body)o.body();
  braco(1);
  c.save();c.translate(0,-255+(p.bob||0));c.rotate(p.tilt||0);
  E(0,0,o.hx||98,92,o.skin,ln,5);E(-62,38,14,8,'rgba(255,111,145,.3)');E(62,38,14,8,'rgba(255,111,145,.3)');
  if(o.hair)o.hair(p);
  if(o.eyes)o.eyes(o,p);else olhos(o,p,40,2,24,28,16);
  if(o.mouth)o.mouth(o,p);else{nariz(o,34);p.medo?bocaMedo(o,56):D('M-16 54Q2 70 20 53',null,ln,4.5);}
  c.restore();
}
function desenha(ctx,i,x,y,s,p){
  c=ctx;p=Object.assign({t:0,leg:0,bob:0,tilt:0,blink:0,medo:0},p||{});
  c.save();c.translate(x,y);c.scale(s,s);
  var o=T[i];o.ovo?superOvo(p):corpo(o,p);c.restore();
}

/* ---------- O RATÃO ---------- */
function pelo(x,y,rx,ry,n,k,seed,fill,stroke,w){
  c.beginPath();
  for(var i=0;i<n*2;i++){var a=i/(n*2)*TAU,r=i%2?1:1+k*(.6+.4*Math.sin(i*seed));c.lineTo(x+Math.cos(a+(i%2?0:.05))*rx*r,y+Math.sin(a)*ry*r);}
  c.closePath();fs(fill,stroke,w);
}
/* cara: centro 0,0; largura ~400. a = abertura da boca 0..1 */
function cara(ctx,t,a,brilho){
  c=ctx;var ln='#0b070d';
  [-1,1].forEach(function(s){c.save();c.scale(s,1);c.rotate(Math.sin(t*3)*.03);
    D('M70 -110C70 -230 150 -270 206 -226C224 -206 214 -186 200 -180L214 -160C210 -110 170 -70 120 -60Z','#2f2733',ln,7);
    D('M96 -110C100 -190 146 -222 182 -198C194 -150 160 -100 122 -88Z','#6d3443');D('M150 -200q-22 40 -26 84M174 -178q-24 34 -40 74',null,'#4a1f2c',4);c.restore();});
  pelo(0,-20,158,132,26,.13,1.7,'#3a303f',ln,7);
  pelo(0,-70,96,44,14,.2,2.3,'#2a222f');
  // boca
  var ab=20+a*120;
  D('M-112 52C-120 '+(80+ab)+' -60 '+(110+ab)+' 0 '+(112+ab)+'C60 '+(110+ab)+' 120 '+(80+ab)+' 112 52Z','#1a0508',ln,8);
  D('M-60 '+(84+ab)+'Q0 '+(40+ab*.8)+' 60 '+(84+ab)+'Q0 '+(116+ab)+' -60 '+(84+ab)+'Z','#7c1f33');
  var d='',i,x;for(i=0;i<8;i++){x=-98+i*28;d+='M'+(x-12)+' 58L'+(x+2)+' '+(84+a*18+(i%3)*5)+'L'+(x+14)+' 58Z';}D(d,'#e9dcb4',ln,3);
  d='';for(i=0;i<6;i++){x=-68+i*27;var by=100+ab-Math.abs(x)*.16;d+='M'+(x-10)+' '+by+'L'+(x+1)+' '+(by-22-a*14)+'L'+(x+12)+' '+by+'Z';}D(d,'#dccb9b',ln,3);
  // focinho
  pelo(0,34,98,48,18,.1,1.3,'#54465a',ln,6);
  D('M-26 60L-22 '+(118+a*20)+'L-2 '+(122+a*20)+'L-1 62ZM1 62L3 '+(118+a*20)+'L24 '+(112+a*20)+'L26 60Z','#f0e2b0',ln,5);
  D('M6 '+(90)+'l10 8M-18 104l8 -6',null,'#b39a5c',3);
  E(0,6,34,24,'#7d2f40',ln,6);E(-12,-2,9,6,'rgba(255,255,255,.25)');E(-12,12,6,5,ln);E(12,12,6,5,ln);
  D('M-60 30L-210 0M-62 42L-216 50M-58 54L-200 100M60 30L210 0M62 42L216 50M58 54L200 100',null,'#8d7f95',3.5);
  // cicatriz
  D('M50 -120L92 -20M54 -96l22 -8M66 -66l22 -8M78 -40l20 -8',null,'#8a4a58',5);
  // olhos
  [-1,1].forEach(function(s){var x=66*s;
    E(x,-44,42,36,'#120509');
    var g=c.createRadialGradient(x,-42,2,x,-42,34);g.addColorStop(0,'#fff2a8');g.addColorStop(.22,'#ff4a2a');g.addColorStop(.7,'#b30d18');g.addColorStop(1,'#3a0308');
    c.beginPath();c.ellipse(x,-42,32,27,0,0,TAU);c.fillStyle=g;c.fill();
    E(x,-42,5,18,'#000');
    D('M'+(x-46*s)+' -52L'+(x+44*s)+' -88L'+(x+48*s)+' -64L'+(x-40*s)+' -36Z','#2a222f',ln,4);});
}
/* corpo inteiro: origem no chão, altura ~480 */
function ratao(ctx,x,y,s,t,o){
  c=ctx;o=o||{};var v=o.v||0,ln='#0b070d',b=Math.sin(t*(v?11:2.4)),k=v?b*18:0;
  c.save();c.translate(x,y);c.scale(s*(o.flip?-1:1),s);
  D('M-70 -60C-190 -30 '+(-240+b*14)+' -120 '+(-300+b*22)+' '+(-60-b*20),null,ln,24);D('M-70 -60C-190 -30 '+(-240+b*14)+' -120 '+(-300+b*22)+' '+(-60-b*20),null,'#a4566a',14);
  [-1,1].forEach(function(q){var u=Math.max(0,q*k);D('M'+50*q+' -110L'+62*q+' '+(-24-u),null,ln,46);D('M'+50*q+' -110L'+62*q+' '+(-24-u),null,'#3a303f',34);
    D('M'+(62*q-26)+' '+(-10-u)+'h54l14 10h-76Z','#a4566a',ln,5);});
  pelo(0,-170,112,128,24,.12,1.9,'#3a303f',ln,7);pelo(0,-150,64,84,16,.1,1.4,'#5d4d63');
  [-1,1].forEach(function(q){var ex=(o.caca?150:128)*q,ey=o.caca?-250+k*q:-110-k*q;
    D('M'+92*q+' -230Q'+170*q+' '+(-200)+' '+ex+' '+ey,null,ln,40);D('M'+92*q+' -230Q'+170*q+' -200 '+ex+' '+ey,null,'#3a303f',28);
    var z=o.caca?-1:1;for(var i=-1;i<2;i++)D('M'+(ex+i*14-6)+' '+ey+'L'+(ex+i*20)+' '+(ey+z*44)+'L'+(ex+i*14+6)+' '+ey+'Z','#e9dcb4',ln,3);});
  c.save();c.translate(0,-330+b*(v?6:3));c.scale(.62,.62);cara(ctx,t,o.caca?.75+.25*b:.1);c.restore();
  c.restore();
}
/* ratinho que corre no chão (de lado) */
function ratinho(ctx,x,y,s,t,flip){
  c=ctx;c.save();c.translate(x,y);c.scale(flip?-s:s,s);var b=Math.sin(t*30)*3;
  D('M-22 -8Q-44 -16 -58 '+(-4+b),null,'#8a4a58',4);E(0,-11,24,12,'#2f2733');E(20,-13,13,9,'#3a303f');E(14,-22,7,7,'#6d3443','#2f2733',3);
  D('M-10 -2l'+b+' 4M8 -2l'+(-b)+' 4',null,'#8a4a58',4);E(25,-15,2.4,2.4,'#ff3b2e');c.restore();
}
window.Turma={lista:T,desenha:desenha,cara:cara,ratao:ratao,ratinho:ratinho};
})();
