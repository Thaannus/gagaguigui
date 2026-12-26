/* ratao-jogo.js — "A Noite do Ratão" */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},T=48,TAU=Math.PI*2,EL=Turma.lista;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(a,b){return a+Math.random()*(b-a);}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function lim(v,a,b){return v<a?a:v>b?b:v;}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}

/* ================= MAPA: 9 salas de 13x9 =================
   # estante (tapa a luz)  o caixote baixo  B barril de esconder */
var SALAS=[
['Padaria','#5a4636','.............|.###.....###.|.............|..oo.....oo..|B............|..oo.....oo..|.............|.###.....###.|....B........'],
['Escritório do Prefeito','#4a3a4c','.............|.##.......##.|.#....o....#.|......o......|...o.....o...|.............|.#.........#.|.##..B....##.|.............'],
['Câmara Fria','#3d5262','.............|.#.##...##.#.|.#.........#.|.....#.#.....|............B|.....#.#.....|.#.........#.|.#.##...##.#.|.............'],
['Entrada','#54483a','.............|..oo.....##..|.............|.........o...|.............|.........o...|.............|..oo.....##..|B...........B'],
['Frutas','#5b4a34','.............|.###.....###.|.............|...#..B..#...|.............|...#.....#...|.............|.###.....###.|.............'],
['Ninho do Ratão','#402a30','.............|.............|...#.....#...|.............|.............|.............|...#.....#...|.............|.............'],
['Horta','#38462c','.............|.ooo.....ooo.|.............|.ooo.....ooo.|.............|.ooo..B..ooo.|.............|.ooo.....ooo.|.............'],
['Depósito','#4c4238','.............|.##.#...#.##.|.............|...##...##...|.............|...##...##...|.............|.##.#...#.##.|....B...B....'],
['Esgoto','#34443f','.............|.oo..#.#..oo.|.............|....#...#....|.............|....#...#....|.............|.oo..#.#..oo.|............B']];
var W=43,H=31,G=new Uint8Array(W*H).fill(1),BARRIS=[];
function sala(x,y){var c=lim((x-1)/14|0,0,2),r=lim((y-1)/10|0,0,2);return r*3+c;}
SALAS.forEach(function(s,i){var ox=1+i%3*14,oy=1+(i/3|0)*10;s[2].split('|').forEach(function(l,y){for(var x=0;x<13;x++){
  var ch=l[x],k=(oy+y)*W+ox+x;G[k]=ch==='#'?2:ch==='o'?3:ch==='B'?4:0;if(ch==='B')BARRIS.push({x:ox+x+.5,y:oy+y+.5});}});});
for(var a=0;a<3;a++)for(var b=0;b<2;b++)for(var d=3;d<6;d++){G[(1+a*10+d)*W+14+b*14]=0;G[(10+b*10)*W+1+a*14+d+2]=0;}
var PORTA_Y=[14,15,16],INI={x:3.5,y:15.5};
var GAIOLAS=[[40,12.5],[40,15.5],[40,18.5],[37.5,12.5],[37.5,18.5],[34,12.5],[34,18.6],[41,14]].map(function(g){return{x:g[0],y:g[1]};});
function cel(x,y){x|=0;y|=0;return x<0||y<0||x>=W||y>=H?1:G[y*W+x];}
function livre(x,y,r){for(var i=-1;i<2;i+=2)for(var j=-1;j<2;j+=2)if(cel(x+i*r,y+j*r))return false;return true;}
function vista(a,b){ // enxerga de a até b?
  var n=Math.ceil(dist(a,b)*4);for(var i=1;i<n;i++){var c=cel(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n);if(c===1||c===2)return false;}return true;}

/* ================= SONS (tudo gerado na hora) ================= */
var som=(function(){
  var A=null,m,ru,zum,rz,S={};
  function noise(){var b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
  S.liga=function(){if(A){if(A.state!=='running')A.resume();return;}
    var K=window.AudioContext||window.webkitAudioContext;if(!K)return;A=new K();m=A.createGain();m.gain.value=.85;
    var c=A.createDynamicsCompressor();m.connect(c);c.connect(A.destination);ru=noise();
    zum=A.createGain();zum.gain.value=0;zum.connect(m);var f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=210;f.connect(zum);
    [41.2,43.7,61.9].forEach(function(h){var o=A.createOscillator();o.type='sawtooth';o.frequency.value=h;var l=A.createOscillator(),lg=A.createGain();l.frequency.value=rnd(.05,.16);lg.gain.value=1.4;l.connect(lg);lg.connect(o.frequency);o.connect(f);o.start();l.start();});
    var v=A.createBufferSource();v.buffer=ru;v.loop=true;rz=A.createBiquadFilter();rz.type='bandpass';rz.frequency.value=320;rz.Q.value=5;var vg=A.createGain();vg.gain.value=.5;v.connect(rz);rz.connect(vg);vg.connect(zum);v.start();};
  S.clima=function(v,t){if(!A)return;zum.gain.setTargetAtTime(v,A.currentTime,.6);rz.frequency.setTargetAtTime(260+500*t+Math.sin(performance.now()/2300)*90,A.currentTime,.5);};
  function saida(v,pan){var g=A.createGain();g.gain.value=v;if(pan&&A.createStereoPanner){var p=A.createStereoPanner();p.pan.value=lim(pan,-1,1);g.connect(p);p.connect(m);}else g.connect(m);return g;}
  function tom(tp,f0,f1,dur,v,pan,at){if(!A)return;var t=A.currentTime+(at||0),o=A.createOscillator(),g=saida(0,pan);o.type=tp;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);o.start(t);o.stop(t+dur+.05);}
  function chi(tp,f,q,dur,v,pan,at,f1){if(!A)return;var t=A.currentTime+(at||0),s=A.createBufferSource(),b=A.createBiquadFilter(),g=saida(0,pan);s.buffer=ru;b.type=tp;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);b.Q.value=q;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.03,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);s.start(t,Math.random());s.stop(t+dur+.05);}
  S.passo=function(v,pan){chi('lowpass',rnd(260,420),1,.09,v,pan);};
  S.patada=function(v,pan){tom('sine',90,38,.18,v,pan);chi('lowpass',500,1,.1,v*.5,pan);};
  S.coracao=function(v){tom('sine',62,40,.13,v);tom('sine',55,36,.16,v*.75,0,.17);};
  S.queijo=function(){[660,880,1320].forEach(function(f,i){tom('triangle',f,f,.22,.2,0,i*.08);});};
  S.solta=function(){[392,523,659,784].forEach(function(f,i){tom('triangle',f,f*1.01,.25,.18,0,i*.07);});};
  S.chiado=function(v,pan){for(var i=0;i<3;i++)tom('sine',rnd(2300,3000),rnd(1700,3600),.09,v,pan,i*.11);};
  S.arranha=function(v,pan){for(var i=0;i<4;i++)chi('bandpass',rnd(1800,2800),7,.16,v,pan,i*.17,900);};
  S.range=function(v,pan){tom('sawtooth',rnd(110,150),rnd(210,290),1.1,v*.16,pan);chi('bandpass',700,12,1.1,v*.5,pan,0,1500);};
  S.pancada=function(v,pan){tom('sine',75,28,.55,v,pan);chi('lowpass',900,1,.3,v*.6,pan);};
  S.viu=function(){tom('sawtooth',92,247,.55,.3);tom('sawtooth',98,262,.55,.3);tom('square',1500,2400,.3,.05);chi('highpass',2500,1,.5,.18);};
  S.grito=function(){for(var i=0;i<5;i++)tom('sawtooth',rnd(900,1700),rnd(190,420),rnd(.8,1.3),.2);tom('sawtooth',140,40,1.4,.5);chi('bandpass',1700,1.4,1.2,.75,0,0,500);S.pancada(.9);};
  S.nota=function(f){tom('sawtooth',f,f*.985,.17,.15);tom('square',f/2,f/2,.15,.11);};
  S.porta=function(){S.pancada(.8);for(var i=0;i<4;i++)tom('square',i%2?440:554,i%2?440:554,.3,.08,0,.4+i*.32);};
  S.ganhou=function(){[523,659,784,1047,784,1047].forEach(function(f,i){tom('triangle',f,f,.3,.22,0,i*.13);});};
  S.perdeu=function(){[220,207,196,130].forEach(function(f,i){tom('sawtooth',f,f*.97,.6,.13,0,i*.38);});};
  return S;
})();

/* ================= ESTADO ================= */
var eu={char:lim(+(ls('ratao_char')||0),0,EL.length-1),nivel:+(ls('ratao_nivel')||1)};
var NV=[{caca:3.25,vis:.8,esc:.9,sus:[14,26]},{caca:3.85,vis:1,esc:.955,sus:[9,20]},{caca:4.35,vis:1.2,esc:.975,sus:[6,14]}];
var J=null,modo='',me=null,vis={},cam={x:0,y:0},tela='menu',seq=0,evVisto=0,grade=0;
/* J = verdade do jogo (só quem manda calcula). ps[id]: st ok|susto|preso|fora */

function novoJogo(lista,nivel){
  var n=lista.length,tot=n===1?[5,6,7][nivel]:Math.min(5+n,12),pos=[],usadas=[0,1,2,4,5,6,7,8].sort(function(){return Math.random()-.5;});
  for(var i=0;i<tot;i++){var s=usadas[i%8],ox=1+s%3*14,oy=1+(s/3|0)*10,p,k=0;do{p={x:ox+(Math.random()*13|0)+.5,y:oy+(Math.random()*9|0)+.5};k++;}
    while(k<200&&(cel(p.x,p.y)||pos.some(function(q){return dist(p,q)<5;})));pos.push(p);}
  J={gid:Math.random()*1e6|0,nivel:nivel,t:0,fase:'jogo',venceu:0,porta:0,q:pos.map(function(p){return{x:p.x,y:p.y,ok:0};}),ev:[],evn:0,ps:{},ratos:[],fimT:0,solo:n===1};
  lista.forEach(function(l,i){var a=i/8*TAU;J.ps[l.id]={id:l.id,nome:l.nome,char:l.char,x:INI.x+(i?Math.cos(a)*.9:0),y:INI.y+(i?Math.sin(a)*.9:0),ang:0,luz:1,corre:0,esc:0,mv:0,st:'ok',ep:1,vidas:n===1?3:1,res:0,gr:7,tp:0,ouvi:performance.now()};});
  J.ratos.push(rato(38.5,15.5));if(n>=5)J.ratos.push(rato(35.5,25.5));
}
function rato(x,y){return{x:x,y:y,ang:Math.PI,st:'ronda',dx:x,dy:y,alvo:null,perd:0,tc:0,cool:9,cam:[],rec:0,fala:0};}
function evento(tp,a,b){J.ev.push([++J.evn,tp,a==null?-1:a,b||0]);if(J.ev.length>10)J.ev.shift();}

/* ================= CÉREBRO DO RATÃO ================= */
var Dq=new Int16Array(W*H),Dd=new Int16Array(W*H);
function caminho(r,tx,ty){ // busca em largura do alvo até o rato; devolve próximo ponto
  tx|=0;ty|=0;var ini=ty*W+tx,al=(r.y|0)*W+(r.x|0);if(ini===al)return null;
  Dd.fill(-1);var h=0,t=0;Dq[t++]=ini;Dd[ini]=0;
  while(h<t){var k=Dq[h++];if(k===al)break;var q=[k-1,k+1,k-W,k+W];for(var i=0;i<4;i++){var z=q[i];if(z>=0&&z<W*H&&Dd[z]<0&&(!G[z]||z===al)){Dd[z]=Dd[k]+1;Dq[t++]=z;}}}
  if(Dd[al]<0)return null;
  var x=r.x|0,y=r.y|0,best=null,bd=1e9;
  for(var j=-1;j<2;j++)for(var u=-1;u<2;u++){if(!j&&!u)continue;var kk=(y+j)*W+x+u;if(kk<0||kk>=W*H||Dd[kk]<0||G[kk])continue;if(j&&u&&(G[y*W+x+u]||G[(y+j)*W+x]))continue;var c=Dd[kk]+(j&&u?.4:0);if(c<bd){bd=c;best={x:x+u+.5,y:y+j+.5};}}
  return best;
}
function ponto(perto){for(var i=0;i<60;i++){var p=perto?{x:perto.x+rnd(-7,7),y:perto.y+rnd(-6,6)}:{x:rnd(1,W-1),y:rnd(1,H-1)};if(!cel(p.x,p.y))return{x:(p.x|0)+.5,y:(p.y|0)+.5};}return{x:INI.x,y:INI.y};}
function pensa(dt){
  var N=NV[J.nivel],vivos=[],k,feitos=J.q.filter(function(q){return q.ok;}).length;
  for(k in J.ps){var p=J.ps[k];if(p.gr>0)p.gr-=dt;if(p.st==='ok')vivos.push(p);}
  J.ratos.forEach(function(r){
    r.tc+=dt;r.rec-=dt;if(r.cool>0)r.cool-=dt;
    var ve=null,bd=99;
    if(r.cool<=0&&r.st!=='cansado')vivos.forEach(function(p){
      if(p.gr>0||p.esc)return;var d=dist(r,p),al=(p.luz?8:4.6)*N.vis+(p.corre?1:0);
      if(r.st==='caca')al+=3;if(d>al||d>bd)return;
      var da=Math.abs(Math.atan2(Math.sin(Math.atan2(p.y-r.y,p.x-r.x)-r.ang),Math.cos(Math.atan2(p.y-r.y,p.x-r.x)-r.ang)));
      if(d>2.4&&da>1.25&&r.st!=='caca')return;if(!vista(r,p))return;ve=p;bd=d;});
    if(ve){if(r.st!=='caca'){r.st='caca';r.tc=0;evento('viu',ve.id);}r.alvo=ve.id;r.dx=ve.x;r.dy=ve.y;r.perd=0;}
    else if(r.st==='caca'){r.perd+=dt;var al=J.ps[r.alvo];
      if(al&&al.st==='ok'&&al.esc&&!al.viuEsc&&r.perd<.9&&dist(r,al)<7)al.viuEsc=1; // viu entrando no barril
      if(al&&al.viuEsc){r.dx=al.x;r.dy=al.y;}
      else if(al&&al.st==='ok'&&!al.esc&&r.perd<1.2){r.dx=al.x;r.dy=al.y;}
      if(r.perd>5||!al||al.st!=='ok'){r.st='procura';r.tc=0;evento('perdeu');}}
    if(r.st==='caca'&&r.tc>15){r.st='cansado';r.tc=0;r.cool=3.5;}
    if(r.st==='cansado'){if(r.tc>3.2){r.st='ronda';r.tc=0;}return;}
    if(r.st!=='caca'&&r.cool<=0)vivos.forEach(function(p){if(p.corre&&p.mv&&p.gr<=0&&dist(p,r)<9){r.st='procura';r.tc=Math.min(r.tc,1);r.dx=p.x;r.dy=p.y;}});
    var chegou=Math.hypot(r.dx-r.x,r.dy-r.y)<.7;
    if(r.st==='procura'){if(r.tc>9)r.st='ronda';else if(chegou&&r.tc>1){var q=ponto({x:r.x,y:r.y});r.dx=q.x;r.dy=q.y;}}
    if(r.st==='ronda'&&(chegou||r.tc>16)){r.tc=0;var isca=vivos.length&&Math.random()<(J.porta?.85:[.25,.42,.6][J.nivel]+feitos*.04)?vivos[Math.random()*vivos.length|0]:null;var z=ponto(isca);r.dx=z.x;r.dy=z.y;}
    var v=r.st==='caca'?N.caca+feitos*.05:[1.8,2.2,2.5][J.nivel]+(r.st==='procura'?.7:0);if(J.porta)v*=1.08;
    if(r.rec<=0||!r.px||Math.hypot(r.px.x-r.x,r.px.y-r.y)<.12){r.px=caminho(r,r.dx,r.dy)||(cel(r.dx,r.dy)&&!(J.ps[r.alvo]||{}).viuEsc?null:{x:r.dx,y:r.dy});r.rec=.35;}
    if(r.px){var ax=r.px.x-r.x,ay=r.px.y-r.y,l=Math.hypot(ax,ay);if(l>.02){var s=Math.min(l,v*dt);r.x+=ax/l*s;r.y+=ay/l*s;var g=Math.atan2(ay,ax),e=Math.atan2(Math.sin(g-r.ang),Math.cos(g-r.ang));r.ang+=e*Math.min(1,dt*7);}}
    else if(r.st==='ronda')r.tc=99;
    if(r.cool<=0)vivos.forEach(function(p){if(p.st!=='ok'||p.gr>0)return;if(dist(p,r)<(p.esc?1.35:.85)&&(!p.esc||p.viuEsc))pega(p,r);});
  });
  // queijos, resgates, saída
  vivos.forEach(function(p){
    if(p.st!=='ok')return;if(!p.esc)p.viuEsc=0;
    J.q.forEach(function(q){if(!q.ok&&!p.esc&&dist(p,q)<.95){q.ok=1;feitos++;evento('queijo',p.id,feitos);if(feitos===J.q.length){J.porta=1;evento('porta');}}});
    if(J.porta&&p.x<1.25&&p.y>13.8&&p.y<17.2){p.st='fora';evento('fugiu',p.id);if(!J.fimT)J.fimT=J.t+60;}
  });
  var ok=0,fora=0,n=0;
  for(k in J.ps){p=J.ps[k];n++;
    if(p.st==='susto'){p.tp-=dt;ok++;if(p.tp<=0){p.ep++;p.esc=0;p.viuEsc=0;
      if(J.solo){if(p.vidas<=0){p.st='preso';ok--;}else{p.st='ok';p.x=INI.x;p.y=INI.y;p.gr=4;J.ratos.forEach(function(r){r.st='ronda';r.tc=99;});}}
      else{var g=GAIOLAS[+p.id%8];p.st='preso';p.x=g.x;p.y=g.y;p.res=0;p.tp=40;ok--;}}}
    else if(p.st==='preso'&&!J.solo){p.tp-=dt;var aj=vivos.some(function(o){return o.st==='ok'&&!o.esc&&dist(o,p)<1.6;});p.res=lim(p.res+(aj?dt/2:-dt/4),0,1);
      if(p.res>=1||p.tp<=0){p.st='ok';p.ep++;p.gr=4;p.y+=.9;evento('solto',p.id);ok++;}}
    else if(p.st==='ok')ok++;
    if(p.st==='fora')fora++;}
  if(n&&(!ok||J.fimT&&J.t>J.fimT)){J.fase='fim';J.venceu=fora?1:0;}
}
function pega(p,r){p.st='susto';p.tp=2.5;p.vidas--;p.esc=0;r.cool=J.solo?5:7;r.st='ronda';r.tc=99;r.alvo=null;evento('pego',p.id);}

/* ================= FOTO DO JOGO (rede) ================= */
var STS=['ok','susto','preso','fora'],RST=['ronda','procura','caca','cansado'],r2=function(v){return Math.round(v*100)/100;};
function foto(){var ps=[],k;for(k in J.ps){var p=J.ps[k];ps.push([p.id,r2(p.x),r2(p.y),r2(p.ang),p.luz|p.corre<<1|p.esc<<2|p.mv<<3,STS.indexOf(p.st),p.ep,r2(p.res),p.char,p.nome]);}
  return{n:++seq+Date.now(),g:J.gid,l:J.nivel,t:r2(J.t),f:J.fase==='fim'?1+J.venceu:0,po:J.porta,q:J.q.map(function(q){return[q.x,q.y,q.ok];}),p:ps,r:J.ratos.map(function(r){return[r2(r.x),r2(r.y),r2(r.ang),RST.indexOf(r.st)];}),e:J.ev};}
function lerFoto(d){
  if(!J||J.gid!==d.g){if(d.f)return;J={gid:d.g,ps:{},ratos:[],q:[],ev:[],solo:false};comeca('amigo');}
  J.nivel=d.l;J.t=d.t;J.porta=d.po;J.q=d.q.map(function(q){return{x:q[0],y:q[1],ok:q[2]};});var tem={};
  d.p.forEach(function(a){var p=J.ps[a[0]]||(J.ps[a[0]]={id:a[0]});tem[a[0]]=1;p.x=a[1];p.y=a[2];p.ang=a[3];p.luz=a[4]&1;p.corre=a[4]>>1&1;p.esc=a[4]>>2&1;p.mv=a[4]>>3&1;p.st=STS[a[5]];p.ep=a[6];p.res=a[7];p.char=a[8];p.nome=a[9];p.vidas=1;});
  for(var k in J.ps)if(!tem[k])delete J.ps[k];
  J.ratos=d.r.map(function(a){return{x:a[0],y:a[1],ang:a[2],st:RST[a[3]]};});J.ev=d.e;
  if(d.f){J.fase='fim';J.venceu=d.f-1;}else J.fase='jogo';
}
function minhaFoto(){return{n:++seq+Date.now(),g:J.gid,x:r2(me.x),y:r2(me.y),a:r2(me.ang),k:me.luz|me.corre<<1|me.esc<<2|me.mv<<3,ep:me.ep};}
function lerAmigo(de,d){
  var p=J&&J.ps[de];if(!p||d.g!==J.gid)return;p.ouvi=performance.now();if(p.st!=='ok'||d.ep!==p.ep)return;
  var x=+d.x,y=+d.y;if(!isFinite(x)||!isFinite(y))return;p.x=lim(x,0,W);p.y=lim(y,0,H);p.ang=+d.a||0;p.luz=d.k&1;p.corre=d.k>>1&1;p.mv=d.k>>3&1;p.esc=d.k>>2&1;
}

/* ================= CONTROLES ================= */
var tec={},joy=null,segura=false,cv=$('jogo'),X=cv.getContext('2d'),dk=document.createElement('canvas'),K=dk.getContext('2d'),VW,VH,Z,DPR;
function mede(){DPR=Math.min(devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;[cv,$('capa')].forEach(function(c){c.width=VW*DPR;c.height=VH*DPR;});
  dk.width=Math.ceil(VW/2);dk.height=Math.ceil(VH/2);Z=lim(Math.max(VW,VH)/(15*T),Math.min(VW,VH)/(10*T),Math.min(VW,VH)/(7.5*T));}
addEventListener('resize',mede);
cv.addEventListener('pointerdown',function(e){som.liga();if(joy)return;joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};try{cv.setPointerCapture(e.pointerId);}catch(x){}});
cv.addEventListener('pointermove',function(e){if(!joy||joy.id!==e.pointerId)return;var x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y);if(l>56){joy.x+=x-x/l*56;joy.y+=y-y/l*56;x*=56/l;y*=56/l;}joy.dx=x/56;joy.dy=y/56;});
['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){if(joy&&joy.id===e.pointerId)joy=null;});});
var bc=$('bCorre');bc.addEventListener('pointerdown',function(e){segura=true;bc.classList.add('on');try{bc.setPointerCapture(e.pointerId);}catch(x){}});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){bc.addEventListener(n,function(){segura=false;bc.classList.remove('on');});});
$('bLuz').onclick=function(){if(!me)return;me.luz^=1;som.passo(.3);$('bLuz').classList.toggle('on',!!me.luz);};
$('bEsc').onclick=esconde;
addEventListener('contextmenu',function(e){if(tela==='jogo')e.preventDefault();});
addEventListener('keydown',function(e){if(tela!=='jogo'||e.repeat)return;tec[e.code]=1;if(e.code==='Space'){e.preventDefault();esconde();}if(e.code==='KeyF')$('bLuz').click();if(/^Arrow/.test(e.code))e.preventDefault();});
addEventListener('keyup',function(e){tec[e.code]=0;});
addEventListener('blur',function(){tec={};joy=null;segura=false;});
function barril(){var m=null,d=1.7;BARRIS.forEach(function(b){var q=dist(b,me);if(q<d){d=q;m=b;}});return m;}
function esconde(){
  if(!me||!J||!J.ps[me.id]||J.ps[me.id].st!=='ok')return;
  if(me.esc){me.esc=0;me.x=me.vx;me.y=me.vy;som.passo(.4);}
  else{var b=barril();if(!b)return;var oc=false;for(var k in J.ps)if(+k!==me.id&&J.ps[k].esc&&dist(J.ps[k],b)<.5)oc=true;if(oc)return diz('Este barril já tem gente!');me.vx=me.x;me.vy=me.y;me.x=b.x;me.y=b.y;me.esc=1;som.pancada(.25);}
}
function anda(dt){
  var p=J.ps[me.id];if(!p)return;
  if(p.ep!==me.ep){me.ep=p.ep;me.x=p.x;me.y=p.y;me.esc=0;}
  var x=0,y=0;if(p.st==='ok'&&!me.esc){x=(tec.ArrowRight||tec.KeyD?1:0)-(tec.ArrowLeft||tec.KeyA?1:0);y=(tec.ArrowDown||tec.KeyS?1:0)-(tec.ArrowUp||tec.KeyW?1:0);if(joy){x=joy.dx;y=joy.dy;}}
  var l=Math.hypot(x,y);me.mv=l>.18?1:0;var quer=segura||tec.ShiftLeft||tec.ShiftRight;
  if(me.exausto&&me.fol>.35)me.exausto=0;me.corre=quer&&me.mv&&!me.exausto?1:0;
  me.fol=lim(me.fol+(me.corre?-dt/3.6:dt/(me.mv?7:4.5)),0,1);if(me.fol<=0)me.exausto=1;
  if(me.mv){if(l>1){x/=l;y/=l;}else{var f=Math.min(1,l*1.25)/l;x*=f;y*=f;}
    var v=me.corre?4.75:3.05,nx=me.x+x*v*dt,ny=me.y+y*v*dt;
    if(sai(nx,me.y)||livre(nx,me.y,.3))me.x=nx;if(sai(me.x,ny)||livre(me.x,ny,.3))me.y=ny;me.x=Math.max(.3,me.x);
    var g=Math.atan2(y,x),e=Math.atan2(Math.sin(g-me.ang),Math.cos(g-me.ang));me.ang+=e*Math.min(1,dt*11);
    me.ps=(me.ps||0)+v*dt;if(me.ps>1.25){me.ps=0;som.passo(me.corre?.32:.13);}}
  if(modo!=='amigo'&&p.st==='ok'){p.x=me.x;p.y=me.y;p.ang=me.ang;p.luz=me.luz;p.corre=me.corre;p.esc=me.esc;p.mv=me.mv;}
}
function sai(x,y){return J.porta&&x<1.4&&x>0&&y>14.3&&y<16.7;}

/* ================= CICLO ================= */
var ult=0,envT=0,susT=8,cor=0,mus=0,musI=0,semQ=0,pulo=null,assomb=null,olhos=null,bicho=null,pisca=0,passoR=0,luta=0;
function comeca(m){
  modo=m;evVisto=J.evn||0;if(m==='amigo')evVisto=0;vis={};pulo=assomb=olhos=bicho=null;semQ=0;susT=10;pisca=0;luta=0;
  me={id:m==='solo'?0:Sala.id,x:INI.x,y:INI.y,ang:0,luz:1,corre:0,esc:0,mv:0,ep:0,fol:1};
  cam.x=INI.x;cam.y=INI.y;$('bLuz').classList.add('on');mostra('jogo');acorda();
  setTimeout(function(){diz(m==='solo'?'Ache os queijos e fuja!':'Juntos: achem os queijos e fujam!');},500);
  if(m==='mestre'){Sala.fase='jogo';}if(m!=='solo')Sala.estado=m==='mestre'?foto:minhaFoto;
}
function quadro(t){
  requestAnimationFrame(quadro);var dt=Math.min(.05,(t-ult)/1000||0);ult=t;
  if(tela!=='jogo'){if(tela==='menu')capa(t/1000);return;}
  if(!J||!me)return;
  if(J.fase==='jogo')anda(dt);
  if(modo!=='amigo'&&J.fase==='jogo'){J.t+=dt;pensa(dt);
    for(var k in J.ps){var p=J.ps[k];if(p.id!==0&&t-p.ouvi>12000){diz((p.nome||'Um amigo')+' saiu');delete J.ps[k];}}}
  if(modo!=='solo'){envT-=dt;if(envT<=0){envT=.06;Sala.envia(modo==='mestre'?foto():minhaFoto());}}
  eventos();clima(dt,t/1000);desenha(t/1000,dt);hud();
  if(J.fase==='fim'&&!pulo&&tela==='jogo')acaba();
}
function eventos(){J.ev.forEach(function(e){if(e[0]<=evVisto)return;evVisto=e[0];var p=J.ps[e[2]],eu_=e[2]===me.id,nm=p&&(p.nome||EL[p.char].nome);
  if(e[1]==='queijo'){semQ=0;som.queijo();var f=J.q.length-e[3];if(f>0)diz((eu_?'Queijo! ':nm+' achou queijo! ')+(f===1?'Falta 1':'Faltam '+f));if(Math.random()<.5)susT=Math.min(susT,2.5);}
  if(e[1]==='porta'){som.porta();diz('A PORTA ABRIU! CORRA!');pisca=1.2;}
  if(e[1]==='viu'&&eu_){som.viu();diz('ELE TE VIU!',1);if(navigator.vibrate)navigator.vibrate([60,40,120]);}
  if(e[1]==='pego'){if(eu_){pulo={t:0,d:2.4};$('msg').className='';som.grito();if(navigator.vibrate)navigator.vibrate([300,60,300]);}else{som.pancada(.5);diz(nm+' foi pego! Solte no ninho',1);}}
  if(e[1]==='solto'){som.solta();diz(eu_?'Você está livre!':nm+' está livre!');}
  if(e[1]==='fugiu'){som.solta();diz(eu_?'Você escapou!':nm+' escapou!');}});}
var FALAS=['…sinto cheiro de fruta fresca…','…eu ouvi você…','…apague essa luz…','…atrás de você…','…a quitanda é minha…','…não adianta se esconder…'];
function clima(dt,t){
  var d=99,rp=null,caca=false;J.ratos.forEach(function(r){var q=dist(r,me);if(q<d){d=q;rp=r;}if(r.st==='caca'&&q<13)caca=true;});
  var p=J.ps[me.id],on=p&&p.st==='ok',ten=on?lim(1-(d-2)/11,0,1):0,pan=rp?lim((rp.x-me.x)/7,-1,1):0;me.ten=(me.ten||0)+(ten-(me.ten||0))*Math.min(1,dt*3);
  som.clima(.2+.22*ten,ten);
  cor-=dt;if(cor<=0&&on){cor=1.15-.78*ten;if(ten>.12)som.coracao(.12+.5*ten);}
  if(rp&&d<11&&rp.st!=='cansado'){passoR-=dt;if(passoR<=0){passoR=rp.st==='caca'?.26:.52;som.patada(.5*(1-d/11)*(caca?1.2:.8),pan);}}
  if(caca&&on){mus-=dt;if(mus<=0){mus=.19;som.nota([110,110,116.5,110,110,130.8,116.5,103.8][musI++%8]);}}else mus=0;
  if(!on||J.fase!=='jogo')return;semQ+=dt;susT-=dt;if(pisca>0)pisca-=dt;
  if(susT<=0&&!caca){var s=NV[J.nivel].sus;susT=rnd(s[0],s[1]);var r=Math.random(),l=Math.random()<.5?-1:1;
    if(r<.2){som.arranha(.3,l*.9);}
    else if(r<.36){som.range(.5,l*.7);pisca=.9;}
    else if(r<.52){bicho={x:me.x-l*7,y:me.y+rnd(-2.4,2.4),v:l*7.5,t:2.2};som.chiado(.07,-l*.7);}
    else if(r<.68){var a=me.ang+Math.PI+rnd(-.8,.8);olhos={x:me.x+Math.cos(a)*3.6,y:me.y+Math.sin(a)*3.2,t:0};som.arranha(.14,Math.cos(a));}
    else if(r<.8){diz(FALAS[Math.random()*FALAS.length|0],1);som.range(.35,l);}
    else if(d>7){assomb={t:0,l:l};som.pancada(.8,l*.5);som.chiado(.09,l*.5);}
    else som.pancada(.6,l);}
  if(bicho){bicho.t-=dt;bicho.x+=bicho.v*dt;if(bicho.t<0)bicho=null;}
  if(olhos){olhos.t+=dt;if(olhos.t>2.4)olhos=null;}
  if(assomb){assomb.t+=dt;if(assomb.t>.75)assomb=null;}
}

/* ================= DESENHO ================= */
var chao=null;
function fazChao(){
  var e=1.5;chao=document.createElement('canvas');chao.width=W*T*e;chao.height=H*T*e;var c=chao.getContext('2d');c.scale(e,e);c.fillStyle='#07040b';c.fillRect(0,0,W*T,H*T);
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){var g=G[y*W+x],i=sala(x,y),px=x*T,py=y*T;
    if(g===1)continue;
    c.fillStyle=SALAS[i][1];c.fillRect(px,py,T,T);c.fillStyle='rgba(255,235,200,.13)';c.fillRect(px,py,T,T);var h=(x*73+y*151+x*y*7)%17;
    c.fillStyle='rgba(0,0,0,'+(((x+y)%2)*.1+h*.005)+')';c.fillRect(px,py,T,T);
    c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=2;
    if(i===0||i===3||i===7){c.beginPath();for(var k=0;k<3;k++){c.moveTo(px,py+k*16);c.lineTo(px+T,py+k*16);}c.moveTo(px+(h*11%T),py+(h%3)*16);c.lineTo(px+(h*11%T),py+(h%3)*16+16);c.stroke();}
    else if(i===6){c.fillStyle='rgba(120,160,70,.3)';for(k=0;k<4;k++)c.fillRect(px+(h*7+k*13)%44,py+(h*5+k*11)%44,3,6);}
    else c.strokeRect(px,py,T,T);
    if(h===3){c.fillStyle='rgba(15,4,8,.4)';c.beginPath();c.ellipse(px+22,py+26,17,9,h,0,TAU);c.fill();}
    if(h===11){c.strokeStyle='rgba(20,8,10,.6)';c.lineWidth=3;c.beginPath();for(k=0;k<3;k++){c.moveTo(px+10+k*10,py+8);c.lineTo(px+5+k*10,py+36);}c.stroke();}
  }
  // paredes: frente visível abaixo de cada parede
  for(y=0;y<H;y++)for(x=0;x<W;x++)if(G[y*W+x]===1){px=x*T;py=y*T;var f=y<H-1&&G[(y+1)*W+x]!==1;
    c.fillStyle='#1d1226';c.fillRect(px,py,T+.5,T+.5);
    if(f){var q=SALAS[sala(x,y+1)][1];c.fillStyle=q;c.fillRect(px,py+8,T+.5,T-8);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(px,py+8,T+.5,T-8);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(px,py+T-9,T+.5,9);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(px+(x%2?0:T/2),py+8,2,T-17);
      if((x*7+y*3)%11===2){c.strokeStyle='rgba(20,6,12,.7)';c.lineWidth=3;c.lineCap='round';c.beginPath();for(k=0;k<4;k++){c.moveTo(px+8+k*9,py+14);c.lineTo(px+3+k*9,py+34);}c.stroke();}}}
  c.textAlign='center';c.font='800 21px "Baloo 2",sans-serif';
  SALAS.forEach(function(s,i){var x=(1+i%3*14+2.6)*T,y=((i/3|0)*10+.68)*T,w=c.measureText(s[0]).width+20;c.fillStyle='#120a18';c.fillRect(x-w/2,y-18,w,25);c.fillStyle=i===5?'#ff5a50':'#e9d9b8';c.fillText(s[0],x,y);});
  var n=[[34.5,15.5],[37,14.6]];n.forEach(function(p){c.strokeStyle='#8a6a3c';c.lineWidth=3;for(var k=0;k<60;k++){var a=k*2.4,r=22+k%7*5;c.beginPath();c.arc(p[0]*T,p[1]*T,r,a,a+.9);c.stroke();}});
}
function estante(c,x,y,i,h){var p=x*T,q=y*T;c.fillStyle='rgba(0,0,0,.4)';c.fillRect(p-2,q+T-8,T+4,12);
  c.fillStyle=i===2?'#5f7f92':'#6b4a2c';c.fillRect(p,q-36,T,T+34);c.fillStyle=i===2?'#89adc0':'#8a6238';c.fillRect(p,q-36,T,14);c.fillStyle='#1c1016';c.fillRect(p+4,q-18,T-8,24);c.fillRect(p+4,q+12,T-8,24);
  var cs=[['#c98b45','#d9a860'],['#8a3a3a','#4a6a8a'],['#a9d4e6','#dff4ff'],['#b5733a','#8a5a2a'],['#e2632e','#d62b30'],['#59424a','#3b2a30'],['#7fa53a','#5b8a35'],['#9b7a4a','#6b5a3a'],['#4d6b60','#3a5148']][i];
  for(var k=0;k<4;k++){c.fillStyle=cs[(k+h)%2];c.beginPath();c.arc(p+10+k*9.5,q+1,5.5,0,TAU);c.arc(p+10+((k+h)%4)*9.5,q+31,5.5,0,TAU);c.fill();}
  c.strokeStyle='#120a10';c.lineWidth=2.5;c.strokeRect(p,q-36,T,T+34);}
function caixote(c,x,y,i){var p=x*T,q=y*T;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(p,q+T-6,T,8);
  if(i===6){c.fillStyle='#3a2416';c.fillRect(p,q+6,T,T-8);c.fillStyle='#4f8a35';for(var k=0;k<3;k++){c.beginPath();c.ellipse(p+9+k*15,q+14,7,13,(k-1)*.4,0,TAU);c.fill();}c.fillStyle='#d62b30';c.beginPath();c.arc(p+16,q+22,4,0,TAU);c.arc(p+34,q+20,4,0,TAU);c.fill();return;}
  c.fillStyle='#7a5530';c.fillRect(p+2,q-2,T-4,T);c.fillStyle='#96703f';c.fillRect(p+2,q-2,T-4,16);c.strokeStyle='#2a180c';c.lineWidth=2.5;c.strokeRect(p+2,q-2,T-4,T);c.beginPath();c.moveTo(p+2,q+14);c.lineTo(p+T-2,q+14);c.moveTo(p+2,q+30);c.lineTo(p+T-2,q+30);c.stroke();}
function barrilD(c,b,gente,t){var p=b.x*T+(gente?Math.sin(t*22)*(Math.sin(t*1.7)>.7?1.5:0):0),q=b.y*T;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(p,q+20,24,9,0,0,TAU);c.fill();
  c.fillStyle='#7d4f28';c.strokeStyle='#24130a';c.lineWidth=3;c.beginPath();c.moveTo(p-18,q-30);c.quadraticCurveTo(p-28,q-4,p-18,q+22);c.lineTo(p+18,q+22);c.quadraticCurveTo(p+28,q-4,p+18,q-30);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#a9a2ae';c.lineWidth=4;c.beginPath();c.moveTo(p-22,q-16);c.lineTo(p+22,q-16);c.moveTo(p-22,q+9);c.lineTo(p+22,q+9);c.stroke();c.fillStyle='#3a2110';c.strokeStyle='#24130a';c.lineWidth=3;c.beginPath();c.ellipse(p,q-30,18,7,0,0,TAU);c.fill();c.stroke();
  if(gente){c.fillStyle='#0a0508';c.fillRect(p-13,q-8,26,10);c.fillStyle='#fff';c.beginPath();c.arc(p-6,q-3,4,0,TAU);c.arc(p+6,q-3,4,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.arc(p-6,q-3,1.7,0,TAU);c.arc(p+6,q-3,1.7,0,TAU);c.fill();}}
function queijoD(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.strokeStyle='#5a3206';c.lineWidth=3;c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-18,8);c.lineTo(-18,-4);c.lineTo(14,-14);c.quadraticCurveTo(20,-8,18,-2);c.lineTo(18,8);c.closePath();c.fill();c.stroke();c.fillStyle='#ffe38a';c.beginPath();c.moveTo(-18,-4);c.lineTo(14,-14);c.quadraticCurveTo(20,-8,18,-2);c.closePath();c.fill();c.stroke();c.fillStyle='#d99412';[[-9,3,3],[2,2,4],[11,4,2.5]].forEach(function(b){c.beginPath();c.arc(b[0],b[1],b[2],0,TAU);c.fill();});c.restore();}
function gaiola(c,x,y,res){c.strokeStyle='#8f8798';c.lineWidth=4;c.lineCap='round';c.beginPath();for(var i=-2;i<3;i++){c.moveTo(x+i*13,y+8);c.lineTo(x+i*13,y-72+i*i*3);}c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(x-30,y+8);c.lineTo(x+30,y+8);c.moveTo(x-28,y-60);c.quadraticCurveTo(x,y-86,x+28,y-60);c.stroke();
  if(res>0){c.strokeStyle='#86d86f';c.lineWidth=7;c.beginPath();c.arc(x,y-34,42,-TAU/4,-TAU/4+TAU*res);c.stroke();}}
/* bonecos viram figurinhas prontas para o jogo ficar leve */
var FIG={};
function boneco(c,ch,x,y,t,o){
  var f=o.medo?'m':o.mv?Math.floor(t*(o.corre?13:8))%4:(t%4>3.85?'b':'p'),k=ch+f,s=.27;
  if(!FIG[k]){var g=FIG[k]=document.createElement('canvas'),e=DPR*Math.max(1,Z);g.e=e;g.width=450*s*e;g.height=480*s*e;var q=g.getContext('2d');q.scale(e,e);Turma.desenha(q,ch,170*s,450*s,s,{leg:typeof f==='number'?[0,1,0,-1][f]:0,bob:typeof f==='number'&&f%2?-7:0,tilt:typeof f==='number'?[0,.04,0,-.04][f]:0,blink:f==='b',medo:f==='m',t:typeof f==='number'?f*.4:.3});}
  g=FIG[k];c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y,20,7,0,0,TAU);c.fill();c.save();c.translate(x,y);if(o.flip)c.scale(-1,1);c.drawImage(g,-170*s,-450*s,g.width/g.e,g.height/g.e);c.restore();}
function raio(x,y,a,m){var dx=Math.cos(a)*.14,dy=Math.sin(a)*.14,n=m/.14|0;for(var i=0;i<n;i++){x+=dx;y+=dy;var g=cel(x,y);if(g===1||g===2){x+=dx*5;y+=dy*5;break;}}return[x,y];}
function desenha(t,dt){
  var p=J.ps[me.id],k,alvo=me;
  if(p&&(p.st==='fora'||!p)){for(k in J.ps)if(J.ps[k].st==='ok'){alvo=vis[k]||J.ps[k];break;}}
  var fx=alvo===me?Math.cos(me.ang)*1.1:0,fy=alvo===me?Math.sin(me.ang)*1.1:0,sv=1-Math.exp(-dt*5);
  cam.x+=(alvo.x+fx-cam.x)*sv;cam.y+=(alvo.y+fy-cam.y)*sv;
  var treme=calmo?0:(me.ten||0)>.75?((me.ten-.75)*10):0,sx=VW/2-cam.x*T*Z+rnd(-treme,treme),sy=VH/2-cam.y*T*Z+rnd(-treme,treme);
  X.setTransform(DPR,0,0,DPR,0,0);X.fillStyle='#07040b';X.fillRect(0,0,VW,VH);X.translate(sx,sy);X.scale(Z,Z);X.drawImage(chao,0,0,W*T,H*T);
  var x0=Math.floor(-sx/Z/T)-1,x1=Math.ceil((VW-sx)/Z/T)+1,y0=Math.floor(-sy/Z/T)-1,y1=Math.ceil((VH-sy)/Z/T)+2,L=[];
  function por(y,f){L.push([y,f]);}
  for(var y=Math.max(0,y0);y<Math.min(H,y1);y++)for(var x=Math.max(0,x0);x<Math.min(W,x1);x++)(function(x,y,g){if(g===2)por(y+.98,function(){estante(X,x,y,sala(x,y),x*5+y);});if(g===3)por(y+.95,function(){caixote(X,x,y,sala(x,y));});})(x,y,G[y*W+x]);
  // porta de saída
  X.fillStyle=J.porta?'#cfeaff':'#5a3a22';X.fillRect(0,14*T,T*.95,3*T);if(!J.porta){X.strokeStyle='#1c0f08';X.lineWidth=5;X.strokeRect(2,14*T+2,T*.95-4,3*T-4);X.beginPath();for(k=0;k<4;k++){X.moveTo(0,(14.4+k*.75)*T);X.lineTo(T*.95,(14.7+k*.75)*T);}X.stroke();}
  // posições suaves
  var amigos=[];for(k in J.ps){var q=J.ps[k],v=vis[k]||(vis[k]={x:q.x,y:q.y,ang:q.ang});if(+k===me.id){v.x=me.x;v.y=me.y;v.ang=me.ang;v.luz=me.luz;v.esc=me.esc;v.mv=me.mv;v.corre=me.corre;}
    else{if(dist(v,q)>4){v.x=q.x;v.y=q.y;}var z=1-Math.exp(-dt*(modo==='solo'||Sala.direto(modo==='mestre'?+k:0)?14:5));v.x+=(q.x-v.x)*z;v.y+=(q.y-v.y)*z;v.ang+=Math.atan2(Math.sin(q.ang-v.ang),Math.cos(q.ang-v.ang))*z;v.luz=q.luz;v.esc=q.esc;v.mv=q.mv;v.corre=q.corre;}
    v.st=q.st;v.res=q.res;v.char=q.char;v.nome=q.nome;v.id=q.id;if(Math.abs(Math.cos(v.ang))>.25)v.flip=Math.cos(v.ang)<0;if(q.st!=='fora')amigos.push(v);}
  for(k in vis)if(k[0]!=='r'&&!J.ps[k])delete vis[k];
  BARRIS.forEach(function(b){if(b.x<x0||b.x>x1||b.y<y0||b.y>y1)return;var g=amigos.some(function(a){return a.esc&&dist(a,b)<.4;});por(b.y+.4,function(){barrilD(X,b,g,t);});});
  J.q.forEach(function(q,i){if(!q.ok)por(q.y+.2,function(){queijoD(X,q.x*T,q.y*T+Math.sin(t*3+i)*4,1);});});
  var medo=(me.ten||0)>.62;
  amigos.forEach(function(a){if(a.esc)return;por(a.y,function(){boneco(X,a.char,a.x*T,a.y*T+8,t+a.id,{mv:a.mv&&a.st==='ok',corre:a.corre,flip:a.flip,medo:a.st!=='ok'||medo&&!a.mv&&a.id===me.id});if(a.st==='preso')gaiola(X,a.x*T,a.y*T,a.res);});});
  var ratos=J.ratos.map(function(r,i){var v=vis['r'+i]||(vis['r'+i]={x:r.x,y:r.y});if(modo!=='amigo'||dist(v,r)>4){v.x=r.x;v.y=r.y;}else{var z=1-Math.exp(-dt*(Sala.direto(0)?12:5));v.x+=(r.x-v.x)*z;v.y+=(r.y-v.y)*z;}if(Math.abs(Math.cos(r.ang))>.2)v.flip=Math.cos(r.ang)<0;v.st=r.st;return v;});
  ratos.forEach(function(r){por(r.y+.1,function(){X.fillStyle='rgba(0,0,0,.5)';X.beginPath();X.ellipse(r.x*T,r.y*T+8,36,12,0,0,TAU);X.fill();Turma.ratao(X,r.x*T,r.y*T+10,.31,t,{v:r.st!=='cansado',caca:r.st==='caca',flip:r.flip});});});
  if(bicho)por(bicho.y,function(){Turma.ratinho(X,bicho.x*T,bicho.y*T,1,t,bicho.v<0);});
  L.sort(function(a,b){return a[0]-b[0];});L.forEach(function(l){l[1]();});

  // ---- escuridão ----
  var h=.5;K.setTransform(1,0,0,1,0,0);K.globalCompositeOperation='source-over';K.clearRect(0,0,dk.width,dk.height);K.fillStyle='rgba(4,2,10,'+NV[J.nivel].esc+')';K.fillRect(0,0,dk.width,dk.height);
  K.setTransform(Z*h,0,0,Z*h,sx*h,sy*h);K.globalCompositeOperation='destination-out';
  function halo(x,y,r,a){var g=K.createRadialGradient(x*T,y*T,0,x*T,y*T,r*T);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');K.fillStyle=g;K.beginPath();K.arc(x*T,y*T,r*T,0,TAU);K.fill();}
  var feixes=[],fr=pisca>0&&!calmo?(Math.sin(pisca*14)>.1?.35:1):1;
  amigos.forEach(function(a){if(a.x<x0-8||a.x>x1+8||a.y<y0-8||a.y>y1+8)return;halo(a.x,a.y-.5,a.esc?1.5:a.luz?1.9:2.5,a.esc?.55:.6);
    if(a.luz&&!a.esc&&a.st==='ok'){var R=7.4,ab=.62,g=K.createRadialGradient(a.x*T,(a.y-.4)*T,0,a.x*T,(a.y-.4)*T,R*T);g.addColorStop(0,'rgba(0,0,0,'+.95*fr+')');g.addColorStop(.6,'rgba(0,0,0,'+.8*fr+')');g.addColorStop(1,'rgba(0,0,0,0)');
      [[ab,1],[ab*1.25,.35]].forEach(function(w,j){var f=new Path2D();f.moveTo(a.x*T,(a.y-.4)*T);for(var i=0;i<=44;i++){var e=raio(a.x,a.y-.15,a.ang-w[0]+w[0]*2*i/44,R);f.lineTo(e[0]*T,(e[1]-.25)*T);}f.closePath();K.globalAlpha=w[1];K.fillStyle=g;K.fill(f);if(!j&&a.id===me.id)feixes.push([f,a,R]);});K.globalAlpha=1;}});
  J.q.forEach(function(q,i){if(!q.ok)halo(q.x,q.y,.85,.42+.14*Math.sin(t*3+i));});if(J.porta)halo(.6,15.5,3.6,.85);
  for(k in J.ps)if(J.ps[k].st==='preso')halo(J.ps[k].x,J.ps[k].y-.5,1.6,.6);
  X.save();X.setTransform(DPR,0,0,DPR,0,0);X.drawImage(dk,0,0,dk.width*2,dk.height*2);X.restore();

  X.globalCompositeOperation='lighter';feixes.forEach(function(f){var a=f[1],g=X.createRadialGradient(a.x*T,(a.y-.4)*T,0,a.x*T,(a.y-.4)*T,f[2]*T);g.addColorStop(0,'rgba(255,214,140,'+.3*fr+')');g.addColorStop(.6,'rgba(255,205,130,'+.13*fr+')');g.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=g;X.fill(f[0]);});X.globalCompositeOperation='source-over';
  // ---- coisas que brilham no escuro ----
  function brilha(x,y,s,a){[-1,1].forEach(function(q){var cx=x+q*13*s,g=X.createRadialGradient(cx,y,0,cx,y,15*s);g.addColorStop(0,'rgba(255,190,90,'+a+')');g.addColorStop(.25,'rgba(255,40,30,'+a*.95+')');g.addColorStop(1,'rgba(180,0,10,0)');X.fillStyle=g;X.beginPath();X.arc(cx,y,15*s,0,TAU);X.fill();});}
  ratos.forEach(function(r){var d=dist(r,me);if(d<11&&vista(me,r)&&r.st!=='cansado')brilha(r.x*T,r.y*T-100,1,lim(1.3-d/11,0,1));});
  if(olhos)brilha(olhos.x*T,olhos.y*T-50,.8,Math.sin(olhos.t/2.4*Math.PI)*(olhos.t%1.1<.09?0:.9));
  X.font='600 15px Fredoka';X.textAlign='center';amigos.forEach(function(a){if(a.id===me.id||a.esc)return;var y=a.y*T-112;X.lineWidth=4;X.strokeStyle='#07040b';X.strokeText(a.nome||EL[a.char].nome,a.x*T,y);X.fillStyle=a.st==='preso'?'#ff8080':'#f3ead9';X.fillText(a.nome||EL[a.char].nome,a.x*T,y);});

  // ---- tela ----
  X.setTransform(DPR,0,0,DPR,0,0);
  if(assomb){var u=assomb.t/.75,ax=assomb.l>0?-VW*.4+u*VW*1.8:VW*1.4-u*VW*1.8;X.globalAlpha=.93*Math.sin(u*Math.PI);X.save();X.beginPath();X.rect(0,0,VW,VH);X.clip();Turma.ratao(X,ax,VH*1.12,VH/430,t,{v:1,flip:assomb.l<0});X.restore();X.globalAlpha=1;}
  var ve=X.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.72),pu=.5+.5*Math.sin(t*(4+6*(me.ten||0)));ve.addColorStop(0,'rgba(60,0,8,0)');ve.addColorStop(1,'rgba(130,0,14,'+(me.ten||0)*(.35+.3*pu)+')');X.fillStyle=ve;X.fillRect(0,0,VW,VH);
  setas(t,sx,sy);
  if(joy){X.strokeStyle='rgba(243,234,217,.35)';X.lineWidth=3;X.beginPath();X.arc(joy.x,joy.y,56,0,TAU);X.stroke();X.fillStyle='rgba(243,234,217,.5)';X.beginPath();X.arc(joy.x+joy.dx*56,joy.y+joy.dy*56,24,0,TAU);X.fill();}
  if(pulo)susto(dt,t);
}
function setas(t,sx,sy){
  var p=J.ps[me.id];if(!p||p.st!=='ok')return;
  function seta(o,cr,txt){var x=o.x*T*Z+sx,y=o.y*T*Z+sy,m=64;if(x>m&&x<VW-m&&y>m&&y<VH-m)return;var a=Math.atan2(y-VH/2,x-VW/2),hx=VW/2-46,hy=VH/2-110,e=Math.min(hx/Math.abs(Math.cos(a)||.001),hy/Math.abs(Math.sin(a)||.001)),cx=VW/2+Math.cos(a)*e,cy=VH/2+Math.sin(a)*e;
    X.save();X.translate(cx,cy);X.rotate(a);X.scale(1+Math.sin(t*6)*.08,1);X.fillStyle=cr;X.strokeStyle='#07040b';X.lineWidth=4;X.lineJoin='round';X.beginPath();X.moveTo(20,0);X.lineTo(-10,-15);X.lineTo(-3,0);X.lineTo(-10,15);X.closePath();X.stroke();X.fill();X.restore();
    X.font='600 14px Fredoka';X.textAlign='center';X.lineWidth=4;X.strokeStyle='#07040b';X.strokeText(txt,cx,cy+32);X.fillStyle=cr;X.fillText(txt,cx,cy+32);}
  if(J.porta)seta({x:.6,y:15.5},'#9fe0ff','saída');
  else if(semQ>[14,24,40][J.nivel]){var m=null,d=1e9;J.q.forEach(function(q){if(!q.ok&&dist(q,me)<d){d=dist(q,me);m=q;}});if(m)seta(m,'#ffc93c','queijo');}
  for(var k in J.ps)if(J.ps[k].st==='preso')seta(J.ps[k],'#ff8080',J.ps[k].nome||'amigo');
}
function susto(dt,t){
  pulo.t+=dt;var u=pulo.t,g=u<.12?u/.12:1,e=Math.min(VW,VH)/300*(.25+g*.85+Math.sin(u*2)*.06),s=calmo?0:Math.max(0,1.5-u)*14,a=u>pulo.d-.4?Math.max(0,(pulo.d-u)/.4):1;
  X.globalAlpha=a;X.fillStyle='#0a0206';X.fillRect(0,0,VW,VH);var f=X.createRadialGradient(VW/2,VH/2,10,VW/2,VH/2,Math.max(VW,VH)*.6);f.addColorStop(0,'#5c0a14');f.addColorStop(1,'rgba(10,2,6,0)');X.fillStyle=f;X.fillRect(0,0,VW,VH);
  X.save();X.translate(VW/2+rnd(-s,s),VH*.46+rnd(-s,s));X.scale(e,e);Turma.cara(X,t*4,lim(g*.7+.3*Math.sin(u*17),0,1));X.restore();X.globalAlpha=1;
  if(u>=pulo.d){pulo=null;var p=J.ps[me.id];if(p&&J.fase==='jogo'){if(J.solo)diz(p.vidas===1?'Última vida!':'Você tem '+p.vidas+' vidas',1);else diz('Você está na gaiola! Espere um amigo',1);}}
}
var hudT='';
function hud(){
  var f=J.q.filter(function(q){return q.ok;}).length,p=J.ps[me.id]||{},s=f+'/'+J.q.length+'|'+p.vidas+'|';for(var k in J.ps)s+=k+J.ps[k].st+J.ps[k].char;
  if(s!==hudT){hudT=s;$('hQ').textContent='🧀 '+f+' de '+J.q.length;$('hV').style.display=J.solo?'':'none';$('hV').textContent='❤️'.repeat(Math.max(0,p.vidas||0))||'💀';
    var a=$('amigos');a.textContent='';if(!J.solo)for(k in J.ps){var e=document.createElement('span');e.className=J.ps[k].st;e.title=J.ps[k].nome;e.appendChild(retrato(J.ps[k].char,72,J.ps[k].st==='preso'));a.appendChild(e);}}
  $('fol').firstElementChild.style.cssText='width:'+me.fol*100+'%;background:'+(me.exausto?'#ff4a4a':'#7fd3ff');
  var q=me.esc||p.st==='ok'&&barril();$('bEsc').style.display=q?'block':'none';$('bEsc').lastElementChild.textContent=me.esc?'Sair':'Esconder';
}
var msgT;function diz(s,mau){var m=$('msg');m.textContent=s;m.className='on'+(mau?' mau':'');clearTimeout(msgT);msgT=setTimeout(function(){m.className=mau?'mau':'';},2600);}

/* ================= CAPA ================= */
function capa(t){
  var c=$('capa').getContext('2d'),w=VW,land=VW>VH&&VH<521,h=land?VH:Math.max(VH*.38,220)+70,x=land?w*.25:w/2;c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle='#150c1f';c.fillRect(0,0,w,VH);
  var e=Math.min(w/390,1.5)*(land?.8:1),b=calmo?0:Math.sin(t*1.3)*5;
  c.save();c.translate(x,h*.66+b);c.scale(e*.92,e*.92);Turma.cara(c,t*.6,.16+.1*Math.sin(t*1.3));c.restore();
  var px=x-(land?90:w*.3),py=h-24,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(21,12,31,.93)');g.addColorStop(.42,'rgba(21,12,31,.62)');g.addColorStop(1,'rgba(21,12,31,.25)');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.globalCompositeOperation='lighter';var a=-.62+(calmo?0:Math.sin(t*.7)*.16),l=c.createRadialGradient(px+24,py-60,5,px+24,py-60,h*.95);l.addColorStop(0,'rgba(255,225,150,.42)');l.addColorStop(1,'rgba(255,225,150,0)');c.fillStyle=l;c.beginPath();c.moveTo(px+24,py-60);c.arc(px+24,py-60,h,a-.3,a+.3);c.fill();c.restore();
  Turma.desenha(c,eu.char,px,py,.37*Math.min(e,1.2),{t:t,medo:t%5>3.4,blink:t%3>2.9});
}
function retrato(i,n,medo){var c=document.createElement('canvas');c.width=c.height=n;var k=n/250;Turma.desenha(c.getContext('2d'),i,n/2,EL[i].ovo?n*1.32:n*1.68,k*(EL[i].ovo?1.02:1.0),{t:.3,medo:medo});return c;}

/* ================= TELAS ================= */
function mostra(n){tela=n;['menu','como','entra','espera','fim'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('hud').classList.toggle('on',n==='jogo');cv.style.display=n==='jogo'?'block':'none';$('capa').style.display=n==='menu'?'block':'none';$(n==='jogo'?'hud':n).scrollTop=0;if(n!=='jogo')som.clima(n==='menu'?.12:.05,0);}
var trava=null;function acorda(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){trava=l;}).catch(function(){});}
function dorme(){if(trava){trava.release().catch(function(){});trava=null;}}
function escolhe(i){eu.char=i;ls('ratao_char',i);var o=EL[i],q=$('quem');q.textContent='Você é ';var b=document.createElement('b');b.textContent=o.nome;q.appendChild(b);[].forEach.call($('elenco').children,function(e,k){e.setAttribute('aria-pressed',k===i);});}
EL.forEach(function(o,i){var b=document.createElement('button');b.className='cara';b.setAttribute('aria-label',o.nome);b.appendChild(retrato(i,130));b.onclick=function(){som.liga();som.passo(.3);escolhe(i);};$('elenco').appendChild(b);});
function nivel(n){eu.nivel=n;ls('ratao_nivel',n);[].forEach.call($('medo').children,function(e,k){e.setAttribute('aria-pressed',k===n);});}
[].forEach.call($('medo').children,function(e,k){e.onclick=function(){nivel(k);};});
$('bSolo').onclick=function(){som.liga();solo();};
function solo(){novoJogo([{id:0,nome:'',char:eu.char}],eu.nivel);comeca('solo');}
$('bComo').onclick=function(){mostra('como');};
[].forEach.call(document.querySelectorAll('[data-volta]'),function(b){b.onclick=function(){mostra('menu');};});
var ERR={nao_existe:'Não achei essa sala. Confira o código.',cheia:'A sala já tem 8 jogadores.',comecou:'O jogo dessa sala já começou. Espere a próxima rodada.',cheio:'Não consegui criar a sala. Tente de novo.',rede:'A internet caiu.',fora:'Você saiu da sala.'};
var criando=false;
function abreEntra(cria,cod){som.liga();$('avMenu').textContent='';Sala.temServidor().then(function(ok){if(!ok){$('avMenu').textContent='As salas com código só funcionam no site gagaguigui.com.br.';return;}
  criando=cria;$('entraT').textContent=cria?'Criar sala':'Entrar na sala';$('cxCod').style.display=cria?'none':'';$('bVai').textContent=cria?'Criar sala':'Entrar';$('avEntra').textContent='';$('inNome').value=ls('ratao_nome')||'';$('inNome').placeholder=EL[eu.char].curto||EL[eu.char].nome;if(cod)$('inCod').value=cod;mostra('entra');});}
$('bCriar').onclick=function(){abreEntra(true);};var convite='';$('bEntrar').onclick=function(){abreEntra(false,convite);};
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bSite').href='https://gagaguigui.com.br/';
$('inCod').oninput=function(){this.value=this.value.replace(/\D/g,'').slice(0,5);};
$('bVai').onclick=function(){
  var nm=$('inNome').value.trim().slice(0,12),b=this;ls('ratao_nome',nm);nm=nm||(EL[eu.char].curto||EL[eu.char].nome).slice(0,12);var cod=$('inCod').value;
  if(!criando&&cod.length!==5){$('avEntra').textContent='O código tem 5 números.';return;}
  b.disabled=true;(criando?Sala.criar(nm,eu.char):Sala.entrar(cod,nm,eu.char)).then(function(r){if(!r.ok){$('avEntra').textContent=ERR[r.erro]||'Algo deu errado. Tente de novo.';return;}if(!criando&&r.char!==eu.char)aviso=nomeDe(eu.char)+' já está com alguém. Escolha outro aqui embaixo!';meu=r.char==null?eu.char:r.char;lobby();})
  .catch(function(){$('avEntra').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;});
};
var meu=-1,aviso='',vestindo=false;
function nomeDe(i){return EL[i].curto||EL[i].nome;}
function avisa(t){aviso=t;$('avEsp').textContent=t||'Toque para trocar de personagem. Não pode repetir!';}
EL.forEach(function(o,i){var b=document.createElement('button');b.className='cara';b.setAttribute('aria-label',o.nome);b.appendChild(retrato(i,130));b.onclick=function(){
  if(vestindo||i===meu)return;vestindo=true;som.passo(.3);Sala.vestir(i).then(function(r){
    if(r.ok){meu=i;avisa('Você é '+o.nome+'!');}else avisa(r.erro==='repetido'?o.nome+' já está com '+(r.quem===nomeDe(i)?'alguém':r.quem)+'. Escolha outro!':ERR[r.erro]||'Não deu. Tente de novo.');pinta();
  }).catch(function(){avisa('Sem conexão. Tente de novo.');}).finally(function(){setTimeout(function(){vestindo=false;},1000);});};$('elenco2').appendChild(b);});
function pinta(){var u={};Sala.js.forEach(function(j){if(j.id!==Sala.id)u[j.char]=1;});[].forEach.call($('elenco2').children,function(e,k){e.setAttribute('aria-pressed',k===meu);e.classList.toggle('usado',k!==meu&&!!u[k]);});}
function lobby(){avisa(aviso);J=null;me=null;Sala.estado=null;if(Sala.id===0)Sala.fase='espera';$('cod').textContent=Sala.code;$('bComeca').style.display=Sala.id===0?'':'none';vagasT='';vagas(Sala.js);mostra('espera');}
var vagasT='';
function vagas(js){
  var e0=js.filter(function(j){return j.id===Sala.id;})[0];if(e0&&!vestindo&&e0.char!==meu){if(meu>=0)avisa('Seu personagem mudou: agora você é '+EL[e0.char].nome+'!');meu=e0.char;}pinta();
  var s=JSON.stringify(js.map(function(j){return[j.id,j.nome,j.char];}));$('bComeca').disabled=js.length<2;$('dEsp').textContent=Sala.id===0?(js.length<2?'Esperando pelo menos 1 amigo':js.length+' na sala. Nível: '+['Medinho','Medo','Pavor'][eu.nivel]+'. Não feche esta tela durante o jogo.'):'Esperando quem criou a sala começar';
  if(s===vagasT)return;vagasT=s;var v=$('vagas');v.textContent='';for(var i=0;i<8;i++){var e=document.createElement('div'),j=js[i];e.className='vaga'+(j?'':' x');if(j){e.appendChild(retrato(j.char,144));e.appendChild(document.createTextNode(j.nome));}else e.textContent='vaga';v.appendChild(e);}
}
$('bConv').onclick=function(){var b=this,u=location.origin+location.pathname+'?sala='+Sala.code,tx='Vem fugir do Ratão comigo! Código '+Sala.code+': '+u;
  if(navigator.share)navigator.share({text:tx}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(tx).then(function(){b.textContent='Convite copiado!';setTimeout(function(){b.textContent='Copiar convite';},1800);}).catch(function(){});};
if(navigator.share)$('bConv').textContent='Mandar convite';
$('bComeca').onclick=function(){som.liga();var l=Sala.js.filter(function(j){return j.visto<10||j.id===0;});if(l.length<2)return;Sala.fase='jogo';novoJogo(l,eu.nivel);comeca('mestre');};
$('bDeixa').onclick=sairTudo;
function sairTudo(){meu=-1;aviso='';Sala.sair();Sala.estado=null;J=me=null;dorme();mostra('menu');}
var certeza=0;$('bSai').onclick=function(){if(Date.now()-certeza<2600)return sairTudo();certeza=Date.now();diz('Toque no ✕ de novo para sair');};
Sala.ao.lista=function(js){if(tela==='espera')vagas(js);var h=js.filter(function(j){return j.id===0;})[0];
  if(Sala.id!==0&&(!h||h.visto>20)){sairTudo();$('avMenu').textContent='Quem criou a sala saiu.';}
  if(modo==='mestre'&&J&&tela==='jogo')for(var k in J.ps)if(+k&&!js.some(function(j){return j.id===+k;}))J.ps[k].ouvi=-1e9;};
Sala.ao.estado=function(de,d){if(Sala.id===0){if(J)lerAmigo(de,d);}else if(de===0&&d.g){if(d.g!==velho)lerFoto(d);}};
Sala.ao.caiu=function(e){sairTudo();$('avMenu').textContent=ERR[e]||'A conexão caiu.';};
var velho=0;
function acaba(){
  var g=J.venceu,f=J.q.filter(function(q){return q.ok;}).length,p=J.ps[me.id],s=J.t|0;dorme();velho=J.gid;
  g?som.ganhou():som.perdeu();$('fT').textContent=g?(p&&p.st!=='fora'?'A turma escapou!':'Você escapou!'):'O Ratão venceu…';$('fT').style.color=g?'var(--queijo)':'var(--sangue)';
  $('fD').textContent=g?'A quitanda está salva até a próxima noite.':'A quitanda é dele esta noite.';$('fQ').textContent=f+'/'+J.q.length;$('fTp').textContent=(s/60|0)+':'+('0'+s%60).slice(-2);
  var c=$('fC').getContext('2d');c.clearRect(0,0,520,460);if(g){Turma.desenha(c,p?p.char:eu.char,260,440,.95,{t:.3});queijoD(c,400,380,3);queijoD(c,120,400,2.4);}else{Turma.ratao(c,300,450,.86,1,{caca:1});Turma.desenha(c,p?p.char:eu.char,110,450,.42,{medo:1});}
  $('bDeNovo').style.display='';$('bDeNovo').textContent=modo==='solo'?'Jogar de novo':'Voltar para a sala';
  if(modo==='mestre'){var ul=foto();Sala.estado=function(){ul.n=++seq+Date.now();return ul;};var n=0,iv=setInterval(function(){ul.n=++seq+Date.now();Sala.envia(ul);if(++n>12)clearInterval(iv);},120);Sala.fase='jogo';}
  mostra('fim');
}
$('bDeNovo').onclick=function(){if(modo==='solo')solo();else if(Sala.on)lobby();else mostra('menu');};
$('bMenu').onclick=sairTudo;
document.addEventListener('visibilitychange',function(){if(!document.hidden&&tela==='jogo')acorda();});

nivel(lim(eu.nivel,0,2));escolhe(eu.char);mede();fazChao();
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 21px "Baloo 2"'),document.fonts.load('600 15px Fredoka')]).then(fazChao).catch(function(){});
var cs=/[?&]sala=(\d{5})/.exec(location.search);if(cs){convite=cs[1];var be=$('bEntrar');be.textContent='Entrar na sala '+convite;be.className='bt q';be.parentNode.style.gridTemplateColumns='1fr';be.parentNode.prepend(be);$('avMenu').style.color='var(--lua)';$('avMenu').textContent='Escolha seu personagem e entre na sala!';}
if(/^localhost$|^127\./.test(location.hostname))window.__r={J:function(){return J;},me:function(){return me;},caminho:caminho,G:G,W:W,H:H,livre:livre,pensa:pensa,novo:novoJogo,set:function(f){f(J,me);}};
requestAnimationFrame(quadro);
})();
