/* barata.js — "A Barata Voadora". Quem cria a sala manda na barata; cada um manda no próprio boneco.
   Personagens: 0 Lola (foge), 1 Coqui (assiste e dá a chinelada), 2 a 4 galinhas da Lola (fogem). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},D=Des,TAU=Math.PI*2,som=Som,cv=$('cv'),X=cv.getContext('2d'),W=D.W,H=D.H;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,NP=['Lola','Coqui','Galinha 1','Galinha 2','Galinha 3'],CQ={x:1180,y:300};
function rnd(a,b){return a+Math.random()*(b-a);}function lim(v,a,b){return v<a?a:v>b?b:v;}function sorte(l){return l[Math.random()*l.length|0];}function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}function r0(v){return Math.round(v);}function r2(v){return Math.round(v*100)/100;}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
var VW,VH,PR,tela='menu',modo='',J=null,eu=null,T=0,fundo=[null,null];
function mede(){VW=innerWidth;VH=innerHeight;PR=Math.min(devicePixelRatio||1,2);cv.width=VW*PR;cv.height=VH*PR;}addEventListener('resize',mede);mede();
function bg(la){var i=la?1:0;if(!fundo[i])fundo[i]=D.fundo(la);return fundo[i];}

/* ================= JOGO (só quem manda roda) ================= */
var evN=0,idN=1;
function Jog(id,c,nome,bot){var f=c!==1;return{id:id,c:c,n:nome,bot:bot?1:0,x:f?560+c*90:CQ.x,y:f?760:CQ.y,fl:0,an:0,h:0,st:'ok',ds:0,ba:0,sa:0,le:0,ua:0,inv:3,ouvi:performance.now(),ep:0};}
function novoJogo(js,la){var ps={};js.forEach(function(j){ps[j.id]=j;});if(!js.some(function(j){return j.c===1;}))ps.q=Jog('q',1,'',1);var n2=0;for(var k in ps)if(ps[k].c===1){ps[k].x=CQ.x-(n2++?170:0);}
  J={g:(Math.random()*1e6|0)+1,la:la?1:0,t:0,dur:la?80:66,f:'jogo',ft:0,sl:-1,v:0,ps:ps,bs:[],go:[],bb:[],ov:[],it:[],hn:null,ev:[],ms:2.5,mi:6,co:5};
  barataNova(la?1.75:1.15);if(la){J.go.push({x:140,y:385,r:20,t:999,k:0,pv:1});J.hn={x:950,y:800,fl:0,an:1,st:0,t:rnd(5,7)};}}
function barataNova(s){J.bs.push({id:idN++,x:J.bs.length%2?1480:20,y:260,z:150,st:'voa',t:rnd(2.5,3.5),s:s,rot:0,a:rnd(0,6)});}
function ev(){J.ev.push([++evN].concat([].slice.call(arguments)));if(J.ev.length>14)J.ev.shift();}
function foge(){var l=[];for(var k in J.ps)if(J.ps[k].c!==1)l.push(J.ps[k]);return l;}
function suja(p,v){if(p.st!=='ok'||J.f!=='jogo')return;p.h=lim(p.h+v,0,100);if(p.h>=100){p.st='des';p.ds=7;p.ba=0;ev('desmaia',p.id);J.bs.forEach(function(b){if(b.al===p.id&&b.st==='cabeca'){b.st='voa';b.t=2;}});}}
function pingo(x,y,r,t,k){x=lim(x,40,W-40);y=lim(y,235,H-30);J.go.push({x:x,y:y,r:r,t:t,k:k||0});var n=J.go.length,mx=J.la?17:10;if(n>mx)J.go.splice(J.go[0].pv?1:0,1);}
function vomita(b){var n=J.la?4:2,a=rnd(0,6);pingo(b.x,b.y,J.la?74:52,J.la?16:11);for(var i=0;i<n;i++)pingo(b.x+Math.cos(a+i*TAU/n)*rnd(90,150),b.y+Math.sin(a+i*TAU/n)*rnd(60,100),rnd(26,42),J.la?13:8);ev('vomito',r0(b.x),r0(b.y));}
function passa(dt){
  J.t+=dt;var vs=foge().filter(function(p){return p.st==='ok';}),f=J.t/J.dur,la=J.la,i,k,p;
  if(J.f==='final')return final(dt);if(J.f==='perdeu'){J.ft+=dt;if(J.ft>3)J.f='fim';return;}if(J.f!=='jogo')return;
  for(k in J.ps){p=J.ps[k];p.inv-=dt;if(p.bot)robo(p,dt);if(p.c===1)continue;if(p.st==='des'){p.ds-=dt;if(p.ds<=0){p.st='ok';p.h=45;p.inv=2.5;ev('acorda',p.id);}continue;}
    p.h=Math.max(0,p.h-dt*(la?1.5:1.3));p.le=0;J.go.forEach(function(g){var e=Math.hypot((p.x-g.x)/1.15,(p.y-g.y)/.62);if(e<g.r+6){p.le=1;}});if(p.le)suja(p,dt*(la?5.5:5));if(p.ba)suja(p,dt*(la?8:9));
    for(i=J.it.length-1;i>=0;i--)if(dist(p,J.it[i])<52){J.it.splice(i,1);p.h=Math.max(0,p.h-35);ev('sabao',p.id);}}
  if(!vs.length&&foge().every(function(p){return p.st==='des';})){J.f='perdeu';J.ft=0;ev('perdeu');return;}
  J.go.forEach(function(g){g.t-=dt;if(g.pv)g.r=lim(20+(J.t-10)*6,20,270);});J.go=J.go.filter(function(g){return g.t>0;});
  /* sabonete */J.ms-=dt;if(J.ms<=0){J.ms=la?6.5:8;if(J.it.length<2)J.it.push(chao());}
  /* mais baratas no Modo Laura */if(la&&J.bs.length<3&&J.t>J.dur*(J.bs.length===1?.22:.5)){barataNova(.95);ev('mais');}
  J.bs.forEach(function(b){umaBarata(b,dt,vs,f);});
  /* ovos e baratinhas */J.ov=J.ov.filter(function(o){o.t-=dt;if(o.t>0)return true;ev('choca',r0(o.x),r0(o.y));for(var i=0;i<(la?7:5);i++)J.bb.push({id:idN++,x:o.x+rnd(-20,20),y:o.y+rnd(-14,14),a:rnd(0,6),t:rnd(8,12)});return false;});if(J.bb.length>24)J.bb.splice(0,J.bb.length-24);
  J.bb=J.bb.filter(function(b){b.t-=dt;var q=null,m=1e9;vs.forEach(function(p){var e=dist(b,p);if(e<m){m=e;q=p;}});if(q){var a=Math.atan2(q.y-b.y,q.x-b.x)+Math.sin(J.t*5+b.id)*.9;b.a=a;b.x+=Math.cos(a)*(la?118:96)*dt;b.y+=Math.sin(a)*(la?118:96)*dt;fora(b,10);if(m<30){suja(q,la?5:3.5);ev('croc',r0(b.x),r0(b.y),q.id);return false;}}return b.t>0;});
  if(J.hn)galinhaEnjoada(J.hn,dt,vs);
  J.co-=dt;if(J.co<=0){J.co=rnd(6,9);for(k in J.ps){p=J.ps[k];if(p.c===1&&p.bot)ev('fala',p.id,r0(Math.random()*99));}}
  if(J.t>=J.dur){J.f='final';J.ft=0;J.bb=[];J.ov=[];J.it=[];foge().forEach(function(p){p.st='ok';p.ba=0;});J.bs=J.bs.slice(0,1);J.bs[0].st='pipoca';ev('final');}
}
function chao(){for(var i=0;i<30;i++){var q={x:rnd(260,W-170),y:rnd(330,H-70)};if(!D.OBST.some(function(o){return Math.hypot((q.x-o[0])/(o[2]+50),(q.y-o[1])/(o[3]+50))<1;}))return q;}return{x:400,y:850};}
function fora(p,r){p.x=lim(p.x,34+r*.4,W-34-r*.4);p.y=lim(p.y,222,H-26);D.OBST.forEach(function(o){if(!o[2])return;var a=o[2]+r,b=o[3]+r*.7,x=(p.x-o[0])/a,y=(p.y-o[1])/b,e=Math.hypot(x,y);if(e<1){if(e<.01){x=1;y=0;e=1;p.x+=a;return;}p.x=o[0]+x/e*a;p.y=o[1]+y/e*b;}});if(Math.hypot((p.x-CQ.x)/95,(p.y-CQ.y)/46)<1){var z=Math.hypot((p.x-CQ.x)/95,(p.y-CQ.y)/46)||1;p.x=CQ.x+(p.x-CQ.x)/z;p.y=CQ.y+(p.y-CQ.y)/z+.1;}}
function umaBarata(b,dt,vs,f){var la=J.la,p,a,e;b.t-=dt;b.a+=dt*2.2;if(!vs.length){b.z+=(150-b.z)*dt*2;return;}
  p=J.ps[b.al];if(!p||p.st!=='ok'){p=sorte(vs);b.al=p.id;}
  if(b.st==='voa'){a=Math.atan2(p.y-b.y+Math.sin(b.a*1.7)*120,p.x-b.x+Math.cos(b.a)*190);var v=(190+f*90)*(la?1.12:1);b.x+=Math.cos(a)*v*dt;b.y+=Math.sin(a)*v*dt*.9;b.z+=(125+Math.sin(b.a*3)*22-b.z)*dt*3;b.rot=a;b.x=lim(b.x,20,W-20);b.y=lim(b.y,215,H-20);if(b.t<=0&&dist(b,p)<430){b.st='mira';b.t=.78-f*.2;ev('mira',p.id);}}
  else if(b.st==='mira'){b.rot=Math.atan2(p.y-b.y,p.x-b.x);if(b.t<=0){b.st='mergulha';b.t=.85;b.vx=Math.cos(b.rot);b.vy=Math.sin(b.rot);b.ve=(500+f*130)*(la?1.08:1);}}
  else if(b.st==='mergulha'){b.x+=b.vx*b.ve*dt;b.y+=b.vy*b.ve*dt;b.z+=(26-b.z)*Math.min(1,dt*7);var m=null;vs.forEach(function(q){if(dist(b,q)<34+20*b.s&&q.inv<=0&&!q.ba)m=q;});if(m&&b.z<80){b.st='cabeca';b.al=m.id;b.t=la?4.8:4.5;m.ba=1;m.sa=0;suja(m,la?9:11);ev('cabeca',m.id);}else if(b.t<=0||b.x<20||b.x>W-20||b.y<212||b.y>H-16){b.x=lim(b.x,30,W-30);b.y=lim(b.y,230,H-30);b.st='pousa';b.t=la?1.2:1.6;b.z=0;b.fz=0;}}
  else if(b.st==='pousa'){b.z=0;if(!b.fz&&b.t<1){b.fz=1;if(f>.3&&Math.random()<(la?.85:.65)){vomita(b);}if(f>.5&&J.ov.length<2&&Math.random()<(la?.6:.45)){J.ov.push({x:b.x,y:b.y,t:3});ev('ovo');}}vs.forEach(function(q){if(dist(b,q)<40&&q.inv<=0)suja(q,dt*30);});if(b.t<=0){b.st='voa';b.t=rnd(1.6,2.8)*(1-f*.35);}}
  else if(b.st==='cabeca'){p=J.ps[b.al];b.x=p.x;b.y=p.y+1;b.z=D.ALT[p.c?'galinha':'lola']-4;b.rot=-.2;if(b.t<=0||p.sa>=(la?9:6)||p.st!=='ok'){if(p.ba)ev('solta',p.id);p.ba=0;p.inv=1.8;b.st='voa';b.t=rnd(2,3);}}
}
/* Modo Laura: a galinha de estimação passa mal */
function galinhaEnjoada(g,dt,vs){g.t-=dt;var p=vs[0];if(g.st===0){if(p){var a=Math.atan2(p.y-g.y,p.x-g.x),e=dist(g,p);g.fl=p.x>g.x?1:0;g.an=e>150?1:0;if(g.an){g.x+=Math.cos(a)*128*dt;g.y+=Math.sin(a)*128*dt;fora(g,24);}}if(g.t<=0){g.st=1;g.t=1.15;g.an=0;ev('enjoo');}}
  else if(g.st===1){if(g.t<=0){g.st=2;g.t=.9;ev('blergh');}}
  else{var d=g.fl?1:-1;vs.forEach(function(q){var x=(q.x-g.x)*d;if(x>0&&x<290&&Math.abs(q.y-g.y)<66)suja(q,dt*42);});if(g.t<=0){for(var i=1;i<4;i++)pingo(g.x+d*i*85,g.y+rnd(-16,16),30+i*10,14,1);g.st=0;g.t=rnd(5,7.5);}}}
function robo(p,dt){if(p.c===1||p.st!=='ok')return;var x=(W/2-p.x)/W*1.1,y=(640-p.y)/H*1.1;J.bs.forEach(function(b){var e=dist(b,p)||1;if(e<360){var k=b.st==='mergulha'?2.2:1;x+=(p.x-b.x)/e*k*(1-e/380);y+=(p.y-b.y)/e*k*(1-e/380);if(b.st==='mergulha'||b.st==='mira'){x+=-(p.y-b.y)/e*1.4;y+=(p.x-b.x)/e*1.4;}}});J.go.concat(J.bb).forEach(function(g){var e=dist(g,p)||1,r=(g.r||10)+70;if(e<r){x+=(p.x-g.x)/e*.9;y+=(p.y-g.y)/e*.9;}});J.it.forEach(function(g){var e=dist(g,p)||1;if(p.h>25){x+=(g.x-p.x)/e*.7;y+=(g.y-p.y)/e*.7;}});if(p.ba){p.sa+=dt*3.4;}
  var l=Math.hypot(x,y);p.an=l>.12?1:0;if(l>.12){var v=255*(p.le?.55:1)*(p.ba?.8:1)*dt;p.x+=x/l*v;p.y+=y/l*v;if(Math.abs(x/l)>.3)p.fl=x>0?1:0;fora(p,22);}}
/* o final: a barata pousa na pipoca da Coqui... */
function humanaCoqui(){for(var k in J.ps)if(J.ps[k].c===1&&!J.ps[k].bot)return J.ps[k];return null;}
var LUG=[[1010,470],[1300,455],[1100,540],[1215,560]];
function final(dt){J.ft+=dt;foge().forEach(function(p,i){var l=LUG[i%4],e=Math.hypot(l[0]-p.x,l[1]-p.y);p.an=e>8?1:0;if(p.an){var v=Math.min(e,Math.max(330,e*1.6)*dt);p.fl=l[0]>p.x?1:0;p.x+=(l[0]-p.x)/e*v;p.y+=(l[1]-p.y)/e*v;}else p.fl=p.x<CQ.x?1:0;});var b=J.bs[0];if(J.sl<0){var tx=CQ.x-78,ty=CQ.y+14,u=lim(J.ft/1.8,0,1);b.x+=(tx-b.x)*Math.min(1,dt*3.2);b.y+=(ty-b.y)*Math.min(1,dt*3.2);b.z+=((u<1?170:92)-b.z)*Math.min(1,dt*3.5);b.rot+=(-.15-b.rot)*dt*3;if(J.ft>2.6){b.x=tx;b.y=ty;b.z=92;}if(!J.a1&&J.ft>2.7){J.a1=1;ev('pipoca');}if(J.ft>(humanaCoqui()?13:5))chinela();}
  else{J.sl+=dt;if(J.sl>6.4){J.f='fim';J.v=1;}}}
function chinela(){if(J.f!=='final'||J.sl>=0||J.ft<3)return;J.sl=0;ev('chinela');}
function faz(p,a){if(a[0]==='sacode'&&p.ba)p.sa++;if(a[0]==='fala'&&p.c===1)ev('fala',p.id,100+lim(a[1]|0,0,2));if(a[0]==='chinela'&&p.c===1)chinela();}

/* ================= REDE ================= */
var seq=0,ac=[],acN=0,velho=0,alvo={},ultF=null;
function foto(){var ps=[],k;for(k in J.ps){var p=J.ps[k];ps.push([p.id,p.c,r0(p.x),r0(p.y),p.fl,p.an,r0(p.h),p.st==='ok'?0:1,p.ba,p.le,p.bot,p.n,p.ep]);}return{n:++seq+Date.now(),g:J.g,la:J.la,t:r2(J.t),dur:J.dur,f:J.f,ft:r2(J.ft),sl:r2(J.sl),v:J.v,ps:ps,bs:J.bs.map(function(b){return[b.id,r0(b.x),r0(b.y),r0(b.z),b.st,r2(b.rot),b.s];}),go:J.go.map(function(g){return[r0(g.x),r0(g.y),r0(g.r),g.k];}),bb:J.bb.map(function(b){return[b.id,r0(b.x),r0(b.y),r2(b.a)];}),ov:J.ov.map(function(o){return[r0(o.x),r0(o.y),r2(o.t)];}),it:J.it.map(function(o){return[r0(o.x),r0(o.y)];}),hn:J.hn?[r0(J.hn.x),r0(J.hn.y),J.hn.fl,J.hn.an,J.hn.st,r2(J.hn.t)]:null,ev:J.ev};}
function junta(l,m,f){var o={};(l||[]).forEach(function(b){o[b.id]=b;});return m.map(function(a){var b=o[a[0]]||{id:a[0]};f(b,a,!o[a[0]]);return b;});}
function aplica(d){if(!J||J.g!==d.g)J={g:d.g,ps:{},bs:[],bb:[]};J.la=d.la;J.t=d.t;J.dur=d.dur;J.f=d.f;J.ft=d.ft;J.sl=d.sl;J.v=d.v;var ps={};d.ps.forEach(function(a){var p=J.ps[a[0]]||{id:a[0],x:a[2],y:a[3]};p.c=a[1];p.ax=a[2];p.ay=a[3];if(!eu||p.id!==eu.id||a[7]||d.f!=='jogo'){p.fl=a[4];p.an=a[5];}p.h=a[6];p.st=a[7]?'des':'ok';p.ba=a[8];p.le=a[9];p.bot=a[10];p.n=a[11];p.ep=a[12];ps[p.id]=p;});J.ps=ps;
  J.bs=junta(J.bs,d.bs,function(b,a,n){b.ax=a[1];b.ay=a[2];b.az=a[3];if(n){b.x=a[1];b.y=a[2];b.z=a[3];}b.st=a[4];b.rot=a[5];b.s=a[6];});J.bb=junta(J.bb,d.bb,function(b,a,n){b.ax=a[1];b.ay=a[2];if(n){b.x=a[1];b.y=a[2];}b.a=a[3];});
  J.go=d.go.map(function(a){return{x:a[0],y:a[1],r:a[2],k:a[3]};});J.ov=d.ov.map(function(a){return{x:a[0],y:a[1],t:a[2]};});J.it=d.it.map(function(a){return{x:a[0],y:a[1]};});if(d.hn){var h=J.hn||{x:d.hn[0],y:d.hn[1]};h.ax=d.hn[0];h.ay=d.hn[1];h.fl=d.hn[2];h.an=d.hn[3];h.st=d.hn[4];h.t=d.hn[5];J.hn=h;}else J.hn=null;J.ev=d.ev;}
function segue(dt){var k=Math.min(1,dt*11),p,i;for(i in J.ps){p=J.ps[i];if(p.id!==eu.id||p.st!=='ok'||J.f==='final'||J.f==='fim'){p.x+=(p.ax-p.x)*k;p.y+=(p.ay-p.y)*k;}}J.bs.concat(J.bb).forEach(function(b){b.x+=(b.ax-b.x)*k;b.y+=(b.ay-b.y)*k;if(b.az!=null)b.z+=(b.az-b.z)*k;});if(J.hn){J.hn.x+=(J.hn.ax-J.hn.x)*k;J.hn.y+=(J.hn.ay-J.hn.y)*k;}}
function lerFoto(d){var novo=!J||J.g!==d.g;if(novo&&d.f==='fim')return;aplica(d);if(novo){if(!J.ps[Sala.id]){J=null;return;}comeca('amigo',J.ps[Sala.id]);}}
function lerAmigo(id,d){var p=J.ps[id];if(!p||p.bot)return;p.ouvi=performance.now();if(d.g!==J.g)return;(d.a||[]).slice(0,10).forEach(function(a){if(Array.isArray(a)&&a[0]>p.ua){p.ua=a[0];faz(p,a.slice(1));}});if(p.c!==1&&p.st==='ok'&&J.f==='jogo'&&isFinite(d.x)&&isFinite(d.y)){p.x=lim(+d.x,20,W-20);p.y=lim(+d.y,210,H-10);p.fl=d.fl?1:0;p.an=d.an?1:0;}}
function age(a){if(!eu||!J)return;if(modo!=='amigo')faz(J.ps[eu.id],a);else{ac.push([++acN].concat(a));if(ac.length>10)ac.shift();}}
function pacote(){return modo==='mestre'?foto():{n:++seq+Date.now(),g:J.g,x:r0(eu.x),y:r0(eu.y),fl:eu.fl,an:eu.an,a:ac};}

/* ================= CICLO ================= */
var ult=0,envT=0,joy=null,tec={},fx=[],bal=[],evV=0,cam={x:750,y:600,s:0},treme=0,tela_=[],zumT=0,inicio=0;
function quadro(t){requestAnimationFrame(quadro);var dt=Math.min(.05,(t-ult)/1000||0);ult=t;T=t/1000;if(document.hidden)return;
  if(tela==='jogo'&&J){if(modo!=='amigo')passa(dt);if(!J)return;anda(dt);if(modo==='amigo')segue(dt);eventos();sons(dt);desenha(dt);hud();
    if(modo==='mestre'){for(var k in J.ps){var p=J.ps[k];if(!p.bot&&p.id!==0&&performance.now()-p.ouvi>14000)vira(p);}}
    if(modo!=='solo'){envT-=dt;if(envT<=0){envT=.066;Sala.envia(pacote());}}if(J.f==='fim')acaba();}
  else if(tela==='menu'||tela==='espera')vitrine(dt);}
function vira(p){p.bot=1;if(p.ba)p.ba=0;ev('saiu',p.id);}
function anda(dt){if(eu.c===1||J.f!=='jogo'){eu.an=0;return;}var p=J.ps[eu.id];if(!p||p.st!=='ok'){if(p){eu.x=p.x;eu.y=p.y;}eu.an=0;return;}var x=(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0),y=(tec.KeyS||tec.ArrowDown?1:0)-(tec.KeyW||tec.ArrowUp?1:0);if(joy){x=joy.dx;y=joy.dy;}var l=Math.hypot(x,y);eu.an=l>.15?1:0;if(l>.15){if(l>1){x/=l;y/=l;}var v=258*(p.le?.52:1)*(p.ba?.8:1)*dt;eu.x+=x*v;eu.y+=y*v;if(Math.abs(x)>.2)eu.fl=x>0?1:0;fora(eu,22);}p.x=eu.x;p.y=eu.y;p.fl=eu.fl;p.an=eu.an;}
var FB=['Que nojo, hein?','Corre, Lola!','Olha a barata!','Eu não saio daqui.','Essa pipoca tá boa!','Ela quer dormir no seu saco!','Travesseiro não mata barata, Lola!','Ela gostou de você!','Hahaha!','Vai, galinha!','Tá ardendo? Ah, é gosma.','Melhor que televisão!','Cuidado com o pé!'],F3=['Corre!','Hahaha!','Eca!'];
function fala(id,s,d){bal=bal.filter(function(b){return b.id!==id;});bal.push({id:id,s:s,t:d||2.4});}
function bolhas(x,y,n,c,v){for(var i=0;i<n;i++)fx.push({x:x,y:y,vx:rnd(-v,v),vy:rnd(-v*1.1,v*.2),r:rnd(4,11),t:rnd(.4,.9),c:sorte(c)});if(fx.length>160)fx.splice(0,fx.length-160);}
var VERDE=['#9dbb2b','#d6ea5a','#7d9a1c'];
function suja_tela(n,c){for(var i=0;i<n;i++)tela_.push({x:rnd(.06,.94),y:rnd(.08,.8),r:rnd(.05,.13),n:rnd(0,99)|0,t:rnd(2.6,4.4),c:c});if(tela_.length>14)tela_.splice(0,tela_.length-14);}
function arroto(v){som.tom('sawtooth',130,58,.55,.3*v);som.chi('lowpass',340,5,.5,.5*v,0,0,120);}
function eventos(){J.ev.forEach(function(e){if(e[0]<=evV)return;evV=e[0];var me=e[2]===eu.id,p=J.ps[e[2]],x=e[2],y=e[3];switch(e[1]){
  case'fala':fala(e[2],e[3]>99?F3[e[3]-100]:FB[e[3]%FB.length]);break;
  case'mira':if(me)som.tom('square',220,520,.3,.1);break;
  case'cabeca':som.viu();som.gosma(.8);if(me){diz('NA CABEÇA! SACODE!');treme=.5;vibra([90,40,90]);if(J.la)suja_tela(2);}else if(p)fala(p.id,'AAAAAH!',1.6);break;
  case'solta':if(me){diz('Ufa!');som.solta();}break;
  case'vomito':arroto(.9);bolhas(x,y,26,VERDE,210);if(J.la)suja_tela(1);break;
  case'ovo':som.gosma(.5);diz('Ela botou um ovo…');break;
  case'choca':som.racha();som.gosma(.7);bolhas(x,y,22,VERDE.concat('#7a3c16'),190);break;
  case'croc':som.chi('highpass',2600,2,.06,.5);som.gosma(.25);bolhas(x,y,8,VERDE,110);if(e[4]===eu.id&&Math.random()<.35)diz('CROC!');break;
  case'sabao':if(me){som.queijo();diz('Limpinha!');}break;
  case'desmaia':som.perdeu();if(me){diz('Você desmaiou de nojo!');vibra(300);}else if(p)fala(p.id,'Bleeergh…',2);break;
  case'acorda':if(me){diz('Acordou! Corre!');som.solta();}break;
  case'mais':diz('CHEGOU OUTRA!');som.viu();break;
  case'enjoo':som.tom('sine',180,90,.9,.3);if(J.hn)fala('hn','Co… co… glub…',1.3);break;
  case'blergh':arroto(1.2);som.gosma(1);fala('hn','BLEEERGH!',1.2);if(eu.c!==1&&J.hn&&Math.hypot(eu.x-J.hn.x,eu.y-J.hn.y)<420)suja_tela(3,1);treme=.3;break;
  case'perdeu':diz('Que nojo!');break;
  case'final':diz('Ela foi na pipoca da Coqui!');tela_=[];break;
  case'pipoca':coqui('Ei. A minha pipoca, NÃO.',3.5);som.pancada(.6);break;
  case'chinela':som.chi('bandpass',900,1,.35,.5,0,0,2600);break;
  case'saiu':diz((p&&p.n||'Alguém')+' saiu');break;}});}
function coqui(s,d){for(var k in J.ps)if(J.ps[k].c===1){fala(J.ps[k].id,s,d);break;}}
var s1=0,s2=0,s3=0;function sons(dt){zumT-=dt;if(zumT<=0){zumT=.1;var v=0,q=0;J.bs.forEach(function(b){if(b.st==='voa'||b.st==='mira'||b.st==='mergulha'||b.st==='pipoca'&&b.z>100){var z=lim(1.1-Math.hypot(b.x-cam.x,b.y-cam.y)/700,.08,1);if(z>v){v=z;q=b.st==='mergulha'?1.7:b.st==='mira'?1.35:1/b.s+.2;}}});if(v&&J.sl<0){som.tom('sawtooth',175*q,205*q,.13,.075*v);som.tom('square',88*q,96*q,.13,.03*v);}}
  if(J.f==='final'){var u=J.sl;if(u>=.42&&!s1){s1=1;som.pancada(1);som.chi('highpass',1800,1,.14,1);som.gosma(1);treme=calmo?0:1;vibra([200,40,80]);suja_tela(J.la?11:6);var b=J.bs[0];bolhas(b.x,b.y-90,J.la?90:50,VERDE.concat('#7a3c16','#5f2c0d'),J.la?520:360);}
    if(u>1.5&&!s2){s2=1;if(J.la)coqui('ECAAA! Essa vai pro lixo!',2.6);else coqui('Pronto. Acabou o drama.',2.6);som.passo(.5);}if(u>3.4&&!s3){s3=1;som.ganhou();foge().forEach(function(p){fala(p.id,p.c?'Cocó-ricó!':'Obrigada, Coqui!',2.6);});}}}

/* ================= DESENHO ================= */
function camera(dt,fx_,fy,s){var k=cam.s?Math.min(1,dt*4.5):1;cam.s+=(s-cam.s)*k;cam.x+=(fx_-cam.x)*k;cam.y+=(fy-cam.y)*k;var w=VW/cam.s/2,h=VH/cam.s/2;cam.x=w*2>=W?W/2:lim(cam.x,w,W-w);cam.y=h*2>=H?H/2:lim(cam.y,h,H-h);}
function esc(){return Math.max(Math.min(VW,VH)/640,VH/H);}
function abre(){D.ctx(X);X.setTransform(PR,0,0,PR,0,0);X.fillStyle=J&&J.la?'#8d8a52':'#d9b385';X.fillRect(0,0,VW,VH);X.translate(VW/2,VH/2);X.scale(cam.s,cam.s);if(treme>0&&!calmo)X.translate(rnd(-9,9)*treme,rnd(-9,9)*treme);X.translate(-cam.x,-cam.y);}
function desenha(dt){if(treme>0)treme-=dt*1.6;var fin=J.f==='final'||J.f==='fim'&&J.v,al=eu.c===1?foge().filter(function(p){return p.st==='ok';})[0]||J.ps[eu.id]:eu;if(fin)camera(dt,CQ.x-40,CQ.y-20,Math.max(esc()*1.25,Math.min(VW/560,VH/560)));else camera(dt,al.x,al.y-50,esc());abre();X.drawImage(bg(J.la),0,0);
  J.go.forEach(function(g){D.gosma(g.x,g.y,g.r,T,g.k);if(J.la&&g.r>34){D.larva(g.x-g.r*.2,g.y,T,g.x);if(g.r>60)D.larva(g.x+g.r*.35,g.y+g.r*.2,T,g.y);}});
  var l=[];function bota(y,f){l.push([y,f]);}D.OBST.forEach(function(o,i){if(i===0)bota(o[1]+40,function(){D.mesa(o[0],o[1]);});});
  J.it.forEach(function(o){bota(o.y,function(){D.sabonete(o.x,o.y,T);});});J.ov.forEach(function(o){bota(o.y,function(){D.ovo(o.x,o.y,T,lim(1-o.t/3,0,1));});});J.bb.forEach(function(b){bota(b.y,function(){D.bebe(b.x,b.y,1.2,T+b.id,b.a);});});
  for(var k in J.ps)(function(p){bota(p.y+(p.c===1?6:0),function(){if(p.c===1)desCoqui(p,fin);else{var des=p.st!=='ok';D.gente(p.c?'galinha':'lola',p.x,p.y,T+p.c*.7,{an:p.an&&!des,flip:p.fl,cai:des,treme:p.ba,s:p.c?1:1});if(p.c>1&&!des)X.fillStyle=['#ff8fbf','#3f93c4','#f0a52e'][p.c-2],X.beginPath(),X.ellipse(p.x,p.y+3,20,5,0,0,TAU),X.fill();if(!des&&(p.an||p.ba))D.gotas(p.x,p.y+(p.c?56:0),T+p.c);if(p.h>40)D.fedor(p.x,p.y-(p.c?10:60),T,p.h>70?3:2);if(des)for(var i=0;i<3;i++){var a=T*3+i*2.1;D.T('★',p.x-70+Math.cos(a)*34,p.y-58+Math.sin(a)*10,20,'#f0c93f',D.LN||'#1d3a2a');}if(p.n&&modo!=='solo')D.T(p.n,p.x,p.y+22,18,'#fffdf3','#1d3a2a');}});})(J.ps[k]);
  if(J.hn)bota(J.hn.y,function(){var g=J.hn,d=g.fl?1:-1;D.gente('galinha',g.x,g.y,T,{an:g.an,flip:g.fl,treme:g.st===1,agacha:g.st===1?.12+.06*Math.sin(T*18):0,r:g.st===2?d*.35:0,s:1.08});D.fedor(g.x,g.y-20,T,2);if(g.st===1){D.E(g.x+d*6,g.y-84,20+Math.sin(T*14)*4,15,'rgba(157,187,43,.75)');}if(g.st===2){var x0=g.x+d*26,y0=g.y-76;for(var i=0;i<26;i++){var f=((T*2.6+i/26)%1),c=i%5;D.E(x0+d*f*250,y0-Math.sin(f*2.2)*26+f*f*88+Math.sin(i*9)*9*f,(c?13:8)*(1-f*.3)+5,(c?10:7)+3,c?(i%2?'#b7a22c':'#9dbb2b'):sorte(['#e8862e','#f0c93f']),'#5b5212',2.5);}}});
  J.bs.forEach(function(b){if(J.sl>=.42)return;var v=b.st==='voa'||b.st==='mira'||b.st==='mergulha'||b.st==='pipoca'&&b.z>100;if(b.st!=='cabeca'&&b.st!=='pipoca')D.E(b.x,b.y+6,44*b.s*(b.st==='mira'?1+.25*Math.sin(T*40):1),15*b.s,b.st==='mira'?'rgba(190,40,20,.4)':'rgba(0,0,0,.2)');bota(b.st==='pousa'?b.y:b.y+(b.st==='pipoca'?30:200),function(){var f=Math.cos(b.rot)<0,tr=b.st==='mira'&&!calmo?rnd(-4,4):0;D.barata(b.x+tr,b.y-b.z,b.s*.82,T+b.id,{voa:v,flip:f,rot:b.st==='pousa'||b.st==='cabeca'?(f?-1:1)*.06*Math.sin(T*9):f?-lim(Math.sin(b.rot),-.7,.7)*1*1:lim(Math.sin(b.rot),-.7,.7),pus:J.la});});});
  l.sort(function(a,b){return a[0]-b[0];}).forEach(function(q){q[1]();});
  for(var i=fx.length-1;i>=0;i--){var b=fx[i];b.t-=dt;if(b.t<=0){fx.splice(i,1);continue;}b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=620*dt;D.E(b.x,b.y,b.r,b.r*.85,b.c,'#33440e',2.5);}
  if(J.sl>=0&&J.f!=='perdeu')pancada();
  bal=bal.filter(function(b){b.t-=dt;return b.t>0;});bal.forEach(function(b){var p=b.id==='hn'?J.hn:J.ps[b.id];if(!p)return;X.font='800 25px "Baloo 2",Fredoka,sans-serif';var w=X.measureText(b.s).width/2+60,m=VW/cam.s/2,y=p.c===1&&b.id!=='hn'?p.y+62:Math.max(p.y-(b.id==='hn'||p.c>1?146:212),cam.y-VH/cam.s/2+150/cam.s);D.balao(lim(p.x,cam.x-m+w,cam.x+m-w),y,(p.c===1&&b.id!=='hn'&&Math.abs(p.x-cam.x)>m?'Coqui: ':'')+b.s,T,p.c===1);});
  X.setTransform(PR,0,0,PR,0,0);for(i=tela_.length-1;i>=0;i--){var z=tela_[i];z.t-=dt;if(z.t<=0){tela_.splice(i,1);continue;}X.globalAlpha=lim(z.t,0,.86);z.y+=dt*.012;var R=z.r*Math.min(VW,VH);D.P('M'+(z.x*VW-R*.2)+' '+z.y*VH+'v'+R*(2.4-z.t*.3)+'q'+R*.14+' '+R*.3+' '+R*.3+' 0v-'+R*(2.2-z.t*.3)+'Z',z.c?'#b7a22c':'#b9d433');D.splat(z.x*VW,z.y*VH,R,z.n,z.c?'#b7a22c':null);X.globalAlpha=1;}
}
function desCoqui(p,fin){var s=J.sl,jog=J.la&&s>1.8;D.banco(p.x,p.y);D.gente('coqui',p.x,p.y-64,T,{sem:1,treme:fin&&s>0&&s<.5,r:fin&&s>=0&&s<.42?-.12:fin&&s>=.42&&s<.9?.16:Math.sin(T*1.7)*.02});if(p.x<CQ.x-50)return;var px=p.x-72,py=p.y-64,su=J.la&&s>=.42||0,ro=0;if(jog){var u=lim((s-1.8)/1,0,1);px=p.x-72+(1385-p.x+72)*u;py=p.y-64-Math.sin(u*Math.PI)*190+(360-p.y+64)*u;ro=u*6;if(u>=1)return;}D.pipoca(px,py,.92,su,ro);if(!fin&&!p.bot||!fin){var f=(T*.55)%1;if(f<.5)D.E(px+18+f*2*44,py-44-Math.sin(f*2*2.4)*46,8,7,'#fff3c2','#1d3a2a',2.5);}}
function pancada(){var s=J.sl,x=CQ.x-78,y=CQ.y-78;if(s<.42){var u=s/.42;D.chinelo(x-150+150*u*u,y-210+200*u*u,.95,-1.1+1.35*u);}else if(s<1.15){if(!J.la||s<1.8)D.splat(x,y,J.la?150:105,3);D.chinelo(x,y+4,.98,.25);if(s<.8)D.T('PLAFT!',x+60,y+215,84,'#fffdf3','#e2483d');}else{if(s<1.8||!J.la)D.splat(x,y+(J.la?0:lim((s-1.15)*6,0,20)),J.la?140:92,3);if(s<1.8||!J.la){D.barata(x,y+4,.72*(J.la?1.3:1),0,{morta:1,rot:.2});}var v=lim((s-1.15)*1.4,0,1);D.chinelo(x-170*v,y+30+80*v*v,.9,.25-v*1.3);}
  /* perninha que ainda mexe */if(s>1.15&&(s<1.8||!J.la))D.P('M'+(x+40)+' '+(y-26)+'q20 '+(-20+Math.sin(T*30)*9)+' 34 -6',null,'#1d3a2a',5);}

/* vitrine */
var vt=0;function vitrine(dt){vt+=dt;var pe=VW<VH,s=pe?Math.max(VW/620,VH/H*.92):Math.max(VW/1050,VH/H);cam.s=s;cam.x=760;cam.y=pe?520+(VH/s-900)*.22:640;var g=J;J=null;abre();X.drawImage(bg(0),0,0);J=g;var b=Math.sin(T*1.1)*190,f=Math.cos(T*1.1)<0,y=pe?560:700;D.gosma(640,y+50,46,T,0);D.gente('lola',700+b*.35,y,T,{an:1,flip:!f});D.gotas(700+b*.35,y,T);D.gente('galinha',560+b*.3,y+56,T+1,{an:1,flip:!f});D.banco(925,y+50);D.gente('coqui',925,y-14,T,{sem:1});D.pipoca(868,y-14,.85);D.barata(720+b*1.15,y-262+Math.sin(T*5)*18,1.15,T,{voa:1,flip:f,rot:Math.sin(T*2)*.14});}

/* ================= TELAS ================= */
function vibra(p){if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){}}
var msgT;function diz(s){var m=$('msg');m.textContent=s;m.className='on';clearTimeout(msgT);msgT=setTimeout(function(){m.className='';},1900);}
function mostra(n){tela=n;['menu','como','entra','espera','fim'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('hud').classList.toggle('on',n==='jogo');if(n!=='jogo'){solta();tela_=[];}if(n==='menu')podeVoltar();}
function comeca(m,p){modo=m;eu={id:p.id,c:p.c,x:p.x,y:p.y,fl:0,an:0};velho=J.g;evV=m==='amigo'?J.ev.reduce(function(a,e){return Math.max(a,e[0]);},0):evN;fx=[];bal=[];tela_=[];ac=[];s1=s2=s3=0;treme=0;cam.s=0;inicio=T;if(m!=='solo')Sala.estado=pacote;mostra('jogo');acorda();diz(p.c===1?'Relaxa e assiste!':J.la?'MODO LAURA!':'Foge da barata!');if(p.c!==1)setTimeout(function(){if(J)coqui('Festa do pijama com barata? Chique.',3);},1500);som.viu();}
function hud(){var p=J.ps[eu.id]||eu,c=eu.c===1;$('h1').textContent=J.f==='jogo'?(c?'Chinelada em ':'Aguente ')+Math.max(0,Math.ceil(J.dur-J.t))+' s':J.f==='perdeu'?'Eca!':'A hora do chinelo';$('noj').style.display=c||J.f==='final'?'none':'';$('noj').firstElementChild.style.width=(p.h||0)+'%';$('aS').style.display=p.ba&&J.f==='jogo'?'block':'none';$('falas').style.display=c&&J.f==='jogo'?'flex':'none';$('aC').style.display=c&&J.f==='final'&&J.ft>3&&J.sl<0?'block':'none';}
function acaba(){var v=J.v;$('zT').textContent=v?(eu.c===1?'Que chinelada!':J.la?'Você venceu o Modo Laura!':'A barata já era!'):'A barata venceu!';$('zD').textContent=v?(J.la?'A pipoca foi para o lixo, a galinha já está melhor, e ninguém dorme nesse chão.':'E a festa do pijama continua. A Coqui nem levantou do banquinho!'):'Todo mundo desmaiou de nojo. Dica: saia da frente quando a sombra dela ficar vermelha.';$('bDe').style.display='';mostra('fim');dorme();}
var trava=null;function acorda(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){trava=l;}).catch(function(){});}function dorme(){if(trava){trava.release().catch(function(){});trava=null;}}
var soL=0;function solo(la){soL=la;som.liga();novoJogo([Jog(0,0,'',0)],la);comeca('solo',J.ps[0]);}
$('bJ').onclick=function(){solo(0);};$('bL').onclick=function(){solo(1);};$('bComo').onclick=function(){mostra('como');};[].forEach.call(document.querySelectorAll('[data-v]'),function(b){b.onclick=function(){mostra('menu');};});$('bDe').onclick=function(){if(modo==='solo')solo(soL);else if(Sala.on)lobby();else mostra('menu');};$('bMe').onclick=sairTudo;
/* ---- salas ---- */
var ERR={nao_existe:'Não achei essa sala. Confira os 5 números ou peça um código novo.',outro_jogo:'Esse código é de outro jogo! Peça um código da Barata Voadora.',dono_saiu:'Quem criou essa sala já saiu. Peça um código novo.',cheia:'A sala já tem 5 jogadores.',comecou:'O jogo dessa sala já começou.',cheio:'Não consegui criar a sala. Tente de novo.',rede:'A internet caiu.',fora:'Você saiu da sala.'},criando=false,convite='';
function abreE(c){som.liga();$('avM').textContent='';Sala.temServidor().then(function(ok){if(!ok){$('avM').textContent='As salas só funcionam no gagaguigui.com.br.';return;}criando=c;$('eT').textContent=c?'Criar sala':'Entrar na sala';$('cxC').style.display=c?'none':'';$('bVai').textContent=c?'Criar sala':'Entrar';$('avE').textContent='';$('inNome').value=ls('ratao_nome')||'';if(convite)$('inCod').value=convite;mostra('entra');});}
$('bCriar').onclick=function(){abreE(true);};$('bEnt').onclick=function(){abreE(false);};$('inCod').oninput=function(){var v=this.value,m=/sala=(\d{5})/.exec(v)||/(?:^|\D)(\d{5})(?!\d)/.exec(v);v=m?m[1]:v.replace(/\D/g,'').slice(0,5);if(v!==this.value)this.value=v;};
function podeVoltar(){var g=Sala.guardada(),b=$('bVolta');b.style.display=g?'':'none';if(g)b.textContent='Voltar para a sala '+g.code;}
$('bVolta').onclick=function(){var b=this;som.liga();b.disabled=true;Sala.voltar().then(function(r){if(r.ok)lobby();else $('avM').textContent=ERR[r.erro]||'Essa sala não existe mais.';}).catch(function(){$('avM').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;podeVoltar();});};
$('bVai').onclick=function(){var n=$('inNome').value.trim().slice(0,12),b=this,c=$('inCod').value;if(!n){$('avE').textContent='Escreva um apelido.';return;}ls('ratao_nome',n);if(!criando&&c.length!==5){$('avE').textContent='O código tem 5 números.';return;}b.disabled=true;(criando?Sala.criar(n,0):Sala.entrar(c,n,0)).then(function(r){if(!r.ok){$('avE').textContent=ERR[r.erro]||'Algo deu errado.';return;}lobby();}).catch(function(){$('avE').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;});};
function lobby(){J=null;Sala.estado=null;if(Sala.id===0)Sala.fase='espera';$('cod').textContent=Sala.code;$('bCom').style.display=Sala.id===0?'':'none';$('dQ').textContent='Quem você quer ser?';mostra('espera');lista(Sala.js);}
NP.forEach(function(n,i){var b=document.createElement('button');b.className='bt';b.textContent=n;b.onclick=function(){som.passo(.4);Sala.vestir(i).then(function(r){if(r.ok)Sala.js.forEach(function(j){if(j.id===Sala.id)j.char=i;});else if(r.erro==='repetido')$('dQ').textContent='Já tem alguém sendo '+(i<2?'a '+n:'essa galinha')+'.';lista(Sala.js);}).catch(function(){});};$('quer').appendChild(b);});
function lista(js){var q=$('quem'),m=js.filter(function(j){return j.id===Sala.id;})[0];q.textContent='';js.forEach(function(j){var e=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');a.textContent=j.nome+(j.id===Sala.id?' (você)':'');b.textContent=NP[j.char];e.append(a,b);q.appendChild(e);});[].forEach.call($('quer').children,function(b,i){b.setAttribute('aria-pressed',!!m&&m.char===i);b.style.display=i>js.length-1&&!(m&&m.char===i)&&i>1?'none':'';});
  var bl=$('bLs');bl.style.display=Sala.id===0?'':'none';bl.textContent='Modo Laura: '+(Sala.la?'ligado':'desligado');bl.setAttribute('aria-pressed',!!Sala.la);$('dL').textContent=Sala.la?'O mais nojento de todos. Não jogue comendo!':'';var tem=js.some(function(j){return j.char===0;}),h=js.filter(function(j){return j.id===0;})[0];$('bCom').disabled=js.length<2||!tem;$('dE').textContent=js.length&&!tem?'Alguém precisa ser a Lola!':Sala.id===0?(js.length<2?'Esperando pelo menos 1 amigo. Cabem até 5.':'Não feche esta tela durante o jogo.'):h&&h.visto>8?h.nome+' está em outro app. Espere aqui!':'Você entrou! Esperando '+(h?h.nome:'quem criou a sala')+' começar';}
$('bLs').onclick=function(){som.gosma(.5);Sala.la=Sala.la?0:1;lista(Sala.js);};
$('bConv').onclick=function(){var b=this,u=location.origin+'/terror/?j=barata&sala='+Sala.code,t='Vem fugir da barata comigo! Código '+Sala.code+': '+u;if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='Convite copiado!';setTimeout(function(){b.textContent='Copiar convite';},1800);}).catch(function(){});};if(navigator.share)$('bConv').textContent='Mandar convite';
$('bCom').onclick=function(){som.liga();var l=Sala.js.filter(function(j){return j.visto<10||j.id===0;});if(l.length<2)return;var f=Sala.js.filter(function(j){return l.indexOf(j)<0;});if(f.length){$('dE').textContent=f[0].nome+' está em outro app. Espere voltar!';return;}Sala.fase='jogo';novoJogo(l.map(function(j){return Jog(j.id,j.char,j.nome,0);}),Sala.la);comeca('mestre',J.ps[0]);};
function sairTudo(){Sala.sair();Sala.estado=null;J=eu=null;dorme();mostra('menu');}$('bDeixa').onclick=sairTudo;var cert=0;$('aX').onclick=function(){if(Date.now()-cert<2600)return sairTudo();cert=Date.now();diz('Toque no ✕ de novo para sair');};
Sala.ao.lista=function(js){if(tela==='espera')lista(js);var h=js.filter(function(j){return j.id===0;})[0];if(Sala.id!==0&&(!h||h.visto>(tela==='jogo'?75:600))){sairTudo();$('avM').textContent='Quem criou a sala saiu.';}else if(Sala.id!==0&&h.visto>8&&tela==='jogo')diz('Esperando '+h.nome+' voltar…');if(modo==='mestre'&&J&&tela==='jogo')for(var k in J.ps)if(+k&&!J.ps[k].bot&&!js.some(function(j){return j.id===+k;}))J.ps[k].ouvi=-1e9;};
Sala.ao.voltei=function(){if(tela==='espera')lobby();};Sala.ao.estado=function(de,d){if(Sala.id===0){if(J)lerAmigo(de,d);}else if(de===0&&d.g&&(J&&J.g===d.g||d.g!==velho)&&tela!=='menu'&&tela!=='fim')lerFoto(d);};Sala.ao.caiu=function(e){sairTudo();$('avM').textContent=ERR[e]||'A conexão caiu.';};
/* ---- controles ---- */
function solta(){joy=null;tec={};$('joy').style.display='none';}
cv.addEventListener('pointerdown',function(e){som.liga();if(tela!=='jogo'||joy||eu.c===1)return;try{cv.setPointerCapture(e.pointerId);}catch(x){}joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};var j=$('joy');j.style.cssText='display:block;left:'+e.clientX+'px;top:'+e.clientY+'px';j.firstElementChild.style.transform='';});
addEventListener('pointermove',function(e){if(!joy||joy.id!==e.pointerId)return;var x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y);if(l>50){x*=50/l;y*=50/l;}joy.dx=x/50;joy.dy=y/50;$('joy').firstElementChild.style.transform='translate('+x+'px,'+y+'px)';});['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(joy&&joy.id===e.pointerId){joy=null;$('joy').style.display='none';}});});
function toque(b,f){b.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();som.liga();f();});b.addEventListener('click',function(e){if(e.detail===0)f();});}
function sacode(){age(['sacode']);som.passo(.3);treme=Math.max(treme,.15);}toque($('aS'),sacode);toque($('aC'),function(){age(['chinela']);});[].forEach.call($('falas').children,function(b,i){var u=0;toque(b,function(){if(T-u<.8)return;u=T;age(['fala',i]);});});
addEventListener('keydown',function(e){if(tela!=='jogo')return;if(/^Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;tec[e.code]=1;if(e.code==='Space')eu.c===1?age(['chinela']):sacode();});addEventListener('keyup',function(e){tec[e.code]=0;});addEventListener('blur',solta);addEventListener('contextmenu',function(e){if(tela==='jogo')e.preventDefault();});document.addEventListener('visibilitychange',function(){if(!document.hidden&&tela==='jogo')acorda();});
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bSite').href='https://gagaguigui.com.br/';
var cs=/[?&]sala=(\d{5})/.exec(location.search);if(cs){convite=cs[1];$('soloCx').style.display='none';$('salaCx').style.gridTemplateColumns='1fr';$('bCriar').style.display='none';$('bEnt').className='bt q';$('bEnt').textContent='Entrar na sala '+convite;}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){fundo=[null,null];});
podeVoltar();if(/^localhost$|^127\./.test(location.hostname))window.__b={J:function(){return J;},eu:function(){return eu;},passa:passa,robo:robo,novo:novoJogo,Jog:Jog,chinela:chinela,set:function(j){J=j;},tela:function(){return tela;},evento:eventos,diz:diz};
requestAnimationFrame(quadro);
})();
