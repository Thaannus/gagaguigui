/* montanha-trilho.js — o trilho, o trem e o cenário da "Montanha-Russa do Medo".
   O passeio é igual para todo mundo: a posição do trem só depende do relógio. */
(function(){
'use strict';
var A=Arte,V=THREE.Vector3,TAU=Math.PI*2,DUR=108/* igual ao montanha.php */,sem=7;
function rn(){sem=(sem*16807)%2147483647;return sem/2147483647;}function ra(a,b){return a+rn()*(b-a);}
function lim(v,a,b){return v<a?a:v>b?b:v;}
/* ---- pontos: x, altura, z, nome do trecho que começa ali ---- */
var PT=[[0,2,-24],[0,2,-8],[0,2,10,'estacao'],[0,2,25],[6,2,38],[20,3,46,'subida'],[36,8,46],[56,18,46],[76,28,46],[92,33,44],[103,34,35,'topo'],[107,32,22],[108,23,8,'queda'],[107,8,-6],[106,2.6,-20],[104,3,-34,'bosque'],[98,9,-48],[86,10,-58],[70,4,-62],[54,3,-62],[41,3,-62,'volta']];
(function(){for(var i=0;i<=8;i++){var a=i/8*TAU;PT.push([30-9*Math.sin(a),12-9*Math.cos(a),-62-5*i/8]);}})();
PT=PT.concat([[16,3,-67.5,'saida'],[0,3.4,-69],[-16,5,-70,'boca'],[-32,8,-66],[-44,6,-56],[-50,3.4,-42],[-53,6,-28,'parque'],[-47,10,-14],[-54,8,0],[-64,5.4,10],[-67,5,24,'parada'],[-63,7,40,'fuga'],[-51,14,54],[-34,12,62],[-19,4.5,61],[-11,3,50],[-17,5,38],[-29,8,27],[-35,8,12],[-29,6,-4],[-22,4,-18],[-21,3,-33],[-12,2.2,-45],[-3,2,-42,'fim'],[0,2,-32]]);
var cur=new THREE.CatmullRomCurve3(PT.map(function(p){return new V(p[0],p[1],p[2]);}),true,'centripetal');cur.arcLengthDivisions=3000;
var L=cur.getLength(),N=2000,DS=L/N,pos=[],tan=[],cima=[],lado=[],i,k;
for(i=0;i<N;i++){pos.push(cur.getPointAt(i/N));}
for(i=0;i<N;i++)tan.push(pos[(i+1)%N].clone().sub(pos[(i+N-1)%N]).normalize());
var M={};PT.forEach(function(p){if(!p[3])return;var b=1e9,q=0;for(i=0;i<N;i++){var d=Math.hypot(pos[i].x-p[0],pos[i].y-p[1],pos[i].z-p[2]);if(d<b){b=d;q=i;}}M[p[3]]=q*DS;});
var S0=M.estacao;function rel(s){return((s-S0)%L+L)%L;}var ORD=['subida','topo','queda','bosque','volta','saida','boca','parque','parada','fuga','fim'];ORD.forEach(function(n){M[n]=rel(M[n]);});
function trecho(r){var t='estacao';for(var i=0;i<ORD.length;i++)if(r>=M[ORD[i]])t=ORD[i];return t;}
/* ---- relógio: quanto o trem andou em cada instante ---- */
var TB=[],PAR={},PASSO=.05;(function(){var r=0,v=0,t=0,dt=.01,PV=[],esp=0,pr=M.parada+6;PAR.r=pr;
  for(var g=0;g<40000&&r<L-.02;g++){if(g%5===0)TB.push(r);var h=pos[Math.floor((r+S0)/DS)%N].y,c=trecho(r),vt=Math.sqrt(19.6*Math.max(.5,35-h))*.78,ac=9;
    if(c==='estacao'){vt=6;ac=2.2;}else if(c==='subida'){vt=4.6;ac=4;}else if(c==='topo')vt=5.5;else if(c==='volta')vt=Math.max(15,vt);else if(c==='boca')vt=8.5;else if(c==='parque')vt=7.5;else if(c==='fuga'){vt=lim(vt,13,17.5);ac=13;}else if(c==='fim')vt=7;
    if(!esp&&r<=pr)vt=Math.min(vt,Math.sqrt(2*5*Math.max(0,pr-r))+.02);vt=Math.min(vt,Math.sqrt(2*3*(L-r))+.05);
    if(!esp&&pr-r<.05){esp=1;PAR.t=t;v=0;}if(esp>0&&esp<2&&t<PAR.t+8){v=0;}else{if(esp===1)esp=2;v+=lim(vt-v,-16*dt,ac*dt);if(vt<v&&(pr-r<12&&!esp||L-r<30))v=vt;}
    r+=v*dt;t+=dt;}TB.push(L);PAR.bruto=t;var f=DUR/t;PASSO=.05*f;PAR.t*=f;PAR.d=8*f;})();
function anda(t){if(t<=0)return 0;if(t>=DUR)return L;var k=t/PASSO,i=Math.floor(k);if(i>=TB.length-1)return L;return TB[i]+(TB[i+1]-TB[i])*(k-i);}
function vel(t){return(anda(t+.1)-anda(t-.1))/.2;}
function quando(r){var a=0,b=DUR;for(var i=0;i<30;i++){var m=(a+b)/2;if(anda(m)<r)a=m;else b=m;}return(a+b)/2;}
/* ---- inclinação: nas curvas deita, na volta fica de ponta-cabeça ---- */
(function(){var u=[],Y=new V(0,1,0);for(i=0;i<N;i++){var c=trecho(rel(i*DS)),K=tan[(i+4)%N].clone().sub(tan[(i+N-4)%N]).multiplyScalar(1/(8*DS)),v=c==='volta'?16:c==='estacao'||c==='fim'||c==='subida'?3:12;if(c!=='volta')K.y=0;u.push(Y.clone().multiplyScalar(9.8).addScaledVector(K,v*v*(c==='volta'?1.6:.62)));}
  for(i=0;i<N;i++){var s=new V();for(k=-16;k<=16;k++)s.add(u[(i+k+N)%N]);s.addScaledVector(tan[i],-s.dot(tan[i])).normalize();cima.push(s);lado.push(new V().crossVectors(s,tan[i]).normalize());}})();
/* base no metro s (absoluto): lado = esquerda de quem olha para a frente */
function em(s,o){var f=((s/DS)%N+N)%N,a=Math.floor(f),b=(a+1)%N,k=f-a;o.p.lerpVectors(pos[a],pos[b],k);o.t.lerpVectors(tan[a],tan[b],k).normalize();o.c.lerpVectors(cima[a],cima[b],k).normalize();o.l.crossVectors(o.c,o.t).normalize();o.c.crossVectors(o.t,o.l);return o;}
function base(){return{p:new V(),t:new V(),c:new V(),l:new V()};}
var mx=new THREE.Matrix4();function quat(b,q){mx.makeBasis(b.l,b.c,b.t);return q.setFromRotationMatrix(mx);}

/* ================= CENÁRIO ================= */
function inst(C,g,m,l){var o=new THREE.InstancedMesh(g,m,l.length),d=new THREE.Object3D();l.forEach(function(q,i){d.position.set(q[0],q[1],q[2]);d.rotation.set(q[6]||0,q[7]||0,q[8]||0);if(q.q)d.quaternion.copy(q.q);d.scale.set(q[3],q[4],q[5]);d.updateMatrix();o.setMatrixAt(i,d.matrix);});o.frustumCulled=false;C.add(o);return o;}
function fio(C,x,y,r,m){var p=[];for(var i=0;i<N;i+=3)p.push(pos[i].clone().addScaledVector(lado[i],x).addScaledVector(cima[i],y));var o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),900,r,5,true),m);o.frustumCulled=false;C.add(o);}
function longe(x,z,d,y){for(var i=0;i<N;i+=6)if((y==null||pos[i].y<y)&&Math.hypot(pos[i].x-x,pos[i].z-z)<d)return false;return true;}
var O={car:[],bon:[]};
function constroi(C){
  var i,b=base(),q,BX=new THREE.BoxGeometry(1,1,1),aco=A.mat('#8c3a34',60),tr=A.mat('#3a2c33'),esc=A.mat('#241c28');
  fio(C,.62,0,.085,aco);fio(C,-.62,0,.085,aco);fio(C,0,-.42,.16,esc);
  var l=[];for(i=0;i<N;i+=5){em(i*DS,b);var e=[b.p.x-b.c.x*.18,b.p.y-b.c.y*.18,b.p.z-b.c.z*.18,1.5,.1,.2];e.q=quat(b,new THREE.Quaternion());l.push(e);}inst(C,BX,tr,l);
  /* pilares que não furam o trilho de baixo */
  l=[];for(i=0;i<N;i+=22){var p=pos[i];if(cima[i].y<.75||p.y<2.5)continue;var ok=1;for(var k2=0;k2<N;k2+=4)if(pos[k2].y<p.y-2&&Math.hypot(pos[k2].x-p.x,pos[k2].z-p.z)<2.6)ok=0;if(ok){l.push([p.x,(p.y-1)/2-.3,p.z,.17,p.y-.4,.17]);if(p.y>11){l.push([p.x+lado[i].x*1.6,(p.y-1)/2-.3,p.z+lado[i].z*1.6,.1,p.y-.2,.1,lado[i].z*.06,0,-lado[i].x*.06]);l.push([p.x-lado[i].x*1.6,(p.y-1)/2-.3,p.z-lado[i].z*1.6,.1,p.y-.2,.1,-lado[i].z*.06,0,lado[i].x*.06]);}}}inst(C,A.GC,esc,l);
  /* chão */
  var ch=new THREE.Mesh(new THREE.CircleGeometry(230,40),new THREE.MeshLambertMaterial({color:0x38443a}));ch.rotation.x=-Math.PI/2;ch.position.set(20,-.5,0);C.add(ch);O.chao=ch;
  /* árvores secas com galhos tortos */
  var tro=[],gal=[],mo=[];for(i=0;i<520&&tro.length<230;i++){var bo=i<220,x=bo?ra(52,128):ra(-95,135),z=bo?ra(-82,-22):ra(-100,85);if(!longe(x,z,3.6)||Math.abs(x-6)<16&&Math.abs(z)<34)continue;var h=ra(5,10);tro.push([x,h/2-.6,z,.26,h,.26,ra(-.08,.08),0,ra(-.08,.08)]);for(var g=0;g<4;g++){var a=ra(0,TAU),t=ra(1,2.4),y=h*ra(.45,.95);gal.push([x+Math.cos(a)*t*.4,y+t*.3,z-Math.sin(a)*t*.4,.1,t,.1,0,a,-1]);}}
  var mt=A.mat('#2c2227');inst(C,new THREE.CylinderGeometry(.45,1,1,6),mt,tro);inst(C,new THREE.ConeGeometry(1,1,5),mt,gal);
  for(i=0;i<90;i++){x=ra(50,125);z=ra(-84,-20);if(longe(x,z,2.6))mo.push([x,.1,z,.8,1.2,.2,ra(-.15,.15),ra(0,TAU),ra(-.2,.2)]);}inst(C,BX,A.mat('#6d6a78'),mo);
  /* olhos no escuro do bosque */
  var ol=[];for(i=0;i<40;i++){x=ra(54,122);z=ra(-82,-24);if(!longe(x,z,4))continue;y=ra(1,4.5);a=ra(0,TAU);ol.push([x+Math.cos(a)*.16,y,z+Math.sin(a)*.16,.1,.13,.1],[x-Math.cos(a)*.16,y,z-Math.sin(a)*.16,.1,.13,.1]);}O.olhos=inst(C,A.GE,A.luz('#ffcf4a'),ol);
  estacao(C);boca(C);parque(C);trem(C);
  /* a lua é um olho */
  function bz(c){return new THREE.MeshBasicMaterial({color:c,fog:false,depthWrite:false});}var u=O.lua=A.grupo(C);A.peca(u,A.GE,bz(0xd9d2b4),9,9,2,0,0,0);A.peca(u,A.GE,bz(0x9a2a18),4,4,1.2,0,0,1.4);A.peca(u,A.GE,bz(0x080204),1.1,3.1,1,0,0,2.2);u.traverse(function(m){m.castShadow=false;m.renderOrder=-2;});
}
function estacao(C){var g=A.grupo(C),BX=new THREE.BoxGeometry(1,1,1),m=A.mat('#4b3340'),t=A.mat('#6e2430');function cx(mt,w,h,d,x,y,z){return A.peca(g,BX,mt,w,h,d,x,y,z);}
  cx(m,13,2.6,34,8.1,.95,0);cx(m,3,2.6,34,-3.1,.95,0);cx(t,18,.3,36,3.6,8.2,0);cx(A.mat('#3a1620'),15,.3,32,3.6,8.7,0);[[-4.2,-15],[-4.2,0],[-4.2,15],[13.6,-15],[13.6,0],[13.6,15]].forEach(function(p){cx(esM(),.35,7.6,.35,p[0],4.5,p[1]);});function esM(){return A.mat('#241c28');}
  /* corrimãos da fila em ziguezague */[4.05,5.85,7.65].forEach(function(x,i){var z=i%2?-1.1:1.1;[-5.4,-1.8,1.8,5.4].forEach(function(k){cx(A.mat('#c79a3a',60),.08,1,.08,x,2.75,k+z);});cx(A.mat('#8c2a34'),.06,.1,10.9,x,3.15,z);});
  [-9,0,9].forEach(function(z){A.esf(g,'#ffdf9a',.3,.36,.3,6.5,6.6,z);A.peca(g,A.GE,A.luz('#ffe2a0'),.22,.28,.22,6.5,6.6,z);cx(esM(),.05,1.4,.05,6.5,7.4,z);});
  var s=A.placa('MONTANHA-RUSSA DO MEDO','#ffd23f',null,13);s.position.set(4,10.1,17.5);C.add(s);var s2=A.placa('Entrada','#1a0a12','#ffd23f',2.6);s2.position.set(1.7,5.3,8.5);C.add(s2);
  /* boneca velha que segura a placa */[[12.4,13.5],[12.4,-13.5]].forEach(function(p){var b=boneca(C);b.position.set(p[0],2.25,p[1]);O.bon.push(b);});}
function boneca(C){var g=A.grupo(C),c='#e8dccb';A.cone(g,sorteC(),.5,1.3,0,.65,0);A.esf(g,c,.2,.3,.16,0,1.25,0);[-1,1].forEach(function(s){var a=A.esf(g,c,.07,.36,.07,s*.34,1.05,0);a.rotation.z=s*.5;});var h=g.h=A.grupo(g,0,1.72,0);A.esf(h,c,.3,.33,.29,0,0,0,70);[-1,1].forEach(function(s){A.esf(h,'#060305',.085,.1,.06,s*.12,.05,.25);A.peca(h,A.GE,A.luz('#ffffff'),.02,.02,.02,s*.12,.07,.305);A.esf(h,'#c96a72',.05,.035,.03,s*.19,-.09,.23);});var b=A.anel(h,'#3a0a10',.13,.014,0,-.04,.265,Math.PI);b.rotation.z=Math.PI;[-.08,-.03,.03,.08].forEach(function(x){var r=A.cil(h,'#3a0a10',.008,.06,x,-.165+Math.abs(x)*.5,.275);void r;});for(var i=0;i<9;i++){var a=i/9*TAU;if(Math.sin(a)>.5)continue;A.esf(h,'#2a1a1c',.1,.3,.1,Math.cos(a)*.25,-.02,Math.sin(a)*.22);}A.esf(h,'#2a1a1c',.31,.16,.3,0,.24,-.03);return g;}
function sorteC(){return['#8a2c3c','#4d5f8a','#6f4f86','#54714f'][rn()*4|0];}
/* a boca gigante que engole o trem, e a garganta por dentro */
function boca(C){var b=em(M.boca+S0,base()),g=O.boca=A.grupo(C),i,a;g.position.copy(b.p).addScaledVector(b.c,1.9);g.quaternion.copy(quat(b,new THREE.Quaternion()));var P='#5d2b3c';
  for(i=0;i<22;i++){a=i/22*TAU;A.esf(g,i%2?P:'#6b3346',1.7,1.7,1.9,Math.cos(a)*5.3,Math.sin(a)*4.5+.3,.6+rn()*.5);if(i%2)A.esf(g,'#4a2030',1.4,1.5,2.2,Math.cos(a)*7.2,Math.sin(a)*6.2+.4,2);}
  for(i=0;i<16;i++){a=(i+.5)/16*TAU;if(Math.sin(a)<-.2)continue;var d=A.cone(g,'#e6d9ae',.42,1.5+rn()*.9,Math.cos(a)*3.9,Math.sin(a)*3.25+.35,-.5);d.rotation.z=a+Math.PI/2;}
  [-1,1].forEach(function(s){A.cone(g,'#e6d9ae',.5,1.9,s*2.5,-1.5,-.5);A.cone(g,'#e6d9ae',.45,1.5,s*3.3,-.6,-.4);});O.bo=[];[[-3.2,7.4,1.7],[3.4,7.6,1.9],[0,9.2,1.2],[-6.3,5.3,1],[6.5,5.2,1.1]].forEach(function(o){var e=A.grupo(g,o[0],o[1],-.6);A.esf(e,'#efe3c0',o[2],o[2],o[2],0,0,0,90);A.esf(e,'#a81d16',o[2]*.5,o[2]*.5,o[2]*.3,0,0,o[2]*.8);A.peca(e,A.GE,A.luz('#050104'),o[2]*.2,o[2]*.36,o[2]*.2,0,0,o[2]*.97);O.bo.push(e);});
  var pts=[],f=M.parque-3,r;for(r=M.boca;r<=f;r+=2.5){em(r+S0,b);pts.push(b.p.clone().addScaledVector(b.c,1.7));}var cv=new THREE.CatmullRomCurve3(pts);var tu=new THREE.Mesh(new THREE.TubeGeometry(cv,90,4.6,14),new THREE.MeshPhongMaterial({color:0x4a1620,side:THREE.BackSide,shininess:70,specular:0x2a1616,flatShading:true}));C.add(tu);O.tubo=tu;var fo=new THREE.Mesh(new THREE.TubeGeometry(cv,60,4.9,12),A.mat('#3d1a26'));C.add(fo);
  var tg=new THREE.TorusGeometry(4.25,.28,6,20),l=[];for(r=M.boca+4;r<f;r+=3.4){em(r+S0,b);var e=[b.p.x+b.c.x*1.7,b.p.y+b.c.y*1.7,b.p.z+b.c.z*1.7,1,1,1];e.q=quat(b,new THREE.Quaternion());l.push(e);}inst(C,tg,A.mat('#8a7460'),l);O.meio=em((M.boca+M.parque)/2+S0,base()).p.clone();}
function parque(C){var g=O.car0=A.grupo(C,-61,4.6,-12),i,a;A.cil(g,'#6e2430',6,.5,0,0,0);A.cone(g,'#b9a33a',6.6,2.6,0,6.3,0);A.cil(g,'#c79a3a',.5,5.4,0,2.6,0);A.cil(C,'#241c28',1.6,5,-61,1.9,-12);
  for(i=0;i<8;i++){a=i/8*TAU;var x=Math.cos(a)*4.6,z=Math.sin(a)*4.6;A.cil(g,'#c79a3a',.07,5,x,2.6,z);var b=boneca(g);b.position.set(x,.8+(i%2)*.7,z);b.rotation.y=-a;b.cs=1;O.bon.push(b);A.peca(g,A.GE,A.luz(i%2?'#ff6a4a':'#ffe27a'),.16,.16,.16,Math.cos(a+.4)*6.4,5,Math.sin(a+.4)*6.4);}
  var q=base();for(var r=M.parque+6;r<M.parada+2;r+=5.2){em(r+S0,q);var s=Math.round(r)%2?1:-1,d=boneca(C);d.position.copy(q.p).addScaledVector(q.l,s*2.7);d.position.y-=.2;O.bon.push(d);A.cil(C,'#241c28',.12,d.position.y+.4,d.position.x,d.position.y/2-.3,d.position.z);}
  /* portal da parada */em(PAR.r+S0+7,q);var p=A.grupo(C);p.position.copy(q.p);p.quaternion.copy(quat(q,new THREE.Quaternion()));[-1,1].forEach(function(s){A.cil(p,'#3a2c33',.3,7,s*3,2.2,0);});var v=A.cil(p,'#3a2c33',.28,6.6,0,5.6,0);v.rotation.z=Math.PI/2;var pl=A.placa('FIM DA LINHA','#ff5a4d',null,4);pl.position.copy(q.p);pl.position.y+=6.6;C.add(pl);}
/* ---- o trem: 4 carrinhos de 2 lugares ---- */
var GAP=2.95;function trem(C){for(var i=0;i<4;i++){var g=A.grupo(C),c=i?'#7a1f2b':'#8f2230',BX=new THREE.BoxGeometry(1,1,1);A.peca(g,BX,A.mat(c,60),2.15,.5,2.3,0,.42,0);A.esf(g,c,1.08,.36,.5,0,.62,1.1,60);[-1,1].forEach(function(s){A.peca(g,BX,A.mat('#4d121b',60),.12,.55,2.1,s*1.04,.85,-.05);A.cil(g,'#ffd23f',.06,.5,s*.5,1.0,.62).rotation.z=Math.PI/2;[-.8,.8].forEach(function(z){var w=A.cil(g,'#15101a',.2,.16,s*.66,.1,z);w.rotation.z=Math.PI/2;});A.peca(g,BX,A.mat('#1f1822'),.86,.95,.16,s*.5,1.12,-.86);A.peca(g,BX,A.mat('#1f1822'),.86,.14,.8,s*.5,.72,-.45);});
    if(!i){/* cara na frente do trem */[-1,1].forEach(function(s){A.peca(g,A.GE,A.luz('#ffe9a0'),.17,.19,.1,s*.5,.62,1.55);A.peca(g,A.GE,A.luz('#1a0508'),.05,.12,.06,s*.5,.62,1.64);});for(var k=0;k<7;k++)A.cone(g,'#efe3c0',.09,.28,(k-3)*.22,.42,1.5,Math.PI);}O.car.push(g);}}
window.Trilho={DUR:DUR,L:L,S0:S0,M:M,PAR:PAR,GAP:GAP,anda:anda,vel:vel,quando:quando,trecho:trecho,em:em,base:base,quat:quat,constroi:constroi,O:O,boneca:boneca,
  carro:function(r,j,b){return em(r+S0-1.3-j*GAP,b);}};
})();
