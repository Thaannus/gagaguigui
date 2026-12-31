/* parkour-pista.js — a pista (igual para todo mundo) e os enfeites. Tudo que se mexe segue o relógio do servidor. */
(function(){
'use strict';
var A=Arte,TAU=Math.PI*2,P=[],FASES=['Os Tocos','As Vigas','As Mãos','Portas Voadoras','Quadros que Somem','Os Pêndulos','Os Dentes','O Corredor'];
/* ================= DESENHO DA PISTA ================= */
var cx=0,cy=0,cz=0,rot=0,ant=null;
function poe(vao,w,d,dy,vira,o){rot+=vira||0;var m=ant?(ant.r?ant.w/2:ant.d/2):0;if(ant){cx+=Math.sin(rot)*(m+vao+d/2);cz+=Math.cos(rot)*(m+vao+d/2);cy+=dy||0;}
  var p={x:cx,y:cy,z:cz,w:w,d:d,rot:rot,ty:'f',i:P.length};for(var k in o||{})p[k]=o[k];P.push(p);ant=p;return p;}
function salva(n){poe(1.9,5.4,5.4,.2,0,{ty:'cp',r:1,cp:n,forte:n!==1&&n!==5});}
poe(0,9,9,0,0,{ty:'cp',r:1,cp:0,forte:1});
var i,v;v=[.35,-.3,-.4,.45,.3,-.35,-.25,.4];for(i=0;i<8;i++)poe(1.6+i*.12,2.7-i*.09,2.7-i*.09,i%3===2?.7:.25,v[i],{ty:'toco',r:1});salva(1);
v=[.4,-.5,.55,-.35,.6,-.45,.3];for(i=0;i<7;i++)poe(1.7+(i%2)*.4,1.05-(i>3?.15:0),5+(i%3)*.8,i%2?.55:0,v[i],{ty:'viga'});salva(2);
v=[-.5,.35,.4,-.45,.5,-.3,.4];for(i=0;i<7;i++)poe(2.2,3,3,.3,v[i],{ty:'mao',my:.65,om:.95,ph:i*1.35});salva(3);
v=[.3,-.2,.35,-.3,.25,-.2];for(i=0;i<6;i++)poe(1.9,2.6,3.3,.25,v[i],{ty:'porta',mx:1.4+(i%2)*.4,om:.7+(i%3)*.08,ph:i*1.2});poe(2,8,8,.2,.2,{ty:'gira',r:1,om:.8});salva(4);
v=[-.35,.4,-.3,.45,-.4,.3,.35];for(i=0;i<7;i++)poe(1.8,3,3,.35,v[i],{ty:'quadro',per:4.8,lig:3.3,ph:-i*1.15});salva(5);
poe(1.8,3,26,.2,.35,{ty:'ponte',pend:[[-8,1.35,0],[-3,1.5,1.3],[2,1.4,2.7],[7,1.65,.6]]});salva(6);
for(i=0;i<9;i++)poe(1.7+(i%3)*.15,2.3,2.3,.85,.42,{ty:'dente',r:1,cai:.95});salva(7);
var cor=poe(1.8,4.4,48,.2,.3,{ty:'corr'});
var nich=[];[-16,-6,4,14].forEach(function(q,k){var s=k%2?1:-1,u=s*3.6;nich.push(P.length);P.push({x:cor.x+Math.cos(cor.rot)*u+Math.sin(cor.rot)*q,y:cor.y,z:cor.z-Math.sin(cor.rot)*u+Math.cos(cor.rot)*q,w:2.9,d:3,rot:cor.rot,ty:'nicho',lado:s,i:P.length,q:q});});
ant=cor;poe(1.8,11,11,.3,0,{ty:'fim',r:1});
var FIM=P.length-1;
/* onde cada plataforma está na hora T, e se dá para pisar */
function em(p,T,o){o=o||{};o.x=p.x;o.y=p.y;o.z=p.z;o.on=true;o.av=0;if(p.mx){var a=p.mx*Math.sin(T*p.om+p.ph);o.x+=Math.cos(p.rot)*a;o.z-=Math.sin(p.rot)*a;}if(p.my)o.y+=p.my*Math.sin(T*p.om+p.ph);
  if(p.per){var c=(((T+p.ph)%p.per)+p.per)%p.per;o.on=c<p.lig;o.av=c>p.lig-.75&&o.on?1:0;o.falta=o.on?p.lig-c:0;o.volta=o.on?0:p.per-c;}return o;}
function local(p,q,x,z){var a=x-q.x,b=z-q.z,c=Math.cos(p.rot),s=Math.sin(p.rot);return[a*c-b*s,a*s+b*c];}
function dentro(p,q,x,z,f){var l=local(p,q,x,z);return p.r?Math.hypot(l[0],l[1])<p.w/2+f:Math.abs(l[0])<p.w/2+f&&Math.abs(l[1])<p.d/2+f;}
/* bola do pêndulo: deslocamento de lado */function bola(b,T){return 3.7*Math.sin(T*b[1]+b[2]);}
/* o monstro passa correndo no corredor de 13 em 13 segundos */
var CIC=13,COR=3.4;function corre(T){var c=T%CIC;return{on:c<COR,v:-33+c/COR*70,aviso:c>CIC-3,falta:CIC-c};}

/* ================= VISUAL ================= */
/* cores: [galinha, rato, sapo] */
var CORES={toco:[0x3b2d22,0xffb3d1,0x6e5138],topo:[0x6d5a45,0xffdcea,0xa98a62],viga:[0x33291f,0x8fd3ff,0x6b4c33],pele:[0x8c7f74,0xffd9b0,0xa3968c],unha:[0x2a1d1b,0xff7fb0,0x4a3230],porta:[0x3d1d22,0xb79cff,0x6e3540],ouro:[0x6b5320,0xffe066,0xb8913c],tela:[0x0d0a12,0xc9f2ff,0x1d1a2c],pedra:[0x2c2f38,0xfff3c9,0x59637a],madeira:[0x352719,0xffc48a,0x7a5638],marfim:[0x9d927a,0xffffff,0xd8cba6],gengiva:[0x3d1015,0xff9ccf,0x7a2e36],tapete:[0x3f0a10,0x9be08a,0x7a1f2b],arm:[0x2a1c14,0xffd0e6,0x5b3f2c],ferro:[0x31343c,0xff8fb8,0x69707f]},M={};
for(var k in CORES)M[k]=new THREE.MeshPhongMaterial({color:CORES[k][2],shininess:k==='ouro'||k==='ferro'?70:12});
var bri={verde:new THREE.MeshBasicMaterial({color:0x8dff7a}),verm:new THREE.MeshBasicMaterial({color:0xff4a35}),lamp:new THREE.MeshBasicMaterial({color:0xffc070})};
function tema(n){for(var k in CORES)M[k].color.setHex(CORES[k][n-1]);}
var CX=new THREE.BoxGeometry(1,1,1);
function m(g,geo,mt,sx,sy,sz,x,y,z){var o=new THREE.Mesh(geo,mt);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
var CT=new THREE.CylinderGeometry(1,.62,1,16),CQ=new THREE.CylinderGeometry(1,1,1,28);
function constroi(C){
  P.forEach(function(p){
    var g=p.g=new THREE.Group();g.rotation.y=p.rot;C.add(g);var t=p.ty,i,a,o;
    if(t==='toco'){m(g,CT,M.toco,p.w/2,1.5,p.w/2,0,-.78,0);m(g,CQ,M.topo,p.w/2*.93,.08,p.w/2*.93,0,-.04,0);m(g,CQ,M.toco,p.w*.27,.085,p.w*.27,0,-.036,0);m(g,CQ,M.topo,p.w*.2,.09,p.w*.2,0,-.034,0);for(i=0;i<5;i++){a=i*1.26;o=m(g,A.GK,M.toco,.16,1.3,.16,Math.cos(a)*p.w*.24,-1.9,Math.sin(a)*p.w*.24);o.rotation.set(Math.PI+Math.sin(a)*.3,0,Math.cos(a)*.3);}}
    if(t==='viga'){m(g,CX,M.viga,p.w,.5,p.d,0,-.25,0);m(g,CX,M.madeira,p.w+.1,.14,.3,0,-.03,-p.d/2+.3);m(g,CX,M.madeira,p.w+.1,.14,.3,0,-.03,p.d/2-.3);[-1,1].forEach(function(s){var c=m(g,A.GC,M.ferro,.04,16,.04,0,-8,s*(p.d/2-.3));void c;});}
    if(t==='mao'){o=m(g,A.GE,M.pele,1.5,.42,1.45,0,-.42,0);for(i=0;i<4;i++){var x=(i-1.5)*.72;o=m(g,A.GE,M.pele,.27,.25,.85,x*1.1,-.3,1.75);o=m(g,A.GE,M.pele,.23,.5,.24,x*1.18,.0,2.5);o=m(g,A.GK,M.unha,.13,.42,.13,x*1.2,.58,2.52);}o=m(g,A.GE,M.pele,.75,.24,.28,-1.65,-.28,-.1);m(g,A.GK,M.unha,.13,.4,.13,-2.35,.1,-.1);m(g,A.GC,M.pele,.55,9,.55,0,-5,-.6);m(g,CQ,M.pele,1.1,.06,1.1,0,-.03,0);}
    if(t==='porta'){m(g,CX,M.porta,p.w,.24,p.d,0,-.12,0);[[-.55,-.8],[.55,-.8],[-.55,.75],[.55,.75]].forEach(function(q){m(g,CX,M.madeira,.85,.03,1.2,q[0],.0,q[1]);});m(g,A.GE,M.ouro,.13,.1,.13,p.w/2-.25,.06,0);[-1,1].forEach(function(s){m(g,CX,M.ouro,.08,.3,.4,-p.w/2,-.12,s*1.1);});}
    if(t==='gira'){m(g,CQ,M.pedra,4,.6,4,0,-.3,0);m(g,CQ,M.tapete,1,.05,1,0,.01,0);m(g,CQ,M.pedra,.4,1,.4,0,.4,0);p.bar=new THREE.Group();g.add(p.bar);m(p.bar,CX,M.ferro,7.7,.26,.26,0,.34,0);[-1,1].forEach(function(s){for(var i=1;i<6;i++){var e=m(p.bar,A.GK,M.gengiva,.1,.34,.1,s*(i*.68+.2),.34,.22);e.rotation.x=1.57;e=m(p.bar,A.GK,M.gengiva,.1,.34,.1,s*(i*.68+.2),.34,-.22);e.rotation.x=-1.57;}});}
    if(t==='quadro'){p.qd=new THREE.Group();g.add(p.qd);m(p.qd,CX,M.tela,p.w-.3,.16,p.d-.3,0,-.09,0);[[0,1,p.w,.28],[0,-1,p.w,.28],[1,0,.28,p.d],[-1,0,.28,p.d]].forEach(function(q){m(p.qd,CX,M.ouro,q[2],.26,q[3],q[0]*(p.w/2-.14),-.11,q[1]*(p.d/2-.14));});p.av=[];[-1,1].forEach(function(s){m(p.qd,A.GE,bri.lamp,.3,.02,.2,s*.5,.0,.2);m(p.qd,A.GE,M.tela,.1,.03,.14,s*.5,.005,.2);});}
    if(t==='ponte'){var n=Math.floor(p.d/.62),im=new THREE.InstancedMesh(CX,M.madeira,n),ob=new THREE.Object3D();for(i=0;i<n;i++){ob.position.set(0,-.09,-p.d/2+.31+i*.62);ob.scale.set(p.w+((i*7)%3)*.12,.17,.52);ob.rotation.y=((i*5)%3-1)*.025;ob.updateMatrix();im.setMatrixAt(i,ob.matrix);}im.frustumCulled=false;im.receiveShadow=true;g.add(im);[-1,1].forEach(function(s){m(g,CX,M.viga,.2,.25,p.d,s*p.w*.34,-.3,0);});
      p.bs=p.pend.map(function(b){var r=A.grupo(g,0,8,b[0]);m(r,A.GC,M.ferro,.06,6.6,.06,0,-3.4,0);m(r,A.GE,M.ferro,.78,.78,.78,0,-7,0);for(var i=0;i<12;i++){var a=i*2.4,y=-.83+i/6.6,q=Math.sqrt(Math.max(0,1-y*y)),e=m(r,A.GK,M.marfim,.12,.42,.12,Math.cos(a)*q*.9,-7+y*.9,Math.sin(a)*q*.9);e.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q).normalize());}[-1,1].forEach(function(s){m(g,CX,M.viga,.3,9,.3,s*5.2,3.8,b[0]);});m(g,CX,M.viga,10.8,.35,.35,0,8.2,b[0]);return r;});}
    if(t==='dente'){m(g,CT,M.marfim,p.w/2,1.1,p.w/2,0,-.55,0);[[.4,.4],[-.4,.4],[.4,-.4],[-.4,-.4]].forEach(function(q){m(g,A.GE,M.marfim,.55,.16,.55,q[0],-.1,q[1]);});m(g,CT,M.gengiva,p.w*.42,.5,p.w*.42,0,-1.25,0);[-1,1].forEach(function(s){o=m(g,A.GK,M.marfim,.32,1.7,.32,s*.35,-2.2,0);o.rotation.x=Math.PI;});}
    if(t==='corr'){m(g,CX,M.arm,p.w+.3,.5,p.d,0,-.27,0);m(g,CX,M.tapete,2.6,.05,p.d-.6,0,.0,0);for(i=0;i<6;i++){var zz=-20+i*8;[-1,1].forEach(function(s){m(g,CX,M.arm,.3,5,.3,s*2.6,2.3,zz);});m(g,CX,M.arm,5.5,.3,.3,0,4.8,zz);m(g,A.GE,bri.lamp,.16,.22,.16,0,4.4,zz);m(g,A.GC,M.ferro,.02,.3,.02,0,4.6,zz);}}
    if(t==='nicho'){m(g,CX,M.arm,p.w,.5,p.d,0,-.25,0);var s=p.lado;m(g,CX,M.arm,.18,3,p.d,s*1.4,1.5,0);m(g,CX,M.arm,p.w,3,.18,0,1.5,-1.45);m(g,CX,M.arm,p.w,3,.18,0,1.5,1.45);m(g,CQ,bri.verde,.55,.04,.55,0,.03,0);}
    if(t==='cp'||t==='fim'){var R=p.w/2;m(g,CT,M.pedra,R,1.1,R,0,-.55,0);m(g,CQ,M.topo,R*.86,.06,R*.86,0,-.01,0);if(t==='cp'){var L=p.forte?bri.verm:bri.verde;[-1,1].forEach(function(s){m(g,A.GC,M.madeira,.09,2.5,.09,s*R*.8,1.2,0);m(g,A.GE,L,.24,.3,.24,s*R*.8,2.65,0);m(g,A.GK,M.madeira,.32,.26,.32,s*R*.8,3.02,0);});var pl=A.placa(FASES[p.cp],'#ffffff','rgba(10,8,18,.78)',4.2);pl.position.set(0,4.2,0);pl.material.fog=true;g.add(pl);}
      else{p.portal=A.grupo(g,0,2.6,1.5);o=m(p.portal,new THREE.TorusGeometry(2.2,.3,12,40),M.ouro,1,1,1,0,0,0);p.luzP=m(p.portal,CQ,new THREE.MeshBasicMaterial({color:0xfff2b8,transparent:true,opacity:.75}),2.05,.05,2.05,0,0,0);p.luzP.rotation.x=Math.PI/2;pl=A.placa('A SAÍDA','#ffe066','rgba(10,8,18,.78)',4);pl.position.set(0,5.7,1.5);g.add(pl);}}
  });
}
/* mexe os enfeites; eu = quem está vendo (cai/treme é só para mim) */
var q={};
function anima(T,ox,oz,longe,rato,cai){P.forEach(function(p){em(p,T,q);var g=p.g,e=Math.hypot(q.x-ox,q.z-oz)-(p.d>12?p.d/2:0);g.visible=e<longe;if(!g.visible)return;var dy=0,tr=0;if(p.qd){p.qd.visible=q.on||rato;if(q.av&&!rato)p.qd.visible=Math.sin(T*26)>-.35;p.qd.position.y=0;}
    if(p.ct>0&&cai(p)){tr=Math.min(1,p.ct/cai(p));}if(p.cf>0){dy=-p.cf*p.cf*9;g.visible=p.cf<1.6;}
    g.position.set(q.x+(tr?Math.sin(T*47+p.i)*.05*tr:0),q.y+dy,q.z+(tr?Math.cos(T*53)*.05*tr:0));
    if(p.bar)p.bar.rotation.y=T*p.om%TAU;if(p.bs)p.bs.forEach(function(r,i){r.rotation.z=Math.asin(bola(p.pend[i],T)/7);});if(p.portal){p.portal.rotation.z=T*.5%TAU;p.luzP.material.opacity=.55+.25*Math.sin(T*3);}});}
/* ---- a Boca do Abismo ---- */
function boca(){var g=new THREE.Group(),i,a,o;g.ol=[];var r=A.mat('#3a0b12',40),r2=A.mat('#5d1420',60);
  o=new THREE.Mesh(new THREE.TorusGeometry(9.5,3,16,44),r);o.rotation.x=Math.PI/2;o.scale.z=.7;g.add(o);o=new THREE.Mesh(new THREE.TorusGeometry(6.6,1.3,12,40),r2);o.rotation.x=Math.PI/2;o.position.y=-1;g.add(o);
  o=new THREE.Mesh(new THREE.CircleGeometry(8,36),new THREE.MeshBasicMaterial({color:0x050103}));o.rotation.x=-Math.PI/2;o.position.y=-3;g.add(o);
  for(i=0;i<26;i++){a=i/26*TAU;o=A.cone(g,'#cfc09a',.42,2.4+((i*7)%4)*.5,Math.cos(a)*7,1.2,Math.sin(a)*7,0,0);o.rotation.set(-Math.sin(a)*-.75*-1,0,Math.cos(a)*.75);}
  for(i=0;i<18;i++){a=i/18*TAU+.1;o=A.cone(g,'#a8987a',.34,2,Math.cos(a)*5.4,-.4,Math.sin(a)*5.4,0,0);o.rotation.set(-Math.sin(a)*.95,0,Math.cos(a)*.95);}
  g.li=A.esf(g,'#8c2736',1.7,.7,4.2,0,-1.4,0,90);
  for(i=0;i<11;i++){a=i/11*TAU+.2;var R=10.2+(i%3)*1.5,s=.75+((i*5)%4)*.3,e=new THREE.Group();e.position.set(Math.cos(a)*R,1.6-(i%3)*.5,Math.sin(a)*R);g.add(e);A.esf(e,'#22070b',s*1.25,s*1.25,s*1.25,0,0,-.2,50);A.peca(e,A.GE,new THREE.MeshBasicMaterial({color:0xe9dcae,fog:false}),s,s,s,0,0,.1);A.peca(e,A.GE,new THREE.MeshBasicMaterial({color:0xc22a12,fog:false}),s*.5,s*.5,s*.3,0,0,.1+s*.78);A.peca(e,A.GE,new THREE.MeshBasicMaterial({color:0x050103,fog:false}),s*.16,s*.42,s*.2,0,0,.1+s*.95);g.ol.push(e);}
  return g;}
/* ---- como o rato vê: um pudim gigante feliz ---- */
function pudim(){var g=new THREE.Group();A.esf(g,'#ffc9e3',12,5,12,0,-3,0,60);A.esf(g,'#ffe3f1',9,2.4,9,0,.6,0,60);[-1,1].forEach(function(s){A.esf(g,'#3a2350',.9,1.2,.7,s*2.6,3.4,-3.4,90);A.esf(g,'#ffffff',.3,.35,.25,s*2.6-.3,4,-4,90);A.esf(g,'#ff8fbf',1.1,.5,.8,s*4.5,2.4,-3.7);});var r=A.anel(g,'#3a2350',1.3,.22,0,2.6,-4,Math.PI);r.rotation.z=Math.PI;for(var i=0;i<16;i++){var a=i/16*TAU;A.esf(g,['#ffd23f','#8ec9ff','#9be08a','#ff9ccf'][i%4],.7,.7,.7,Math.cos(a)*8.6,1.4,Math.sin(a)*8.6);}return g;}
window.Pista={P:P,FASES:FASES,FIM:FIM,cor:cor,nich:nich,em:em,local:local,dentro:dentro,bola:bola,corre:corre,CIC:CIC,constroi:constroi,anima:anima,tema:tema,boca:boca,pudim:pudim};
})();
