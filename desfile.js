/* desfile.js — o jogo "Desfile Fashion": tela, votos, som e o motor de jogar só com robôs */
(function(){
'use strict';
var D=window.DESFILE,A=window.Arte,CAT=D.cats,$=function(i){return document.getElementById(i);};
var T_SALA=10,T_VESTIR=100,T_VEZ=9,T_PODIO=16,MINIMO=6;
function rnd(n){return Math.floor(Math.random()*n);}function sorteia(a){return a[rnd(a.length)];}
function guarda(k,v){try{localStorage.setItem(k,v);}catch(e){}}function pega(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function agora(){return Date.now()/1000;}
function pode(z){return!!vip&&(z===vip||z==='c');} // 'c' = de todo VIP
function natural(k,i){var n=CAT[k].nat;return look[k][0]!==i&&n&&n[i]!==undefined?n[i]:look[k][1];}
/* com grupos, só vale o que está em algum grupo (os outros cabelos ficaram guardados no desenho, sem aparecer) */
function comuns(q){if(q.grupos)return[].concat.apply([],Object.keys(q.grupos).map(function(n){return q.grupos[n];}));return q.itens.map(function(_,i){return i;}).filter(function(i){return!(q.vip&&q.vip[i]);});}
/* peças VIP: dependem do apelido (só o resumo dele fica aqui) */
var vip='',vipK=3,VIPS={'710c3b9cf649959e53a7acff8c90701671c5059b0c0c9748a7db80393cd49f64':'a','2134f4069db221b4fe1ca06e6ddff348bebb480cbb309987b8a390f5c0491069':'a','6c627fc26db1aea21a724b0a032b4e064a6c58b1f28377050cb1b356c5c7fece':'a','316cf64b3a608175127a278baa20239014db8502a72c9bf94e0e6242fb272070':'b'};
function veVip(n){var t=n.toLowerCase().replace(/[áàãâ]/g,'a').replace(/[éê]/g,'e').replace(/í/g,'i').replace(/[óô]/g,'o');
  return Promise.resolve().then(function(){return crypto.subtle.digest('SHA-256',new TextEncoder().encode('desfile:'+t));}).then(function(b){return VIPS[Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2);}).join('')]||'';}).catch(function(){return'';})
    .then(function(v){vip=v;if(v==='b'&&!pega('desfile_base'))poeBase('b');look=look.map(function(x,k){var z=CAT[k].vip;return z&&z[x[0]]&&!pode(z[x[0]])?[0,x[1],x[2]]:x;});});}
function ehNada(k,i){return i===0&&/^(Nada|Nenhum)$/.test(CAT[k].itens[0]);}

/* ---------- regras dos robôs (iguais às do desfile.php) ---------- */
function lookRobo(tema){
  var T=D.temas[tema],cap=45+rnd(46),uv=T.pref.vestido&&rnd(100)<65;
  var r=CAT.map(function(q){var p=T.pref[q.id],i=sorteia(comuns(q));
    if(p&&rnd(100)<cap)i=sorteia(p);else if(/cabeca|oculos|costas|mao|joia/.test(q.id)&&rnd(100)<70)i=0;
    if(q.id==='vestido')i=uv?sorteia(p):0;
    return[i,rnd(100)<cap?sorteia(T.cores):rnd(D.cores.length),rnd(100)<55?0:rnd(D.estampas.length)];});
  r[0]=[0,0,0];return r;
}
function notaRobo(l,tema){
  var T=D.temas[tema],a=0,co=0,nv=0,v=l[A.ix.vestido][0];
  CAT.forEach(function(q,k){if(v&&(q.id==='cima'||q.id==='baixo'))return;
    if((T.pref[q.id]||[]).indexOf(l[k][0])>=0)a++;
    if(q.vip&&q.vip[l[k][0]]&&nv<2){nv++;a++;}
    if(q.cor&&q.id!=='cabelo'&&!ehNada(k,l[k][0])&&T.cores.indexOf(l[k][1])>=0)co++;});
  if(co>=2)a++;
  return Math.max(1,Math.min(5,Math.round(2+3*Math.min(1,a/4)+(rnd(141)-70)/100)));
}
/* motor local: responde igual ao servidor */
function Local(nome,lk){
  var s={fase:'sala',ini:agora(),fim:agora()+4,tema:-1,rodada:0,us:[],des:[],res:[],v:{}},eu={id:1,nome:nome,look:lk,pronto:false},bots=[];
  function avanca(){
    var t=agora();if(s.fase==='vestir'&&eu.pronto&&s.fim>t+1)s.fim=t+1;if(t<s.fim)return;
    if(s.fase==='sala'){var l=D.temas.map(function(_,i){return i;}).filter(function(i){return s.us.indexOf(i)<0;});s.tema=sorteia(l);s.us=s.us.concat(s.tema).slice(-10);
      var ns=D.robos.slice();bots=[];while(bots.length<MINIMO-1)bots.push({id:bots.length+2,nome:ns.splice(rnd(ns.length),1)[0]});
      s.rodada++;s.fase='vestir';s.fim=t+T_VESTIR;s.v={};s.des=[];s.res=[];eu.pronto=false;}
    else if(s.fase==='vestir'){s.des=bots.map(function(b){return{id:b.id,nome:b.nome,bot:1,look:lookRobo(s.tema)};});s.des.splice(rnd(6),0,{id:1,nome:eu.nome,bot:0,look:eu.look});s.fase='desfile';s.fim=t+T_VEZ*s.des.length;}
    else if(s.fase==='desfile'){s.res=s.des.map(function(d){var v=s.v[d.id]?[s.v[d.id]]:[];s.des.forEach(function(b){if(b.bot&&b.id!==d.id)v.push(notaRobo(d.look,s.tema));});
      return{id:d.id,m:Math.round(v.reduce(function(a,b){return a+b;},0)/v.length*100)/100,n:v.length};}).sort(function(a,b){return b.m-a.m;});s.fase='podio';s.fim=t+T_PODIO;}
    else{s.fase='sala';s.fim=t+4;s.des=[];s.res=[];}
    s.ini=t;
  }
  return function(acao,x){
    avanca();if(x.look)eu.look=JSON.parse(x.look);if(x.pronto&&s.fase==='vestir')eu.pronto=x.pronto==='1';if(x.est&&s.fase==='desfile')s.v[x.alvo]=+x.est;
    return Promise.resolve({ok:true,fase:s.fase,resta:s.fim-agora(),foi:agora()-s.ini,vez:T_VEZ,tema:s.tema,rodada:s.rodada,eu:1,
      j:[{id:1,nome:eu.nome,bot:0,pronto:eu.pronto?1:0,joga:1}].concat(bots.map(function(b){return{id:b.id,nome:b.nome,bot:1,pronto:1,joga:1};})),des:s.des,res:s.res});
  };
}
function posta(x){var f=new FormData();Object.keys(x).forEach(function(k){f.append(k,x[k]);});
  return fetch('desfile.php',{method:'POST',body:f}).then(function(r){if(!r.ok)throw 0;return r.json();});}

/* ---------- estado ---------- */
var look=null,S=null,sessao=0,troca=null,fila={},chave='',aba=3,pronto=false,votos={},fimL=0,iniL=0,lookMudou=false,vezAtual=-1,online=false;
var PADRAO=[[1,0,0],[2,15,0],[0,0,0],[0,13,0],[0,13,0],[0,9,0],[0,0,0],[0,16,0],[0,1,0],[0,12,0],[0,13,0],[0,16,0],[0,0,0]];
function valido(l){return Array.isArray(l)&&l.length===CAT.length&&l.every(function(x,k){return Array.isArray(x)&&x.length===3&&x.every(function(v,i){return Number.isInteger(v)&&v>=0&&v<[CAT[k].itens.length,D.cores.length,D.estampas.length][i];});});}
try{look=JSON.parse(pega('desfile_look'));}catch(e){}if(!valido(look))look=PADRAO;if(comuns(CAT[1]).indexOf(look[1][0])<0){look=look.map(function(x){return x.slice();});look[1][0]=pega('desfile_base')==='b'?11:2;}
$('apelido').value=pega('desfile_nome')||'';
/* com quem começar: 'a' cabelo comprido, 'b' cabelo curtinho; é para esse visual que o Reiniciar volta */
var base=pega('desfile_base')==='b'?'b':'a';
function poeBase(b){base=b;guarda('desfile_base',b);look=look.map(function(x){return x.slice();});look[1]=b==='b'?[11,15,0]:[2,15,0];reinicia();pintaBase();}
function pintaBase(){['a','b'].forEach(function(b){var e=$('base-'+b);e.className=b===base?'on':'';e.setAttribute('aria-pressed',b===base);});}
['a','b'].forEach(function(b){var e=$('base-'+b),c=document.createElement('canvas'),g,l=PADRAO.map(function(x){return x.slice();});c.width=c.height=152;g=c.getContext('2d');g.scale(.8,.8);g.translate(95,408);if(b==='b'){l[1]=[11,15,0];l[A.ix.cima]=[10,9,0];}
  A.boneco(g,l,{t:1});e.append(c);e.onclick=function(){poeBase(b);};});
pintaBase();

/* ---------- entrar e trocar recados ---------- */
function nomeOk(){var n=$('apelido').value.replace(/[^\p{L} ]/gu,'').replace(/\s+/g,' ').trim();if(!n){$('aviso').textContent='Escreva um apelido só com letras.';$('apelido').focus();return'';}guarda('desfile_nome',n);return n;}
function comeca(t,on){sessao++;troca=t;online=on;S=null;chave='';fila={look:JSON.stringify(look)};$('aviso').textContent='';$('inicio').hidden=true;$('jogo').hidden=false;som.liga();ciclo(sessao);}
$('sozinho').onclick=function(){var n=nomeOk();if(n){som.prepara();veVip(n).then(function(){comeca(Local(n,look),false);});}};
$('apelido').onkeydown=function(e){if(e.key==='Enter')(($('online').hidden)?$('sozinho'):$('online')).click();};
$('online').onclick=function(){var n=nomeOk();if(!n)return;som.prepara();$('online').disabled=true;$('aviso').textContent='Procurando uma passarela…';veVip(n).then(function(){return entra(n);}).then(function(ok){$('online').disabled=false;if(ok)comeca(ok,true);});};
function entra(n){
  return posta({acao:'entrar',nome:n,look:JSON.stringify(look)}).then(function(r){
    if(!r.ok){$('aviso').textContent=r.erro==='nome'?'Esse apelido não pode. Escolha outro.':r.erro==='cheio'?'Está tudo lotado agora. Tente daqui a pouco.':'Não deu para entrar. Tente de novo.';return null;}
    var c={lobby:r.lobby,id:r.id,tok:r.tok},f=function(acao,x){return posta(Object.assign({acao:acao},c,x)).then(function(q){
      if(!q.ok&&q.erro==='fora')return posta({acao:'entrar',nome:n,look:JSON.stringify(look)}).then(function(z){if(z.ok)c={lobby:z.lobby,id:z.id,tok:z.tok};return z;});return q;});};
    f.sair=function(){try{var d=new FormData();d.append('acao','sair');Object.keys(c).forEach(function(k){d.append(k,c[k]);});navigator.sendBeacon('desfile.php',d);}catch(e){}};
    return f;
  }).catch(function(){$('aviso').textContent='Sem conexão com a passarela. Dá para jogar só com robôs!';return null;});
}
var falhas=0;
function ciclo(n){
  if(n!==sessao)return;var x=fila;fila={};if(lookMudou){x.look=JSON.stringify(look);lookMudou=false;}
  troca('troca',x).then(function(r){if(n!==sessao)return;if(!r.ok)throw 0;falhas=0;recebe(r);}).catch(function(e){if(n!==sessao)return;if(e)console.error(e);fila=Object.assign(x,fila);falhas++;
    if(falhas>12){sai();$('aviso').textContent='A conexão caiu. Entre de novo ou jogue com robôs.';}
  }).then(function(){if(n===sessao)setTimeout(ciclo,online?(Object.keys(fila).length?250:1000):250,n);});
}
function sai(){if(troca&&troca.sair)troca.sair();sessao++;troca=null;S=null;som.desliga();$('jogo').hidden=true;$('inicio').hidden=false;}
$('sai').onclick=sai;addEventListener('pagehide',function(){if(troca&&troca.sair)troca.sair();});

function recebe(r){
  S=r;fimL=agora()+r.resta;iniL=agora()-r.foi;
  var k=r.fase+r.rodada+(eu()&&eu().joga);if(k!==chave){var antes=chave;chave=k;if(r.fase==='vestir'&&antes.slice(0,6)!=='vestir'){pronto=false;aba=vip?'vip':3;reinicia();}if(r.fase==='desfile')votos={};vezAtual=-1;painel();som.fase(r.fase);}
  else if(r.fase==='sala'||(r.fase==='vestir'&&!eu().joga)||pronto)quem();
}
function eu(){return S&&S.j.filter(function(j){return j.id===S.eu;})[0]||{joga:0};}
function tag(t,cl,tx){var e=document.createElement(t);if(cl)e.className=cl;if(tx!==undefined)e.textContent=tx;return e;}
function botao(cl,tx,f){var b=tag('button',cl,tx);b.type='button';b.onclick=f;return b;}
var ESTRELA='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8L63 36L93 40L71 61L77 91L50 76L23 91L29 61L7 40L37 36Z"/></svg>';

/* ---------- painéis ---------- */
function msg(h,p){var m=tag('div','msg');m.append(tag('h2','',h));if(p)m.append(tag('p','',p));return m;}
function quem(){var q=$('quem');if(!q)return;q.textContent='';S.j.forEach(function(j){q.append(tag('span',j.id===S.eu?'eu':j.bot?'r':'',j.nome+(S.fase==='vestir'&&!j.bot&&j.pronto?' ✓':'')));});}
function painel(){
  var p=$('painel'),f=S.fase,T=D.temas[S.tema],m;p.textContent='';p.className='';$('nome').hidden=f!=='desfile';
  $('tema').hidden=f==='sala'||!T;if(T)$('tema').textContent=T.nome;
  if(f==='sala'){m=msg('O próximo tema já vem!',online?'Se faltar gente, robôs entram no desfile.':'Os robôs estão chegando.');m.append(Object.assign(tag('div','quem'),{id:'quem'}));p.append(m);quem();}
  else if(f==='vestir'&&!eu().joga){m=msg('Todo mundo está se arrumando','Você chegou no meio: já pode votar nesta rodada e desfila na próxima.');m.append(Object.assign(tag('div','quem'),{id:'quem'}));p.append(m);quem();}
  else if(f==='vestir')vestiario();
  else if(f==='desfile')p.append(tag('div'));
  else{
    var v=S.res.findIndex(function(x){return x.id===S.eu;});
    m=msg(v===0?'Você ganhou o desfile!':v>0?'Você ficou em '+(v+1)+'º lugar':'Resultado do desfile');var ol=tag('ol','lista');
    S.res.forEach(function(r,i){var d=S.des.filter(function(q){return q.id===r.id;})[0],li=tag('li',r.id===S.eu?'eu':'');if(!d)return;li.append(tag('b','',(i+1)+'º'),tag('span','',d.nome));var n=tag('i','',r.m.toFixed(1).replace('.',',')+' ');n.insertAdjacentHTML('beforeend',ESTRELA);li.append(n);ol.append(li);});
    m.append(ol);p.append(m);
  }
}
function vestiario(){
  var p=$('painel');p.textContent='';
  if(pronto){p.className='';var m=msg('Look pronto!','Esperando os outros terminarem.');m.append(Object.assign(tag('div','quem'),{id:'quem'}));p.append(m);var pe=tag('div','pe');pe.append(botao('bt','Mudar o look',function(){pronto=false;fila.pronto='0';vestiario();}));p.append(pe);quem();return;}
  p.className='veste';
  var ab=tag('div','abas'),co=tag('div'),it=tag('div'),pe2=tag('div','pe');co.id='cores';it.id='itens';
  function poeAba(k,nome){var cl=k==='vip'?'vip':'',b=botao(cl+(k===aba?' on':''),nome,function(){aba=k;som.toque(520);Array.prototype.forEach.call(ab.children,function(z){z.classList.toggle('on',z===b);});b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});conteudo();});ab.append(b);}
  if(vip)poeAba('vip','VIP');CAT.forEach(function(q,k){poeAba(k,q.nome);});
  pe2.append(botao('bt b','Reiniciar',function(){reinicia();conteudo();som.toque(480);}),botao('bt b','Surpresa',function(){var l=lookRobo(S.tema);[0,1,2].forEach(function(k){l[k]=look[k];});if(vip)CAT.forEach(function(q,k){var z=Object.keys(q.vip||{}).filter(function(i){return pode(q.vip[i]);});if(z.length&&rnd(2)){var i=+sorteia(z);l[k]=[i,q.nat&&q.nat[i]!==undefined?q.nat[i]:l[k][1],l[k][2]];}});if(base==='b')Object.keys(SAIAS).forEach(function(id){var k=A.ix[id];if(SAIAS[id].indexOf(l[k][0])>=0)l[k][0]=0;});look=l;mudou();conteudo();som.toque(700);}),
    botao('bt ok','Estou pronto!',function(){pronto=true;fila.pronto='1';lookMudou=true;som.toque(880);vestiario();}));
  p.append(ab,co,it,pe2);ab.querySelector('.on').scrollIntoView({inline:'center',block:'nearest'});conteudo();
}
/* o Surpresa não sorteia estas para quem começou com o menino (mas dá para escolher na mão) */
var SAIAS={vestido:[1,2,3,4,9,10],baixo:[3,4,5],cima:[5],sapato:[2],cabeca:[7,10],costas:[1]};
/* tira roupas e acessórios; pele, cabelo e rosto continuam */
function reinicia(){look=PADRAO.map(function(x,k){return(k<3?look[k]:x).slice();});if(base==='b'){look[A.ix.cima]=[10,9,0];look[A.ix.baixo]=[7,10,0];}mudou();}
function mudou(){lookMudou=true;guarda('desfile_look',JSON.stringify(look));}
/* recorte de cada miniatura: centro x, centro y, tamanho */
var ZOOM={pele:[0,-300,150],cabelo:[0,-292,220],rosto:[0,-294,120],vestido:[0,-130,280],cima:[0,-196,130],baixo:[0,-84,170],sapato:[0,-26,80],cabeca:[0,-350,190],oculos:[0,-296,125],costas:[0,-165,290],mao:[60,-200,170],joia:[0,-212,92],pose:[0,-225,300]};
function mini(k,t){
  var c=document.createElement('canvas'),z=ZOOM[CAT[k].id],g;c.width=c.height=132;g=c.getContext('2d');g.scale(132/z[2],132/z[2]);g.translate(z[2]/2-z[0],z[2]/2-z[1]);
  var l=look.map(function(x){return x.slice();}),id=CAT[k].id;l[k]=t;if(id==='cima'||id==='baixo')l[A.ix.vestido]=[0,0,0];if(/pele|cabelo|rosto|oculos/.test(id)&&l[A.ix.cabeca][0]!==9)l[A.ix.cabeca]=[0,0,0];if(id==='rosto')l[A.ix.oculos]=[0,0,0];if(id==='sapato'){l[A.ix.vestido]=[0,0,0];l[A.ix.baixo]=[2,9,0];l[A.ix.costas]=[0,0,0];}if(id==='mao'&&t[0]===5){g.translate(1,-39);g.scale(.62,.62);}if(/pele|cabelo|rosto|oculos|cabeca/.test(id)){l[A.ix.costas]=[0,0,0];if(l[A.ix.vestido][0]===13)l[A.ix.vestido]=[2,l[A.ix.vestido][1],0];}if(id!=='mao')l[A.ix.mao]=[0,0,0];
  fMini.push(function(){A.boneco(g,l,{t:1,pose:id==='pose'});});return c;
}
/* as miniaturas são pintadas aos poucos, para não travar celular mais simples */
var fMini=[];function pintaMinis(){for(var i=0;i<10&&fMini.length;i++)fMini.shift()();}
function conteudo(){
  var vp=aba==='vip',k=vp?vipK:aba,q=CAT[k],co=$('cores'),it=$('itens'),vx=A.ix.vestido;co.textContent='';it.textContent='';co.hidden=!q.cor;it.scrollTop=0;fMini=[];
  function escolhe(t){if(k===vx&&t[0]===0&&look[k][0]===0&&t[1]===look[k][1]&&t[2]===look[k][2])return;var corAntes=look[k][1];look=look.map(function(x){return x.slice();});look[k]=t;
    if(!vp&&!q.est&&t[1]===corAntes){mudou();Array.prototype.forEach.call(it.children,function(z){if(z.dataset.i)z.className=+z.dataset.i===t[0]?'on':'';});som.toque(600+rnd(160));return;}
    if((q.id==='cima'||q.id==='baixo')&&look[vx][0])look[vx][0]=0;mudou();var y=it.scrollTop,x=co.scrollLeft;conteudo();it.scrollTop=y;co.scrollLeft=x;som.toque(600+rnd(160));}
  if(q.cor)D.cores.forEach(function(_,i){var b=botao(look[k][1]===i?'on':'','',function(){escolhe([look[k][0],i,look[k][2]]);});b.style.background=A.tintaCss(i);b.setAttribute('aria-label','Cor '+(i+1));co.append(b);});
  if(vp){var NB=['Rato','Galinha','Pug'],grupos={Rato:[],Galinha:[],Pug:[],Especiais:[]};CAT.forEach(function(z,j){Object.keys(z.vip||{}).forEach(function(i){i=+i;if(!pode(z.vip[i]))return;grupos[z.vip[i]==='c'&&NB[i-(j===vx?18:j===A.ix.cabeca?18:j===A.ix.sapato?10:14)]||'Especiais'].push([z,j,i]);});});
    Object.keys(grupos).forEach(function(nome){it.append(tag('h3','',nome));grupos[nome].forEach(function(p){var z=p[0],j=p[1],i=p[2];var on=look[j][0]===i,b=botao('ouro'+(on?' on':''),'',function(){vipK=k=j;q=z;escolhe([on?0:i,natural(j,i),look[j][2]]);});b.append(mini(j,[i,natural(j,i),look[j][2]]),document.createTextNode(z.itens[i]));it.append(b);});});
    if(k===vx&&q.vip[look[vx][0]])estampas();return;}
  function peca(n,i){if(q.vip&&q.vip[i])return;var b=botao(look[k][0]===i?'on':'','',function(){escolhe([i,look[k][1],look[k][2]]);});b.append(mini(k,[i,look[k][1],look[k][2]]),document.createTextNode(n));b.dataset.i=i;it.append(b);}
  if(q.grupos)Object.keys(q.grupos).forEach(function(nome){it.append(tag('h3','',nome));q.grupos[nome].forEach(function(i){peca(q.itens[i],i);});});else q.itens.forEach(peca);
  function estampas(){it.append(tag('h3','','Estampa'));D.estampas.forEach(function(n,i){var b=botao(look[k][2]===i?'on':'','',function(){escolhe([look[k][0],look[k][1],i]);});b.append(mini(k,[look[k][0],look[k][1],i]),document.createTextNode(n));it.append(b);});}
  if(q.est&&!ehNada(k,look[k][0]))estampas();
}
/* quem está na passarela agora? */
function vez(){if(!S||S.fase!=='desfile'||!S.des.length)return null;var t=agora()-iniL,i=Math.min(S.des.length-1,Math.max(0,Math.floor(t/S.vez)));return{i:i,t:Math.min(S.vez,t-i*S.vez),d:S.des[i]};}
function votar(d){
  var p=$('painel');p.textContent='';$('nome').firstChild.textContent=d.nome;
  if(d.id===S.eu){p.append(msg('É você na passarela!','Arrasa! Os outros estão votando.'));return;}
  var m=msg('Quantas estrelas?'),v=tag('div');v.id='votos';
  function pinta(){Array.prototype.forEach.call(v.children,function(b,i){b.className=i<(votos[d.id]||0)?'on':'';});}
  for(var i=1;i<=5;i++)(function(n){var b=botao('','',function(){var z=vez();if(!z||z.d.id!==d.id)return;votos[d.id]=n;fila.alvo=d.id;fila.est=n;pinta();for(var q=0;q<n;q++)som.toque(620+q*110,q*.07);});b.innerHTML=ESTRELA;b.setAttribute('aria-label',n+(n>1?' estrelas':' estrela'));v.append(b);})(i);
  m.append(v);p.append(m);pinta();
}

/* ---------- cenas ---------- */
var cv=$('cv'),g=cv.getContext('2d'),cp=$('capa'),gc=cp.getContext('2d'),confete=[],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function mede(c){var r=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r);}c.getContext('2d').setTransform(r,0,0,r,0,0);return[w,h];}
function fundo(g,w,h,T,t){
  var f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,T.bg[1]);f.addColorStop(1,T.bg[0]);g.fillStyle=f;g.fillRect(0,0,w,h);
  g.globalAlpha=.3;var n=0;for(var y=40;y<h*.72;y+=74)for(var x=(n++%2)*48-10;x<w+40;x+=96)A.motivo(g,T.m,x,y+(calmo?0:Math.sin(t+x*.02)*6),15,'#fff');g.globalAlpha=1;
}
function cortina(g,w,h,cor,esc){[0,1].forEach(function(l){g.save();if(l){g.translate(w,0);g.scale(-1,1);}var L=Math.max(26,w*.1);for(var i=3;i>=0;i--){g.fillStyle=i%2?cor:esc;g.beginPath();g.moveTo(0,0);g.lineTo(L*(i+1)/4*1.25,0);g.quadraticCurveTo(L*(i+1)/4*1.1,h*.5,L*(i+1)/4,h*.86);g.lineTo(0,h*.86);g.fill();}g.restore();});}
function passarela(g,w,h,T,t){
  var hz=h*.6;g.fillStyle='rgba(43,20,66,.45)';g.fillRect(0,hz,w,h-hz);
  var a=Math.min(w*.16,90),b=Math.min(w*.42,280);g.beginPath();g.moveTo(w/2-a,hz);g.lineTo(w/2+a,hz);g.lineTo(w/2+b,h);g.lineTo(w/2-b,h);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=4;g.strokeStyle='#3b2c4d';g.stroke();
  for(var i=0;i<7;i++){var k=i/6,y=hz+8+(h-hz-14)*k*k,x=a+(b-a)*((y-hz)/(h-hz));[-1,1].forEach(function(s){g.beginPath();g.arc(w/2+s*(x-9*(.5+k*.5)),y,2.5+k*3.5,0,7);g.fillStyle=(Math.floor(t*4)+i)%3?'#ffd23f':'#ff4f93';g.fill();});}
  g.globalCompositeOperation='screen';[-1,1].forEach(function(s){var q=g.createLinearGradient(w/2+s*w*.45,0,w/2,h*.8);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;var m=calmo?0:Math.sin(t*.9+s)*w*.04;g.beginPath();g.moveTo(w/2+s*w*.45,-10);g.lineTo(w/2+s*20-70+m,h*.92);g.lineTo(w/2+s*20+70+m,h*.92);g.fill();});g.globalCompositeOperation='source-over';
}
function plateia(g,w,h,t){var n=Math.ceil(w/46);for(var i=0;i<=n;i++){var x=i*46+((i*17)%13),d=Math.abs(x-w/2);if(d<Math.min(w*.3,210))continue;var y=h-18-((i*29)%14)+(calmo?0:Math.sin(t*5+i*1.7)*3);g.fillStyle='#3b2c4d';g.beginPath();g.arc(x,y,17,0,7);g.fill();g.beginPath();g.ellipse(x,y+38,27,24,0,0,7);g.fill();}}
function mostra(g,l,x,y,e,o){g.save();g.globalAlpha=.2;g.fillStyle='#2a1440';g.beginPath();g.ellipse(x,y+1,62*e,11*e,0,0,7);g.fill();g.globalAlpha=1;g.translate(x,y);g.scale(e,e);A.boneco(g,l,o);g.restore();}
function camarim(w,h,t){
  g.fillStyle='#ffc4da';g.fillRect(0,0,w,h);g.fillStyle='#ffd3e4';for(var i=0;i<w;i+=56)g.fillRect(i,0,28,h);
  var hz=h*.86;g.fillStyle='#b9744f';g.fillRect(0,hz,w,h-hz);g.fillStyle='#3b2c4d';g.fillRect(0,hz-3,w,4);
  var mw=Math.min(w*.66,h*.72),mx=(w-mw)/2,my=64;g.fillStyle='#ffd23f';g.strokeStyle='#3b2c4d';g.lineWidth=4;g.beginPath();g.roundRect(mx,my,mw,hz-my+6,[mw/2,mw/2,0,0]);g.fill();g.stroke();
  var q=g.createLinearGradient(mx,my,mx+mw,hz);q.addColorStop(0,'#e9f8ff');q.addColorStop(.5,'#c6eafa');q.addColorStop(1,'#eefaff');g.fillStyle=q;g.beginPath();g.roundRect(mx+14,my+14,mw-28,hz-my-8,[mw/2-14,mw/2-14,0,0]);g.fill();g.stroke();
  for(i=0;i<=8;i++){var a=Math.PI+i*Math.PI/8,r=mw/2-7;g.beginPath();g.arc(w/2+Math.cos(a)*r,my+mw/2+Math.sin(a)*r,5,0,7);g.fillStyle=(Math.floor(t*2)+i)%2?'#fff':'#fff3b0';g.fill();g.lineWidth=2;g.stroke();}
  var e=Math.min((h-84)/440,w/300);mostra(g,look,w/2,h-16,e,{t:t,pose:(aba!=='vip'&&CAT[aba].id==='pose')||pronto});
}
function podio(w,h,t){
  var T=D.temas[S.tema];fundo(g,w,h,T,t);cortina(g,w,h*1.2,'#e0336f','#b81f57');g.fillStyle='rgba(43,20,66,.45)';g.fillRect(0,h*.9,w,h*.1);
  var pw=Math.min(w*.3,190),alt=[h*.2,h*.14,h*.1],xs=[0,-1,1],cs=['#ffd23f','#dfe6f0','#f0a868'],e=Math.min((h*.74-52)/440,pw/135);
  [2,1,0].forEach(function(i){var r=S.res[i];if(!r)return;var d=S.des.filter(function(q){return q.id===r.id;})[0];if(!d)return;var x=w/2+xs[i]*pw,y=h*.95-alt[i],z=i?e*.86:e;
    g.fillStyle=cs[i];g.strokeStyle='#3b2c4d';g.lineWidth=4;g.beginPath();g.roundRect(x-pw/2+2,y,pw-4,h-y+10,8);g.fill();g.stroke();g.fillStyle='#3b2c4d';g.font='800 '+Math.min(34,h*.09)+'px "Baloo 2",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,x,y+alt[i]*.52);
    mostra(g,d.look,x,y,z,{t:t+i,pose:true,bot:d.bot});});
  if(!calmo){if(confete.length<70)confete.push({x:Math.random()*w,y:-10,v:60+Math.random()*90,c:sorteia(['#ff4f93','#ffd23f','#7ed0f5','#4fb860','#fff']),r:Math.random()*6});
    confete.forEach(function(q){q.y+=q.v/60;if(q.y>h){q.y=-10;q.x=Math.random()*w;}g.save();g.translate(q.x+Math.sin(t*2+q.r)*12,q.y);g.rotate(t*3+q.r);g.fillStyle=q.c;g.fillRect(-5,-3,10,6);g.restore();});}
}
var CAPA=[[[3,0,0],[10,1,0],[5,0,0],[3,16,7],[0,0,0],[0,0,0],[2,16,0],[1,16,0],[0,0,0],[0,0,0],[0,0,0],[1,0,0],[3,0,0]],[[1,0,0],[6,13,0],[1,0,0],[0,0,0],[5,14,0],[5,7,2],[2,13,0],[7,7,0],[0,0,0],[1,12,0],[11,5,0],[0,0,0],[0,0,0]],[[5,0,0],[4,1,0],[2,0,0],[0,0,0],[4,11,0],[6,1,0],[1,3,0],[0,0,0],[4,5,0],[0,0,0],[10,3,0],[0,0,0],[1,0,0]]];
function quadro(){
  requestAnimationFrame(quadro);pintaMinis();var t=performance.now()/1000,m,w,h;
  if(!$('inicio').hidden){m=mede(cp);w=m[0];h=m[1];var T=D.temas[11];fundo(gc,w,h,{bg:['#ffd6e6','#ff4f93'],m:'estrela'},t);cortina(gc,w,h,'#8e2a8a','#6d1c72');passarela(gc,w,h,T,t);
    var e=Math.min((h-30)/455,w/330);[1,2,0].forEach(function(i){mostra(gc,CAPA[i],w/2+[0,-1,1][i]*112*e,h-(i?h*.1:12),i?e*.84:e,{t:t+i*.7,pose:true});});return;}
  if(!S)return;m=mede(cv);w=m[0];h=m[1];
  var r=Math.max(0,Math.ceil(fimL-agora())),z=vez();if(z)r=Math.max(0,Math.ceil(S.vez-z.t));if($('tempo').textContent!==''+r){$('tempo').textContent=r;$('tempo').className='chip'+(S.fase==='vestir'&&r<=10?' fim':'');if(S.fase==='vestir'&&r<=5&&r>0&&!pronto)som.toque(420);}
  if(S.fase==='vestir'&&eu().joga)return camarim(w,h,t);
  if(S.fase==='podio'&&S.res.length)return podio(w,h,t);
  T=D.temas[S.tema>=0&&S.fase!=='sala'?S.tema:11];fundo(g,w,h,T,t);cortina(g,w,h,'#e0336f','#b81f57');passarela(g,w,h,T,t);
  if(z){if(z.i!==vezAtual){vezAtual=z.i;votar(z.d);som.palmas();}
    var k=Math.min(1,z.t/3.2),s=k*k*(3-2*k),f=z.t>S.vez-1?1+(z.t-S.vez+1)*.5:1,E=Math.min((h-70)/460,w/270),pa=k>=1;
    var y=h*.63+(h-50-h*.63)*s;mostra(g,z.d.look,w/2,y,E*(.42+.58*s)*(f>1?2-f:1),{t:t,anda:pa?0:1,pose:pa,bot:z.d.bot});
    if(pa&&!calmo)for(var i=0;i<2;i++){var c=Math.sin(Math.floor(t*5)*12.9+i*7)*.5+.5;if(c>.62){var x=(i?w*.9:w*.1)+(c-.8)*60,q=g.createRadialGradient(x,h-50,0,x,h-50,60);q.addColorStop(0,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-60,h-110,120,120);}}}
  plateia(g,w,h,t);
}

/* ---------- som: batida de passarela ---------- */
var som=(function(){
  var ac,vol,ligado=pega('desfile_som')!=='0',tm,passo=0,prox=0,fase='sala';
  function prepara(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(!vol){vol=ac.createGain();vol.gain.value=ligado?.5:0;vol.connect(ac.destination);}ac.resume();}catch(e){}}
  function nota(f,t,d,tp,v,f2){if(!ac)return;var o=ac.createOscillator(),q=ac.createGain();o.type=tp;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(vol);o.start(t);o.stop(t+d+.02);}
  function chiado(t,d,v,hz){if(!ac)return;var n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);var s=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hz;q.gain.value=v;s.connect(f);f.connect(q);q.connect(vol);s.start(t);}
  var BX=[110,110,130.8,98],AC=[[440,523,659],[440,523,659],[523,659,784],[392,494,587]];
  function toca(){if(!ac||ac.state!=='running'||document.hidden)return;if(prox<ac.currentTime)prox=ac.currentTime+.05;
    while(prox<ac.currentTime+.25){var k=passo%16,c=Math.floor(passo/16)%4,forte=fase==='desfile'||fase==='podio';
      if(forte&&k%4===0)nota(140,prox,.16,'sine',.5,45);if(k%4===2)chiado(prox,.05,forte?.12:.05,7000);if(forte&&k%8===4)chiado(prox,.12,.16,1800);
      if(k%4===(forte?2:0))nota(BX[c],prox,.18,'triangle',.3);if([0,3,6,10,12].indexOf(k)>=0)nota(AC[c][(k+c)%3],prox,.22,'triangle',forte?.1:.07);
      prox+=forte?.125:.15;passo++;}}
  return{prepara:prepara,liga:function(){prepara();clearInterval(tm);tm=setInterval(toca,80);},desliga:function(){clearInterval(tm);},fase:function(f){fase=f;if(f==='podio')[523,659,784,1047].forEach(function(q,i){if(ac)nota(q,ac.currentTime+i*.12,.4,'triangle',.25);});},
    toque:function(f,d){if(ac)nota(f,ac.currentTime+(d||0),.1,'sine',.16);},palmas:function(){if(ac)for(var i=0;i<16;i++)chiado(ac.currentTime+i*.055+Math.random()*.04,.05,.08,1500);},
    alterna:function(){ligado=!ligado;guarda('desfile_som',ligado?'1':'0');prepara();if(vol)vol.gain.value=ligado?.5:0;return ligado;},ligado:function(){return ligado;}};
})();
function pintaSom(){$('som').textContent=som.ligado()?'Som':'Mudo';$('som').setAttribute('aria-pressed',som.ligado());}
$('som').onclick=function(){som.alterna();pintaSom();};pintaSom();
if(window.SO_ROBOS){$('online').hidden=true;$('sozinho').className='bt p';$('sozinho').textContent='Jogar com robôs';}
requestAnimationFrame(quadro);
})();
