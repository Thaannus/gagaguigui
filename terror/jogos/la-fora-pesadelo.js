/* la-fora-pesadelo.js — só do Modo Laura: fantasias do monstro, a Dona Insônia e o labirinto do sonho */
(function(){
'use strict';
var A=Arte,TAU=Math.PI*2;
function pano(par,cor,geo,x,y,z,op){var m=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:cor,side:THREE.DoubleSide,shininess:8}));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;}
var NOMES=['Sem fantasia','Abóbora','Múmia','Vampiro','Surpresa'];
/* ---- veste o monstro ---- */
function veste(mon,k){
  if(mon.fan===k)return;(mon.fanL||[]).forEach(function(g){g.parent&&g.parent.remove(g);});mon.fanL=[];mon.fan=k;if(!k)return;
  var p=mon.p,i,a,h=A.grupo(p.cab),t=A.grupo(p.torso);mon.fanL.push(h,t);
  if(k===1){ /* abóbora: a boca dele continua de fora */
    for(i=0;i<10;i++){a=i/10*TAU;A.esf(h,i%2?'#d9691a':'#e87a22',.17,.3,.17,Math.sin(a)*.24,.17,Math.cos(a)*.22);}A.esf(h,'#c95c12',.33,.26,.31,0,.17,0);
    var c=A.cil(h,'#4f6b2a',.045,.24,.02,.54,0);c.rotation.z=.3;
    [-1,1].forEach(function(s){var o=A.peca(h,new THREE.ConeGeometry(.1,.17,3),A.luz('#ffc22e'),1,1,.35,s*.14,.17,.385);o.rotation.z=s*.28;A.peca(h,A.GE,A.luz('#ff3a10'),.022,.03,.02,s*.14,.13,.43);});A.peca(h,new THREE.ConeGeometry(.045,.08,3),A.luz('#ffc22e'),1,1,.35,0,.02,.4);
    for(i=0;i<16;i++){a=i/16*TAU;var f=A.cone(t,i%2?'#5d7a34':'#3f5a26',.075,.42,Math.sin(a)*.2,.98,Math.cos(a)*.17,0,0);f.rotation.set(Math.cos(a)*2.2,0,-Math.sin(a)*2.2);}}
  if(k===2){ /* múmia */
    for(i=0;i<7;i++){if(i===2||i===3)continue;var r=A.anel(h,i%2?'#d8ccaa':'#c2b48e',.27-(i>4?.03:0)-(i===0?.02:0),.045,0,-.02+i*.075,.0);r.rotation.set(Math.PI/2+(i%2?.16:-.12),(i%3-1)*.14,0);}
    var x=A.anel(h,'#d8ccaa',.27,.04,0,.14,0);x.rotation.set(Math.PI/2,.62,0);
    for(i=0;i<11;i++){r=A.anel(t,i%2?'#d8ccaa':'#b9aa84',.2+Math.sin(i/10*Math.PI*.8)*.11,.05,0,.02+i*.095,0);r.rotation.set(Math.PI/2+(i%2?.2:-.14),(i%3-1)*.16,0);r.scale.y=.75;}
    [p.be,p.bd].forEach(function(b){[b,b.f].forEach(function(q){var g=A.grupo(q);mon.fanL.push(g);for(var i=0;i<6;i++){var r=A.anel(g,i%2?'#d8ccaa':'#c2b48e',.065,.026,0,-.08-i*.14,.02);r.rotation.set(Math.PI/2+(i%2?.3:-.3),0,0);}var s=pano(g,'#c9bb95',new THREE.PlaneGeometry(.06,.55),.05,-.62,.03);s.rotation.set(.1,.5,.12);});});
    for(i=0;i<5;i++){var s=pano(t,'#c9bb95',new THREE.PlaneGeometry(.07,.6+i*.1),-.2+i*.1,-.3,-.16+(i%2)*.3);s.rotation.set(.12*(i%2?1:-1),i,.1);}}
  if(k===3){ /* vampiro */
    pano(t,'#0c090f',new THREE.CylinderGeometry(.3,.85,1.75,20,1,true,Math.PI*.5+.35,Math.PI-.7),0,.17,-.02);pano(t,'#7d0c18',new THREE.CylinderGeometry(.28,.8,1.72,20,1,true,Math.PI*.5+.35,Math.PI-.7),0,.17,.0);
    pano(t,'#7d0c18',new THREE.CylinderGeometry(.5,.24,.55,18,1,true,Math.PI*.5+.2,Math.PI-.4),0,1.25,0);pano(t,'#0c090f',new THREE.CylinderGeometry(.525,.25,.55,18,1,true,Math.PI*.5+.2,Math.PI-.4),0,1.25,-.012);
    A.esf(h,'#08060b',.31,.27,.32,0,.31,-.07,90);A.cone(h,'#08060b',.09,.24,0,.36,.2,Math.PI*.86);
    [-1,1].forEach(function(s){A.cone(h,'#fffbe8',.034,.24,s*.1,-.27,.3,Math.PI);A.cone(h,'#cdc3b0',.07,.26,s*.31,.16,-.02,0,-s*.5);});
    A.esf(t,'#c81426',.065,.065,.04,0,.98,.22,100);}
}
/* ---- Dona Insônia: rosto de lua, olhos que nunca fecham, corpo de cobertor ---- */
function insonia(){
  var g=A.grupo(),p=g.p={},h=p.cab=A.grupo(g,0,2.75,.1),i,a;p.tr=[];
  A.esf(h,'#d6dcf2',.62,.66,.34,0,0,0,30);[[-.3,.34,.1],[.34,-.12,.12],[.1,.46,.07],[-.4,-.2,.08],[.02,-.42,.06]].forEach(function(o){A.esf(h,'#aab3d6',o[2],o[2],.05,o[0],o[1],.27);});
  p.ol=[];[-1,1].forEach(function(s){A.esf(h,'#1c1f3d',.255,.275,.08,s*.25,.1,.27);A.peca(h,A.GE,new THREE.MeshBasicMaterial({color:0xfff6c8,fog:false}),.2,.215,.07,s*.25,.1,.31);p.ol.push(A.peca(h,A.GE,new THREE.MeshBasicMaterial({color:0x0a0618,fog:false}),.05,.055,.03,s*.25,.1,.375));for(var i=0;i<3;i++){var v=A.anel(h,'#6a5c94',.27+i*.045,.013,s*.25,.08-i*.012,.27,Math.PI*.8);v.rotation.z=Math.PI*1.1;}});
  p.boca=A.esf(h,'#120a24',.12,.05,.06,0,-.33,.3);for(i=0;i<7;i++)A.cone(p.boca,'#f3f0ff',.13,.7,(i-3)*.27,.75,.5,Math.PI);
  /* touca de dormir comprida */A.cone(h,'#4b3a86',.52,.8,0,.78,-.08,-.1,0);A.tubo(h,'#4b3a86',.09,[[0,1.1,-.12],[.3,1.35,-.15],[.62,1.05,-.1],[.7,.55,0]]);A.esf(h,'#e9e4ff',.13,.13,.13,.7,.45,0);var b=A.anel(h,'#e9e4ff',.5,.09,0,.42,-.06);b.rotation.x=Math.PI/2+.1;b.scale.y=.7;
  /* cobertor em tiras */
  var c=p.corpo=A.grupo(g,0,2.2,0);A.esf(c,'#39407c',.42,.4,.3,0,-.05,0);for(i=0;i<16;i++){a=i/16*TAU;var L=1.5+((i*7)%5)*.13,q=A.grupo(c,Math.sin(a)*.27,-.05,Math.cos(a)*.2);q.rotation.y=a;var m=pano(q,i%2?'#39407c':'#59508f',new THREE.PlaneGeometry(.27,L,1,3),0,-L/2,.05);m.rotation.x=-.16;for(var k=0;k<3;k++)A.peca(q,A.GE,A.luz('#cfd3ff'),.022,.022,.01,(k-1)*.07,-.4-k*.42,.13+k*.06);p.tr.push(q);}
  p.br=[-1,1].map(function(s){var b=A.grupo(g,s*.36,2.15,.05);A.tubo(b,'#8d93bf',.045,[[0,0,0],[s*.3,-.1,.35],[s*.2,.05,.95]]);for(var i=0;i<5;i++)A.tubo(b,'#b9bfe6',.016,[[s*.2,.05,.93],[s*.2+(i-2)*.07,.08,1.15],[s*.2+(i-2)*.11,-.06,1.38]]);return b;});
  g.alt=3.6;return g;}
/* ---- labirinto do sonho ---- */
var N=7,T=4.4,OX=300,OZ=300;
function centro(c){return{x:OX+((c%N)-(N-1)/2)*T,z:OZ+((c/N|0)-(N-1)/2)*T};}
function celula(p){var x=Math.round((p.x-OX)/T+(N-1)/2),z=Math.round((p.z-OZ)/T+(N-1)/2);x=Math.max(0,Math.min(N-1,x));z=Math.max(0,Math.min(N-1,z));return z*N+x;}
function viz(c){var x=c%N,z=c/N|0,l=[];if(x)l.push(c-1);if(x<N-1)l.push(c+1);if(z)l.push(c-N);if(z<N-1)l.push(c+N);return l;}
function chave(a,b){return Math.min(a,b)+'_'+Math.max(a,b);}
function rota(ab,de){var d=[],f=[de],i;for(i=0;i<N*N;i++)d.push(-1);d[de]=0;while(f.length){var c=f.shift();viz(c).forEach(function(v){if(d[v]<0&&ab[chave(c,v)]){d[v]=d[c]+1;f.push(v);}});}return d;}
function xadrez(){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');for(var i=0;i<4;i++){x.fillStyle=(i+(i>>1))%2?'#4a3f7d':'#221c42';x.fillRect(i%2*64,(i>>1)*64,64,64);}var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(N*1.5,N*1.5);return t;}
function labirinto(){
  var ab={},vis={0:1},pil=[0],i;while(pil.length){var c=pil[pil.length-1],l=viz(c).filter(function(v){return!vis[v];});if(!l.length){pil.pop();continue;}var n=l[Math.random()*l.length|0];vis[n]=1;ab[chave(c,n)]=1;pil.push(n);}
  for(i=0;i<24;i++){c=Math.random()*N*N|0;l=viz(c);ab[chave(c,l[Math.random()*l.length|0])]=1;}/* caminhos extras para dar para fugir */
  var g=A.grupo(),par=[],w=.22,H=T/2;function pa(x,z,dx,dz){par.push([x-dx,z-dz,x+dx,z+dz]);}
  for(c=0;c<N*N;c++){var p=centro(c),x=c%N,z=c/N|0;if(x===0)pa(p.x-H,p.z,w,H+w);if(z===0)pa(p.x,p.z-H,H+w,w);if(x===N-1||!ab[chave(c,c+1)])pa(p.x+H,p.z,w,H+w);if(z===N-1||!ab[chave(c,c+N)])pa(p.x,p.z+H,H+w,w);}
  var o=new THREE.Object3D(),m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshPhongMaterial({color:0x5a4a92,shininess:10}),par.length),r=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshPhongMaterial({color:0xb9a8e8,shininess:30}),par.length*2);m.castShadow=m.receiveShadow=true;
  par.forEach(function(q,i){var a=(q[0]+q[2])/2,b=(q[1]+q[3])/2,sx=q[2]-q[0],sz=q[3]-q[1];o.position.set(a,1.8,b);o.scale.set(sx,3.6,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);[.14,3.62].forEach(function(y,k){o.position.set(a,y,b);o.scale.set(sx+.1,k?.16:.28,sz+.1);o.updateMatrix();r.setMatrixAt(i*2+k,o.matrix);});});m.frustumCulled=r.frustumCulled=false;g.add(m,r);
  var f=new THREE.Mesh(new THREE.PlaneGeometry(N*T,N*T),new THREE.MeshPhongMaterial({map:xadrez(),shininess:20}));f.rotation.x=-Math.PI/2;f.position.set(OX,0,OZ);f.receiveShadow=true;g.add(f);
  /* portas falsas, tortas, e travesseiros voando */
  for(i=0;i<par.length;i+=3){var q=par[i],dx=q[2]-q[0]>1,s=i%2?1:-1,d=A.grupo(g,(q[0]+q[2])/2+(dx?0:s*.25),0,(q[1]+q[3])/2+(dx?s*.25:0));d.rotation.y=dx?(s>0?0:Math.PI):s*Math.PI/2;d.rotation.z=((i*7)%5-2)*.06;var b=new THREE.Mesh(new THREE.BoxGeometry(1.25,2.4,.08),A.mat(['#8a3f63','#3f6a8a','#8a7a3f'][i%3]));b.position.y=1.3;d.add(b);A.esf(d,'#ffd98a',.06,.06,.06,.45,1.25,.08,90);}
  var voa=[];for(i=0;i<14;i++){var pc=centro((i*11+3)%(N*N)),t=A.grupo(g,pc.x+(i%3-1),2.7,pc.z+(i%2?.9:-.9));A.esf(t,'#efeaff',.42,.15,.28,0,0,0);t.rotation.z=i;voa.push(t);}
  var ds=rota(ab,0),longe=0;ds.forEach(function(v,k){if(v>ds[longe])longe=k;});
  /* o despertador */
  var pr=centro(longe),re=A.grupo(g,pr.x,0,pr.z);A.cil(re,'#3a2f66',.45,.7,0,.35,0);var k=A.grupo(re,0,1.25,0),z0=A.cil(k,'#ffd23f',.42,.26,0,0,0);z0.rotation.x=Math.PI/2;z0=A.cil(k,'#fffdf2',.35,.28,0,0,0);z0.rotation.x=Math.PI/2;[-1,1].forEach(function(s){A.esf(k,'#ff6b5a',.17,.15,.14,s*.25,.43,0,80);A.cil(k,'#8a6a1a',.04,.2,s*.22,-.45,0);A.cil(k,'#222',.02,.24,0,.09,s*.155);var b=A.cil(k,'#222',.02,.18,.08,0,s*.155);b.rotation.z=Math.PI/2;});A.peca(re,A.GE,A.luz('#fff2b0'),.05,.05,.05,0,2.1,0);
  var dl=rota(ab,longe),cs=[];ds.forEach(function(v,k){if(v>=6&&k!==longe&&dl[k]>=3)cs.push(k);});if(!cs.length)cs=[N*N-1];
  return{g:g,ab:ab,par:par,voa:voa,rel:k,relogio:pr,cel:longe,ini:centro(0),ela:centro(cs[Math.random()*cs.length|0]),dist:ds[longe]};
}
/* ela não sabe onde você está: vagueia, e só persegue de verdade quando está perto */
function cacada(S,l,g,e,t,dt){
  S.ro=(S.ro||0)-dt;var ca=celula(g),ce=celula(e);
  if(S.ro<=0){S.ro=.35;var ds=rota(l.ab,ce);S.perto=ds[ca]<=2;var abre=viz(ca).filter(function(v){return l.ab[chave(ca,v)];});
    if(ca===ce)S.al=null;else if(S.perto)S.al=abre.sort(function(a,b){return ds[a]-ds[b];})[0];
    else{var q=S.al==null?null:centro(S.al);if(!q||Math.hypot(q.x-g.x,q.z-g.z)<.2){var n=abre.filter(function(v){return v!==S.ant;});if(!n.length)n=abre;S.ant=ca;S.al=Math.random()<.12?n.sort(function(a,b){return ds[a]-ds[b];})[0]:n[Math.random()*n.length|0];}}}
  q=S.al==null?e:centro(S.al);var a=Math.atan2(q.x-g.x,q.z-g.z),d=Math.hypot(q.x-g.x,q.z-g.z),w=Math.min(d,(S.perto?2.6+Math.min(.9,t*.012):2)*dt);g.x+=Math.sin(a)*w;g.z+=Math.cos(a)*w;if(d<.15)S.ro=0;return a;}
window.Pesadelo={cacada:cacada,NOMES:NOMES,veste:veste,insonia:insonia,labirinto:labirinto,celula:celula,centro:centro,viz:viz,chave:chave,rota:rota};
})();
