/* quitanda-desenho.js — a folha de desenhar e o recorte da foto do desenho em papel */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},W=480,H=640,cv=$('dc'),c=cv.getContext('2d',{willReadFrequently:true});
var cor='#1a1a1a',fer='lapis',tam=12,pilha=[],ult=null,pid=null,cb=null,foto=null,forca=0,sujo=false;
var CORES=['#1a1a1a','#ffffff','#e2363b','#ff8fb0','#f7a02e','#ffd23f','#9fd33a','#3e9a4a','#5ec6e6','#2f6fe0','#8e3bb5','#9c5a2c','#f2c79b','#9a9a9a'];
CORES.forEach(function(k,i){var b=document.createElement('button');b.style.background=k;b.setAttribute('aria-label','Cor '+(i+1));if(!i)b.className='on';
  b.onclick=function(){cor=k;marca(b);if(fer==='borr')usa('lapis');};$('cores').appendChild(b);});
var cc=document.createElement('input');cc.type='color';cc.value='#ff6b8a';cc.setAttribute('aria-label','Outra cor');cc.oninput=function(){cor=cc.value;marca(null);if(fer==='borr')usa('lapis');};$('cores').appendChild(cc);
function marca(b){[].forEach.call($('cores').querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});}
function usa(f){fer=f;[].forEach.call($('ferr').querySelectorAll('[data-f]'),function(x){x.classList.toggle('on',x.dataset.f===f);});}
$('ferr').onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.f)usa(b.dataset.f);
  if(b.dataset.t){tam=+b.dataset.t;[].forEach.call($('ferr').querySelectorAll('[data-t]'),function(x){x.classList.toggle('on',x===b);});}};
function guarda(){pilha.push(c.getImageData(0,0,W,H));if(pilha.length>15)pilha.shift();}
$('dDes').onclick=function(){if(pilha.length)c.putImageData(pilha.pop(),0,0);};
$('dLimpa').onclick=function(){guarda();c.clearRect(0,0,W,H);foto=null;$('rec').hidden=true;};
function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function risca(a,b){c.globalCompositeOperation=fer==='borr'?'destination-out':'source-over';c.strokeStyle=cor;c.lineWidth=fer==='borr'?tam*1.8:tam;c.lineCap=c.lineJoin='round';
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0]+.01,b[1]);c.stroke();c.globalCompositeOperation='source-over';}
cv.onpointerdown=function(e){if(pid!==null)return;e.preventDefault();var p=pos(e);sujo=true;guarda();if(fer==='balde'){balde(p[0]|0,p[1]|0);return;}
  pid=e.pointerId;try{cv.setPointerCapture(pid);}catch(_){}ult=p;risca(p,p);};
cv.onpointermove=function(e){if(e.pointerId!==pid)return;var l=e.getCoalescedEvents?e.getCoalescedEvents():[e];(l.length?l:[e]).forEach(function(q){var p=pos(q);risca(ult,p);ult=p;});};
cv.onpointerup=cv.onpointercancel=function(e){if(e.pointerId===pid)pid=null;};
function hex(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];}
function balde(x,y){
  var im=c.getImageData(0,0,W,H),d=im.data,i0=(y*W+x)*4,r=d[i0],g=d[i0+1],b=d[i0+2],a=d[i0+3],m=new Uint8Array(W*H),f=[y*W+x],borda=false,k=hex(cor),i;
  function igual(i){i*=4;if(a<60)return d[i+3]<150;return d[i+3]>=60&&Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)<95;}
  m[f[0]]=1;
  while(f.length){i=f.pop();var px=i%W,py=i/W|0;if(!px||!py||px===W-1||py===H-1)borda=true;
    if(px&&!m[i-1]&&igual(i-1)){m[i-1]=1;f.push(i-1);}if(px<W-1&&!m[i+1]&&igual(i+1)){m[i+1]=1;f.push(i+1);}
    if(py&&!m[i-W]&&igual(i-W)){m[i-W]=1;f.push(i-W);}if(py<H-1&&!m[i+W]&&igual(i+W)){m[i+W]=1;f.push(i+W);}}
  if(borda&&a<60){pilha.pop();window.avisa('Tem um buraquinho no traço! Feche a linha para pintar dentro.');return;}
  for(i=0;i<W*H;i++)if(m[i]||(i%W&&m[i-1])||(i%W<W-1&&m[i+1])||m[i-W]||m[i+W]){var q=i*4;
    if(m[i]){d[q]=k[0];d[q+1]=k[1];d[q+2]=k[2];d[q+3]=255;}
    else if(d[q+3]<255){var t=d[q+3]/255;d[q]=d[q]*t+k[0]*(1-t);d[q+1]=d[q+1]*t+k[1]*(1-t);d[q+2]=d[q+2]*t+k[2]*(1-t);d[q+3]=255;}}
  c.putImageData(im,0,0);
}
/* inunda a partir da borda; devolve 1 onde é "fora" */
function fora(livre,w,h){var m=new Uint8Array(w*h),f=[],i;function p(i){if(!m[i]&&livre[i]){m[i]=1;f.push(i);}}
  for(i=0;i<w;i++){p(i);p((h-1)*w+i);}for(i=0;i<h;i++){p(i*w);p(i*w+w-1);}
  while(f.length){i=f.pop();var x=i%w;if(x)p(i-1);if(x<w-1)p(i+1);if(i>=w)p(i-w);if(i<w*(h-1))p(i+w);}return m;}
function engorda(m,w,h,r){for(var k=0;k<r;k++){var n=new Uint8Array(m);for(var i=0;i<w*h;i++)if(m[i]){if(i%w)n[i-1]=1;if(i%w<w-1)n[i+1]=1;if(i>=w)n[i-w]=1;if(i<w*(h-1))n[i+w]=1;}m=n;}return m;}
/* foto do papel: descobre a cor do papel em cada pedaço (por causa da sombra) e tira só o que está por fora do desenho */
function recorta(img,forca){
  var e=Math.min(1,640/Math.max(img.width,img.height)),w=Math.round(img.width*e),h=Math.round(img.height*e),k=document.createElement('canvas');k.width=w;k.height=h;
  var g=k.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);var im=g.getImageData(0,0,w,h),d=im.data,i,x,y,z;
  var B=32,bw=Math.ceil(w/B),bh=Math.ceil(h/B),gr=[];
  function claro(x0,y0,x1,y1){var l=[];for(var y=Math.max(0,y0);y<Math.min(h,y1);y+=3)for(var x=Math.max(0,x0);x<Math.min(w,x1);x+=3){var i=(y*w+x)*4,mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);l.push([d[i]+d[i+1]+d[i+2]-(mx-mn)*2,i]);}
    l.sort(function(a,b){return a[0]-b[0];});var s=[0,0,0],n=0;for(var q=l.length*.8|0;q<l.length*.95;q++){i=l[q][1];s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];n++;}n=n||1;return[s[0]/n,s[1]/n,s[2]/n];}
  for(y=0;y<bh;y++)for(x=0;x<bw;x++)gr.push(claro(x*B-B*1.5,y*B-B*1.5,x*B+B*2.5,y*B+B*2.5));
  /* pedaço todo pintado não tem papel: usa o mais claro da vizinhança maior */
  var glob=claro(0,0,w,h),gs=glob[0]+glob[1]+glob[2];gr=gr.map(function(q){var s=q[0]+q[1]+q[2],sat=Math.max.apply(0,q)-Math.min.apply(0,q);return s<gs*.62||sat>60?glob:q;});
  var tinta=new Uint8Array(w*h),lim=.86+forca*-.05;
  for(y=0;y<h;y++)for(x=0;x<w;x++){var fx=Math.min(bw-1,Math.max(0,x/B-.5)),fy=Math.min(bh-1,Math.max(0,y/B-.5)),ax=fx|0,ay=fy|0,bx=Math.min(bw-1,ax+1),by=Math.min(bh-1,ay+1),tx=fx-ax,ty=fy-ay,mn=9,mx=0;i=(y*w+x)*4;
    for(z=0;z<3;z++){var pp=(gr[ay*bw+ax][z]*(1-tx)+gr[ay*bw+bx][z]*tx)*(1-ty)+(gr[by*bw+ax][z]*(1-tx)+gr[by*bw+bx][z]*tx)*ty,v=d[i+z]/Math.max(40,pp);if(v<mn)mn=v;if(v>mx)mx=v;
      d[i+z]=Math.min(255,d[i+z]*Math.min(1.6,250/Math.max(90,pp)));}
    if(mn<lim||mx-mn>.13+forca*.03)tinta[y*w+x]=1;}
  var gorda=engorda(tinta,w,h,2),livre=new Uint8Array(w*h);for(i=0;i<w*h;i++)livre[i]=gorda[i]?0:1;
  var f=engorda(fora(livre,w,h),w,h,2);
  /* fica só com os pedaços grandes: sujeira e cantos da foto somem */
  var id=new Int32Array(w*h),tam=[0],cx=[0],pil=[];
  for(i=0;i<w*h;i++)if(!id[i]&&!(f[i]&&!tinta[i])){var n=tam.length,s=0,bo=0;id[i]=n;pil.push(i);while(pil.length){z=pil.pop();s++;x=z%w;if(!x||x===w-1||z<w||z>=w*(h-1))bo++;
      [x?z-1:-1,x<w-1?z+1:-1,z-w,z+w].forEach(function(q){if(q>=0&&q<w*h&&!id[q]&&!(f[q]&&!tinta[q])){id[q]=n;pil.push(q);}});}tam.push(s);cx.push(bo);}
  var mai=0;tam.forEach(function(s,i){if(!mai||s-cx[i]*40>tam[mai]-cx[mai]*40)if(i)mai=i;});
  var x0=w,y0=h,x1=0,y1=0;
  for(i=0;i<w*h;i++){z=id[i];if(!z||(z!==mai&&(tam[z]<tam[mai]*.02||cx[z])))d[i*4+3]=0;else{x=i%w;y=i/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
  g.putImageData(im,0,0);if(x1<=x0)return null;
  var o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(k,-x0,-y0);return o;
}
function poeFoto(){var k=recorta(foto,forca);c.clearRect(0,0,W,H);if(!k){window.avisa('Não achei o desenho. Tente uma foto com mais luz.');return;}
  var e=Math.min((W-30)/k.width,(H-30)/k.height);c.imageSmoothingQuality='high';c.drawImage(k,(W-k.width*e)/2,H-15-k.height*e,k.width*e,k.height*e);}
$('dFoto').onclick=function(){$('arq').value='';$('arq').click();};
$('arq').onchange=function(){var f=$('arq').files[0];if(!f)return;var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){guarda();foto=im;forca=0;sujo=true;poeFoto();$('rec').hidden=false;$('guia').hidden=true;URL.revokeObjectURL(u);};im.onerror=function(){window.avisa('Não consegui abrir essa foto.');};im.src=u;};
$('rMenos').onclick=function(){if(!foto)return;guarda();forca=Math.max(-2,forca-1);poeFoto();};
$('rMais').onclick=function(){if(!foto)return;guarda();forca=Math.min(5,forca+1);poeFoto();};
/* fecha o desenho: pinta de branco o que ficou vazio por dentro, corta a sobra e põe a borda de adesivo */
function pronto(){
  var im=c.getImageData(0,0,W,H),d=im.data,l=new Uint8Array(W*H),i,x0=W,y0=H,x1=0,y1=0,x,y;
  for(i=0;i<W*H;i++)l[i]=d[i*4+3]<110?1:0;var f=fora(l,W,H);
  for(i=0;i<W*H;i++){var q=i*4;if(!f[i]&&d[q+3]<255){var a=d[q+3]/255;d[q]=d[q]*a+255*(1-a);d[q+1]=d[q+1]*a+255*(1-a);d[q+2]=d[q+2]*a+255*(1-a);d[q+3]=255;}
    if(d[q+3]>40){x=i%W;y=i/W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
  if(x1-x0<20||y1-y0<20)return null;
  var t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);
  var lim=[[440,90000],[360,90000],[280,90000],[200,1e9]],w=x1-x0+1,h=y1-y0+1;
  for(i=0;i<lim.length;i++){var e=Math.min(1,lim[i][0]/Math.max(w,h)),b=5,k=document.createElement('canvas'),s=document.createElement('canvas');k.width=s.width=Math.round(w*e)+b*2;k.height=s.height=Math.round(h*e)+b*2;
    var g=s.getContext('2d');g.drawImage(t,x0,y0,w,h,b,b,w*e,h*e);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,s.width,s.height);
    g=k.getContext('2d');g.imageSmoothingQuality='high';for(var n=0;n<20;n++)g.drawImage(s,Math.cos(n*.314)*4,Math.sin(n*.314)*4);g.drawImage(t,x0,y0,w,h,b,b,w*e,h*e);
    var u=k.toDataURL('image/webp',.86);if(u.indexOf('data:image/webp')!==0)u=k.toDataURL('image/png');if(u.length<lim[i][1]||i===lim.length-1)return u.length<160000?u:null;}
}
function guia(){var g=$('guia').getContext('2d');g.clearRect(0,0,W,H);g.strokeStyle='#4a3b5c';g.lineWidth=5;g.setLineDash([14,13]);g.lineCap='round';
  g.beginPath();g.ellipse(240,200,135,125,0,0,7);g.stroke();g.stroke(new Path2D('M185 335L170 480H310L295 335M182 350L110 440M298 350L370 440M205 480V590H170M275 480V590H310'));}
$('dX').onclick=function(){$('ed').hidden=true;};
$('dOk').onclick=function(){var u=sujo&&pronto();if(!u){window.avisa('Desenhe alguma coisa primeiro!');return;}$('ed').hidden=true;cb(u);};
window.Folha={abre:function(obj,fn){cb=fn;pilha=[];foto=null;sujo=false;pid=null;c.clearRect(0,0,W,H);$('rec').hidden=true;$('guia').hidden=!!obj;guia();$('ed').hidden=false;}};
})();
