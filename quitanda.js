/* quitanda.js — Historinhas da Turma da Quitanda
   Cada um comanda os seus personagens; cenário e objetos são de todos. Sozinho funciona sem internet. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},cv=$('cv'),g=cv.getContext('2d'),Q=new URLSearchParams(location.search);
var S={cena:'vila',a:{},o:{},j:{}},rede=null,fila=[],sel=null,tomb={},cenT=0,narr=null,narN=0,imgs={},agora=0,ndx=0,cam={x:800,y:0,k:1},W=0,H=0,emJogo=false;
var TURMA=window.TURMA,DA={};TURMA.forEach(function(q){DA[q.id]=q;});
function guarda(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function le(k,p){try{var v=JSON.parse(localStorage.getItem(k));return v===null?p:v;}catch(e){return p;}}
var avT;window.avisa=function(t){var a=$('aviso');a.textContent=t;a.hidden=false;clearTimeout(avT);avT=setTimeout(function(){a.hidden=true;},3200);};
function novoId(){return(rede?rede.id:'1')+'_'+Date.now().toString(36).slice(-5)+(ndx++).toString(36);}
function conta(){return Math.floor(Date.now()/100)%1e9;}
function op(o){if(rede){if(o.k==='a'||o.k==='o'){var u=fila[fila.length-1];if(u&&u.k===o.k&&u.i===o.i){Object.assign(u,o);return;}}fila.push(o);}}

/* ---------- imagens ---------- */
function carrega(ch,src){var im=new Image();imgs[ch]=im;im.src=src;return im;}
TURMA.forEach(function(q){carrega(q.id,'quitanda-desenhos/'+q.id.slice(1)+'.webp');});
function imagem(ch){var im=imgs[ch];if(im)return im.complete&&im.naturalWidth?im:null;
  if(ch[0]==='d'&&rede){imgs[ch]=new Image();var sala=rede;posta({acao:'ver',n:ch.slice(1)}).then(function(r){if(r.ok&&sala===rede)imgs[ch].src=r.d;else delete imgs[ch];}).catch(function(){setTimeout(function(){delete imgs[ch];},3000);});}
  return null;}

/* ---------- desenhar um personagem: pés em 0,0 ; altura ~360 ---------- */
function corpo(c,ch,p){
  var im=imagem(ch),t=DA[ch]?DA[ch].t:1;
  if(!im){c.fillStyle='rgba(74,59,92,.25)';c.beginPath();c.arc(0,-130,60,0,7);c.fill();return 200;}
  var e=t*Math.min(375/im.naturalHeight,400/im.naturalWidth),w=im.naturalWidth*e,h=im.naturalHeight*e;
  c.save();if(p.leg){c.rotate(p.leg*.07);}c.translate(0,-Math.abs(p.leg)*12);if(p.fala)c.scale(1,1+Math.sin(p.t*18)*.018);if(!p.r||!Fantasias.inteira(c,p.r,ch,im,w,h)){if(p.r)Fantasias.pinta(c,p.r,ch,w,h,p.t,0);c.drawImage(im,-w/2,-h,w,h);if(p.r)Fantasias.pinta(c,p.r,ch,w,h,p.t,1);}c.restore();return p.r&&p.r[0]!=='h'?h*1.1:h;
}
function prof(y){return .78*(.82+(y-610)/250*.3);}

/* ---------- mundo ---------- */
function tam(){var r=$('palco').getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cam.d=d;cam.k=Math.max(W/1600,H/900);}
addEventListener('resize',tam);if(window.ResizeObserver)new ResizeObserver(tam).observe($('palco'));
function meu(id){return!rede||id.indexOf(rede.id+'_')===0;}
function meus(){return Object.keys(S.a).filter(meu);}
function poeAtor(ch,nome,src,rp){
  var id=novoId(),n=meus().length,x=560+Math.random()*480,y=720+Math.random()*100;
  if(src&&!imgs[ch])carrega(ch,src);
  S.a[id]={c:ch,n:nome||'',x:x,y:y,s:1,f:1,dx:x,dy:y,v:0,src:src,nasce:agora,r:rp||''};sel=id;
  op({k:'a+',i:id,c:ch,n:nome||'',x:x,y:y,s:1,f:1,r:S.a[id].r});return id;
}
function muda(id,o){var a=S.a[id];if(!a)return;Object.assign(a,o);o.k='a';o.i=id;op(o);}
function faz(tipo){var a=S.a[sel];if(!a)return;
  if(tipo==='maior'||tipo==='menor'){muda(sel,{s:Math.max(.5,Math.min(1.7,a.s*(tipo==='maior'?1.2:1/1.2)))});return;}
  if(tipo==='vira'){muda(sel,{f:-a.f});return;}
  var n=conta();a.acI=agora;muda(sel,{ac:[tipo,n]});a.acN=n;som(tipo);}
function carinha(e){var a=S.a[sel];if(!a)return;var n=conta();a.emI=agora;a.emN=n;muda(sel,{em:[e,n]});som('pop');}
/* só frases prontas: pela internet vai o número da frase, nunca um texto */
var FRASES=[
['👋 Conversa',0,['Oi, turma!','Tudo bem?','Qual é o seu nome?','Eu sou novo aqui!','Você é meu amigo!','Sim!','Não!','Talvez...','Obrigado!','Por favor!','Desculpa!','Tchau, até amanhã!']],
['🎈 Brincar',20,['Vamos brincar?','Eu começo!','Agora é a sua vez!','Vem comigo!','Me espera!','Você não me pega!','Achei você!','Ganhei!','De novo! De novo!','Vamos fazer uma festa!','Feliz aniversário!','Olha o que eu sei fazer!']],
['😄 Sentimentos',40,['Hahaha!','Que legal!','Eu adorei!','Que susto!','Que medo!','Estou triste...','Estou bravo!','Estou com fome!','Estou com sono...','Que nojo!','Estou com saudade!','Uau!']],
['🗺️ Aventura',60,['Socorro!','Eu salvo você!','Eu tive uma ideia!','Quem está aí?','Que barulho foi esse?','Tem um mistério aqui!','Olha ali!','Corre!','Cuidado!','Cadê todo mundo?','Foi você!','Não fui eu!','Conseguimos!']],
['🍎 Quitanda',80,['Bem-vindos à Vila da Quitanda!','Quem quer uma fruta?','Está tudo fresquinho!','Vamos cuidar da horta!','Que delícia!','O prefeito chegou!','Reunião de emergência!']],
['📖 Narrador',100,['Era uma vez...','Num lindo dia...','De repente...','Enquanto isso...','Mais tarde...','No dia seguinte...','Naquela noite...','E então...','E viveram felizes para sempre!','Continua...','Fim!']]];
function frase(k){k=+k;for(var i=0;i<FRASES.length;i++){var t=FRASES[i][2][k-FRASES[i][1]];if(k>=FRASES[i][1]&&t)return t;}return'';}
function fala(k){var a=S.a[sel],t=frase(k);if(!a||!t)return;var n=conta();a.falaI=agora;a.falaN=n;a.fala=[t,n];op({k:'a',i:sel,fala:[String(k),n]});som('fala');}
function narra(k){narN=conta();narr={t:frase(k),i:agora};op({k:'nar',t:String(k),n:narN});som('pop');}
function dur(t){return 3.2+t.length*.085;}

/* ---------- som ---------- */
var ac=null;function som(q){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  var l={pula:[[300,720,.18]],danca:[[523,523,.1],[659,659,.1],[784,784,.14]],gira:[[400,900,.3]],fala:[[420,480,.06],[520,450,.06],[460,560,.07]],pop:[[500,850,.09]],cai:[[500,120,.35]],tchau:[[660,700,.1],[550,590,.12]]}[q]||[[480,640,.1]],t=ac.currentTime;
  l.forEach(function(n){var o=ac.createOscillator(),v=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(n[0],t);o.frequency.linearRampToValueAtTime(n[1],t+n[2]);v.gain.setValueAtTime(.12,t);v.gain.exponentialRampToValueAtTime(.001,t+n[2]);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+n[2]);t+=n[2]*.9;});}catch(e){}}

/* ---------- laço ---------- */
var ant=0;
function quadro(ms){
  requestAnimationFrame(quadro);agora=ms/1000;var dt=Math.min(.05,agora-ant);ant=agora;if(!emJogo||!W)return;
  Object.keys(S.a).forEach(function(id){var a=S.a[id];if(arr&&arr.id===id)return;
    var dx=a.x-a.dx,dy=a.y-a.dy,d=Math.hypot(dx,dy);if(d>3){var v=Math.max(430,d*1.7)*dt,u=Math.min(1,v/d);a.dx+=dx*u;a.dy+=dy*u;a.anda=1;a.v+=dt*11;if(Math.abs(dx)>6&&!a.semvira)a.f=dx<0?-1:1;}else a.anda=0;});
  Object.keys(S.o).forEach(function(id){var o=S.o[id];if(arr&&arr.id===id)return;o.dx+=(o.x-o.dx)*Math.min(1,dt*10);o.dy+=(o.y-o.dy)*Math.min(1,dt*10);});
  teclado(dt);if(arr)arrasta(dt);
  var vw=W/cam.k,vh=H/cam.k,al=S.a[sel]?S.a[sel].dx:800;cam.y=900-vh;
  if(!arr)cam.x+=(al-cam.x)*Math.min(1,dt*4);cam.x=Math.max(vw/2,Math.min(1600-vw/2,cam.x));
  desenha(g,cam.d*cam.k,cam.x-vw/2,cam.y,vw,vh,false);
}
function desenha(c,k,cx,cy,vw,vh,limpo){
  c.setTransform(k,0,0,k,-cx*k,-cy*k);c.drawImage(Cenas.pega(S.cena),0,0);
  var l=[];Object.keys(S.o).forEach(function(i){l.push([S.o[i].dy,1,i]);});Object.keys(S.a).forEach(function(i){l.push([S.a[i].dy,0,i]);});l.sort(function(a,b){return a[0]-b[0];});
  l.forEach(function(q){q[1]?objeto(c,S.o[q[2]],q[2]):ator(c,S.a[q[2]],q[2],limpo);});
  if(!limpo)Object.keys(S.a).forEach(function(i){nomeDe(c,S.a[i]);});
  Object.keys(S.a).forEach(function(i){balao(c,S.a[i],cx,cy,vw);});
  if(narr){if(agora-narr.i>dur(narr.t)+1)narr=null;else narrador(c,cx+vw/2,cy,vw,limpo);}
  if(arr&&arr.obj&&!limpo){var x=cx+vw/2,y=cy+(cam.k<.6?150:130);c.globalAlpha=arr.lixo?1:.85;c.fillStyle=arr.lixo?'#ff6b8a':'#fff';c.strokeStyle='#4a3b5c';c.lineWidth=5;c.beginPath();c.arc(x,y,arr.lixo?62:50,0,7);c.fill();c.stroke();c.globalAlpha=1;emoji(c,'🗑️',x,y+20,52);}
}
function emoji(c,e,x,y,s){c.font=s+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#000';c.fillText(e,x,y);}
function tamO(o){return 92*o.s;}
function objeto(c,o,id){var s=tamO(o);c.fillStyle='rgba(40,25,60,.16)';if(o.dy>600){c.beginPath();c.ellipse(o.dx,o.dy,s*.42,s*.1,0,0,7);c.fill();}
  if(/^d\d/.test(o.e)||/^dL/.test(o.e)){var im=imagem(o.e);if(im){var e=s*1.5/Math.max(im.naturalWidth,im.naturalHeight);o.w=im.naturalWidth*e;o.h=im.naturalHeight*e;c.drawImage(im,o.dx-o.w/2,o.dy-o.h,o.w,o.h);}}
  else{o.w=s;o.h=s;emoji(c,o.e,o.dx,o.dy-s*.1,s);}}
function ator(c,a,id,limpo){
  var s=prof(a.dy)*a.s,t=agora-(a.acI===undefined?-99:a.acI),tp=a.ac&&a.ac[0],p={r:a.r,t:agora,leg:a.anda?Math.sin(a.v):0,bob:0,tilt:0,blink:(agora*.7+a.x*.01)%3<.1,medo:0},y=0,rot=0,sx=DA[a.c]&&DA[a.c].e?-a.f:a.f,sy=1,fal=a.falaI!==undefined&&agora-a.falaI<Math.min(2.6,dur(a.fala[0]));
  p.fala=fal;if(fal){p.bob=Math.sin(agora*16)*4;p.tilt=Math.sin(agora*5)*.05;}
  if(tp==='pula'&&t<.75)y=-Math.sin(t/.75*Math.PI)*190;
  if(tp==='danca'&&t<4){rot=Math.sin(t*9)*.16;y=-Math.abs(Math.sin(t*9))*34;p.leg=Math.sin(t*9);if((t*1.43|0)%2)sx*=-1;}
  if(tp==='gira'&&t<1.1)sx*=Math.cos(t/1.1*Math.PI*6);
  if(tp==='cai'&&t<2.6)rot=(t<.35?t/.35:t>2.2?(2.6-t)/.4:1)*1.5;
  if(tp==='dorme'&&!a.anda)rot=Math.min(1,t/.4)*1.5;
  if(tp==='tchau'&&t<1.8)rot=Math.sin(t*11)*.13;
  if(tp==='medo'&&t<3){p.medo=1;sx*=1+Math.sin(t*50)*.03;}
  if(tp==='voa'&&!a.anda&&t<6||tp==='voa'&&t<6){y=-Math.sin(Math.min(1,t/.8)*1.57)*Math.min(1,(6-t)/.8)*230+Math.sin(t*4)*14;rot=.12*a.f;}
  if(a.nasce!==undefined&&agora-a.nasce<.35){var n=(agora-a.nasce)/.35;sx*=n;sy=n;}
  if(tp==='dorme'&&rot){p.blink=1;}
  c.fillStyle='rgba(40,25,60,.2)';c.beginPath();c.ellipse(a.dx,a.dy,92*s,20*s,0,0,7);c.fill();
  if(id===sel&&!limpo){c.strokeStyle='#ffd23f';c.lineWidth=6;c.beginPath();c.ellipse(a.dx,a.dy,110*s,27*s,0,0,7);c.stroke();}
  c.save();c.translate(a.dx,a.dy+y*s-(Math.abs(rot)>1?30*s:0));c.rotate(rot);c.scale(s*sx,s*sy);a.h=corpo(c,a.c,p)*s;c.restore();a.topo=a.dy+y*s-(Math.abs(rot)>1?120*s:a.h);
  if(tp==='dorme'&&rot>1){emoji(c,'💤',a.dx+a.h*.45,a.dy-150*s-Math.sin(agora*2)*10,54*s);}
  if(a.emI!==undefined&&agora-a.emI<4){var e=Math.min(1,(agora-a.emI)*5);emoji(c,a.em[0],a.dx+(fal?a.h*.42:0),a.topo-14+Math.sin(agora*5)*5,92*e*Math.max(.8,s));}
}
function nomeDe(c,a){var s=prof(a.dy)*a.s;
  if(a.n){c.font='700 25px Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=7;c.lineJoin='round';c.strokeStyle='#fff';c.fillStyle='#4a3b5c';var ny=Math.min(886,a.dy+30*s+8);c.strokeText(a.n,a.dx,ny);c.fillText(a.n,a.dx,ny);}
}
function quebra(c,t,w){var l=[],u='';t.split(' ').forEach(function(p){while(c.measureText(p).width>w&&p.length>4){var k=p.length;while(k>3&&c.measureText(p.slice(0,k)).width>w)k--;if(u){l.push(u);u='';}l.push(p.slice(0,k));p=p.slice(k);}var q=u?u+' '+p:p;if(c.measureText(q).width>w&&u){l.push(u);u=p;}else u=q;});if(u)l.push(u);return l;}
function balao(c,a,cx,cy,vw){
  if(a.falaI===undefined||!a.fala||agora-a.falaI>dur(a.fala[0]))return;var fs=Math.max(32,Math.min(46,19/cam.k));c.font='600 '+fs+'px Fredoka,sans-serif';
  var l=quebra(c,a.fala[0],Math.min(480,vw-90)),w=0;l.forEach(function(q){w=Math.max(w,c.measureText(q).width);});w+=46;var h=l.length*fs*1.16+34,x=Math.max(cx+w/2+12,Math.min(cx+vw-w/2-12,a.dx)),y=Math.max(cy+70/cam.k+h,a.topo-30);
  var e=Math.min(1,(agora-a.falaI)*6),bx=Math.max(x-w/2+34,Math.min(x+w/2-34,a.dx));c.save();c.translate(bx,y);c.scale(e,e);c.translate(-bx,-y);c.fillStyle='#fff';c.strokeStyle='#4a3b5c';c.lineWidth=5;c.lineJoin='round';
  c.beginPath();c.roundRect(x-w/2,y-h,w,h,26);c.fill();c.stroke();c.beginPath();c.moveTo(bx-17,y-3);c.lineTo(bx+2,y+26);c.lineTo(bx+17,y-3);c.fill();c.beginPath();c.moveTo(bx-17,y);c.lineTo(bx+2,y+26);c.lineTo(bx+17,y);c.stroke();
  c.fillStyle='#4a3b5c';c.textAlign='center';c.textBaseline='middle';l.forEach(function(q,i){c.fillText(q,x,y-h+17+fs*.6+i*fs*1.16);});c.restore();
}
function narrador(c,x,cy,vw,limpo){var fs=Math.max(36,Math.min(52,21/cam.k));c.font='800 '+fs+'px "Baloo 2",Fredoka,sans-serif';var l=quebra(c,narr.t,Math.min(1000,vw-90)),w=0;l.forEach(function(q){w=Math.max(w,c.measureText(q).width);});w+=54;var h=l.length*fs*1.15+26,y=cy+(limpo?30:70/cam.k);
  c.fillStyle='#ffd23f';c.strokeStyle='#4a3b5c';c.lineWidth=5;c.beginPath();c.roundRect(x-w/2,y,w,h,20);c.fill();c.stroke();c.fillStyle='#4a3b5c';c.textAlign='center';c.textBaseline='middle';l.forEach(function(q,i){c.fillText(q,x,y+15+fs*.58+i*fs*1.15);});}

/* ---------- dedo e mouse ---------- */
var arr=null;
function mundo(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/cam.k+cam.x-W/cam.k/2,(e.clientY-r.top)/cam.k+cam.y];}
function acha(p){var l=[];Object.keys(S.a).forEach(function(i){var a=S.a[i],w=Math.max(60,(a.h||200)*.33);if(meu(i)&&Math.abs(p[0]-a.dx)<w&&p[1]>a.topo-10&&p[1]<a.dy+30)l.push([a.dy,i,0]);});
  Object.keys(S.o).forEach(function(i){var o=S.o[i],w=Math.max(38,(o.w||80)*.55);if(Math.abs(p[0]-o.dx)<w&&p[1]>o.dy-Math.max(70,o.h||80)-8&&p[1]<o.dy+18)l.push([o.dy,i,1]);});
  l.sort(function(a,b){return b[0]-a[0];});return l[0];}
cv.onpointerdown=function(e){if(arr)return;e.preventDefault();fecha();var p=mundo(e),q=acha(p);try{cv.setPointerCapture(e.pointerId);}catch(_){}
  var r=cv.getBoundingClientRect();arr={pid:e.pointerId,id:q&&q[1],obj:q&&q[2],cx:e.clientX,cy:e.clientY,x0:e.clientX,y0:e.clientY,r:r,p0:p,mov:false,cam0:cam.x};
  if(q){var t=q[2]?S.o[q[1]]:S.a[q[1]];arr.ox=t.dx-p[0];arr.oy=t.dy-p[1];if(!q[2])sel=q[1];}};
cv.onpointermove=function(e){if(!arr||e.pointerId!==arr.pid)return;arr.cx=e.clientX;arr.cy=e.clientY;if(Math.hypot(arr.cx-arr.x0,arr.cy-arr.y0)>9)arr.mov=true;};
function arrasta(dt){
  if(!arr.mov)return;var px=arr.cx-arr.r.left,vw=W/cam.k;
  if(!arr.id){cam.x=arr.cam0-(arr.cx-arr.x0)/cam.k;return;}
  if(px<50)cam.x-=600*dt;if(px>W-50)cam.x+=600*dt;cam.x=Math.max(vw/2,Math.min(1600-vw/2,cam.x));
  var p=mundo({clientX:arr.cx,clientY:arr.cy}),t=arr.obj?S.o[arr.id]:S.a[arr.id];if(!t){arr=null;return;}
  var x=Math.max(20,Math.min(1580,p[0]+arr.ox)),y=Math.max(arr.obj?90:520,Math.min(arr.obj?890:868,p[1]+arr.oy));
  if(!arr.obj&&Math.abs(x-t.dx)>3){t.f=x<t.dx?-1:1;}if(!arr.obj&&(Math.abs(x-t.dx)>1||Math.abs(y-t.dy)>1)){t.anda=1;t.v+=dt*13;}else if(!arr.obj)t.anda=0;
  t.x=t.dx=x;t.y=t.dy=y;t.toca=agora;
  if(arr.obj)arr.lixo=arr.cy-arr.r.top<Math.min(190,H*.3)&&Math.abs(px-W/2)<62&&arr.cy-arr.r.top>50;
  if(agora-(arr.env||0)>.25){arr.env=agora;manda();}
}
function manda(){var t=arr.obj?S.o[arr.id]:S.a[arr.id];if(t)op(arr.obj?{k:'o',i:arr.id,x:t.x,y:t.y}:{k:'a',i:arr.id,x:t.x,y:t.y,f:t.f});}
cv.onpointerup=cv.onpointercancel=function(e){if(!arr||e.pointerId!==arr.pid)return;var q=arr;
  if(q.id){var t=q.obj?S.o[q.id]:S.a[q.id];if(t){
      if(q.mov){if(q.obj&&q.lixo){delete S.o[q.id];tomb[q.id]=agora;op({k:'o-',i:q.id});som('cai');}else manda();}
      else if(q.obj){t.s=t.s<1.4?1.6:t.s<2?2.4:t.s<3?.6:1;t.toca=agora;op({k:'o',i:q.id,s:t.s});som('pop');}
      else faz('pula');}}
  else if(!q.mov&&S.a[sel]){var p=mundo(e),a=S.a[sel];muda(sel,{x:Math.max(30,Math.min(1570,p[0])),y:Math.max(615,Math.min(865,p[1]))});a.semvira=0;}
  arr=null;};
var tec={},tE=0;
addEventListener('keydown',function(e){if(/INPUT/.test(e.target.tagName)||!emJogo||!$('ed').hidden||!$('escolha').hidden)return;tec[e.key]=1;if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)faz('pula');}if(/^Arrow/.test(e.key))e.preventDefault();});
addEventListener('keyup',function(e){delete tec[e.key];});addEventListener('blur',function(){tec={};});
function teclado(dt){var a=S.a[sel];if(!a||arr)return;var x=(tec.ArrowRight||tec.d?1:0)-(tec.ArrowLeft||tec.a?1:0),y=(tec.ArrowDown||tec.s?1:0)-(tec.ArrowUp||tec.w?1:0);if(!x&&!y)return;
  a.x=Math.max(30,Math.min(1570,a.dx+x*22));a.y=Math.max(615,Math.min(865,a.dy+y*16));if(agora-tE>.2){tE=agora;}op({k:'a',i:sel,x:a.x,y:a.y});}

/* ---------- folhas de botões ---------- */
function fecha(){$('folha').hidden=true;$('folha').style.zIndex='';if(document.activeElement&&document.activeElement.tagName==='INPUT')document.activeElement.blur();}
$('fX').onclick=fecha;
function abre(t){$('fT').textContent=t;$('fC').textContent='';$('folha').hidden=false;$('folha').scrollTop=0;return $('fC');}
function el(t,cl,tx,pai,fn){var e=document.createElement(t);if(cl)e.className=cl;if(tx)e.textContent=tx;if(pai)pai.appendChild(e);if(fn)e.onclick=fn;return e;}
function precisa(){if(S.a[sel])return true;escolher();return false;}
$('bFala').onclick=function(){if(!precisa())return;var f=abre('O que '+(S.a[sel].n||'seu personagem')+' vai falar?');
  FRASES.forEach(function(g){el('h3','',g[0],f);var p=el('div','frases','',f);g[2].forEach(function(t,i){el('button','',t,p,function(){(g[1]===100?narra:fala)(g[1]+i);fecha();});});});};
$('bCara').onclick=function(){if(!precisa())return;var f=el('div','gr','',abre('Como ele está?'));['😀','😂','😍','😢','😡','😱','😴','🤔','😎','🤢','🥳','😳','❤️','💔','❓','❗','💡','⭐','🎵','💨'].forEach(function(e){el('button','',e,f,function(){carinha(e);fecha();});});};
$('bAcao').onclick=function(){if(!precisa())return;var f=el('div','gr rot','',abre('O que ele vai fazer?'));[['🦘','Pular','pula'],['💃','Dançar','danca'],['🌀','Girar','gira'],['👋','Dar tchau','tchau'],['🦸','Voar','voa'],['🙈','Ter medo','medo'],['🤕','Cair','cai'],['💤','Dormir','dorme'],['↔️','Virar','vira'],['🔼','Crescer','maior'],['🔽','Encolher','menor']].forEach(function(q){var b=el('button','',q[0],f,function(){faz(q[2]);if(q[2]!=='maior'&&q[2]!=='menor')fecha();});el('span','',q[1],b);});};
function poeObj(e){if(Object.keys(S.o).length>=40){avisa('Já tem muita coisa aqui! Arraste alguma para a lixeira.');return;}var id=novoId(),a=S.a[sel],x=Math.max(60,Math.min(1540,(a?a.dx:cam.x)+(a?a.f:1)*(150+Math.random()*60))),y=Math.min(880,(a?a.dy:760)+15);S.o[id]={e:e,x:x,y:y,dx:x,dy:y-60,s:1,toca:agora};op({k:'o+',i:id,e:e,x:x,y:y,s:1});som('pop');}
$('bObj').onclick=function(){var f=abre('Pôr uma coisa na história');el('button','bt r','🎨 Desenhar uma coisa',f,function(){fecha();Folha.abre(true,function(u){sobe(u).then(poeObj).catch(falhou);});});
  var d=el('div','gr','',f);['🎂','🎁','🎈','⚽','🍕','🍎','🥕','🍪','🐶','🐱','🐰','🐔','🐸','🦄','🦋','🐝','🚗','🚲','🚀','⛵','🏠','🏰','🌳','🌻','🔥','⛄','☂️','🌈','🌙','⭐','👑','🪄','🗝️','💎','📦','🎸','📚','🛏️','🪑','👻'].forEach(function(e){el('button','',e,d,function(){poeObj(e);fecha();});});
  el('p','','Toque numa coisa para mudar o tamanho. Arraste para mover ou para jogar na lixeira.',f);};
$('bMais').onclick=function(){var f=abre('Seus personagens'),l=meus();var d=el('div','turma','',f);
  l.forEach(function(id){var w=el('div','p','',d),b=el('button','','',w,function(){sel=id;fecha();});retrato(S.a[id].c,b,null,S.a[id].r);el('span','',(id===sel?'⭐ ':'')+(S.a[id].n||'Sem nome'),b);
    var x=el('button','del','✕',w,function(){delete S.a[id];tomb[id]=agora;op({k:'a-',i:id});if(sel===id)sel=meus()[0]||null;$('bMais').onclick();});x.setAttribute('aria-label','Tirar '+S.a[id].n);});
  el('button','bt v',l.length<max()?'➕ Pôr mais um personagem':'Já tem '+max()+' personagens',f,function(){fecha();escolher();}).disabled=l.length>=max();
  if(rede)el('p','','Na sala: '+Object.keys(S.j).map(function(k){return S.j[k];}).join(', '),f);};
function max(){return rede?4:8;}
$('bCena').onclick=function(){var f=el('div','gr rot','',abre('Para onde a turma vai?'));Object.keys(Cenas.lista).forEach(function(k){var q=Cenas.lista[k],b=el('button','',q.i,f,function(){S.cena=k;cenT=agora;op({k:'cena',c:k});fecha();rotulo();som('danca');});el('span','',q.n,b);});};
function rotulo(){$('bFan').textContent=innerWidth>560?'🎭 Fantasia':'🎭';$('bCena').textContent=Cenas.lista[S.cena].i+(innerWidth>(seg?480:360)?' Lugar':'');}
$('bFoto').onclick=function(){var k=document.createElement('canvas');k.width=1600;k.height=900;var s=sel,v=cam.k;cam.k=.6;desenha(k.getContext('2d'),1,0,0,1600,900,true);cam.k=v;som('pop');
  k.toBlob(function(b){var f=new File([b],'historinha-quitanda.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){navigator.share({files:[f]}).catch(function(){});return;}
    var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();avisa('Foto guardada!');});};

/* ---------- fantasias secretas: dependem do apelido (só o resumo dele fica aqui) ---------- */
var seg='',SEG={'0eeed01dadad1bed78c595907eb5b481045923fcd0b0f89d89117140143d35a1':'g','c723012b245e8ac57ac67e62506f445fa01788c914977b6be6dd7fd6510e0cd3':'r','dd292758a87077a23e780e5d7741969db90fad34ddfa86559f02346c2214596f':'h','d4135fa3647fe990f236a4823811761f4d1cbc81cdec57e41937b8a640ed3c47':'p'};
function segredo(n){seg='';try{n=n.trim().toLowerCase().replace(/[áàã]/g,'a').replace(/[éê]/g,'e').replace(/ó/g,'o');
  crypto.subtle.digest('SHA-256',new TextEncoder().encode('fora:'+n)).then(function(b){seg=SEG[[].map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2);}).join('')]||'';$('bFan').hidden=!seg;if(emJogo)rotulo();});}catch(e){}$('bFan').hidden=true;}
/* mostra o personagem com e sem fantasia e deixa escolher */
function provador(ch,fn){var l=seg==='h'?Object.keys(Fantasias.herois):seg==='p'?['p','m']:[seg],f=abre(seg==='h'?'Quer uma fantasia de super-herói?':'Quer usar a fantasia?'),d=el('div','turma','',f);
  [''].concat(l).forEach(function(k){var w=el('div','p','',d),b=el('button','','',w,function(){$('folha').style.zIndex='';fecha();fn(k);});retrato(ch,b,null,k);el('span','',k?(seg==='h'?'':'Fantasia de ')+Fantasias.nome(k):'Sem fantasia',b);});}
$('bFan').onclick=function(){if(!precisa())return;provador(S.a[sel].c,function(k){if(!S.a[sel])return;muda(sel,{r:k});S.a[sel].nasce=agora;som('danca');});};

/* ---------- escolher personagem ---------- */
function retrato(ch,pai,src,rp){if(src){var i=el('img','','',pai);i.src=src;i.alt='';return;}var k=el('canvas','','',pai);k.width=230;k.height=250;var c=k.getContext('2d');
  (function pinta(){var im=imgs[ch];if(im&&!im.complete){setTimeout(pinta,120);return;}c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,230,250);c.translate(115,244);var z=rp?.47:.57;c.scale(z,z);corpo(c,ch,{t:0,leg:0,r:rp});})();}
function usados(){var u={};Object.keys(S.a).forEach(function(i){u[S.a[i].c]=1;});return u;}
function escolher(){
  var u=usados(),t=$('turma');t.textContent='';fecha();
  TURMA.forEach(function(q){var w=el('div','p'+(u[q.id]?' oc':''),'',t),b=el('button','','',w,function(){if(usados()[q.id]){avisa(q.nome+' já está na história!');return;}entraCom(q.id,q.nome);});retrato(q.id,b);el('span','',q.nome.replace('Prefeito ',''),b);});
  meusDes();$('escolha').hidden=false;$('escolha').scrollTop=0;
}
function meusDes(){var l=le('quitanda_meus',[]),m=$('meus');m.textContent='';$('meusB').hidden=!l.length;
  l.forEach(function(q,i){var w=el('div','p','',m),b=el('button','','',w,function(){usaDes(q.d,q.n);});retrato(null,b,q.d);el('span','',q.n,b);
    var x=el('button','del','✕',w,function(){if(x.dataset.s){l.splice(i,1);guarda('quitanda_meus',l);meusDes();}else{x.dataset.s=1;x.textContent='?';avisa('Toque de novo para apagar o desenho.');}});x.setAttribute('aria-label','Apagar '+q.n);});}
function entraCom(ch,nome,src){if(seg&&meus().length<max()){provador(ch,function(k){entra(ch,nome,src,k);});$('folha').style.zIndex=12;}else entra(ch,nome,src,'');}
function entra(ch,nome,src,rp){if(meus().length>=max()){avisa('Já tem '+max()+' personagens seus na história!');return;}if(src&&!imgs[ch])carrega(ch,src);poeAtor(ch,nome,src,rp);$('escolha').hidden=true;$('inicio').hidden=true;emJogo=true;tam();cam.x=S.a[sel].x;rotulo();som('danca');}
function usaDes(d,n){sobe(d).then(function(ch){entraCom(ch,n,d);}).catch(falhou);}
function falhou(){avisa('Não consegui enviar o desenho. Tente de novo.');}
$('eDes').onclick=function(){Folha.abre(false,function(u){
  var f=abre('Como ele se chama?');$('folha').style.zIndex=12;var im=el('img','','',f);im.src=u;im.alt='';im.style.cssText='display:block;height:130px;margin:0 auto 12px';
  var i=el('input','cx','',f);i.maxLength=16;i.placeholder='Nome do personagem';i.autocomplete='off';i.setAttribute('aria-label','Nome do personagem');i.style.marginBottom='12px';
  function vai(){var n=i.value.trim()||'Sem Nome',l=le('quitanda_meus',[]);l.unshift({n:n,d:u});while(l.length>12)l.pop();while(!guarda('quitanda_meus',l)&&l.length>1)l.pop();$('folha').style.zIndex='';fecha();usaDes(u,n);}
  i.onkeydown=function(e){if(e.key==='Enter')vai();};el('button','bt v','Entrar na Turma da Quitanda!',f,vai);});};
$('eVolta').onclick=function(){if(emJogo&&Object.keys(S.a).length)$('escolha').hidden=true;else sair();};

/* ---------- online ---------- */
function posta(o){var f=new URLSearchParams();if(rede&&!o.semsala){o.sala=rede.sala;o.id=rede.id;o.tok=rede.tok;}Object.keys(o).forEach(function(k){if(k!=='semsala')f.append(k,o[k]);});
  var ab=new AbortController(),t=setTimeout(function(){ab.abort();},12000);return fetch('quitanda.php',{method:'POST',body:f,signal:ab.signal}).then(function(r){return r.json();}).finally(function(){clearTimeout(t);});}
function sobe(u){if(!rede){var ch='dL'+(ndx++);carrega(ch,u);return Promise.resolve(ch);}
  if(rede.enviados[u])return Promise.resolve(rede.enviados[u]);var r0=rede;
  return posta({acao:'img',d:u}).then(function(r){if(!r.ok)throw 0;var ch='d'+r.n;r0.enviados[u]=ch;carrega(ch,u);return ch;});}
function apelido(){var n=$('nome').value.trim();guarda('quitanda_nome',n);segredo(n);return n||'Amigo';}
function entrar(cod){cod=cod.toUpperCase().replace(/[^A-Z0-9]/g,'');if(cod.length!==6){avisa('O código tem 6 letras e números.');return;}
  ocupa(true);posta({acao:'entrar',sala:cod,nome:apelido(),semsala:1}).then(function(r){ocupa(false);if(!r.ok){avisa(r.erro==='cheia'?'Essa sala já está cheia (8 pessoas).':r.erro==='sala'?'Não achei essa sala. Confira o código.':'Não deu para entrar.');return;}
    zera();rede={sala:cod,id:r.id,tok:r.tok,enviados:{}};$('bSala').hidden=false;$('bSala').textContent='👥 '+cod;escolher();$('inicio').hidden=true;laco(rede);}).catch(semNet);}
function semNet(){ocupa(false);avisa('Sem conexão com a sala. Dá para brincar sozinho!');}
function ocupa(b){$('iCriar').disabled=$('iEntrar').disabled=b;}
$('iCriar').onclick=function(){ocupa(true);posta({acao:'criar',semsala:1}).then(function(r){if(!r.ok)throw 0;convite=true;entrar(r.sala);}).catch(semNet);};
var convite=false;
$('iEntrar').onclick=function(){entrar($('iCod').value);};$('iCod').onkeydown=function(e){if(e.key==='Enter')entrar(this.value);};
$('iSo').onclick=function(){apelido();zera();$('inicio').hidden=true;escolher();};
$('bSala').onclick=function(){var f=abre('Chame os amigos'),u=location.origin+location.pathname+'?sala='+rede.sala;el('div','cod',rede.sala,f);el('p','sub','Eles abrem o jogo e digitam esse código. Cabem 8 pessoas.',f);
  el('button','bt v','Mandar o convite',f,function(){var t='Vem brincar de historinha na Turma da Quitanda! Código: '+rede.sala;if(navigator.share)navigator.share({text:t,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t+' '+u).then(function(){avisa('Convite copiado!');}).catch(function(){avisa(u);});else avisa(u);});
  el('p','','Na sala: '+Object.keys(S.j).map(function(k){return S.j[k];}).join(', '),f);};
function laco(r0){if(rede!==r0)return;var lote=fila.splice(0,60);
  posta({acao:'troca',ops:JSON.stringify(lote)}).then(function(r){if(rede!==r0)return;r0.erros=0;if(!r.ok){if(r.erro==='fora'){volta(r0);return;}fimSala();return;}recebe(r);proximo(r0,document.hidden?4000:350);})
  .catch(function(){if(rede!==r0)return;fila=lote.concat(fila).slice(-200);r0.erros=(r0.erros||0)+1;if(r0.erros===3)avisa('A internet está fraquinha. Tentando voltar...');proximo(r0,1500);});}
function proximo(r0,ms){clearTimeout(r0.tm);r0.tm=setTimeout(function(){laco(r0);},ms);}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&rede&&rede.tm)proximo(rede,50);});
/* o celular dormiu e a sala tirou a gente: entra de novo e repõe os personagens */
function volta(r0){posta({acao:'entrar',sala:r0.sala,nome:apelido(),semsala:1}).then(function(r){if(rede!==r0)return;if(!r.ok){fimSala();return;}
    var v=meus().map(function(i){return S.a[i];}),q=S.a[sel];meus().forEach(function(i){delete S.a[i];});fila=[];r0.id=r.id;r0.tok=r.tok;sel=null;
    v.forEach(function(a){var i=poeAtor(a.c,a.n,a.src,a.r||'');var b=S.a[i];b.x=b.dx=a.x;b.y=b.dy=a.y;b.s=a.s;b.f=a.f;op({k:'a',i:i,x:a.x,y:a.y,s:a.s,f:a.f});if(a===q)q=i;});if(typeof q==='string')sel=q;laco(r0);}).catch(function(){proximo(r0,2000);});}
function fimSala(){avisa('Essa sala acabou.');sair();}
function recebe(r){
  if(r.cena!==S.cena&&agora-cenT>2.5){S.cena=r.cena;rotulo();fecha();som('danca');}S.j=r.j;
  if(r.nar&&r.nar.n!==narN){var tn=frase(r.nar.t);if(rede.viu&&tn)narr={t:tn,i:agora};narN=r.nar.n;}
  (r.nao||[]).forEach(function(i){if(S.a[i]&&meu(i)){avisa((S.a[i].n||'Esse')+' já foi escolhido por um amigo!');delete S.a[i];if(sel===i)sel=meus()[0]||null;if(!sel)escolher();}else delete S.o[i];});
  Object.keys(S.a).forEach(function(i){if(!meu(i)&&!r.a[i])delete S.a[i];});
  Object.keys(r.a).forEach(function(i){if(meu(i))return;var b=r.a[i],a=S.a[i];
    if(!a){a=S.a[i]=Object.assign({},b,{dx:b.x,dy:b.y,v:0,nasce:agora});a.falaN=b.fala&&b.fala[1];a.emN=b.em&&b.em[1];a.acN=b.ac&&b.ac[1];if(b.ac&&b.ac[0]==='dorme')a.acI=agora;if(!$('escolha').hidden)escolherAtualiza();return;}
    a.x=b.x;a.y=b.y;a.s=b.s;a.r=b.r;if(Math.abs(a.x-a.dx)<8)a.f=b.f;
    if(b.fala&&b.fala[1]!==a.falaN){a.falaN=b.fala[1];var tf=frase(b.fala[0]);if(tf){a.fala=[tf,a.falaN];a.falaI=agora;som('fala');}}
    if(b.em&&b.em[1]!==a.emN){a.em=b.em;a.emN=b.em[1];a.emI=agora;}
    if(b.ac&&b.ac[1]!==a.acN){a.ac=b.ac;a.acN=b.ac[1];a.acI=agora;som(b.ac[0]);}});
  Object.keys(S.o).forEach(function(i){if(!r.o[i]&&!(agora-(S.o[i].toca||-9)<4))delete S.o[i];});
  Object.keys(r.o).forEach(function(i){if(tomb[i]!==undefined&&agora-tomb[i]<8)return;var b=r.o[i],o=S.o[i];if(!o){S.o[i]=Object.assign({},b,{dx:b.x,dy:b.y});return;}if(agora-(o.toca||-9)<1.6||(arr&&arr.id===i))return;o.x=b.x;o.y=b.y;o.s=b.s;});
  rede.viu=true;if(convite&&emJogo&&$('escolha').hidden){convite=false;$('bSala').onclick();}
}
function escolherAtualiza(){var y=$('escolha').scrollTop;escolher();$('escolha').scrollTop=y;}
function zera(){S={cena:'vila',a:{},o:{},j:{}};fila=[];sel=null;tomb={};narr=null;narN=0;emJogo=false;arr=null;Object.keys(imgs).forEach(function(k){if(k[0]==='d')delete imgs[k];});$('bSala').hidden=true;}
function sair(){if(rede){posta({acao:'sair'}).catch(function(){});clearTimeout(rede.tm);rede=null;}convite=false;zera();fecha();$('escolha').hidden=true;$('ed').hidden=true;$('inicio').hidden=false;}
var sT=0;$('bSair').onclick=function(){if(agora-sT<3){sT=0;sair();}else{sT=agora;avisa('Toque de novo para sair da história.');}};

/* ---------- capa ---------- */
function capa(){var c=$('capa').getContext('2d');c.clearRect(0,0,920,430);
  [['kiko','brocolia','abacaxixo','vivi','potata','laranjito','bia'],['lola','coquinho','tomatoinho','coqui','superovo','limo','mila']].forEach(function(l,f){l.forEach(function(k,i){var ch='t'+k;if(!imagem(ch))return;c.save();c.translate(72+i*129,f?424:236);c.scale(f?.56:.55,f?.56:.55);corpo(c,ch,{t:0,leg:0});c.restore();});});}
capa();TURMA.forEach(function(q){imgs[q.id].addEventListener('load',capa);});if(document.fonts)document.fonts.ready.then(function(){Cenas.limpa();});
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 40px "Baloo 2"'),document.fonts.load('600 30px Fredoka')]).then(function(){Cenas.limpa();}).catch(function(){});
$('nome').value=le('quitanda_nome','')||'';if(Q.get('sala'))$('iCod').value=Q.get('sala').slice(0,6).toUpperCase();
tam();requestAnimationFrame(quadro);
window.__q={S:function(){return S;},sel:function(){return sel;},rede:function(){return rede;}};
})();
