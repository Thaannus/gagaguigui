/* quitanda-fantasias.js — as fantasias, desenhadas atrás e na frente de qualquer personagem.
   Medidas em fração do desenho: hx/t/q = meio, topo e queixo da cabeça; l = meia largura da cabeça;
   ox/oy/od = meio dos olhos e distância deles; b = meio do corpo; py = altura do emblema no peito */
(function(){
'use strict';
var TAU=Math.PI*2,K='#3a2b48',c;
var M={
 tkiko:{hx:.49,t:.02,q:.44,l:.45,ox:.43,oy:.235,od:.19,b:.5,py:.58},
 tbrocolia:{hx:.44,t:.04,q:.49,l:.42,ox:.42,oy:.275,od:.1,b:.44,py:.66},
 tabacaxixo:{hx:.5,t:.06,q:.46,l:.45,ox:.43,oy:.31,od:.18,b:.46,py:.62},
 tvivi:{hx:.3,t:.02,q:.4,l:.27,ox:.29,oy:.195,od:.1,b:.29,py:.55},
 tpotata:{hx:.48,t:.01,q:.38,l:.34,ox:.47,oy:.225,od:.1,b:.44,py:.57},
 tlaranjito:{hx:.5,t:.03,q:.42,l:.47,ox:.44,oy:.27,od:.18,b:.47,py:.53},
 tcoquinho:{hx:.6,t:.02,q:.49,l:.4,ox:.63,oy:.27,od:.11,b:.52,py:.66},
 tlimo:{hx:.5,t:.1,q:.72,l:.47,ox:.45,oy:.505,od:.23,b:.45,py:.78},
 tsuperovo:{hx:.38,t:.02,q:.88,l:.32,ox:.36,oy:.325,od:.09,b:.38,py:.56},
 ttomatoinho:{hx:.49,t:.07,q:.47,l:.47,ox:.43,oy:.24,od:.16,b:.38,py:.55},
 tbia:{hx:.48,t:.06,q:.6,l:.47,ox:.5,oy:.37,od:.16,b:.42,py:.7},
 tmila:{hx:.5,t:.06,q:.55,l:.45,ox:.54,oy:.35,od:.19,b:.5,py:.69},
 tcoqui:{hx:.48,t:.05,q:.56,l:.46,ox:.34,oy:.36,od:.11,b:.35,py:.7},
 tlola:{hx:.4,t:.04,q:.58,l:.36,ox:.37,oy:.34,od:.13,b:.28,py:.72}},
 PAD={hx:.5,t:.02,q:.45,l:.44,ox:.5,oy:.24,od:.15,b:.5,py:.62};
var H={
 h1:{n:'Super Raio',e:'⚡',a:'#ffd23f',b:'#3b3bd6'},h2:{n:'Super Fogo',e:'🔥',a:'#e5383b',b:'#ffb03a'},
 h3:{n:'Super Gelo',e:'❄️',a:'#7fd8f5',b:'#2f6fe0'},h4:{n:'Super Estrela',e:'⭐',a:'#ff6fa8',b:'#8e3bb5'},
 h5:{n:'Super Noite',e:'🌙',a:'#4a2f8f',b:'#1f1b4a'},h6:{n:'Super Folha',e:'🍃',a:'#57b765',b:'#1f6b3a'},
 h7:{n:'Super Arco-Íris',e:'🌈',a:'arco',b:'#ff5b8a'},h8:{n:'Super Foguete',e:'🚀',a:'#c9d2e0',b:'#d62b30'}};
function F(f,s,l){if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=l||5;c.lineJoin=c.lineCap='round';c.stroke();}}
function E(x,y,a,b,f,s,l,r){c.beginPath();c.ellipse(x,y,a,b,r||0,0,TAU);F(f,s,l);}
function em(e,x,y,s){c.font=s+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(e,x,y);}
function pos(ch,w,h){var m=M[ch]||PAD,t=(m.t-1)*h,q=(m.q-1)*h;return{m:m,x:(m.hx-.5)*w,y:(t+q)/2,R:m.l*w,V:(q-t)/2,t:t,bx:(m.b-.5)*w,w:w,h:h};}
/* ---------- macacões de galinha e de rato: cabeça do desenho + roupa de canetinha ----------
   CORTE = pedaços do desenho que aparecem (cabeça e cabelo), em fração: [x0,x1,y0,y1] */
var CORTE={tkiko:[[0,1,0,.455]],tbrocolia:[[0,.66,0,.5],[.66,1,0,.41],[0,.15,.5,.56]],tabacaxixo:[[0,1,0,.465]],tvivi:[[0,1,0,.395]],tpotata:[[0,1,0,.39]],tlaranjito:[[0,1,0,.425]],
 tcoquinho:[[0,1,0,.49]],tlimo:[[0,1,0,.72]],ttomatoinho:[[0,1,0,.48]],tbia:[[0,1,0,.66]],tmila:[[0,1,0,.7]],tcoqui:[[0,1,0,.57],[.56,1,.57,.73]],tlola:[[0,1,0,.585],[.68,1,.585,.66]]};
var NARIZ={tkiko:[.44,.33],tbrocolia:[.43,.36],tabacaxixo:[.48,.375],tvivi:[.29,.25],tpotata:[.47,.28],tlaranjito:[.45,.33],tcoquinho:[.6,.35],tlimo:[.43,.56],ttomatoinho:[.44,.275],tbia:[.48,.42],tmila:[.54,.41],tcoqui:[.33,.45],tlola:[.38,.43],tsuperovo:[.365,.42]};
var rs=1;function rnd(){rs=(rs*16807)%2147483647;return rs/2147483647;}
/* pinta um Path2D como canetinha: cor, riscos mais escuros e contorno tremido */
function caneta(p,cor,risco,tinta,l){c.fillStyle=cor;c.fill(p);c.save();c.clip(p);c.strokeStyle=risco;c.lineCap='round';
  for(var x=-420;x<420;x+=9){c.globalAlpha=.12+rnd()*.3;c.lineWidth=5+rnd()*7;c.beginPath();c.moveTo(x+rnd()*8,-560);c.quadraticCurveTo(x+40+rnd()*14,-250,x+80+rnd()*10,40);c.stroke();}
  c.restore();c.strokeStyle=tinta||'#4b3a33';c.lineJoin=c.lineCap='round';c.lineWidth=l||6;c.stroke(p);}
function tr(d,f){caneta(new Path2D(d),f[0],f[1],f[2],f[3]);}
function ov(x,y,a,b,f,g){var p=new Path2D();p.ellipse(x,y,a,b,g||0,0,TAU);caneta(p,f[0],f[1],f[2],f[3]);}
function fio(d,cor,l){c.strokeStyle=cor;c.lineWidth=l;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d));}
var TG='#5a4a3c',TR='#3d3644',BR=['#fffdf6','#d9dfe6',TG],VM=['#e8402f','#b81f1a','#7d1712'],LA=['#ffae2e','#e07f10','#8a4a0a'],CZ=['#a7a1b0','#7f788b',TR],RS=['#f9b3c4','#e98aa3','#8d4358'],CL=['#e9e4ec','#cfc6d6',TR,4];
function S(x){return Math.round(x*10)/10;}
function crista(x,y,u){var a=[[-1.05,.15,.72],[1.05,.2,.66],[0,-.25,.95]];a.forEach(function(q){ov(x+q[0]*u,y+q[1]*u,u*.62,u*q[2],VM);});
  c.save();c.beginPath();c.rect(x-u*2,y+u*.35,u*4,u);c.restore();}
var BICHO={r:{cor:CZ,pata:RS,barriga:CL},
 p:{cor:['#efd3a2','#cfa265','#5b4030'],pata:['#6b4d3f','#463028','#33221c'],barriga:['#fff3dc','#ecd6ae','#5b4030',4],orelha:['#57403a','#38282a','#2b1e1c'],coleira:['#e8402f','#b81f1a','#7d1712']},
 m:{cor:['#6cc46a','#3f9a48','#1f5a30'],pata:['#2f7d3f','#1f5a30','#153f22'],barriga:['#f4546a','#d93550','#f3ffe6',7],orelha:['#2f7d3f','#1f5a30','#153f22'],coleira:['#f3ffe6','#c9ecb4','#1f5a30']}};
function orelha(x,y,u,s,f){c.save();c.translate(x,y);c.scale(s,1);function q(a,b){return S(a*u)+' '+S(b*u);}tr('M'+q(-.62,-.12)+'C'+q(-.3,-.62)+' '+q(.75,-.66)+' '+q(1,.3)+'Q'+q(1.02,.86)+' '+q(.66,.8)+'C'+q(.4,.6)+' '+q(.1,.1)+' '+q(-.62,-.12)+'Z',f);c.restore();}
function listras(x,y,l,a){for(var i=-3;i<=3;i++){var X=x+i*l/3.2,d='M'+S(X)+' '+S(y);for(var j=1;j<=10;j++)d+='L'+S(X+(j%2?6:-6)+rnd()*5)+' '+S(y+a*j/10);fio(d,'#2f7d3f',9);}}
function talo(x,y,u){var d='M'+S(x)+' '+S(y+u*.3)+'Q'+S(x-u*.2)+' '+S(y-u*.8)+' '+S(x+u*.7)+' '+S(y-u*1.3);fio(d,'#1f5a30',u*.75);fio(d,'#8fce5a',u*.38);}
function monta(r,ch,im,w,h){
  var m=M[ch]||PAD,P=pos(ch,w,h),so=ch==='tsuperovo'||!M[ch],N=(m.q-1)*h,Hb=-N,k=Math.max(.62,Math.min(1.08,Hb/205)),bx=P.bx,ga=r==='g',pug=r==='p'||r==='m',mel=r==='m',Y=BICHO[r]||BICHO.r,COR=Y.cor,PT=Y.pata,BA=Y.barriga,pe=ga?BR:COR,x=function(v){return S(bx+v*k);},y=function(v){return S(v*k);},T=P.t;rs=77;
  var px=P.x,py=P.y,R=P.R,V=P.V;
  /* rabo */
  if(ga){var tx=so?w*.3:0;[[-.95,64],[-.55,70],[-.15,60]].forEach(function(q){c.save();c.translate(bx+(so?tx:46*k),so?-h*.2:y(-66));c.rotate(q[0]);ov(q[1]*k*.75,0,q[1]*k*.62,15*k,BR);c.restore();});}
  else if(pug){var xr=bx+(so?w*-.3:88*k),yr=so?-h*.3:y(-58),cr='M'+S(xr-(so?-26:26)*k)+' '+S(yr+34*k)+'C'+S(xr+30*k)+' '+S(yr+34*k)+' '+S(xr+38*k)+' '+S(yr-22*k)+' '+S(xr+4*k)+' '+S(yr-22*k)+'C'+S(xr-24*k)+' '+S(yr-20*k)+' '+S(xr-18*k)+' '+S(yr+14*k)+' '+S(xr+6*k)+' '+S(yr+8*k);fio(cr,COR[2],25*k);fio(cr,COR[0],15*k);}
  else{var X0=bx+(so?-w*.2:38*k);if(so){c.save();c.translate(2*X0,0);c.scale(-1,1);}var d='M'+S(X0)+' '+y(-36)+'C'+S(X0+70*k)+' '+y(14)+' '+S(X0+128*k)+' '+y(-60)+' '+S(X0+74*k)+' '+y(-104)+'C'+S(X0+48*k)+' '+y(-128)+' '+S(X0+70*k)+' '+y(-160)+' '+S(X0+98*k)+' '+y(-150);fio(d,PT[2],19*k);fio(d,PT[0],11*k);if(so)c.restore();}
  /* capuz atrás da cabeça */
  if(!so){if(pug);else if(!ga)[-1,1].forEach(function(s){ov(px+s*R*.84,py-V*1.02,R*.42,R*.42,COR);ov(px+s*R*.84,py-V*1.0,R*.25,R*.26,[PT[0],PT[1],PT[2],3]);});
    else crista(px,py-V*1.16-R*.12,R*.27);
    ov(px,py,R*1.15,V*1.17,pe);if(mel){c.save();c.beginPath();c.ellipse(px,py,R*1.15,V*1.17,0,0,TAU);c.clip();listras(px,py-V*1.3,R*1.2,V*2.6);c.restore();c.beginPath();c.ellipse(px,py,R*1.15,V*1.17,0,0,TAU);F(null,COR[2],6);talo(px,py-V*1.15,R*.2);}if(pug)[-1,1].forEach(function(s){orelha(px+s*R*.74,py-V*.92,R*.6,s,Y.orelha);});}
  else if(ga){[-1,1].forEach(function(s){c.save();c.translate(bx+s*w*(ch==='tsuperovo'?.27:.24),-h*.44);c.rotate(s*.25);c.scale(1.5,1.35);tr('M0 -34C'+s*50+' -40 '+s*92+' -6 '+s*84+' 34Q'+s*66+' 22 '+s*62+' 46Q'+s*44+' 28 '+s*38+' 50Q'+s*20+' 32 0 34Z',BR);c.restore();});}
  /* o desenho: só a cabeça e o cabelo, ou inteiro */
  c.save();if(!so){c.beginPath();CORTE[ch].forEach(function(q){c.rect((q[0]-.5)*w,(q[2]-1)*h,(q[1]-q[0])*w,(q[3]-q[2])*h);});c.clip();}c.drawImage(im,-w/2,-h,w,h);c.restore();
  if(so){ /* ovo e desenhos novos: orelhas ou crista por cima, sem macacão */
    var u=Math.min(w*.1,34),tp=ch==='tsuperovo'?-h*.955:-h*.97;if(ga)crista(px,tp-u*.3,u);
    else if(pug){if(mel)talo(px,tp+h*.01,u*.8);[-1,1].forEach(function(s){orelha(px+s*w*.15,tp+h*.05,u*1.7,s,Y.orelha);});}
    else[-1,1].forEach(function(s){ov(px+s*w*.17,tp+h*.01,u*1.2,u*1.2,COR);ov(px+s*w*.17,tp+h*.015,u*.72,u*.74,[PT[0],PT[1],PT[2],3]);});
  }else{
    /* pés */
    if(ga)[-1,1].forEach(function(s){fio('M'+x(s*24)+' '+y(-34)+'V'+y(-8),LA[2],17*k);fio('M'+x(s*24)+' '+y(-34)+'V'+y(-8),LA[0],9*k);var f='M'+x(s*24)+' '+y(-9)+'L'+x(s*24-20)+' 0M'+x(s*24)+' '+y(-9)+'V2M'+x(s*24)+' '+y(-9)+'L'+x(s*24+20)+' 0';fio(f,LA[2],15*k);fio(f,LA[0],8*k);});
    else[-1,1].forEach(function(s){ov(x(s*30),y(-10),29*k,13*k,PT);fio('M'+x(s*30-9)+' '+y(-5)+'v'+y(6)+'M'+x(s*30+7)+' '+y(-5)+'v'+y(6),PT[2],3);});
    /* corpo */
    var cp='M'+x(-34)+' '+S(N-8)+'C'+x(-50)+' '+y(-150)+' '+x(-72)+' '+y(-100)+' '+x(-66)+' '+y(-58)+(ga?'Q'+x(-62)+' '+y(-26)+' '+x(-44)+' '+y(-34)+'Q'+x(-32)+' '+y(-16)+' '+x(-16)+' '+y(-30)+'Q'+x(0)+' '+y(-14)+' '+x(16)+' '+y(-30)+'Q'+x(32)+' '+y(-16)+' '+x(44)+' '+y(-34)+'Q'+x(62)+' '+y(-26)+' ':'C'+x(-64)+' '+y(-14)+' '+x(-10)+' '+y(-10)+' '+x(0)+' '+y(-30)+'C'+x(10)+' '+y(-10)+' '+x(64)+' '+y(-14)+' ')+x(66)+' '+y(-58)+'C'+x(72)+' '+y(-100)+' '+x(50)+' '+y(-150)+' '+x(34)+' '+S(N-8)+'Z';
    tr(cp,pe);if(mel){var C=new Path2D(cp);c.save();c.clip(C);listras(bx,N-10,76*k,Hb+10);c.restore();c.strokeStyle=COR[2];c.lineWidth=6;c.stroke(C);}
    if(ga)[[-26,-70],[4,-60],[32,-74],[-10,-98],[20,-104],[-30,-118]].forEach(function(q){if(q[1]*k>N+26)fio('M'+x(q[0]-9)+' '+y(q[1])+'q'+9*k+' '+13*k+' '+18*k+' 0','#9aa6b2',3.5);});
    else{ov(bx,S((N*.52-30*k)),33*k,Math.max(24,Hb*.27),BA);}
    if(mel)[[-14,.62],[10,.66],[-3,.52],[15,.45],[-17,.42],[0,.36]].forEach(function(q){c.save();c.translate(bx+q[0]*k,N*q[1]-10*k);E(0,0,3.2*k,5.5*k,'#3a1d1d');c.restore();});
    /* mangas: asas ou bracinhos com patas */
    var sy=Math.max(-168*k,N+6);[-1,1].forEach(function(s){c.save();c.translate(bx+s*33*k,sy);c.scale(s*k,k);
      if(ga)tr('M-6 -6C34 -16 74 18 78 66Q64 58 60 82Q46 66 40 88Q28 70 20 84C4 62 -8 30 -6 -6Z',BR);
      else{ov(66,76,14,13,PT);tr('M-8 -8C22 -14 60 30 78 64Q70 82 52 82C34 60 10 44 -4 34Z',COR);}
      if(ga)fio('M30 24q10 14 8 32M50 32q8 12 6 26','#9aa6b2',3.5);c.restore();});
    /* gola */
    if(ga){var g='M'+x(-44)+' '+S(N-6);for(var i=0;i<5;i++)g+='q'+S(8.8*k)+' '+S(26*k)+' '+S(17.6*k)+' 0';tr(g+'Q'+x(0)+' '+S(N-20*k)+' '+x(-44)+' '+S(N-6)+'Z',BR);}
    else if(pug){ov(bx,N+2*k,45*k,12*k,Y.coleira);ov(bx,N+19*k,11*k,11*k,['#ffd23f','#e0a520','#8a5a0a',4]);}
    else{ov(bx,N+3*k,47*k,15*k,COR);ov(bx,N+13*k,7*k,7*k,PT);}
  }
  /* pintura no rosto */
  var z=NARIZ[ch];if(z){var nx=(z[0]-.5)*w,ny=(z[1]-1)*h,e=Math.max(11,Math.min(17,R*.17));
    if(ga){tr('M'+S(nx-e*1.05)+' '+S(ny)+'Q'+S(nx)+' '+S(ny-e*.95)+' '+S(nx+e*1.05)+' '+S(ny)+'Q'+S(nx+e*.3)+' '+S(ny+e*.5)+' '+S(nx)+' '+S(ny+e*1.05)+'Q'+S(nx-e*.3)+' '+S(ny+e*.5)+' '+S(nx-e*1.05)+' '+S(ny)+'Z',[LA[0],LA[1],LA[2],4]);}
    else if(pug){[-1,1].forEach(function(s){[[1.6,.5],[2.2,.15],[2.3,.8]].forEach(function(q){E(nx+s*e*q[0],ny+e*q[1],2.6,2.6,'#2b2026','#fff',1.5);});});c.beginPath();c.ellipse(nx,ny,e*1.15,e*.8,0,0,TAU);F('#2b2026','#fff',3);E(nx-e*.35,ny-e*.25,e*.28,e*.17,'#fff');}
    else{[-1,1].forEach(function(s){[-.5,.1,.7].forEach(function(q){var b='M'+S(nx+s*e*1.5)+' '+S(ny+e*(.35+q*.3))+'L'+S(nx+s*e*3.5)+' '+S(ny+e*(.35+q));fio(b,'#fff',6);fio(b,TR,3);});});ov(nx,ny,e*.85,e*.62,[PT[0],PT[1],PT[2],4]);E(nx-e*.25,ny-e*.18,e*.2,e*.14,'#fff');}}
}
/* guarda pronto, com a borda branca de adesivo */
var prontos={};
function macacao(r,ch,im,w,h){var q=r+ch+Math.round(w),o=prontos[q];if(o)return o;var Z=1.7,A=Math.ceil((w+330)*Z),B=Math.ceil((h+150)*Z),l=document.createElement('canvas'),s=document.createElement('canvas'),f=document.createElement('canvas');
  l.width=s.width=f.width=A;l.height=s.height=f.height=B;c=l.getContext('2d');c.setTransform(Z,0,0,Z,A/2,B-30*Z);monta(r,ch,im,w,h);
  c=s.getContext('2d');c.drawImage(l,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,A,B);
  c=f.getContext('2d');for(var i=0;i<24;i++)c.drawImage(s,Math.cos(i*TAU/24)*6*Z,Math.sin(i*TAU/24)*6*Z);c.drawImage(l,0,0);
  var ks=Object.keys(prontos);if(ks.length>40)delete prontos[ks[0]];return prontos[q]={k:f,x:-A/2/Z,y:-(B-30*Z)/Z,w:A/Z,h:B/Z};}
var G={g:{n:'Galinha'},r:{n:'Rato'},p:{n:'Pug'},m:{n:'Pug Melancia'}};
function heroi(h,ch){return{n:h.n,tras:function(p,t){
   var y=(p.m.q-1)*p.h,l=Math.max(p.R*.95,p.h*.26),s=Math.sin(t*4)*14;if(ch==='tsuperovo'){y=-p.h*.8;l=p.R*1.25;}
   function capa(){c.beginPath();c.moveTo(p.bx-l*.35,y-6);c.bezierCurveTo(p.bx-l*1.1,y+30,p.bx-l*1.35+s,-p.h*.2,p.bx-l*1.25+s,-14);
    for(var i=1;i<=4;i++)c.quadraticCurveTo(p.bx-l*1.25+s+(i-.5)*l*.625,4,p.bx-l*1.25+s+i*l*.625,-14);
    c.bezierCurveTo(p.bx+l*1.35+s,-p.h*.2,p.bx+l*1.1,y+30,p.bx+l*.35,y-6);c.closePath();}
   capa();if(h.a==='arco'){var g=c.createLinearGradient(p.bx-l*1.2,0,p.bx+l*1.2,0);['#ff5b6e','#ff9a3f','#ffd23f','#5bd96b','#4aa3ff','#b07bff'].forEach(function(k,i){g.addColorStop(i/6,k);g.addColorStop((i+1)/6,k);});F(g,'#fff',13);}else F(h.a,'#fff',13);F(null,K,5);},
  frente:function(p,t){var m=p.m,x=(m.ox-.5)*p.w,y=(m.oy-1)*p.h,d=m.od*p.w;
   if(M[ch]){var r=Math.min(d*.72,p.h*.085),W=d+r*1.55,A=r*1.45;c.beginPath();c.moveTo(x-W,y-A*.55);c.quadraticCurveTo(x-d,y-A*1.25,x,y-A*.65);c.quadraticCurveTo(x+d,y-A*1.25,x+W,y-A*.55);c.quadraticCurveTo(x+W*.98,y+A,x+d*.9,y+A);c.quadraticCurveTo(x+d*.3,y+A,x,y+A*.45);c.quadraticCurveTo(x-d*.3,y+A,x-d*.9,y+A);c.quadraticCurveTo(x-W*.98,y+A,x-W,y-A*.55);c.closePath();
    [-1,1].forEach(function(s){c.moveTo(x+s*d+r,y);c.ellipse(x+s*d,y,r,r*1.02,0,0,TAU,true);});c.fillStyle=h.b;c.fill('evenodd');c.strokeStyle=K;c.lineWidth=4;c.stroke();}
   var z=p.h*.072,ey=(m.py-1)*p.h;E(p.bx,ey,z,z,'#fff',K,5);E(p.bx,ey,z*.82,z*.82,h.a==='arco'?'#dff3ff':h.a);em(h.e,p.bx,ey+2,z*1.15);
   for(var i=0;i<3;i++){var a=t*1.1+i*TAU/3;em(h.e,p.x+Math.cos(a)*p.R*1.5,p.y+Math.sin(a*1.3)*p.V*1.1,26);}}};}
var mem={};
window.Fantasias={herois:H,inteira:function(ctx,r,ch,im,w,h){if(!G[r])return false;var o=macacao(r,ch,im,w,h);ctx.drawImage(o.k,o.x,o.y,o.w,o.h);return true;},nome:function(r){return(G[r]||H[r]||{n:''}).n;},
 pinta:function(ctx,r,ch,w,h,t,frente){if(!r||G[r])return;var f;if(!f){if(!H[r])return;var k=r+ch;f=mem[k]||(mem[k]=heroi(H[r],ch));}c=ctx;c.save();f[frente?'frente':'tras'](pos(ch,w,h),t||0);c.restore();}};
})();
