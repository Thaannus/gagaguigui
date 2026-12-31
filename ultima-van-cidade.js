/* ultima-van-cidade.js — a cidade em blocos, os bonecos e os zumbis */
(function(){
'use strict';
var C=1.5,N=64,Hh=new Float32Array(N*N),K=16,TAU=Math.PI*2;
var sem=11;function r(){sem=(sem*16807)%2147483647;return sem/2147483647;}
var grupo=new THREE.Group(),pedacos={},tetos=[],casas=[],placas=[];
/* ---- blocos juntados em pedaços grandes, para ficar leve ---- */
var cor=new THREE.Color();
function malha(){return{p:[],n:[],c:[],i:[]};}
var FACES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function bloco(m,x,y,z,w,h,d,hex,v){
  cor.set(hex);var q=1+(r()-.5)*(v==null?.1:v),R=cor.r*q,G=cor.g*q,B=cor.b*q;
  FACES.forEach(function(f,k){if(k===3)return;var b=m.p.length/3,ax=k<2?[0,0,1]:[1,0,0],ay=k<2||k>3?[0,1,0]:[0,0,1];
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(s){m.p.push(x+(f[0]+ax[0]*s[0]+ay[0]*s[1])*w/2,y+(f[1]+ax[1]*s[0]+ay[1]*s[1])*h/2,z+(f[2]+ax[2]*s[0]+ay[2]*s[1])*d/2);m.n.push(f[0],f[1],f[2]);var e=k>3||k<2?(s[1]<0?.82:1):1;m.c.push(R*e,G*e,B*e);});
    /* ordem dos cantos: a frente do lado precisa olhar para fora */
    var cx=ax[1]*ay[2]-ax[2]*ay[1],cy=ax[2]*ay[0]-ax[0]*ay[2],cz=ax[0]*ay[1]-ax[1]*ay[0];cx*f[0]+cy*f[1]+cz*f[2]>0?m.i.push(b,b+1,b+2,b,b+2,b+3):m.i.push(b,b+2,b+1,b,b+3,b+2);});
}
var matB=new THREE.MeshLambertMaterial({vertexColors:true});
function pronta(m){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));g.setIndex(m.i);var o=new THREE.Mesh(g,matB);o.castShadow=o.receiveShadow=true;return o;}
function ped(x,z){var k=(x/C/K|0)+'_'+(z/C/K|0);return pedacos[k]||(pedacos[k]=malha());}
function deco(x,y,z,w,h,d,hex,v){bloco(ped(x,z),x,y,z,w,h,d,hex,v);}            // só enfeite (metros)
function solido(cx,cz,cw,cd,h,hex,y0){                                       // ocupa casas da grade
  for(var i=cx;i<cx+cw;i++)for(var j=cz;j<cz+cd;j++)Hh[j*N+i]=Math.max(Hh[j*N+i],h+(y0||0));
  bloco(ped((cx+cw/2)*C,(cz+cd/2)*C),(cx+cw/2)*C,(y0||0)+h/2,(cz+cd/2)*C,cw*C,h,cd*C,hex);}
function marca(cx,cz,cw,cd,h){for(var i=cx;i<cx+cw;i++)for(var j=cz;j<cz+cd;j++)Hh[j*N+i]=h;}
var PA=3.4;
function predio(nome,x,z,w,d,cp,ct,portas,piso){
  function ab(i,j){return portas.some(function(p){var L=p[2]||2;return p[0]==='n'&&j===z&&i>=p[1]&&i<p[1]+L||p[0]==='s'&&j===z+d-1&&i>=p[1]&&i<p[1]+L||p[0]==='o'&&i===x&&j>=p[1]&&j<p[1]+L||p[0]==='l'&&i===x+w-1&&j>=p[1]&&j<p[1]+L;});}
  for(var i=x;i<x+w;i++)for(var j=z;j<z+d;j++){if(i>x&&i<x+w-1&&j>z&&j<z+d-1)continue;var X=(i+.5)*C,Z=(j+.5)*C;
    if(ab(i,j)){deco(X,PA-.45,Z,C,.9,C,cp);continue;}solido(i,j,1,1,PA,cp);
    var jan=(i+j)%3===0,tab=r()<.4;if(jan){var hz=j===z?-1:j===z+d-1?1:0,hx=i===x?-1:i===x+w-1?1:0;if(hx&&hz)continue;
      deco(X+hx*(C/2+.02),1.8,Z+hz*(C/2+.02),hx?.08:1.05,1.1,hz?.08:1.05,'#0a0f12',0);if(tab)[-.25,.2].forEach(function(o){deco(X+hx*(C/2+.08),1.8+o,Z+hz*(C/2+.08),hx?.08:1.35,.2,hz?.08:1.35,'#5b4630');});}}
  var t=malha(),mx=(x+w/2)*C,mz=(z+d/2)*C;bloco(t,mx,PA+.15,mz,w*C+.5,.3,d*C+.5,ct);bloco(t,mx,PA+.5,mz,w*C*.5,.5,d*C*.4,ct);var o=pronta(t);grupo.add(o);tetos.push({o:o,x0:x*C,x1:(x+w)*C,z0:z*C,z1:(z+d)*C});
  casas.push({n:nome,x:x,z:z,w:w,d:d,piso:piso});
  if(nome){var p=portas[0],L=(p[2]||2)/2,sx=p[0]==='o'?x:p[0]==='l'?x+w:p[1]+L,sz=p[0]==='n'?z:p[0]==='s'?z+d:p[1]+L,ry={n:Math.PI,s:0,l:Math.PI/2,o:-Math.PI/2}[p[0]];
    placa(nome,sx*C+(p[0]==='l'?.12:p[0]==='o'?-.12:0),PA-.15,sz*C+(p[0]==='s'?.12:p[0]==='n'?-.12:0),ry);}
}
function placa(tx,x,y,z,ry){var c=document.createElement('canvas');c.width=512;c.height=128;var g=c.getContext('2d');g.fillStyle='#d9d4c2';g.fillRect(0,0,512,128);g.fillStyle='#1a1d1a';g.font='bold 62px "Archivo Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(tx,256,68,480);
  g.globalAlpha=.35;for(var i=0;i<26;i++){g.fillStyle=i%2?'#5b3a22':'#20251f';g.fillRect(r()*512,r()*128,r()*60,r()*9);}
  var m=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.05),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);m.rotation.y=ry;grupo.add(m);placas.push(m);}
function carro(cx,cz,deitado,hex){var w=deitado?3:2,d=deitado?2:3,x=(cx+w/2)*C,z=(cz+d/2)*C;marca(cx,cz,w,d,1.05);
  function b(a,y,c,l,h,p,k,v){deitado?deco(x+a,y,z+c,l,h,p,k,v):deco(x+c,y,z+a,p,h,l,k,v);}
  b(0,.7,0,4.2,.7,2,hex);b(-.2,1.25,0,2.2,.6,1.8,hex);b(-.2,1.27,0,2.24,.38,1.5,'#0b1013',0);b(-.2,1.27,0,1.9,.38,1.84,'#0b1013',0);[-1.35,1.35].forEach(function(a){[-.95,.95].forEach(function(c){b(a,.35,c,.7,.7,.25,'#101010',0);});});}
function arvore(cx,cz){var x=(cx+.5)*C,z=(cz+.5)*C,h=3+r()*1.6;Hh[cz*N+cx]=5;deco(x,h/2,z,.45,h,.45,'#3a2b20');[[0,0],[1,.3],[-.9,-.5],[.2,1]].forEach(function(o,i){if(i&&r()<.35)return;var s=1.3+r();deco(x+o[0],h+.2+r()*.8,z+o[1],s,.9+r()*.6,s,r()<.5?'#26352a':'#33402a');});if(r()<.5)deco(x+.8,h*.7,z,1.4,.16,.16,'#3a2b20');}
function caixa(cx,cz,h){solido(cx,cz,1,1,h||1,'#6d5636');deco((cx+.5)*C,(h||1)*.5,(cz+.5)*C,C+.05,.14,C+.05,'#4a3922');}
function estante(cx,cz,cw,cd,k){marca(cx,cz,cw,cd,2.1);var x=(cx+cw/2)*C,z=(cz+cd/2)*C,w=cw*C-.3,d=cd*C-.3;deco(x,1.05,z,w,2.1,d,'#4b4f4a');[.45,1.05,1.65].forEach(function(y){for(var i=0;i<Math.max(cw,cd)*2;i++){if(r()<.45)continue;var o=(i+.5)/(Math.max(cw,cd)*2)-.5;deco(cw>cd?x+o*w:x,y,cw>cd?z:z+o*d,cw>cd?.45:d+.12,.4,cw>cd?d+.12:.45,['#8a3b2c','#b99a3a','#3d6a7a','#7b7f6a'][r()*4|0]);}});}
function poste(cx,cz,dx){var x=(cx+.5)*C,z=(cz+.5)*C;Hh[cz*N+cx]=6;deco(x,2.4,z,.18,4.8,.18,'#30363a');deco(x+dx*.7,4.75,z,1.5,.14,.2,'#30363a');}

/* ================= PLANTA (64 x 64 casas de 1,5 m) ================= */
for(var i=0;i<N;i+=1){[[i,0],[i,N-1],[0,i],[N-1,i]].forEach(function(p){Hh[p[1]*N+p[0]]=6;});}
for(i=0;i<N;i+=4)['#5a3a30','#33474f','#4a4d3a','#5b5140'].forEach(function(k,j){var a=(i+2)*C;if(j===0)deco(a,2,C/2,4*C-.1,4,C,k);if(j===1)deco(a,2,(N-.5)*C,4*C-.1,4,C,k);if(j===2)deco(C/2,2,a,C,4,4*C-.1,k);if(j===3)deco((N-.5)*C,2,a,C,4,4*C-.1,k);});
predio('ESCOLA',3,3,14,13,'#8a7a5c','#4a3a30',[['s',9],['l',8]],'#5d5a4c');
solido(4,8,4,1,PA,'#7a6c52');solido(10,8,4,1,PA,'#7a6c52');[[5,5],[7,5],[11,5],[13,5],[5,11],[7,11],[12,11],[14,12]].forEach(function(p){solido(p[0],p[1],1,1,.85,'#6a5335');});estante(4,13,2,1);
predio('CASA 1',26,4,6,8,'#6b5a5a','#3b2b2b',[['s',28]],'#4c4034');predio('CASA 2',34,4,6,8,'#56636b','#2b3238',[['s',36]],'#4c4034');
solido(27,5,2,2,.7,'#7b3a3a');solido(30,8,1,1,.8,'#6a5335');solido(37,5,2,2,.7,'#3a4f7b');estante(35,8,1,2);
predio('HOSPITAL',47,3,14,13,'#9aa39c','#4a5552',[['s',53],['o',9]],'#69736d');
solido(48,7,4,1,PA,'#87918a');solido(54,7,6,1,PA,'#87918a');[[49,4],[52,4],[56,4],[59,4],[56,9],[59,9],[56,12],[59,12]].forEach(function(p){marca(p[0],p[1],1,2,.8);deco((p[0]+.5)*C,.45,(p[1]+1)*C,1.1,.5,2.5,'#b9beb6');deco((p[0]+.5)*C,.75,(p[1]+.5)*C,.8,.18,.6,'#dfe2da');});
predio('CASA 3',3,26,8,7,'#5f6b52','#2f3528',[['l',29]],'#4c4034');predio('CASA 4',3,35,8,6,'#6d5f48','#3a3024',[['l',37]],'#4c4034');solido(4,27,2,2,.7,'#53407b');estante(6,31,2,1);solido(4,38,1,2,.8,'#6a5335');
predio('CINEMA',47,26,14,12,'#5a3140','#2b1a22',[['o',31],['s',53]],'#41303a');for(i=0;i<3;i++){solido(50,28+i*3,3,1,.8,'#7b2430');solido(55,28+i*3,3,1,.8,'#7b2430');}deco(60*C-.1,1.9,32*C,.1,2.4,8,'#c9ccc2',0);
predio('MERCADO',3,47,14,13,'#7c6a40','#3f3a2a',[['l',52],['n',8]],'#66655a');[50,53,56].forEach(function(z){estante(5,z,4,1);estante(11,z,4,1);});solido(4,58,3,1,1,'#5b5f5a');
predio('GARAGEM',26,47,13,13,'#565c5e','#2c3133',[['n',31,4],['o',56]],'#4a4c4a');estante(36,49,1,3);caixa(36,57);caixa(37,57,1.6);caixa(27,49);solido(28,58,3,1,1,'#4a3a28');
predio('POSTO',54,50,8,9,'#87604a','#4a2c20',[['o',54]],'#5e5a50');estante(58,52,2,1);estante(57,56,3,1);
marca(49,50,1,1,1.6);marca(49,55,1,1,1.6);[50.5,55.5].forEach(function(z){deco(49.5*C,.8,z*C,.9,1.6,.7,'#a83a2a');deco(49.5*C,1.2,z*C,.94,.4,.74,'#0b1013',0);});Hh[53*N+49]=5;deco(49.5*C,2.2,53.5*C,.4,4.4,.4,'#8b8f8a');deco(49.5*C,4.5,53*C,5.4,.35,11,'#a83a2a');
// praça
solido(31,31,2,2,1,'#6e736d');deco(32*C,1.9,32*C,1,1.8,.7,'#59625b');deco(32*C,3.1,32*C,.7,.7,.7,'#59625b');deco(32*C+.8,2.5,32*C,1,.3,.3,'#59625b');
[[27,27],[36,27],[27,36],[37,37],[29,33],[35,29],[26,31],[38,33],[31,38]].forEach(function(p){arvore(p[0],p[1]);});[[29,29],[34,34],[34,37]].forEach(function(p){solido(p[0],p[1],2,1,.55,'#5b4630');});
[[13,27],[14,33],[13,38],[33,14],[26,14],[39,15],[17,17],[46,17],[46,39],[60,40],[18,61],[41,61],[61,46]].forEach(function(p){if(!Hh[p[1]*N+p[0]])arvore(p[0],p[1]);});
[[20,8,0,'#7a2f2a'],[21,28,0,'#3f5661'],[42,12,0,'#6e6a4a'],[43,34,0,'#4a4a4f'],[27,20,1,'#7b5a2a'],[35,22,1,'#4c6350'],[8,21,1,'#5b5f66'],[52,20,1,'#7a2f2a'],[25,43,1,'#40506b'],[50,43,1,'#6b6157'],[10,42,1,'#5a3140'],[20,50,0,'#6e6a4a'],[42,54,0,'#3f5661']].forEach(function(p){carro(p[0],p[1],p[2],p[3]);});
[[18,24,1],[24,18,-1],[40,24,1],[46,24,-1],[18,40,1],[24,46,1],[40,46,1],[46,46,-1],[18,6,1],[46,58,-1]].forEach(function(p){if(!Hh[p[1]*N+p[0]])poste(p[0],p[1],p[2]);});
[[22,17],[41,28],[23,33],[45,14],[33,44],[14,22],[57,42],[23,56]].forEach(function(p,i){if(!Hh[p[1]*N+p[0]])caixa(p[0],p[1],i%2?1:.8);});
for(i=0;i<130;i++){var lx=(2+r()*60),lz=(2+r()*60);if(!Hh[(lz|0)*N+(lx|0)])deco(lx*C,.06,lz*C,.2+r()*.5,.1,.2+r()*.5,['#77736a','#4f5a50','#6a4a3a'][r()*3|0]);}
for(var kk in pedacos)grupo.add(pronta(pedacos[kk]));
/* chão pintado */
(function(){var c=document.createElement('canvas'),e=16;c.width=c.height=N*e;var g=c.getContext('2d'),i;g.fillStyle='#4d573f';g.fillRect(0,0,N*e,N*e);
  for(i=0;i<5200;i++){g.fillStyle=i%2?'rgba(20,26,16,.35)':'rgba(90,96,66,.2)';g.fillRect((i*7919)%(N*e),(i*104729)%(N*e),6,6);}
  g.fillStyle='#7d7e76';[17.5,39.5].forEach(function(a){g.fillRect(a*e,0,7*e+(a>20?8:0),N*e);g.fillRect(0,a*e,N*e,7*e+(a>20?8:0));});g.fillStyle='#45494b';[19,41].forEach(function(a){g.fillRect(a*e,0,5*e,N*e);});[19,41].forEach(function(a){g.fillRect(0,a*e,N*e,5*e);});
  g.fillStyle='#a79f6a';[21.4,43.4].forEach(function(a){for(i=0;i<N;i+=3){g.fillRect(a*e,i*e,3,1.5*e);g.fillRect(i*e,a*e,1.5*e,3);}});g.fillStyle='#5c5d56';g.fillRect(25*e,25*e,15*e,15*e);g.fillStyle='#3c4433';g.fillRect(27*e,27*e,11*e,11*e);
  g.fillStyle='#55575a';g.fillRect(46*e,47*e,8*e,14*e);g.fillRect(30*e,45*e,6*e,3*e);
  casas.forEach(function(k){g.fillStyle=k.piso;g.fillRect(k.x*e,k.z*e,k.w*e,k.d*e);g.strokeStyle='rgba(0,0,0,.25)';for(i=0;i<k.w;i++)for(var j=0;j<k.d;j++)g.strokeRect((k.x+i)*e,(k.z+j)*e,e,e);});
  g.fillStyle='rgba(12,14,12,.45)';for(i=0;i<70;i++){g.beginPath();g.ellipse((i*3571)%(N*e),(i*7411)%(N*e),8+i%5*7,5+i%4*5,i,0,TAU);g.fill();}
  var t=new THREE.CanvasTexture(c);t.anisotropy=4;var m=new THREE.Mesh(new THREE.PlaneGeometry(N*C,N*C),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(N*C/2,0,N*C/2);m.receiveShadow=true;grupo.add(m);})();

/* ================= VAN ================= */
function van(){var g=new THREE.Group(),m=malha();function b(x,y,z,w,h,d,k,v){bloco(m,x,y,z,w,h,d,k,v);}
  b(0,1.35,.35,2.1,1.7,3.6,'#c9c3ae');b(0,1,-1.9,2.1,1,1.1,'#c9c3ae');b(0,.95,.1,2.16,.22,5,'#a1402a');b(0,1.75,-1.46,1.8,.7,.06,'#0f1a20',0);[-1.06,1.06].forEach(function(x){b(x,1.75,-.8,.06,.6,.9,'#0f1a20',0);b(x,1.75,.6,.06,.6,1.4,'#0f1a20',0);});b(0,1.75,2.16,1.5,.6,.06,'#0f1a20',0);b(0,.6,-2.5,2.2,.25,.2,'#4b4f4a');b(0,.6,2.22,2.2,.25,.2,'#4b4f4a');b(0,2.3,.4,1.6,.1,2.6,'#6b6a5c');
  g.add(pronta(m));function roda(x,z){var o=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,10),new THREE.MeshLambertMaterial({color:0x111111}));o.rotation.z=Math.PI/2;o.position.set(x,.42,z);g.add(o);return o;}
  roda(-1,-1.6);roda(1,-1.6);roda(-1,1.6);g.pneu=roda(1,1.6);var f=new THREE.MeshBasicMaterial({color:0x3a3a30});[-.75,.75].forEach(function(x){var o=new THREE.Mesh(new THREE.BoxGeometry(.4,.25,.06),f);o.position.set(x,1,-2.47);g.add(o);});g.farol=f;return g;}

/* ================= BONECOS DE BLOCO ================= */
var GB=new THREE.BoxGeometry(1,1,1),mc={};
function lam(k){return mc[k]||(mc[k]=new THREE.MeshLambertMaterial({color:k}));}
function rosto(ctx,s,tipo,pele,ab){ // desenha a cara num quadrado de lado s
  var g=ctx,u=s/64;g.fillStyle=pele;g.fillRect(0,0,s,s);function q(x,y,w,h,k){g.fillStyle=k;g.fillRect(x*u,y*u,w*u,h*u);}
  if(!tipo){q(17,24,7,12,'#14110f');q(40,24,7,12,'#14110f');q(19,26,3,4,'#fff');q(42,26,3,4,'#fff');q(24,46,16,3,'#3a1f18');q(16,19,9,2,'#3a2a20');q(39,19,9,2,'#3a2a20');return;}
  g.fillStyle='rgba(20,30,18,.4)';for(var i=0;i<16;i++)g.fillRect((i*23%61)*u,(i*37%59)*u,(3+i%5)*u,(2+i%4)*u);
  q(11,17,17,18,'#0a0c08');q(37,19,16,16,'#0a0c08');q(8,13,22,5,'#28311f');q(35,14,22,5,'#28311f');
  var e=tipo===3?'#ff3a1c':tipo===2?'#ffd23a':'#f2f6c8';q(17,23,6,6,e);q(42,24,5,5,e);
  var a=ab||.25,y=42,h=5+a*17;q(12,y,40,h,'#120506');for(i=0;i<8;i++){q(13+i*5,y,3,2+(i*7%4)+a*2,'#c9c4a0');if(i%3!==1)q(14+i*5,y+h-(2+(i*5%4)),3,2+(i*5%4),'#a9a480');}
  q(49,36,3,16,'#28311f');q(5,40,8,2,'#28311f');}
function texRosto(tipo,pele){var c=document.createElement('canvas');c.width=c.height=64;rosto(c.getContext('2d'),64,tipo,pele);var t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return tipo?new THREE.MeshLambertMaterial({map:t}):new THREE.MeshLambertMaterial({map:t});}
var olhoM=[null,new THREE.MeshBasicMaterial({color:0xf2f6c8}),new THREE.MeshBasicMaterial({color:0xffd23a}),new THREE.MeshBasicMaterial({color:0xff3a1c})];
var pivoB=new THREE.BoxGeometry(1,1,1);pivoB.translate(0,-.5,0);
function boneco(o){ // o:{pele,camisa,calca,cabelo,est,tipo}
  var g=new THREE.Group(),p={};function pc(n,geo,mat,w,h,d,x,y,z,pai){var m=new THREE.Mesh(geo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;(pai||g).add(m);p[n]=m;return m;}
  var pe=lam(o.pele),cs=lam(o.camisa),cl=lam(o.calca);
  pc('pe',pivoB,cl,.37,.74,.38,-.2,.74,0);pc('pd',pivoB,cl,.37,.74,.38,.2,.74,0);pc('to',GB,cs,.8,.78,.42,0,1.13,0);
  p.be=new THREE.Group();p.bd=new THREE.Group();[['be',-.56],['bd',.56]].forEach(function(b){p[b[0]].position.set(b[1],1.5,0);g.add(p[b[0]]);pc(b[0]+'1',pivoB,cs,.3,.38,.36,0,0,0,p[b[0]]);pc(b[0]+'2',pivoB,pe,.28,.4,.34,0,-.37,0,p[b[0]]);});
  p.ca=new THREE.Group();p.ca.position.set(0,1.54,0);g.add(p.ca);var fr=o.face||(o.face=texRosto(o.tipo||0,o.pele));var h=new THREE.Mesh(GB,[pe,pe,pe,pe,fr,pe]);h.scale.set(.58,.56,.56);h.position.y=.28;h.castShadow=true;p.ca.add(h);p.he=h;
  if(o.tipo)[[-.1,.33],[.12,.32]].forEach(function(e){var m=new THREE.Mesh(GB,olhoM[o.tipo]);m.scale.set(.06,.06,.02);m.position.set(e[0],e[1],.29);p.ca.add(m);});
  if(o.cabelo){var k=lam(o.cabelo);function cb(w,H,d,x,y,z){var m=new THREE.Mesh(GB,k);m.scale.set(w,H,d);m.position.set(x,y,z);p.ca.add(m);}
    if(o.est!==3)cb(.64,.16,.62,0,.56,0);if(o.est===0){cb(.64,.3,.14,0,.42,-.26);}if(o.est===1){cb(.66,.95,.16,0,.1,-.27);cb(.12,.7,.4,-.32,.22,-.08);cb(.12,.7,.4,.32,.22,-.08);}if(o.est===2){cb(.64,.3,.14,0,.42,-.26);cb(.2,.6,.2,0,.3,-.42);}if(o.est===3){cb(.68,.2,.66,0,.55,0);cb(.5,.06,.3,0,.49,.4);}}
  g.p=p;return g;}
var LIVRE=[];for(i=0;i<N*N;i++)if(!Hh[i])LIVRE.push(i);
window.Cidade={C:C,N:N,H:Hh,grupo:grupo,tetos:tetos,casas:casas,van:van,boneco:boneco,rosto:rosto,texRosto:texRosto,GB:GB,lam:lam,LIVRE:LIVRE};
})();
