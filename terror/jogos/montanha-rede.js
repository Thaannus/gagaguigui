/* montanha-rede.js — parque aberto: a fila e os bancos vêm do servidor; os gestos vão de um aparelho para o outro.
   Liga direto um no outro (WebRTC); com quem não der, passa pelo montanha.php. */
(function(){
'use strict';
var STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}],SEM=/[?&]rtc=0/.test(location.search);
var N={on:false,id:0,lobby:0,papel:3,js:{},ao:{},nome:'',fila:[],trem:null,quer:0,lugar:null},tok='',pares={},caixa=[],vez=0,timer=0,falhas=0,off=null,rttM=1e9,ult='';
function post(o){var b=new URLSearchParams();for(var k in o)b.set(k,o[k]);var c=new AbortController(),t=setTimeout(function(){c.abort();},9000),t0=performance.now();
  return fetch('../montanha.php',{method:'POST',body:b,signal:c.signal,cache:'no-store'}).then(function(r){return r.json();}).then(function(r){var rt=performance.now()-t0;if(r.h&&rt<rttM*1.3){rttM=Math.min(rt,rttM);off=r.h*1000+rt/2-Date.now();}return r;}).finally(function(){clearTimeout(t);});}
N.hora=function(){return(Date.now()+(off||0))/1000;};
N.temServidor=function(){return post({acao:'ping'}).then(function(r){return!!r.ok;}).catch(function(){return false;});};
N.entra=function(nome){N.nome=nome;return post({acao:'entrar',nome:nome}).then(function(r){if(!r.ok)return r;fecha();N.on=true;N.id=r.id;N.lobby=r.lobby;N.papel=r.papel;tok=r.tok;N.js={};N.fila=[];N.trem=null;falhas=0;gira(++vez);return r;});};
function fecha(){for(var k in pares)try{pares[k].pc.close();}catch(e){}pares={};caixa=[];}
N.sai=function(){if(!N.on)return;N.on=false;vez++;clearTimeout(timer);fecha();post({acao:'sair',lobby:N.lobby,id:N.id,tok:tok}).catch(function(){});N.js={};};
function viva(p){return p&&p.dc&&p.dc.readyState==='open'&&performance.now()-p.ouvi<3000;}
function todos(){for(var k in N.js)if(!viva(pares[k]))return false;return true;}
N.diretos=function(){var n=0;for(var k in N.js)if(viva(pares[k]))n++;return n;};
function chegou(id,d){var j=N.js[id];if(!j||!Array.isArray(d)||d.length<8||!d.every(function(v){return typeof v==='number'&&isFinite(v);})||j.s&&d[0]<=j.s[0])return;j.s=d;j.em=performance.now();}
function gira(v){if(!N.on||v!==vez)return;var dir=todos(),o={acao:'troca',lobby:N.lobby,id:N.id,tok:tok},env=caixa.splice(0,10);if(env.length)o.m=JSON.stringify(env);if(ult&&!dir)o.e=ult;o.q=N.quer;if(N.lugar!=null){o.lug=N.lugar;N.lugar=null;}
  post(o).then(function(r){if(v!==vez)return;
    if(!r.ok){/* ficou parado tempo demais: entra de novo sozinho */vez++;N.on=false;fecha();return N.entra(N.nome).then(function(q){if(!q.ok)N.ao.caiu&&N.ao.caiu();});}
    falhas=0;N.fila=r.f||[];N.trem=r.t;var tem={};r.j.forEach(function(j){tem[j.id]=1;if(!N.js[j.id]){N.js[j.id]={id:j.id,nome:j.nome,papel:j.papel,s:null,em:0};N.ao.chega&&N.ao.chega(N.js[j.id]);if(j.id<N.id)liga(j.id);}});
    for(var k in N.js)if(!tem[k]){N.ao.vai&&N.ao.vai(N.js[k]);if(pares[k])try{pares[k].pc.close();}catch(e){}delete pares[k];delete N.js[k];}
    r.m.forEach(recado);for(k in r.e)try{chegou(+k,JSON.parse(r.e[k]));}catch(e){}
  }).catch(function(){if(v!==vez)return;caixa=env.concat(caixa);if(++falhas>10){N.on=false;fecha();N.ao.caiu&&N.ao.caiu();}})
  .finally(function(){if(v===vez&&N.on)timer=setTimeout(gira,todos()?700:Object.keys(N.js).length>4?330:200,v);});}
/* ---- ligação direta: quem chegou depois chama quem já estava ---- */
function espera(pc){return new Promise(function(ok){if(pc.iceGatheringState==='complete')return ok();var t=setTimeout(ok,1600);pc.addEventListener('icegatheringstatechange',function(){if(pc.iceGatheringState==='complete'){clearTimeout(t);ok();}});});}
function novo(id){if(SEM)return null;try{var pc=new RTCPeerConnection({iceServers:STUN});pares[id]={pc:pc,dc:null,ouvi:0};return pc;}catch(e){return null;}}
function canal(id,dc){var p=pares[id];if(!p)return;p.dc=dc;dc.onopen=function(){p.ouvi=performance.now();};dc.onmessage=function(e){p.ouvi=performance.now();if(e.data!=='.')try{chegou(id,JSON.parse(e.data));}catch(x){}};}
function manda(p,o){caixa.push({p:p,d:JSON.stringify(o)});}
function liga(id){var pc=novo(id),v=vez;if(!pc)return;canal(id,pc.createDataChannel('mr',{ordered:false,maxRetransmits:0}));pc.createOffer().then(function(d){return pc.setLocalDescription(d);}).then(function(){return espera(pc);}).then(function(){if(v===vez)manda(id,pc.localDescription);}).catch(function(){});}
function recado(m){var d;try{d=JSON.parse(m.d);}catch(e){return;}if(!d)return;
  if(d.type==='offer'){var pc=novo(m.de);if(!pc)return;pc.ondatachannel=function(e){canal(m.de,e.channel);};pc.setRemoteDescription(d).then(function(){return pc.createAnswer();}).then(function(a){return pc.setLocalDescription(a);}).then(function(){return espera(pc);}).then(function(){manda(m.de,pc.localDescription);}).catch(function(){});}
  else if(d.type==='answer'&&pares[m.de])pares[m.de].pc.setRemoteDescription(d).catch(function(){});}
var seq=0;N.envia=function(a){ult=JSON.stringify([Date.now()+(++seq%2)].concat(a));for(var k in pares){var d=pares[k].dc;if(d&&d.readyState==='open'&&d.bufferedAmount<8000)try{d.send(ult);}catch(e){}}};
setInterval(function(){for(var k in pares){var d=pares[k].dc;if(d&&d.readyState==='open')try{d.send('.');}catch(e){}}},800);
addEventListener('pagehide',function(){if(N.on&&navigator.sendBeacon)navigator.sendBeacon('../montanha.php',new URLSearchParams({acao:'sair',lobby:N.lobby,id:N.id,tok:tok}));});
window.Rede=N;
})();
