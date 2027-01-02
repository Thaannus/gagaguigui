/* montanha.js — "Montanha-Russa do Medo": fila, trem em duplas e o passeio.
   1 galinha (a mais assustada; tem Modo Laura), 2 rato (sombrio, mas com menos sustos; um dos apelidos também escolhe o Modo Laura), 3 sapo (no meio), 4 pug (mesmas regras do sapo). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},A=Arte,K=Trilho,M=K.M,O=K.O,V=THREE.Vector3,TAU=Math.PI*2,som=Som,GAL=1,RAT=2,SAP=3,PUG=4,LUG=8;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(a,b){return a+Math.random()*(b-a);}function lim(v,a,b){return v<a?a:v>b?b:v;}function sorte(l){return l[Math.random()*l.length|0];}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
/* ================= CENA ================= */
var cv=$('c3'),R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){$('menu').innerHTML='<h1>Este aparelho não consegue mostrar 3D.</h1>';return;}
var C=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.08,330);C.background=new THREE.Color(0);C.fog=new THREE.Fog(0,3,60);
var ceu=new THREE.HemisphereLight(0xffffff,0x222222,.5),lua=new THREE.DirectionalLight(0xaab4ff,.3);lua.position.set(-30,40,-20);C.add(ceu,lua);
var foco=new THREE.SpotLight(0xffe4b8,2,46,.6,.7,1),perto=new THREE.PointLight(0xffd9a8,.5,9,1.4),verm=new THREE.PointLight(0xff3a20,1.6,26,1.1),est=new THREE.PointLight(0xffc27a,1.1,26,1.1),susL=new THREE.PointLight(0xff4a30,0,9,1.2),monL=new THREE.PointLight(0xdfe6ff,0,7,1);C.add(monL,foco,foco.target,perto,verm,est,susL);est.position.set(5,6,3);
var PR=Math.min(devicePixelRatio||1,1.75);function mede(){R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}addEventListener('resize',mede);
K.constroi(C);var mon=A.comprido();C.add(mon);mon.visible=false;
/* o segundo bicho: só a cabeça, usada na cara de quem desmaia */
var H0=new V();(function(){zera();mon.updateMatrixWorld(true);mon.p.cab.getWorldPosition(H0);})();
function zera(){var p=mon.p;p.quadril.position.y=1.75;p.quadril.rotation.set(0,0,0);p.torso.rotation.set(.1,0,0);p.pesc.rotation.set(0,0,0);p.cab.rotation.set(0,0,0);p.maxi.rotation.set(.1,0,0);p.maxi.position.y=-.2;p.goela.scale.y=.1;p.goela.position.y=-.23;[p.be,p.bd,p.pe,p.pd].forEach(function(b){b.rotation.set(0,0,0);b.f.rotation.set(0,0,0);});}
function corre(t,v){var a=mon.p,s=Math.sin(t*(v||18));a.quadril.position.y=1.05;a.quadril.rotation.x=.25;a.torso.rotation.x=1.18;a.pesc.rotation.x=-.9;a.maxi.rotation.x=.95;a.maxi.position.y=-.36;a.goela.scale.y=.3;a.goela.position.y=-.35;[[a.be,-1],[a.bd,1]].forEach(function(b){b[0].rotation.x=-1.25+b[1]*s*.8;b[0].f.rotation.x=-.4;});[[a.pe,1],[a.pd,-1]].forEach(function(b){b[0].rotation.x=-.9+b[1]*s*.7;b[0].f.rotation.x=1.2;});a.cab.rotation.z=Math.sin(t*31)*.12;}
function para(t,ab){zera();var a=mon.p;a.torso.rotation.x=.18+Math.sin(t*.9)*.05;a.cab.rotation.z=.42*Math.sin(t*.7);a.maxi.rotation.x=.1+(ab||0)*.95;a.goela.scale.y=.1+(ab||0)*.22;a.be.rotation.x=-.25;a.bd.rotation.x=-.15;}

/* ================= ESTADO ================= */
/* cor: corações; gap: segundos entre perigos; av: aviso em segundos (0 = nenhum) */
var NIV=[null,{cor:4,gap:2.3,av:1.05},{cor:5,gap:3.3,av:1.7},{cor:5,gap:2.9,av:1.5},{cor:3,gap:1.45,av:0}];
var tela='menu',on=false,papel=SAP,laura=0,T=0,eu=null,camY=0,camX=0,olha=null,bt={},tec={},fase='',assiste=false,meuN=0,foraN=0,acab=0,emo=0,emoT=0,foto='',trOff=null,pulo=0;
/* regra: de quem são os sustos. No Modo Laura, são os da galinha, seja qual for o bicho */
var podeL=0;function regra(){return laura?GAL:papel===PUG?SAP:papel;}function niv(){return NIV[laura?4:regra()];}
function trem(){return on?Rede.trem:trOff;}function banco(){var t=trem();return t?t.as.indexOf(Rede.id):-1;}
/* perigos do passeio: iguais para quem joga no mesmo nível na mesma volta */
function perigos(seed){var s=(seed*7919+regra()*31+laura*101)%2147483646+1,n=niv(),l=[];function r(){s=s*16807%2147483647;return s/2147483647;}
  var t=6,ant='';while(t<K.DUR-5){t+=n.gap*(.75+r()*.6);var c=K.trecho(K.anda(t)),c2=K.trecho(K.anda(t+.6));if(/estacao|subida|topo|volta|fim/.test(c)||c2==='volta'||t>K.PAR.t-4&&t<K.PAR.t+K.PAR.d+1.5)continue;var ty='EBD'[r()*3|0];if(ty===ant&&r()<.6)ty='EBD'[r()*3|0];ant=ty;l.push({t:t,y:ty,c:c});}return l;}
function novoPasseio(){var t=trem(),b=banco();limpaObs();eu={b:b,t0:t.t0,n:t.n,cor:niv().cor,max:niv().cor,pts:0,le:0,du:0,br:0,mao:0,maoT:0,dor:0,desm:0,des:0,inv:0,bate:0,desv:0,obs:perigos(t.n),px:0,ev:{},olhT:0,fim:0};
  var j=b>>1;eu.obs.forEach(function(o){o.r=K.anda(o.t);o.g=perigo3(o,j,b&1?-.52:.52);});camY=0;camX=0;foto='';verT=0;
  if(regra()===GAL)lugarVazio();}
/* ---- perigos em 3D ---- */
var obs3=[];function limpaObs(){obs3.forEach(function(g){C.remove(g);});obs3=[];bon3.forEach(function(g){g.visible=false;});}
function perigo3(o,j,sx){var g=A.grupo(C),b=K.carro(o.r,j,K.base()),cr={queda:'#4a3a30',bosque:'#5a4638',saida:'#5a4638',boca:'#b3455a',parque:'#b9a33a',parada:'#3a2c33',fuga:'#5a4638'}[o.c]||'#5a4638',i;g.position.copy(b.p).addScaledVector(b.t,.35);g.quaternion.copy(K.quat(b,new THREE.Quaternion()));
  if(o.y==='B'){A.tubo(g,cr,.2,[[-3.4,2.7,0],[-1.2,2.02,.1],[1.1,2.06,-.1],[3.4,2.8,0]]);for(i=0;i<7;i++)A.cone(g,'#efe3c0',.07,.34,(i-3)*.5,1.84,0,Math.PI);A.peca(g,A.GE,A.luz('#ff5a3a'),.09,.09,.09,-.3,2.12,-.2);A.peca(g,A.GE,A.luz('#ff5a3a'),.09,.09,.09,.3,2.12,-.2);}
  else{var s=o.y==='E'?1:-1,px=sx+s*.08;/* mão comprida que vem de um lado */A.tubo(g,cr,.13,[[s*4,.6,.2],[s*2.9,2.2,.1],[px+s*.75,1.9,0]]);A.esf(g,cr,.24,.3,.16,px+s*.55,1.78,0);for(i=0;i<4;i++){var y=1.35+i*.26;A.tubo(g,cr,.05,[[px+s*.55,1.75+(i-1.5)*.1,0],[px+s*.3,y+.1,-.12],[px,y,-.2]]);A.cone(g,'#efe3c0',.05,.2,px-s*.06,y,-.24,0,s*1.5);}A.peca(g,A.GE,A.luz('#ff5a3a'),.08,.08,.05,px+s*.55,1.85,-.17);}
  g.visible=false;obs3.push(g);return g;}
/* os meus braços, quando levanto */
var maos=A.grupo(C);function fazMaos(){while(maos.children.length)maos.remove(maos.children[0]);var c=papel===GAL?'#fbf6ea':papel===RAT?'#b8a9c4':papel===PUG?'#e3bd88':'#5dbb4a',d=papel===GAL?'#e6d8bd':papel===RAT?'#f7b9c6':papel===PUG?'#3a2e31':'#438a36';for(var i=0;i<2;i++){var g=A.grupo(maos);A.esf(g,c,papel===GAL?.13:papel===PUG?.085:.05,.28,.05,0,0,0);if(papel===GAL)for(var k=0;k<4;k++)A.esf(g,d,.032,.1,.03,(k-1.5)*.06,.26-Math.abs(k-1.5)*.03,0);else if(papel===PUG){/* patinha com almofadas */A.esf(g,d,.1,.085,.06,0,.29,0);A.esf(g,'#ff9db4',.042,.034,.02,0,.27,.055);for(k=0;k<3;k++)A.esf(g,'#ff9db4',.018,.02,.015,(k-1)*.045,.325,.05);}else{A.esf(g,d,.075,.07,.05,0,.29,0);for(k=0;k<4;k++)A.esf(g,d,.022,.055,.022,(k-1.5)*.042,.37,0);}}}
/* ---- bonecas nos bancos vazios (só a galinha vê) ---- */
var bon3=[];for(var bi=0;bi<LUG;bi++){var bb=K.boneca(C);bb.scale.setScalar(.72);bb.visible=false;bon3.push(bb);}
function lugarVazio(){eu.vaz=[];var t=trem();t.as.forEach(function(i,k){if(!i&&(laura||k%3!==1))eu.vaz.push(k);});}

/* ================= TEMAS ================= */
function tema(){var t=laura?{b:0x050205,n:3,f:36,h:.15,c:0x8a7fb0,g:0x3a1014,l:.08,ca:0x1c1f1c}:[null,{b:0x08040d,n:4,f:50,h:.24,c:0x8f84b8,g:0x3a1418,l:.14,ca:0x232a25},{b:0x1f1230,n:8,f:74,h:.42,c:0xb9a0e8,g:0x3c2040,l:.26,ca:0x3a3350},{b:0x171733,n:9,f:88,h:.5,c:0xa9a8ee,g:0x3a2a3c,l:.34,ca:0x30443c}][regra()];
  C.background.set(t.b);C.fog.color.set(t.b);C.fog.near=t.n;C.fog.far=t.f;ceu.intensity=t.h;ceu.color.set(t.c);ceu.groundColor.set(t.g);lua.intensity=t.l;O.chao.material.color.set(t.ca);tema.h=t.h;tema.f=t.f;document.body.className=papel===RAT?'rato':papel===GAL?'galinha':'';}

/* ================= BONECOS ================= */
var bon={};function boneco(p,nome,id){var g=p===GAL?A.galinha():p===RAT?A.rato(id%2):p===PUG?A.pug():A.sapo({cor:id%A.CORES.length,chap:(id*3)%A.NCH,ocu:(id*2)%A.NOC});var v={g:g,p:p,x:0,y:0,z:0,an:0};C.add(g);if(nome){var t=A.placa(nome,'#fff',null,1.9);t.position.y=g.alt+.35;g.add(t);v.pl=t;}return v;}
function bracos(v,a,t){var p=v.g.p;if(v.p===GAL){p.ae.rotation.z=-a*(1.5+Math.sin(t*24)*.3);p.ad.rotation.z=a*(1.5+Math.sin(t*24)*.3);}else{p.ae.rotation.x=p.ad.rotation.x=-a*2.9;p.ae.rotation.z=-a*.25;p.ad.rotation.z=a*.25;}}
/* o pug senta que nem cachorrinho no banco e fica de quatro patas na fila */
function pose(v,sent,t){var p=v.g.p;p.corpo.rotation.x=sent?-.75:0;p.corpo.position.set(0,sent?.02:0,sent?.12:0);p.cab.rotation.x=sent?.75:0;p.ae.position.set(-.19,sent?.72:.38,sent?.3:.24);p.ad.position.set(.19,sent?.72:.38,sent?.3:.24);p.pe.position.set(sent?-.25:-.2,sent?.3:.38,sent?0:-.36);p.pd.position.set(sent?.25:.2,sent?.3:.38,sent?0:-.36);p.rabo.rotation.z=Math.sin(t*10)*.35;p.ling.scale.y=.1+Math.sin(t*9)*.02;}
function ponto(i){/* lugar na fila, em ziguezague */var l=Math.floor(i/5),c=i%5;return{x:3.1+l*1.8,z:(l%2?-1:1)*(5.6-c*2.8)};}
var bs=K.base(),qt=new THREE.Quaternion(),vt=new V(),qa=new THREE.Quaternion(),Y=new V(0,1,0),X=new V(1,0,0),Z=new V(0,0,1);
function senta(v,b,r,le,du,br,t){K.carro(r,b>>1,bs);K.quat(bs,qt);v.g.quaternion.copy(qt).multiply(qa.setFromAxisAngle(Z,le*.45));v.g.position.copy(bs.p).addScaledVector(bs.l,(b&1?-.52:.52)-le*.22).addScaledVector(bs.c,.72-du*.42).addScaledVector(bs.t,-.28);v.g.scale.setScalar(.7);bracos(v,br,t);var p=v.g.p;p.pe.rotation.x=p.pd.rotation.x=-1.1;if(v.p===PUG)pose(v,1,t);else if(p.corpo)p.corpo.position.y=0;}
function raio(t){/* metros andados pelo trem agora */var k=trem();return k?K.anda(T-k.t0):0;}
function gente(dt,t){
  var tr=trem(),r=raio(),ids={};O.car.forEach(function(g,j){K.carro(r,j,bs);g.position.copy(bs.p);g.quaternion.copy(K.quat(bs,qt));});
  var l=[];for(var k in Rede.js)l.push(Rede.js[k]);l.push({id:Rede.id,nome:'',papel:papel,eu:1,s:[0,eu&&fase==='v'?eu.le:bt.D?1:bt.E?-1:0,eu&&fase==='v'?eu.du:bt.B?1:0,eu&&fase==='v'?eu.br:bt.A?1:0,eu?eu.pts:0,0,0,emoT>0?emo:0]});
  l.forEach(function(j){ids[j.id]=1;var v=bon[j.id];if(!v)v=bon[j.id]=boneco(j.papel,j.nome,j.id);var s=j.s||[0,0,0,0,0,0,0,0],b=tr?tr.as.indexOf(j.id):-1,f=on?Rede.fila.indexOf(j.id):-1;v.le=(v.le||0)+((+s[1]||0)-(v.le||0))*Math.min(1,dt*12);v.du=(v.du||0)+((+s[2]||0)-(v.du||0))*Math.min(1,dt*12);v.br=(v.br||0)+((+s[3]||0)-(v.br||0))*Math.min(1,dt*9);v.b=b;
    if(b>=0){v.g.visible=!(j.eu&&!assiste)||fotoAgora;if(v.pl)v.pl.visible=T<tr.t0+2;senta(v,b,r,v.le,v.du,v.br,t+j.id);if(s[6]&4)v.g.visible=false;v.st='t';return;}
    v.g.visible=f>=0;if(f<0){v.st='';return;}if(v.pl)v.pl.visible=true;var q=ponto(f);if(v.st!=='f'){v.x=q.x+(v.st==='t'?-2:4);v.z=q.z;v.st='f';}var dx=q.x-v.x,dz=q.z-v.z,d=Math.hypot(dx,dz),a;v.g.scale.setScalar(1);if(d>.06){var m=Math.min(d,dt*2.6);v.x+=dx/d*m;v.z+=dz/d*m;a=Math.atan2(dx,dz);v.an+=dt*11;}else{a=-Math.PI/2;v.an=0;}
    var e=+s[7]||0,h=e===1?Math.abs(Math.sin(t*6))*.55:0;v.g.position.set(v.x,2.26+h,v.z);v.g.rotation.set(0,a,0);var p=v.g.p,w=Math.sin(v.an);p.pe.rotation.x=w*.6;p.pd.rotation.x=-w*.6;bracos(v,e===2?.75+Math.sin(t*9)*.25:0,t);if(v.p===PUG){pose(v,0,t+j.id);if(e!==2){p.ae.rotation.x=-w*.6;p.ad.rotation.x=w*.6;}else p.ad.rotation.x=0;}});
  for(k in bon)if(!ids[k]){C.remove(bon[k].g);delete bon[k];}
  /* bonecas */if(eu&&fase==='v'&&eu.vaz)eu.vaz.forEach(function(k){var g=bon3[k],b=K.carro(r,k>>1,bs);K.quat(bs,qt);g.quaternion.copy(qt);g.position.copy(b.p).addScaledVector(b.l,k&1?-.52:.52).addScaledVector(b.c,.5).addScaledVector(b.t,-.28);g.visible=r>M.topo;if(g.visible&&!(g.v)){g.v=1;}
    /* viram a cabeça devagar para você, quando você não olha */vt.copy(cam.position);g.worldToLocal(vt);var a=Math.atan2(vt.x,vt.z);if(!fotoAgora&&r>M.boca)g.h.rotation.y+=(a-g.h.rotation.y)*Math.min(1,dt*.8);else if(r<M.boca)g.h.rotation.y=0;});
  O.bon.forEach(function(g){if(g.cs)return;var d=g.position.distanceTo(cam.position);if(d<45){vt.copy(cam.position);g.h.rotation.y+=(Math.atan2(vt.x-g.position.x,vt.z-g.position.z)-g.h.rotation.y)*Math.min(1,dt*(regra()===RAT?1:3));}});
}

/* ================= O PASSEIO ================= */
var FALA=['…desce daqui…','…tem alguém no seu banco…','…não grita…','…a trava está solta…','…eu conto as cabeças no final…','…hoje volta um a menos…'],verT=0,cla=0,ven=0,cor=0,pisca=0,fotoAgora=false,ult={};
function uma(k){if(eu.ev[k])return false;eu.ev[k]=1;return true;}
function dupla(){var t=trem(),i=t&&eu?t.as[eu.b^1]:0;return i&&Rede.js[i]||null;}
function passeio(dt,t){
  var tt=T-eu.t0,r=K.anda(tt),c=K.trecho(r),v=K.vel(tt),med=regra()===GAL;eu.r=r;eu.v=v;
  /* gestos */var ar=bt.A||tec.KeyW||tec.ArrowUp,le=ar||eu.desm>0?0:(bt.D||tec.KeyD||tec.ArrowRight?1:0)-(bt.E||tec.KeyA||tec.ArrowLeft?1:0),du=ar||eu.desm>0?0:bt.B||tec.KeyS||tec.ArrowDown?1:0,k=1-Math.exp(-dt*13);if(du)le=0;
  eu.le+=(le-eu.le)*k;eu.du+=(du-eu.du)*k;eu.br+=((ar&&!(eu.desm>0)?1:0)-eu.br)*k;eu.dor=Math.max(0,eu.dor-dt*1.2);eu.inv-=dt;
  if(ar&&v>7&&!(eu.desm>0)){eu.pts+=dt*v*(laura?1.6:1);}
  /* dar a mão */eu.maoT-=dt;var d=dupla();eu.mao=bt.M||tec.KeyE?1:0;if(d&&eu.mao&&d.s&&d.s[6]&1&&eu.maoT<=0){eu.maoT=14;eu.cor=Math.min(eu.max,eu.cor+1);eu.pts+=20;som.solta();diz('Vocês deram a mão! Mais coragem!');vibra(40);}
  /* perigos */var n=niv(),av='';eu.obs.forEach(function(o){var f=o.t-tt;o.g.visible=f<4.5&&f>-.5;if(f<=0&&!o.ok){o.ok=1;if(eu.desm>0)return;var bem=o.y==='B'?eu.du>.5:o.y==='E'?eu.le>.45:eu.le<-.45;if(bem){eu.desv++;eu.pts+=15;som.chi('bandpass',900,1.2,.3,.35,o.y==='E'?-.7:o.y==='D'?.7:0,0,300);}else bateu(o);}
    if(f>0&&f<1.1&&!o.so){o.so=1;som.chi('bandpass',500,2,.5,laura?.5:.3,o.y==='E'?-.9:o.y==='D'?.9:0,0,1700);if(o.y==='B')som.tom('sawtooth',160,90,.3,.1);}if(f>0&&f<n.av&&!av)av=o.y;});
  $('aviso').textContent=eu.desm>0?'':av==='B'?'⬇ ABAIXA!':av==='E'?'DIREITA! ➡':av==='D'?'⬅ ESQUERDA!':'';
  /* sons do trilho */cla-=dt;if(c==='subida'&&cla<=0&&v>.5){cla=.27;som.chi('highpass',1900,3,.04,.3);som.tom('square',190,120,.05,.06);}ven-=dt;if(ven<=0&&v>5){ven=.24;som.chi('bandpass',260+v*38,.7,.42,lim((v-4)*.022,0,.36),Math.sin(t)*.3);if(c!=='subida')som.chi('lowpass',190,1,.2,.28);}
  som.clima(med?.3:regra()===RAT?.18:.2,c==='boca'||c==='fuga'?.9:.3);cor-=dt;if(cor<=0){cor=med?.75:1.1;som.coracao(med?.24:.12);}
  /* ---- os sustos, na ordem do trilho ---- */
  if(tt>1&&uma('sai'))diz('Segure firme!');
  if(c==='subida'&&r>M.subida+14&&uma('fa1'))diz(med?sorte(FALA):'Está subindo muito…',med);
  if(c==='subida'&&r>M.topo-22&&uma('fa2')){som.range(.4,.5);diz(med?'Tem alguém lá em cima.':regra()===RAT?'O que é aquilo lá em cima?':'Ai, ai, ai…',med);}
  if(r>M.topo+9&&uma('des')){som.viu();gritaria();}
  if(c==='bosque'&&uma('bo')){if(regra()!==RAT)som.arranha(.4,-.5);diz('O bosque das mãos!',med);}
  if(c==='volta'&&uma('vo')){diz('DE PONTA-CABEÇA!');gritaria();}
  if(r>M.boca-26&&uma('bc')){som.tom('sawtooth',46,90,2.6,regra()===RAT?.25:.5);diz(regra()===RAT?'Ela vai engolir o trem!':'ELA ESTÁ COM FOME!',med);}
  if(r>M.boca+2&&uma('bd')){som.gosma(.8,0);som.pancada(.6);}
  if(c==='boca'&&(verT-=dt)<=0){verT=rnd(.8,1.8);som.gosma(rnd(.15,.4),rnd(-1,1));}
  if(c==='parque'&&uma('pq')){som.caixinha(0);diz(med?'As bonecas estão olhando…':'O carrossel abandonado',med);if(med)setTimeout(function(){som.risada();},1700);}
  if(c==='parque'||c==='parada'&&tt<K.PAR.t){ult.cx=(ult.cx||0)-dt;if(ult.cx<=0){ult.cx=.34;som.caixinha(ult.cn=(ult.cn||0)+1);}}
  parada(tt,med);fuga(tt,r,dt,med);
  if(c==='fim'&&uma('fi')){som.solta();diz('Você está voltando!');}
  /* vulto no alto da subida */
  var p=K.PAR;if(r<M.topo+4&&r>M.subida-4){var b=K.em(K.S0+M.topo+1,bs);mon.visible=true;para(t,med?lim((r-M.topo+16)/14,0,1):0);mon.position.copy(b.p).addScaledVector(b.l,regra()===RAT?-3:-2);mon.position.y-=regra()===RAT?1:.4;mon.rotation.set(0,Math.atan2(cam.position.x-mon.position.x,cam.position.z-mon.position.z),0);if(r>M.topo-7&&uma('alto')&&med){som.grito();vibra(200);eu.dor=.6;}}
  else if(!(tt>p.t&&tt<p.t+p.d+.9)&&!(r>M.fuga+4&&r<M.fim))mon.visible=false;
  if(laura&&med)nariz(tt,dt);
  if(!foto&&r>M.queda+16)tiraFoto();
  /* desmaio */if(eu.desm>0){var a=eu.desm;eu.desm-=dt;if(med)cara(2.6-eu.desm,t);$('preto').style.opacity=med?lim((1.1-eu.desm)*3,0,1)*lim(eu.desm*4,0,1)+(0):lim((2.6-eu.desm)*3,0,1)*lim(eu.desm*2,0,1);
    if(laura&&eu.desm<=.15){eu.fora=1;return fimPasseio();}if(eu.desm<=0&&a>0){eu.cor=2;eu.inv=1.5;$('preto').style.opacity=0;susL.intensity=0;mon.visible=false;diz(regra()===RAT?'O rato saiu de baixo do banco!':'Você acordou. O trem ainda está andando.');}}
  if(tt>=K.DUR)fimPasseio();
}
function gritaria(){var t=trem(),n=t?t.as.filter(function(x){return x;}).length:1;for(var i=0;i<Math.min(5,n+1);i++)som.tom('triangle',rnd(700,1100),rnd(420,620),rnd(.9,1.6),.07,rnd(-.8,.8),i*.11);}
function bateu(o){if(eu.inv>0)return;eu.inv=.7;eu.bate++;eu.cor--;eu.dor=1;som.pancada(.8);if(regra()!==RAT)som.chi('highpass',1800,1,.25,.4);vibra(120);if(eu.cor<=0){eu.des++;eu.desm=2.6;if(regra()===GAL){$('msg').className='';som.grito();vibra([300,60,300]);}else{som.viu();diz(regra()===RAT?'O rato se escondeu embaixo do banco!':'Você desmaiou de susto!');}}else diz(papel===RAT?'Ai! Ele puxou seu rabo!':papel===PUG?sorte(['AU!','Puxou seu rabinho enrolado!','Isso foi uma mão?']):sorte(['AI!','Pegou no seu ombro!','Isso foi uma mão?']),1);}
/* o trem para no escuro */
function parada(tt,med){var p=K.PAR,u=tt-p.t;if(u<-.6||u>p.d+1){if(parada.a){parada.a=0;}return;}parada.a=1;
  if(u>0&&uma('p0')){som.pancada(.5);som.tom('sawtooth',300,40,1.2,.2);diz('O trem parou.',med);}if(u>1.4&&uma('p1'))pisca=.9;if(u>2&&uma('p2')){som.passo(.5,-.6);}
  var vem=lim((u-2.2)/(p.d-3),0,1);if(u>2.2&&u<p.d-.6){ult.pa=(ult.pa||0)-.016;if(Math.floor(u*1.6)!==ult.pp){ult.pp=Math.floor(u*1.6);som.patada(.25+vem*.4,0);}}
  var b=K.em(K.S0+p.r+lim(24-vem*(regra()===RAT?13:regra()===SAP?18:21),2,24),bs);if(u>2.2&&u<p.d){mon.visible=true;para(T,vem*.7);mon.position.copy(b.p);mon.position.y-=.1;mon.rotation.set(0,Math.atan2(cam.position.x-mon.position.x,cam.position.z-mon.position.z),0);if(u>4&&uma('p3'))diz(regra()===RAT?'Tem uma coisa no trilho…':'Não faz barulho.',med);
    if(regra()===GAL&&u>p.d-.9){if(uma('p4')){$('msg').className='';som.grito();vibra([300,60,200]);eu.dor=1;}cara(u-p.d+.9,T);}}
  else if(u>=p.d){if(uma('p5')){if(regra()!==GAL){som.viu();}gritaria();pisca=.5;susL.intensity=0;diz('CORRE!',1);}mon.visible=false;}else mon.visible=false;}
/* ele corre atrás do trem */
function fuga(tt,r,dt,med){if(r<M.fuga+4||r>M.fim){if(eu.fg){eu.fg=0;mon.visible=false;}return;}eu.fg=1;if(eu.desm>0)return;if(uma('f0')){som.risada();diz(med?'Ele está atrás! NÃO OLHE PARA TRÁS!':'Ele está correndo atrás do trem!',1);}
  var q=(M.fim-r)/(M.fim-M.fuga),d=(regra()===RAT?13:regra()===SAP?9:laura?3.2:5)+Math.sin(T*.9)*2+lim((.16-q)*90,0,20),dc=med?(eu.b>>1)*K.GAP+(laura?3.3:4.6)+Math.sin(T*.9)*.8+lim((.16-q)*90,0,20):4*K.GAP+d,b=K.em(K.S0+r-dc-1.3,bs);/* para a galinha, ele vem engatinhando por cima dos bancos */mon.visible=true;corre(T);mon.position.copy(b.p).addScaledVector(b.c,dc<11?1.15:.1);mon.quaternion.copy(K.quat(b,qt));if(Math.floor(T*5)!==ult.fp){ult.fp=Math.floor(T*5);som.patada(regra()===RAT?.18:.35,0);}
  if(med&&Math.abs(camY)>1.9){eu.olhT+=dt;if(eu.olhT>.9){eu.olhT=-3;bateu({});diz('Eu disse para não olhar!',1);}}else if(eu.olhT>0)eu.olhT=0;}
/* Modo Laura: ele aparece sentado do seu lado, ou no banco da frente virado para você */
function nariz(tt){if(eu.desm>0||mon.visible)return;if(eu.nz==null){eu.nz=[K.quando(M.saida+4),K.quando(M.parque+20)];}var at=null;eu.nz.forEach(function(q){if(tt>q&&tt<q+1.5)at=tt-q;});if(at==null){if(eu.nzv){eu.nzv=0;susL.intensity=0;}return;}if(!eu.nzv){eu.nzv=1;som.viu();som.range(.5,0);pisca=.4;}K.carro(eu.r,eu.b>>1,bs);K.quat(bs,qt);para(T,lim(at*1.2,0,1));mon.visible=true;mon.quaternion.copy(qt).multiply(qa.setFromAxisAngle(Y,Math.PI));mon.position.copy(bs.p).addScaledVector(bs.t,2.1).addScaledVector(bs.c,-1.55);susL.position.copy(bs.p).addScaledVector(bs.t,1).addScaledVector(bs.c,1.4);susL.intensity=1.3;}
/* a cara dele na sua cara */
function cara(u,t){var q=cam.quaternion,d=1.5-lim(u/.15,0,1)*.62-u*.04,tr=calmo?0:.03;mon.visible=true;zera();var p=mon.p;p.cab.rotation.z=calmo?0:Math.sin(u*31)*.16;p.maxi.rotation.x=lim(u*7,0,1.05);p.maxi.position.y=-.2-lim(u*3,0,.22);p.goela.scale.y=.32;p.goela.position.y=-.36;mon.quaternion.copy(q);vt.copy(H0).applyQuaternion(q);mon.position.set(rnd(-tr,tr),-.06+rnd(-tr,tr),-d).applyQuaternion(q).add(cam.position).sub(vt);susL.position.set(0,-.55,-.1).applyQuaternion(q).add(cam.position);susL.intensity=2.2;}
/* ---- a foto da descida ---- */
var RT=null;function tiraFoto(){foto='x';try{var W=480,H=320;if(!RT)RT=new THREE.WebGLRenderTarget(W,H);var c2=new THREE.PerspectiveCamera(50,W/H,.1,200),b=K.carro(eu.r,0,K.base()),f=C.fog.far,h=ceu.intensity,fn=C.fog.near,mv=mon.visible,mp=mon.position.clone(),mq=mon.quaternion.clone(),b3=K.carro(eu.r,3,K.base());c2.position.copy(b.p).addScaledVector(b.t,3.3).addScaledVector(b.c,3.5).addScaledVector(b.l,1.5);c2.up.copy(b.c);c2.lookAt(b.p.clone().addScaledVector(b.t,-3.4).addScaledVector(b.c,1));
  fotoAgora=true;var g=bon[Rede.id];if(g){var tr=trem();gente(0,T);}
  /* repare no último banco… */mon.visible=true;para(T,1);monL.position.copy(b3.p).addScaledVector(b3.c,3.4);monL.intensity=1.5;mon.position.copy(b3.p).addScaledVector(b3.t,-2.1).addScaledVector(b3.c,-.3);mon.quaternion.copy(K.quat(b3,new THREE.Quaternion()));
  C.fog.near=40;C.fog.far=160;ceu.intensity=1.15;var pi=perto.intensity,pd=perto.distance,pp=perto.position.clone(),vs=obs3.map(function(o){var v=o.visible;o.visible=false;return v;});perto.position.copy(c2.position);perto.intensity=.9;perto.distance=22;R.setRenderTarget(RT);R.render(C,c2);var px=new Uint8Array(W*H*4);R.readRenderTargetPixels(RT,0,0,W,H,px);R.setRenderTarget(null);
  C.fog.near=fn;C.fog.far=f;ceu.intensity=h;perto.intensity=pi;perto.distance=pd;perto.position.copy(pp);obs3.forEach(function(o,i){o.visible=vs[i];});mon.visible=mv;mon.position.copy(mp);mon.quaternion.copy(mq);fotoAgora=false;gente(0,T);
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),im=x.createImageData(W,H);for(var y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(var i=3;i<im.data.length;i+=4)im.data[i]=255;x.putImageData(im,0,0);foto=c.toDataURL('image/jpeg',.85);}catch(e){R.setRenderTarget(null);fotoAgora=false;foto='x';}
  flash=1;som.chi('highpass',3000,1,.12,.4);}
var flash=0;

/* ================= CÂMERA E LUZ ================= */
var fv=72,bc=K.base(),q1=new THREE.Quaternion();
function luzes(t,r,ativo){var c=K.trecho(r);verm.position.copy(c==='boca'||r>M.boca-30&&r<M.boca?K.em(K.S0+Math.max(M.boca-1,Math.min(r+7,M.parque-4)),bs).p:O.car0.position);verm.position.y+=c==='boca'?3:4;verm.intensity=(c==='boca'?.85:1.3)+Math.sin(t*2.2)*.25;/* luz pálida no rosto dele */if(mon.visible){monL.position.copy(H0).applyQuaternion(mon.quaternion).add(mon.position);var mk=cam.position.distanceTo(monL.position);vt.copy(cam.position).sub(monL.position).normalize();monL.position.addScaledVector(vt,Math.min(1.5,mk*.6));monL.intensity=mk<2?.25:regra()===RAT?.75:1;}else monL.intensity=0;var cl=tema.f+14;[O.boca,O.car0].concat(O.bon).forEach(function(g){if(!g.cs)g.visible=g.position.distanceTo(cam.position)<cl;});maos.visible=fase==='v'&&tela==='jogo'&&eu&&eu.br>.04&&!fotoAgora;if(maos.visible){maos.position.copy(cam.position);maos.quaternion.copy(cam.quaternion);maos.children.forEach(function(m,i){m.position.set((i?1:-1)*(.3+Math.sin(t*9+i)*.015),-.95+eu.br*.72,-.75);m.rotation.z=(i?-1:1)*(.18+Math.sin(t*8+i*2)*.07);});}O.bo.forEach(function(e,i){e.lookAt(cam.position);e.scale.y=(t*.8+i*1.7)%5<.15?.1:1;});O.car0.rotation.y=t*.35;O.olhos.visible=Math.sin(t*.7)>-.75;
  O.lua.position.set(cam.position.x-95,cam.position.y+58,cam.position.z-110);O.lua.lookAt(cam.position);if(pisca>0)pisca-=.016;}
function camera(dt,t){
  var pe=innerWidth<innerHeight,r=raio(),cy=Math.cos(camX);
  if(fase==='v'||fase==='b'&&!assiste){var b=banco();if(eu&&fase==='v')b=eu.b;K.carro(r,b>>1,bc);K.quat(bc,q1);var le=eu&&fase==='v'?eu.le:(bt.D?1:0)-(bt.E?1:0),du=eu&&fase==='v'?eu.du:bt.B?1:0,v=fase==='v'?eu.v:0;camera.le=(camera.le||0)+(le-(camera.le||0))*Math.min(1,dt*14);camera.du=(camera.du||0)+(du-(camera.du||0))*Math.min(1,dt*14);
    var tr=calmo?0:lim(v*.0011,0,.02)+(fase==='v'?eu.dor*.05:0);cam.position.copy(bc.p).addScaledVector(bc.l,(b&1?-.52:.52)-camera.le*.62+rnd(-tr,tr)).addScaledVector(bc.c,1.92-camera.du*.72+rnd(-tr,tr)).addScaledVector(bc.t,-.1);
    /* sem arrastar, a cabeça volta para a frente */if(!olha&&document.pointerLockElement!==cv){camY*=Math.exp(-dt*1.1);camX*=Math.exp(-dt*1.1);}
    cam.quaternion.copy(q1).multiply(qa.setFromAxisAngle(Y,Math.PI+camY)).multiply(qa.setFromAxisAngle(X,-camX-.07)).multiply(qa.setFromAxisAngle(Z,-camera.le*.16));
    fv+=((pe?78:66)+(calmo?0:lim(v-8,0,12)*1.1)-fv)*Math.min(1,dt*3);if(Math.abs(cam.fov-fv)>.1){cam.fov=fv;cam.updateProjectionMatrix();}
    var ap=fase==='v'&&parada.a&&T-eu.t0>K.PAR.t+1.4&&T-eu.t0<K.PAR.t+K.PAR.d,fr=(pisca>0&&!calmo?(Math.sin(pisca*40)>0?.1:1):1)*(ap?regra()===GAL?.22:.5:1),du_=regra()===GAL?laura?1.5:2:2.3;K.carro(r,0,bs);foco.position.copy(bs.p).addScaledVector(bs.c,2.4).addScaledVector(bs.t,.5);foco.target.position.copy(bs.p).addScaledVector(bs.t,14).addScaledVector(bs.c,.6);foco.intensity=du_*fr;perto.position.copy(cam.position).addScaledVector(bc.c,.7).addScaledVector(bc.t,-.3);perto.intensity=(regra()===GAL?.42:.55)*fr;ceu.intensity=tema.h*(ap?.45:1);return;}
  if(cam.fov!==(pe?68:56)){cam.fov=fv=pe?68:56;cam.updateProjectionMatrix();}ceu.intensity=tema.h;
  if(assiste&&trem()){K.carro(r,2,bc);var a=Math.atan2(bc.t.x,bc.t.z)+camY+.5;if(camera.a==null)camera.a=a;camera.a+=Math.atan2(Math.sin(a-camera.a),Math.cos(a-camera.a))*Math.min(1,dt*2);var tun=K.trecho(r)==='boca',D=tun?3:10;cam.position.set(bc.p.x-Math.sin(camera.a)*D,bc.p.y+(tun?2.6:4.5)+camX*5,bc.p.z-Math.cos(camera.a)*D);cam.up.set(0,1,0);cam.lookAt(bc.p.x,bc.p.y+1,bc.p.z);foco.intensity=1.6;foco.position.copy(bc.p).addScaledVector(bc.c,3);foco.target.position.copy(bc.p).addScaledVector(bc.t,14);perto.position.copy(bc.p).addScaledVector(bc.c,3.4);perto.distance=14;perto.intensity=.8;return;}
  perto.distance=9;camera.a=null;var v_=bon[Rede.id],x=v_?v_.x:5,z=v_?v_.z:0,an=-Math.PI/2+.55+camY;cam.up.set(0,1,0);cam.position.set(lim(x-Math.sin(an)*5.4*cy,1.5,12.8),lim(4.9+camX*5,3.2,7.6),lim(z-Math.cos(an)*5.4*cy,-15,15));cam.lookAt(x+Math.sin(an)*1.5,3.5,z+Math.cos(an)*1.5);perto.position.set(x+1,5.2,z);perto.intensity=.5;foco.intensity=0;}

/* ---- sustos da fila ---- */
var sT=9;function fila(dt,t){som.clima(regra()===GAL?.2:.1,.1);sT-=dt;est.intensity=1.1*(pisca>0&&!calmo&&Math.sin(t*50)>0?.15:1);if(mon.visible&&fase==='f'){fila.v-=dt;mon.rotation.y=Math.atan2(cam.position.x-mon.position.x,cam.position.z-mon.position.z);if(fila.v<0){mon.visible=false;pisca=.4;}}
  if(sT<=0){sT=rnd(9,16);var r=Math.random();if(r<.35){pisca=.8;som.range(.3,rnd(-1,1));}else if(r<.6){som.risada();}else if(regra()!==RAT||r<.8){/* ele fica olhando do outro lado do trilho */mon.visible=true;para(t,0);mon.position.set(-3.2,2.2,rnd(-9,9));fila.v=regra()===GAL?3.5:2.2;som.range(.25,-.6);}}}

/* ================= CICLO ================= */
var ant=0,envT=0,media=.016,lt=0;
function quadro(ms){requestAnimationFrame(quadro);var br=(ms-ant)/1000,dt=Math.min(.1,br||0),t=ms/1000;ant=ms;if(document.hidden)return;T=on?Rede.hora():Date.now()/1000;
  if(tela==='jogo'){if(br<.3){media+=(br-media)*.03;if(media>.034&&(lt+=dt)>2.5){lt=0;media=.02;if(PR>.75){PR*=.8;mede();}}}
    estado();if(tela!=='jogo')return;gente(dt,t);if(fase==='v'){passeio(dt,t);}else if(fase==='f')fila(dt,t);if(tela==='jogo'){camera(dt,t);if(fase==='v'&&eu&&regra()===GAL&&(eu.desm>0||T-eu.t0>K.PAR.t+K.PAR.d-.9&&T-eu.t0<K.PAR.t+K.PAR.d))cara(eu.desm>0?2.6-eu.desm:T-eu.t0-K.PAR.t-K.PAR.d+.9,t);hud();}luzes(t,raio());if(emoT>0)emoT-=dt;
    flash=Math.max(0,flash-dt*2.5);}
  else if(tela!=='fim')vitrine(dt,t);
  if(tela!=='fim')R.render(C,cam);
  if(on){envT-=dt;if(envT<=0){envT=tela==='fim'?.6:.09;var v=fase==='v'&&eu&&tela==='jogo';Rede.envia([r2(v?eu.le:(bt.D?1:0)-(bt.E?1:0)),r2(v?eu.du:bt.B?1:0),r2(v?eu.br:bt.A?1:0),eu?Math.round(eu.pts):0,eu?eu.cor:0,(v&&eu.mao?1:0)|(eu&&eu.desm>0?2:0)|(tela==='fim'&&fase==='v'?4:0),emoT>0?emo:0]);if(tela==='fim')rank();}}}
function r2(v){return Math.round(v*100)/100;}
/* fila → banco → passeio, conforme o servidor */
function estado(){if(fase==='v'&&eu&&!eu.fim&&T-eu.t0>=K.DUR)return fimPasseio();var t=trem(),b=banco(),f='f';if(t&&b>=0&&t.n!==foraN){f=T<t.t0?'b':'v';if(f==='v'&&T-t.t0>K.DUR)f='f';}
  if(fase==='v'&&f!=='v'&&eu&&!eu.fim&&b<0){/* o servidor esqueceu de mim (internet caiu) */limpaObs();mon.visible=false;$('preto').style.opacity=0;susL.intensity=0;diz('Sua internet piscou. Você voltou para a fila.');Rede.quer=1;}
  if(f!==fase){var de=fase;fase=f;botoes();if(f==='b'){assiste=false;mon.visible=false;camY=camX=0;som.solta();vibra([60,60,60]);diz('Sua vez! Sente-se com a sua dupla.');}if(f==='v'){Rede.quer=0;novoPasseio();}if(f==='f'){camY=camX=0;if(de!=='')assiste=false;}}}
function botoes(){$('gF').classList.toggle('on',fase==='f'||fase==='b');$('gV').classList.toggle('on',fase==='v'||fase==='b');['fP','fA'].forEach(function(k){$(k).style.display=fase==='f'?'':'none';});$('aviso').textContent='';bt={};[].forEach.call(document.querySelectorAll('.ap'),function(e){e.classList.remove('ap');});}
function hud(){var t=trem(),s;if(fase==='v'){var r=eu.r/K.L,d=dupla();$('fase').textContent={estacao:'Partida',subida:'A subida',topo:'Lá no alto',queda:'A queda',bosque:'Bosque das Mãos',volta:'Ponta-cabeça',saida:'Bosque das Mãos',boca:'Dentro da Boca',parque:'Carrossel abandonado',parada:'Fim da linha?',fuga:'Ele está atrás!',fim:'Chegada'}[K.trecho(eu.r)];$('bar').firstElementChild.style.width=r*100+'%';$('bar').style.display='';$('h1').textContent=eu.cor>0?'❤️'.repeat(eu.cor)+'🖤'.repeat(Math.max(0,eu.max-eu.cor)):'😵';$('h2').textContent=Math.round(eu.pts)+' pontos';$('h2').style.display='';$('vM').style.display=d?'':'none';if(d){var q=d.s&&d.s[6]&1;$('vM').textContent=eu.maoT>0?'💗 '+Math.ceil(eu.maoT)+' s':q?d.nome+' quer a mão!':'Dar a mão';}$('dor').style.opacity=Math.max(eu.dor*.8,eu.cor===1&&!(eu.desm>0)?.35+.12*Math.sin(T*6):0);return;}
  $('dor').style.opacity=0;$('bar').style.display='none';$('vM').style.display='none';
  if(fase==='b'){s=Math.max(0,Math.ceil(t.t0-T));var b=banco(),i=t.as[b^1];$('fase').textContent='O trem sai em '+s+' s';$('h1').textContent=i&&Rede.js[i]?'Sua dupla: '+Rede.js[i].nome:'Banco do lado vazio';$('h2').textContent='Carrinho '+((b>>1)+1);$('h2').style.display='';$('fT').textContent='Trocar de banco';$('fT').style.display=s>2?'':'none';$('aviso').textContent=s<=3?String(s):'';if(s<=3&&hud.s!==s){som.tom('square',s?440:880,s?440:880,.15,.1);}hud.s=s;return;}
  var p=Rede.fila.indexOf(Rede.id),fo=t&&T>t.t0;$('fase').textContent=p<0?'Entrando na fila…':'Você é o '+(p+1)+'º da fila';$('h1').textContent=t?fo?'O trem volta em '+tempo(Math.max(0,Math.ceil(t.t0+K.DUR-T))):'O trem está saindo':'O trem está chegando';var n=t?t.as.filter(function(x){return x;}).length:0;$('h2').textContent=p>=0?(p<LUG?'Você vai na próxima volta!':'Faltam 2 voltas'):'';$('h2').style.display=p>=0?'':'none';$('fT').style.display=t?'':'none';$('fT').textContent=assiste?'Voltar para a fila':'Assistir ao trem';void n;}
function tempo(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}

/* ---- vitrine do menu: o trem cheio de sapos ---- */
var vit=null;function vitrine(dt,t){if(!vit){vit=[];for(var i=0;i<8;i++)vit.push(boneco(SAP,'',i*3+2));}var pe=innerWidth<innerHeight,u=(t*.6)%14,r=M.topo-34+u*3.2;if(calmo)r=M.topo-14;O.car.forEach(function(g,j){K.carro(r,j,bs);g.position.copy(bs.p);g.quaternion.copy(K.quat(bs,qt));});vit.forEach(function(v,i){v.g.visible=true;senta(v,i,r,0,0,i%3?1:0,t+i);});
  var b=K.carro(r,1,bc),d=pe?10.5:9;cam.up.set(0,1,0);cam.position.copy(b.p).addScaledVector(b.t,d*.8).addScaledVector(b.l,-d*.62);cam.position.y+=pe?2.4:1.6;cam.lookAt(b.p.x,b.p.y+(pe?-1.6:.3),b.p.z);if(cam.fov!==52){cam.fov=52;cam.updateProjectionMatrix();}perto.position.copy(cam.position);perto.distance=24;perto.intensity=.85;foco.intensity=0;susL.intensity=0;ceu.intensity=tema.h;
  mon.visible=true;para(t,0);K.carro(r,3,bs);mon.position.copy(bs.p).addScaledVector(bs.t,-7+Math.sin(t*.5));mon.position.y-=.2;mon.rotation.set(0,Math.atan2(bs.t.x,bs.t.z),0);luzes(t,r);}

/* ================= TELAS ================= */
function vibra(p){if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){}}
var msgT;function diz(s,mau){var m=$('msg');m.textContent=s;m.className='on'+(mau&&regra()!==RAT?' mau':'');clearTimeout(msgT);msgT=setTimeout(function(){m.className='';},2400);}
function mostra(n){tela=n;['menu','como','fim','esc'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('hud').classList.toggle('on',n==='jogo');if(n!=='jogo'){solta();som.clima(n==='menu'?.1:0,0);$('dor').style.opacity=$('preto').style.opacity=0;if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();}if(n==='menu'){papel=SAP;laura=0;tema();}else if(vit&&n==='jogo'){vit.forEach(function(v){C.remove(v.g);});vit=null;mon.visible=false;}}
var quem=GAL;function escolhe(p){quem=p;$('escT').textContent=p===RAT?'Você é o rato':'Você é a galinha';mostra('esc');}
function comeca(p,la){if((p===GAL||podeL)&&la==null){som.pancada(.5);escolhe(p);return;}laura=la?1:0;papel=p;tema();fazMaos();perto.distance=9;if(bon[Rede.id]){C.remove(bon[Rede.id].g);delete bon[Rede.id];}mostra('jogo');acorda();cartao(['',laura?'Modo Laura':'Você é a galinha',laura?'Modo Laura':'Você é o rato','Você é um sapo','Você é um pug'][p],['',laura?'Nada avisa. Só 3 corações. Se acabarem, ele arranca você do trem. Boa sorte!':'Tem coisa no escuro esperando você. Desvie, e não olhe para trás quando ele estiver atrás.',laura?'Desta vez nem o rato escapa. Nada avisa. Só 3 corações. Se acabarem, ele arranca você do trem!':'Este passeio é estranho… Desvie das mãos. Se o susto for grande, você se esconde embaixo do banco.','Desvie das mãos, levante os braços para ganhar pontos e sorria para a foto!','Au, au! Desvie das mãos, levante as patinhas para ganhar pontos e sorria para a foto!'][p],naFila);}
function naFila(){mostra('jogo');fase='';eu=null;assiste=false;mon.visible=false;susL.intensity=0;sT=8;if(on)Rede.quer=1;else{Rede.id=1;trOff={n:(Date.now()/1000|0)%90000,t0:Date.now()/1000+9,as:[1,0,0,0,0,0,0,0]};}}
function cartao(t,s,f){solta();$('kT').textContent=t;$('kS').textContent=s;$('cart').className='on';som.pancada(.7);var ok=0;function v(){if(ok)return;ok=1;$('cart').className='';$('cart').onclick=null;if(tela==='jogo')f();}setTimeout(v,4600);setTimeout(function(){if(!ok)$('cart').onclick=v;},600);}
function fimPasseio(){if(eu.fim)return;eu.fim=1;foraN=eu.n;limpaObs();mon.visible=false;susL.intensity=0;$('preto').style.opacity=0;eu.desm=0;var t=trem();eu.as=t?t.as.slice():[];eu.nom={};eu.as.forEach(function(i){if(Rede.js[i])eu.nom[i]={nome:Rede.js[i].nome,p:0};});if(on&&eu.fora)Rede.quer=2;
  var bom=!eu.fora&&!eu.des;$('zT').textContent=eu.fora?'Ele levou você':laura?'Você venceu o Modo Laura!':bom?'Você sobreviveu!':'O passeio acabou';$('zD').textContent=eu.fora?'Ele arrancou você do trem. O banco ficou quentinho.':eu.des?'Você desmaiou '+eu.des+(eu.des>1?' vezes':' vez')+' e desviou de '+eu.desv+' coisas.':'Você desviou de '+eu.desv+(eu.bate?' coisas e levou '+eu.bate+(eu.bate>1?' sustos.':' susto.'):' coisas e nada pegou você!');
  $('cxF').style.display=foto.length>9?'':'none';if(foto.length>9)$('ft').src=foto;rank();eu.fora?som.perdeu():som.ganhou();mostra('fim');$('fim').scrollTop=0;dorme();}
function rank(){if(!eu||!eu.as)return;var l=[{n:($('inN').value||'Você')+' (você)',p:eu.pts,eu:1}];eu.as.forEach(function(i){var q=eu.nom[i],j=Rede.js[i];if(!q)return;if(j&&j.s&&j.s[4]>q.p)q.p=j.s[4];l.push({n:q.nome,p:q.p});});l.sort(function(a,b){return b.p-a.p;});var q=$('rk');q.textContent='';l.forEach(function(j,i){var e=document.createElement('div'),x=document.createElement('span'),y=document.createElement('span');x.textContent=(i+1)+'. '+j.n;y.textContent=Math.round(j.p)+' pontos';e.append(x,y);q.appendChild(e);});}
var trava=null;function acorda(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){trava=l;}).catch(function(){});}function dorme(){if(trava){trava.release().catch(function(){});trava=null;}}
function sair(){Rede.sai();Rede.fila=[];Rede.trem=null;on=false;trOff=null;limpaObs();for(var k in bon)C.remove(bon[k].g);bon={};eu=null;fase='';susL.intensity=0;dorme();mostra('menu');}
Rede.ao.chega=function(j){if(tela==='jogo'&&fase==='f')diz(j.nome+' entrou no parque!');};Rede.ao.vai=function(j){if(tela==='jogo'&&fase==='f')diz(j.nome+' foi embora');};Rede.ao.caiu=function(){if(on){sair();$('avM').textContent='A internet caiu. Tente entrar de novo.';}};
$('bE').onclick=function(){var n=$('inN').value.trim().slice(0,12),b=this;if(!n){$('avM').textContent='Escreva um apelido.';return;}som.liga();ls('ratao_nome',n);b.disabled=true;$('avM').textContent='';Rede.quer=0;Rede.entra(n).then(function(r){if(!r.ok){$('avM').textContent=r.erro==='cheio'?'Os parques estão cheios. Tente daqui a pouco.':'Algo deu errado. Tente de novo.';return;}on=true;foraN=0;podeL=r.la?1:0;comeca(r.papel);}).catch(function(){$('avM').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;});};
$('inN').onkeydown=function(e){if(e.key==='Enter')$('bE').click();};$('inN').value=ls('ratao_nome')||'';[].forEach.call(document.querySelectorAll('[data-t]'),function(b){b.onclick=function(){som.liga();on=false;foraN=podeL=0;comeca(+b.dataset.t);};});
$('bNo').onclick=function(){comeca(quem,0);};$('bLa').onclick=function(){comeca(quem,1);};$('bC').onclick=function(){mostra('como');};$('bV').onclick=function(){mostra('menu');};$('bM').onclick=sair;$('bD').onclick=function(){som.liga();if(papel===GAL||podeL)escolhe(papel);else{acorda();naFila();}};
var cert=0;$('aX').onclick=function(){if(Date.now()-cert<2600)return sair();cert=Date.now();diz('Toque no ✕ de novo para sair');};
$('fP').onclick=function(){emo=1;emoT=1.6;som.tom('sine',300,620,.16,.14);};$('fA').onclick=function(){emo=2;emoT=2.2;};
$('fT').onclick=function(){if(fase==='b'){var t=trem(),b=banco();for(var i=1;i<LUG;i++){var k=(b+i)%LUG;if(!t.as[k]){if(on){Rede.lugar=k;}t.as[k]=Rede.id;t.as[b]=0;som.passo(.5);return;}}diz('O trem está cheio!');}else{assiste=!assiste;camY=camX=0;camera.a=null;mon.visible=false;}};
Rede.temServidor().then(function(ok){if(!ok&&/gagaguigui/.test(location.hostname))$('avM').textContent='Não consegui falar com o parque. Confira a internet e abra de novo.';else if(!ok){$('cxO').style.display='none';$('cxT').style.display='';}});
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bS').href='https://gagaguigui.com.br/';
/* ---- controles ---- */
function solta(){olha=null;bt={};tec={};[].forEach.call(document.querySelectorAll('.ap'),function(e){e.classList.remove('ap');});}
[['vE','E'],['vD','D'],['vB','B'],['vA','A'],['vM','M']].forEach(function(q){var e=$(q[0]);e.addEventListener('pointerdown',function(x){x.preventDefault();som.liga();try{e.setPointerCapture(x.pointerId);}catch(z){}bt[q[1]]=1;e.classList.add('ap');});['pointerup','pointercancel','lostpointercapture'].forEach(function(n){e.addEventListener(n,function(){bt[q[1]]=0;e.classList.remove('ap');});});});
cv.addEventListener('pointerdown',function(e){som.liga();if(tela!=='jogo'||olha)return;try{cv.setPointerCapture(e.pointerId);}catch(x){}olha={id:e.pointerId,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',function(e){if(!olha||olha.id!==e.pointerId)return;camY=lim(camY+(e.clientX-olha.x)*.0085,-3.1,3.1);camX=lim(camX+(e.clientY-olha.y)*-.005,-.9,.9);if(fase!=='v'&&fase!=='b')camX=lim(camX,-.3,.5);olha.x=e.clientX;olha.y=e.clientY;});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(olha&&olha.id===e.pointerId)olha=null;});});
addEventListener('keydown',function(e){if(tela!=='jogo')return;if(/^Arrow|Space/.test(e.code))e.preventDefault();tec[e.code]=1;});addEventListener('keyup',function(e){tec[e.code]=0;});addEventListener('blur',solta);addEventListener('contextmenu',function(e){if(tela==='jogo')e.preventDefault();});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&tela==='jogo')acorda();});
mede();tema();
if(/^localhost$|^127\./.test(location.hostname))window.__m={eu:function(){return eu;},trem:trem,fase:function(){return fase;},tela:function(){return tela;},bt:function(){return bt;},vai:function(t){var q=trem(),d=T-t-q.t0;q.t0+=d;if(eu)eu.t0+=d;},olha:function(y,x){camY=y;camX=x||0;olha={id:-9};},solta:solta,T:function(){return T;},foto:function(){return foto;},tira:tiraFoto,assiste:function(v){assiste=v;},perigos:perigos,papel:function(p,l){papel=p;laura=l||0;tema();},R:R};
requestAnimationFrame(quadro);
})();
