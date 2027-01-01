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
/* bordinha de peninhas ou pelinhos em volta de uma elipse */
function fofo(x,y,a,b,n,f,k){c.beginPath();for(var i=0;i<=n;i++){var g=i/n*TAU,h=(i-.5)/n*TAU,X=x+Math.cos(g)*a,Y=y+Math.sin(g)*b;if(!i)c.moveTo(X,Y);else c.quadraticCurveTo(x+Math.cos(h)*a*k,y+Math.sin(h)*b*k,X,Y);}c.closePath();F(f,K,5);}
function pos(ch,w,h){var m=M[ch]||PAD,t=(m.t-1)*h,q=(m.q-1)*h;return{m:m,x:(m.hx-.5)*w,y:(t+q)/2,R:m.l*w,V:(q-t)/2,t:t,bx:(m.b-.5)*w,w:w,h:h};}
/* capuz: a parte da frente cobre só a testa */
function capuz(p,cor,k){var R=p.R*1.16,V=p.V*1.16,a=.62;c.beginPath();c.ellipse(p.x,p.y,R,V,0,Math.PI+a,TAU-a);
  var x1=p.x+Math.cos(a)*R,y1=p.y-Math.sin(a)*V,x0=p.x-Math.cos(a)*R,n=7;for(var i=1;i<=n;i++){var X=x1+(x0-x1)*i/n,mx=x1+(x0-x1)*(i-.5)/n;c.quadraticCurveTo(mx,y1+V*k-Math.sin(i/n*Math.PI)*V*.06,X,y1-Math.sin(i/n*Math.PI)*V*.12);}c.closePath();F(cor,K,5);
  return{topo:p.y-V,meio:p.y-V*.77,R:R};}
var G={
g:{n:'Galinha',tras:function(p,t){var b=Math.sin(t*5)*.08,y=-p.h*.25,r=Math.min(p.R*.95,p.h*.3),s;
   for(s=-1;s<2;s++)E(p.bx+r*1.05,y-r*.2+s*22,r*.6,20,'#fff',K,5,-.5+s*.4);
   fofo(p.bx,y,r*1.02,p.h*.25,16,'#fff',1.16);
   [-1,1].forEach(function(s){c.save();c.translate(p.bx+s*r*.85,y-p.h*.1);c.rotate(s*(-.5+b));fofo(s*r*.32,r*.2,r*.34,r*.62,9,'#fff',1.3);c.restore();});
   fofo(p.x,p.y,p.R*1.18,p.V*1.18,22,'#fff',1.12);},
  frente:function(p){var u=p.R*.2,T=p.y-p.V*1.16;[-1,1,0].forEach(function(i){E(p.x+i*u*1.15,T-u*(i?.35:.8),u*.85,u*1.15,'#e5383b',K,5);});
   var q=capuz(p,'#fff',.14),y=q.meio;[-1,1].forEach(function(s){E(p.x+s*p.R*.34,y-u*.1,u*.3,u*.4,K);E(p.x+s*p.R*.34+3,y-u*.25,u*.1,u*.12,'#fff');});
   c.beginPath();c.moveTo(p.x-u*.75,y+u*.1);c.quadraticCurveTo(p.x,y-u*.6,p.x+u*.75,y+u*.1);c.lineTo(p.x,y+u*1.25);c.closePath();F('#ffb03a',K,5);
   [-1,1].forEach(function(s){var X=p.bx+s*p.h*.075;c.beginPath();c.moveTo(X,-24);c.lineTo(X,-7);[-20,0,20].forEach(function(d){c.moveTo(X,-9);c.lineTo(X+d,1);});F(null,K,15);F(null,'#ffb03a',8);});}},
r:{n:'Rato',tras:function(p,t){var b=Math.sin(t*4)*16,r=Math.min(p.R*.85,p.h*.27),y=-p.h*.24;
   c.beginPath();c.moveTo(p.bx+r*.5,-p.h*.1);c.bezierCurveTo(p.bx+r*1.5,10,p.bx+r*2.1,-p.h*.2+b,p.bx+r*1.65,-p.h*.42+b);F(null,K,21);F(null,'#f29bb0',11);
   fofo(p.bx,y,r,p.h*.24,22,'#8f8799',1.07);
   [-1,1].forEach(function(s){E(p.x+s*p.R*.86,p.y-p.V*1.02,p.R*.46,p.R*.46,'#8f8799',K,5);E(p.x+s*p.R*.86,p.y-p.V*1.0,p.R*.28,p.R*.28,'#f7b6c6');});
   fofo(p.x,p.y,p.R*1.17,p.V*1.17,30,'#8f8799',1.06);},
  frente:function(p){var u=p.R*.2,q=capuz(p,'#8f8799',.14),y=q.meio;
   [-1,1].forEach(function(s){E(p.x+s*p.R*.36,y-u*.2,u*.34,u*.42,K);E(p.x+s*p.R*.36+3,y-u*.35,u*.12,u*.13,'#fff');
    c.beginPath();[-.35,.1,.55].forEach(function(d){c.moveTo(p.x+s*u*.7,y+u*.7);c.lineTo(p.x+s*u*2.6,y+u*(.7+d));});F(null,K,3.5);});
   E(p.x,y+u*.6,u*.95,u*.62,'#cfc8d6',K,4.5);E(p.x,y+u*.25,u*.38,u*.28,'#ff8fb0',K,4);
   c.beginPath();c.roundRect(p.x-u*.3,y+u*1.05,u*.6,u*.6,4);F('#fff',K,4);c.beginPath();c.moveTo(p.x,y+u*1.08);c.lineTo(p.x,y+u*1.6);F(null,K,3);}}};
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
window.Fantasias={herois:H,nome:function(r){return(G[r]||H[r]||{n:''}).n;},
 pinta:function(ctx,r,ch,w,h,t,frente){if(!r)return;var f=G[r];if(!f){if(!H[r])return;var k=r+ch;f=mem[k]||(mem[k]=heroi(H[r],ch));}c=ctx;c.save();f[frente?'frente':'tras'](pos(ch,w,h),t||0);c.restore();}};
})();
