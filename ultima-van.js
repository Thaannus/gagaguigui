/* ultima-van.js — "A Última Van": apocalipse zumbi em blocos */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},CI=Cidade,C=CI.C,N=CI.N,H=CI.H,TAU=Math.PI*2,som=Som;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(a,b){return a+Math.random()*(b-a);}function lim(v,a,b){return v<a?a:v>b?b:v;}function sorte(l){return l[Math.random()*l.length|0];}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}function giro(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
var NV=[{n:7,dano:7,vel:2.2,cor:4.0,mot:30,sus:[14,26]},{n:11,dano:11,vel:2.6,cor:4.6,mot:40,sus:[9,19]},{n:15,dano:16,vel:3,cor:5.1,mot:50,sus:[6,13]}],nivel=lim(+(ls('van_nivel')||1),0,2);

/* ================= CENA 3D ================= */
var cv=$('c3'),R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){$('menu').innerHTML='<h1>Este aparelho não consegue mostrar 3D.</h1>';return;}
var cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(66,1,.1,70),FOG=0x0d1512;cena.background=new THREE.Color(FOG);cena.fog=new THREE.Fog(FOG,5,40);
cena.add(CI.grupo);var ceu=new THREE.HemisphereLight(0x8fa8b4,0x2a3226,.46);cena.add(ceu);var lua=new THREE.DirectionalLight(0x9db8c8,.2);lua.position.set(-20,40,10);cena.add(lua);
var foco=new THREE.SpotLight(0xffe2b0,2.3,30,.5,.55,1.1);foco.castShadow=true;foco.shadow.mapSize.set(512,512);foco.shadow.camera.near=.6;foco.shadow.camera.far=26;foco.shadow.bias=-.004;cena.add(foco);cena.add(foco.target);
var perto=new THREE.PointLight(0xffd8a0,.5,6,1.5);cena.add(perto);var fogo=new THREE.PointLight(0xff3a20,0,24,1.3);cena.add(fogo);
var lamp=new THREE.PointLight(0xffb070,.9,13,1.4);lamp.position.set(30.5*C,3,51*C);cena.add(lamp);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
var van=CI.van();van.position.set(33*C,0,53.6*C);cena.add(van);var VAN={x:33*C,z:53.6*C};for(var i=32;i<34;i++)for(var j=52;j<56;j++)H[j*N+i]=2.3;
var PR=Math.min(devicePixelRatio||1,1.75);function mede(){R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?72:60;cam.updateProjectionMatrix();}addEventListener('resize',mede);

/* ================= GRADE ================= */
function alt(x,z){x=x/C|0;z=z/C|0;return x<0||z<0||x>=N||z>=N?9:H[z*N+x];}
function bate(x,z,y,r){for(var i=-1;i<2;i+=2)for(var j=-1;j<2;j+=2)if(alt(x+i*r,z+j*r)>y+.32)return true;return false;}
function chao(x,z,r){var m=0;for(var i=-1;i<2;i+=2)for(var j=-1;j<2;j+=2)m=Math.max(m,alt(x+i*r,z+j*r));return m;}
function ve(a,b){var d=dist(a,b),n=Math.ceil(d/.5);for(var i=1;i<n;i++)if(alt(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)>1.7)return false;return true;}
var fila=new Int16Array(N*N),FP=new Int16Array(N*N),FS=new Int16Array(N*N);
function espalha(p,F){F.fill(-1);var k=(p.z/C|0)*N+(p.x/C|0),h=0,t=0;fila[t++]=k;F[k]=0;while(h<t){k=fila[h++];for(var i=0;i<4;i++){var q=k+[1,-1,N,-N][i];if(q>=0&&q<N*N&&F[q]<0&&!H[q]){F[q]=F[k]+1;fila[t++]=q;}}}}
function segue(o,F){var x=o.x/C|0,z=o.z/C|0,m=F[z*N+x],b=null;if(m<0)m=9999;for(var j=-1;j<2;j++)for(var i=-1;i<2;i++){if(!i&&!j)continue;var k=(z+j)*N+x+i,f=F[k];if(f<0||H[k]&&f)continue;if(i&&j&&(H[z*N+x+i]||H[(z+j)*N+x]))continue;f+=i&&j?.4:0;if(f<m){m=f;b={x:(x+i+.5)*C,z:(z+j+.5)*C};}}return b;}
function livreLonge(p,a,b,oculto){for(var i=0;i<70;i++){var k=sorte(CI.LIVRE);if(H[k]||FP[k]<0)continue;var q={x:(k%N+.5)*C,z:((k/N|0)+.5)*C},d=dist(q,p);if(d>a&&d<b&&(!oculto||!ve(q,p)))return q;}return null;}

/* ================= AVATAR ================= */
var PELES=['#f1c9a0','#d9a066','#a8693c','#6d4326','#f7dcc4'],CABS=['#2b1c14','#6b3f20','#d8b04a','#a33b22','#15161a','#6a5acd'],ROUP=[['#c2452d','#2b3a4d'],['#2f6fb0','#3b3b3b'],['#3f8a4a','#4a3a2a'],['#d9a62e','#23262b'],['#7a3f9a','#30343a'],['#e6e6e0','#3a4f6b']],PENT=4;
var av;try{av=JSON.parse(ls('van_avatar'));}catch(e){}if(!av||!(av.p>=0&&av.c>=0&&av.t>=0&&av.r>=0))av={p:0,c:0,t:1,r:0};av.p%=5;av.c%=6;av.t%=4;av.r%=6;
var eu=null,taco;
function vesteEu(){if(eu)cena.remove(eu);eu=CI.boneco({pele:PELES[av.p],cabelo:CABS[av.c],est:av.t,camisa:ROUP[av.r][0],calca:ROUP[av.r][1]});taco=new THREE.Mesh(CI.GB,CI.lam('#9b7a4a'));taco.scale.set(.12,1,.12);taco.position.set(0,-.72,.42);taco.rotation.x=1.25;eu.p.bd.add(taco);eu.traverse(function(m){m.castShadow=false;});cena.add(eu);
  var c=[PELES[av.p],CABS[av.c],'#93a096',ROUP[av.r][0]];[].forEach.call($('troca').children,function(b,i){b.lastChild.style.background=c[i];});ls('van_avatar',JSON.stringify(av));}
[].forEach.call($('troca').children,function(b,i){b.onclick=function(){som.liga();som.passo(.3);var k='pctr'[i];av[k]=(av[k]+1)%[5,6,4,6][i];vesteEu();};});

/* ================= ESTADO ================= */
var PECAS=[{n:'Bateria',l:'hospital',at:[[58,5],[49,13],[59,14]]},{n:'Pneu',l:'posto',at:[[60,51],[60,57],[55,57]]},{n:'Gasolina',l:'mercado',at:[[4,49],[15,58],[9,58]]},{n:'Chave',l:'escola',at:[[4,4],[15,4],[4,12]]}];
var S=null,me=null,zs=[],itens=[],pecas3=[],modo='menu',pausa=false,camY=0,camX=.16,restos=[];
function limpa(){zs.forEach(function(z){cena.remove(z.g);});itens.forEach(function(t){cena.remove(t.g);});restos.forEach(function(q){cena.remove(q.g);});zs=[];itens=[];restos=[];fogo.intensity=0;}
function objeto(tp,x,z){var g=new THREE.Group();function b(w,h,d,y,k,ox){var m=new THREE.Mesh(CI.GB,CI.lam(k));m.scale.set(w,h,d);m.position.set(ox||0,y,0);g.add(m);}
  if(tp===0){b(.6,.42,.4,0,'#2c2f33');b(.1,.1,.1,.26,'#c0392b',-.18);b(.1,.1,.1,.26,'#8b8f94',.18);}
  if(tp===1){var t=new THREE.Mesh(new THREE.TorusGeometry(.32,.15,8,14),CI.lam('#141414'));g.add(t);var u=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.1,10),CI.lam('#9aa0a4'));u.rotation.x=Math.PI/2;g.add(u);}
  if(tp===2){b(.5,.62,.28,0,'#b8321f');b(.16,.14,.14,.38,'#e0c060',.14);}
  if(tp===3){b(.3,.3,.08,.1,'#d8b04a');b(.1,.42,.07,-.22,'#d8b04a');b(.14,.08,.07,-.34,'#d8b04a',.1);}
  if(tp==='kit'){b(.5,.36,.3,0,'#e4e4dc');b(.26,.08,.32,0,'#c0392b');b(.08,.26,.32,0,'#c0392b');}
  if(tp==='sin'){b(.14,.6,.14,0,'#d23a22');b(.15,.1,.15,.32,'#e8d36a');}
  var br=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.03,16),new THREE.MeshBasicMaterial({color:tp==='kit'?0x9fe08a:tp==='sin'?0xff7a5a:0xffd76a,transparent:true,opacity:.45}));br.position.y=-.72;g.add(br);g.position.set(x,.8,z);cena.add(g);var o={tp:tp,g:g,x:x,z:z};itens.push(o);return o;}
function novo(){
  limpa();ceu.intensity=[.66,.52,.4][nivel];S={t:0,inst:[],tem:[],pego:0,fase:'busca',mot:0,mortos:0,sus:9,horda:0,sin:1,sinal:null,dor:0,ac:null,tut:0};
  me={x:30.5*C,z:57*C,y:0,vy:0,ang:Math.PI,vida:100,fol:1,luz:1,atk:0,inv:3,an:0,mv:0};camY=Math.PI;camX=.16;van.position.set(VAN.x,0,VAN.z);van.rotation.y=0;van.pneu.visible=false;van.farol.color.set(0x3a3a30);
  espalha(me,FP);PECAS.forEach(function(p,i){var q=sorte(p.at);objeto(i,(q[0]+.5)*C,(q[1]+.5)*C);});
  var casas=CI.casas,usados=[];function dentro(k){for(var i=0;i<40;i++){var x=k.x+1+Math.random()*(k.w-2)|0,z=k.z+1+Math.random()*(k.d-2)|0;if(!H[z*N+x]&&FP[z*N+x]>=0){var q={x:(x+.5)*C,z:(z+.5)*C};if(usados.every(function(u){return dist(u,q)>3;})){usados.push(q);return q;}}}}
  casas.forEach(function(k,i){if(k.n==='GARAGEM')return;var q=dentro(k);if(q)objeto(i%2?'kit':'sin',q.x,q.z);if(k.n==='CINEMA'){q=dentro(k);if(q)objeto('kit',q.x,q.z);q=dentro(k);if(q)objeto('sin',q.x,q.z);}
    /* alguém parado, de costas, esperando */ q=dentro(k);if(q){var z=zumbi(q,1);z.st='parado';z.ang=Math.random()*TAU;}});
  for(var i=0;i<NV[nivel].n;i++)nasce(16,60);
  $('aL').classList.add('on');mostra('jogo');cartao('Dia 13','O rádio disse que existe um lugar seguro depois da ponte. Só sobrou uma van na cidade. E ela não funciona.',function(){diz('Ache as 4 peças da van');});
}
function restam(){return PECAS.filter(function(p,i){return S.inst.indexOf(i)<0;}).length;}

/* ================= ZUMBIS ================= */
var PZ=['#6f8a5c','#5f7a5a','#83906a','#6b7f73'],RZ=[['#4a4f56','#2a2e33'],['#6b5a42','#33302a'],['#5a3a3a','#2a2a30'],['#4f5f4a','#3a3428'],['#7a7a70','#2f3a44']],MODS={};
function zumbi(p,tp){var a=Math.random()*4|0,b=Math.random()*5|0,k=tp+'_'+a,o={pele:tp===3?'#4f6a50':PZ[a],camisa:RZ[b][0],calca:RZ[b][1],tipo:tp,cabelo:Math.random()<.6?sorte(['#1d1a16','#3a2a1c','#4b4b45']):null,est:Math.random()*3|0};o.face=MODS[k]||(MODS[k]=CI.texRosto(tp,o.pele));
  var g=CI.boneco(o),s=tp===3?1.75:tp===2?.96:rnd(.95,1.08);g.scale.setScalar(s);cena.add(g);if(tp===2)g.p.to.scale.x=.66;
  var z={x:p.x,z:p.z,g:g,tp:tp,s:s,ang:Math.random()*TAU,st:'vaga',hp:tp===3?6:tp===2?1:2,t:0,an:Math.random()*9,ge:rnd(1,7),perd:0,dir:Math.random()*TAU,atk:0,vm:rnd(.88,1.1)};zs.push(z);return z;}
function nasce(a,b){var q=livreLonge(me,a,b,true);if(!q)return null;var n=S.inst.length+S.tem.length,r=Math.random(),tp=n>=2&&r<.1+nivel*.03&&!zs.some(function(z){return z.tp===3;})?3:n>=1&&r<.2+n*.06?2:1;return zumbi(q,tp);}
function barulho(x,z,d){zs.forEach(function(o){if((o.st==='vaga'||o.st==='parado')&&Math.hypot(o.x-x,o.z-z)<d){o.st='caca';o.t=0;o.perd=3;}});}
function lado(o){var a=Math.atan2(o.x-me.x,o.z-me.z);return lim(-Math.sin(a-camY),-1,1);}
function pensa(dt){
  var N_=NV[nivel],alvo=Math.min(24,N_.n+S.inst.length*2+(S.fase==='motor'?8:0));
  S.horda-=dt;if(S.horda<=0){S.horda=S.fase==='motor'?.8:1.6;if(zs.filter(function(z){return z.st!=='parado';}).length<alvo){var nz=nasce(S.fase==='motor'?13:20,S.fase==='motor'?34:50);if(nz&&S.fase==='motor'){nz.st='caca';nz.perd=-99;}}}
  var chegado=0;
  zs.forEach(function(z){
    var d=dist(z,me),v=0,al=null;z.t+=dt;z.atk-=dt;z.ge-=dt;
    if(z.ge<=0){z.ge=z.st==='caca'?rnd(1.6,4):rnd(4,12);if(d<20)geme(z,d);}
    if(z.st==='caido'){var u=z.t;z.g.rotation.x=-Math.PI/2*lim(u/.25,0,1);z.g.position.y=.2;if(u>z.lev){z.st='levanta';z.t=0;if(d<14)geme(z,d);}return;}
    if(z.st==='levanta'){z.g.rotation.x=-Math.PI/2*(1-lim(z.t/1.3,0,1));if(z.t>1.3){z.st='caca';z.perd=0;z.t=0;}return;}
    var sente=(me.luz?17:8.5)+(me.corre?4:0),fr=Math.abs(giro(z.ang,Math.atan2(me.x-z.x,me.z-z.z))),v0=d<sente&&(fr<1.25||d<2.6||z.st==='caca')&&ve(z,me);
    if(z.st==='parado'){if(d<3.4||v0&&me.luz&&d<7&&z.t>1){z.st='caca';z.perd=0;z.t=0;if(d<8){som.viu();geme(z,d,1);}}pose(z,0,dt);return;}
    if(v0){if(z.st!=='caca'){z.st='caca';z.t=0;if(d<12)geme(z,d,1);}z.perd=Math.min(z.perd,0);}else if(z.st==='caca')z.perd+=dt;
    if(z.st==='caca'&&z.perd>(d<10?7:4))z.st='vaga';
    if(S.sinal&&Math.hypot(S.sinal.x-z.x,S.sinal.z-z.z)<28){al=segue(z,FS);var ds=Math.hypot(S.sinal.x-z.x,S.sinal.z-z.z);if(ds<2.2)al=null;v=al?N_.vel*1.25:0;if(!al)z.ang+=Math.sin(z.t*2)*dt;}
    else if(z.st==='caca'){if(d<8&&v0&&me.y<.3)al=me;else al=segue(z,FP);v=(z.tp===2?N_.cor:z.tp===3?N_.vel*.85:N_.vel)*z.vm*(1+S.inst.length*.03);if(d<1.05*z.s)v=0;}
    else{v=.75;al={x:z.x+Math.sin(z.dir)*3,z:z.z+Math.cos(z.dir)*3};if(z.t>z.tv||!z.tv){z.t=0;z.tv=rnd(2,6);z.dir=Math.random()*TAU;z.pr=Math.random()<.3;}if(z.pr)v=0;}
    if(z.gol>0){z.gol-=dt;v=0;if(z.gol<=0&&d<1.75*Math.max(1,z.s*.8)&&Math.abs(me.y)<1.7)mordida(z);}
    else if(z.st==='caca'&&!S.sinal&&d<1.35*Math.max(1,z.s*.75)&&z.atk<=0&&me.y<1.7){z.gol=z.tp===3?.7:.45;z.atk=z.gol+(z.tp===3?1.8:1.1);}
    if(al){var an=Math.atan2(al.x-z.x,al.z-z.z);z.ang+=giro(z.ang,an)*Math.min(1,dt*6);
      var nx=z.x+Math.sin(an)*v*dt,nz2=z.z+Math.cos(an)*v*dt,rr=.36;if(!bate(nx,z.z,0,rr))z.x=nx;else if(z.st==='vaga')z.t=99;if(!bate(z.x,nz2,0,rr))z.z=nz2;else if(z.st==='vaga')z.t=99;}
    if(z.st==='caca')chegado=Math.max(chegado,1-d/18);
    pose(z,v,dt);
  });
  for(var i=0;i<zs.length;i++)for(var j=i+1;j<zs.length;j++){var a=zs[i],b=zs[j];if(a.st==='caido'||b.st==='caido')continue;var dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),m=.85;if(l<m&&l>.01){var e=(m-l)/2/l;if(!bate(a.x-dx*e,a.z-dz*e,0,.34)){a.x-=dx*e;a.z-=dz*e;}if(!bate(b.x+dx*e,b.z+dz*e,0,.34)){b.x+=dx*e;b.z+=dz*e;}}}
  zs=zs.filter(function(z){if(dist(z,me)>62&&z.st!=='parado'){cena.remove(z.g);return false;}return true;});
  return chegado;
}
function geme(z,d,alto){var v=lim(1-d/20,0,1)*(alto?.3:.17),p=lado(z),f=z.tp===3?48:z.tp===2?170:rnd(75,110);som.tom('sawtooth',f*(alto?1.6:1),f*.7,alto?.8:1.3,v,p);som.tom('sawtooth',f*1.06,f*.62,1.1,v*.7,p,.05);som.chi('bandpass',z.tp===2?1500:600,4,.9,v*1.3,p);}
function pose(z,v,dt){var p=z.g.p,c=z.st==='caca';z.an+=dt*(1.5+v*2.6);var s=Math.sin(z.an);z.g.position.set(z.x,Math.abs(s)*.04*z.s,z.z);z.g.rotation.set(0,z.ang,s*.07);p.pe.rotation.x=v?s*.6:0;p.pd.rotation.x=v?-s*.6:0;
  var b=z.gol>0?-2.5+z.gol*1.6:c?-1.5:-.35;p.be.rotation.x+=(b+s*.13-p.be.rotation.x)*Math.min(1,dt*9);p.bd.rotation.x+=(b*.85-s*.16-p.bd.rotation.x)*Math.min(1,dt*9);p.to.rotation.x=.12;p.ca.rotation.z=.22*Math.sin(z.an*.5)+(z.st==='parado'?.35:0);p.ca.rotation.x=z.st==='parado'?.35:.05;}
function mordida(z){if(me.inv>0||modo!=='jogo')return;var d=NV[nivel].dano*(z.tp===3?2.2:z.tp===2?.8:1);me.vida-=d;me.inv=.7;S.dor=1;S.ac=null;som.pancada(.7);som.gosma(.6);vibra(120);var a=Math.atan2(me.x-z.x,me.z-z.z),f=z.tp===3?2.2:.9;for(var i=0;i<6;i++){var x=me.x+Math.sin(a)*f/6,y=me.z+Math.cos(a)*f/6;if(!bate(x,y,me.y,.36)){me.x=x;me.z=y;}}
  if(me.vida<=0)morre(z);else if(me.vida<30)diz('Você está muito ferido!',1);}
function cai(z,forca){z.hp-=forca;z.gol=0;som.pancada(.55,lado(z));if(z.hp<=0){desmonta(z);return;}
  if(z.tp===3){z.atk=1;z.t=0;return;}z.st='caido';z.t=0;z.lev=rnd(5,9);var a=Math.atan2(z.x-me.x,z.z-me.z);for(var i=0;i<5;i++){var x=z.x+Math.sin(a)*.25,y=z.z+Math.cos(a)*.25;if(!bate(x,y,0,.36)){z.x=x;z.z=y;}}z.ang=a+Math.PI;z.g.rotation.set(0,z.ang,0);z.g.position.set(z.x,0,z.z);}
function desmonta(z){S.mortos++;zs.splice(zs.indexOf(z),1);som.racha();z.g.updateMatrixWorld(true);var p=z.g.p;[p.pe,p.pd,p.to,p.be,p.bd,p.ca].forEach(function(m){var w=new THREE.Group();w.position.setFromMatrixPosition(m.matrixWorld);w.scale.setScalar(z.s);m.parent.remove(m);m.position.set(0,0,0);w.add(m);cena.add(w);var a=Math.atan2(z.x-me.x,z.z-me.z)+rnd(-.9,.9),f=rnd(1.5,4);restos.push({g:w,vx:Math.sin(a)*f,vz:Math.cos(a)*f,vy:rnd(2,5),r:rnd(-7,7),t:0});});cena.remove(z.g);}
function vibra(p){if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){}}

/* ================= EU ================= */
var tec={},joy=null,olha=null,segura=0;
function anda(dt){
  var x=0,y=0;x=(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0);y=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0);if(joy){x=joy.dx;y=-joy.dy;}
  var l=Math.hypot(x,y);me.mv=l>.16;if(me.can&&me.fol>.3)me.can=0;me.corre=(segura||tec.ShiftLeft||tec.ShiftRight)&&me.mv&&!me.can;me.fol=lim(me.fol+(me.corre?-dt/4.6:dt/(me.mv?6:3.8)),0,1);if(me.fol<=0)me.can=1;
  me.inv-=dt;me.atk-=dt;me.vel=0;if(me.mv){if(l>1){x/=l;y/=l;}var v=(me.corre?6.1:3.9)*(me.vida<30?.9:1);if(joy&&!olha)camY-=x*dt*1.25*(y<0?-.3:1);
    var dx=Math.sin(camY)*y-Math.cos(camY)*x,dz=Math.cos(camY)*y+Math.sin(camY)*x,nx=me.x+dx*v*dt,nz=me.z+dz*v*dt;if(!bate(nx,me.z,me.y,.36))me.x=nx;if(!bate(me.x,nz,me.y,.36))me.z=nz;me.ang+=giro(me.ang,Math.atan2(dx,dz))*Math.min(1,dt*12);me.vel=v*Math.min(1,l);
    me.ps=(me.ps||0)+me.vel*dt;if(me.ps>1.7&&me.y<=me.ch+.05){me.ps=0;som.passo(me.corre?.32:.14);if(me.corre)barulho(me.x,me.z,11);}}
  else if(me.atk>0)me.ang+=giro(me.ang,camY)*Math.min(1,dt*16);
  me.ch=chao(me.x,me.z,.3);if(me.ch>me.y+.33)me.ch=me.y;me.vy-=17*dt;me.y+=me.vy*dt;if(me.y<=me.ch){if(me.vy<-5)som.passo(.4);me.y=me.ch;me.vy=0;}
  var p=eu.p,s=Math.sin(me.an+=dt*(2+me.vel*2.3)),k=me.vel?lim(me.vel/5,.4,1):0,ar=me.y>me.ch+.1;eu.position.set(me.x,me.y,me.z);eu.rotation.y=me.ang;eu.rotation.x=0;p.pe.rotation.x=ar?-.5:s*.8*k;p.pd.rotation.x=ar?.4:-s*.8*k;p.be.rotation.x=me.luz?-1.35+s*.05:s*.7*k;p.bd.rotation.x=me.atk>.2?-2.9+(.55-me.atk)*7.5:ar?-2.6:-s*.6*k-.15;p.ca.rotation.y=lim(giro(me.ang,camY),-.9,.9);p.ca.rotation.x=0;
}
function pula(){if(modo==='jogo'&&!pausa&&me.y<=me.ch+.02){me.vy=6.4;som.passo(.2);}}
function golpe(){if(modo!=='jogo'||pausa||me.atk>0)return;if(me.fol<.08){diz('Sem fôlego!');return;}me.atk=.55;me.fol=Math.max(0,me.fol-.09);S.ac=null;som.chi('bandpass',900,1.5,.22,.35,0,0,2400);
  setTimeout(function(){if(modo!=='jogo'||!S)return;var n=0;zs.slice().sort(function(a,b){return dist(a,me)-dist(b,me);}).forEach(function(z){var d=dist(z,me);if(d<2.35*(z.tp===3?1.25:1)&&Math.abs(giro(camY,Math.atan2(z.x-me.x,z.z-me.z)))<1.15&&n<2&&ve(me,z)){n++;cai(z,1);}});if(n){vibra(40);barulho(me.x,me.z,9);}},170);}
function sinaliza(){if(modo!=='jogo'||pausa)return;if(!S.sin){diz('Sem sinalizador');return;}if(S.sinal)return;S.sin--;var x=me.x,z=me.z;for(var i=0;i<22;i++){var a=x+Math.sin(camY)*.5,b=z+Math.cos(camY)*.5;if(alt(a,b)>0)break;x=a;z=b;}S.sinal={x:x,z:z,t:0};espalha(S.sinal,FS);fogo.position.set(x,.6,z);som.chi('highpass',3000,1,1.4,.4);diz('Eles vão atrás da luz. Vá!');}
function acao(){
  var b=null,m=2.1;itens.forEach(function(t){var d=dist(t,me);if(d>2.1||t.tp==='kit'&&me.vida>=100)return;if(typeof t.tp==='number')d-=3;if(d<m){m=d;b={tp:'pega',i:t,t:typeof t.tp==='number'?'Pegar '+PECAS[t.tp].n.toLowerCase():t.tp==='kit'?'Curativo':'Sinalizador'};}});if(b)return b;
  if(dist(me,VAN)<4.3&&me.x>27*C&&me.x<38*C){if(S.fase==='busca'&&S.tem.length)return{tp:'instala',t:'Instalar',d:1.8};if(S.fase==='busca'&&!restam())return{tp:'liga',t:'Ligar o motor',d:2.2};if(S.fase==='pronta')return{tp:'entra',t:'ENTRAR!'};if(S.fase==='busca'&&!S.tem.length)return{tp:'ver',t:'Olhar a van'};}
  return null;}
function age(){if(modo!=='jogo'||pausa)return;var a=acao();if(!a)return;
  if(a.tp==='pega'){var t=a.i;if(typeof t.tp==='number'){if(S.tem.length>1){diz('Você só carrega 2 peças. Volte para a van!');return;}S.tem.push(t.tp);S.pego++;diz(PECAS[t.tp].n+'! '+(S.tem.length>1||S.tem.length>=restam()?'Leve para a van':'Dá para levar mais uma'));som.queijo();S.sus=Math.min(S.sus,2.2);if(S.pego===1||S.pego===3)emboscada();}
    else if(t.tp==='kit'){if(me.vida>=100){diz('Você não está ferido');return;}me.vida=Math.min(100,me.vida+45);som.solta();diz('Vida recuperada');}else{S.sin++;som.queijo();diz('Mais um sinalizador');}
    cena.remove(t.g);itens.splice(itens.indexOf(t),1);return;}
  if(a.tp==='ver'){var f=PECAS.filter(function(p,i){return S.inst.indexOf(i)<0;});diz('Falta: '+f.map(function(p){return p.n.toLowerCase();}).join(', '));return;}
  if(a.tp==='entra')return fuga();if(!S.ac)S.ac={tp:a.tp,t:0,d:a.d,x:me.x,z:me.z};}
function emboscada(){var q=null,b=99;for(var i=0;i<30;i++){var c=livreLonge(me,4.5,11,false);if(c&&Math.abs(giro(camY,Math.atan2(c.x-me.x,c.z-me.z)))>1.5&&dist(c,me)<b){b=dist(c,me);q=c;}}if(!q)return;setTimeout(function(){if(modo!=='jogo'||!S)return;var z=zumbi(q,1);z.st='caca';z.perd=-3;z.ang=Math.atan2(me.x-z.x,me.z-z.z);geme(z,2,1);som.range(.6,lado(z));},1300);}
function fazendo(dt){var a=S.ac;if(!a)return;if(Math.hypot(me.x-a.x,me.z-a.z)>.5){S.ac=null;return;}a.t+=dt;if(Math.random()<dt*5)som.range(.18);if(a.t<a.d)return;S.ac=null;
  if(a.tp==='instala'){S.tem.forEach(function(i){S.inst.push(i);if(i===1)van.pneu.visible=true;});S.tem=[];som.pancada(.5);var r=restam();diz(r?(r===1?'Falta 1 peça':'Faltam '+r+' peças'):'Tudo pronto! Ligue o motor!');}
  if(a.tp==='liga'){S.fase='motor';S.mot=0;van.farol.color.set(0xfff0c0);som.range(.9);som.pancada(.8);cartao('Todos ouviram','O motor precisa esquentar. Aguente '+NV[nivel].mot+' segundos.',function(){zs.forEach(function(z){if(z.st==='vaga'||z.st==='parado'){z.st='caca';z.perd=-99;}});som.grito();});}}

/* ================= CLIMA E SUSTOS ================= */
var cor=0,mus=0,musI=0,pisca=0,ronco=0,ten=0,estranho=null;
function clima(dt,ch){
  ten+=((S.fase==='motor'?Math.max(.6,ch):ch)-ten)*Math.min(1,dt*2);som.clima(.17+.2*ten,ten);cor-=dt;if(cor<=0){cor=1.1-.7*ten;if(ten>.25||me.vida<30)som.coracao(.12+.45*Math.max(ten,me.vida<30?.6:0));}
  if(ten>.55){mus-=dt;if(mus<=0){mus=.17;som.nota([82.4,82.4,87.3,82.4,98,82.4,87.3,77.8][musI++%8]);}}if(S.fase==='motor'){ronco-=dt;if(ronco<=0){ronco=.12;som.tom('sawtooth',58,46,.14,.12*lim(1-dist(me,VAN)/40,.15,1),lado(VAN));}}
  if(pisca>0)pisca-=dt;S.sus-=dt;if(S.sus<=0&&S.fase==='busca'&&ch<.4){var q=NV[nivel].sus;S.sus=rnd(q[0],q[1]);var r=Math.random(),l=Math.random()<.5?-1:1;
    if(r<.22)som.arranha(.3,l*.9);else if(r<.42){pisca=1.1;som.range(.5,l*.7);}else if(r<.6)som.pancada(.7,l);else if(r<.8){for(var i=0;i<3;i++)geme({x:me.x+l*9,z:me.z,tp:1+i%2},9+i);}
    else if(!estranho){ /* alguém parado no fim da luz… e some */ for(i=0;i<16;i++){var a=camY+rnd(-.35,.35),d=rnd(9,14),x=me.x+Math.sin(a)*d,z=me.z+Math.cos(a)*d;if(alt(x,z)===0&&ve(me,{x:x,z:z})){var o={pele:'#6f8a5c',camisa:'#23272b',calca:'#1b1d20',tipo:3};o.face=MODS.est||(MODS.est=CI.texRosto(3,o.pele));estranho={g:CI.boneco(o),t:0,x:x,z:z};estranho.g.position.set(x,0,z);estranho.g.rotation.y=a+Math.PI;cena.add(estranho.g);som.arranha(.15,0);break;}}}}
  if(estranho){estranho.t+=dt;estranho.g.p.ca.rotation.z=.5*Math.sin(estranho.t*1.5);if(estranho.t>2.6||dist(estranho,me)<6){pisca=.5;som.pancada(.5);cena.remove(estranho.g);estranho=null;}}
}
/* ================= CÂMERA E LUZ ================= */
function camera(dt){
  var cp=Math.cos(camX),dx=Math.sin(camY)*cp,dz=Math.cos(camY)*cp,ob=.62,sx=Math.sin(camY),sz=Math.cos(camY);for(var w=0;w<2;w+=.4)if(alt(me.x-sz*.75+sx*w,me.z+sx*.75+sz*w)>me.y+1.8)ob=0;cam.ob=(cam.ob==null?ob:cam.ob)+(ob-(cam.ob||0))*Math.min(1,dt*9);var hx=me.x-sz*cam.ob,hz=me.z+sx*cam.ob,hy=me.y+1.95,D=innerWidth<innerHeight?5.1:4.2,d=D;if(alt(hx,hz)>me.y+1.8){hx=me.x;hz=me.z;}
  for(var q=.3;q<D;q+=.15){var y=hy+Math.sin(camX)*q+.15;if(alt(hx-dx*q,hz-dz*q)>y-.15){d=Math.max(.5,q-.35);break;}}
  cam.di=(cam.di||d)+(d-(cam.di||d))*(d<cam.di?1:Math.min(1,dt*5));var tr=calmo?0:S&&S.dor>.4?(S.dor-.4)*.25:0;
  cam.position.set(hx-dx*cam.di+rnd(-tr,tr),hy+Math.sin(camX)*cam.di+.15+rnd(-tr,tr),hz-dz*cam.di);cam.lookAt(hx+dx*6,hy-Math.sin(camX)*6+.1,hz+dz*6);eu.visible=cam.di>1.05;
  var fr=pisca>0&&!calmo?(Math.sin(pisca*15)>0?.25:1):1;foco.intensity=me.luz?2.9*fr:0;perto.intensity=(me.luz?.75:.4)*fr;foco.position.set(me.x+Math.sin(camY)*.3-Math.cos(camY)*-.35,me.y+1.5,me.z+Math.cos(camY)*.3-Math.sin(camY)*.35);foco.target.position.set(me.x+dx*12,me.y+1.3-Math.sin(camX)*9+.3,me.z+dz*12);perto.position.set(me.x-Math.sin(camY)*1.5,me.y+2.5,me.z-Math.cos(camY)*1.5);
  CI.tetos.forEach(function(t){var c=cam.position;t.o.visible=!(me.x>t.x0&&me.x<t.x1&&me.z>t.z0&&me.z<t.z1||c.x>t.x0&&c.x<t.x1&&c.z>t.z0&&c.z<t.z1);});
}
/* ================= CICLO ================= */
var ult=0,fT=0,lentos=0,media=.016,velho=-1;
function quadro(t){
  requestAnimationFrame(quadro);var bruto=(t-ult)/1000,dt=Math.min(.05,bruto||0);ult=t;if(document.hidden)return;
  /* celular mais lento: abre mão das sombras e de um pouco de nitidez */
  if(modo==='jogo'&&!pausa&&bruto<.3){media+=(bruto-media)*.03;if(media>.036&&(lentos+=dt)>2.5){lentos=0;media=.02;if(foco.castShadow){foco.castShadow=false;}else if(PR>.8){PR*=.8;mede();}}}
  if(modo==='jogo'){if(!pausa){S.t+=dt;anda(dt);fT-=dt;if(fT<=0){fT=.28;espalha(me,FP);}var ch=pensa(dt);if(modo!=='jogo')return;fazendo(dt);clima(dt,ch);
      if(S.sinal){S.sinal.t+=dt;fogo.intensity=2.2+Math.sin(t/40)*.7;if(Math.random()<dt*9)som.chi('highpass',3500,1,.12,.06);if(S.sinal.t>10){S.sinal=null;fogo.intensity=0;}}
      if(S.fase==='motor'){S.mot+=dt;if(S.mot>=NV[nivel].mot){S.fase='pronta';som.porta();diz('ENTRE NA VAN!');}}
      S.dor=Math.max(0,S.dor-dt*1.4);restos=restos.filter(function(q){q.t+=dt;q.vy-=14*dt;var p=q.g.position;p.x+=q.vx*dt;p.z+=q.vz*dt;p.y+=q.vy*dt;if(p.y<.2){p.y=.2;q.vy*=-.3;q.vx*=.6;q.vz*=.6;q.r*=.5;}q.g.rotation.x+=q.r*dt;q.g.rotation.z+=q.r*.6*dt;if(q.t>2.6)q.g.scale.multiplyScalar(.9);if(q.t>3.4){cena.remove(q.g);return false;}return true;});
      itens.forEach(function(i){i.g.rotation.y+=dt*1.5;i.g.position.y=.8+Math.sin(t/400)*.08;});}
    camera(dt);hud();}
  else if(modo==='fuga')filme(dt);else if(modo==='morte')jump(dt);else{menu3(t/1000);}
  if(modo!=='morte')R.render(cena,cam);
}
function menu3(t){if(modo==='fim')return;eu.visible=true;CI.tetos.forEach(function(x){x.o.visible=true;});var bx=43.5*C,bz=29.5*C,p=innerWidth<innerHeight;eu.position.set(bx,0,bz);eu.rotation.set(0,Math.sin(t*.4)*.25+Math.PI,0);var e=eu.p;e.pe.rotation.x=e.pd.rotation.x=0;e.be.rotation.x=-1.3;e.bd.rotation.x=-.2+Math.sin(t*1.4)*.05;e.ca.rotation.y=Math.sin(t*.7)*.4;
  cam.position.set(bx+(calmo?0:Math.sin(t*.2)*.4),1.5,bz-(p?4.6:4));cam.lookAt(bx+(p?0:-1.3),p?.75:1,bz);foco.intensity=2;foco.position.set(bx+1,3.4,bz-5);foco.target.position.set(bx,1.2,bz+4);perto.intensity=.3;perto.position.set(bx,2.5,bz-2);
  if(!zs.length){me=me||{x:bx,z:bz};[[-2.6,5,1],[2,4,1],[-.8,8,3],[3.4,8,2],[-4,9,1],[1.2,10,1]].forEach(function(q){var z=zumbi({x:bx+q[0],z:bz+q[1]},q[2]);z.st='caca';z.ang=Math.PI;});}zs.forEach(function(z){pose(z,.35,.016);});}
/* ---- morte: ele vem para cima da tela ---- */
var cj=$('cara'),jt=0,jz=1;
function morre(z){modo='morte';jt=0;jz=z.tp;solta();som.grito();vibra([300,60,300]);$('hud').classList.remove('on');cj.width=innerWidth;cj.height=innerHeight;cj.style.display='block';$('dor').style.opacity=0;}
var cq=document.createElement('canvas');cq.width=cq.height=64;
function jump(dt){jt+=dt;var g=cj.getContext('2d'),w=cj.width,h=cj.height,u=lim(jt/.13,0,1),s=Math.min(w,h)*(.35+u*.95+Math.sin(jt*3)*.05),tr=calmo?0:Math.max(0,1.4-jt)*16;g.fillStyle='#0a0302';g.fillRect(0,0,w,h);CI.rosto(cq.getContext('2d'),64,jz,jz===3?'#4f6a50':'#6f8a5c',lim(u*.8+.2*Math.sin(jt*18),0,1));g.imageSmoothingEnabled=false;g.save();g.translate(w/2+rnd(-tr,tr),h/2+rnd(-tr,tr));g.rotate(calmo?0:Math.sin(jt*9)*.05);g.drawImage(cq,-s/2,-s/2,s,s);g.restore();
  var v=g.createRadialGradient(w/2,h/2,s*.2,w/2,h/2,Math.max(w,h)*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(20,0,0,.95)');g.fillStyle=v;g.fillRect(0,0,w,h);if(jt>1.7){g.globalAlpha=lim((jt-1.7)/.5,0,1);g.fillStyle='#050807';g.fillRect(0,0,w,h);g.globalAlpha=1;}if(jt>2.3){cj.style.display='none';acaba(false);}}
/* ---- fuga ---- */
var ff=0,fz=[];
function fuga(){modo='fuga';ff=0;solta();$('hud').classList.remove('on');$('dor').style.opacity=0;limpa();eu.visible=false;foco.castShadow=false;van.position.set(19.8*C,0,49*C);som.pancada(.9);som.range(.7);fz=[];for(var i=0;i<14;i++){var z=zumbi({x:19.8*C+rnd(-2.6,4.5),z:51.5*C-rnd(0,4)},i%5===0?2:1);z.st='caca';z.ang=Math.PI;z.vv=rnd(4,6);fz.push(z);}var o=CI.boneco({pele:'#6f8a5c',camisa:'#4a4f56',calca:'#2a2e33',tipo:2});o.position.set(0,2.35,.6);o.scale.setScalar(.9);o.rotation.y=0;o.visible=false;van.add(o);van.carona=o;CI.tetos.forEach(function(t){t.o.visible=true;});}
function filme(dt){var a=ff;ff+=dt;function em(t){return a<t&&ff>=t;}var v=ff<1?ff*7:7;van.position.z-=v*dt;if(van.position.z<4*C)van.position.z=4*C;var z=van.position.z,x=van.position.x;van.position.y=calmo?0:Math.abs(Math.sin(ff*14))*.04;fz.forEach(function(q){q.z-=q.vv*dt;q.vv=Math.max(2,q.vv-dt*.9);pose(q,4,dt);});
  if(ff<4.6){cam.position.set(x+1.6,2.6,z-5.2);cam.lookAt(x,1.3,z+6);}else{cam.position.set(x+2.4,2.2,z+6.2-(ff-4.6)*.45);cam.lookAt(x,1.9,z);van.carona.visible=true;var c=van.carona.p;c.pe.rotation.x=c.pd.rotation.x=-1.5;van.carona.position.y=1.9;c.be.rotation.x=c.bd.rotation.x=-.5;van.carona.rotation.y=ff>6.8?lim((ff-6.8)*4,0,1)*.0:Math.PI;}
  foco.intensity=ff<4.6?2.2:1.3;foco.position.set(x+1,3.2,z-(ff<4.6?6:-8));foco.target.position.set(x,.8,z+(ff<4.6?8:-2));perto.position.set(x,3,z);perto.intensity=.8;ronco-=dt;if(ronco<=0){ronco=.1;som.tom('sawtooth',74,60,.12,.12);}if(Math.random()<dt*3)geme(sorte(fz),8);
  if(em(.4))legenda('Você conseguiu. A cidade ficou para trás.');if(em(4.6)){legenda('Mas tem mais alguém na van.');som.range(.6);}if(em(6.8)){som.viu();som.grito();}if(em(8.2)){van.remove(van.carona);van.carona=null;legenda('');acaba(true);}}
function legenda(t){$('leg').style.display=t?'block':'none';$('leg').textContent=t;}

/* ================= TELA ================= */
var msgT;function diz(s,mau){var m=$('msg');m.textContent=s;m.className='on'+(mau?' mau':'');clearTimeout(msgT);msgT=setTimeout(function(){m.className=mau?'mau':'';},2700);}
function cartao(t,s,f){pausa=true;solta();$('kT').textContent=t;$('kS').textContent=s;$('cart').classList.add('on');som.pancada(.7);var ok=0;function vai(){if(ok)return;ok=1;$('cart').classList.remove('on');$('cart').onclick=null;pausa=false;f&&f();}setTimeout(vai,4200);setTimeout(function(){if(!ok)$('cart').onclick=vai;},600);}
function alvoAtual(){if(S.fase!=='busca')return{x:VAN.x,z:VAN.z,n:'van'};if(S.tem.length>1||S.tem.length&&S.tem.length>=restam()||!restam())return{x:VAN.x,z:VAN.z,n:'van'};var b=null,m=1e9;itens.forEach(function(t){if(typeof t.tp!=='number')return;var d=dist(t,me);if(d<m){m=d;b={x:t.x,z:t.z,n:PECAS[t.tp].n.toLowerCase()+' ('+PECAS[t.tp].l+')'};}});return b;}
var hudT='';
function hud(){$('bV').style.width=lim(me.vida,0,100)+'%';$('bF').style.width=me.fol*100+'%';$('dor').style.opacity=Math.max(S.dor*.9,me.vida<30?.35+.15*Math.sin(S.t*5):0);
  var s=S.fase==='busca'?PECAS.map(function(p,i){return S.inst.indexOf(i)>=0?'o':S.tem.indexOf(i)>=0?'n':'-';}).join(''):S.fase+Math.ceil(NV[nivel].mot-S.mot);if(s!==hudT){hudT=s;var l=$('lista');l.textContent='';if(S.fase==='busca')PECAS.forEach(function(p,i){var e=document.createElement('div'),o=s[i];e.className=o==='o'?'ok':o==='n'?'na':'';e.textContent=(o==='o'?'✓ ':o==='n'?'● ':'○ ')+p.n;l.appendChild(e);});else{l.textContent=S.fase==='motor'?'Motor: '+Math.max(0,Math.ceil(NV[nivel].mot-S.mot))+' s':'Entre na van!';}}
  var a=alvoAtual();if(a){var g=giro(camY,Math.atan2(a.x-me.x,a.z-me.z));$('alvo').firstElementChild.style.transform='rotate('+(-g)+'rad)';$('alvo').lastElementChild.textContent=a.n+' · '+Math.round(dist(a,me))+' m';}
  var c=S.ac?null:acao();$('aA').style.display=c?'block':'none';if(c)$('aA').textContent=c.t;$('prog').style.display=S.ac?'block':'none';if(S.ac)$('prog').firstElementChild.style.width=S.ac.t/S.ac.d*100+'%';$('aS').lastElementChild.textContent=S.sin;$('aS').style.opacity=S.sin?1:.45;}
function mostra(n){modo=n;['menu','como','fim'].forEach(function(k){$(k).classList.toggle('on',k===n);});$('hud').classList.toggle('on',n==='jogo');if(n!=='jogo'){som.clima(.06,0);if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();}}
function acaba(g){mostra('fim');limpa();legenda('');$('zT').textContent=g?'Você fugiu':'Pegaram você';$('zT').style.color=g?'var(--z)':'var(--v)';$('zD').textContent=g?'Pelo menos até a próxima parada.':sorte(['Bata e saia de perto antes de ele levantar.','Apague a lanterna quando estiver parado.','Guarde sinalizadores para a hora do motor.','Correr faz barulho. Ande perto deles.']);$('n1').textContent=S.inst.length+'/4';$('n2').textContent=(S.t/60|0)+':'+('0'+(S.t%60|0)).slice(-2);$('n3').textContent=S.mortos;g?som.ganhou():som.perdeu();}
function setN(n){nivel=n;ls('van_nivel',n);[].forEach.call($('medo').children,function(e,k){e.setAttribute('aria-pressed',k===n);});}
[].forEach.call($('medo').children,function(e,k){e.onclick=function(){som.liga();setN(k);};});
$('bJ').onclick=$('bD').onclick=function(){som.liga();novo();};$('bC').onclick=function(){mostra('como');};$('bV2').onclick=function(){mostra('menu');};$('bM').onclick=function(){limpa();mostra('menu');};
var cert=0;$('aX').onclick=function(){if(Date.now()-cert<2600){limpa();return mostra('menu');}cert=Date.now();diz('Toque no ✕ de novo para sair');};
/* controles */
function solta(){joy=olha=null;segura=0;tec={};$('joy').style.display='none';$('aC').classList.remove('on');}
cv.addEventListener('pointerdown',function(e){som.liga();if(modo!=='jogo'||pausa)return;if(e.pointerType==='mouse'){if(document.pointerLockElement===cv){golpe();return;}try{var p=cv.requestPointerLock();p&&p.catch&&p.catch(function(){});}catch(x){}olha={id:e.pointerId,x:e.clientX,y:e.clientY};return;}
  try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.clientX<innerWidth*.45&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};var j=$('joy');j.style.cssText='display:block;left:'+e.clientX+'px;top:'+e.clientY+'px';j.firstElementChild.style.transform='';}else if(!olha)olha={id:e.pointerId,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',function(e){if(modo!=='jogo')return;if(document.pointerLockElement===cv){camY-=e.movementX*.0026;camX=lim(camX+e.movementY*.0022,-.35,.75);return;}
  if(joy&&joy.id===e.pointerId){var x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y);if(l>52){x*=52/l;y*=52/l;}joy.dx=x/52;joy.dy=y/52;$('joy').firstElementChild.style.transform='translate('+x+'px,'+y+'px)';}
  else if(olha&&olha.id===e.pointerId){camY-=(e.clientX-olha.x)*.0075;camX=lim(camX+(e.clientY-olha.y)*.005,-.35,.75);olha.x=e.clientX;olha.y=e.clientY;}});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(joy&&joy.id===e.pointerId){joy=null;$('joy').style.display='none';}if(olha&&olha.id===e.pointerId)olha=null;});});
function toque(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();f(e);});$(id).addEventListener('click',function(e){if(e.detail===0)f(e);});}
toque('aB',golpe);toque('aP',pula);toque('aS',sinaliza);toque('aA',age);toque('aL',function(){me.luz^=1;som.passo(.3);$('aL').classList.toggle('on',!!me.luz);});toque('aC',function(e){segura=segura?0:1;$('aC').classList.toggle('on',!!segura);});
addEventListener('keydown',function(e){if(modo!=='jogo')return;if(/^Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;tec[e.code]=1;if(e.code==='Space')pula();if(e.code==='KeyE'||e.code==='Enter')age();if(e.code==='KeyF')$('aL').click();if(e.code==='KeyQ')sinaliza();if(e.code==='KeyJ')golpe();});
addEventListener('keyup',function(e){tec[e.code]=0;});addEventListener('blur',solta);addEventListener('contextmenu',function(e){if(modo==='jogo')e.preventDefault();});
if(!/gagaguigui|localhost|^127\./.test(location.hostname))$('bS').href='https://gagaguigui.com.br/';
setN(nivel);vesteEu();mede();
if(/^localhost$|^127\./.test(location.hostname))window.__v={S:function(){return S;},me:function(){return me;},zs:function(){return zs;},itens:function(){return itens;},modo:function(){return modo;},pausa:function(){return pausa;},R:R,H:H,FP:FP,N:N,C:C,VAN:VAN,PECAS:PECAS,segue:segue,espalha:espalha,FS:FS,cam:function(y,x){camY=y;if(x!=null)camX=x;},age:age,golpe:golpe,zumbi:zumbi,nivel:setN,alvo:alvoAtual,corre:function(v){segura=v;},joy:function(j){joy=j;},sinaliza:sinaliza,fuga:fuga};
requestAnimationFrame(quadro);
})();
