/* la-fora.js — "O Monstro Lá Fora"
   Papéis: 1 galinha (terror), 2 rato (um pouquinho sombrio, nunca perde, mas tem máquina para consertar), 3 sapo (médio).
   Quem criou a sala calcula o jogo; os outros mandam posição e ações. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},A=Arte,TAU=Math.PI*2,som=Som;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(a,b){return a+Math.random()*(b-a);}function lim(v,a,b){return v<a?a:v>b?b:v;}function sorte(l){return l[Math.random()*l.length|0];}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}function giro(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}function rumo(a,b){return Math.atan2(b.x-a.x,b.z-a.z);}
var GAL=1,RAT=2,SAP=3,NP=['','Galinha','Rato','Sapo'];

/* ================= CENA ================= */
var cv=$('c3'),R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){$('menu').innerHTML='<h1>Este aparelho não consegue mostrar 3D.</h1>';return;}
var C=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.08,120);C.background=new THREE.Color(0);C.fog=new THREE.Fog(0,3,26);
var ceu=new THREE.HemisphereLight(0x8fa3c8,0x22261f,.25),lua=new THREE.DirectionalLight(0xaec4ee,.2);lua.position.set(-14,26,12);C.add(ceu,lua);
var foco=new THREE.SpotLight(0xffe4b8,2.4,30,.52,.6,1.1);foco.castShadow=true;foco.shadow.mapSize.set(512,512);foco.shadow.camera.near=.5;foco.shadow.camera.far=26;foco.shadow.bias=-.004;C.add(foco,foco.target);
var perto=new THREE.PointLight(0xffd9a8,.6,7,1.5),susL=new THREE.PointLight(0xff2a18,0,9,1.2),lampB=new THREE.PointLight(0xffb56a,1.1,17,1.2),lampL=new THREE.PointLight(0x9dff8a,1,11,1.3),clarao=new THREE.PointLight(0xfff6d0,0,50,1);C.add(perto,susL,lampB,lampL,clarao);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;var PR=Math.min(devicePixelRatio||1,1.75);
function mede(){R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?70:58;cam.updateProjectionMatrix();}addEventListener('resize',mede);

/* ================= LUGAR (metros; norte = -z) ================= */
var SX=9,SZ=7,LOJA={x:-19,z:23},NINHO={x:6.6,z:3.6},CESTA={x:-6.6,z:3.6},PORTINHA={x:0,z:1.3},BUR={x:0,z:-5.6};
var PAR=[[-9.3,-7.3,9.3,-6.8],[-9.3,-7,-8.8,7.3],[8.8,-7,9.3,7.3],[-9.3,6.8,-1.9,7.3],[1.9,6.8,9.3,7.3],[-5.3,-7,5.3,.3]];
var sem=5;function sr(){sem=(sem*16807)%2147483647;return sem/2147483647;}
var ARV=[];for(var i=0;i<900&&ARV.length<170;i++){var a0=sr()*TAU,r0=12+Math.sqrt(sr())*42,ax=Math.cos(a0)*r0,az=Math.sin(a0)*r0;if(Math.abs(ax)<13&&Math.abs(az)<11||Math.hypot(ax-LOJA.x,az-LOJA.z)<5||Math.abs(ax)<2.4&&az>0&&az<16||az<-7&&az>-20&&Math.abs(ax)<6.5||ARV.some(function(t){return Math.hypot(t.x-ax,t.z-az)<2.5;}))continue;ARV.push({x:ax,z:az,h:5+sr()*4,r:.22+sr()*.2,g:sr()*TAU});}
var mTr=new THREE.MeshPhongMaterial({color:0x1c1917,shininess:6}),mFo=new THREE.MeshPhongMaterial({color:0xffb7d5,shininess:10}),mCh,mGr=new THREE.MeshPhongMaterial({color:0x2b332a,shininess:0});
var folhas;(function(){
  var o=new THREE.Object3D(),t=new THREE.InstancedMesh(new THREE.CylinderGeometry(.55,1.15,1,9),mTr,ARV.length),g=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,1,1,6),mTr,ARV.length*5);folhas=new THREE.InstancedMesh(A.GE,mFo,ARV.length*3);t.castShadow=true;
  ARV.forEach(function(q,i){o.position.set(q.x,q.h/2-.1,q.z);o.rotation.set(Math.sin(q.g)*.07,q.g,Math.cos(q.g)*.07);o.scale.set(q.r,q.h,q.r);o.updateMatrix();t.setMatrixAt(i,o.matrix);
    for(var k=0;k<5;k++){var a=q.g+k*1.9,y=q.h*(.45+k*.12),L=1.7-k*.2;o.position.set(q.x+Math.cos(a)*L*.42,y+L*.25,q.z+Math.sin(a)*L*.42);o.rotation.set(Math.sin(a)*.95,0,-Math.cos(a)*.95);o.scale.set(q.r*.4,L,q.r*.4);o.updateMatrix();g.setMatrixAt(i*5+k,o.matrix);}
    for(k=0;k<3;k++){a=q.g+k*2.1;o.position.set(q.x+Math.cos(a)*.75,q.h*.8+k*.5,q.z+Math.sin(a)*.75);o.rotation.set(0,0,0);var s=1.25+((i+k)%3)*.2;o.scale.set(s,s*.85,s);o.updateMatrix();folhas.setMatrixAt(i*3+k,o.matrix);}});
  C.add(t,g,folhas);
  var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);for(i=0;i<2600;i++){x.fillStyle=i%2?'rgba(0,0,0,.09)':'rgba(120,120,120,.14)';x.beginPath();x.arc((i*7919)%512,(i*10477)%512,2+i%7,0,TAU);x.fill();}
  var tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(14,14);mCh=new THREE.MeshPhongMaterial({color:0x333a33,map:tx,shininess:2});var m=new THREE.Mesh(new THREE.CircleGeometry(95,48),mCh);m.rotation.x=-Math.PI/2;m.receiveShadow=true;C.add(m);
  var gr=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.5,4),mGr,900);for(i=0;i<900;i++){var a=sr()*TAU,r=11+Math.sqrt(sr())*44;o.position.set(Math.cos(a)*r,.2,Math.sin(a)*r);o.rotation.set(sr()*.6-.3,sr()*3,sr()*.6-.3);o.scale.setScalar(.6+sr());o.updateMatrix();gr.setMatrixAt(i,o.matrix);}C.add(gr);
})();
/* ---- cerca forte, ninho, cesta e lojinha ---- */
var base=A.grupo(C),casaF=A.grupo(C),quarto=A.grupo(C);
(function(){
  var L=[],o=new THREE.Object3D();function cerca(x0,z0,x1,z1){var n=Math.round(Math.hypot(x1-x0,z1-z0)/.44);for(var i=0;i<=n;i++)L.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]);}
  cerca(-9,-7,-9,7);cerca(9,-7,9,7);cerca(-9,7,-2.1,7);cerca(2.1,7,9,7);cerca(-9,-7,9,-7);var t=new THREE.InstancedMesh(new THREE.CylinderGeometry(.24,.26,1,10),A.mat('#7a5638'),L.length),p=new THREE.InstancedMesh(new THREE.ConeGeometry(.26,.4,10),A.mat('#8e6946'),L.length);t.castShadow=true;
  L.forEach(function(q,i){var h=Math.abs(q[0])<3.2&&q[1]<-6.9?.75:3.1+(i%3)*.12;o.position.set(q[0],h/2,q[1]);o.scale.set(1,h,1);o.updateMatrix();t.setMatrixAt(i,o.matrix);o.position.y=h+.19;o.scale.set(1,h<1?.01:1,1);o.updateMatrix();p.setMatrixAt(i,o.matrix);});base.add(t,p);
  [-2.1,2.1].forEach(function(x){A.cil(base,'#5d4029',.3,4,x,2,7);A.esf(base,'#3a2a1c',.24,.06,.24,x,4.05,7);A.peca(base,A.GE,A.luz('#ffd27a'),.2,.24,.2,x,4.32,7);});var v=A.cil(base,'#5d4029',.16,4.6,0,3.95,7);v.rotation.z=Math.PI/2;
  function ninho(g,x,z){var r=A.anel(g,'#c79a55',.75,.24,x,.24,z);r.rotation.x=Math.PI/2;A.esf(g,'#e6c27e',.72,.12,.72,x,.16,z);}ninho(base,NINHO.x,NINHO.z);
  A.cil(base,'#a9743f',.6,.6,CESTA.x,.3,CESTA.z);for(var i=0;i<7;i++){var a=i/6*TAU;A.esf(base,'#fff6e0',.16,.21,.16,CESTA.x+(i?Math.cos(a)*.34:0),.68+(i?0:.1),CESTA.z+(i?Math.sin(a)*.34:0));}
  /* casinha vista de fora */
  var c=casaF;function pa(x,y,z,w,h,d,k){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),A.mat(k));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;c.add(m);return m;}
  pa(-5.1,1.6,-3.4,.3,3.2,6.9,'#b98a6a');pa(5.1,1.6,-3.4,.3,3.2,6.9,'#b98a6a');pa(-3.1,1.6,.1,4.2,3.2,.3,'#c79a78');pa(3.1,1.6,.1,4.2,3.2,.3,'#c79a78');pa(0,2.7,.1,2.2,1,.3,'#c79a78');pa(0,.45,.1,2.2,.9,.3,'#c79a78');A.peca(c,new THREE.BoxGeometry(1,1,1),A.luz('#ffcf8a'),2,1.3,.06,0,1.55,.02);
  var te=new THREE.Mesh(new THREE.CylinderGeometry(.1,5.9,2.6,4,1),A.mat('#8f3f3a'));te.rotation.y=Math.PI/4;te.scale.set(1.42,1,1);te.position.set(0,4.4,-3.4);c.add(te);A.peca(c,new THREE.BoxGeometry(1,1,1),A.luz('#ffd9a0'),6,1.7,.05,0,1.7,-6.75);
  /* lojinha do vaga-lume */
  var l=A.grupo(C,LOJA.x,0,LOJA.z);l.rotation.y=2.4;A.cil(l,'#6a4a30',.12,2.6,-1.5,1.3,.6);A.cil(l,'#6a4a30',.12,2.6,1.5,1.3,.6);A.cil(l,'#6a4a30',.12,2.6,-1.5,1.3,-.9);A.cil(l,'#6a4a30',.12,2.6,1.5,1.3,-.9);var b=new THREE.Mesh(new THREE.BoxGeometry(3.3,.95,.8),A.mat('#8a5f3c'));b.position.set(0,.48,.5);l.add(b);
  for(i=0;i<8;i++)A.esf(l,i%2?'#e8574f':'#fff2dc',.25,.12,1.1,-1.55+i*.44,2.65,-.1);[[-.9,'#e0a04a'],[.95,'#7fb2d6']].forEach(function(q){var m=new THREE.Mesh(new THREE.BoxGeometry(.6,.5,.5),A.mat(q[1]));m.position.set(q[0],1.2,.5);l.add(m);});
  var f=A.grupo(l,0,1.55,-.2);A.esf(f,'#3b3346',.26,.28,.26,0,.32,0);A.peca(f,A.GE,A.luz('#c8ff8a'),.27,.34,.27,0,-.12,-.05);A.cone;[-1,1].forEach(function(s){A.esf(f,'#fff',.08,.09,.05,s*.1,.36,.22);A.esf(f,'#111',.04,.05,.03,s*.1,.36,.26);var w=A.esf(f,'#dfe9ff',.28,.09,.14,s*.34,.2,-.12);w.rotation.z=s*.5;});l.vaga=f;var pl=A.placa('LOJINHA','#fff','#c0392b',2.4);pl.position.set(0,3.25,.4);l.add(pl);base.loja=l;
})();
/* ---- o quarto do rato ---- */
var PAREDE=['#ffd6ea','#cfe9ff','#d9f5cf','#fff0c2','#e5d6ff'],TAPETE=['#ff9ccf','#8ec9ff','#9be08a','#ffc46b','#b89cff'],mPar=new THREE.MeshPhongMaterial({color:PAREDE[0],shininess:6}),mTap=new THREE.MeshPhongMaterial({color:TAPETE[0],shininess:4}),decN=0;
var MEL=[{n:'Milho Turbinado',d:'A bicada da galinha ficou mais forte!',x:-4.1,z:-5.5},{n:'Fábrica de Ovos',d:'Mais ovos, e mais fortes!',x:-4.1,z:-3.3},{n:'Ninho Quentinho',d:'Mais corações para a galinha!',x:-4.1,z:-1.1},{n:'Farol',d:'A luz da base chega mais longe!',x:4.1,z:-5.5},{n:'Radar',d:'Dá para saber onde está o monstro!',x:4.1,z:-3.3},{n:'Tênis Veloz',d:'Todo mundo corre mais!',x:4.1,z:-1.1}],CUSTO=[3,5,8];function cu(l){return(J&&J.rd?[4,7,10]:CUSTO)[l];}
var esta=[];(function(){
  var q=quarto;function bx(x,y,z,w,h,d,m){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;q.add(o);return o;}var br=A.mat('#ffffff');
  bx(0,.03,-3.4,10,.06,6.9,A.mat('#f3d2a2'));for(var i=0;i<9;i++)bx(-4.4+i*1.1,.065,-3.4,.03,.02,6.9,A.mat('#dcb27c'));
  bx(-5,2.6,-3.4,.2,5.2,6.9,mPar);bx(5,2.6,-3.4,.2,5.2,6.9,mPar);bx(-4.05,2.6,-6.7,1.9,5.2,.2,mPar);bx(4.05,2.6,-6.7,1.9,5.2,.2,mPar);bx(0,.45,-6.7,6.3,.9,.2,mPar);bx(0,4.35,-6.7,6.3,1.7,.2,mPar);
  [[0,.93,6.6,.14],[0,3.47,6.6,.14]].forEach(function(w){bx(w[0],w[1],-6.6,w[2],w[3],.34,br);});[-3.15,0,3.15].forEach(function(x){bx(x,2.2,-6.62,.14,2.6,.2,br);});
  [-1,1].forEach(function(s){for(var i=0;i<4;i++)A.esf(q,i%2?'#ff9ccf':'#ffb7dd',.17,1.45,.13,s*(3.3+i*.2),2.3,-6.45);});for(i=0;i<13;i++)A.esf(q,i%2?'#ff9ccf':'#ffb7dd',.3,.26,.14,-3.7+i*.62,3.72,-6.45);
  [-4.88,4.88].forEach(function(x){bx(x,.2,-3.4,.06,.4,6.8,br);});
  var t=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,.05,36),mTap);t.position.set(0,.09,-3);q.add(t);var t2=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,.05,36),br);t2.position.set(0,.1,-3);q.add(t2);t=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.05,36),mTap);t.position.set(0,.115,-3);q.add(t);
  var cs=['#ff6b6b','#ffd23f','#6bd66b','#5fb0ff','#c77dff'];for(i=0;i<22;i++){var x=-4.7+i*.448;A.peca(q,A.GE,A.luz(cs[i%5]),.075,.1,.075,x,4.35-Math.sin((i%7)/6*Math.PI)*.28,-6.5);}
  for(i=0;i<14;i++)A.peca(q,A.GE,A.luz('#ffffff'),.05,.05,.02,i%2?-4.87:4.87,1.9+(i*37%23)/10,-6+i*.42);
  MEL.forEach(function(m,k){var s=m.x<0?1:-1,g=A.grupo(q,m.x,0,m.z);A.cil(g,'#ffffff',.62,.12,0,.62,0);A.cil(g,cs[k%5],.5,.56,0,.3,0);var o=A.grupo(g,0,.68,0);
    [function(){for(var i=0;i<3;i++){var a=i*2.1;A.esf(o,'#ffd23f',.13,.32,.13,Math.cos(a)*.2,.3,Math.sin(a)*.2);A.esf(o,'#5dbb4a',.16,.16,.1,Math.cos(a)*.2,.1,Math.sin(a)*.2);}},function(){A.esf(o,'#8ec9ff',.36,.36,.36,0,.36,0);A.esf(o,'#fff6e0',.13,.18,.13,.1*s,.42,.32);A.esf(o,'#fff6e0',.12,.16,.12,-.16,.78,0);A.cil(o,'#ff8fa8',.08,.3,.24,.7,0);},function(){var r=A.anel(o,'#c79a55',.33,.13,0,.14,0);r.rotation.x=Math.PI/2;A.esf(o,'#ff6b8a',.13,.13,.08,-.08,.4,0);A.esf(o,'#ff6b8a',.13,.13,.08,.08,.4,0);A.cone(o,'#ff6b8a',.18,.24,0,.24,0,Math.PI);},
     function(){A.cil(o,'#ff6b6b',.16,.6,0,.3,0);A.cil(o,'#fff',.165,.14,0,.32,0);A.peca(o,A.GE,A.luz('#fff3a0'),.2,.2,.2,0,.72,0);A.cone(o,'#ff6b6b',.24,.2,0,.96,0);},function(){A.cil(o,'#8a93b5',.05,.4,0,.2,0);var d=A.esf(o,'#e8ecff',.34,.34,.1,0,.56,0);d.rotation.set(-.5,s*.5,0);A.esf(o,'#ff6b6b',.06,.06,.06,0,.64,.16);},function(){[-1,1].forEach(function(z){A.esf(o,'#5fb0ff',.13,.13,.28,z*.17,.16,.04);A.esf(o,'#fff',.14,.05,.3,z*.17,.05,.04);A.esf(o,'#5fb0ff',.11,.17,.13,z*.17,.24,-.12);});}][k]();
    var pl=A.placa(m.n,'#6a2a62','#ffffff',1.75);pl.position.set(0,1.95,0);pl.material.depthTest=false;g.add(pl);var es=[];for(var i=0;i<3;i++){var e=A.peca(g,A.GE,A.luz('#cbb8d6'),.085,.085,.05,(i-1)*.22,.62,.62);es.push(e);}esta.push({g:g,o:o,es:es,pl:pl});});
  /* caminha, abajur, plantinha, quadros */
  A.esf(q,'#ff9ccf',1,.28,.65,2,.3,-.95);A.esf(q,'#ffffff',.9,.26,.55,2,.42,-.95);A.esf(q,'#ffe3f1',.3,.16,.42,2.65,.62,-.95);A.cil(q,'#7ac77a',.22,.4,-2.3,.2,-.8);for(i=0;i<7;i++){var a=i/7*TAU,l=A.esf(q,'#5dbb4a',.08,.36,.14,-2.3+Math.cos(a)*.18,.68,-.8+Math.sin(a)*.18);l.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);}
  [[-4.86,-4.4,'#ffd23f'],[-4.86,-2.2,'#7fd6ff'],[4.86,-4.4,'#ff9ccf'],[4.86,-2.2,'#9be08a']].forEach(function(w){bx(w[0],3,w[1],.06,.9,.8,br);A.esf(q,w[2],.03,.27,.24,w[0]*.993,3,w[1]);});
  var bz=A.grupo(q,0,.95,-6.35);A.cil(bz,'#ff6b6b',.2,.12,0,.06,0);A.peca(bz,A.GE,A.luz('#ffe066'),.17,.14,.17,0,.16,0);
})();
/* moedas, ovos, névoa, olhos no escuro */
var moedas3=[],NM=20,brilhoM=new THREE.MeshPhongMaterial({color:0xffcf3a,emissive:0x9a6a00,shininess:90});for(i=0;i<NM;i++){var m0=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.07,18),brilhoM);m0.rotation.x=Math.PI/2;var g0=A.grupo(C);g0.add(m0);g0.visible=false;moedas3.push(g0);}
var nevoa=[];(function(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);var t=new THREE.CanvasTexture(c);for(var i=0;i<22;i++){var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:0x56627a,opacity:.2,transparent:true,depthWrite:false}));s.scale.set(9,3.4,1);C.add(s);nevoa.push({s:s,a:Math.random()*TAU,r:rnd(5,19)});}})();
var parOlhos=[];for(i=0;i<7;i++){var g1=A.grupo(C);[-.09,.09].forEach(function(x){A.peca(g1,A.GE,new THREE.MeshBasicMaterial({color:i%3?0xffffff:0xff3a20,fog:false}),.03,.042,.02,x,0,0);});g1.visible=false;parOlhos.push({g:g1,t:0});}
var mon=A.comprido(),fof=A.fofo();C.add(mon,fof);

/* ================= ESTADO ================= */
var J=null,eu=null,mundo={},modo='menu',tela='menu',meuP=GAL,meuId=0,camY=Math.PI,camX=.12,seq=0,evV=0,acoes=[],acN=0,projs=[];
function Jog(id,p,nome,deco,bot){var r=p===RAT;return{id:id,p:p,nome:nome||'',deco:deco||0,bot:bot?1:0,x:r?(id%2?1:0):bot&&p===GAL?0:rnd(-1.4,1.4),z:r?-2.4:bot&&p===GAL?-11:4.6,y:0,ang:r||bot?Math.PI:0,fl:0,st:'ok',ep:1,hp:4,cx:0,mo:0,inv:0,tp:0,ovos:4,ouvi:performance.now(),av:0,bt:0};}
function novoJogo(l,la){
  J={la:la===5?2+(Math.random()*3|0):la||0,su:la?novoSuco():null,gid:Math.random()*1e6|0,t:0,fase:'jogo',venceu:0,pc:0,mel:[0,0,0,0,0,0],dec:0,vidas:la?2:3,hz:0,ps:{},ev:[],evn:0,moe:[],renda:0};l.forEach(function(q){J.ps[q.id]=q;});
  var n=l.filter(function(q){return !q.bot;}).length,hm=(la?560:400)+(n>2?(n-2)*45:0);J.sap=l.some(function(q){return q.p===SAP;});J.rd=temRato()?1:0;J.qb=null;J.qt=rnd(16,22);J.pk=[];J.pt=3;if(J.rd&&l.some(function(q){return q.p===GAL&&q.bot;}))hm*=2.1;if(l.filter(function(q){return q.p===GAL;}).length>1)hm*=1.3;
  J.mon={x:2,z:-27,ang:0,st:'espreita',t:0,hp:hm,hm:hm,alvo:null,visto:0,prox:9,ton:0,gol:0,cd:0,or:-1.4};for(var i=0;i<NM;i++)J.moe.push(novaMoeda());
}
function temRato(){for(var k in J.ps)if(J.ps[k].p===RAT&&!J.ps[k].bot)return true;return false;}
function novoSuco(){var m=[0,20];for(var i=0;i<40;i++){m=novaMoeda();var r=Math.hypot(m[0],m[1]);if(r>15&&r<27&&Math.hypot(m[0]-LOJA.x,m[1]-LOJA.z)>6)break;}return[m[0],m[1],0];}
function novaMoeda(){for(var i=0;i<60;i++){var a=Math.random()*TAU,r=rnd(13,36),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<11&&Math.abs(z)<9||ARV.some(function(t){return Math.hypot(t.x-x,t.z-z)<1;}))continue;return[Math.round(x*10)/10,Math.round(z*10)/10,0];}return[0,14,0];}
function ev(tp,a,b,c,d){J.ev.push([++J.evn,tp,a==null?-1:a,b||0,c||0,d||0]);if(J.ev.length>12)J.ev.shift();}
function gal(){var a=null;for(var k in J.ps){var p=J.ps[k];if(p.p===GAL){if(!p.pug)return p;a=a||p;}}return a;}
function gals(f){for(var k in J.ps)if(J.ps[k].p===GAL)f(J.ps[k]);}
/* o pug que ajuda a galinha não gasta as vidas dela */function ajudante(p){return!!(p&&p.pug&&p.p===GAL&&gal()!==p);}
function dentro(p){return Math.abs(p.x)<SX+.4&&Math.abs(p.z)<SZ+.6;}
function hpMax(){return 4+J.mel[2];}function raioL(){return[0,14,19,25][J.mel[3]];}function fase(){var f=J.mon.hp/J.mon.hm;return f>.66?1:f>.33?2:3;}

/* ================= O COMPRIDO (só quem manda pensa) ================= */
function foraB(m){var X=SX+2.6,Z=SZ+2.6;if(Math.abs(m.x)<X&&Math.abs(m.z)<Z){var dx=X-Math.abs(m.x),dz=Z-Math.abs(m.z);if(dx<dz)m.x=(m.x<0?-1:1)*X;else m.z=(m.z<0?-1:1)*Z;}var d=Math.hypot(m.x-LOJA.x,m.z-LOJA.z);if(d<5.2){m.x=LOJA.x+(m.x-LOJA.x)/(d||1)*5.2;m.z=LOJA.z+(m.z-LOJA.z)/(d||1)*5.2;}var r=Math.hypot(m.x,m.z);if(r>46){m.x*=46/r;m.z*=46/r;}}
function contorna(m,q){/* desvia da base pelo canto */var X=SX+3,Z=SZ+3,n=20,i,x,z;for(i=1;i<n;i++){x=m.x+(q.x-m.x)*i/n;z=m.z+(q.z-m.z)*i/n;if(Math.abs(x)<X-.5&&Math.abs(z)<Z-.5)break;}if(i===n)return q;var b=null,bd=1e9;[[X,Z],[-X,Z],[X,-Z],[-X,-Z]].forEach(function(c){var p={x:c[0],z:c[1]};var livre=true;for(var i=1;i<12;i++){var x=m.x+(p.x-m.x)*i/12,z=m.z+(p.z-m.z)*i/12;if(Math.abs(x)<X-.5&&Math.abs(z)<Z-.5)livre=false;}if(!livre)return;var d=dist(m,p)+dist(p,q);if(dist(m,p)>1&&d<bd){bd=d;b=p;}});return b||q;}
function vai(m,q,v,dt){var p=contorna(m,q),a=rumo(m,p),d=dist(m,p);m.ang+=giro(m.ang,a)*Math.min(1,dt*7);var s=Math.min(d,v*dt);m.x+=Math.sin(a)*s;m.z+=Math.cos(a)*s;foraB(m);m.mv=v;}
function monstro(dt){
  var m=J.mon,f=fase(),k,vs=[],g=gal();m.t+=dt;m.cd-=dt;m.mv=0;m.f=f;for(k in J.ps){var p=J.ps[k];if(p.p!==RAT&&p.st==='ok'&&!dentro(p)&&dist(p,LOJA)>4.6)vs.push(p);}
  if(m.st==='tonto'){if(m.t>4){m.st='recua';m.t=0;}return;}
  var al=m.alvo!=null&&vs.filter(function(p){return p.id===m.alvo;})[0];if(!al){m.alvo=null;if(vs.length){al=vs.indexOf(g)>=0&&Math.random()<.72?g:sorte(vs);m.alvo=al.id;}}
  if(m.st==='grito'){if(al)m.ang+=giro(m.ang,rumo(m,al))*Math.min(1,dt*6);if(m.t>1.5){m.st='ataca';m.t=0;m.gri=1;}return;}
  if(!al){ /* todo mundo dentro: ele ronda a cerca e bate nela */
    if(m.st!=='ronda'){m.st='ronda';m.t=0;m.or=Math.atan2(m.z,m.x);}m.or+=dt*.24;var q={x:Math.cos(m.or)*(SX+6),z:Math.sin(m.or)*(SZ+7)};vai(m,q,2.6,dt);if(m.cd<=0){m.cd=rnd(4,8);ev('bate',-1,m.x,m.z);}return;}
  if(m.st==='ronda'){m.st='espreita';m.t=0;m.cd=0;m.prox=rnd(3,6);}
  var d=dist(m,al),L=J.la&&al.p===GAL&&!al.bot;
  if(L){m.dq=(m.dq||0)-dt;if(m.es>0){/* desvia do ovo */m.es-=dt;m.x+=Math.cos(m.ang)*m.el*10*dt;m.z-=Math.sin(m.ang)*m.el*10*dt;m.mv=6;foraB(m);if(m.gol<=0)return;}}
  if(m.st==='recua'){var a=rumo(al,m);vai(m,{x:m.x+Math.sin(a)*8,z:m.z+Math.cos(a)*8},6.5,dt);if(m.t>[2.4,1.5,.9][f-1]*(L?.7:1)||d>22){m.st='espreita';m.t=0;m.prox=[rnd(5,9),rnd(2.5,5),rnd(.8,2.5)][f-1];m.alvo=null;}return;}
  if(m.st==='espreita'){ /* parado entre as árvores… se você olha demais, ele some */
    var olh=!al.bot&&Math.abs(giro(al.cy==null?al.ang:al.cy,rumo(al,m)))<.42&&d<25;if(olh)m.visto+=dt;else m.visto=Math.max(0,m.visto-dt*.5);m.ang=rumo(m,al);
    if(al.bot){if(d>8)vai(m,al,3.4,dt);}else if(m.visto>1.5&&d>6||d>27){for(var i=0;i<20;i++){var b=(al.cy==null?al.ang:al.cy)+Math.PI+rnd(-1.4,1.4),r=rnd(13,19),n={x:al.x+Math.sin(b)*r,z:al.z+Math.cos(b)*r};if(Math.abs(n.x)>SX+3||Math.abs(n.z)>SZ+3){m.x=n.x;m.z=n.z;foraB(m);break;}}m.visto=0;ev('some',al.id);}
    else if(!olh&&d>11)vai(m,al,1.7+f*.4,dt);
    if(m.t>m.prox||d<5.5){var qt=L&&d>4&&Math.random()<.4;/* às vezes ele vem calado */m.st=d>4&&!qt?'grito':'ataca';m.t=0;m.gri=0;m.sm=rnd(3,6);if(!qt)ev('grito',al.id);}return;}
  if(m.st==='ataca'){var v=[4.6,5.3,6.1][f-1]*(L?1.18:1);if(raioL()&&Math.hypot(m.x,m.z)<raioL())v*=.7;
    if(m.gol>0){m.gol-=dt;m.ang+=giro(m.ang,rumo(m,al))*Math.min(1,dt*3);if(m.gol<=0){if(d<3&&Math.abs(giro(m.ang,rumo(m,al)))<1.1&&al.y<1.3)machuca(al);m.cd=[.6,.4,.2][f-1];}return;}
    if(L&&m.t>(m.sm||4)&&d>3.5){/* some da sua frente e volta por trás */m.sm=99;for(i=0;i<20;i++){b=(al.cy||0)+Math.PI+rnd(-.7,.7);n={x:al.x+Math.sin(b)*9,z:al.z+Math.cos(b)*9};if(Math.abs(n.x)>SX+3||Math.abs(n.z)>SZ+3){m.x=n.x;m.z=n.z;foraB(m);m.cd=.8;ev('some',al.id);break;}}return;}
    if(d>2.25)vai(m,al,al.bot?v*.8:v,dt);else if(m.cd<=0){m.gol=al.bot?.8:[.6,.5,.42][f-1]*(L?.78:1);ev('braco',al.id);}if(m.t>13){m.st='recua';m.t=0;}}
}
function machuca(p){if(p.inv>0||p.st!=='ok')return;var m=J.mon;p.inv=2;if(p.bot){p.hp=Math.max(1,p.hp-1);ev('dano',p.id,m.ang);m.st='recua';m.t=0;return;}
  if(p.p===SAP){p.st='susto';p.tp=2;p.cx=0;ev('pegoS',p.id);}else{p.hp-=J.la&&fase()>2?3:fase()>1?2:1;ev('dano',p.id,m.ang,p.hp);if(p.hp<=0){p.st='pego';p.tp=3;if(!ajudante(p))J.vidas--;ev('pego',p.id,J.vidas);}}m.st='recua';m.t=0;}
function fere(v,quem){var m=J.mon;if(m.hp<=0)return;var x=m.st==='tonto'||m.st==='grito'?1.5:m.st==='ataca'?.6:1,d=v*x*(J.ps[quem]&&J.ps[quem].fo>0?1.8:1)*(J.ps[quem]&&J.ps[quem].bot?.62:1);m.hp-=d;m.ton+=d;ev('acerto',quem,x>1?1:0,m.x,m.z);if(m.st==='espreita'&&m.t>1){m.st='grito';m.t=0;ev('grito',quem);}
  if(m.ton>46&&m.st!=='tonto'&&m.st!=='grito'){m.ton=0;m.st='tonto';m.t=0;m.gol=0;ev('tonto');}var f=fase();if(f!==(m.fa||1)){m.fa=f;m.st='recua';m.t=0;ev('fase',f);}
  if(m.hp<=0){m.hp=0;m.st='morto';J.fase='fim';J.venceu=1;ev('venceu');}}
function ovoVoa(o,dt){o.vy-=9*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.t+=dt;}
function lanca(x,y,z,a,pi){var v=17;return{x:x,y:y,z:z,vx:Math.sin(a)*Math.cos(pi)*v,vz:Math.cos(a)*Math.cos(pi)*v,vy:Math.sin(pi)*v+2.2,t:0};}

/* ================= AÇÕES QUE CHEGAM ================= */
var voando=[];
function faz(p,a){ // [tipo, x, z, ang, extra]
  var t=a[0],m=J.mon;if(t==='acorda'){if(p.st==='sonho')acorda2(p,a[1]);return;}if(p.st!=='ok')return;
  if(t==='bebe'&&J.la&&J.su&&!(J.su[2]>0)&&p.p===GAL&&dist(p,{x:J.su[0],z:J.su[1]})<3.2){J.su[2]=75;p.fo=5;p.so=5;ev('bebe',p.id);}
  if(t==='bica'&&p.p===GAL){p.bt=.3;if(dist({x:a[1],z:a[2]},m)<3.5&&Math.abs(giro(a[3],Math.atan2(m.x-a[1],m.z-a[2])))<1.2)fere(2.6+J.mel[0]*1.25,p.id);}
  if(t==='ovo'&&p.p===GAL&&p.ovos>0){p.ovos--;var o=lanca(a[1],1.2,a[2],a[3],a[4]);o.q=p.id;voando.push(o);if(J.la&&!p.bot&&/^(espreita|ataca|recua)$/.test(m.st)&&!(m.gol>0)&&!(m.dq>0)&&dist(p,m)>4&&Math.random()<.45){m.dq=3.5;m.es=.38;m.el=Math.random()<.5?-1:1;ev('desvia',p.id);}ev('ovo',p.id,a[1],a[2],Math.round(a[3]*100)*1000+Math.round((a[4]+1)*100));}
  if(t==='mel'&&p.p===RAT){var i=a[1]|0,l=J.mel[i];if(l>=0&&l<3&&J.pc>=cu(l)&&!(J.qb&&J.qb.i===i)){J.pc-=cu(l);J.mel[i]++;ev('mel',p.id,i,J.mel[i]);if(i===2)gals(function(g){g.hp=hpMax();});}}
  if(t==='conserta'&&p.p===RAT&&J.qb&&J.qb.i===(a[1]|0)){J.qb.n++;ev('bate1',p.id,J.qb.i);if(J.qb.n>=6){ev('consertou',p.id,J.qb.i);J.qb=null;J.qt=rnd(9,15);}}
  if(t==='dec'&&p.p===RAT){J.dec=(J.dec+1)%5;ev('dec',p.id);}
  if(t==='luz'&&p.p===RAT&&J.hz<=0){J.hz=26;ev('luz',p.id);if(Math.hypot(m.x,m.z)<36&&m.st!=='morto'){m.st='tonto';m.t=0;m.gol=0;m.ton=0;ev('tonto');}}
  if(t==='compra'&&p.p===SAP&&p.mo>=5&&!p.cx&&dist(p,LOJA)<5){p.mo-=5;p.cx=1;ev('compra',p.id);}
  if(t==='entrega'&&p.p===SAP&&p.cx&&dist(p,PORTINHA)<3.4){p.cx=0;J.pc+=5;ev('entrega',p.id);}
  if(t==='ajuda'&&p.p===SAP&&p.mo>=1){p.mo--;ev('ajuda',p.id);}
}
function acorda2(p,ok){p.st='ok';p.so=0;p.ep++;p.inv=3;if(ok){p.fo=25;p.hp=hpMax();}else{p.fo=0;p.hp=Math.max(1,p.hp-2);}p.x=0;p.z=4;ev('acordou',p.id,ok?1:0);}
function age(l){if(modo==='amigo'){acoes.push([++acN].concat(l));if(acoes.length>8)acoes.shift();}else faz(J.ps[meuId],l);}
function regras(dt){
  J.t+=dt;J.hz-=dt;J.renda+=dt;if(J.rd)oficina(dt);var esp=J.sap?(J.rd?9:4):J.rd?3.3:J.ps[0]&&J.ps[0].bot||Object.keys(J.ps).some(function(k){return J.ps[k].bot&&J.ps[k].p===RAT;})?2.6:2.1;if(J.renda>esp){J.renda=0;if(J.pc<40)J.pc++;}
  if(J.su&&J.su[2]>0){J.su[2]-=dt;if(J.su[2]<=0)J.su=novoSuco();}
  for(var k in J.ps){var p=J.ps[k];p.inv-=dt;p.bt-=dt;if(p.fo>0)p.fo-=dt;if(p.st==='sonho'){p.sz-=dt;if(p.sz<=0)acorda2(p,0);continue;}if(p.st!=='ok')p.so=0;else if(p.so>0){p.so-=dt;if(p.so<=0){p.st='sonho';p.sz=160;ev('dorme',p.id);}}if(p.tp>0){p.tp-=dt;if(p.tp<=0){if(p.st==='pego'&&J.vidas<=0){J.fase='fim';J.venceu=0;ev('perdeu');return;}p.st='ok';p.ep++;p.hp=hpMax();p.x=p.p===GAL?NINHO.x-1.2:0;p.z=4;p.inv=2;p.ovos=Math.max(p.ovos,4);}}
    if(p.st!=='ok')continue;if(p.p===GAL&&!p.bot){if(dist(p,NINHO)<2.1&&p.hp<hpMax()){p.cu=(p.cu||0)+dt*(1+J.mel[2]*.4);if(p.cu>1.5){p.cu=0;p.hp++;ev('cura',p.id);}}var mo=4+J.mel[1]*3;if(dist(p,CESTA)<2.1&&p.ovos<mo){p.co=(p.co||0)+dt*(1+J.mel[1]*.5);if(p.co>.5){p.co=0;p.ovos++;ev('maisovo',p.id);}}}
    if(p.p===SAP)J.moe.forEach(function(c,i){if(!c[2]&&p.mo<15&&Math.hypot(c[0]-p.x,c[1]-p.z)<1.5){c[2]=11;p.mo++;ev('moeda',p.id,i);}});if(p.bot)robo(p,dt);}
  J.moe.forEach(function(c,i){if(c[2]>0){c[2]-=dt;if(c[2]<=0)J.moe[i]=novaMoeda();}});
  voando=voando.filter(function(o){ovoVoa(o,dt);var m=J.mon;if(Math.hypot(o.x-m.x,o.z-m.z)<1.35&&o.y<4&&o.y>0){fere(6+J.mel[1]*2.2,o.q);return false;}return o.y>0&&o.t<3;});
}
/* quando tem gente jogando de rato: as máquinas enguiçam e caem pecinhas no chão */
function oficina(dt){var i,k;if(J.mel.every(function(l){return l>2;})){J.qb=null;J.pk=[];if(!J.mx){J.mx=1;ev('maximo');}return;}
  if(J.qb){J.qb.t-=dt;if(J.qb.t<=0){i=J.qb.i;J.mel[i]=Math.max(0,J.mel[i]-1);J.qb=null;J.qt=rnd(10,15);gals(function(g){g.hp=Math.min(g.hp,hpMax());});ev('quebrou',-1,i);}}
  else if((J.qt-=dt)<=0){var l=[];J.mel.forEach(function(v,n){if(v>0)l.push(n);});if(!l.length)J.qt=4;else{i=sorte(l);J.qb={i:i,t:J.t<70?10:J.t<140?8.5:7.5,n:0};ev('enguica',-1,i);}}
  J.pt-=dt;if(J.pt<=0){J.pt=rnd(4,6.5);if(J.pk.length<3)J.pk.push([rnd(-2.9,2.9),rnd(-5.8,-1.1),8]);}
  J.pk=J.pk.filter(function(q){q[2]-=dt;for(k in J.ps){var p=J.ps[k];if(p.p===RAT&&!p.bot&&Math.hypot(p.x-q[0],p.z-q[1])<.8){J.pc=Math.min(60,J.pc+2);ev('peca',p.id);return false;}}return q[2]>0;});}
function robo(p,dt){var m=J.mon;p.fl=0;
  if(p.p===RAT){p.alvo=p.alvo==null?0:p.alvo;var l=[0,2,3,1,5,4],i=l.filter(function(q){return J.mel[q]<3;}).sort(function(a,b){return J.mel[a]-J.mel[b];})[0];if(i==null)i=0;var q={x:MEL[i].x*.72,z:MEL[i].z};if(dist(p,q)>.3){var a=rumo(p,q);p.ang=a;p.x+=Math.sin(a)*2*dt;p.z+=Math.cos(a)*2*dt;p.fl=1;}else{p.ang=MEL[i].x<0?-1.57:1.57;if(J.mel[i]<3&&J.pc>=cu(J.mel[i]))faz(p,['mel',i]);}
    if(J.hz<=0&&m.st==='ataca'&&m.t>3&&gal()&&dist(m,gal())<9)faz(p,['luz']);return;}
  /* galinha robô: luta na clareira, na frente da janela do rato */
  p.hp=Math.min(hpMax(),p.hp+dt*.12);p.ovos=Math.min(8,p.ovos+dt*.3);p.pq=(p.pq||0)-dt;p.oq=(p.oq||3)-dt;var d=dist(p,m),v=0,al=null;p.ang+=giro(p.ang,rumo(p,m))*Math.min(1,dt*6);
  if(m.st==='tonto'||m.st==='grito'){if(d>2.2){al=m;v=4;}}else if(m.gol>0){al={x:p.x*2-m.x,z:p.z*2-m.z};v=3;}else if(d>9){al={x:Math.sin(J.t*.5)*3,z:-13+Math.cos(J.t*.7)*2.4};v=1.8;}
  if(al){a=rumo(p,al);p.x=lim(p.x+Math.sin(a)*v*dt,-6,6);p.z=lim(p.z+Math.cos(a)*v*dt,-19,-9.2);p.fl=1;}
  if(d<3&&p.pq<=0){p.pq=1.25;faz(p,['bica',p.x,p.z,rumo(p,m)]);}else if(d<14&&d>3&&p.oq<=0&&p.ovos>=1){p.oq=3.4;faz(p,['ovo',p.x,p.z,rumo(p,m),lim(d*.012,.02,.2)]);}}

/* ================= REDE ================= */
var STS=['ok','susto','pego','sonho'],MST=['espreita','grito','ataca','recua','tonto','ronda','morto'],r2=function(v){return Math.round(v*100)/100;};
function foto(){var l=[],k;for(k in J.ps){var p=J.ps[k];l.push([p.id,p.p,p.nome,p.deco,p.bot,r2(p.x),r2(p.z),r2(p.y),r2(p.ang),p.fl,STS.indexOf(p.st),p.ep,p.hp|0,p.cx,p.mo,p.ovos|0,r2(p.inv),p.bt>0?1:0,r2(Math.max(0,p.fo||0)),r2(Math.max(0,p.so||0)),p.pug?1:0]);}var m=J.mon;
  return{n:++seq+Date.now(),g:J.gid,la:J.la,rd:J.rd,qb:J.qb?[J.qb.i,r2(J.qb.t),J.qb.n]:null,pk:J.rd?J.pk.map(function(q){return[r2(q[0]),r2(q[1]),r2(q[2])];}):[],su:J.su?[J.su[0],J.su[1],J.su[2]>0?1:0]:null,t:r2(J.t),f:J.fase==='fim'?1+J.venceu:0,pc:J.pc,ml:J.mel,dc:J.dec,v:J.vidas,hz:r2(Math.max(0,J.hz)),sp:J.sap?1:0,p:l,m:[r2(m.x),r2(m.z),r2(m.ang),MST.indexOf(m.st),r2(m.t),r2(m.hp),m.hm,r2(m.mv||0),r2(Math.max(0,m.gol)),m.f||1],c:J.moe.map(function(c){return c[2]>0?0:[c[0],c[1]];}),e:J.ev};}
var velho=0;
function lerFoto(d){
  if(!J||J.gid!==d.g){if(d.f||d.g===velho)return;J={gid:d.g,ps:{},ev:[],mon:{},moe:[]};aplica(d);comeca('amigo');return;}aplica(d);}
function aplica(d){J.la=d.la;J.rd=d.rd;J.qb=d.qb?{i:d.qb[0],t:d.qb[1],n:d.qb[2]}:null;J.pk=d.pk||[];J.su=d.su;J.t=d.t;J.pc=d.pc;J.mel=d.ml;J.dec=d.dc;J.vidas=d.v;J.hz=d.hz;J.sap=d.sp;var tem={};d.p.forEach(function(a){var p=J.ps[a[0]]||(J.ps[a[0]]={id:a[0]});tem[a[0]]=1;p.p=a[1];p.nome=a[2];p.deco=a[3];p.bot=a[4];p.x=a[5];p.z=a[6];p.y=a[7];p.ang=a[8];p.fl=a[9];p.st=STS[a[10]];p.ep=a[11];p.hp=a[12];p.cx=a[13];p.mo=a[14];p.ovos=a[15];p.inv=a[16];p.bt=a[17];p.fo=a[18];p.so=a[19];p.pug=a[20];});for(var k in J.ps)if(!tem[k])delete J.ps[k];
  var m=J.mon,a=d.m;m.x=a[0];m.z=a[1];m.ang=a[2];m.st=MST[a[3]];m.t=a[4];m.hp=a[5];m.hm=a[6];m.mv=a[7];m.gol=a[8];m.f=a[9];J.moe=d.c.map(function(c){return c?[c[0],c[1],0]:[0,0,1];});J.ev=d.e;J.fase=d.f?'fim':'jogo';J.venceu=d.f===2?1:0;}
function minha(){return{n:++seq+Date.now(),g:J.gid,x:r2(eu.x),z:r2(eu.z),y:r2(eu.y),a:r2(eu.ang),c:r2(camY),k:eu.fl,ep:eu.ep,ac:acoes};}
function lerAmigo(de,d){var p=J&&J.ps[de];if(!p||d.g!==J.gid||p.bot)return;p.ouvi=performance.now();(Array.isArray(d.ac)?d.ac:[]).forEach(function(a){if(a[0]>p.av){p.av=a[0];if(a.slice(2).every(function(v){return typeof v==='number'&&isFinite(v);}))faz(p,a.slice(1));}});
  if(p.st!=='ok'||d.ep!==p.ep)return;var x=+d.x,z=+d.z;if(!isFinite(x)||!isFinite(z))return;p.x=lim(x,-50,50);p.z=lim(z,-50,50);if(p.p===RAT){p.x=lim(p.x,-4.6,4.6);p.z=lim(p.z,-6.3,-.3);}p.y=lim(+d.y||0,0,4);p.ang=+d.a||0;p.cy=+d.c||0;p.fl=d.k|0;}

/* ================= EU ANDANDO ================= */
var tec={},joy=null,olha=null,segura=0;
function empurra(p,r){var PS=son?son.lab.par:PAR;for(var i=0;i<PS.length;i++){var w=PS[i],cx=lim(p.x,w[0],w[2]),cz=lim(p.z,w[1],w[3]),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;if(d>1e-4){p.x=cx+dx/d*r;p.z=cz+dz/d*r;}else{var l=[p.x-w[0],w[2]-p.x,p.z-w[1],w[3]-p.z],k=l.indexOf(Math.min.apply(0,l));if(k===0)p.x=w[0]-r;if(k===1)p.x=w[2]+r;if(k===2)p.z=w[1]-r;if(k===3)p.z=w[3]+r;}}
  if(son)return;for(i=0;i<ARV.length;i++){var t=ARV[i],q=t.r+r;dx=p.x-t.x;dz=p.z-t.z;if(Math.abs(dx)<q&&Math.abs(dz)<q){d=Math.hypot(dx,dz);if(d<q&&d>0){p.x=t.x+dx/d*q;p.z=t.z+dz/d*q;}}}
  dx=p.x-LOJA.x;dz=p.z-LOJA.z;d=Math.hypot(dx,dz);if(d<2&&d>0){p.x=LOJA.x+dx/d*2;p.z=LOJA.z+dz/d*2;}d=Math.hypot(p.x,p.z);if(d>45){p.x*=45/d;p.z*=45/d;}}
function anda(dt){
  var p=J.ps[eu.id];if(!p)return;if(p.ep!==eu.ep){eu.ep=p.ep;eu.x=p.x;eu.z=p.z;eu.y=0;eu.vy=0;}
  var x=0,y=0,rato=meuP===RAT;if((p.st==='ok'||son&&son.fim==null)&&!sus&&!esp){x=(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0);y=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0);if(joy){x=joy.dx;y=-joy.dy;}}
  var l=Math.hypot(x,y),mv=l>.16;if(eu.can&&eu.fol>.3)eu.can=0;var cor=!rato&&(segura||tec.ShiftLeft||tec.ShiftRight)&&mv&&!eu.can;var te=J.mel[5];eu.fol=lim(eu.fol+(cor?-dt/(4.2+te*.8):dt/(mv?6:3.6)),0,1);if(eu.fol<=0)eu.can=1;eu.bt-=dt;eu.vel=0;
  if(mv){if(l>1){x/=l;y/=l;}var v=rato?3.2:(cor?5.7:3.7)*(1+te*.07)*(p.cx?.9:1);if(!rato&&joy&&!olha)camY-=x*dt*1.2*(y<0?-.3:1);var cy=rato?Math.PI:camY,dx=Math.sin(cy)*y-Math.cos(cy)*x,dz=Math.cos(cy)*y+Math.sin(cy)*x;eu.x+=dx*v*dt;eu.z+=dz*v*dt;eu.vel=v*Math.min(1,l);eu.ang+=giro(eu.ang,Math.atan2(dx,dz))*Math.min(1,dt*12);
    eu.ps=(eu.ps||0)+eu.vel*dt;if(eu.ps>1.5&&eu.y<.05){eu.ps=0;som.passo(rato?.1:cor?.3:.14);if(meuP===SAP&&!eu.pug&&eu.y<=.02)eu.vy=cor?3.4:2.4;}}
  else if(!rato&&eu.bt>0)eu.ang+=giro(eu.ang,camY)*Math.min(1,dt*15);
  if(rato){eu.x=lim(eu.x,-4.55,4.55);eu.z=lim(eu.z,-6.1,-.5);MEL.forEach(function(m){var d=dist(eu,m);if(d<.95&&d>0){eu.x=m.x+(eu.x-m.x)/d*.95;eu.z=m.z+(eu.z-m.z)/d*.95;}});}else empurra(eu,.38);
  eu.vy=(eu.vy||0)-(meuP===GAL&&eu.vy<0&&tec.Space?6:15)*dt;eu.y+=eu.vy*dt;if(eu.y<0){eu.y=0;eu.vy=0;}
  eu.fl=(mv?1:0)|(cor?2:0)|(eu.luz?4:0);if(modo!=='amigo'&&p.st==='ok'){p.x=eu.x;p.z=eu.z;p.y=eu.y;p.ang=eu.ang;p.cy=camY;p.fl=eu.fl;}
}
function bica(){if(!vivo()||meuP!==GAL||eu.bt>0)return;eu.bt=.52;som.chi('bandpass',1100,1.5,.16,.32,0,0,2600);eu.pug?au():som.tom('square',620,880,.07,.05);age(['bica',r2(eu.x),r2(eu.z),r2(mira())]);}
function au(){som.tom('sawtooth',300,170,.09,.16);som.tom('square',520,240,.08,.07);}
function mira(){var m=J.mon,a=rumo(eu,m);return dist(eu,m)<16&&Math.abs(giro(camY,a))<.3?a:camY;}
function ovo(){if(!vivo()||meuP!==GAL||eu.ot>J.t-.45)return;if((J.ps[eu.id].ovos|0)<1){diz('Sem ovos! A cesta fica na base');return;}eu.ot=J.t;eu.bt=.4;som.tom('sine',420,760,.13,.2);age(['ovo',r2(eu.x),r2(eu.z),r2(mira()),r2(lim(-camX+.16,-.2,.7))]);}
function pula(){if(vivo()&&meuP!==RAT&&eu.y<.05){eu.vy=meuP===SAP?7.4:6;som.tom('sine',meuP===SAP?180:300,meuP===SAP?420:520,.16,.16);if(meuP===SAP){eu.x+=Math.sin(eu.ang)*.2;eu.z+=Math.cos(eu.ang)*.2;}}}
function vivo(){return tela==='jogo'&&J&&J.fase==='jogo'&&!pausa&&!sus&&J.ps[eu.id]&&J.ps[eu.id].st==='ok';}
function oque(){if(!J||!eu||!J.ps[eu.id])return null;var p=J.ps[eu.id];if(meuP===GAL)return J.la&&!son&&p.st==='ok'&&J.su&&!(J.su[2]>0)&&Math.hypot(J.su[0]-eu.x,J.su[1]-eu.z)<2.6?{t:'Beber Suco da Força',a:['bebe']}:null;if(meuP===RAT){var b=null,m=1.75;MEL.forEach(function(q,i){var d=dist(q,eu);if(d<m){m=d;b=i;}});if(esp)return null;if(b!=null){var l=J.mel[b];return J.qb&&J.qb.i===b?{t:'Consertar! ('+(6-J.qb.n)+')',a:['conserta',b]}:l>2?{t:'Está no máximo!',n:1}:J.pc>=cu(l)?{t:'Melhorar ('+cu(l)+')',a:['mel',b]}:{t:'Faltam '+(cu(l)-J.pc),n:1};}if(Math.hypot(eu.x,eu.z+3)<1.6)return{t:'Mudar as cores',a:['dec']};return null;}
  if(meuP===SAP){if(dist(eu,LOJA)<4.6)return p.cx?{t:'Leve a caixa!',n:1}:p.mo>=5?{t:'Comprar caixa (5)',a:['compra']}:{t:'Faltam '+(5-p.mo)+' moedas',n:1};if(p.cx&&dist(eu,PORTINHA)<3)return{t:'Entregar para o rato',a:['entrega']};}return null;}
function acao(){if(!vivo())return;var o=oque();if(!o)return;if(o.n){som.passo(.3);return;}age(o.a);}
function luzF(){if(!vivo()||meuP!==RAT||J.hz>0)return;age(['luz']);}

/* ================= COMEÇO / TEMAS ================= */
var pausa=false,sus=null,semA=0,ten=0,aur=0;
function tema(p){
  var T=[null,{b:0x07090e,n:3,f:26,h:.23,c:0x8fa3c8,g:0x20241e,ch:0x3a423a,tr:0x211d1b,gr:0x222a22,l:.16},{b:0x4b3b78,n:13,f:56,h:.46,c:0xd9ccff,g:0xb08fae,ch:0x6f9a7c,tr:0x6a5268,gr:0x5b8a68,l:.22},{b:0x22344f,n:9,f:52,h:.62,c:0xa9c4ee,g:0x35473a,ch:0x5b8166,tr:0x57473f,gr:0x4c7a58,l:.4}][p];if(p===GAL&&J&&J.la&&J.ps)T={b:0x030407,n:2,f:18,h:.13,c:0x8092b8,g:0x181a17,ch:0x323832,tr:0x1c1816,gr:0x1b211b,l:.08};
  C.background.set(T.b);C.fog.color.set(T.b);C.fog.near=T.n;C.fog.far=T.f;ceu.intensity=T.h;ceu.color.set(T.c);ceu.groundColor.set(T.g);lua.intensity=T.l;mCh.color.set(T.ch);mTr.color.set(T.tr);mGr.color.set(T.gr);folhas.visible=p!==GAL;mFo.color.set(p===RAT?0x9a6fb5:0x3f7a68);
  quarto.visible=p===RAT;casaF.visible=p!==RAT;mon.visible=p!==RAT;fof.visible=p===RAT;nevoa.forEach(function(q){q.s.visible=true;q.s.material.opacity=p===GAL?.2:p===RAT?.12:.09;});parOlhos.forEach(function(o){o.g.visible=false;});foco.castShadow=p===GAL;lampB.intensity=p===RAT?.3:1.1;clarao.intensity=0;aur=0;}
function comeca(m){modo=m;meuId=m==='solo'||m==='mestre'?0:Sala.id;var p=J.ps[meuId];if(!p)return;meuP=p.p;esp=0;esT=0;espia=rnd(25,40);eu={id:meuId,x:p.x,z:p.z,y:0,ang:p.ang,vy:0,fol:1,bt:0,ep:0,luz:meuP===RAT?0:1,fl:0,pug:p.pug?1:0};evV=m==='amigo'?(J.ev.length?J.ev[J.ev.length-1][0]:0):0;acoes=[];acN=0;projs=[];voando=[];sus=null;ten=0;semA=8;limpaM();apag=0;apT=rnd(16,24);vT=rnd(12,18);vira2=0;arma=0;cyA=null;Pesadelo.veste(mon,fan());if(vul)Pesadelo.veste(vul,fan());avS=0;tema(meuP);camY=meuP===RAT?Math.PI:0;camX=.12;moveB(true);
  document.body.className=meuP===RAT?'rato':'';['aB','aO'].forEach(function(b){$(b).style.display=meuP===RAT?'none':'';});$('aB').textContent=meuP===SAP?'Pular':eu.pug?'Morder':'Bicar';$('aO').style.display=meuP===GAL?'':'none';$('aC').style.display=$('aL').style.display=$('alvo').style.display=meuP===RAT?'none':'';$('aH').style.display=meuP===RAT?'':'none';$('aV').style.display='none';$('aV').classList.remove('vendo');$('aH').classList.remove('vendo');$('aL').classList.add('on');mostra('jogo');acorda();if(m!=='solo'){Sala.fase='jogo';Sala.estado=m==='mestre'?foto:minha;}
  cartao(eu.pug?'Você é um pug':['',J.la?'Modo Laura':'Você é a galinha','Você é o rato','Você é um sapo'][meuP],eu.pug?['',(gal()===p?'Hoje o trabalho da galinha é seu':'Ajude a galinha')+': morda o monstro e jogue ovos nele. Cuidado, ele também pega você!','Ajude na base: pegue as pecinhas, melhore as máquinas e conserte as que enguiçarem!','Ajude com as caixas: pegue moedas, compre caixas na lojinha e leve para o rato.'][meuP]:['',J.la?'Duas vidas. A lanterna falha. E nem tudo o que você vê é ele.':'Ele está lá fora, no escuro. Só você tem coragem de enfrentar.','Aqui dentro ninguém pega você. Mas as máquinas enguiçam: corra para consertar, senão elas perdem estrelas!','Pegue moedas, compre caixas na lojinha e leve para o rato.'][meuP],meuP===RAT,function(){diz(['','Saia da base e ache ele','Pegue as pecinhas do chão e melhore as máquinas','Ache moedas na floresta'][meuP]);});}
var mapaM={};function limpaM(){if(son)sai();garrafa.visible=false;if(vul)vul.visible=false;for(var k in mapaM){C.remove(mapaM[k].g);}mapaM={};projs.forEach(function(o){C.remove(o.g);});projs=[];}
function decoDe(n){n=n%1000;return{cor:n/100|0,chap:(n/10|0)%10,ocu:n%10};}
function faBon(p){var g=p.pug?A.pug():p.p===GAL?A.galinha():p.p===RAT?A.rato(p.id%2&&p.av2):A.sapo(decoDe(p.deco));var v={g:g,p:p.p,pug:p.pug?1:0,d:p.deco,x:p.x,z:p.z,y:0,ang:p.ang,an:0,bt:0};C.add(g);if(p.nome&&!(eu&&p.id===eu.id&&tela==='jogo')){var t=A.placa(p.nome,'#fff',null,1.9);t.position.y=g.alt+.35;g.add(t);}var cx=new THREE.Mesh(new THREE.BoxGeometry(.62,.5,.5),A.mat('#d9a35a'));cx.position.set(0,1.75,0);cx.visible=false;var fi=new THREE.Mesh(new THREE.BoxGeometry(.64,.51,.12),A.mat('#ff7fbf'));cx.add(fi);g.add(cx);v.cx=cx;return v;}
function poseP(v,mv,cor,bic,t,dt){var p=v.g.p;v.an+=dt*(mv?(cor?15:10):2.2);var s=Math.sin(v.an),k=mv?1:0;v.bt=Math.max(0,v.bt-dt);if(bic&&v.bt<=0)v.bt=.3;
  if(v.pug){var no=v.y>.06,mo=v.bt>0?Math.sin(v.bt/.3*Math.PI):0;p.ae.rotation.x=no?-1:s*.75*k;p.ad.rotation.x=no?-1:-s*.75*k;p.pe.rotation.x=no?1:-s*.75*k;p.pd.rotation.x=no?1:s*.75*k;p.corpo.position.y=k?Math.abs(s)*.05:0;p.rabo.rotation.z=Math.sin(t*(k?16:8))*.35;p.cab.position.z=.36+mo*.34;p.cab.rotation.x=mo*.35;p.cab.rotation.z=k||mo?0:Math.sin(t*1.3)*.1;p.ling.scale.y=.1+Math.sin(t*9)*.02;}
  else if(v.p===GAL){p.pe.rotation.x=s*.8*k;p.pd.rotation.x=-s*.8*k;p.corpo.position.y=k?Math.abs(s)*.05:s*.012;var b=v.bt>0?Math.sin(v.bt/.3*Math.PI):0;p.cab.position.z=.36+b*.34;p.cab.position.y=1.38-b*.3;p.cab.rotation.x=b*.7+(k?Math.sin(v.an*2)*.09:0);p.ae.rotation.z=-(v.y>.1?1.1+s*.6:b*.7);p.ad.rotation.z=v.y>.1?1.1+s*.6:b*.7;}
  else if(v.p===RAT){p.pe.rotation.x=s*.7*k;p.pd.rotation.x=-s*.7*k;p.ae.rotation.x=-s*.7*k-(b=v.bt>0?1.6:0);p.ad.rotation.x=s*.7*k-b;p.corpo.position.y=k?Math.abs(s)*.05:0;p.cab.rotation.z=Math.sin(t*1.7)*.06;}
  else{var ar=v.y>.06;p.pe.rotation.x=p.pd.rotation.x=ar?1:0;p.corpo.scale.y=ar?1.1:1+s*.02;p.ae.rotation.x=p.ad.rotation.x=v.cx&&v.cx.visible?-2.9:ar?-.9:0;}}

/* ================= CORPO DO MONSTRO ================= */
var mv={x:0,z:-27,ang:0,an:0,q:0,b:0};
function moveB(ja){var m=J.mon;if(ja){mv.x=m.x;mv.z=m.z;mv.ang=m.ang;}}
function poseM(dt,t){
  var m=J.mon,p=mon.p,l=modo==='amigo'?1-Math.exp(-dt*(Sala.direto(0)?13:5)):1;if(Math.hypot(m.x-mv.x,m.z-mv.z)>6)l=1;mv.x+=(m.x-mv.x)*l;mv.z+=(m.z-mv.z)*l;mv.ang+=giro(mv.ang,m.ang)*l;
  var v=m.mv||0,f=m.f||1,crawl=(m.st==='ataca'&&f>1||m.st==='recua')&&!(m.gol>0)?1:0,ab=m.st==='grito'?1:m.st==='ataca'?.45+.2*Math.sin(t*9):m.st==='tonto'?.6:.06;mv.q+=(crawl-mv.q)*Math.min(1,dt*5);mv.b+=(ab-mv.b)*Math.min(1,dt*9);mv.an+=dt*(1.2+v*1.55);var s=Math.sin(mv.an),c=Math.cos(mv.an),q=mv.q,k=v>.2?1:0,to=m.st==='tonto'?1:0;
  mon.position.set(mv.x,0,mv.z);mon.rotation.y=mv.ang;p.quadril.position.y=1.75-q*.72-to*.8+Math.abs(s)*.06*k;p.quadril.rotation.x=q*.25;p.torso.rotation.x=.16+q*1.02+to*.7+(m.gol>0?.3:0);p.torso.rotation.z=s*.07*(1+q)+(m.st==='espreita'?.07*Math.sin(t*.6):0);p.pesc.rotation.x=-q*1-to*.2+.1;p.pesc.rotation.z=.05*Math.sin(t*1.1);
  /* a cabeça treme em soquinhos, como se estivesse quebrada */var tk=Math.floor(t*11),tq=(tk*7919%13)/13-.5;p.cab.rotation.z=(m.st==='espreita'?.5*Math.sin(t*.45):.18*Math.sin(t*2))+tq*(m.st==='grito'||m.st==='tonto'?.5:.07);p.cab.rotation.x=(m.st==='grito'?-.45:.08)+tq*.06;
  p.maxi.rotation.x=mv.b*.95;p.maxi.position.y=-.2-mv.b*.16;p.goela.scale.y=.1+mv.b*.2;p.goela.position.y=-.23-mv.b*.12;
  var at=m.gol>0?1-m.gol/.55:0;[[p.be,-1],[p.bd,1]].forEach(function(b){var z=b[1]*s;b[0].rotation.x=q?-1.25+z*.75:m.gol>0?-2.7+at*1.2:m.st==='grito'?-.5:m.st==='ataca'?-1.25+z*.12:z*.4*k-.08;b[0].rotation.z=b[1]*(m.st==='grito'?1.15:m.gol>0?.35:.1);b[0].f.rotation.x=q?-.25-Math.max(0,z)*.5:m.st==='ataca'?-.55:-.16;});
  [[p.pe,1],[p.pd,-1]].forEach(function(b){var z=b[1]*s;b[0].rotation.x=z*.65*k-q*.9-to*1.3;b[0].f.rotation.x=.12+Math.max(0,-z)*.8*k+q*1.1+to*1.7;});
  if(meuP===RAT){var g=fof.p,u=t*3;fof.position.set(mv.x,Math.abs(Math.sin(u*(k?1.5:.7)))*(k?.35:.1),mv.z);fof.rotation.y=mv.ang;if(espiando()){var eu_=lim(-espia*1.6,0,1)*lim((espia+4.2)*1.6,0,1);fof.position.set(esT,-1.7+eu_*1.9,-7.75);fof.rotation.y=Math.sin(t*1.1)*.28;}g.ae.rotation.z=-.4-Math.abs(Math.sin(u))*(m.st==='grito'?2:.7);g.ad.rotation.z=.4+Math.abs(Math.sin(u+1))*(m.st==='grito'?2:.7);g.corpo.rotation.z=to?Math.sin(u*2)*.2:Math.sin(u)*.05;}
}

/* ================= CICLO ================= */
var ult=0,envT=0,media=.016,lentos=0;
function quadro(t){
  requestAnimationFrame(quadro);var br=(t-ult)/1000,dt=Math.min(.05,br||0),s=t/1000;ult=t;if(document.hidden)return;
  if(tela==='jogo'&&J&&eu){
    if(!pausa&&br<.3){media+=(br-media)*.03;if(media>.036&&(lentos+=dt)>2.5){lentos=0;media=.02;if(foco.castShadow)foco.castShadow=false;else if(PR>.8){PR*=.8;mede();}}}
    if(J.fase==='jogo'){if(!pausa)anda(dt);if(modo!=='amigo'&&!(modo==='solo'&&pausa)){monstro(dt);regras(dt);for(var k in J.ps){var p=J.ps[k];if(modo==='mestre'&&p.id!==0&&!p.bot&&t-p.ouvi>12000)vira(p);}}}
    if(modo!=='solo'){envT-=dt;if(envT<=0){envT=.06;Sala.envia(modo==='mestre'?foto():minha());}}
    eventos();mundoV(dt,s);sonha(dt,s);if(son)pesadelo(dt,s);else if(meuP===GAL)medo(dt,s);else if(meuP===RAT)fofura(dt);else meio(dt);camera(dt,s);hud();if(J.fase==='fim'&&!sus){aur+=dt;fimCena(dt,s);if(aur>(J.venceu?6.5:1.2))acaba();}}
  else if(tela==='menu'||tela==='espera'||tela==='fant')vitrine(dt,s);
  if(tela!=='fim')R.render(C,cam);
}
function vira(p){diz((p.nome||'Um amigo')+' saiu');if(p.p===SAP||Object.keys(J.ps).filter(function(k){return J.ps[k].p===p.p;}).length>1){delete J.ps[p.id];if(!Object.keys(J.ps).some(function(k){return J.ps[k].p===SAP;}))J.sap=false;return;}p.bot=1;p.pug=0;if(J.rd&&!temRato()){J.rd=0;J.qb=null;J.pk=[];}p.nome='Robô';p.st='ok';p.ep++;p.so=0;if(p.p===GAL){p.x=0;p.z=-11;if(J.la){J.la=0;J.su=null;J.mon.hp*=.7;J.mon.hm*=.7;}}else{p.x=0;p.z=-2.4;}}
function mundoV(dt,t){
  for(var k in J.ps){var p=J.ps[k],v=mapaM[k];if(v&&(v.p!==p.p||v.d!==p.deco||v.pug!==(p.pug?1:0))){C.remove(v.g);v=null;}if(!v){v=mapaM[k]=faBon(p);}var me=+k===eu.id;
    if(me){v.x=eu.x;v.z=eu.z;v.y=eu.y;v.ang=eu.ang;}else{var l=modo!=='amigo'&&p.bot?1:1-Math.exp(-dt*(modo==='solo'||Sala.direto(modo==='mestre'?+k:0)?13:5));if(dist(v,p)>5)l=1;v.x+=(p.x-v.x)*l;v.z+=(p.z-v.z)*l;v.y+=(p.y-v.y)*l;v.ang+=giro(v.ang,p.ang)*l;}
    v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.ang;v.g.rotation.x=p.st==='ok'||me&&son?0:p.st==='sonho'?-1.45:-1.2;v.cx.visible=!!p.cx;v.cx.position.y=v.pug?1.14:v.g.alt+.15;v.cx.position.z=v.pug?-.22:0;poseP(v,(me?eu.fl:p.fl)&1,(me?eu.fl:p.fl)&2,me?eu.bt>.25:p.bt>0,t+k*.7,dt);
    /* o rato não aparece para quem está fora, e quem está fora passa pela janela */v.g.visible=me?(meuP===RAT||cam.di>1):p.p!==RAT||meuP===RAT;if(p.p===RAT&&meuP!==RAT)v.g.visible=false;}
  for(k in mapaM)if(!J.ps[k]){C.remove(mapaM[k].g);delete mapaM[k];}
  poseM(dt,t);J.moe.forEach(function(c,i){var g=moedas3[i];g.visible=!(c[2]>0)&&meuP!==GAL;if(g.visible){g.position.set(c[0],.7+Math.sin(t*3+i)*.1,c[1]);g.rotation.y=t*2.4;}});
  projs=projs.filter(function(o){if(o.s){o.t+=dt;o.g.scale.setScalar(1+o.t*5);if(o.t>.3){C.remove(o.g);return false;}return true;}ovoVoa(o,dt);o.g.position.set(o.x,o.y,o.z);o.g.rotation.x+=dt*9;if(o.y<0||Math.hypot(o.x-mv.x,o.z-mv.z)<1.1&&o.y<4){o.s=1;o.t=0;som.gosma(.3,lado(o));}if(o.t>3&&!o.s){C.remove(o.g);return false;}return true;});
  pecas3.forEach(function(g,i){var q=J.pk&&J.pk[i];g.visible=!!q&&meuP===RAT&&!esp&&(q[2]>2.2||Math.sin(t*18)>-.3);if(g.visible){g.position.set(q[0],.42+Math.sin(t*4+i)*.08,q[1]);g.rotation.y=t*2.6;}});
  MEL.forEach(function(m,i){var qb=!!J.qb&&J.qb.i===i;esta[i].al.visible=qb;if(qb){esta[i].al.scale.setScalar(1.5);esta[i].al.position.y=2.75+Math.sin(t*12)*.06;esta[i].fu.forEach(function(f,n){var u=(t*.8+n/3)%1;f.position.set(Math.sin(n*2+t)*.14,.9+u*1.1,0);f.scale.setScalar(.1+u*.16);});}var l=J.mel[i],e=esta[i];e.o.scale.setScalar(.8+l*.17);e.es.forEach(function(q,k){q.material=A.luz(k<l?'#ffc21a':'#cbb8d6');});e.g.rotation.z=qb&&!calmo?Math.sin(t*34)*.035:0;var pode=!qb&&l<3&&J.pc>=cu(l);e.o.position.y=.68+(pode?Math.abs(Math.sin(t*4+i))*.16:0);e.o.rotation.y=pode?t*1.2:0;});mPar.color.set(PAREDE[J.dec||0]);mTap.color.set(TAPETE[((J.dec||0)*2)%5]);
  base.loja.vaga.position.y=1.55+Math.sin(t*2)*.1;var rl=[9,14,19,25][J.mel[3]];lampB.position.set(0,5.4,7.6);lampB.distance=meuP===RAT?8:rl+4;lampL.position.set(LOJA.x,2.6,LOJA.z);
  nevoa.forEach(function(q,i){q.a+=dt*.05*(i%2?1:-1);q.s.position.set(eu.x+Math.cos(q.a)*q.r,1+.5*Math.sin(t*.4+i),eu.z+Math.sin(q.a)*q.r);});if(clarao.intensity>0)clarao.intensity=Math.max(0,clarao.intensity-dt*3);
}
function lado(o){var a=rumo(eu,o),cy=meuP===RAT?Math.PI:camY;return lim(-Math.sin(a-cy),-1,1);}
function perna(d){return lim(1-d/26,.002,1);}
function voz(d,g){var v=perna(d),p=lado(mv);som.tom('sawtooth',g?210:62,g?68:38,g?1.3:.9,v*(g?.45:.2),p);som.tom('sawtooth',g?223:66,g?61:35,g?1.3:.9,v*(g?.4:.15),p,.04);som.chi('bandpass',g?1500:500,3,g?1.4:.9,v*(g?.9:.35),p,0,g?380:240);if(g)som.tom('square',1250,300,1,v*.12,p,.1);}
function estalo(d){for(var i=0;i<4+Math.random()*4;i++)som.chi('highpass',rnd(1600,3400),6,.03,.55*perna(d),lado(mv),i*rnd(.05,.11));}
function eventos(){J.ev.forEach(function(e){if(e[0]<=evV)return;evV=e[0];if(son&&!/^(acordou|venceu|perdeu)$/.test(e[1]))return;var p=J.ps[e[2]],me=e[2]===eu.id,nm=p&&(p.nome&&p.nome!=='Robô'?p.nome:p.p===GAL?'A galinha':p.p===RAT?'O rato':'O sapo'),R2=meuP===RAT,d=dist(eu,mv);
  switch(e[1]){
  case'ovo':var a=Math.floor(e[5]/1000)/100,pi=(((e[5]%1000)+1000)%1000)/100-1;if(e[5]<0)a=Math.floor(e[5]/1000)/100;var o=lanca(e[3],1.2,e[4],a,pi);o.g=A.grupo(C);A.esf(o.g,'#fff6e0',.13,.17,.13,0,0,0);projs.push(o);break;
  case'acerto':if(R2)som.tom('triangle',700,900,.08,.05);else{som.gosma(.5*perna(d),lado(mv));if(e[3]&&me)som.racha();}break;
  case'grito':if(!R2){voz(meuP===SAP?d+9:d,1);if(me&&meuP===GAL){diz('ELE TE ACHOU',1);vibra([80,40,160]);}else if(me)diz('Corre, sapo!',1);}break;
  case'some':if(me&&!R2){estalo(6);pisca=.7;}break;
  case'bebe':if(me){som.solta();diz('FORÇA TOTAL! Bica ele!');}else if(R2)diz('A galinha tomou um suquinho!');else diz(nm+' ficou superforte!');break;
  case'dorme':if(!me)diz(R2?'A galinha tirou uma soneca':nm+' caiu no sono! Está presa num pesadelo');break;
  case'acordou':if(me){if(son)sai();if(e[3]){som.solta();diz('Você acordou MUITO forte!');}else{som.pancada(.7);dor=1;diz('Foi só um sonho… mas doeu',1);}}else diz(nm+' acordou!');break;
  case'desvia':if(!R2)som.chi('bandpass',1300,1,.28,.5*perna(d),lado(mv),0,300);if(me)diz('Ele desviou!',1);break;case'braco':if(!R2)som.chi('bandpass',700,2,.35,.4*perna(d),lado(mv),.1,1800);break;
  case'bate':if(R2)som.tom('triangle',330,300,.1,.04);else{var b=Math.hypot(eu.x-e[3],eu.z-e[4]);som.pancada(.9*lim(1.2-b/24,.15,1),lado({x:e[3],z:e[4]}));if(meuP===GAL&&Math.random()<.5)som.arranha(.3,lado({x:e[3],z:e[4]}));}break;
  case'tonto':if(R2){som.solta();diz('O monstrinho ficou tontinho!');}else{som.range(.6,lado(mv));diz(meuP===GAL?'Ele está tonto! AGORA!':'O monstro ficou tonto!');}break;
  case'fase':if(R2)diz(e[2]===2?'A galinha está indo muito bem!':'Falta pouquinho!');else{voz(3,1);diz(e[2]===2?'Ele está com raiva':'NÃO TEM MAIS VOLTA',1);pisca=1.6;if(meuP===GAL&&e[2]===3){C.fog.far=J.la?15:20;C.fog.color.set(0x140507);C.background.set(0x140507);}}break;
  case'dano':if(me){dor=1;vibra(150);som.pancada(.8);for(var i=0;i<8;i++){eu.x+=Math.sin(e[3])*.28;eu.z+=Math.cos(e[3])*.28;empurra(eu,.38);}}else if(R2)som.tom('triangle',420,300,.15,.06);break;
  case'pego':if(me){susto();}else diz(R2?(ajudante(p)?nm:'A galinha')+' voltou para descansar um pouquinho':nm+' foi pega!',!R2);break;
  case'pegoS':if(me){dor=1;pisca=1;som.viu();vibra(200);diz('Ele te assustou! Você pulou de volta para a base',1);}else if(!R2)diz(nm+' levou um susto!');break;
  case'mel':som.solta();diz((me?'':nm+' melhorou: ')+MEL[e[3]].n+' '+'★'.repeat(e[4])+(me?' '+MEL[e[3]].d:''));break;
  case'enguica':if(R2){diz((esp?'Volte! ':'')+MEL[e[3]].n+' enguiçou! Conserta!');som.range(.35,0);som.tom('square',520,390,.18,.14);som.tom('square',520,390,.18,.14,0,.25);vibra([60,50,60]);treL=1;}break;
  case'bate1':if(me){som.pancada(.35);som.chi('highpass',2400,2,.05,.35);}break;
  case'consertou':if(R2){som.solta();diz((me?'':nm+': ')+'Consertado!');}break;
  case'quebrou':if(R2){som.racha();som.tom('triangle',330,120,.5,.2);diz(MEL[e[3]].n+' perdeu uma estrela!');}break;
  case'peca':if(me)som.tom('triangle',780,1240,.12,.16);break;
  case'maximo':if(R2){som.ganhou();diz('TUDO NO MÁXIMO! Agora dá para ver a galinha!');}else diz('O rato deixou a base no máximo!');break;
  case'dec':if(R2)som.queijo();break;case'luz':clarao.position.set(0,7,-3);clarao.intensity=R2?.8:3;som.tom('triangle',520,1040,.5,.2);if(!me)diz('LUZ FORTE!');break;
  case'moeda':if(me)som.tom('triangle',880,1320,.12,.16);break;case'compra':if(me){som.queijo();diz('Leve a caixa para a portinha do rato!');}break;
  case'entrega':som.solta();diz(me?'Entregue! O rato ganhou 5 pecinhas':R2?nm+' trouxe um presente! +5 pecinhas':nm+' entregou uma caixa');break;
  case'cura':if(me)som.tom('triangle',520,660,.15,.12);break;case'maisovo':if(me)som.tom('sine',500,620,.08,.1);break;
  case'venceu':aur=0;if(R2){som.ganhou();diz('A GALINHA CONSEGUIU!');}else{voz(2,1);setTimeout(function(){som.ganhou();},2600);}break;case'perdeu':aur=0;break;}});}
/* ---- a visão da galinha ---- */
var pisca=0,dor=0,cor=0,mus=0,musI=0,passo=0,FALA=['…có… có… có…','…eu sei imitar você…','…não olha para trás…','…o rato não vai te salvar…','…chega mais perto da árvore…','…eu sou mais alto que a cerca…','…quantos olhos você contou?…'];
function medo(dt,t){
  var m=J.mon,d=dist(eu,mv),ca=m.st==='ataca'||m.st==='grito',b=dentro(eu),f=m.f||1;ten+=((b?.12:ca?lim(1.25-d/20,.35,1):lim(1-(d-3)/18,0,.65))-ten)*Math.min(1,dt*2.4);som.clima((b?.12:.27)+.2*ten,ten);cor-=dt;if(cor<=0){cor=1.15-.8*ten;if(ten>.18)som.coracao(.12+.5*ten);}
  if(ca&&!b&&d<24){mus-=dt;if(mus<=0){mus=.165;som.nota([73.4,73.4,77.8,73.4,87.3,73.4,69.3,103.8][musI++%8]);}}passo-=dt*(m.mv||0);if(passo<=0&&m.mv>.3){passo=m.st==='ataca'?1.25:1;if(d<20)som.patada(.55*perna(d),lado(mv));}
  if(J.la)laura(dt,t,d,b,ca);
  if(pisca>0)pisca-=dt;semA-=dt;if(semA<=0&&!ca&&J.fase==='jogo'){semA=(rnd(5,11)-f)*(J.la?.75:1);var r=Math.random(),l=Math.random()<.5?-1:1;
    if(r<.2)estalo(b?14:7);else if(r<.36){diz(sorte(FALA),1);som.range(.35,l);voz(b?20:12);}else if(r<.5&&!b){/* passos atrás de você */for(var i=0;i<5;i++)som.chi('lowpass',340,1,.1,.3,l*.6,i*.33);}else if(r<.62){pisca=1.2;som.range(.5,l*.7);}
    else if(r<.72){/* imita a galinha */[0,.17,.34,.62].forEach(function(a,i){som.tom('sawtooth',i===3?330:260,i===3?190:230,i===3?.4:.09,.13,l*.8,a);});}else if(r<.84)som.pancada(.7,l);else som.arranha(.32,l*.9);
    if(!b)parOlhos.forEach(function(o){if(o.t>0||Math.random()<.45)return;for(var i=0;i<8;i++){var q=sorte(ARV),e=dist(q,eu);if(e>6&&e<15){o.t=rnd(2,5);var a=rumo(q,eu);o.g.position.set(q.x+Math.sin(a)*(q.r+.2),rnd(.5,3.2),q.z+Math.cos(a)*(q.r+.2));o.g.rotation.y=a;break;}}});}
  parOlhos.forEach(function(o){if(o.t>0){o.t-=dt;var perto=Math.hypot(o.g.position.x-eu.x,o.g.position.z-eu.z)<4.4;if(perto)o.t=0;o.g.visible=o.t>0&&(o.t*1.7)%1.9>.12;}else o.g.visible=false;});
}
/* ---- Modo Laura: lanterna que falha e vultos que não são ele ---- */
var vul=null,vT=9,vv=0,vt=0,vo=0,apag=0,apT=20,vira2=0,arma=0,cyA=null;
function laura(dt,t,d,b,ca){
  if(apag>0){apag-=dt;if(apag<=0){pisca=.5;som.passo(.4);}}else if(!b&&eu.luz&&(apT-=dt)<=0){apT=rnd(18,30);apag=rnd(1.8,3.2);som.chi('highpass',2600,3,.08,.4);diz('A lanterna falhou!',1);if(d<18)estalo(5);}
  if(!vul){vul=A.comprido();Pesadelo.veste(vul,fan());vul.visible=false;C.add(vul);var q=vul.p;q.quadril.position.y=1.75;q.torso.rotation.x=.16;q.pesc.rotation.x=.1;q.maxi.rotation.x=.1;}
  if(cyA!=null)vira2=vira2*Math.exp(-dt*1.6)+(camY-cyA);cyA=camY;var p=vul.p;
  if(vul.visible){vv+=dt;var g=vul.position,e=Math.hypot(g.x-eu.x,g.z-eu.z);p.cab.rotation.z=(vt?.25:.45)+Math.sin(t*(vt?40:.8))*(vt&&!calmo?.12:.06);
    if(vt?vv>.5:b||e<5||vv>14||(vo+=Math.abs(giro(camY,rumo(eu,g)))<.35?dt:0)>1.1){vul.visible=false;susL.intensity=0;pisca=.5;if(!vt)estalo(6);vT=rnd(13,24);}return;}
  if(b||sus||J.fase!=='jogo')return;vT-=dt;if(vT>0)return;
  if(!arma)arma=Math.random()<.5?1:2;if(arma===1){if(ca)return;
    for(var i=0;i<12;i++){var a=camY+rnd(-.8,.8),r=rnd(9,13),x=eu.x+Math.sin(a)*r,z=eu.z+Math.cos(a)*r;if(Math.abs(x)<SX+2&&Math.abs(z)<SZ+2||Math.hypot(x-LOJA.x,z-LOJA.z)<4||Math.hypot(x-mv.x,z-mv.z)<5)continue;poeV(x,z,0);return;}}
  else if(Math.abs(vira2)>1.5&&d>5){/* virou depressa? ele está bem ali */x=eu.x+Math.sin(camY)*2.5;z=eu.z+Math.cos(camY)*2.5;if(parede(x,z,1))return;poeV(x,z,1);som.viu();som.chi('bandpass',1900,1.2,.5,.6,0,0,500);vibra(120);}
}
function poeV(x,z,k){arma=0;vt=k;vv=vo=0;vul.position.set(x,k?-.75:0,z);vul.rotation.y=Math.atan2(eu.x-x,eu.z-z);var p=vul.p;p.maxi.rotation.x=k?.95:.1;p.maxi.position.y=k?-.36:-.2;p.goela.scale.y=k?.3:.1;p.goela.position.y=k?-.35:-.23;[p.be,p.bd].forEach(function(b,i){b.rotation.x=k?-1.5:0;b.rotation.z=(i?1:-1)*(k?.5:.08);});vul.visible=true;if(k){susL.position.set(x+(eu.x-x)*.4,2.2,z+(eu.z-z)*.4);susL.intensity=1.8;}}
function meio(dt){var m=J.mon,d=dist(eu,mv),b=dentro(eu)||dist(eu,LOJA)<5,p=(m.st==='ataca'&&m.alvo===eu.id||d<9)&&!b;ten+=((p?lim(1-d/16,.2,.7):0)-ten)*Math.min(1,dt*2);som.clima(.09+.13*ten,ten*.6);cor-=dt;if(cor<=0){cor=1.1-.5*ten;if(ten>.25)som.coracao(.25*ten);}passo-=dt*(m.mv||0);if(passo<=0&&m.mv>.3){passo=1.1;if(d<16)som.patada(.3*perna(d),lado(mv));}if(pisca>0)pisca-=dt;semA-=dt;if(semA<=0){semA=rnd(12,22);if(d<20)estalo(d+8);else som.range(.16,rnd(-1,1));}}
var mel=0,mel2=0,esp=0,esT=0,espia=30,treL=0,pecas3=[];
(function(){for(var i=0;i<3;i++){var g=A.grupo(C);A.peca(g,A.GE,A.luz('#ffd23f'),.2,.2,.09,0,0,0);for(var k=0;k<6;k++)A.peca(g,A.GE,A.luz('#ffb52e'),.075,.075,.06,Math.cos(k*1.047)*.22,Math.sin(k*1.047)*.22,0);A.peca(g,A.GE,A.luz('#7a4a12'),.07,.07,.1,0,0,0);g.visible=false;pecas3.push(g);}
  esta.forEach(function(e){var g=e.al=A.grupo(e.g,0,1.5,.1);e.fu=[0,1,2].map(function(){var m=new THREE.Mesh(A.GE,new THREE.MeshBasicMaterial({color:0x4a4258,transparent:true,opacity:.55}));e.g.add(m);return m;});A.peca(g,A.GE,A.luz('#ff3b2e'),.09,.26,.09,0,.14,0);A.peca(g,A.GE,A.luz('#ff3b2e'),.09,.09,.09,0,-.24,0);g.visible=false;Object.defineProperty(g,'visible',{get:function(){return this._v;},set:function(v){this._v=v;e.fu.forEach(function(f){f.visible=v;});}});g.visible=false;});
  /* o monstrinho continua fofo, mas agora com dentinhos e olheiras */[-.11,.11].forEach(function(x){A.cone(fof.p.corpo,'#ffffff',.045,.15,x,.96,.9,Math.PI);});[-.3,.3].forEach(function(x){A.esf(fof.p.corpo,'#7d55b8',.27,.1,.05,x,1.08,.72);});})();
function espiando(){return espia<0&&meuP===RAT&&!esp;}
function fofura(dt){som.clima(.05,.1);if(treL>0)treL-=dt;
  /* de vez em quando ele espia pela janela (e não vê nada) */espia-=dt;if(espia<0&&espia+dt>=0){if(J.mon.st==='tonto'||J.fase!=='jogo'){espia=8;}else{esT=sorte([-1.6,1.6]);som.arranha(.14,esT>0?.5:-.5);som.tom('triangle',196,185,.7,.1);diz('Ele está espiando… mas não vê você.');}}if(espia<-4.2)espia=rnd(34,55);
  mel-=dt;if(mel<=0){mel=J.qb?.2:.31;var n=[440,523,659,523,698,659,523,494,440,494,523,659,622,523,494,0][mel2%16],b=[220,0,330,0,294,0,349,0,220,0,330,0,330,0,415,0][mel2%16];mel2++;if(n)som.tom('triangle',n,n,.24,.05);if(b)som.tom('sine',b/2,b/2,.3,.07);}}
/* ---- Suco da Força, sono e pesadelo ---- */
var son=null,ins=null,avS=0;function fan(){return J&&J.la?J.la-1:0;}
var garrafa=A.grupo(C);(function(){var g=garrafa.b=A.grupo(garrafa,0,.9,0);A.peca(g,A.GC,A.luz('#ff5fd0'),.2,.42,.2,0,0,0);A.peca(g,A.GE,A.luz('#ff5fd0'),.2,.13,.2,0,.21,0);A.cil(g,'#ffffff',.075,.2,0,.38,0);A.cil(g,'#ffd23f',.1,.08,0,.5,0);A.cil(g,'#ffffff',.206,.17,0,-.02,0);var r=A.placa('FORÇA','#ff8ae0',null,1.5);r.position.set(0,.85,0);g.add(r);var t=A.anel(garrafa,'#5d4029',.4,.1,0,.1,0);t.rotation.x=Math.PI/2;garrafa.visible=false;})();
function sonha(dt,t){
  var su=J.la&&J.su,p=J.ps[eu.id];garrafa.visible=!!su&&!(su[2]>0)&&meuP!==RAT&&!son;if(garrafa.visible){garrafa.position.set(su[0],0,su[1]);garrafa.b.rotation.y=t*1.5;garrafa.b.position.y=.9+Math.sin(t*2.4)*.1;}
  if(meuP!==GAL)return;if(garrafa.visible&&!avS&&J.t>22&&!dentro(eu)){avS=1;diz('Tem alguma coisa brilhando na floresta…');}
  if(!son)$('sono').style.opacity=p.so>0?lim((5-p.so)/5,0,1)*(.75+.25*Math.sin(t*3)):0;
  if(p.st==='sonho'&&!son&&J.fase==='jogo')entra(t);else if(son&&p.st!=='sonho')sai();}
function entra(t){var l=Pesadelo.labirinto();son={lab:l,t:0,tq:0,ro:0,al:null,pego:null,fim:null,fala:5};C.add(l.g);if(!ins){ins=Pesadelo.insonia();C.add(ins);}ins.visible=true;ins.position.set(l.ela.x,0,l.ela.z);ins.scale.setScalar(1);
  eu.x=l.ini.x;eu.z=l.ini.z;eu.y=0;eu.vy=0;eu.fol=1;eu.can=0;eu.luz=1;$('aL').classList.add('on');pisca=0;apag=0;dor=0;if(vul)vul.visible=false;susL.intensity=0;cam.di=null;parOlhos.forEach(function(o){o.t=0;o.g.visible=false;});
  var ab=l.ab;camY=ab[Pesadelo.chave(0,1)]?Math.PI/2:0;camX=.12;eu.ang=camY;eu.x+=Math.sin(camY)*1.1;eu.z+=Math.cos(camY)*1.1;C.background.set(0x120a2a);C.fog.color.set(0x120a2a);C.fog.near=3;C.fog.far=24;ceu.color.set(0xb9a4ff);ceu.intensity=.36;lua.intensity=.1;nevoa.forEach(function(q){q.s.material.color.set(0x7a5fd0);});
  document.body.className='sonho';som.range(.6,0);diz('Você dormiu! Siga o tic-tac e ache o despertador',1);}
function sai(){if(!son)return;C.remove(son.lab.g);son.lab.g.traverse(function(o){if(o.isInstancedMesh)o.geometry.dispose();});son=null;if(ins)ins.visible=false;$('sono').style.opacity=0;$('preto').style.opacity=0;susL.intensity=0;cam.di=null;mv.x=J?J.mon.x:0;mv.z=J?J.mon.z:0;nevoa.forEach(function(q){q.s.material.color.set(0x56627a);});if(document.body.className==='sonho')document.body.className='';$('hud').classList.toggle('on',tela==='jogo');if(tela==='jogo'&&J){tema(GAL);if(J.mon.f===3){C.fog.far=15;C.fog.color.set(0x140507);C.background.set(0x140507);}
  var p=J.ps[eu.id];if(p&&p.st==='ok'){eu.ep=p.ep;eu.x=p.x;eu.z=p.z;eu.y=0;eu.vy=0;camY=0;}}}
var CANT=['…não acorda…','…só mais um pouquinho…','…eu nunca fecho os olhos…','…o relógio está mentindo…','…estou atrás da porta…'];
function pesadelo(dt,t){
  var S=son,l=S.lab,g=ins.position,p=ins.p,d=Math.hypot(g.x-eu.x,g.z-eu.z),r=l.relogio,dr=Math.hypot(r.x-eu.x,r.z-eu.z);S.t+=dt;ten+=(lim(1.15-d/15,.15,1)-ten)*Math.min(1,dt*2.4);som.clima(.2+.2*ten,ten*.7);if(pisca>0)pisca-=dt;
  l.voa.forEach(function(o,i){o.position.y=2.6+Math.sin(t*.9+i)*.25;o.rotation.y+=dt*.3;});l.rel.position.y=1.25+Math.sin(t*3)*.06;l.rel.rotation.z=Math.sin(t*22)*(dr<8?.12:.04);
  if(S.fim==null){S.tq-=dt;if(S.tq<=0){S.tq=.5;S.k=!S.k;var v=lim(1.1-dr/30,.1,1);som.tom('square',S.k?1900:1350,S.k?1700:1200,.035,.22*v,lado(r));}
    cor-=dt;if(cor<=0){cor=1.1-.75*ten;if(ten>.25)som.coracao(.1+.5*ten);}S.fala-=dt;if(S.fala<=0){S.fala=rnd(6,11);diz(sorte(CANT),1);som.caixinha(Math.random()*16|0);som.caixinha(Math.random()*16|0);som.range(.25,lado(g));}
    if(d<11){mus-=dt;if(mus<=0){mus=.2;som.nota([98,92.5,87.3,92.5][musI++%4]);}}
    /* ela procura o caminho pelo labirinto */
    if(S.t>3){var a=Pesadelo.cacada(S,l,g,eu,S.t,dt);ins.rotation.y+=giro(ins.rotation.y,d<6?Math.atan2(eu.x-g.x,eu.z-g.z):a)*Math.min(1,dt*6);}
    if(d<1.25){S.pego=0;S.fim=1;solta();$('hud').classList.remove('on');$('msg').className='';som.grito();som.risada();vibra([400,60,400]);}
    else if(dr<1.35){S.fim=1;som.porta();vibra([80,60,80,60,80]);$('sono').style.opacity=0;S.ok=1;age(['acorda',1]);}
  }else if(S.pego==null&&(S.re=(S.re||0)+dt)>1.5){S.re=0;age(['acorda',S.ok?1:0]);}
  g.y=.12+Math.sin(t*1.8)*.1;p.cab.rotation.z=Math.sin(t*.9)*.28;p.tr.forEach(function(o,i){o.rotation.x=-.05+Math.sin(t*2.2+i*1.3)*.1;});p.br.forEach(function(b,i){b.rotation.x=Math.sin(t*2+i*2)*.16+(d<5?-.25:.3);});p.boca.scale.set(.12+.1*ten,.05+.13*ten,.06);
}
function cenaI(dt,t){var S=son,u=S.pego+=dt,p=ins.p,g=ins.position,h=new THREE.Vector3(),a=ins.rotation.y;p.boca.scale.set(lim(.12+u*1.6,0,.34),lim(.05+u*2,0,.27),.08);p.cab.rotation.z=calmo?0:Math.sin(u*34)*.13;p.cab.getWorldPosition(h);var tr=calmo?0:.04*Math.max(0,1.6-u),k=2-lim(u/.18,0,1)*.65-u*.06;var v=mapaM[eu.id];if(v)v.g.visible=false;
  cam.position.set(h.x+Math.sin(a)*k+rnd(-tr,tr),h.y-.05+rnd(-tr,tr),h.z+Math.cos(a)*k+rnd(-tr,tr));cam.lookAt(h.x,h.y-.05,h.z);foco.intensity=0;susL.position.set(h.x+Math.sin(a)*1.1,h.y-.7,h.z+Math.cos(a)*1.1);susL.intensity=1.5;perto.position.copy(cam.position);perto.intensity=.6;$('preto').style.opacity=u>1.6?lim((u-1.6)*2.5,0,1):0;if(u>2.1){S.pego=null;S.re=0;age(['acorda',0]);cam.position.y=60;}}
/* ---- susto grande: a câmera fica cara a cara com ele ---- */
function susto(){sus={t:0};if(vul)vul.visible=false;solta();som.grito();voz(0,1);vibra([400,60,400]);$('hud').classList.remove('on');$('msg').className='';}
function cenaS(dt,t){sus.t+=dt;var u=sus.t,p=mon.p;mon.visible=true;var a=mv.ang;mon.position.set(eu.x,0,eu.z);mon.rotation.y=a;mv.q=0;p.quadril.position.y=1.75;p.quadril.rotation.x=0;p.torso.rotation.set(.15,0,0);p.pesc.rotation.set(.1,0,0);p.cab.rotation.set(-.1,0,Math.sin(u*31)*.16*(calmo?0:1));p.maxi.rotation.x=lim(u*7,0,1.05);p.maxi.position.y=-.2-lim(u*3,0,.22);p.goela.scale.y=.32;p.goela.position.y=-.36;mon.updateMatrixWorld(true);
  var h=new THREE.Vector3();p.cab.getWorldPosition(h);var tr=calmo?0:.045*Math.max(0,1.7-u),k=1.55-lim(u/.16,0,1)*.62-u*.05;cam.position.set(h.x+Math.sin(a)*k+rnd(-tr,tr),h.y-.1+rnd(-tr,tr),h.z+Math.cos(a)*k+rnd(-tr,tr));cam.lookAt(h.x,h.y-.08,h.z);susL.position.set(h.x+Math.sin(a)*.8,h.y-.9,h.z+Math.cos(a)*.8);susL.intensity=2.6;foco.intensity=0;perto.position.copy(cam.position);perto.intensity=.55;var g=mapaM[eu.id];if(g)g.g.visible=false;$('preto').style.opacity=u>1.9?lim((u-1.9)*2.5,0,1):0;
  if(u>2.5&&(J.ps[eu.id].st==='ok'||J.fase==='fim')){sus=null;susL.intensity=0;$('preto').style.opacity=0;$('hud').classList.add('on');if(J.fase==='jogo')diz(ajudante(J.ps[eu.id])?'Você já voltou! Continue ajudando':J.vidas===1?'Última vida!':'Você tem '+J.vidas+' vidas',1);}}
function parede(x,z,y){if(y>3.3&&!son)return false;var PS=son?son.lab.par:PAR;for(var i=0;i<PS.length;i++){var w=PS[i];if(x>w[0]-.15&&x<w[2]+.15&&z>w[1]-.15&&z<w[3]+.15)return true;}return false;}
function camera(dt,t){
  if(son&&son.pego!=null)return cenaI(dt,t);
  if(sus)return cenaS(dt,t);var pe=innerWidth<innerHeight;if(dor>0)dor=Math.max(0,dor-dt*1.3);
  if(meuP===RAT&&esp)return camEsp(dt,pe);if(meuP===RAT){var X=eu.x*(pe?.86:.5);cam.di=9;var k=1-Math.exp(-dt*6);cam.rx=(cam.rx||0)+(X-(cam.rx||0))*k;cam.position.set(cam.rx,pe?5.7:4.9,pe?5.2:3.6);cam.lookAt(cam.rx,1.15,-4.1);foco.intensity=0;perto.position.set(0,3.6,-2.6);perto.intensity=(.56+Math.sin(t*2.3)*.03)*(treL>0&&!calmo&&Math.sin(t*41)>.2?.35:1);perto.distance=12;return;}
  perto.distance=7;var cp=Math.cos(camX),dx=Math.sin(camY)*cp,dz=Math.cos(camY)*cp,ob=.5,sx=Math.sin(camY),sz=Math.cos(camY);for(var w=0;w<1.6;w+=.4)if(parede(eu.x-sz*.6+sx*w,eu.z+sx*.6+sz*w,1))ob=0;cam.ob=(cam.ob==null?ob:cam.ob)+(ob-(cam.ob||0))*Math.min(1,dt*9);
  var hx=eu.x-sz*cam.ob,hz=eu.z+sx*cam.ob,hy=eu.y+1.85,D=pe?4.6:3.9,d=D;for(var q=.3;q<D;q+=.15)if(parede(hx-dx*q,hz-dz*q,hy+Math.sin(camX)*q)||hy+Math.sin(camX)*q<.3){d=Math.max(.5,q-.3);break;}cam.di=(cam.di||d)+(d-(cam.di||d))*(d<cam.di?1:Math.min(1,dt*5));
  var tr=calmo?0:dor>.3?dor*.12:meuP===GAL&&ten>.75?(ten-.75)*.09:0;cam.position.set(hx-dx*cam.di+rnd(-tr,tr),hy+Math.sin(camX)*cam.di+rnd(-tr,tr),hz-dz*cam.di);cam.lookAt(hx+dx*6,hy-Math.sin(camX)*6,hz+dz*6);
  var fr=pisca>0&&!calmo?(Math.sin(pisca*15)>0?.18:1):1,sa=meuP===SAP;foco.intensity=eu.luz&&!(apag>0)?(sa?1.6:J.la?2.7:3.1)*fr:0;foco.position.set(eu.x+sx*.3,eu.y+1.5,eu.z+sz*.3);foco.target.position.set(eu.x+dx*12,1.5-Math.sin(camX)*8,eu.z+dz*12);perto.position.set(eu.x-sx*1.3,eu.y+2.3,eu.z-sz*1.3);perto.intensity=(eu.luz&&!(apag>0)?.7:J.la&&!sa?.28:.4)*fr;
}
/* ---- tudo no máximo: o rato assiste à galinha ---- */
var esA=null;function vejo(v){esp=v?1:0;$('aV').classList.toggle('vendo',!!esp);$('aH').classList.toggle('vendo',!!esp);quarto.visible=!esp;casaF.visible=!!esp;C.fog.near=esp?10:13;C.fog.far=esp?46:56;camX=.2;camY=Math.PI;esA=null;solta();}
function trocaVer(){if(!vivo()||meuP!==RAT||!J.mel.every(function(l){return l>2;}))return;vejo(!esp);som.tom('triangle',esp?440:660,esp?880:330,.2,.16);if(esp)diz('Torça pela galinha! A Luz Forte funciona daqui.');}
function camEsp(dt,pe){var g=gal(),v=g&&mapaM[g.id];if(!v)return vejo(0);var al=dist(v,mv)<18?rumo(v,mv):v.ang;if(esA==null)esA=al;esA+=giro(esA,al)*Math.min(1,dt*1.8);var a=esA+(camY-Math.PI),i0=dentro(v),D=i0?3.6:pe?6.6:5.6,h=i0?2.35:3.4;for(var q=.4;q<D;q+=.2)if(parede(v.x-Math.sin(a)*q,v.z-Math.cos(a)*q,1)){D=Math.max(1.3,q-.35);h=2.5;break;}if(!i0&&dentro({x:v.x-Math.sin(a)*D,z:v.z-Math.cos(a)*D}))h=2.35;cam.position.set(v.x-Math.sin(a)*D,h+camX*3,v.z-Math.cos(a)*D);cam.lookAt(v.x+Math.sin(a)*2.5,1.1,v.z+Math.cos(a)*2.5);cam.di=9;foco.intensity=0;perto.distance=12;perto.position.set(v.x,3.4,v.z);perto.intensity=.5;}
function fimCena(dt,t){if(son)sai();if(vul)vul.visible=false;if(!J.venceu)return;var u=lim(aur/5,0,1);mon.visible=meuP!==RAT;if(meuP!==RAT){mon.scale.set(1+u*.2,Math.max(.02,1-u*u*1.02),1+u*.2);mon.p.cab.rotation.z=Math.sin(t*26)*.4*(1-u);C.background.lerp(new THREE.Color(0xf0a878),dt*.6);C.fog.color.copy(C.background);C.fog.far+=dt*9;ceu.intensity+=dt*.13;lua.color.set(0xffc890);lua.intensity+=dt*.12;}else{fof.position.y+=u*3.4;fof.rotation.y+=t*2;fof.scale.setScalar(Math.max(.02,1-u));}}

/* ================= VITRINE (menu e sala de espera) ================= */
var vit=[],vitT='';
function vitrine(dt,t){var js=tela==='espera'&&Sala.js.length?Sala.js.map(function(j){return{p:j.papel||3,d:j.char%1000,n:j.nome,g:j.pug};}):[{p:GAL},{p:RAT},{p:SAP,d:110}],k=JSON.stringify(js);if(k!==vitT){vitT=k;vit.forEach(function(v){C.remove(v.g);});vit=js.map(function(j,i){return faBon({p:j.p,pug:j.g,deco:j.d||0,nome:j.n,id:i,x:0,z:0,ang:0});});}
  mon.visible=true;mon.scale.set(1,1,1);fof.visible=false;quarto.visible=false;casaF.visible=true;foco.castShadow=false;moedas3.forEach(function(m){m.visible=false;});var pe=innerWidth<innerHeight,n=vit.length,z0=21,la=pe?Math.min(1.15,3.6/n):1.3;vit.forEach(function(v,i){v.y=0;v.g.position.set((i-(n-1)/2)*la,0,z0);v.g.rotation.y=Math.sin(t*.7+i)*.2;v.g.visible=true;poseP(v,0,0,0,t+i,dt);});
  if(!vitrine.J){vitrine.J=1;}var s=J;J={mon:{x:.5,z:z0-5.5,ang:0,st:t%9>7.6?'grito':'espreita',mv:0,gol:0,f:1}};var m=meuP,md=modo;meuP=GAL;modo='solo';poseM(dt,t);meuP=m;modo=md;J=s;
  var fv=tela==='fant'?fSel:tela==='espera'&&Sala.la?Sala.la-1:0;if(fv===4)fv=1+(t/1.2|0)%3;Pesadelo.veste(mon,fv);if(tela==='fant')vit.forEach(function(v){v.g.visible=false;});
  C.background.set(0x0b0e16);C.fog.color.set(0x0b0e16);C.fog.near=6;C.fog.far=30;ceu.intensity=.34;cam.position.set(calmo?0:Math.sin(t*.2)*.4,pe?1.9:1.5,z0+(pe?6.6:5.2));if(tela==='fant'){cam.position.set(.5+Math.sin(t*.4)*.8,pe?2.5:2.6,z0-1.1+(pe?1:0));cam.lookAt(pe?.5:-.6,pe?1.75:2.4,z0-5.5);}else cam.lookAt(pe?0:-1.6,pe?(tela==='espera'?-.3:-.15):.9,z0);foco.intensity=1.9;foco.position.set(1.4,4,z0+7);foco.target.position.set(0,1,z0-2);perto.intensity=.5;perto.position.set(0,3,z0+2);susL.intensity=.7;susL.position.set(.5,2.4,z0-4.2);}

/* ================= TELAS ================= */
function vibra(p){if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){}}
var msgT;function diz(s,mau){var m=$('msg');m.textContent=s;m.className='on'+(mau&&meuP!==RAT?' mau':'');clearTimeout(msgT);msgT=setTimeout(function(){m.className=mau?'mau':'';},2900);}
function cartao(t,s,fo,f){pausa=true;solta();$('kT').textContent=t;$('kS').textContent=s;$('cart').className='on'+(fo?' fofo':'');fo?som.solta():som.pancada(.7);var ok=0;function vai(){if(ok)return;ok=1;$('cart').className='';$('cart').onclick=null;pausa=false;f&&f();}setTimeout(vai,3800);setTimeout(function(){if(!ok)$('cart').onclick=vai;},600);}
function mostra(n){tela=n;['menu','como','entra','espera','fim'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('fant').classList.toggle('on',n==='fant');$('hud').classList.toggle('on',n==='jogo');if(n!=='jogo'){if(n==='menu'||n==='espera'||n==='fant'){tema(GAL);limpaM();vitT='';}$('sono').style.opacity=0;som.clima(n==='menu'||n==='fant'?.09:0,0);$('dor').style.opacity=0;$('preto').style.opacity=0;susL.intensity=0;document.body.className='';if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();}else{vit.forEach(function(v){C.remove(v.g);});vit=[];vitT='';susL.intensity=0;mon.scale.set(1,1,1);fof.scale.setScalar(1);lua.color.set(0xaec4ee);}}
function hud(){
  var p=J.ps[eu.id]||{},m=J.mon,g=gal()||{hp:0};$('mon').firstElementChild.style.width=m.hp/m.hm*100+'%';$('fol').firstElementChild.style.cssText='width:'+eu.fol*100+'%;background:'+(eu.can?'#ff5a4d':'#7fd3ff');$('dor').style.opacity=Math.max(dor*.9,meuP===GAL&&p.hp===1?.4+.15*Math.sin(J.t*6):0);
  if(meuP===GAL){$('h1').textContent='❤️'.repeat(Math.max(0,p.hp|0))+' × '+J.vidas;$('h2').textContent='🥚 '+(p.ovos|0)+(p.fo>0?'  💪 '+Math.ceil(p.fo):'');if(son){$('h1').textContent='😴 Ache o despertador';$('h2').textContent=Math.floor(son.t)+' s';}$('aO').textContent='Ovo '+(p.ovos|0);}
  if(meuP===RAT){$('h1').textContent='⭐ '+J.pc+' pecinhas';$('h2').textContent=J.qb?'🔧 '+(MEL[J.qb.i].x<eu.x-1.5?'⬅ ':'')+MEL[J.qb.i].n+(MEL[J.qb.i].x>eu.x+1.5?' ➡':'')+' '+Math.ceil(J.qb.t)+' s':'🐔 '+'💗'.repeat(Math.max(0,g.hp|0));var mx=J.mel.every(function(l){return l>2;}),bv=$('aV');bv.style.display=mx&&J.fase==='jogo'?'block':'none';bv.textContent=esp?'Voltar para a base':'Ver a galinha';if(esp&&!mx)vejo(0);var h=$('aH');h.textContent=J.hz>0?'Luz: '+Math.ceil(J.hz)+' s':'Luz Forte!';h.style.opacity=J.hz>0?.55:1;}
  if(meuP===SAP){$('h1').textContent='🪙 '+p.mo+' de 5';$('h2').textContent=p.cx?'📦 Leve para o rato':'🐔 '+'❤️'.repeat(Math.max(0,g.hp|0));}
  var o=oque(),b=$('aA');b.style.display=o&&J.fase==='jogo'?'block':'none';if(o){b.textContent=o.t;b.style.opacity=o.n?.65:1;}
  var a=null;if(meuP===GAL){if(p.hp<=1&&!dentro(eu))a={x:0,z:7,n:'base'};else if(J.mel[4]>0){var d=dist(eu,mv);if(J.mel[4]>1||d<25)a={x:mv.x,z:mv.z,n:J.mel[4]>2?'ele · '+Math.round(d)+' m':'ele'};}else if(!dentro(eu))a={x:0,z:7,n:'base'};}
  if(meuP===SAP){if(p.cx)a=dentro(eu)?{x:PORTINHA.x,z:PORTINHA.z,n:'portinha'}:{x:0,z:8.5,n:'base'};else if(p.mo>=5)a={x:LOJA.x,z:LOJA.z,n:'lojinha'};else{var bd=1e9;J.moe.forEach(function(c){if(c[2]>0)return;var d=Math.hypot(c[0]-eu.x,c[1]-eu.z);if(d<bd){bd=d;a={x:c[0],z:c[1],n:'moeda'};}});}}
  if(son){var lr=son.lab.relogio;a=son.t>35?{x:lr.x,z:lr.z,n:'tic-tac'}:null;}else if(meuP===GAL&&garrafa.visible&&!a)a={x:J.su[0],z:J.su[1],n:'brilho'};
  $('alvo').style.visibility=a?'visible':'hidden';if(a){$('alvo').firstElementChild.style.transform='rotate('+(-giro(camY,rumo(eu,a)))+'rad)';$('alvo').lastElementChild.textContent=a.n;}}
function acaba(){velho=J.gid;var v=J.venceu,r=meuP===RAT;dorme();if(modo==='mestre'){var ul=foto();Sala.estado=function(){ul.n=++seq+Date.now();return ul;};var n=0,iv=setInterval(function(){ul.n=++seq+Date.now();Sala.envia(ul);if(++n>12)clearInterval(iv);},120);}
  mostra('fim');$('fim').classList.toggle('fofo',r);mon.scale.set(1,1,1);fof.scale.setScalar(1);if(r){$('zT').textContent=v?'Vocês venceram!':'A base ficou segura!';$('zD').textContent=v?'O monstrinho virou uma nuvenzinha e o sol nasceu. A sua base ajudou muito!':'O rato nunca perde! A galinha só precisa descansar. Vamos ajudar de novo?';som.ganhou();}
  else{$('zT').textContent=v?(J.la&&meuP===GAL?'Você venceu o Modo Laura!':'O sol nasceu'):'Ele ganhou esta noite';$('zD').textContent=v?(meuP===GAL?'Você derrotou o monstro. Mas… quem está batendo na porta da base?':'O monstro sumiu, e o rato adorou os presentes!'):(meuP===GAL?J.la?'Ninguém disse que seria fofo. Dica: guarde os ovos para quando ele gritar ou ficar tonto.':'Dica: espere ele gritar ou ficar tonto para atacar. E cure no ninho.':'A galinha precisa de mais caixas!');v?0:som.perdeu();}
  $('zT').style.color=r?'#c0388a':v?'#ffd23f':'var(--g)';$('bDe').textContent=modo==='solo'?'Jogar de novo':'Voltar para a sala';}
var trava=null;function acorda(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){trava=l;}).catch(function(){});}function dorme(){if(trava){trava.release().catch(function(){});trava=null;}}
var ulS=GAL,ulL=0;function solo(p,l){ulS=p;ulL=l||0;som.liga();novoJogo([Jog(0,p,'',0,0),Jog(1,p===GAL?RAT:GAL,'',0,1)],ulL);comeca('solo');}
$('bG').onclick=function(){solo(GAL);};$('bR').onclick=function(){solo(RAT);};$('bL').onclick=function(){som.liga();mostra('fant');fas();};
var fSel=lim(+(ls('fora_fan')||0),0,4);function fas(){var q=$('fas');q.textContent='';Pesadelo.NOMES.forEach(function(n,i){var b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',i===fSel);b.onclick=function(){fSel=i;ls('fora_fan',i);som.pancada(.35);fas();};q.appendChild(b);});}
$('bFv').onclick=function(){solo(GAL,1+fSel);};$('bComo').onclick=function(){mostra('como');};[].forEach.call(document.querySelectorAll('[data-v]'),function(b){b.onclick=function(){mostra('menu');};});
$('bDe').onclick=function(){if(modo==='solo')solo(ulS,ulL);else if(Sala.on)lobby();else mostra('menu');};$('bMe').onclick=sairTudo;
/* ---- salas ---- */
var ERR={nao_existe:'Não achei essa sala. Confira os 5 números ou peça um código novo.',outro_jogo:'Esse código é de A Noite do Ratão! Peça um código do Monstro Lá Fora.',dono_saiu:'Quem criou essa sala já saiu. Peça um código novo.',cheia:'A sala já tem 5 jogadores.',comecou:'O jogo dessa sala já começou.',cheio:'Não consegui criar a sala. Tente de novo.',rede:'A internet caiu.',fora:'Você saiu da sala.'},criando=false,convite='';
var meu=lim(+(ls('fora_char')||0),0,3999),deco=meu%1000,quer=0;
function abreE(c){som.liga();$('avM').textContent='';Sala.temServidor().then(function(ok){if(!ok){$('avM').textContent='As salas só funcionam no gagaguigui.com.br.';return;}criando=c;$('eT').textContent=c?'Criar sala':'Entrar na sala';$('cxC').style.display=c?'none':'';$('bVai').textContent=c?'Criar sala':'Entrar';$('avE').textContent='';$('inNome').value=ls('ratao_nome')||'';if(convite)$('inCod').value=convite;mostra('entra');});}
$('bCriar').onclick=function(){abreE(true);};$('bEnt').onclick=function(){abreE(false);};$('inCod').oninput=function(){var v=this.value,m=/sala=(\d{5})/.exec(v)||/(?:^|\D)(\d{5})(?!\d)/.exec(v);v=m?m[1]:v.replace(/\D/g,'').slice(0,5);if(v!==this.value)this.value=v;};
function podeVoltar(){var g=Sala.guardada(),b=$('bVolta');b.style.display=g?'':'none';if(g)b.textContent='Voltar para a sala '+g.code;}podeVoltar();
$('bVolta').onclick=function(){var b=this;som.liga();b.disabled=true;Sala.voltar().then(function(r){if(r.ok)lobby();else $('avM').textContent=ERR[r.erro]||'Essa sala não existe mais.';}).catch(function(){$('avM').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;podeVoltar();});};
$('bVai').onclick=function(){var n=$('inNome').value.trim().slice(0,12),b=this,c=$('inCod').value;if(!n){$('avE').textContent='Escreva um apelido.';return;}ls('ratao_nome',n);if(!criando&&c.length!==5){$('avE').textContent='O código tem 5 números.';return;}b.disabled=true;quer=0;(criando?Sala.criar(n,deco):Sala.entrar(c,n,deco)).then(function(r){if(!r.ok){$('avE').textContent=ERR[r.erro]||'Algo deu errado.';return;}lobby();}).catch(function(){$('avE').textContent='Sem conexão. Tente de novo.';}).finally(function(){b.disabled=false;});};
function lobby(){J=null;Sala.estado=null;if(Sala.id===0)Sala.fase='espera';$('cod').textContent=Sala.code;$('bCom').style.display=Sala.id===0?'':'none';mostra('espera');lista(Sala.js);}
var liT='';function lista(js){var q=$('quem'),s=JSON.stringify(js.map(function(j){return[j.id,j.nome,j.papel,j.pug];}));if(s!==liT||!q.children.length){liT=s;q.textContent='';js.forEach(function(j){var e=document.createElement('div'),b=document.createElement('span');e.textContent=j.nome+(j.id===Sala.id?' (você)':'');b.textContent=j.pug?'Pug':NP[j.papel]||'';b.className='p'+(j.pug?3:j.papel);e.appendChild(b);q.appendChild(e);});}
  var eu_=js.filter(function(j){return j.id===Sala.id;})[0],pg=!!(eu_&&eu_.pug);[].forEach.call($('quer').children,function(b,i){b.setAttribute('aria-pressed',(pg?quer||SAP:quer)===i+1);b.style.display=i===2&&js.length<3&&!pg?'none':'';});$('enf').style.display=js.length>2&&eu_&&eu_.papel===3&&!pg?'':'none';$('dQ').textContent=pg?'Você é um pug! Quem você quer ajudar?':quer&&eu_&&eu_.papel!==quer?'Desta vez você vai ser: '+NP[eu_.papel]:'Quem você quer ser?';$('bCom').disabled=js.length<2&&!pg;var bl=$('bLs');bl.style.display=Sala.id===0?'':'none';bl.textContent='Modo Laura: '+(Sala.la?'ligado':'desligado');bl.setAttribute('aria-pressed',!!Sala.la);$('bFa').style.display=Sala.id===0&&Sala.la?'':'none';$('bFa').textContent='Fantasia: '+Pesadelo.NOMES[(Sala.la||1)-1];$('dL').textContent=Sala.la?'Mais difícil e mais assustador, mas só para a galinha':'';$('dE').textContent=Sala.id===0?(js.length<2?pg?'Já dá para começar com robôs, ou espere amigos. Cabem até 5.':'Esperando pelo menos 1 amigo. Cabem até 5.':'Não feche esta tela durante o jogo.'):(function(){var h=js.filter(function(j){return j.id===0;})[0];return h&&h.visto>8?h.nome+' está em outro app. Espere aqui!':'Você entrou! Esperando '+(h?h.nome:'quem criou a sala')+' começar';})();}
var muda=0;function veste(){ls('fora_char',deco);clearTimeout(muda);muda=setTimeout(function(){if(Sala.on)Sala.vestir(quer*1000+deco).catch(function(){});},250);Sala.js.forEach(function(j){if(j.id===Sala.id)j.char=quer*1000+deco;});lista(Sala.js);}
[].forEach.call($('quer').children,function(b,i){b.onclick=function(){som.passo(.3);quer=quer===i+1?0:i+1;veste();};});
[].forEach.call($('enf').children,function(b,i){b.onclick=function(){som.queijo();var d=decoDe(deco);if(i===0)d.cor=(d.cor+1)%A.CORES.length;if(i===1)d.chap=(d.chap+1)%A.NCH;if(i===2)d.ocu=(d.ocu+1)%A.NOC;deco=d.cor*100+d.chap*10+d.ocu;veste();};});
$('bConv').onclick=function(){var b=this,u=location.origin+'/terror/?j=fora&sala='+Sala.code,t='Vem enfrentar o monstro comigo! Código '+Sala.code+': '+u;if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='Convite copiado!';setTimeout(function(){b.textContent='Copiar convite';},1800);}).catch(function(){});};if(navigator.share)$('bConv').textContent='Mandar convite';
$('bCom').onclick=function(){som.liga();var l=Sala.js.filter(function(j){return j.visto<10||j.id===0;});if(l.length<2&&!(l[0]&&l[0].pug))return;var fora=Sala.js.filter(function(j){return l.indexOf(j)<0;});if(fora.length){$('dE').textContent=fora[0].nome+' está em outro app. Espere voltar!';return;}Sala.fase='jogo';var ps=l.map(function(j){var p=Jog(j.id,j.papel,j.nome,j.char%1000,0);p.pug=j.pug?1:0;return p;}),la=Sala.la;/* faltou galinha ou rato? entra um robô */[GAL,RAT].forEach(function(r){if(ps.some(function(p){return p.p===r;}))return;ps.push(Jog(90+r,r,'Robô',0,1));if(r===GAL)la=0;});novoJogo(ps,la);comeca('mestre');};
$('bLs').onclick=function(){som.pancada(.4);Sala.la=Sala.la?0:1+fSel;lista(Sala.js);};$('bFa').onclick=function(){som.pancada(.35);fSel=(fSel+1)%5;ls('fora_fan',fSel);Sala.la=1+fSel;lista(Sala.js);};
function sairTudo(){Sala.sair();Sala.estado=null;J=eu=null;dorme();solta();mostra('menu');podeVoltar();}$('bDeixa').onclick=sairTudo;var cert=0;$('aX').onclick=function(){if(Date.now()-cert<2600)return sairTudo();cert=Date.now();diz('Toque no ✕ de novo para sair');};
Sala.ao.lista=function(js){if(tela==='espera')lista(js);var h=js.filter(function(j){return j.id===0;})[0];if(Sala.id!==0&&(!h||h.visto>(tela==='jogo'?75:600))){sairTudo();$('avM').textContent='Quem criou a sala saiu.';}else if(Sala.id!==0&&h.visto>8&&tela==='jogo')diz('Esperando '+h.nome+' voltar…');if(modo==='mestre'&&J&&tela==='jogo')for(var k in J.ps)if(+k&&!J.ps[k].bot&&!js.some(function(j){return j.id===+k;}))J.ps[k].ouvi=-1e9;};
Sala.ao.estado=function(de,d){if(Sala.id===0){if(J)lerAmigo(de,d);}else if(de===0&&d.g&&d.g!==velho&&tela!=='menu')lerFoto(d);};Sala.ao.voltei=function(){if(tela==='espera')lobby();};Sala.ao.caiu=function(e){sairTudo();$('avM').textContent=ERR[e]||'A conexão caiu.';};
/* ---- controles ---- */
function solta(){joy=olha=null;segura=0;tec={};$('joy').style.display='none';$('aC').classList.remove('on');}
cv.addEventListener('pointerdown',function(e){som.liga();if(tela!=='jogo'||pausa)return;if(e.pointerType==='mouse'&&meuP!==RAT){if(document.pointerLockElement===cv){meuP===GAL?bica():pula();return;}try{var p=cv.requestPointerLock();p&&p.catch&&p.catch(function(){});}catch(x){}olha={id:e.pointerId,x:e.clientX,y:e.clientY};return;}
  try{cv.setPointerCapture(e.pointerId);}catch(x){}if((meuP===RAT?!esp:e.clientX<innerWidth*.45)&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};var j=$('joy');j.style.cssText='display:block;left:'+e.clientX+'px;top:'+e.clientY+'px';j.firstElementChild.style.transform='';}else if(!olha)olha={id:e.pointerId,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',function(e){if(tela!=='jogo')return;if(document.pointerLockElement===cv){camY-=e.movementX*.0026;camX=lim(camX+e.movementY*.0022,-.5,.75);return;}if(joy&&joy.id===e.pointerId){var x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y);if(l>52){x*=52/l;y*=52/l;}joy.dx=x/52;joy.dy=y/52;$('joy').firstElementChild.style.transform='translate('+x+'px,'+y+'px)';}else if(olha&&olha.id===e.pointerId){camY-=(e.clientX-olha.x)*.0075;camX=lim(camX+(e.clientY-olha.y)*.005,-.5,.75);olha.x=e.clientX;olha.y=e.clientY;}});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(joy&&joy.id===e.pointerId){joy=null;$('joy').style.display='none';}if(olha&&olha.id===e.pointerId)olha=null;});});
function toque(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();som.liga();f(e);});$(id).addEventListener('click',function(e){if(e.detail===0)f(e);});}
function luzL(){if(!eu)return;eu.luz^=1;som.passo(.3);$('aL').classList.toggle('on',!!eu.luz);}
toque('aB',function(){meuP===SAP?pula():bica();});toque('aO',ovo);toque('aA',acao);toque('aH',luzF);toque('aV',trocaVer);toque('aL',luzL);toque('aC',function(){segura=segura?0:1;$('aC').classList.toggle('on',!!segura);});
addEventListener('keydown',function(e){if(tela!=='jogo')return;if(/^Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;tec[e.code]=1;if(e.code==='Space')meuP===RAT?acao():pula();if(e.code==='KeyE'||e.code==='Enter')acao();if(e.code==='KeyF')luzL();if(e.code==='KeyQ')meuP===RAT?luzF():ovo();if(e.code==='KeyJ')bica();if(e.code==='KeyV')trocaVer();});
addEventListener('keyup',function(e){tec[e.code]=0;});addEventListener('blur',solta);addEventListener('contextmenu',function(e){if(tela==='jogo')e.preventDefault();});document.addEventListener('visibilitychange',function(){if(!document.hidden&&tela==='jogo')acorda();});
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bSite').href='https://gagaguigui.com.br/';
var cs=/[?&]sala=(\d{5})/.exec(location.search);if(cs){convite=cs[1];$('soloCx').style.display='none';$('salaCx').style.gridTemplateColumns='1fr';$('bCriar').style.display='none';$('bEnt').className='bt q';$('bEnt').textContent='Entrar na sala '+convite;}
mede();tema(GAL);
if(/^localhost$|^127\./.test(location.hostname))window.__f={J:function(){return J;},eu:function(){return eu;},cam:function(y,x){camY=y;if(x!=null)camX=x;},joy:function(j){joy=j;},corre:function(v){segura=v;},bica:bica,ovo:ovo,acao:acao,luz:luzF,age:age,tela:function(){return tela;},pausa:function(){return pausa;},sus:function(){return sus;},rumo:rumo,dist:dist,mon:mv,papel:function(){return meuP;},susto:susto,vejo:vejo,espia:function(v){espia=v;},custo:cu,poeV:function(k,r){laura(0,0,20,1,0);var a=camY;poeV(eu.x+Math.sin(a)*r,eu.z+Math.cos(a)*r,k);},apaga:function(v){apag=v;},vul:function(){return vul;},son:function(){return son;},ins:function(){return ins;},regras:regras,monstro:monstro,ARV:ARV,LOJA:LOJA};
requestAnimationFrame(quadro);
})();
