/* la-fora-sala.js — salas de até 5 jogadores.
   O jogador 0 (quem criou) manda no jogo. Cada amigo tenta uma ligação direta
   (WebRTC) com ele; quando não dá, o estado passa pelo sala5.php. */
(function(){
'use strict';
var STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
var SEM_RTC=/[?&]rtc=0/.test(location.search);
var S={on:false,code:'',id:0,tok:'',js:[],fase:'espera',la:0,estado:null,ao:{}};
var pares={},caixa=[],timer=0,vez=0,ultN={},falhas=0;

function post(o){
  var b=new URLSearchParams();for(var k in o)b.set(k,o[k]);
  var ct=new AbortController(),t=setTimeout(function(){ct.abort();},9000);
  return fetch('../sala5.php',{method:'POST',body:b,signal:ct.signal,cache:'no-store'})
    .then(function(r){return r.json();}).finally(function(){clearTimeout(t);});
}
S.temServidor=function(){return post({acao:'ping'}).then(function(r){return !!r.ok;}).catch(function(){return false;});};
/* guarda a sala para dar para voltar se o celular fechar a página */
function guarda(v){try{v?localStorage.setItem('fora_sala',JSON.stringify(v)):localStorage.removeItem('fora_sala');}catch(e){}}
S.guardada=function(){try{var g=JSON.parse(localStorage.getItem('fora_sala')||'null');return g&&Date.now()-g.t<9e5?g:null;}catch(e){return null;}};
S.voltar=function(){var g=S.guardada();if(!g)return Promise.resolve({ok:false,erro:'nao_existe'});
  return post({acao:'troca',code:g.code,id:g.id,tok:g.tok,f:g.id===0?'espera':''}).then(function(r){if(r.ok){eu=g.eu;abre(g,g.code);return r;}if(r.erro==='fora'&&g.id!==0)return S.entrar(g.code,g.eu.n,g.eu.c);guarda(null);return r;});};
var eu=null,tR=0;
function abre(r,code){S.on=true;tR=Date.now();guarda({code:code,id:r.id,tok:r.tok,eu:eu,t:tR});S.code=code;S.id=r.id;S.tok=r.tok;S.js=[];S.fase='espera';S.la=0;ultN={};pares={};caixa=[];falhas=0;vez++;
  if(S.id!==0&&!SEM_RTC)ligar();gira(vez);}
S.criar=function(nome,ch){eu={n:nome,c:ch};return post({acao:'criar',nome:nome,char:ch}).then(function(r){if(r.ok)abre(r,r.code);return r;});};
S.entrar=function(code,nome,ch){eu={n:nome,c:ch};return post({acao:'entrar',code:code,nome:nome,char:ch}).then(function(r){if(r.ok)abre(r,code);return r;});};
S.vestir=function(ch){if(eu)eu.c=ch;return post({acao:'vestir',code:S.code,id:S.id,tok:S.tok,char:ch});};
S.sair=function(){if(!S.on)return;guarda(null);S.on=false;vez++;clearTimeout(timer);
  for(var k in pares)try{pares[k].pc.close();}catch(e){}pares={};
  post({acao:'sair',code:S.code,id:S.id,tok:S.tok}).catch(function(){});};

function viva(p){return p&&p.dc&&p.dc.readyState==='open'&&performance.now()-p.ouvi<3000;}
S.direto=function(id){return viva(pares[id]);};
function todosDiretos(){
  if(S.id!==0)return viva(pares[0]);
  return S.js.every(function(j){return j.id===0||viva(pares[j.id]);});
}
/* ---- troca com o servidor ---- */
function gira(v){
  if(!S.on||v!==vez)return;
  var dir=todosDiretos(),o={acao:'troca',code:S.code,id:S.id,tok:S.tok,f:S.id===0?S.fase:''},env=caixa.splice(0,8);if(S.id===0)o.la=S.la;
  if(env.length)o.m=JSON.stringify(env);
  if(S.estado&&!dir){var e=S.estado();if(e)o.e=JSON.stringify(e);}
  post(o).then(function(r){
    if(v!==vez)return;
    if(!r.ok&&r.erro==='fora'&&S.id!==0&&S.fase==='espera'&&eu){/* fiquei muito tempo em outro app: entra de novo sozinho */S.on=false;vez++;return S.entrar(S.code,eu.n,eu.c).then(function(q){if(!q.ok){guarda(null);S.ao.caiu&&S.ao.caiu(q.erro);}else S.ao.voltei&&S.ao.voltei();});}
    if(!r.ok){S.on=false;guarda(null);S.ao.caiu&&S.ao.caiu(r.erro);return;}
    falhas=0;S.js=r.j;if(Date.now()-tR>2e4){tR=Date.now();guarda({code:S.code,id:S.id,tok:S.tok,eu:eu,t:tR});}if(S.id!==0){S.fase=r.fase;S.la=r.la||0;}
    r.m.forEach(recado);
    for(var k in r.e)try{chegou(+k,JSON.parse(r.e[k]));}catch(e){}
    S.ao.lista&&S.ao.lista(r.j);
  }).catch(function(){if(v!==vez)return;caixa=env.concat(caixa);if(++falhas>(S.fase==='espera'?90:15)){S.on=false;S.ao.caiu&&S.ao.caiu('rede');}})
  .finally(function(){if(v===vez&&S.on)timer=setTimeout(gira,!S.estado?900:todosDiretos()?2200:180,v);});
}
function chegou(de,d){if(!d||!(d.n>(ultN[de]||0)))return;ultN[de]=d.n;S.ao.estado&&S.ao.estado(de,d);}
S.zera=function(){ultN={};};
/* ---- ligação direta ---- */
function espera(pc){return new Promise(function(ok){if(pc.iceGatheringState==='complete')return ok();
  var t=setTimeout(ok,1800);pc.addEventListener('icegatheringstatechange',function(){if(pc.iceGatheringState==='complete'){clearTimeout(t);ok();}});});}
function canal(id,dc){var p=pares[id];p.dc=dc;
  dc.onopen=function(){p.ouvi=performance.now();};
  dc.onmessage=function(ev){p.ouvi=performance.now();if(ev.data==='.')return;try{chegou(id,JSON.parse(ev.data));}catch(e){}};}
function novo(id){try{var pc=new RTCPeerConnection({iceServers:STUN});pares[id]={pc:pc,dc:null,ouvi:0};return pc;}catch(e){return null;}}
function manda(p,o){caixa.push({p:p,d:JSON.stringify(o)});}
function ligar(){var pc=novo(0),v=vez;if(!pc)return;canal(0,pc.createDataChannel('ratao',{ordered:false,maxRetransmits:0}));
  pc.createOffer().then(function(d){return pc.setLocalDescription(d);}).then(function(){return espera(pc);})
  .then(function(){if(v===vez)manda(0,pc.localDescription);}).catch(function(){});}
function recado(m){
  var d;try{d=JSON.parse(m.d);}catch(e){return;}
  if(S.id===0&&d.type==='offer'){if(SEM_RTC)return;var pc=novo(m.de);if(!pc)return;pc.ondatachannel=function(e){canal(m.de,e.channel);};
    pc.setRemoteDescription(d).then(function(){return pc.createAnswer();}).then(function(a){return pc.setLocalDescription(a);})
    .then(function(){return espera(pc);}).then(function(){manda(m.de,pc.localDescription);}).catch(function(){});}
  else if(S.id!==0&&d.type==='answer'&&pares[0])pares[0].pc.setRemoteDescription(d).catch(function(){});
}
S.envia=function(o){var t=JSON.stringify(o);for(var k in pares){var d=pares[k].dc;if(d&&d.readyState==='open'&&d.bufferedAmount<20000)try{d.send(t);}catch(e){}}};
setInterval(function(){for(var k in pares){var d=pares[k].dc;if(d&&d.readyState==='open')try{d.send('.');}catch(e){}}},700);
addEventListener('pagehide',function(){if(S.on&&navigator.sendBeacon&&(S.id!==0||S.fase==='jogo')){var b=new URLSearchParams({acao:'sair',code:S.code,id:S.id,tok:S.tok});navigator.sendBeacon('../sala5.php',b);}});
window.Sala=S;
})();
