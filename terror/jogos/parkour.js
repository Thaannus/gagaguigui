/* parkour.js — "Parkour do Pesadelo": todo mundo na mesma pista.
   1 galinha (difícil: escuro, chão que cai, menos lanternas), 2 rato (fácil: cenário fofo, pulo duplo e nuvem que traz de volta), 3 sapo (médio), 4 pug (médio, com as mesmas regras do sapo). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},A=Arte,Q=Pista,P=Q.P,TAU=Math.PI*2,som=Som,GAL=1,RAT=2,SAP=3,PUG=4;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(a,b){return a+Math.random()*(b-a);}function lim(v,a,b){return v<a?a:v>b?b:v;}function sorte(l){return l[Math.random()*l.length|0];}function giro(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
/* ================= CENA ================= */
var cv=$('c3'),R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){$('menu').innerHTML='<h1>Este aparelho não consegue mostrar 3D.</h1>';return;}
var C=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.1,260);C.background=new THREE.Color(0);C.fog=new THREE.Fog(0,3,26);
var ceu=new THREE.HemisphereLight(0xffffff,0x222222,.5),lua=new THREE.DirectionalLight(0xffffff,.4);lua.position.set(-14,30,-10);C.add(ceu,lua);
var foco=new THREE.SpotLight(0xffe4b8,2.6,34,.55,.6,1),perto=new THREE.PointLight(0xffd9a8,.6,9,1.4),baixo=new THREE.PointLight(0xff3a20,1,34,1.2),susL=new THREE.PointLight(0xff2a18,0,12,1.2);C.add(foco,foco.target,perto,baixo,susL);
foco.shadow.mapSize.set(512,512);foco.shadow.camera.near=.5;foco.shadow.camera.far=26;foco.shadow.bias=-.004;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;var PR=Math.min(devicePixelRatio||1,1.75);
function mede(){R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?70:58;cam.updateProjectionMatrix();}addEventListener('resize',mede);
Q.constroi(C);var boca=Q.boca(),pudim=Q.pudim(),mon=A.comprido(),fof=A.fofo(),vul=A.comprido();C.add(boca,pudim,mon,fof,vul);vul.visible=false;(function(){var p=vul.p;p.quadril.position.y=1.75;p.torso.rotation.x=.16;p.pesc.rotation.x=.1;p.maxi.rotation.x=.15;})();
/* o céu: uma lua que é um olho (e um sol sorridente para o rato) */
var olhao=A.grupo(C),sol=A.grupo(C);function bz(c){return new THREE.MeshBasicMaterial({color:c,fog:false,depthWrite:false});}
(function(){var o=A.peca(olhao,A.GE,bz(0xd9d2b4),9,9,2,0,0,0);A.peca(olhao,A.GE,bz(0x9a2a18),4,4,1.2,0,0,1.4);A.peca(olhao,A.GE,bz(0x080204),1.1,3.1,1,0,0,2.2);for(var i=0;i<9;i++){var a=i*.7;o=A.peca(olhao,A.GE,bz(0xb0604a),.12,2.2,.2,Math.cos(a)*6.6,Math.sin(a)*6.6,1.6);o.rotation.z=a-Math.PI/2+.3;}
  A.peca(sol,A.GE,bz(0xffe066),8,8,2,0,0,0);[-1,1].forEach(function(s){A.peca(sol,A.GE,bz(0x7a4a12),.8,1.2,.4,s*2.6,1.2,2);A.peca(sol,A.GE,bz(0xffa8b8),1.2,.8,.4,s*4.4,-1.2,1.8);});var r=new THREE.Mesh(new THREE.TorusGeometry(2.2,.35,8,20,Math.PI),bz(0x7a4a12));r.rotation.z=Math.PI;r.position.set(0,-.8,2.2);sol.add(r);})();
var nev=[];(function(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);var t=new THREE.CanvasTexture(c);for(var i=0;i<26;i++){var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:0x56627a,opacity:.25,transparent:true,depthWrite:false}));s.scale.set(16,6,1);C.add(s);nev.push({s:s,a:Math.random()*TAU,r:rnd(5,28),y:rnd(-12,-5)});}})();
var sombra=new THREE.Mesh(new THREE.CircleGeometry(.42,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false}));sombra.rotation.x=-Math.PI/2;C.add(sombra);
var nuvem=A.grupo(C);[[0,0,.8],[-.7,.05,.5],[.7,.05,.5],[.3,.25,.5],[-.3,.25,.5]].forEach(function(q){A.peca(nuvem,A.GE,A.luz('#ffffff'),q[2],q[2]*.6,q[2]*.8,q[0],q[1],0);});nuvem.visible=false;

/* ================= EU ================= */
var CFG=[null,{v:5.9,j:8.7,pl:1,cai:2.3,co:.11},{v:5.4,j:9.2,pl:2,cai:0,co:.28},{v:5.7,j:9.9,pl:1,cai:0,co:.14}],GR=21;CFG[PUG]=CFG[SAP];
var laura=0,tela='menu',eu=null,papel=SAP,on=false,camY=0,camX=.36,joy=null,olha=null,tec={},pausa=false,sus=null,T=0,q={},q2={};
function cai(p){var b=p.cai||0;if(papel===RAT)return b*1.4;if(b)return papel===GAL?b*(laura?.7:.8):b;return papel===GAL&&!/^(cp|fim|corr|nicho|ponte|gira)$/.test(p.ty)?(laura?1.15:CFG[1].cai):0;}
function cps(){return P.filter(function(p){return p.ty==='cp';});}var CPS=cps();
function nasce(c){var p=CPS[c];eu.x=p.x+(c?0:rnd(-2.4,2.4));eu.z=p.z+(c?0:rnd(-2.4,.4));eu.y=p.y+.02;eu.vx=eu.vz=eu.vy=0;eu.g=p.i;eu.kt=0;eu.ar=0;eu.pu=0;eu.res=null;var n=P[p.i+1];camY=Math.atan2(n.x-p.x,n.z-p.z);camX=.36;eu.ang=camY;eu.inv=1.2;eu.mel=-1;eu.par=0;eu.sob=0;P.forEach(function(o){o.ct=0;o.cf=0;});}
function novoEu(){eu={cp:0,pr:0,t0:T,fim:0,quedas:0,jb:0,ps:0,mo:0};nasce(0);}
function pula(){if(eu)eu.jb=.15;}
/* um passo do boneco. Tudo o que se mexe na pista vem do relógio T. */
function passo(dt,T){
  var c=CFG[papel],i,p;eu.inv-=dt;eu.jb-=dt;eu.ar+=dt;
  if(eu.res){/* nuvenzinha do rato */var r=eu.res;r.t+=dt/1.1;p=P[r.i];Q.em(p,T,q);var ok=!p.per||q.on&&q.falta>1.4;q.x+=r.v*Math.sin(p.rot);q.z+=r.v*Math.cos(p.rot);var u=lim(r.t,0,1),s=u*u*(3-2*u);eu.x=r.x+(q.x-r.x)*s;eu.z=r.z+(q.z-r.z)*s;eu.y=r.y+(q.y+1.2-r.y)*s+Math.sin(u*Math.PI)*2.5;if(u>=1&&ok){eu.res=null;eu.inv=1.2;p.cf=p.ct=0;eu.vx=eu.vz=0;eu.vy=0;eu.pu=0;}return;}
  var x=(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0),y=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0);if(joy){x=joy.dx;y=-joy.dy;}var l=Math.hypot(x,y);if(l<.15||pausa){x=y=l=0;}if(l>1){x/=l;y/=l;l=1;}
  if(joy&&!olha&&l)camY-=x*dt*1.25*(y<-.2?-.3:1);var dx=Math.sin(camY)*y-Math.cos(camY)*x,dz=Math.cos(camY)*y+Math.sin(camY)*x;
  if(eu.kt>0)eu.kt-=dt;else{var k=1-Math.exp(-dt*(eu.g!=null?16:9));eu.vx+=(dx*c.v-eu.vx)*k;eu.vz+=(dz*c.v-eu.vz)*k;if(l)eu.ang+=giro(eu.ang,Math.atan2(dx,dz))*Math.min(1,dt*13);}
  /* o chão que anda me leva junto */
  if(eu.g!=null){p=P[eu.g];Q.em(p,T-dt,q);Q.em(p,T,q2);eu.x+=q2.x-q.x;eu.z+=q2.z-q.z;eu.y=q2.y;if(p.ty==='gira'){}}
  eu.x+=eu.vx*dt;eu.z+=eu.vz*dt;
  if(eu.jb>0&&eu.kt<=0&&(eu.g!=null||eu.ar<c.co&&eu.pu===0||eu.pu>0&&eu.pu<c.pl||c.pl>1&&eu.pu===0)){eu.pu=eu.g!=null||eu.ar<c.co?1:Math.max(2,eu.pu+1);eu.jb=0;eu.vy=c.j*(eu.pu>1?.92:1);eu.g=null;eu.ar=9;if(!passo.mudo)som.tom('sine',papel===PUG?240:papel===SAP?180:papel===GAL?300:520,papel===PUG?560:papel===SAP?430:papel===GAL?540:900,.16,.14);}
  var py=eu.y;if(eu.g==null){var plana=papel===GAL&&eu.vy<0&&(tec.Space||eu.seg);eu.vy-=GR*(plana?laura?.62:.55:1)*dt;eu.vy=Math.max(eu.vy,-22);eu.y+=eu.vy*dt;}
  /* pisar */
  var ch=null,chY=-1e9;for(i=0;i<P.length;i++){p=P[i];if(Math.abs(p.x-eu.x)>27||Math.abs(p.z-eu.z)>27)continue;if(p.cf>0)continue;Q.em(p,T,q);if(!q.on)continue;if(!Q.dentro(p,q,eu.x,eu.z,.24))continue;if(eu.g===i||eu.vy<=0&&py>=q.y-.34&&eu.y<=q.y+.02){if(q.y>chY){chY=q.y;ch=i;}}}
  if(ch!=null){if(eu.g==null){if(eu.vy<-3&&!passo.mudo)som.passo(.35);pisou(P[ch]);}eu.g=ch;eu.y=chY;eu.vy=0;eu.pu=0;eu.ar=0;}else{if(eu.g!=null)eu.ar=0;eu.g=null;}
  /* chão que cai */
  for(i=0;i<P.length;i++){p=P[i];if(p.cf>0){p.cf+=dt;if(p.cf>3.2){p.cf=0;p.ct=0;}}else if(cai(p)){if(eu.g===i||p.ct>0)p.ct=(p.ct||0)+dt;if(p.ct>cai(p)){p.cf=.01;p.ct=0;if(!passo.mudo)som.pancada(.3);}}}
  perigos(dt,T);if(laura&&!eu.fim)sobe(dt);
  /* caiu? */
  var b=P[eu.ul||0];if(eu.y<b.y-(papel===RAT?3.2:9)&&eu.y<P[Math.min(P.length-1,(eu.ul||0)+1)].y-(papel===RAT?3.2:9))caiu();
}
function empurrao(ax,az,f){if(eu.inv>0)return;var l=Math.hypot(ax,az)||1;eu.vx=ax/l*f;eu.vz=az/l*f;eu.vy=5.5;eu.g=null;eu.kt=.75;eu.inv=.9;eu.ar=9;eu.pu=9;eu.bat=1;if(!passo.mudo){if(papel===RAT){som.tom('triangle',700,260,.3,.2);diz('Opa, cuidado!');}else som.pancada(.9);vibra(120);}if(papel!==RAT)dor=.8;}
function perigos(dt,T){
  P.forEach(function(p){if(p.ty==='ponte'){Q.em(p,T,q);var l=Q.local(p,q,eu.x,eu.z);if(Math.abs(l[0])>4||Math.abs(l[1])>15||eu.y<q.y-1||eu.y>q.y+2)return;p.pend.forEach(function(b){var u=Q.bola(b,T),h=8-Math.sqrt(49-u*u);if(Math.abs(l[1]-b[0])<.95&&Math.abs(l[0]-u)<1.05&&eu.y-q.y<h+.8){var s=l[0]>=u?1:-1;s=Math.cos(T*b[1]+b[2])>0?1:-1;empurrao(Math.cos(p.rot)*s,-Math.sin(p.rot)*s,9);}});}
    if(p.ty==='gira'){Q.em(p,T,q);var a=eu.x-q.x,b=eu.z-q.z,d=Math.hypot(a,b);if(d>4.3||d<.5||eu.y-q.y>.46||eu.y<q.y-.3)return;var w=p.rot+T*p.om,ux=Math.cos(w),uz=-Math.sin(w),dl=a*uz-b*ux;if(Math.abs(dl)<.3)empurrao(a,b,5);}
    if(p.ty==='corr'){var c=Q.corre(T);if(!c.on||eu.inv>0)return;l=Q.local(p,p,eu.x,eu.z);if(eu.y>p.y-.6&&eu.y<p.y+3.2&&Math.abs(l[0])<2.35&&Math.abs(l[1]-c.v)<1.7)caiu(1);}});
}
/* Modo Laura: quem não avança vê a Boca subir */
function sobe(dt){var p=P[eu.ul||0],m=p.i;if(p.ty==='ponte'||p.ty==='corr'||p.ty==='nicho'){if(p.ty!=='ponte')p=Q.cor;m=p.i+lim((Q.local(p,p,eu.x,eu.z)[1]+p.d/2)/p.d,0,1)*.99;}
  if(m>eu.mel+.07){eu.mel=m;eu.par=0;}else eu.par+=dt;var s=lim((eu.par-8)/8,0,1);if(s>0&&!(eu.sob>0)&&eu.par>8&&!passo.mudo){diz('A BOCA ESTÁ SUBINDO! Corra!',1);som.range(.6,0);som.tom('sawtooth',50,130,1.8,.4);vibra([60,60,60]);}
  eu.sob=s>=eu.sob?s:Math.max(0,eu.sob-dt*1.5);if(s>=1)caiu();}
function pisou(p){eu.ul=p.i;if(p.i>eu.pr)eu.pr=p.i;
  if(p.ty==='cp'&&p.cp>eu.cp){if(papel===GAL&&(!p.forte||laura&&p.cp%3)){if(eu.avL!==p.cp){eu.avL=p.cp;diz(laura?'Esta não salva! Só nas fases 4 e 7':'Galinha só salva na lanterna vermelha!',1);}}else{eu.cp=p.cp;if(!passo.mudo)som.solta();diz(papel===RAT?'Oba! Fase '+(p.cp+1)+': '+Q.FASES[p.cp]:'Salvo! Fase '+(p.cp+1)+': '+Q.FASES[p.cp]);}}
  if(p.ty==='fim'&&!eu.fim){eu.fim=Math.max(1,Math.round((T-eu.t0+86400)%86400));if(!passo.mudo){som.ganhou();vibra([60,60,60,60,200]);setTimeout(acaba,2600);}diz('VOCÊ ESCAPOU!');}}
var dor=0,quem=0;
/* para onde a nuvem leva: a última plataforma; na ponte, o começo dela; no corredor, o último cantinho que já passou */
function volRato(){var p=P[eu.ul||0],i=p.i,v=0;if(p.ty==='ponte')v=-11.5;if(p.ty==='corr'||p.ty==='nicho'){var l=Q.local(Q.cor,Q.cor,eu.x,eu.z)[1];i=Q.cor.i;v=-22;Q.nich.forEach(function(k){if(P[k].q<=l+1){i=k;v=0;}});}eu.kt=0;eu.vx=eu.vz=0;eu.g=null;return{x:eu.x,y:eu.y,z:eu.z,t:0,i:i,v:v};}
function caiu(m){if(sus)return;if(papel===RAT){if(eu.res)return;eu.quedas++;eu.res=volRato();if(!passo.mudo){som.tom('triangle',300,900,.4,.16);diz(m?'O monstrinho esbarrou em você!':sorte(['A nuvem salvou você!','Upa! De volta!','Quase! Tente de novo']));}return;}
  eu.quedas++;if(passo.mudo){nasce(eu.cp);return;}quem=m?1:0;sus={t:0,d:papel===GAL?2.1:m?1.3:.95,m:quem};solta();vibra(papel===GAL?[300,60,300]:120);
  if(papel===GAL){som.grito();$('hud').classList.remove('on');}else{som.viu();som.pancada(.6);}}

/* ================= TEMAS ================= */
function tema(){var t=[null,{b:0x060309,n:3,f:27,h:.2,c:0x8a7fb0,g:0x3a1014,l:.1,x:.9},{b:0xbfe3ff,n:45,f:120,h:.74,c:0xffffff,g:0xffd9ee,l:.3,x:0},{b:0x1d1738,n:12,f:66,h:.58,c:0xb0a6ee,g:0x5a2030,l:.42,x:1}][papel===PUG?SAP:papel];C.background.set(t.b);C.fog.color.set(t.b);C.fog.near=t.n;C.fog.far=t.f;ceu.intensity=t.h;if(papel===GAL&&laura){C.fog.far=21;ceu.intensity=.13;}ceu.color.set(t.c);ceu.groundColor.set(t.g);lua.intensity=t.l;baixo.intensity=t.x;Q.tema(papel===PUG?SAP:papel);
  var r=papel===RAT;boca.visible=!r;pudim.visible=r;olhao.visible=!r;sol.visible=r;mon.visible=!r;fof.visible=r;foco.castShadow=papel===GAL&&!lento;nev.forEach(function(n){n.s.material.color.set(r?0xffffff:papel===GAL?0x3a2030:0x5a4a80);n.s.material.opacity=r?.5:.24;});document.body.className=r?'rato':papel===GAL?'galinha':'';}
var lento=false;

/* ================= OS OUTROS E OS BONECOS ================= */
var bon={};
function boneco(p,nome,id){var g=p===GAL?A.galinha():p===RAT?A.rato(id%2):p===PUG?A.pug():A.sapo({cor:id%A.CORES.length,chap:(id*3)%A.NCH,ocu:(id*2)%A.NOC});var v={g:g,p:p,an:0,x:0,y:0,z:0,ang:0,ok:0};C.add(g);if(nome){var t=A.placa(nome,'#fff',null,1.9);t.position.y=g.alt+.35;g.add(t);}return v;}
function pose(v,an,ar,t,dt){var p=v.g.p;v.an+=dt*(an?11:2.2);var s=Math.sin(v.an),k=an&&!ar?1:0;
  if(v.p===GAL){p.pe.rotation.x=ar?.5:s*.8*k;p.pd.rotation.x=ar?.3:-s*.8*k;p.corpo.position.y=k?Math.abs(s)*.05:0;p.ae.rotation.z=ar?-1.2+Math.sin(t*28)*.55:0;p.ad.rotation.z=ar?1.2-Math.sin(t*28)*.55:0;p.cab.rotation.x=k?Math.sin(v.an*2)*.1:0;}
  else if(v.p===RAT){p.pe.rotation.x=ar?.6:s*.7*k;p.pd.rotation.x=ar?-.5:-s*.7*k;p.ae.rotation.x=ar?-2.6:-s*.7*k;p.ad.rotation.x=ar?-2.6:s*.7*k;p.corpo.position.y=k?Math.abs(s)*.05:0;}
  else if(v.p===PUG){/* trote: as patas andam em diagonal */p.ae.rotation.x=ar?-1:s*.75*k;p.ad.rotation.x=ar?-1:-s*.75*k;p.pe.rotation.x=ar?1:-s*.75*k;p.pd.rotation.x=ar?1:s*.75*k;p.corpo.position.y=k?Math.abs(s)*.05:0;p.rabo.rotation.z=Math.sin(t*(k?16:8))*.35;p.cab.rotation.z=k?0:Math.sin(t*1.3)*.1;p.ling.scale.y=.1+Math.sin(t*9)*.02;}
  else{p.pe.rotation.x=p.pd.rotation.x=ar?1:s*.4*k;p.corpo.scale.y=ar?1.12:1+s*.03;p.ae.rotation.x=p.ad.rotation.x=ar?-1:s*.5*k;}}
function outros(dt,t){for(var k in Rede.js){var j=Rede.js[k],v=bon[k];if(!j.s)continue;if(!v)v=bon[k]=boneco(j.papel,j.nome,j.id);var s=j.s,l=1-Math.exp(-dt*(performance.now()-j.em<400?11:6));if(!v.ok||Math.hypot(v.x-s[1],v.z-s[3])>9){l=1;v.ok=1;}
    v.x+=(s[1]-v.x)*l;v.y+=(s[2]-v.y)*l;v.z+=(s[3]-v.z)*l;v.ang+=giro(v.ang,s[4])*l;v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.ang;v.g.visible=!(s[5]&4);pose(v,s[5]&1,s[5]&2,t+j.id,dt);}
  for(k in bon)if(k!=='eu'&&!Rede.js[k]){C.remove(bon[k].g);delete bon[k];}}
Rede.ao.chega=function(j){if(tela==='jogo'&&T-inicio>4)diz(j.nome+' entrou na pista!');};Rede.ao.vai=function(j){if(tela==='jogo')diz(j.nome+' saiu');};Rede.ao.caiu=function(){if(on){sair();$('avM').textContent='A internet caiu. Tente entrar de novo.';}};var inicio=0;

/* ================= CICLO ================= */
var ult=0,envT=0,media=.016,lt=0,plT=0,resto=0;
function quadro(t){requestAnimationFrame(quadro);var br=(t-ult)/1000,dt=Math.min(.1,br||0),s=t/1000;ult=t;if(document.hidden)return;T=on?Rede.hora():s%86400;
  if(tela==='jogo'&&eu){if(br<.3){media+=(br-media)*.03;if(media>.034&&(lt+=dt)>2.5){lt=0;media=.02;if(!lento&&papel===GAL){lento=true;foco.castShadow=false;}else if(PR>.8){PR*=.8;mede();}}}
    if(!pausa&&!sus){var n=Math.max(1,Math.ceil(dt/.0167)),h=dt/n;for(var i=n-1;i>=0&&!sus;i--)passo(h,T-i*h);}
    Q.anima(T,eu.x,eu.z,C.fog.far+6,false,cai);corredor(s);outros(dt,s);meu(dt,s);clima(dt,s);camera(dt,s);hud(dt);
    if(on){envT-=dt;if(envT<=0){envT=.08;Rede.envia([r2(eu.x),r2(eu.y),r2(eu.z),r2(eu.ang),(Math.hypot(eu.vx,eu.vz)>.6?1:0)|(eu.g==null?2:0)|(sus?4:0),eu.pr,eu.fim]);}}}
  else if(tela==='menu'||tela==='como'||tela==='esc')vitrine(dt,s);
  if(tela!=='fim')R.render(C,cam);else if(on){envT-=dt;if(envT<=0){envT=.5;Rede.envia([r2(eu.x),r2(eu.y),r2(eu.z),r2(eu.ang),0,eu.pr,eu.fim]);rank();}}
}
function r2(v){return Math.round(v*100)/100;}
function meu(dt,t){var v=bon.eu;v.g.position.set(eu.x,eu.y,eu.z);v.g.rotation.y=eu.ang;v.g.rotation.z=eu.kt>0?eu.kt*7:0;v.g.visible=!sus||papel!==GAL;var a=eu.g==null;pose(v,Math.hypot(eu.vx,eu.vz)>.6,a,t,dt);if(!a){eu.ps+=Math.hypot(eu.vx,eu.vz)*dt;if(eu.ps>1.5){eu.ps=0;som.passo(papel===RAT?.08:.14);}}
  nuvem.visible=!!eu.res;if(eu.res)nuvem.position.set(eu.x,eu.y-.3,eu.z);var m=-1e9;for(var i=0;i<P.length;i++){var p=P[i];if(p.cf>0||Math.abs(p.x-eu.x)>27||Math.abs(p.z-eu.z)>27)continue;Q.em(p,T,q);if(q.on&&q.y<=eu.y+.1&&q.y>m&&Q.dentro(p,q,eu.x,eu.z,.1))m=q.y;}sombra.visible=m>-1e8;sombra.position.set(eu.x,m+.05,eu.z);sombra.scale.setScalar(lim(1.15-(eu.y-m)*.1,.5,1.15));}
function corredor(t){var p=Q.cor,c=Q.corre(T),v=c.on?c.v:-60,m=papel===RAT?fof:mon,perto_=Math.hypot(eu.x-p.x,eu.z-p.z)<34&&Math.abs(eu.y-p.y)<9;m.visible=perto_&&c.on&&!(sus&&sus.m);if(!perto_)return;var k=Math.floor(T/Q.CIC);
  if(c.aviso&&corredor.a!==k){corredor.a=k;if(papel===RAT){som.queijo();diz('Lá vem o monstrinho! Vá para o cantinho!');}else{diz('ELE VEM AÍ! Vá para o cantinho!',1);som.tom('sawtooth',90,60,1.6,.35);som.tom('sawtooth',210,320,1.6,.2);som.arranha(.4,0);}}
  if(c.on&&corredor.b!==k){corredor.b=k;if(papel!==RAT){som.chi('bandpass',1500,2,1.6,.6,0,0,300);som.tom('sawtooth',260,70,1.5,.35);for(var i=0;i<8;i++)som.patada(.45,0);}}
  if(c.on){m.position.set(p.x+Math.sin(p.rot)*v,p.y,p.z+Math.cos(p.rot)*v);m.rotation.y=p.rot;if(papel===RAT){m.position.y+=Math.abs(Math.sin(t*9))*.6;}else{var a=mon.p,s=Math.sin(t*22);a.quadril.position.y=1.05;a.quadril.rotation.x=.25;a.torso.rotation.x=1.18;a.pesc.rotation.x=-.9;a.maxi.rotation.x=.95;a.maxi.position.y=-.36;a.goela.scale.y=.3;a.goela.position.y=-.35;[[a.be,-1],[a.bd,1]].forEach(function(b){b[0].rotation.x=-1.25+b[1]*s*.8;b[0].f.rotation.x=-.4;});[[a.pe,1],[a.pd,-1]].forEach(function(b){b[0].rotation.x=-.9+b[1]*s*.7;b[0].f.rotation.x=1.2;});a.cab.rotation.z=Math.sin(t*31)*.12;}}}
/* ---- som e sustos ---- */
var cor=0,mel=0,mel2=0,sT=9,vT=16,vv=0,pisca=0,FALA=['…pula… pula…','…eu estou com fome…','…não olha para baixo…','…essa vai cair…','…seus amigos já caíram…','…a boca está aberta…'];
function clima(dt,t){
  var bx=eu.x,bz_=eu.z,by=Math.min(eu.y,P[eu.ul||0].y)-19+(eu.sob||0)*14.5;[boca,pudim].forEach(function(b){b.position.x+=(bx-b.position.x)*Math.min(1,dt*1.5);b.position.z+=(bz_-b.position.z)*Math.min(1,dt*1.5);b.position.y+=(by+Math.sin(t*.7)*.6-b.position.y)*Math.min(1,dt*2);if(Math.abs(b.position.x-bx)>40||Math.abs(b.position.y-by)>40)b.position.set(bx,by,bz_);});baixo.position.set(boca.position.x,boca.position.y+7,boca.position.z);
  if(boca.visible){boca.ol.forEach(function(e,i){e.lookAt(eu.x,eu.y,eu.z);e.scale.y=(t*.8+i*1.7)%5<.15?.1:1;});boca.li.rotation.x=Math.sin(t*1.3)*.18;boca.li.rotation.y=Math.sin(t*.6)*.5;}pudim.rotation.y=camY;
  var a=P[Math.min(P.length-1,(eu.ul||0)+1)].rot;[olhao,sol].forEach(function(o){o.position.set(eu.x+Math.sin(a-.55)*150,eu.y+17,eu.z+Math.cos(a-.55)*150);o.lookAt(cam.position);});
  nev.forEach(function(n,i){n.a+=dt*.04*(i%2?1:-1);n.s.position.set(eu.x+Math.cos(n.a)*n.r,eu.y+n.y,eu.z+Math.sin(n.a)*n.r);});if(dor>0)dor=Math.max(0,dor-dt*1.4);if(pisca>0)pisca-=dt;
  if(papel===RAT){som.clima(0,0);mel-=dt;if(mel<=0){mel=.21;var n=[659,784,880,784,1047,880,784,659,698,784,880,1047,988,880,784,0][mel2%16],b=[262,0,330,0,349,0,392,0][mel2%8];mel2++;if(n)som.tom('triangle',n,n,.18,.045);if(b)som.tom('sine',b/2,b/2,.25,.06);}return;}
  var cai_=eu.g==null&&eu.vy<-9;som.clima(papel===GAL?.3:.15,cai_?1:.35);cor-=dt;if(cor<=0){cor=papel===GAL?.8:1.2;som.coracao(papel===GAL?.26:.1);}
  if(sus)return;sT-=dt;if(sT<=0){sT=papel===GAL?rnd(6,12)*(laura?.65:1):rnd(14,24);var l=Math.random()<.5?-1:1,r=Math.random();if(papel===GAL){if(r<.4){diz(sorte(FALA),1);som.range(.4,l);}else if(r<.65){pisca=.9;som.range(.4,l*.6);}else if(r<.85){som.risada();}else som.arranha(.35,l);}else if(r<.5)som.range(.18,l);else som.gosma(.25,l);}
  /* vulto parado numa plataforma lá na frente (só a galinha vê) */
  if(papel!==GAL)return;if(vul.visible){vv+=dt;var e=Math.hypot(vul.position.x-eu.x,vul.position.z-eu.z);vul.rotation.y=Math.atan2(eu.x-vul.position.x,eu.z-vul.position.z);vul.p.cab.rotation.z=.4*Math.sin(t*.8);if(e<6.5||vv>16||e>30){vul.visible=false;pisca=.6;som.racha();vT=rnd(18,34)*(laura?.55:1);}}
  else if((vT-=dt)<=0){var p=P[(eu.ul||0)+3];if(p&&/^(toco|viga|dente|cp)$/.test(p.ty)&&Math.hypot(p.x-eu.x,p.z-eu.z)<22){vul.position.set(p.x,p.y,p.z);vul.visible=true;vv=0;som.range(.3,0);}else vT=3;}
}
function camera(dt,t){
  if(sus){sus.t+=dt;var u=sus.t;if(papel===GAL)return cenaS(dt,t);$('preto').style.opacity=lim((u-sus.d+.35)*3,0,1);if(!sus.m){eu.y+=Math.max(-22,eu.vy)*dt;}cam.lookAt(eu.x,eu.y+1,eu.z);if(u>sus.d)volta();return;}
  var pe=innerWidth<innerHeight,D=pe?7:6.2,cp=Math.cos(camX),sx=Math.sin(camY),sz=Math.cos(camY),hy=eu.y+1.5;camera.y=camera.y==null||Math.abs(camera.y-hy)>7?hy:camera.y+(hy-camera.y)*Math.min(1,dt*(eu.g==null&&eu.vy>0?4:9));var tr=calmo?0:dor*.12;
  cam.position.set(eu.x-sx*cp*D+rnd(-tr,tr),camera.y+Math.sin(camX)*D+rnd(-tr,tr),eu.z-sz*cp*D);cam.lookAt(eu.x+sx*1.5,camera.y+.2,eu.z+sz*1.5);var fr=pisca>0&&!calmo?(Math.sin(pisca*22)>0?.12:1):1;
  foco.intensity=papel===GAL?3*fr:0;foco.position.set(eu.x-sx*.6,eu.y+3.2,eu.z-sz*.6);foco.target.position.set(eu.x+sx*8,eu.y-1.2,eu.z+sz*8);perto.position.set(eu.x-sx*1.4,eu.y+2.8,eu.z-sz*1.4);perto.intensity=papel===RAT?.15:papel===GAL?.7*fr:.45;}
/* ---- a galinha cai: a boca (ou ele) vem até a cara ---- */
function cenaS(dt,t){var u=sus.t,tr=calmo?0:.09*Math.max(0,1.5-u);perto.intensity=1;foco.intensity=0;susL.intensity=2.4;
  if(sus.m){var a=eu.ang,p=mon.p,h=new THREE.Vector3();mon.visible=true;mon.position.set(eu.x,eu.y,eu.z);mon.rotation.y=a;p.quadril.position.y=1.75;p.quadril.rotation.x=0;p.torso.rotation.x=.15;p.pesc.rotation.x=.1;p.cab.rotation.set(-.1,0,Math.sin(u*31)*.16*(calmo?0:1));p.maxi.rotation.x=lim(u*7,0,1.05);p.goela.scale.y=.32;mon.updateMatrixWorld(true);p.cab.getWorldPosition(h);var k=1.55-lim(u/.16,0,1)*.6-u*.05;cam.position.set(h.x+Math.sin(a)*k+rnd(-tr,tr)*.5,h.y-.1,h.z+Math.cos(a)*k+rnd(-tr,tr)*.5);cam.lookAt(h.x,h.y-.08,h.z);susL.position.set(h.x+Math.sin(a)*.8,h.y-.9,h.z+Math.cos(a)*.8);}
  else{var y=boca.position.y+lim(16-u*u*13,-1.5,16);cam.position.set(boca.position.x+rnd(-tr,tr),y,boca.position.z+.4+rnd(-tr,tr));cam.lookAt(boca.position.x,y-9,boca.position.z);cam.rotation.z+=Math.sin(u*2)*.3;susL.position.set(cam.position.x,y+1,cam.position.z);susL.distance=30;boca.scale.set(1-lim((u-.9)*1.2,0,.55),1,1-lim((u-.9)*1.2,0,.55));}
  $('preto').style.opacity=lim((u-(sus.m?1.7:1.15))*3.5,0,1);if(u>sus.d)volta();}
function volta(){sus=null;susL.intensity=0;susL.distance=12;boca.scale.set(1,1,1);$('preto').style.opacity=0;$('hud').classList.add('on');nasce(eu.cp);camera.y=null;vul.visible=false;diz(papel===GAL?sorte(['De volta à lanterna…','Ela mordeu e cuspiu você.','De novo. Coragem!']):sorte(['Tente de novo!','Quase!','Você consegue!']));}
/* ---- vitrine do menu ---- */
var vit=null;function vitrine(dt,t){if(!vit){vit=[boneco(SAP,'',3),boneco(SAP,'',12),boneco(SAP,'',6)];}papel=SAP;var p=P[1],pe=innerWidth<innerHeight;vit.forEach(function(v,i){v.g.visible=true;var h=Math.abs(Math.sin(t*2.6+i*1.1)),k=P[i+1];Q.em(k,t,q);v.g.position.set(k.x,k.y+h*1.1,k.z);v.g.rotation.y=k.rot+Math.PI+.5;pose(v,0,h>.25,t,dt);});
  var a=P[2].rot;Q.anima(t,p.x,p.z,60,false,function(){return 0;});boca.visible=true;boca.position.set(P[2].x,P[2].y-17,P[2].z);boca.ol.forEach(function(e,i){e.lookAt(cam.position);e.scale.y=(t*.8+i*1.7)%5<.15?.1:1;});baixo.position.set(P[2].x,P[2].y-9,P[2].z);baixo.intensity=1.4;mon.visible=fof.visible=pudim.visible=sol.visible=vul.visible=nuvem.visible=sombra.visible=false;olhao.visible=true;nev.forEach(function(n,i){n.s.position.set(P[2].x+Math.cos(n.a)*n.r,P[2].y+n.y,P[2].z+Math.sin(n.a)*n.r);});
  var b=a+Math.PI+.35+(calmo?0:Math.sin(t*.2)*.15),D=pe?13:10,m=P[2];cam.position.set(m.x-Math.sin(b)*D,m.y+(pe?5.4:4.4),m.z-Math.cos(b)*D);cam.lookAt(m.x,m.y-(pe?2.6:1),m.z);olhao.position.set(m.x+Math.sin(b)*150,m.y+30,m.z+Math.cos(b)*150);olhao.lookAt(cam.position);perto.position.copy(cam.position);perto.intensity=.6;foco.intensity=0;}

/* ================= TELAS ================= */
function vibra(p){if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){}}
var msgT;function diz(s,mau){if(passo.mudo)return;var m=$('msg');m.textContent=s;m.className='on'+(mau&&papel!==RAT?' mau':'');clearTimeout(msgT);msgT=setTimeout(function(){m.className='';},2600);}
function mostra(n){tela=n;['menu','como','fim','esc'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('hud').classList.toggle('on',n==='jogo');if(n!=='jogo'){solta();som.clima(n==='menu'?.1:0,0);if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();}if(n==='menu'){papel=SAP;tema();$('dor').style.opacity=$('preto').style.opacity=0;}else if(vit&&n==='jogo'){vit.forEach(function(v){C.remove(v.g);});vit=null;}}
function comeca(p,la){if(p===GAL&&la==null){som.pancada(.5);mostra('esc');return;}laura=p===GAL&&la?1:0;papel=p;tema();mostra('jogo');T=on?Rede.hora():performance.now()/1000;inicio=T;novoEu();if(bon.eu)C.remove(bon.eu.g);bon.eu=boneco(p,'',on?Rede.id:0);sus=null;vul.visible=false;vT=14;sT=8;camera.y=null;acorda();
  cartao(['',laura?'Modo Laura':'Você é a galinha','Você é o rato','Você é um sapo','Você é um pug'][p],['',laura?'O chão cai rápido, só as fases 4 e 7 salvam, e a Boca sobe se você parar. Boa sorte!':'Está escuro, o chão cai debaixo de você, e só a lanterna vermelha salva. Segure o pulo para planar.','Você pula duas vezes no ar, e se cair, a nuvem traz você de volta. Cuidado com as bolas e com o monstrinho!','Pulo alto! Corra pela pista e não caia na Boca do Abismo.','Au, au! Patinhas ligeiras e pulo alto. Corra pela pista e não caia na Boca do Abismo.'][p],p===RAT,function(){eu.t0=T;});}
function cartao(t,s,fo,f){pausa=true;$('kT').textContent=t;$('kS').textContent=s;$('cart').className='on'+(fo?' fofo':'');fo?som.solta():som.pancada(.7);var ok=0;function v(){if(ok)return;ok=1;$('cart').className='';$('cart').onclick=null;pausa=false;if(tela==='jogo')f();}setTimeout(v,4200);setTimeout(function(){if(!ok)$('cart').onclick=v;},600);}
function faseDe(i){var f=0;CPS.forEach(function(c){if(i>=c.i)f=c.cp;});return f;}
function lista(){var l=[{n:($('inN').value||'Você'),p:eu.pr,f:eu.fim,eu:1}];for(var k in Rede.js){var j=Rede.js[k];l.push({n:j.nome,p:j.s?j.s[6]:0,f:j.s?j.s[7]:0});}return l.sort(function(a,b){return a.f&&b.f?a.f-b.f:a.f?-1:b.f?1:b.p-a.p;});}
function tempo(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
function linha(q,d,a,b,c){var e=document.createElement('div'),x=document.createElement('span'),y=document.createElement('span');x.textContent=a;y.textContent=b;if(c)e.className='eu';e.append(x,y);q.appendChild(e);}
function hud(dt){var f=faseDe(eu.ul||0);$('fase').textContent=eu.fim?'Você escapou!':'Fase '+(f+1)+' de 8: '+Q.FASES[f];$('bar').firstElementChild.style.width=eu.pr/Q.FIM*100+'%';$('dor').style.opacity=dor;plT-=dt;if(plT<=0){plT=.6;var q=$('pl');q.textContent='';if(on)lista().slice(0,10).forEach(function(j,i){linha(q,0,(i+1)+'. '+j.n,j.f?'fim '+tempo(j.f):Math.round(j.p/Q.FIM*100)+'%',j.eu);});}}
function rank(){var q=$('rk');q.textContent='';if(on)lista().forEach(function(j,i){linha(q,0,(i+1)+'. '+j.n+(j.eu?' (você)':''),j.f?tempo(j.f):Math.round(j.p/Q.FIM*100)+'%');});}
function acaba(){if(tela!=='jogo'||!eu.fim)return;$('zT').textContent=laura?'Você venceu o Modo Laura!':'Você escapou!';$('zD').textContent='Tempo: '+tempo(eu.fim)+(papel===RAT?'. '+(eu.quedas?' A nuvem ajudou '+eu.quedas+(eu.quedas>1?' vezes.':' vez.'):' Nem precisou da nuvem!'):eu.quedas?'. Quedas: '+eu.quedas+'.':'. Sem cair nenhuma vez!');rank();mostra('fim');dorme();}
var trava=null;function acorda(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){trava=l;}).catch(function(){});}function dorme(){if(trava){trava.release().catch(function(){});trava=null;}}
function sair(){Rede.sai();on=false;for(var k in bon){C.remove(bon[k].g);}bon={};eu=null;sus=null;susL.intensity=0;dorme();mostra('menu');}
$('bE').onclick=function(){var n=$('inN').value.trim().slice(0,12),b=this;if(!n){$('avM').textContent='Escreva um apelido.';return;}som.liga();ls('ratao_nome',n);b.disabled=true;$('avM').textContent='';Rede.entra(n).then(function(r){if(!r.ok){$('avM').textContent=r.erro==='cheio'?'As pistas estão cheias. Tente daqui a pouco.':'Algo deu errado. Tente de novo.';return;}on=true;comeca(r.papel);}).catch(function(){$('avM').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;});};
$('inN').onkeydown=function(e){if(e.key==='Enter')$('bE').click();};$('inN').value=ls('ratao_nome')||'';[].forEach.call(document.querySelectorAll('[data-t]'),function(b){b.onclick=function(){som.liga();on=false;comeca(+b.dataset.t);};});
$('bNo').onclick=function(){comeca(GAL,0);};$('bLa').onclick=function(){comeca(GAL,1);};
$('bC').onclick=function(){mostra('como');};$('bV').onclick=function(){mostra('menu');};$('bM').onclick=sair;$('bD').onclick=function(){comeca(papel);};var cert=0;$('aX').onclick=function(){if(Date.now()-cert<2600)return sair();cert=Date.now();diz('Toque no ✕ de novo para sair');};
Rede.temServidor().then(function(ok){if(!ok&&/gagaguigui/.test(location.hostname))$('avM').textContent='Não consegui falar com a pista. Confira a internet e abra de novo.';else if(!ok){$('cxO').style.display='none';$('cxT').style.display='';}});
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bS').href='https://gagaguigui.com.br/';
/* ---- controles ---- */
function solta(){joy=olha=null;tec={};if(eu)eu.seg=0;$('joy').style.display='none';}
cv.addEventListener('pointerdown',function(e){som.liga();if(tela!=='jogo'||pausa||sus)return;if(e.pointerType==='mouse'){if(document.pointerLockElement===cv){pula();if(eu)eu.seg=1;return;}try{var p=cv.requestPointerLock();p&&p.catch&&p.catch(function(){});}catch(x){}olha={id:e.pointerId,x:e.clientX,y:e.clientY};return;}
  try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.clientX<innerWidth*.5&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};var j=$('joy');j.style.cssText='display:block;left:'+e.clientX+'px;top:'+e.clientY+'px';j.firstElementChild.style.transform='';}else if(!olha)olha={id:e.pointerId,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',function(e){if(tela!=='jogo')return;if(document.pointerLockElement===cv){camY-=e.movementX*.0026;camX=lim(camX+e.movementY*.0022,-.2,1.1);return;}if(joy&&joy.id===e.pointerId){var x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y);if(l>52){x*=52/l;y*=52/l;}joy.dx=x/52;joy.dy=y/52;$('joy').firstElementChild.style.transform='translate('+x+'px,'+y+'px)';}else if(olha&&olha.id===e.pointerId){camY-=(e.clientX-olha.x)*.0075;camX=lim(camX+(e.clientY-olha.y)*.005,-.2,1.1);olha.x=e.clientX;olha.y=e.clientY;}});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(joy&&joy.id===e.pointerId){joy=null;$('joy').style.display='none';}if(olha&&olha.id===e.pointerId)olha=null;if(eu)eu.seg=0;});});
$('aP').addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();som.liga();pula();if(eu)setTimeout(function(){if(eu)eu.seg=1;},0);});$('aP').addEventListener('click',function(e){if(e.detail===0)pula();});
addEventListener('keydown',function(e){if(tela!=='jogo')return;if(/^Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;tec[e.code]=1;if(e.code==='Space')pula();});addEventListener('keyup',function(e){tec[e.code]=0;});addEventListener('blur',solta);addEventListener('contextmenu',function(e){if(tela==='jogo')e.preventDefault();});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&tela==='jogo')acorda();});
mede();tema();
if(/^localhost$|^127\./.test(location.hostname))window.__p={eu:function(){return eu;},passo:passo,papel:function(p,l){if(p){papel=p;laura=l||0;tema();}return papel;},joy:function(j){joy=j;},cam:function(y,x){camY=y;if(x!=null)camX=x;},camY:function(){return camY;},pula:pula,novo:novoEu,cai:cai,caiu:caiu,mudo:function(v){passo.mudo=v;},hora:function(){return T;},sus:function(){return sus;},CFG:CFG,CPS:CPS,tela:function(){return tela;},vul:vul,nasce:nasce,pausa:function(v){pausa=v;},comeca:comeca,seg:function(v){eu.seg=v;}};
requestAnimationFrame(quadro);
})();
