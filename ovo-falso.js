/* ovo-falso.js — "O Falso Super Ovo" */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},T=48,TAU=Math.PI*2,som=Som,PREF=8;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(a,b){return a+Math.random()*(b-a);}function lim(v,a,b){return v<a?a:v>b?b:v;}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}function sorte(l){return l[Math.random()*l.length|0];}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
var nivel=lim(+(ls('ovo_nivel')||1),0,2),NV=[{dia:145,caca:3.2,esc:.86,sus:[13,24]},{dia:120,caca:3.8,esc:.94,sus:[9,18]},{dia:100,caca:4.25,esc:.965,sus:[6,13]}];

/* ================= PISTAS ================= */
var PRECISA=5,PISTAS=[
 {d:1,x:29.4,y:18.6,o:'pegada',n:'Pegadas de chocolate',t:'Pegadas de chocolate derretido. Elas saem da doceria, que está fechada há anos.',l:'Alguém deixou marcas perto da doceria.'},
 {d:1,x:20,y:24.5,o:'papel',n:'Papel dourado',t:'Um pedaço de papel dourado, daqueles que embrulham ovo de chocolate. Tem uma máscara azul desenhada por dentro.',l:'Tem algo brilhando na horta.'},
 {d:1,quem:0,n:'Ele não pisca',t:'A Coqui contou uma piada, e ele só ficou olhando. Sem piscar.',l:'A Coqui parece preocupada.'},
 {d:2,x:5.5,y:18.5,o:'capa',n:'A capa rasgada',t:'Um pedaço da capa verde de verdade, com cheirinho de ovo. Então de quem é a capa que ele está usando?',l:'Olhe na frente da casa do Super Ovo.'},
 {d:2,x:22.6,y:17.6,o:'poca',n:'Ele está derretendo',t:'Uma poça de chocolate, bem onde o Super Ovo ficou parado no sol.',l:'Ele ficou muito tempo parado na praça.'},
 {d:2,quem:9,n:'O jutsu esquecido',t:'O Coquinho pediu o jutsu Ovo das Sombras. Ele respondeu: "Que jutsu?"',l:'O Coquinho pediu um truque ao Super Ovo.'},
 {d:3,x:34.5,y:18.6,o:'bilhete',n:'O bilhete',t:'"SOCORRO! Estou preso embaixo da doceria. Aquele ali não sou eu. — Super Ovo"',l:'Saiu um papel pela grade da doceria.'},
 {d:3,quem:2,n:'Batidas no chão',t:'O Kiko escuta batidas embaixo da terra. Três curtas, três longas, três curtas.',l:'O Kiko não consegue dormir.'},
 {d:3,x:37.4,y:10.5,o:'mascara',n:'A máscara de verdade',t:'A máscara do Super Ovo, jogada no mato. Atrás está escrito: "Se eu sumir, procurem no escuro".',l:'Tem algo azul no mato, atrás da escola.'}];
/* moradores: posição e falas de cada dia */
var GENTE=[
 {c:0,x:11.5,y:23.5,f:['Prefeito! Contei minha melhor piada para o Super Ovo. Ele nem riu. Só ficou me olhando… sem piscar.','Ele passou a noite parado na frente da minha janela.','Eu não quero mais brincar de esconde-esconde. Ele sempre me acha.']},
 {c:2,x:13.5,y:10.5,f:['Bom dia, Prefeito! Hoje o vento está com cheiro de chocolate.','Meu sono está ruim. Acho que ouvi alguma coisa embaixo do chão.','São batidas, Prefeito! Embaixo da terra! Três curtas, três longas, três curtas. É um pedido de socorro!']},
 {c:3,x:17,y:27.5,f:['Minhas alfaces estão murchando. E só as que ele rega.','Achei a terra toda marrom hoje. Marrom e doce.','ELE É O NOSSO HERÓI. ELE É O NOSSO HERÓI.'],e:3},
 {c:4,x:26.5,y:10,f:['O Super Ovo não quis jogar bola. Disse que o sol estava forte.','ELE É O NOSSO HERÓI. ELE É O NOSSO HERÓI.','COMA O CHOCOLATE, PREFEITO.'],e:2},
 {c:5,x:25,y:13.5,f:['Hihi! O Super Ovo está com um sorriso tão grande hoje!','O sorriso dele… estava deste tamanho ontem?','SORRIA, PREFEITO. SORRIA.'],e:3},
 {c:6,x:8,y:9.5,f:['Ele me deu um bombom. Vou comer mais tarde!','O BOMBOM ESTAVA DELICIOSO. QUER UM, PREFEITO?','ELE É O NOSSO HERÓI. ELE É O NOSSO HERÓI.'],e:2},
 {c:7,x:32,y:9,f:['Pelos meus cálculos, o Super Ovo está 3 centímetros mais alto.','Eu medi de novo. Agora são 9 centímetros.','NÃO PRECISA MAIS INVESTIGAR, PREFEITO.'],e:3},
 {c:9,x:14.5,y:18.5,f:['Oi, Prefeito! O Super Ovo prometeu fazer um truque amanhã.','Pedi para ele fazer o jutsu Ovo das Sombras. Ele me olhou e disse: "Que jutsu?" O Super Ovo nunca ia esquecer!','Prefeito… não deixa ele chegar perto de mim.']},
 {c:10,x:27.5,y:20.5,f:['Pula, pula! O Super Ovo não quis pular comigo.','Ele está fazendo um barulho quando anda. Ploc. Ploc. Ploc.','Eu vi a doceria acender de noite. Mas ela não tem luz.']}];
var PERG=[
 {q:'O que você está procurando aí no chão, Prefeito?',b:'Perdi um botão do paletó!',m:'Estou juntando pistas.'},
 {q:'Você anda fazendo muitas perguntas, não é?',b:'Estou só dando bom-dia para todos.',m:'É que você está estranho.'},
 {q:'Por que você está me olhando assim?',b:'Sua capa está muito bonita hoje!',m:'Você não pisca nunca?'},
 {q:'Quer um bombom, Prefeito? Todos comeram.',b:'Obrigado, estou de barriga cheia.',m:'Você está derretendo?'},
 {q:'Você não estaria indo para a doceria, estaria?',b:'Eu? Estou indo para a horta.',m:'O que tem lá dentro?'}];

/* ================= MAPAS ================= 1 parede 2 alto (tapa a visão) 3 baixo 4 barril */
var CASAS=[['Prefeitura',16,2,8,4,'#b33a33','#f3e3c8'],['Quitanda',4,3,7,4,'#3f8a4a','#ffe9b8'],['Escola',29,3,7,4,'#3b6fa8','#e8dcc4'],['Casa do Super Ovo',3,13,5,4,'#4f9a3a','#fff7e6'],['Doceria',31,13,6,4,'#4a2440','#8d6a72'],['Casa da Coqui',4,21,5,4,'#7a4a2a','#fff'],['Padaria',30,23,6,4,'#c47a2c','#f7dcb0']];
var VILA=(function(){
  var W=40,H=31,G=new Uint8Array(W*H),B=[],arv=[];function set(x,y,v){G[y*W+x]=v;}
  for(var x=0;x<W;x++)for(var y=0;y<H;y++)if(!x||!y||x===W-1||y===H-1)set(x,y,1);
  CASAS.forEach(function(k){for(var i=0;i<k[3];i++)for(var j=0;j<k[4];j++)set(k[1]+i,k[2]+j,1);});
  [[19,14],[20,14],[19,15],[20,15]].forEach(function(p){set(p[0],p[1],3);});
  [23,26].forEach(function(y){for(var x=14;x<18;x++)set(x,y,3);for(x=22;x<26;x++)set(x,y,3);});
  [[11.5,8.5],[26.5,16.5],[10.5,19.5],[28.5,24.5],[37.5,20.5],[17.5,19.5],[2.5,10.5]].forEach(function(b){B.push({x:b[0],y:b[1]});set(b[0]|0,b[1]|0,4);});
  var poi=GENTE.concat(PISTAS.filter(function(p){return p.o;}),B,CASAS.map(function(k){return{x:k[1]+k[3]/2,y:k[2]+k[4]+.8};}),[{x:20,y:15},{x:20,y:11},{x:20,y:20}]),s=7;
  function r(){s=(s*16807)%2147483647;return s/2147483647;}
  for(var n=0;n<900&&arv.length<46;n++){var tx=1+r()*(W-2)|0,ty=1+r()*(H-2)|0,p={x:tx+.5,y:ty+.5},ok=!G[ty*W+tx];
    for(var i=-1;i<2&&ok;i++)for(var j=-1;j<2;j++){var g=G[(ty+j)*W+tx+i];if(g&&!(tx+i===0||ty+j===0||tx+i===W-1||ty+j===H-1))ok=false;}
    if(ok&&!poi.some(function(q){return dist(q,p)<2.1;})){arv.push([tx,ty]);set(tx,ty,2);}}
  return{n:'vila',W:W,H:H,G:G,B:B,ini:{x:20,y:7.2}};})();
var SALAS=['...........|.##.....##.|.#.......#.|...........|....ooo....|...........|.#.......#.|.##..B..##.|...........','...........|.###...###.|...........|...#...#...|...#...#...|...#...#...|...........|.###...###.|B.........B','...........|.oo.....oo.|...........|..#..#..#..|...........|..#..#..#..|...........|.oo.....oo.|....B.....B',
 '...........|..#..#..#..|...........|..o.....o..|.....#.....|..o.....o..|...........|..#..#..#..|B..........','...........|.##.....##.|.#..o.o..#.|...........|.....B.....|...........|.#..o.o..#.|.##.....##.|...........','...........|...........|..#.....#..|...........|...........|...........|..#.....#..|...........|B.........B'];
var PORAO=(function(){
  var W=37,H=21,G=new Uint8Array(W*H).fill(1),B=[];
  SALAS.forEach(function(s,i){var ox=1+i%3*12,oy=1+(i/3|0)*10;s.split('|').forEach(function(l,y){for(var x=0;x<11;x++){var h=l[x];G[(oy+y)*W+ox+x]=h==='#'?2:h==='o'?3:h==='B'?4:0;if(h==='B')B.push({x:ox+x+.5,y:oy+y+.5});}});});
  for(var a=0;a<2;a++)for(var b=0;b<2;b++)for(var d=3;d<6;d++)G[(1+a*10+d)*W+12+b*12]=0;
  for(b=0;b<3;b++)for(d=4;d<7;d++)G[10*W+1+b*12+d]=0;
  G[15*W+30]=3;return{n:'porao',W:W,H:H,G:G,B:B,ini:{x:2.6,y:5.5}};})();
var PRESO={x:30.5,y:15.5},M=VILA;
function cel(x,y){x|=0;y|=0;return x<0||y<0||x>=M.W||y>=M.H?1:M.G[y*M.W+x];}
function livre(x,y,r){for(var i=-1;i<2;i+=2)for(var j=-1;j<2;j+=2)if(cel(x+i*r,y+j*r))return false;return true;}
function vista(a,b){var n=Math.ceil(dist(a,b)*4);for(var i=1;i<n;i++){var c=cel(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n);if(c===1||c===2)return false;}return true;}
var Dq=new Int16Array(1400),Dd=new Int16Array(1400);
function caminho(r,tx,ty){var W=M.W,G=M.G,N=W*M.H;tx|=0;ty|=0;var ini=ty*W+tx,al=(r.y|0)*W+(r.x|0);if(ini===al)return null;Dd.fill(-1);var h=0,t=0;Dq[t++]=ini;Dd[ini]=0;
  while(h<t){var k=Dq[h++];if(k===al)break;var q=[k-1,k+1,k-W,k+W];for(var i=0;i<4;i++){var z=q[i];if(z>=0&&z<N&&Dd[z]<0&&(!G[z]||z===al)){Dd[z]=Dd[k]+1;Dq[t++]=z;}}}
  if(Dd[al]<0)return null;var x=r.x|0,y=r.y|0,best=null,bd=1e9;
  for(var j=-1;j<2;j++)for(var u=-1;u<2;u++){if(!j&&!u)continue;var kk=(y+j)*W+x+u;if(kk<0||kk>=N||Dd[kk]<0||G[kk])continue;if(j&&u&&(G[y*W+x+u]||G[(y+j)*W+x]))continue;var c=Dd[kk]+(j&&u?.4:0);if(c<bd){bd=c;best={x:x+u+.5,y:y+j+.5};}}return best;}
function ponto(p,r){for(var i=0;i<80;i++){var x=p?p.x+rnd(-r,r):rnd(1,M.W-1),y=p?p.y+rnd(-r,r):rnd(1,M.H-1);if(!cel(x,y))return{x:(x|0)+.5,y:(y|0)+.5};}return{x:M.ini.x,y:M.ini.y};}

/* ================= ESTADO ================= */
var S=null,me=null,ov=null,estado='menu',pausa=false,cam={x:20,y:8},cena=null;
function novo(){S={fase:'dia',dia:1,h:0,achou:[],falou:{},vidas:3,valv:[0,1,2,3].sort(function(){return Math.random()-.5;}).slice(0,3).map(function(i){return{x:1+i%3*12+2.5,y:1+(i/3|0)*10+.75,ok:0};}),t:0,semP:0,preso:1};
  M=VILA;me={x:20,y:7.2,ang:Math.PI/2,luz:1,fol:1,esc:0,mv:0,ten:0};ov=novoOvo();cam={x:20,y:8};$('bLuz').classList.add('on');
  mostra('jogo');cartao('Dia 1','O Super Ovo voltou de viagem ontem à noite. Todos dizem que ele está ótimo.',function(){diz('Converse com a turma');});}
function novoOvo(){return{x:20.5,y:19.5,ang:-1.5,st:'anda',dx:20.5,dy:19.5,tc:0,cool:8,oi:12,rec:0};}
function pistasHoje(){return PISTAS.filter(function(p,i){return p.d<=S.dia&&S.achou.indexOf(i)<0;});}
function pos(p){return p.o?p:GENTE.filter(function(g){return g.c===p.quem;})[0];}

/* ================= O IMPOSTOR (de dia) ================= */
function anda1(o,v,dt){o.rec-=dt;if(o.rec<=0||!o.px||Math.hypot(o.px.x-o.x,o.px.y-o.y)<.12){o.px=caminho(o,o.dx,o.dy)||(cel(o.dx,o.dy)?null:{x:o.dx,y:o.dy});o.rec=.35;}
  if(!o.px)return false;var ax=o.px.x-o.x,ay=o.px.y-o.y,l=Math.hypot(ax,ay);if(l<.02)return false;var s=Math.min(l,v*dt);o.x+=ax/l*s;o.y+=ay/l*s;var g=Math.atan2(ay,ax);o.ang+=Math.atan2(Math.sin(g-o.ang),Math.cos(g-o.ang))*Math.min(1,dt*7);return true;}
function impostor(dt){
  var o=ov,d=dist(o,me);o.tc+=dt;o.cool-=dt;o.oi-=dt;o.mv=0;
  if(o.cool<=0&&me.age&&me.age.tp==='pista'&&d<8.5&&vista(o,me)){me.age=null;return desconfia();}
  if(d<3.4&&!me.esc&&vista(o,me)){o.ang=Math.atan2(me.y-o.y,me.x-o.x);var df=Math.cos(Math.atan2(o.y-me.y,o.x-me.x)-me.ang);
    if(df<-.2&&d>1.5&&o.oi<=0){o.x+=(me.x-o.x)/d*dt*1.6;o.y+=(me.y-o.y)/d*dt*1.6;o.mv=1;if(dist(o,me)<1.6){o.oi=26;som.viu();diz('“Oi, Prefeito.”',1);}return;}
    if(o.st!=='olha'){o.st='olha';o.tc=0;}if(o.tc<3.2)return;}
  if(o.st==='olha'){if(o.tc>3.2){o.st='anda';o.tc=0;var q=ponto();o.dx=q.x;o.dy=q.y;}return;}
  if(Math.hypot(o.dx-o.x,o.dy-o.y)<.7||o.tc>18){if(o.par==null)o.par=rnd(1.5,4);o.par-=dt;if(o.par<=0){o.par=null;o.tc=0;q=ponto(Math.random()<.3+S.dia*.15?me:null,5);o.dx=q.x;o.dy=q.y;}return;}
  o.mv=anda1(o,1.7+S.dia*.25,dt)?1:0;if(!o.mv)o.tc=99;
}
function desconfia(){
  var p=sorte(PERG),bom=Math.random()<.5;ov.cool=16;som.viu();ov.ang=Math.atan2(me.y-ov.y,me.x-ov.x);
  function certo(){fala('ovo','Super Ovo',sorte(['Hehe. Que bom, Prefeito. Que bom.','Claro. Eu acredito em você.','Então está bem. Vou ficar de olho… em todos.']));foge();}
  function errado(){som.risada();fala('ovo','Super Ovo','Você está muito cansado, Prefeito. Eu levo você para casa.',null,function(){S.h=Math.min(.999,S.h+.22);me.x=20;me.y=7.2;ov.x=20.5;ov.y=13;foge();diz('Você perdeu 3 horas',1);});}
  function foge(){var q=ponto();ov.st='anda';ov.dx=q.x;ov.dy=q.y;ov.tc=0;}
  var a=[p.b,certo],b=[p.m,errado];fala('ovo','Super Ovo',p.q,bom?[a,b]:[b,a]);
}
/* ================= O OVO OCO (caçando) ================= */
function monstro(dt){
  var o=ov,d=dist(o,me),v=NV[nivel].caca+(M===PORAO?S.valv.filter(function(q){return q.ok;}).length*.1:0);o.tc+=dt;o.cool-=dt;o.mv=0;
  var alc=(me.luz?8.5:4.6)+(me.corre?1.2:0)+(o.st==='caca'?3:0),da=Math.abs(Math.atan2(Math.sin(Math.atan2(me.y-o.y,me.x-o.x)-o.ang),Math.cos(Math.atan2(me.y-o.y,me.x-o.x)-o.ang)));
  var ve=o.cool<=0&&!me.esc&&o.st!=='cansado'&&d<alc&&(o.st==='caca'||da<1.3||d<2.4)&&vista(o,me);
  if(ve){if(o.st!=='caca'){o.st='caca';o.tc=0;som.viu();diz('ELE TE VIU!',1);vibra([60,40,120]);}o.dx=me.x;o.dy=me.y;o.perd=0;me.visto=0;}
  else if(o.st==='caca'){o.perd=(o.perd||0)+dt;if(me.esc&&o.perd<.9&&d<7&&me.escT<1)me.visto=1;if(me.visto){o.dx=me.x;o.dy=me.y;}else if(!me.esc&&o.perd<1.2){o.dx=me.x;o.dy=me.y;}if(o.perd>5){o.st='procura';o.tc=0;}}
  if(o.st==='caca'&&o.tc>15){o.st='cansado';o.tc=0;o.cool=3.2;}
  if(o.st==='cansado'){if(o.tc>3){o.st='procura';o.tc=0;}return;}
  if(o.st!=='caca'&&o.cool<=0&&me.corre&&me.mv&&d<9){o.st='procura';o.dx=me.x;o.dy=me.y;}
  if(o.st!=='caca'&&(Math.hypot(o.dx-o.x,o.dy-o.y)<.7||o.tc>13)){o.tc=0;o.st='anda';var q=ponto(Math.random()<[.35,.5,.65][nivel]?me:null,6);o.dx=q.x;o.dy=q.y;}
  o.mv=anda1(o,o.st==='caca'?v:o.st==='procura'?2.9:2.2,dt)?1:0;
  if(o.cool<=0&&(me.esc?me.visto&&d<1.4:d<.9))pegou();
}
function pegou(){S.vidas--;me.age=null;me.esc=0;me.visto=0;joy=null;som.grito();vibra([300,60,300]);
  toca([{d:2.3,f:cenaSusto}],function(){if(S.vidas<=0)return acaba('pego');me.x=M.ini.x;me.y=M.ini.y;var q;do q=ponto();while(dist(q,me)<11);ov={x:q.x,y:q.y,dx:q.x,dy:q.y,ang:0,st:'anda',tc:0,cool:4,rec:0};diz(S.vidas===1?'Última chance!':'Você tem '+S.vidas+' vidas',1);});}
function vibra(p){if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){}}

/* ================= AÇÕES ================= */
var CAMA={x:20,y:6.7};
function oque(){ // o que dá para fazer aqui?
  if(!me||cena)return null;if(me.esc)return{tp:'sair',t:'Sair'};var r=null,b=1.75;
  function v(p,o){var d=dist(p,me);if(d<b){b=d;r=o;}}
  if(S.fase==='dia'){pistasHoje().forEach(function(p){if(p.o)v(p,{tp:'pista',t:'Investigar',p:p});});GENTE.forEach(function(g){v(g,{tp:'fala',t:'Falar',g:g});});v({x:34,y:17.6},{tp:'trancada',t:'Porta'});if(!pistasHoje().length)v(CAMA,{tp:'dorme',t:'Dormir'});}
  if(S.fase==='fuga')v({x:34,y:17.6},{tp:'entra',t:'Entrar'});
  if(S.fase==='porao'){S.valv.forEach(function(q){if(!q.ok)v(q,{tp:'valv',t:'Girar',q:q});});if(!S.preso||S.valv.every(function(q){return q.ok;}))v(PRESO,{tp:'solta',t:'Soltar'});}
  if(!r||S.fase!=='dia')M.B.forEach(function(q){if(!r)v(q,{tp:'esc',t:'Esconder',b:q});});
  return r;
}
function age(){
  if(estado!=='jogo'||pausa||cena)return;var a=oque();if(!a)return;
  if(a.tp==='sair'){me.esc=0;me.x=me.vx;me.y=me.vy;som.passo(.4);}
  else if(a.tp==='esc'){me.vx=me.x;me.vy=me.y;me.x=a.b.x;me.y=a.b.y;me.esc=1;me.escT=0;som.pancada(.25);}
  else if(a.tp==='fala')conversa(a.g);
  else if(a.tp==='trancada'){som.range(.5);diz(S.dia<3?'Trancada. Tem cheiro de chocolate velho.':'Trancada. Alguma coisa bateu lá embaixo.');}
  else if(a.tp==='dorme')noite();
  else if(a.tp==='entra')desce();
  else if(!me.age){me.age={tp:a.tp,a:a,t:0,d:a.tp==='pista'?1.5:a.tp==='valv'?2.4:1.6};som.passo(.3);}
}
function fazendo(dt){var g=me.age;if(!g)return;if(me.mv){me.age=null;return;}g.t+=dt;if(g.tp==='valv'&&Math.random()<dt*7)som.range(.22);if(g.t<g.d)return;me.age=null;
  if(g.tp==='pista'){var p=g.a.p;acha(p,function(f){fala('pref','Prefeito Tomatoinho',p.t,null,f);});}
  if(g.tp==='valv'){g.a.q.ok=1;som.chi('bandpass',1800,1,1.6,.6,0,0,500);som.pancada(.5);var n=S.valv.filter(function(q){return !q.ok;}).length;ov.dx=me.x;ov.dy=me.y;if(ov.st!=='caca'){ov.st='procura';ov.tc=0;}diz(n?(n===1?'Falta 1 válvula':'Faltam '+n+' válvulas'):'A casca derreteu! Solte o Super Ovo!');}
  if(g.tp==='solta')final();}
function conversa(g){
  var f=g.f[S.dia-1],en=g.e&&S.dia>=g.e,nm=Turma.lista[g.c].nome,i=-1;PISTAS.forEach(function(p,k){if(p.quem===g.c&&p.d===S.dia&&S.achou.indexOf(k)<0)i=k;});
  /* quem perdeu a pista do dia certo ainda pode ouvir depois */
  PISTAS.forEach(function(p,k){if(p.quem===g.c&&p.d<S.dia&&S.achou.indexOf(k)<0){i=k;f=g.f[p.d-1];}});
  if(en)som.risada();var perto=dist(ov,g)<6&&i>=0;
  if(perto&&!en){som.arranha(.2);return fala(g.c,nm,'Psiu… agora não, Prefeito. Ele está ouvindo.');}
  fala(en?'e'+g.c:g.c,nm,f,null,function(){if(i>=0)acha(PISTAS[i]);});
}
function acha(p,mostraTexto){S.achou.push(PISTAS.indexOf(p));S.semP=0;som.queijo();var fim=S.achou.length>=PRECISA;function dep(){if(fim)descobre();else diz(pistasHoje().length?'Pista '+S.achou.length+' de '+PRECISA:'Por hoje acabaram as pistas. Vá dormir na Prefeitura.');}if(mostraTexto)mostraTexto(dep);else dep();}
/* ---- a descoberta ---- */
function descobre(){
  joy=null;toca([{d:3.6,f:cenaPensa,t:S.achou.slice(-3).map(function(i){return PISTAS[i].n;}).join('. ')+'…'},{d:3.4,f:cenaPensa,t:'Aquele não é o Super Ovo.'},{d:3.2,f:cenaAtras,t:'“Você descobriu, Prefeito.”'},{d:3.4,f:cenaRacha,ini:function(){som.racha();som.risada();}},{d:2.2,f:cenaSusto,ini:function(){som.grito();vibra([300,60,300]);}}],function(){
    S.fase='fuga';S.vidas=3;S.h=1;me.luz=1;$('bLuz').classList.add('on');M.ini={x:20,y:7.2};var q,n=0;do q=ponto(me,16);while(++n<200&&(dist(q,me)<9||dist(q,{x:34,y:18})<8));ov={x:q.x,y:q.y,dx:me.x,dy:me.y,ang:0,st:'procura',tc:0,cool:3,rec:0};diz('CORRA PARA A DOCERIA!',1);});
}
function desce(){som.range(.8);som.pancada(.7);S.fase='porao';M=PORAO;me.x=M.ini.x;me.y=M.ini.y;me.ang=0;ov={x:30.5,y:5.5,dx:18,dy:5.5,ang:Math.PI,st:'anda',tc:0,cool:7,rec:0};
  cartao('O porão','O Super Ovo está preso numa casca de chocolate. Gire as 3 válvulas de vapor para derreter.',function(){cam.x=me.x;cam.y=me.y;som.range(.5,.8);});}
function noite(){
  joy=null;me.age=null;me.esc=0;if(S.dia===3)return toca([{d:3,f:cenaJanela,t:'O terceiro dia acabou.'},{d:4,f:cenaVila,t:'E agora a vila inteira sorri.',ini:som.risada}],function(){acaba('tarde');});
  var c=S.dia===1?[{d:3.2,f:cenaJanela,t:'De noite, você ouve um barulho lá fora.',ini:function(){som.arranha(.25,.6);}},{d:3.6,f:cenaJanela,k:1,t:'Ele está parado na sua janela. Há horas.',ini:function(){som.pancada(.8);}}]
    :[{d:3.2,f:cenaPorta,t:'Você trancou a porta.',ini:function(){som.range(.7,-.5);}},{d:3.4,f:cenaPorta,k:1,t:'Você tinha certeza de que trancou a porta.',ini:function(){som.gosma(.8);}},{d:2.6,f:cenaPorta,k:2,t:'“Bons sonhos, Prefeito.”',ini:function(){som.viu();}}];
  toca(c,function(){S.dia++;S.h=0;me.x=20;me.y=7.2;me.ang=1.57;ov=novoOvo();var f=PRECISA-S.achou.length;
    cartao('Dia '+S.dia,(S.dia===2?'Alguns moradores ganharam bombons.':'É o último dia.')+' '+(f===1?'Falta 1 pista.':'Faltam '+f+' pistas.'),function(){cam.x=me.x;cam.y=me.y;});});
}
function final(){S.preso=0;joy=null;som.solta();toca([{d:3.4,f:cenaLivre,t:'“Obrigado, Prefeito! Agora deixa comigo.”'},{d:4.2,f:cenaJutsu,t:'JUTSU: OVO DAS SOMBRAS!',ini:function(){som.viu();som.ganhou();}},{d:3.2,f:cenaDerrete,t:'Sem fantasia e sem recheio, ele derreteu.',ini:function(){som.gosma(.9);}},{d:4,f:cenaSobra,t:'Mas o que é aquilo atrás da doceria?',ini:function(){som.arranha(.2);}}],function(){acaba('ganhou');});}

/* ================= CENAS ================= */
function toca(l,fim){cena={l:l,i:-1,t:0,fim:fim};prox();$('hud').classList.remove('on');}
function prox(){var c=cena;c.i++;c.t=0;if(c.i>=c.l.length){cena=null;$('cena').style.display='none';if(estado==='jogo')$('hud').classList.add('on');c.fim();return;}var q=c.l[c.i];$('cena').style.display=q.t?'block':'none';$('cena').textContent=q.t||'';if(q.ini)q.ini();}
function fundo(c,w,h,a,b){var g=c.createRadialGradient(w/2,h*.45,20,w/2,h*.45,Math.max(w,h)*.7);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);}
function cenaPensa(c,w,h,t){fundo(c,w,h,'#4a2a18','#0d0604');Turma.desenha(c,PREF,w/2,h*.74,h/760,{t:t,medo:1,tilt:Math.sin(t*2)*.03});}
function cenaAtras(c,w,h,t,q){var u=t/q.d;fundo(c,w,h,'#3a1c10','#080302');c.save();c.globalAlpha=lim(u*2,0,1);Ovo.falso(c,w*.5+w*.12,h*(.78+u*.02),h/760*(1.05+u*.35),{t:0},3);c.restore();Turma.desenha(c,PREF,w*.32,h*.86,h/900,{t:t,medo:1});}
function cenaRacha(c,w,h,t,q){var u=t/q.d,k=Math.min(w/300,h/480),s=calmo?0:u*7;fundo(c,w,h,'#5c1a10','#080202');if(u<.45){Ovo.falso(c,w/2+rnd(-s,s),h*.5+170*k*1.3,k*1.3,{t:0},3);}else{var e=(u-.45)/.55;Ovo.oco(c,w/2+rnd(-s,s),h*.5+185*k,k*(1.05+e*.12),t,{a:e*.75,caca:1});}}
function cenaSusto(c,w,h,t,q){var g=lim(t/.12,0,1),k=Math.min(w/230,h/360)*(.3+g*.8+Math.sin(t*2)*.05),s=calmo?0:Math.max(0,1.5-t)*14;fundo(c,w,h,'#6a130c','#080202');c.save();c.globalAlpha=t>q.d-.4?Math.max(0,(q.d-t)/.4):1;c.translate(w/2+rnd(-s,s),h*.54+rnd(-s,s));c.scale(k,k);Ovo.cara(c,t*3,lim(g*.8+.2*Math.sin(t*19),0,1));c.restore();}
function cenaJanela(c,w,h,t,q){c.fillStyle='#120a14';c.fillRect(0,0,w,h);var l=Math.min(w*.76,h*.5),x=(w-l)/2,y=h*.16;c.fillStyle='#26365c';c.fillRect(x,y,l,l*1.1);c.fillStyle='#e9e6cf';c.beginPath();c.arc(x+l*.8,y+l*.2,l*.08,0,TAU);c.fill();c.save();c.beginPath();c.rect(x,y,l,l*1.1);c.clip();
  if(q.k)Ovo.falso(c,w/2,y+l*1.32,l/300,{t:0},S.dia+1);else{c.fillStyle='#101a30';for(var i=0;i<5;i++){c.beginPath();c.arc(x+i*l/4,y+l*1.1,l*.2,0,TAU);c.fill();}}c.restore();
  c.strokeStyle='#5a3423';c.lineWidth=14;c.strokeRect(x,y,l,l*1.1);c.lineWidth=8;c.beginPath();c.moveTo(w/2,y);c.lineTo(w/2,y+l*1.1);c.moveTo(x,y+l*.5);c.lineTo(x+l,y+l*.5);c.stroke();Turma.desenha(c,PREF,w*.5,h*1.0,h/1150,{t:t,medo:1});}
function cenaPorta(c,w,h,t,q){c.fillStyle='#120a0e';c.fillRect(0,0,w,h);var k=q.k||0,dw=Math.min(w*.6,h*.36),dh=dw*1.75,x=(w-dw)/2,y=h*.12,ab=k===0?.03:k===1?.35:.95;c.fillStyle='#d99a4a';c.fillRect(x,y,dw,dh);c.fillStyle='#070303';c.fillRect(x,y,dw,dh);
  if(k){var g=c.createRadialGradient(w/2,y+dh*.4,5,w/2,y+dh*.4,dw);g.addColorStop(0,'#5a2a14');g.addColorStop(1,'#070303');c.fillStyle=g;c.fillRect(x,y,dw,dh);c.save();c.beginPath();c.rect(x,y,dw*ab+6,dh);c.clip();Ovo.falso(c,x+dw*(k===1?.12:.5),y+dh*1.02,dw/250,{t:0},3);c.restore();}
  c.fillStyle='#6b3d25';c.beginPath();c.moveTo(x+dw,y);c.lineTo(x+dw*ab,y+(k?12:0));c.lineTo(x+dw*ab,y+dh+(k?16:0));c.lineTo(x+dw,y+dh);c.fill();c.strokeStyle='#2a140a';c.lineWidth=8;c.stroke();c.strokeRect(x,y,dw,dh);}
function cenaVila(c,w,h,t){fundo(c,w,h,'#5c3316','#0d0604');var l=[2,3,4,5,6,7,9,10,0];l.forEach(function(i,k){Ovo.encantado(c,i,w*(.14+(k%3)*.36),h*(.38+(k/3|0)*.2),Math.min(w/950,h/1500),{t:0});});Ovo.oco(c,w/2,h*.97,h/1500,t,{a:.5+.2*Math.sin(t*3)});}
function cenaLivre(c,w,h,t){fundo(c,w,h,'#2f6f9a','#08121c');var k=h/900,s=Math.sin(t*3)*8;c.fillStyle='#ffe38a';for(var i=0;i<16;i++){var a=i/16*TAU+t*.3;c.globalAlpha=.13;c.beginPath();c.moveTo(w/2,h*.4);c.arc(w/2,h*.4,h,a,a+.18);c.fill();}c.globalAlpha=1;Turma.desenha(c,1,w/2,h*.62+s,k*1.35,{t:t});Turma.desenha(c,PREF,w*.24,h*.84,k*.75,{t:t});}
function cenaJutsu(c,w,h,t,q){fundo(c,w,h,'#7a3a18','#160805');var u=t/q.d,k=Math.min(w/620,h/900),R=Math.min(w*.36,h*.26);Ovo.oco(c,w/2,h*.52+160*k*(1-u*.5),k*(1.2-u*.4),t,{a:.8,caca:1});var n=Math.min(8,1+Math.floor(u*11));for(var i=0;i<n;i++){var a=i/n*TAU+t*(1.5+u*4);Turma.desenha(c,1,w/2+Math.cos(a)*R,h*.5+Math.sin(a)*R*.95+70*k,k*.72,{t:t+i});}}
function cenaDerrete(c,w,h,t,q){fundo(c,w,h,'#3f6f86','#0d1a22');var u=lim(t/q.d*1.3,0,1),k=h/1100;c.fillStyle='#5a2d14';c.beginPath();c.ellipse(w/2,h*.66,(40+u*150)*k*1.6,(12+u*30)*k*1.6,0,0,TAU);c.fill();c.save();c.beginPath();c.rect(0,0,w,h*.66);c.clip();c.translate(w/2,h*.66);c.scale(1+u*.5,1-u*.93);Ovo.oco(c,0,40*k,k,t,{a:.2});c.restore();}
function cenaSobra(c,w,h,t,q){c.fillStyle='#070405';c.fillRect(0,0,w,h);var g=c.createRadialGradient(w/2,h*.55,5,w/2,h*.55,h*.25);g.addColorStop(0,'#4a3420');g.addColorStop(1,'#070405');c.fillStyle=g;c.fillRect(0,h*.2,w,h*.6);var x=w/2,y=h*.56,u=t/q.d,r=u>.4&&u<.6&&!calmo?Math.sin(t*30)*4:0;c.save();c.translate(x+r,y);c.rotate(r*.02);c.fillStyle='#d9a53a';c.strokeStyle='#170804';c.lineWidth=5;c.beginPath();c.ellipse(0,0,34,44,0,0,TAU);c.fill();c.stroke();c.fillStyle='#f3cf72';c.beginPath();c.ellipse(-10,-14,8,14,.3,0,TAU);c.fill();if(u>.62){c.fillStyle='#0a0201';c.beginPath();c.ellipse(4,2,17,12,0,0,TAU);c.fill();c.fillStyle='#ff5a20';c.beginPath();c.arc(4,2,8,0,TAU);c.fill();c.fillStyle='#0a0201';c.fillRect(2.5,-6,3,16);}c.restore();if(u>.62&&!q.z){q.z=1;som.viu();}}

/* ================= TEXTO NA TELA ================= */
var fila=[],msgT;
function diz(s,mau){var m=$('msg');m.textContent=s;m.className='on'+(mau?' mau':'');clearTimeout(msgT);msgT=setTimeout(function(){m.className=mau?'mau':'';},2800);}
function fala(q,nome,txt,ops,fim){fila.push({q:q,n:nome,t:txt,o:ops,f:fim});if(fila.length===1)mostraFala();}
var falaT=0;
function mostraFala(){var f=fila[0];joy=null;pausa=true;falaT=performance.now();$('fala').classList.add('on');$('fN').textContent=f.n;$('fT').textContent=f.t;$('cx').className=f.q==='ovo'||(''+f.q)[0]==='e'?'mal':'';
  var c=$('fR').getContext('2d');c.clearRect(0,0,188,224);if(f.q==='ovo')Ovo.falso(c,94,222,.66,{t:0},S.dia);else if((''+f.q)[0]==='e')Ovo.encantado(c,+f.q.slice(1),94,262,.6,{t:0});else Turma.desenha(c,f.q==='pref'?PREF:f.q,94,262,.58,{t:.3,medo:S.dia>1&&f.q!=='pref'});
  var o=$('ops');o.textContent='';(f.o||[]).forEach(function(p){var b=document.createElement('button');b.textContent=p[0];b.onclick=function(e){e.stopPropagation();if(performance.now()-falaT<350)return;fecha();p[1]();};o.appendChild(b);});som.passo(.3);}
function fecha(){var f=fila.shift();if(fila.length)mostraFala();else{$('fala').classList.remove('on');pausa=false;}if(f.f)f.f();}
$('fala').onclick=function(){if(fila[0]&&!fila[0].o&&performance.now()-falaT>300)fecha();};
function cartao(t,s,f){pausa=true;$('kT').textContent=t;$('kS').textContent=s;$('cart').classList.add('on');som.pancada(.7);var ok=false;function vai(){if(ok)return;ok=true;$('cart').classList.remove('on');$('cart').onclick=null;pausa=false;f&&f();}setTimeout(vai,3600);setTimeout(function(){if(!ok)$('cart').onclick=vai;},600);}
$('hP').onclick=function(){if(pausa||cena)return;pausa=true;joy=null;var l=$('lista');l.textContent='';S.achou.forEach(function(i){var e=document.createElement('li'),b=document.createElement('b');b.textContent=PISTAS[i].n+'. ';e.appendChild(b);e.appendChild(document.createTextNode(PISTAS[i].t));l.appendChild(e);});
  if(S.fase==='dia')pistasHoje().forEach(function(p){var e=document.createElement('li');e.className='x';e.textContent=p.l;l.appendChild(e);});$('cD').textContent=S.fase==='dia'?'Você tem '+S.achou.length+' de '+PRECISA+' pistas.':'Ele é um impostor. O verdadeiro está no porão da doceria.';$('cad').classList.add('on');};
$('bFecha').onclick=function(){$('cad').classList.remove('on');pausa=false;};

/* ================= CONTROLES ================= */
var tec={},joy=null,segura=false,cv=$('tela'),X=cv.getContext('2d'),dk=document.createElement('canvas'),K=dk.getContext('2d'),VW,VH,Z,DPR,FIG={};
function mede(){DPR=Math.min(devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;dk.width=Math.ceil(VW/2);dk.height=Math.ceil(VH/2);Z=lim(Math.max(VW,VH)/(15*T),Math.min(VW,VH)/(10*T),Math.min(VW,VH)/(7.5*T));FIG={};}
addEventListener('resize',mede);
cv.addEventListener('pointerdown',function(e){som.liga();if(cena){if(cena.t>1)cena.t=1e3;return;}if(joy||estado!=='jogo'||pausa)return;joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};try{cv.setPointerCapture(e.pointerId);}catch(x){}});
cv.addEventListener('pointermove',function(e){if(!joy||joy.id!==e.pointerId)return;var x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y);if(l>56){joy.x+=x-x/l*56;joy.y+=y-y/l*56;x*=56/l;y*=56/l;}joy.dx=x/56;joy.dy=y/56;});
['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){if(joy&&joy.id===e.pointerId)joy=null;});});
var bc=$('bCorre');bc.addEventListener('pointerdown',function(e){segura=true;bc.classList.add('on');try{bc.setPointerCapture(e.pointerId);}catch(x){}});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){bc.addEventListener(n,function(){segura=false;bc.classList.remove('on');});});
$('bLuz').onclick=function(){if(!me)return;me.luz^=1;som.passo(.3);$('bLuz').classList.toggle('on',!!me.luz);};$('bAge').onclick=age;
addEventListener('contextmenu',function(e){if(estado==='jogo')e.preventDefault();});
addEventListener('keydown',function(e){if(estado!=='jogo'||e.repeat)return;if(e.code==='Space'||e.code==='Enter'){if(cena){if(cena.t>1)cena.t=1e3;e.preventDefault();return;}if(fila.length){if(!fila[0].o){$('fala').click();e.preventDefault();}return;}if(document.activeElement&&document.activeElement.blur&&!pausa)document.activeElement.blur();if(!pausa){e.preventDefault();age();}return;}
  tec[e.code]=1;if(e.code==='KeyF')$('bLuz').click();if(/^Arrow/.test(e.code))e.preventDefault();});
addEventListener('keyup',function(e){tec[e.code]=0;});addEventListener('blur',function(){tec={};joy=null;segura=false;});
function anda(dt){
  var x=0,y=0;if(!me.esc){x=(tec.ArrowRight||tec.KeyD?1:0)-(tec.ArrowLeft||tec.KeyA?1:0);y=(tec.ArrowDown||tec.KeyS?1:0)-(tec.ArrowUp||tec.KeyW?1:0);if(joy){x=joy.dx;y=joy.dy;}}else me.escT+=dt;
  var l=Math.hypot(x,y);me.mv=l>.18?1:0;if(me.exausto&&me.fol>.35)me.exausto=0;me.corre=(segura||tec.ShiftLeft||tec.ShiftRight)&&me.mv&&!me.exausto?1:0;
  me.fol=lim(me.fol+(me.corre?-dt/3.8:dt/(me.mv?6.5:4)),0,1);if(me.fol<=0)me.exausto=1;if(!me.mv)return;
  if(l>1){x/=l;y/=l;}else{var f=Math.min(1,l*1.25)/l;x*=f;y*=f;}var v=me.corre?4.8:3.2,nx=me.x+x*v*dt,ny=me.y+y*v*dt;if(livre(nx,me.y,.3))me.x=nx;if(livre(me.x,ny,.3))me.y=ny;
  var g=Math.atan2(y,x);me.ang+=Math.atan2(Math.sin(g-me.ang),Math.cos(g-me.ang))*Math.min(1,dt*11);me.ps=(me.ps||0)+v*dt;if(me.ps>1.25){me.ps=0;som.passo(me.corre?.3:.12);}
}
/* ================= CICLO ================= */
var ult=0,cor=0,mus=0,musI=0,cx=0,cxI=0,susT=10,passoO=0,olhos=null,vulto=null,pisca=0;
function quadro(t){
  requestAnimationFrame(quadro);var dt=Math.min(.05,(t-ult)/1000||0),s=t/1000;ult=t;
  if(cena){var q=cena.l[cena.i];cena.t+=dt;X.setTransform(DPR,0,0,DPR,0,0);if(cena.t<q.d)q.f(X,VW,VH,cena.t,q);else prox();return;}
  if(estado==='menu')return capa(s);if(estado!=='jogo'||!S)return;
  if(!pausa){S.t+=dt;anda(dt);fazendo(dt);if(!cena&&!pausa){if(S.fase==='dia'){impostor(dt);S.h+=dt/NV[nivel].dia;S.semP+=dt;if(S.h>=1&&!cena&&!pausa){noite();return;}}else monstro(dt);}if(cena)return;clima(dt);}
  desenha(s,dt);hud();
}
var FALAS=['…o Prefeito está sozinho…','…prova um bombom…','…eu também sou oco por dentro…','…pare de procurar…','…falta pouco para todos sorrirem…'];
function clima(dt){
  var d=dist(ov,me),dia=S.fase==='dia',ten=dia?lim(1-(d-1.5)/7,0,1)*(.25+S.dia*.13):lim(1-(d-2)/11,0,1),pan=lim((ov.x-me.x)/7,-1,1);me.ten+=(ten-me.ten)*Math.min(1,dt*3);
  som.clima(dia?.05+S.dia*.05+.15*ten:.22+.22*ten,ten);cor-=dt;if(cor<=0){cor=1.15-.75*ten;if(ten>.2)som.coracao(.1+.5*ten);}
  if(dia){cx-=dt;if(cx<=0){cx=.52+S.dia*.09;som.caixinha(cxI++);}}
  if(ov.mv&&d<11){passoO-=dt;if(passoO<=0){passoO=dia?.62:ov.st==='caca'?.25:.5;som.gosma((dia?.2:.55)*(1-d/11),pan);}}
  if(!dia&&ov.st==='caca'&&d<13){mus-=dt;if(mus<=0){mus=.18;som.nota([98,98,103.8,98,98,116.5,103.8,92.5][musI++%8]);}}
  if(pisca>0)pisca-=dt;susT-=dt;
  if(susT<=0&&(dia?S.dia>1||S.h>.5:ov.st!=='caca')){var q=NV[nivel].sus;susT=rnd(q[0],q[1]);var r=Math.random(),l=Math.random()<.5?-1:1;
    if(r<.25)som.arranha(.25,l*.9);else if(r<.45){som.range(.45,l*.7);pisca=.9;}else if(r<.65){diz(sorte(FALAS),1);som.range(.3,l);}
    else if(r<.85){var a=me.ang+Math.PI+rnd(-.8,.8);olhos={x:me.x+Math.cos(a)*3.6,y:me.y+Math.sin(a)*3.1,t:0};som.arranha(.12,Math.cos(a));}else{vulto={t:0,l:l};som.pancada(.8,l*.5);}}
  if(olhos&&(olhos.t+=dt)>2.4)olhos=null;if(vulto&&(vulto.t+=dt)>.75)vulto=null;
}
/* ================= DESENHO ================= */
var chaoV,chaoP;
function fazChao(m){
  var e=1.5,cv2=document.createElement('canvas');cv2.width=m.W*T*e;cv2.height=m.H*T*e;var c=cv2.getContext('2d'),x,y;c.scale(e,e);
  function at(x,y){return x<0||y<0||x>=m.W||y>=m.H?1:m.G[y*m.W+x];}
  if(m===VILA){c.fillStyle='#5f7f3c';c.fillRect(0,0,m.W*T,m.H*T);for(var i=0;i<2600;i++){c.fillStyle=i%3?'rgba(40,70,25,.35)':'rgba(170,190,90,.25)';c.fillRect((i*7919)%(m.W*T),(i*104729)%(m.H*T),3,7);}
    c.strokeStyle='#b99a6b';c.lineCap=c.lineJoin='round';c.lineWidth=92;c.beginPath();[[[20,7],[20,28]],[[5.5,18],[20,17.5],[34,18]],[[7.5,8],[20,9.5],[32.5,8]],[[6.5,26],[20,20.5],[33,28]],[[7.5,8],[9.5,18],[6.5,26]],[[32.5,8],[29.5,18],[33,28]]].forEach(function(l){l.forEach(function(p,i){i?c.lineTo(p[0]*T,p[1]*T):c.moveTo(p[0]*T,p[1]*T);});});c.stroke();
    c.fillStyle='#c9ad7f';c.beginPath();c.arc(20*T,15*T,4.4*T,0,TAU);c.fill();c.strokeStyle='#a5875b';c.lineWidth=3;for(i=1;i<5;i++){c.beginPath();c.arc(20*T,15*T,i*T*1.05,0,TAU);c.stroke();}
    c.fillStyle='#5a3a22';c.fillRect(13.6*T,22.4*T,4.8*T,5.2*T);c.fillRect(21.6*T,22.4*T,4.8*T,5.2*T);
    c.fillStyle='#31451f';c.fillRect(0,0,m.W*T,T);c.fillRect(0,(m.H-1)*T,m.W*T,T);c.fillRect(0,0,T,m.H*T);c.fillRect((m.W-1)*T,0,T,m.H*T);
    for(i=0;i<74;i++){var p=i<20?[i*2,.6]:i<40?[(i-20)*2,m.H-.4]:i<57?[.4,(i-40)*2]:[m.W-.4,(i-57)*2];c.fillStyle=i%2?'#28401b':'#365424';c.beginPath();c.arc(p[0]*T,p[1]*T,42,0,TAU);c.fill();}
    return cv2;}
  c.fillStyle='#0a0506';c.fillRect(0,0,m.W*T,m.H*T);
  for(y=0;y<m.H;y++)for(x=0;x<m.W;x++){var px=x*T,py=y*T,h=(x*73+y*151+x*y*7)%17;if(at(x,y)!==1){c.fillStyle=(x+y)%2?'#5d4037':'#543830';c.fillRect(px,py,T,T);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.strokeRect(px,py,T,T);if(h<3){c.fillStyle='#3a1a0a';c.beginPath();c.ellipse(px+24,py+24,12+h*6,7+h*4,h,0,TAU);c.fill();c.fillStyle='rgba(255,220,180,.15)';c.beginPath();c.ellipse(px+20,py+21,5,2,0,0,TAU);c.fill();}}
    else{c.fillStyle='#24120f';c.fillRect(px,py,T+.5,T+.5);if(y<m.H-1&&at(x,y+1)!==1){c.fillStyle='#7a5246';c.fillRect(px,py+6,T+.5,T-6);c.strokeStyle='rgba(0,0,0,.35)';for(i=0;i<3;i++)c.strokeRect(px+(i%2?-24:0),py+6+i*14,T,14);if(h%4===0){c.fillStyle='#3a1a0a';c.fillRect(px+10,py+6,9,12+h);c.fillRect(px+26,py+6,6,22);}c.fillStyle='rgba(0,0,0,.4)';c.fillRect(px,py+T-7,T+.5,7);}}}
  return cv2;
}
function casa(c,k,t){var x=k[1]*T,y=k[2]*T,w=k[3]*T,h=k[4]*T,b=y+h,noitee=S.fase!=='dia'||S.h>.72,doc=k[0]==='Doceria';c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x-6,b-6,w+12,14);
  c.fillStyle=k[6];c.fillRect(x,b-92,w,92);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(x,b-92,w,12);c.strokeStyle='#1a0d08';c.lineWidth=4;c.strokeRect(x,b-92,w,92);
  c.fillStyle=k[5];c.beginPath();c.moveTo(x-14,b-82);c.lineTo(x+16,y-38);c.lineTo(x+w-16,y-38);c.lineTo(x+w+14,b-82);c.closePath();c.fill();c.stroke();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=3;for(var i=1;i<5;i++){var q=y-38+(b-82-y+38)*i/5;c.beginPath();c.moveTo(x+14-i*5,q);c.lineTo(x+w-14+i*5,q);c.stroke();}
  c.strokeStyle='#1a0d08';c.lineWidth=4;var m=x+w/2;c.fillStyle=doc&&S.fase==='fuga'?'#ff9a3a':'#5a3423';c.fillRect(m-19,b-58,38,58);c.strokeRect(m-19,b-58,38,58);
  [x+24,x+w-60].forEach(function(j){c.fillStyle=doc?(noitee?'#ff7a2a':'#2a1a1e'):noitee?'#ffd76a':'#8fc3da';c.fillRect(j,b-62,36,32);c.strokeRect(j,b-62,36,32);if(doc){c.strokeStyle='#5a3423';c.lineWidth=7;c.beginPath();c.moveTo(j-4,b-66);c.lineTo(j+40,b-28);c.moveTo(j+40,b-66);c.lineTo(j-4,b-28);c.stroke();c.strokeStyle='#1a0d08';c.lineWidth=4;}});
  c.font='800 19px "Baloo 2",sans-serif';c.textAlign='center';var tw=c.measureText(k[0]).width+18;c.fillStyle='#fff3d9';c.fillRect(m-tw/2,b-90,tw,25);c.strokeRect(m-tw/2,b-90,tw,25);c.fillStyle='#2a150b';c.fillText(k[0],m,b-71);
  if(doc){c.fillStyle='#4a2210';for(i=0;i<6;i++){c.beginPath();c.ellipse(x+14+i*(w-28)/5,b-82+(i%3)*5,11,10+(i%3)*8,0,0,TAU);c.fill();}}}
function arvore(c,x,y,h){var p=(x+.5)*T,q=(y+.9)*T;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(p,q,26,9,0,0,TAU);c.fill();c.fillStyle='#4a2f1c';c.fillRect(p-7,q-44,14,44);c.strokeStyle='#1c2a10';c.lineWidth=3;[[0,-86,30],[-18,-62,24],[18,-62,24],[0,-52,24]].forEach(function(b,i){c.fillStyle=h%3?'#3f6a2c':'#4c7a30';c.beginPath();c.arc(p+b[0],q+b[1],b[2],0,TAU);c.fill();if(i<3)c.stroke();});if(h%4===0){c.fillStyle='#0f1a08';c.beginPath();c.arc(p-9,q-66,4,0,TAU);c.arc(p+9,q-66,4,0,TAU);c.fill();}}
function barril(c,b,g,t){var p=b.x*T+(g?Math.sin(t*22)*(Math.sin(t*1.7)>.7?1.5:0):0),q=b.y*T;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(p,q+20,24,9,0,0,TAU);c.fill();c.fillStyle='#7d4f28';c.strokeStyle='#24130a';c.lineWidth=3;c.beginPath();c.moveTo(p-18,q-30);c.quadraticCurveTo(p-28,q-4,p-18,q+22);c.lineTo(p+18,q+22);c.quadraticCurveTo(p+28,q-4,p+18,q-30);c.closePath();c.fill();c.stroke();c.strokeStyle='#a9a2ae';c.lineWidth=4;c.beginPath();c.moveTo(p-22,q-16);c.lineTo(p+22,q-16);c.moveTo(p-22,q+9);c.lineTo(p+22,q+9);c.stroke();c.fillStyle='#3a2110';c.beginPath();c.ellipse(p,q-30,18,7,0,0,TAU);c.fill();if(g){c.fillStyle='#0a0508';c.fillRect(p-13,q-8,26,10);c.fillStyle='#fff';c.beginPath();c.arc(p-6,q-3,4,0,TAU);c.arc(p+6,q-3,4,0,TAU);c.fill();}}
function coisa(c,x,y,g,h){var p=x*T,q=y*T;
  if(M===VILA){if(g===3&&y<16){if(x===19&&y===15){var a=20*T,b=15*T;c.fillStyle='#9a938c';c.strokeStyle='#3b3531';c.lineWidth=4;c.beginPath();c.ellipse(a,b+22,56,30,0,0,TAU);c.fill();c.stroke();c.fillStyle=S.dia>2||S.fase!=='dia'?'#4a2210':S.dia>1?'#7f6a55':'#5fb4d8';c.beginPath();c.ellipse(a,b+18,46,22,0,0,TAU);c.fill();c.fillStyle='#b8b0a8';c.fillRect(a-8,b-42,16,58);c.beginPath();c.ellipse(a,b-42,24,9,0,0,TAU);c.fill();c.stroke();}}
    else if(g===3){c.fillStyle='#3f7a2c';for(var i=0;i<3;i++){c.beginPath();c.ellipse(p+9+i*15,q+24,8,14,(i-1)*.4,0,TAU);c.fill();}c.fillStyle=S.dia>1?'#5a2d14':'#d62b30';c.beginPath();c.arc(p+16,q+30,4,0,TAU);c.arc(p+34,q+28,4,0,TAU);c.fill();}return;}
  if(g===2){c.fillStyle='rgba(0,0,0,.4)';c.fillRect(p-2,q+T-8,T+4,12);c.fillStyle='#6b7178';c.fillRect(p+3,q-40,T-6,T+38);c.fillStyle='#8d949b';c.fillRect(p+3,q-40,10,T+38);c.fillStyle='#4a2210';c.beginPath();c.ellipse(p+24,q-40,21,9,0,0,TAU);c.fill();c.fillRect(p+30,q-38,8,18+h%4*9);c.strokeStyle='#1c1013';c.lineWidth=3;c.strokeRect(p+3,q-40,T-6,T+38);c.beginPath();c.moveTo(p+3,q);c.lineTo(p+T-3,q);c.stroke();}
  if(g===3&&!(x===30&&y===15)){c.fillStyle='#8a5a34';c.fillRect(p+2,q,T-4,T-2);c.fillStyle='#a87344';c.fillRect(p+2,q,T-4,15);c.strokeStyle='#24130a';c.lineWidth=3;c.strokeRect(p+2,q,T-4,T-2);c.fillStyle='#d9a53a';[10,24,38].forEach(function(u){c.beginPath();c.ellipse(p+u,q+6,6,8,0,0,TAU);c.fill();c.stroke();});}}
function objPista(c,p,t){var x=p.x*T,y=p.y*T;c.save();c.translate(x,y);c.strokeStyle='#170804';c.lineWidth=3;
  if(p.o==='pegada'){c.fillStyle='#4a2210';[[-24,8],[-6,-6],[14,6],[32,-8]].forEach(function(b){c.beginPath();c.ellipse(b[0],b[1],9,6,.3,0,TAU);c.fill();});}
  if(p.o==='poca'){c.fillStyle='#4a2210';c.beginPath();c.ellipse(0,0,34,17,0,0,TAU);c.ellipse(20,8,20,11,0,0,TAU);c.fill();c.fillStyle='rgba(255,230,200,.3)';c.beginPath();c.ellipse(-10,-5,9,3,0,0,TAU);c.fill();}
  if(p.o==='papel'){c.fillStyle='#ecb93e';c.beginPath();c.moveTo(-16,-8);c.lineTo(2,-14);c.lineTo(17,-4);c.lineTo(9,10);c.lineTo(-10,11);c.closePath();c.fill();c.stroke();}
  if(p.o==='capa'){c.fillStyle='#8CCB3A';c.beginPath();c.moveTo(-20,-10);c.quadraticCurveTo(0,-18,20,-8);c.lineTo(12,2);c.lineTo(18,12);c.lineTo(2,6);c.lineTo(-10,14);c.closePath();c.fill();c.stroke();}
  if(p.o==='bilhete'){c.fillStyle='#fff8e4';c.rotate(.2);c.fillRect(-15,-11,30,22);c.strokeRect(-15,-11,30,22);c.beginPath();c.moveTo(-9,-4);c.lineTo(9,-4);c.moveTo(-9,3);c.lineTo(5,3);c.stroke();}
  if(p.o==='mascara'){c.fillStyle='#3BA0DD';c.beginPath();c.moveTo(-24,-8);c.quadraticCurveTo(0,2,24,-8);c.lineTo(22,8);c.quadraticCurveTo(0,16,-22,8);c.closePath();c.fill();c.stroke();c.fillStyle='#170804';c.beginPath();c.arc(-9,3,4,0,TAU);c.arc(9,3,4,0,TAU);c.fill();}
  var u=(t*.8+p.x)%1;c.globalAlpha=1-u;c.strokeStyle='#fff6c8';c.lineWidth=3;c.beginPath();for(var i=0;i<4;i++){var a=i*TAU/4+.4,r=14+u*18;c.moveTo(Math.cos(a)*r,Math.sin(a)*r-6);c.lineTo(Math.cos(a)*(r+8),Math.sin(a)*(r+8)-6);}c.stroke();c.restore();}
function valvula(c,q,t){var x=q.x*T,y=q.y*T,g=me.age&&me.age.tp==='valv'&&me.age.a.q===q?me.age.t*5:0;c.fillStyle='#6b7178';c.strokeStyle='#170804';c.lineWidth=3;c.fillRect(x-7,y-58,14,60);c.strokeRect(x-7,y-58,14,60);c.save();c.translate(x,y-30);c.rotate(g);c.strokeStyle='#170804';c.lineWidth=11;c.beginPath();c.arc(0,0,18,0,TAU);c.stroke();c.strokeStyle=q.ok?'#9bd84a':'#e0382c';c.lineWidth=6;c.beginPath();c.arc(0,0,18,0,TAU);c.moveTo(-18,0);c.lineTo(18,0);c.moveTo(0,-18);c.lineTo(0,18);c.stroke();c.restore();if(q.ok)for(var i=0;i<4;i++){var u=(t*.7+i/4)%1;c.fillStyle='rgba(235,235,235,'+(.4*(1-u))+')';c.beginPath();c.arc(x+Math.sin(i*2+u*4)*12,y-55-u*60,8+u*16,0,TAU);c.fill();}}
function prisao(c,t){var x=PRESO.x*T,y=PRESO.y*T+16,n=S.valv.filter(function(q){return q.ok;}).length,s=.3;Turma.desenha(c,1,x,y,s,{t:t,medo:n<3});if(n<3){c.globalAlpha=.86-n*.2;c.fillStyle='#4a2210';c.beginPath();c.ellipse(x,y-46,44,58-n*5,0,0,TAU);c.fill();c.globalAlpha=1;c.strokeStyle='#170804';c.lineWidth=4;c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x-10,y-64,5,0,TAU);c.arc(x+10,y-64,5,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.arc(x-10,y-63,2,0,TAU);c.arc(x+10,y-63,2,0,TAU);c.fill();}c.strokeStyle='#8f8798';c.lineWidth=4;if(n<3)[-34,34].forEach(function(d){c.beginPath();c.moveTo(x+d,y+4);c.lineTo(x+d*.7,y-96);c.stroke();});}
function fig(c,k,f,x,y,flip,fn){var s=.27,id=k+f,g=FIG[id];if(!g){var e=DPR*Math.max(1,Z);g=FIG[id]=document.createElement('canvas');g.e=e;g.width=450*s*e;g.height=480*s*e;var q=g.getContext('2d');q.scale(e,e);fn(q,170*s,450*s,s,{leg:typeof f==='number'?[0,1,0,-1][f]:0,bob:typeof f==='number'&&f%2?-7:0,blink:f==='b',medo:f==='m',t:typeof f==='number'?f*.4:.3});}
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y,20,7,0,0,TAU);c.fill();c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(g,-170*s,-450*s,g.width/g.e,g.height/g.e);c.restore();}
function raio(x,y,a,m){var dx=Math.cos(a)*.14,dy=Math.sin(a)*.14,n=m/.14|0;for(var i=0;i<n;i++){x+=dx;y+=dy;var g=cel(x,y);if(g===1||g===2){x+=dx*5;y+=dy*5;break;}}return[x,y];}
function desenha(t,dt){
  var sv=1-Math.exp(-dt*5);cam.x+=(me.x+Math.cos(me.ang)-cam.x)*sv;cam.y+=(me.y+Math.sin(me.ang)-cam.y)*sv;
  var dia=S.fase==='dia',tr=calmo||dia?0:me.ten>.75?(me.ten-.75)*10:0,sx=VW/2-cam.x*T*Z+rnd(-tr,tr),sy=VH/2-cam.y*T*Z+rnd(-tr,tr);
  X.setTransform(DPR,0,0,DPR,0,0);X.fillStyle='#0a0506';X.fillRect(0,0,VW,VH);X.translate(sx,sy);X.scale(Z,Z);X.drawImage(M===VILA?chaoV:chaoP,0,0,M.W*T,M.H*T);
  var x0=Math.floor(-sx/Z/T)-1,x1=Math.ceil((VW-sx)/Z/T)+1,y0=Math.floor(-sy/Z/T)-1,y1=Math.ceil((VH-sy)/Z/T)+3,L=[];function por(y,f){L.push([y,f]);}
  for(var y=Math.max(0,y0);y<Math.min(M.H,y1);y++)for(var x=Math.max(0,x0);x<Math.min(M.W,x1);x++)(function(x,y,g){if(M===VILA&&g===2)por(y+.95,function(){arvore(X,x,y,x*5+y);});else if(g===2||g===3)por(y+.95,function(){coisa(X,x,y,g,x*5+y);});})(x,y,M.G[y*M.W+x]);
  if(M===VILA)CASAS.forEach(function(k){if(k[1]+k[3]>x0-1&&k[1]<x1+1&&k[2]+k[4]>y0-1&&k[2]-2<y1)por(k[2]+k[4],function(){casa(X,k,t);});});
  if(dia)pistasHoje().forEach(function(p){if(p.o)por(p.y-.4,function(){objPista(X,p,t);});});
  if(M===PORAO){S.valv.forEach(function(q){por(q.y-.2,function(){valvula(X,q,t);});});por(PRESO.y+.5,function(){prisao(X,t);});}
  M.B.forEach(function(b){por(b.y+.4,function(){barril(X,b,me.esc&&dist(me,b)<.4,t);});});
  if(M===VILA)GENTE.forEach(function(g){if(S.fase==='fuga'&&!g.e)return;por(g.y,function(){var en=g.e&&(S.dia>=g.e||S.fase==='fuga'),gx=g.x*T,gy=g.y*T+8;if(en)fig(X,'e'+g.c,'p',gx,gy,me.x<g.x,function(q,a,b,s,p){Ovo.encantado(q,g.c,a,b,s,p);});else fig(X,'g'+g.c,S.dia>1&&dist(ov,g)<4?'m':(t+g.x)%4>3.85?'b':'p',gx,gy+Math.sin(t*2+g.x)*1.5,me.x<g.x,function(q,a,b,s,p){Turma.desenha(q,g.c,a,b,s,p);});});});
  if(!me.esc)por(me.y,function(){if(Math.abs(Math.cos(me.ang))>.25)me.flip=Math.cos(me.ang)<0;fig(X,'p',me.mv?Math.floor(t*(me.corre?13:8))%4:me.ten>.6?'m':t%4>3.85?'b':'p',me.x*T,me.y*T+8,me.flip,function(q,a,b,s,p){Turma.desenha(q,PREF,a,b,s,p);});});
  por(ov.y+.05,function(){var fl=Math.cos(ov.ang)<0;if(dia)fig(X,'o'+S.dia,ov.mv?Math.floor(t*6)%4:'p',ov.x*T,ov.y*T+8,fl,function(q,a,b,s,p){Ovo.falso(q,a,b,s*1.12,p,S.dia);});
    else{X.fillStyle='rgba(0,0,0,.5)';X.beginPath();X.ellipse(ov.x*T,ov.y*T+8,38,12,0,0,TAU);X.fill();Ovo.oco(X,ov.x*T,ov.y*T+12,.42,t,{v:ov.mv,a:ov.st==='caca'?.75+.2*Math.sin(t*9):.2+.08*Math.sin(t*2),caca:ov.st==='caca',flip:fl});}});
  L.sort(function(a,b){return a[0]-b[0];});L.forEach(function(l){l[1]();});
  // ---- luz do dia e escuridão ----
  X.save();X.setTransform(DPR,0,0,DPR,0,0);if(dia){X.globalCompositeOperation='multiply';X.fillStyle=['#e4dccb','#d3b590','#b98560'][S.dia-1];X.fillRect(0,0,VW,VH);X.globalCompositeOperation='source-over';}X.restore();
  var esc=dia?NV[nivel].esc*.94*lim((S.h-.55)/.33,0,1):NV[nivel].esc,h=.5,fr=pisca>0&&!calmo?(Math.sin(pisca*14)>.1?.35:1):1,feixe=null;
  if(esc>.01){K.setTransform(1,0,0,1,0,0);K.globalCompositeOperation='source-over';K.clearRect(0,0,dk.width,dk.height);K.fillStyle='rgba(8,3,6,'+esc+')';K.fillRect(0,0,dk.width,dk.height);K.setTransform(Z*h,0,0,Z*h,sx*h,sy*h);K.globalCompositeOperation='destination-out';
    var halo=function(x,y,r,a){var g=K.createRadialGradient(x*T,y*T,0,x*T,y*T,r*T);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');K.fillStyle=g;K.beginPath();K.arc(x*T,y*T,r*T,0,TAU);K.fill();};
    halo(me.x,me.y-.5,me.esc?1.5:me.luz?2:2.6,me.esc?.55:.62);
    if(me.luz&&!me.esc){var R=7.6,g=K.createRadialGradient(me.x*T,(me.y-.4)*T,0,me.x*T,(me.y-.4)*T,R*T);g.addColorStop(0,'rgba(0,0,0,'+.95*fr+')');g.addColorStop(.6,'rgba(0,0,0,'+.8*fr+')');g.addColorStop(1,'rgba(0,0,0,0)');[[.62,1],[.78,.35]].forEach(function(w,j){var f=new Path2D();f.moveTo(me.x*T,(me.y-.4)*T);for(var i=0;i<=44;i++){var e=raio(me.x,me.y-.15,me.ang-w[0]+w[0]*2*i/44,R);f.lineTo(e[0]*T,(e[1]-.25)*T);}f.closePath();K.globalAlpha=w[1];K.fillStyle=g;K.fill(f);if(!j)feixe=f;});K.globalAlpha=1;}
    if(M===VILA)CASAS.forEach(function(k){halo(k[1]+k[3]/2,k[2]+k[4]-.3,k[0]==='Doceria'?3.4:2.3,k[0]==='Doceria'&&S.fase==='fuga'?.85:.4);});
    if(dia)pistasHoje().forEach(function(p){if(p.o)halo(p.x,p.y,1,.5);});
    if(M===PORAO){S.valv.forEach(function(q){halo(q.x,q.y-.5,1.3,.5);});halo(PRESO.x,PRESO.y-.6,2.2,.62);}
    X.save();X.setTransform(DPR,0,0,DPR,0,0);X.drawImage(dk,0,0,dk.width*2,dk.height*2);X.restore();
    if(feixe){X.globalCompositeOperation='lighter';g=X.createRadialGradient(me.x*T,(me.y-.4)*T,0,me.x*T,(me.y-.4)*T,7.6*T);g.addColorStop(0,'rgba(255,214,140,'+.3*fr*esc+')');g.addColorStop(.6,'rgba(255,205,130,'+.13*fr*esc+')');g.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=g;X.fill(feixe);X.globalCompositeOperation='source-over';}}
  function brilha(x,y,s,a){[-1,1].forEach(function(q){var cx=x+q*13*s,g=X.createRadialGradient(cx,y,0,cx,y,15*s);g.addColorStop(0,'rgba(255,210,110,'+a+')');g.addColorStop(.25,'rgba(255,80,20,'+a*.95+')');g.addColorStop(1,'rgba(180,20,0,0)');X.fillStyle=g;X.beginPath();X.arc(cx,y,15*s,0,TAU);X.fill();});}
  var d=dist(ov,me);if(!dia&&d<12&&ov.st!=='cansado'&&vista(me,ov))brilha(ov.x*T,ov.y*T-(ov.st==='caca'?118:90),1.05,lim(1.3-d/12,0,1));if(dia&&S.h>.8&&d<11&&vista(me,ov))brilha(ov.x*T,ov.y*T-57,.6,.8);
  if(olhos)brilha(olhos.x*T,olhos.y*T-50,.8,Math.sin(olhos.t/2.4*Math.PI)*(olhos.t%1.1<.09?0:.9));
  if(me.age){X.strokeStyle='#170804';X.lineWidth=12;X.beginPath();X.arc(me.x*T,me.y*T-120,17,0,TAU);X.stroke();X.strokeStyle='#9bd84a';X.lineWidth=7;X.beginPath();X.arc(me.x*T,me.y*T-120,17,-TAU/4,-TAU/4+TAU*me.age.t/me.age.d);X.stroke();}
  X.setTransform(DPR,0,0,DPR,0,0);
  if(vulto){var u=vulto.t/.75;X.globalAlpha=.9*Math.sin(u*Math.PI);Ovo.oco(X,vulto.l>0?-VW*.4+u*VW*1.8:VW*1.4-u*VW*1.8,VH*1.1,VH/420,t,{v:1,a:.6,flip:vulto.l<0});X.globalAlpha=1;}
  var ve=X.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.72),pu=.5+.5*Math.sin(t*(4+6*me.ten));ve.addColorStop(0,'rgba(60,20,0,0)');ve.addColorStop(1,dia?'rgba(30,10,4,'+(.35+S.dia*.1+me.ten*.3)+')':'rgba(130,20,0,'+me.ten*(.35+.3*pu)+')');X.fillStyle=ve;X.fillRect(0,0,VW,VH);
  // setas
  function seta(o,cr,txt){var x=o.x*T*Z+sx,y=o.y*T*Z+sy,m=64;if(x>m&&x<VW-m&&y>m&&y<VH-m)return;var a=Math.atan2(y-VH/2,x-VW/2),e=Math.min((VW/2-46)/Math.abs(Math.cos(a)||.001),(VH/2-120)/Math.abs(Math.sin(a)||.001)),cx=VW/2+Math.cos(a)*e,cy=VH/2+Math.sin(a)*e;X.save();X.translate(cx,cy);X.rotate(a);X.scale(1+Math.sin(t*6)*.08,1);X.fillStyle=cr;X.strokeStyle='#0a0506';X.lineWidth=4;X.lineJoin='round';X.beginPath();X.moveTo(20,0);X.lineTo(-10,-15);X.lineTo(-3,0);X.lineTo(-10,15);X.closePath();X.stroke();X.fill();X.restore();X.font='600 14px Fredoka';X.textAlign='center';X.strokeStyle='#0a0506';X.lineWidth=4;X.strokeText(txt,cx,cy+32);X.fillStyle=cr;X.fillText(txt,cx,cy+32);}
  if(dia&&S.semP>[10,20,34][nivel]){var m=null,bd=1e9;pistasHoje().forEach(function(p){var q=pos(p);if(dist(q,me)<bd){bd=dist(q,me);m=q;}});if(m)seta(m,'#fff0b0','pista');}
  if(dia&&!pistasHoje().length)seta(CAMA,'#9fd8ff','dormir');
  if(S.fase==='fuga')seta({x:34,y:17.6},'#ffab5a','doceria');
  if(S.fase==='porao'){var f=S.valv.filter(function(q){return !q.ok;});if(!f.length)seta(PRESO,'#9bd84a','Super Ovo');else{f.sort(function(a,b){return dist(a,me)-dist(b,me);});seta(f[0],'#ff8a7a','válvula');}}
  if(joy){X.strokeStyle='rgba(251,238,214,.4)';X.lineWidth=3;X.beginPath();X.arc(joy.x,joy.y,56,0,TAU);X.stroke();X.fillStyle='rgba(251,238,214,.55)';X.beginPath();X.arc(joy.x+joy.dx*56,joy.y+joy.dy*56,24,0,TAU);X.fill();}
}
function hud(){var dia=S.fase==='dia',a=oque();$('hD').textContent=dia?'Dia '+S.dia+' · '+Math.floor(8+S.h*14)+'h':S.fase==='fuga'?'Fuja!':'Válvulas '+S.valv.filter(function(q){return q.ok;}).length+' de 3';$('hP').textContent='🔍 '+S.achou.length+' de '+PRECISA;$('hP').style.display=dia?'':'none';$('hV').style.display=dia?'none':'';$('hV').textContent='❤️'.repeat(Math.max(0,S.vidas));$('dia').style.display=dia?'':'none';$('dia').firstElementChild.style.width=(1-S.h)*100+'%';
  $('fol').firstElementChild.style.cssText='width:'+me.fol*100+'%;background:'+(me.exausto?'#ff5247':'#7fd3ff');$('bAge').style.display=a&&!me.age?'block':'none';if(a)$('bAge').textContent=a.t;}
/* ================= CAPA E TELAS ================= */
function capa(t){var c=X,w=VW,h=VH,m=w/2,ch=h*.62,k=Math.min(w/430,h/900);c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#1b0f0a';c.fillRect(0,0,w,h);var g=c.createRadialGradient(m,ch,10,m,ch-90*k,h*.5);g.addColorStop(0,'#e8a04a');g.addColorStop(.45,'#9a4f22');g.addColorStop(1,'#1b0f0a');c.fillStyle=g;c.fillRect(0,0,w,ch+30*k);
  // a sombra dele conta a verdade
  if(!FIG.som||FIG.som.k!==k){var q=FIG.som=document.createElement('canvas');q.k=k;q.width=w;q.height=ch;var z=q.getContext('2d');Ovo.oco(z,m,ch+40*k,k*1.36,1.2,{a:.62,caca:1});z.globalCompositeOperation='source-in';z.fillStyle='#200c06';z.fillRect(0,0,w,ch);}
  c.globalAlpha=.8;c.drawImage(FIG.som,calmo?0:Math.sin(t*.9)*6,0);c.globalAlpha=1;c.fillStyle='#2a150c';c.fillRect(0,ch,w,h);
  Ovo.falso(c,m+30*k,ch+18*k,k*.62,{t:t},t%7>6.6?3:1);Turma.desenha(c,PREF,m-110*k,ch+34*k,k*.4,{t:t,medo:t%7>6.4,blink:t%3>2.9});
  g=c.createLinearGradient(0,0,0,170);g.addColorStop(0,'rgba(27,15,10,.9)');g.addColorStop(1,'rgba(27,15,10,0)');c.fillStyle=g;c.fillRect(0,0,w,170);}
function mostra(n){estado=n;['menu','como','fim'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('hud').classList.toggle('on',n==='jogo');$('cad').classList.remove('on');if(n!=='jogo'){fila=[];$('fala').classList.remove('on');$('cena').style.display='none';cena=null;pausa=false;som.clima(.05,0);X.setTransform(1,0,0,1,0,0);X.fillStyle='#1b0f0a';X.fillRect(0,0,cv.width,cv.height);}}
function acaba(q){
  var c=$('zC').getContext('2d');mostra('fim');c.clearRect(0,0,560,460);
  if(q==='ganhou'){som.ganhou();$('zT').textContent='A vila está salva!';$('zD').textContent='Você descobriu tudo no dia '+S.dia+' e soltou o Super Ovo.';Turma.desenha(c,1,350,430,1.05,{t:.4});Turma.desenha(c,PREF,160,440,.88,{t:.3});}
  else if(q==='pego'){som.perdeu();$('zT').textContent='O Ovo Oco pegou você';$('zD').textContent='Dica: apague a lanterna e use os barris antes que ele veja você.';Ovo.oco(c,310,450,1.0,1,{a:.7,caca:1});Turma.desenha(c,PREF,90,450,.42,{medo:1});}
  else{som.perdeu();$('zT').textContent='Você demorou demais';$('zD').textContent='Os 3 dias acabaram com '+S.achou.length+' de '+PRECISA+' pistas. Olhe o caderno para saber onde procurar.';[6,5,3].forEach(function(i,k){Ovo.encantado(c,i,110+k*170,430,.62,{t:0});});}
  $('zT').style.color=q==='ganhou'?'var(--ok)':'var(--verm)';
}
function setN(n){nivel=n;ls('ovo_nivel',n);[].forEach.call($('medo').children,function(e,k){e.setAttribute('aria-pressed',k===n);});}
[].forEach.call($('medo').children,function(e,k){e.onclick=function(){som.liga();setN(k);};});
$('bJogar').onclick=$('bDeNovo').onclick=function(){som.liga();novo();};$('bComo').onclick=function(){mostra('como');};$('bVolta').onclick=$('bMenu').onclick=function(){mostra('menu');};
var certeza=0;$('bSai').onclick=function(){if(Date.now()-certeza<2600){S=null;return mostra('menu');}certeza=Date.now();diz('Toque no ✕ de novo para sair');};
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bSite').href='https://gagaguigui.com.br/';
setN(nivel);mede();chaoV=fazChao(VILA);chaoP=fazChao(PORAO);
if(/^localhost$|^127\./.test(location.hostname))window.__o={S:function(){return S;},me:function(){return me;},ov:function(){return ov;},M:function(){return M;},P:PISTAS,G:GENTE,caminho:caminho,cena:function(){return cena;},fila:function(){return fila;},pausa:function(){return pausa;},estado:function(){return estado;},VILA:VILA,PORAO:PORAO,noite:noite,desc:function(){descobre();},pos:pos};
requestAnimationFrame(quadro);
})();
