/* la-fora-arte.js — bonecos redondinhos, o monstro (o de verdade e o que o rato vê) e o cenário */
(function(){
'use strict';
var TAU=Math.PI*2,mats={},GE=new THREE.SphereGeometry(1,20,16),GC=new THREE.CylinderGeometry(1,1,1,14),GK=new THREE.ConeGeometry(1,1,12);
function mat(c,br){var k=c+'_'+(br||0);return mats[k]||(mats[k]=new THREE.MeshPhongMaterial({color:c,shininess:br==null?22:br,specular:br>60?0x888888:0x1c1c1c}));}
function luz(c){var k='l'+c;return mats[k]||(mats[k]=new THREE.MeshBasicMaterial({color:c}));}
function peca(p,g,m,sx,sy,sz,x,y,z){var o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x||0,y||0,z||0);o.castShadow=true;p.add(o);return o;}
function esf(p,c,sx,sy,sz,x,y,z,br){return peca(p,GE,mat(c,br),sx,sy,sz,x,y,z);}
function cil(p,c,r,h,x,y,z){return peca(p,GC,mat(c),r,h,r,x,y,z);}
function cone(p,c,r,h,x,y,z,rx,rz){var o=peca(p,GK,mat(c),r,h,r,x,y,z);o.rotation.x=rx||0;o.rotation.z=rz||0;return o;}
function tubo(p,c,r,pts,m){var o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(function(q){return new THREE.Vector3(q[0],q[1],q[2]);})),12,r,7),m||mat(c));o.castShadow=true;p.add(o);return o;}
function anel(p,c,R,r,x,y,z,arco){var o=new THREE.Mesh(new THREE.TorusGeometry(R,r,8,20,arco||TAU),mat(c));o.position.set(x,y,z);p.add(o);return o;}
function grupo(p,x,y,z){var g=new THREE.Group();g.position.set(x||0,y||0,z||0);if(p)p.add(g);return g;}
function olho(p,x,y,z,r,medo){esf(p,'#ffffff',r,r*1.12,r*.6,x,y,z,90);esf(p,'#15101a',r*.55,r*.66,r*.35,x,y,z+r*.42,90);peca(p,GE,luz('#ffffff'),r*.18,r*.18,r*.12,x-r*.16,y+r*.26,z+r*.74);}

function galinha(){var g=grupo(),p=g.p={};var c=p.corpo=grupo(g,0,0,0);
  esf(c,'#fbf6ea',.42,.45,.54,0,.74,0);esf(c,'#fffdf6',.34,.36,.3,0,.72,.3);[[-.14,1.02],[0,1.12],[.14,1.02]].forEach(function(t){var o=esf(c,'#f1e7d2',.09,.3,.14,t[0],t[1],-.5);o.rotation.x=-.7;});
  p.ae=grupo(c,-.4,.86,.02);p.ad=grupo(c,.4,.86,.02);[p.ae,p.ad].forEach(function(a,i){var s=i?1:-1;esf(a,'#f1e7d2',.09,.27,.34,s*.03,-.16,-.04);esf(a,'#e6d8bd',.07,.14,.2,s*.05,-.32,-.16);});
  var n=esf(c,'#fbf6ea',.22,.34,.22,0,1.1,.3);n.rotation.x=.25;var k=anel(c,'#d8332f',.2,.075,0,1.04,.31);k.rotation.x=1.35;esf(c,'#d8332f',.07,.2,.05,.14,.88,.5);
  var h=p.cab=grupo(c,0,1.38,.36);esf(h,'#fffdf6',.26,.26,.26,0,.04,0);[[-.02,.29,.1,.09],[0,.33,-.03,.11],[0,.27,-.16,.09]].forEach(function(q){esf(h,'#e2322d',.055,q[3],.085,q[0],q[1],q[2]);});
  p.bico=grupo(h,0,0,.22);cone(p.bico,'#f5a524',.095,.24,0,.01,.1,Math.PI/2);esf(h,'#e2322d',.06,.1,.05,0,-.17,.2);olho(h,-.13,.09,.19,.075);olho(h,.13,.09,.19,.075);
  /* sobrancelhas de coragem */[-1,1].forEach(function(s){var o=esf(h,'#4a3526',.085,.022,.03,s*.13,.19,.22);o.rotation.z=s*.42;});
  ['pe','pd'].forEach(function(n,i){var s=i?.17:-.17,q=p[n]=grupo(g,s,.42,0);cil(q,'#f09a1e',.04,.4,0,-.2,0);[-.35,0,.35].forEach(function(a){var f=esf(q,'#f09a1e',.03,.025,.12,Math.sin(a)*.09,-.4,Math.cos(a)*.1);f.rotation.y=a;});});
  g.alt=1.75;return g;}
function rato(av){var g=grupo(),p=g.p={},C=av?'#d7b98f':'#b8a9c4',D=av?'#f3e2c4':'#f0e6f4';var c=p.corpo=grupo(g);
  esf(c,C,.35,.42,.33,0,.56,0);esf(c,D,.25,.31,.14,0,.53,.22);tubo(c,'#f2a3b4',.035,[[0,.3,-.28],[.12,.18,-.6],[-.1,.28,-.9],[.12,.55,-1.02]]);
  esf(c,av?'#7fc6a4':'#6fb7f0',.37,.24,.35,0,.4,0);[-1,1].forEach(function(s){esf(c,av?'#7fc6a4':'#6fb7f0',.05,.2,.05,s*.18,.66,.27);esf(c,'#ffd84a',.035,.035,.02,s*.18,.58,.33);});
  p.ae=grupo(c,-.32,.72,.05);p.ad=grupo(c,.32,.72,.05);[p.ae,p.ad].forEach(function(a){esf(a,C,.085,.2,.085,0,-.15,.03);esf(a,'#f7b9c6',.075,.07,.075,0,-.34,.05);});
  var h=p.cab=grupo(c,0,1.1,.06);esf(h,C,.36,.32,.34,0,0,0);esf(h,D,.2,.15,.18,0,-.09,.27);esf(h,'#ff8fa8',.06,.05,.05,0,-.03,.45,80);
  [-1,1].forEach(function(s){var e=grupo(h,s*.3,.3,-.02);e.rotation.z=-s*.25;esf(e,C,.21,.22,.06,0,0,0);esf(e,'#ffb7c8',.145,.155,.05,0,-.01,.03);olho(h,s*.14,.05,.27,.085);esf(h,'#ff9db4',.055,.035,.03,s*.25,-.07,.24);[-.03,.03].forEach(function(y){var b=cil(h,'#ffffff',.005,.24,s*.3,-.08+y,.32);b.rotation.z=Math.PI/2+s*y*6;});});
  cil(h,'#ffffff',.022,.07,0,-.2,.36);['pe','pd'].forEach(function(n,i){var q=p[n]=grupo(g,i?.15:-.15,.22,.02);esf(q,'#f7b9c6',.1,.07,.17,0,-.15,.05);cil(q,C,.08,.14,0,-.06,0);});g.alt=1.55;return g;}
var CORES=['#5dbb4a','#3fa7d6','#f2a03d','#e86aa6','#a574dc','#e3d23f','#4fd0b0','#d9534a','#8a9a5b','#f4f1e6'],NCH=8,NOC=5;
function sapo(d){d=d||{};var g=grupo(),p=g.p={},C=CORES[d.cor||0],es=new THREE.Color(C).multiplyScalar(.72).getStyle();var c=p.corpo=grupo(g);
  esf(c,C,.42,.36,.42,0,.46,0);esf(c,'#f6f0cf',.32,.29,.2,0,.42,.27);[[-.2,.66,-.3,.08],[.16,.62,-.35,.1],[.02,.74,-.33,.06]].forEach(function(q){esf(c,es,q[3],q[3]*.8,.05,q[0],q[1],q[2]);});
  p.ae=grupo(c,-.34,.52,.18);p.ad=grupo(c,.34,.52,.18);[p.ae,p.ad].forEach(function(a){esf(a,C,.08,.2,.08,0,-.16,.04);esf(a,es,.1,.04,.12,0,-.35,.1);});
  var h=p.cab=grupo(c,0,.84,.08);esf(h,C,.42,.27,.36,0,0,0);[-1,1].forEach(function(s){esf(h,C,.155,.16,.15,s*.21,.24,.06);olho(h,s*.21,.26,.15,.115);esf(h,'#ff9b9b',.06,.035,.03,s*.29,-.03,.24);});
  var b=anel(h,'#3b2430',.19,.017,0,.02,.31,Math.PI);b.rotation.z=Math.PI;b.scale.y=.55;
  var t=grupo(h,0,.26,-.02);[null,function(){cil(t,'#22202b',.3,.035,0,.05,0);cil(t,'#22202b',.19,.32,0,.2,0);cil(t,'#d8332f',.197,.07,0,.1,0);},function(){cil(t,'#ffd23f',.22,.12,0,.08,0);for(var i=0;i<6;i++){var a=i/6*TAU;cone(t,'#ffd23f',.06,.16,Math.cos(a)*.17,.2,Math.sin(a)*.17);esf(t,'#ff5a7a',.03,.03,.03,Math.cos(a)*.17,.29,Math.sin(a)*.17);}},
    function(){[-1,1].forEach(function(s){var l=esf(t,'#ff6fae',.17,.12,.07,s*.16,.08,.1);l.rotation.z=s*.4;});esf(t,'#d8407f',.06,.07,.07,0,.08,.12);},function(){esf(t,'#3f7bd6',.27,.17,.27,0,.03,0);var a=esf(t,'#2c5db0',.2,.025,.2,0,.02,.27);a.rotation.x=.12;esf(t,'#fff',.04,.03,.04,0,.2,0);},
    function(){for(var i=0;i<6;i++){var a=i/6*TAU;esf(t,'#fff',.075,.075,.04,.18+Math.cos(a)*.1,.08+Math.sin(a)*.1,.14);}esf(t,'#ffcf3a',.06,.06,.05,.18,.08,.17);},function(){[-1,1].forEach(function(s){var o=cil(t,'#444',.014,.34,s*.12,.2,0);o.rotation.z=-s*.25;esf(t,'#7dff6a',.06,.06,.06,s*.165,.38,0,90);});},
    function(){var o=cone(t,'#7a4fd0',.24,.52,0,.28,0);cil(t,'#5b36a8',.34,.03,0,.04,0);esf(t,'#ffe46a',.05,.05,.03,.07,.24,.17);}].forEach(function(f,i){if(f&&i===(d.chap||0))f();});
  var oc=d.ocu||0;if(oc===1)[-1,1].forEach(function(s){anel(h,'#c0392b',.13,.02,s*.21,.26,.24);});if(oc===2){[-1,1].forEach(function(s){esf(h,'#101018',.14,.11,.03,s*.21,.26,.25,90);});var br=cil(h,'#101018',.018,.2,0,.28,.26);br.rotation.z=Math.PI/2;}if(oc===3){var q=anel(c,'#ff8a3d',.31,.085,0,.68,.06);q.rotation.x=1.5;esf(c,'#ff8a3d',.09,.2,.05,.16,.52,.37);}if(oc===4){var q2=esf(c,'#d8332f',.36,.44,.05,0,.44,-.42);q2.rotation.x=.25;}
  ['pe','pd'].forEach(function(n,i){var s=i?1:-1,q=p[n]=grupo(g,s*.3,.3,-.08);esf(q,C,.17,.2,.26,s*.05,-.02,0);esf(q,es,.13,.04,.2,s*.09,-.26,.18);});g.t=t;g.alt=d.chap?1.75:1.45;return g;}

/* pug: de quatro patas, máscara preta, ruguinhas e rabo enrolado */
function pug(){var g=grupo(),p=g.p={},C='#e3bd88',K='#2b2224',R='#b98d5c';var c=p.corpo=grupo(g);
  esf(c,C,.36,.34,.5,0,.56,-.08);esf(c,'#f3dcb4',.27,.29,.22,0,.52,.27);
  p.rabo=grupo(c,0,.82,-.5);tubo(p.rabo,C,.065,[[0,-.08,.06],[0,.1,-.06],[.02,.24,.02],[.05,.17,.12],[.08,.06,.05],[.1,.1,-.02]]);
  var k=anel(c,'#e0407f',.27,.05,0,.74,.3);k.rotation.x=1.15;esf(c,'#ffd23f',.07,.07,.05,0,.56,.53,90);
  var h=p.cab=grupo(c,0,1,.36);esf(h,C,.37,.33,.32,0,0,0);esf(h,K,.235,.18,.17,0,-.1,.23);
  [-1,1].forEach(function(s){esf(h,K,.12,.12,.07,s*.17,.05,.25);olho(h,s*.17,.06,.28,.1);
    var e=grupo(h,s*.27,.24,.02);e.rotation.z=s*.5;esf(e,K,.12,.19,.07,s*.05,-.08,.05);
    esf(h,K,.1,.085,.08,s*.075,-.14,.35);});
  tubo(h,R,.016,[[-.13,.2,.245],[0,.165,.3],[.13,.2,.245]]);tubo(h,R,.016,[[-.1,.255,.2],[0,.225,.265],[.1,.255,.2]]);
  esf(h,'#0c090b',.065,.045,.05,0,-.04,.41,90);p.ling=esf(h,'#ff7f9c',.055,.1,.025,0,-.25,.38);
  [['ae',-.19,.24],['ad',.19,.24],['pe',-.2,-.36],['pd',.2,-.36]].forEach(function(q){var l=p[q[0]]=grupo(g,q[1],.38,q[2]);esf(l,C,.105,.2,.115,0,-.13,0);esf(l,K,.1,.06,.13,0,-.32,.04);});
  g.alt=1.5;return g;}

/* ---- O COMPRIDO: rosto claro, corpo que some no escuro ---- */
function comprido(){
  var g=grupo(),p=g.p={},E='#1a151b',F='#cdc3b0',i;var q=p.quadril=grupo(g,0,1.75,0);esf(q,E,.24,.2,.18,0,0,0,50);
  var t=p.torso=grupo(q,0,.05,0);esf(t,E,.2,.42,.17,0,.36,0,50);esf(t,E,.31,.36,.22,0,.8,0,50);for(i=0;i<5;i++){[-1,1].forEach(function(s){var r=anel(t,'#352c36',.2-i*.012,.018,s*.05,.94-i*.1,.03,Math.PI*.8);r.rotation.set(Math.PI/2,0,s>0?-.9:2.1);});}
  for(i=0;i<6;i++)cone(t,'#0f0b10',.035,.14,0,.3+i*.13,-.2,-1.3);
  var n=p.pesc=grupo(t,0,1.08,.02);tubo(n,E,.075,[[0,0,0],[0,.22,.05],[.02,.42,.16],[0,.56,.3]]);
  var h=p.cab=grupo(n,0,.62,.36);esf(h,F,.29,.43,.3,0,.05,0,40);esf(h,'#a99e8c',.2,.1,.1,0,.33,.18);esf(h,'#b7ac98',.1,.16,.08,-.2,-.12,.15);esf(h,'#b7ac98',.1,.16,.08,.2,-.12,.15);
  p.pup=[];[[-.125,.1,.255,.1,.14],[.13,.12,.25,.115,.16]].forEach(function(o){esf(h,'#040205',o[3],o[4],.07,o[0],o[1],o[2]);var m=peca(h,GE,luz('#ffffff'),.017,.017,.012,o[0],o[1],o[2]+.068);p.pup.push(m);});
  [[-.21,.3,.16,.035],[.2,.33,.17,.042],[.03,.33,.25,.032],[.25,.03,.14,.03]].forEach(function(o){esf(h,'#040205',o[3],o[3]*1.3,.03,o[0],o[1],o[2]);p.pup.push(peca(h,GE,luz('#ff2a1a'),.009,.009,.008,o[0],o[1],o[2]+.03));});
  p.goela=esf(h,'#2a0509',.2,.1,.17,0,-.23,.12);var fileira=function(pa,y,s,n,z){for(var i=0;i<n;i++){var a=(i/(n-1)-.5)*2.3,l=.075+((i*7)%4)*.018;cone(pa,'#e0d3a8',.022,l,Math.sin(a)*.2,y+s*l*.4,z+Math.cos(a)*.2,s<0?Math.PI:0,0);}};
  fileira(h,-.17,-1,12,.08);var j=p.maxi=grupo(h,0,-.2,-.02);esf(j,F,.23,.11,.22,0,-.11,.1,40);esf(j,'#2a0509',.19,.05,.17,0,-.035,.11);fileira(j,-.06,1,11,.1);
  /* o sorriso que vai até a orelha */tubo(h,'#120507',.012,[[-.27,-.02,.1],[-.21,-.14,.2],[0,-.19,.3],[.21,-.14,.2],[.28,0,.08]]);
  for(i=0;i<22;i++){var a=i/22*TAU,R=.24;if(Math.cos(a)>.75)continue;tubo(h,'#08060a',.012,[[Math.sin(a)*R*.7,.42,Math.cos(a)*R*.6-.03],[Math.sin(a)*R*1.3,.25,Math.cos(a)*R*1.2-.03],[Math.sin(a)*R*1.35+.03*Math.sin(i*5),-.2-.12*(i%4),Math.cos(a)*R*1.2-.06]]);}
  function braco(s){var b=grupo(t,s*.3,.95,0);tubo(b,E,.06,[[0,0,0],[s*.07,-.4,.02],[s*.02,-.85,0]]);esf(b,E,.085,.085,.085,0,0,0,50);var f=grupo(b,s*.02,-.85,0);esf(f,E,.07,.08,.07,0,0,0,50);tubo(f,E,.045,[[0,0,0],[s*.03,-.45,.03],[0,-.92,.02]]);var m=grupo(f,0,-.94,.02);esf(m,'#241d25',.075,.1,.05,0,0,0);
    for(var i=0;i<4;i++){var x=(i-1.5)*.045;tubo(m,'#241d25',.016,[[x,-.05,0],[x*1.9,-.22,.05],[x*2.3,-.4,.02]]);cone(m,'#0a0709',.016,.13,x*2.35,-.45,.01,Math.PI);}b.f=f;return b;}
  p.be=braco(-1);p.bd=braco(1);
  function perna(s){var b=grupo(q,s*.14,-.08,0);tubo(b,E,.07,[[0,0,0],[s*.05,-.42,.08],[s*.03,-.82,.03]]);var f=grupo(b,s*.03,-.82,.03);esf(f,E,.075,.075,.075,0,0,0,50);tubo(f,E,.05,[[0,0,0],[0,-.42,-.06],[0,-.8,0]]);esf(f,'#241d25',.08,.05,.22,0,-.83,.1);b.f=f;return b;}
  p.pe=perna(-1);p.pd=perna(1);g.alt=3.9;return g;}
/* o jeito que o rato vê o mesmo monstro */
function fofo(){var g=grupo(),p=g.p={},c=p.corpo=grupo(g),C='#b48cf2';esf(c,C,.95,.95,.85,0,1.05,0);for(var i=0;i<26;i++){var a=i*2.4,y=-.85+i/13;var r=Math.sqrt(Math.max(0,1-y*y));if(Math.sin(a)*r>.45)continue;esf(c,i%2?'#c3a2f7':'#a67be8',.2,.2,.2,Math.cos(a)*r*.86,1.05+y*.86,Math.sin(a)*r*.76);}
  esf(c,'#efe3ff',.58,.55,.3,0,.92,.6);olho(c,-.3,1.32,.75,.2);olho(c,.3,1.32,.75,.2);esf(c,'#ff9ec4',.13,.08,.05,-.56,1.08,.68);esf(c,'#ff9ec4',.13,.08,.05,.56,1.08,.68);var s=anel(c,'#5a3a86',.16,.03,0,1.06,.87,Math.PI);s.rotation.z=Math.PI;[-1,1].forEach(function(q){var k=cone(c,'#ffe08a',.12,.34,q*.42,1.98,0,0,-q*.35);void k;var l=esf(c,'#ff6fae',.18,.13,.08,q*.17,1.98,.35);l.rotation.z=q*.4;});esf(c,'#e0407f',.07,.08,.08,0,1.98,.38);
  p.ae=grupo(c,-.88,1.1,.1);p.ad=grupo(c,.88,1.1,.1);[p.ae,p.ad].forEach(function(a){esf(a,C,.16,.34,.16,0,-.22,0);});[-1,1].forEach(function(q){esf(g,'#8f63d6',.26,.16,.34,q*.4,.14,.12);});g.alt=2.4;return g;}

function placa(tx,cor,fundo,larg){var c=document.createElement('canvas');c.width=512;c.height=112;var x=c.getContext('2d');x.font='700 58px "Baloo 2",Fredoka,Arial';x.textAlign='center';x.textBaseline='middle';if(fundo){var w=Math.min(500,x.measureText(tx).width+50);x.fillStyle=fundo;x.beginPath();x.moveTo(256-w/2+28,10);x.arcTo(256+w/2,10,256+w/2,102,28);x.arcTo(256+w/2,102,256-w/2,102,28);x.arcTo(256-w/2,102,256-w/2,10,28);x.arcTo(256-w/2,10,256+w/2,10,28);x.fill();}else{x.lineWidth=12;x.lineJoin='round';x.strokeStyle='rgba(10,6,16,.9)';x.strokeText(tx,256,60,490);}x.fillStyle=cor||'#fff';x.fillText(tx,256,60,490);
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:!!fundo,fog:false,transparent:true}));s.scale.set(larg||2,(larg||2)*112/512,1);return s;}
window.Arte={mat:mat,luz:luz,esf:esf,cil:cil,cone:cone,tubo:tubo,anel:anel,grupo:grupo,peca:peca,GE:GE,GC:GC,GK:GK,galinha:galinha,rato:rato,sapo:sapo,pug:pug,CORES:CORES,NCH:NCH,NOC:NOC,comprido:comprido,fofo:fofo,placa:placa};
})();
