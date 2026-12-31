/* ovo-falso-arte.js — o impostor, o Ovo Oco e os moradores "achocolatados" */
(function(){
'use strict';
var TAU=Math.PI*2,c;
function D(d,f,s,w){var p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p);}if(s){c.strokeStyle=s;c.lineWidth=w||5;c.lineJoin=c.lineCap='round';c.stroke(p);}}
function E(x,y,a,b,f,s,w){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w||5;c.stroke();}}
var LN='#170804';
/* o Super Ovo impostor. g=1..3: quanto mais perto do fim, mais errado ele fica */
function falso(ctx,x,y,s,p,g){
  Turma.desenha(ctx,1,x,y,s,Object.assign({},p,{blink:0,medo:0}));c=ctx;c.save();c.translate(x,y);c.scale(s,s);
  var w=34+g*10,h=10+g*9;
  E(0,-160,20,13,'#E3AE58');
  D('M'+-w+' -170Q0 '+(-170+h*2.4)+' '+w+' -170Q0 '+(-170+h*.7)+' '+-w+' -170Z','#fff8e4',LN,4);
  for(var i=-3;i<4;i++)D('M'+i*w/4.4+' '+(-170+h*.35+(1-i*i/12)*h*.05)+'v'+h*.8*(1-i*i/14),null,LN,2.5);
  [-1,1].forEach(function(q){E(32*q,-217,17,17,'#0a0302');E(32*q,-217,g>2?4:3,g>2?4:3,g>2?'#ff3b20':'#fff');});
  if(g>1){D('M-70 -196q-4 30 2 44q8 8 12 -4q-4 -22 -2 -42ZM58 -196q-2 44 6 62q8 6 11 -6q-5 -30 -3 -58Z','#5a2d14');D('M-40 -44q0 22 8 24q8 -2 6 -20ZM20 -42q-2 30 8 32q9 -4 6 -30Z','#5a2d14');}
  if(g>2){D('M10 -300l-14 22l18 12l-16 20M-30 -288l12 20l-20 12',null,LN,5);D('M-4 -300q20 6 34 20q-14 10 -28 6Z','#5a2d14',LN,3);}
  c.restore();
}
/* o Ovo Oco. a = abertura da casca 0..1 */
function oco(ctx,x,y,s,t,o){
  c=ctx;o=o||{};var a=o.a==null?.3:o.a,v=o.v?1:0,b=Math.sin(t*(v?12:2.2)),k=b*(v?20:2);
  c.save();c.translate(x,y);c.scale(o.flip?-s:s,s);
  D('M-64 -250C-150 -190 '+(-170+b*8)+' -110 '+(-150+b*10)+' -40L-126 -70L-112 -22L-92 -66L-70 -18L-50 -62L-20 -24L0 -60L24 -20L50 -62L74 -26L92 -70L116 -24L128 -72L'+(152+b*10)+' -38C'+(170+b*8)+' -110 150 -190 64 -250Z','#27380f',LN,6);
  [-1,1].forEach(function(q){var u=Math.max(0,q*k);D('M'+30*q+' -60L'+54*q+' '+(-40-u)+'L'+40*q+' '+(-6-u),null,LN,20);D('M'+30*q+' -60L'+54*q+' '+(-40-u)+'L'+40*q+' '+(-6-u),null,'#5a2d14',11);
    var ex=(o.caca?168:138)*q,ey=o.caca?-300+k*q:-90-k*q;
    D('M'+92*q+' -180Q'+190*q+' -190 '+ex+' '+ey,null,LN,30);D('M'+92*q+' -180Q'+190*q+' -190 '+ex+' '+ey,null,'#5a2d14',20);
    for(var i=-1;i<3;i++)D('M'+(ex+i*13*q-6)+' '+ey+'L'+(ex+i*21*q)+' '+(ey+(o.caca?-46:46))+'L'+(ex+i*13*q+6)+' '+ey+'Z','#3a1a0a',LN,3);
    D('M'+130*q+' -176q-6 '+(26+b*4)+' 1 34q8 -4 5 -32Z','#5a2d14',LN,3);});
  miolo(a,t);c.restore();
}
function miolo(a,t){
  var z='L-82 -158L-55 -184L-28 -156L0 -186L28 -156L55 -184L82 -158L110 -180';
  if(a>.02){E(0,-176-a*46,106,16+a*66,'#0c0201');
    [[-58,-30,9],[-22,-52,13],[24,-38,10],[60,-24,8],[0,-20,7],[46,-62,7],[-48,-62,6]].forEach(function(e,i){var o=Math.min(1,a*1.6),y=-176+e[1]*a*1.5,bl=Math.sin(t*1.7+i*2.1)>.94;if(o<.3)return;E(e[0],y,e[2]*o,bl?1.5:e[2]*o,'#ffd24a');if(!bl)E(e[0]+Math.sin(t*2+i)*2,y,e[2]*.24,e[2]*.8*o,'#160301');});
    D('M-34 -150Q-10 '+(-196-a*40)+' 20 '+(-170-a*16)+'Q46 '+(-150+a*30)+' '+(30+Math.sin(t*5)*12)+' '+(-120+a*60)+'Q10 -120 -34 -150Z','#a3202a',LN,4);}
  D('M-110 -180'+z+'C112 -90 70 -30 0 -30C-70 -30 -112 -90 -110 -180Z','#5a2d14',LN,7);
  D('M-92 -140C-88 -90 -60 -56 -30 -46C-60 -80 -74 -110 -76 -146Z','#7a4322');D('M30 -120q22 8 34 -6l-4 34q-22 10 -30 -2Z','#f4ead6',LN,3);D('M-40 -92q18 -8 30 4l-6 22q-20 2 -28 -8Z','#f4ead6',LN,3);
  if(a>.05){[-82,-28,28,82].forEach(function(x){D('M'+(x-22)+' -170L'+x+' -152L'+(x+22)+' -172L'+(x+2)+' '+(-196-a*16)+'Z','#fff1cc',LN,3);});}
  c.save();c.translate(0,-a*112);c.translate(-100,-190);c.rotate(-a*.1);c.translate(100,190);
  D('M-110 -180'+z+'C104 -260 60 -312 0 -312C-60 -312 -104 -260 -110 -180Z','#6b3719',LN,7);
  D('M-72 -252C-50 -290 -20 -300 6 -302C-14 -286 -36 -262 -46 -236Z','#8c5128');D('M20 -306q40 8 58 38l-26 10l-10 -18l-20 -4Z','#f4ead6',LN,3);
  D('M-104 -250C-50 -266 -10 -240 0 -240C10 -240 40 -256 66 -254L54 -236L74 -226L56 -204C40 -200 10 -186 0 -186C-10 -186 -50 -212 -102 -194Z','#2f86bd',LN,5);D('M-98 -204C-50 -222 -10 -196 0 -196C10 -196 34 -206 52 -210',null,'#2FA84A',6);
  [-1,1].forEach(function(q){var X=36*q;E(X,-222,22,20,'#0a0201');var g=c.createRadialGradient(X,-222,1,X,-222,18);g.addColorStop(0,'#fff0a0');g.addColorStop(.3,'#ff5a20');g.addColorStop(1,'rgba(120,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(X,-222,18,0,TAU);c.fill();E(X,-222,3,9,'#0a0201');});
  if(a>.05){[-55,0,55].forEach(function(x){D('M'+(x-20)+' -170L'+x+' -188L'+(x+20)+' -168L'+(x-2)+' '+(-142+a*18)+'Z','#fff1cc',LN,3);});}
  D('M-90 -186q-4 '+(26+a*30)+' 4 '+(32+a*32)+'q8 -4 4 '+(-30-a*30)+'ZM70 -184q-3 '+(18+a*40)+' 4 '+(24+a*42)+'q8 -5 4 '+(-24-a*40)+'Z','#6b3719',LN,3);
  c.restore();
}
/* cara do Ovo Oco para os sustos: centro 0,0 e ~320 de altura */
function caraOco(ctx,t,a){c=ctx;c.save();c.translate(0,215);miolo(a,t);c.restore();}
/* morador com chocolate nos olhos */
function encantado(ctx,i,x,y,s,p){
  Turma.desenha(ctx,i,x,y,s,Object.assign({},p,{medo:0,blink:0}));c=ctx;c.save();c.translate(x,y);c.scale(s,s);
  [-1,1].forEach(function(q){E(40*q,-253,28,32,'#2a1006',LN,4);E(40*q,-253,17,20,null,'#8c5128',4);E(40*q,-253,6,7,'#c98a4a');D('M'+(40*q-12)+' -226q-3 34 5 40q9 -4 6 -38ZM'+(40*q+6)+' -226q-1 20 4 24q7 -3 4 -24Z','#2a1006');});
  E(2,-200,34,22,Turma.lista[i].skin);D('M-34 -206Q2 -164 38 -206Q2 -186 -34 -206Z','#fff8e4',LN,4);c.restore();
}
window.Ovo={falso:falso,oco:oco,cara:caraOco,encantado:encantado};
})();
