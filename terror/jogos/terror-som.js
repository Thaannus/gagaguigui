/* terror-som.js — sons dos jogos de terror, gerados na hora (sem arquivos de áudio) */
(function(){
'use strict';
function rnd(a,b){return a+Math.random()*(b-a);}
function lim(v,a,b){return v<a?a:v>b?b:v;}
var som=(function(){
  var A=null,m,ru,zum,rz,S={};
  function noise(){var b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
  S.liga=function(){if(A){if(A.state!=='running')A.resume();return;}
    var K=window.AudioContext||window.webkitAudioContext;if(!K)return;A=new K();m=A.createGain();m.gain.value=.85;
    var c=A.createDynamicsCompressor();m.connect(c);c.connect(A.destination);ru=noise();
    zum=A.createGain();zum.gain.value=0;zum.connect(m);var f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=210;f.connect(zum);
    [41.2,43.7,61.9].forEach(function(h){var o=A.createOscillator();o.type='sawtooth';o.frequency.value=h;var l=A.createOscillator(),lg=A.createGain();l.frequency.value=rnd(.05,.16);lg.gain.value=1.4;l.connect(lg);lg.connect(o.frequency);o.connect(f);o.start();l.start();});
    var v=A.createBufferSource();v.buffer=ru;v.loop=true;rz=A.createBiquadFilter();rz.type='bandpass';rz.frequency.value=320;rz.Q.value=5;var vg=A.createGain();vg.gain.value=.5;v.connect(rz);rz.connect(vg);vg.connect(zum);v.start();};
  S.clima=function(v,t){if(!A)return;zum.gain.setTargetAtTime(v,A.currentTime,.6);rz.frequency.setTargetAtTime(260+500*t+Math.sin(performance.now()/2300)*90,A.currentTime,.5);};
  function saida(v,pan){var g=A.createGain();g.gain.value=v;if(pan&&A.createStereoPanner){var p=A.createStereoPanner();p.pan.value=lim(pan,-1,1);g.connect(p);p.connect(m);}else g.connect(m);return g;}
  function tom(tp,f0,f1,dur,v,pan,at){if(!A)return;var t=A.currentTime+(at||0),o=A.createOscillator(),g=saida(0,pan);o.type=tp;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+Math.min(.02,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);o.start(t);o.stop(t+dur+.05);}
  function chi(tp,f,q,dur,v,pan,at,f1){if(!A)return;var t=A.currentTime+(at||0),s=A.createBufferSource(),b=A.createBiquadFilter(),g=saida(0,pan);s.buffer=ru;b.type=tp;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);b.Q.value=q;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+Math.min(.03,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);s.start(t,Math.random());s.stop(t+dur+.05);}
  S.passo=function(v,pan){chi('lowpass',rnd(260,420),1,.09,v,pan);};
  S.patada=function(v,pan){tom('sine',90,38,.18,v,pan);chi('lowpass',500,1,.1,v*.5,pan);};
  S.coracao=function(v){tom('sine',62,40,.13,v);tom('sine',55,36,.16,v*.75,0,.17);};
  S.queijo=function(){[660,880,1320].forEach(function(f,i){tom('triangle',f,f,.22,.2,0,i*.08);});};
  S.solta=function(){[392,523,659,784].forEach(function(f,i){tom('triangle',f,f*1.01,.25,.18,0,i*.07);});};
  S.chiado=function(v,pan){for(var i=0;i<3;i++)tom('sine',rnd(2300,3000),rnd(1700,3600),.09,v,pan,i*.11);};
  S.arranha=function(v,pan){for(var i=0;i<4;i++)chi('bandpass',rnd(1800,2800),7,.16,v,pan,i*.17,900);};
  S.range=function(v,pan){tom('sawtooth',rnd(110,150),rnd(210,290),1.1,v*.16,pan);chi('bandpass',700,12,1.1,v*.5,pan,0,1500);};
  S.pancada=function(v,pan){tom('sine',75,28,.55,v,pan);chi('lowpass',900,1,.3,v*.6,pan);};
  S.viu=function(){tom('sawtooth',92,247,.55,.3);tom('sawtooth',98,262,.55,.3);tom('square',1500,2400,.3,.05);chi('highpass',2500,1,.5,.18);};
  S.grito=function(){for(var i=0;i<5;i++)tom('sawtooth',rnd(900,1700),rnd(190,420),rnd(.8,1.3),.2);tom('sawtooth',140,40,1.4,.5);chi('bandpass',1700,1.4,1.2,.75,0,0,500);S.pancada(.9);};
  S.nota=function(f){tom('sawtooth',f,f*.985,.17,.15);tom('square',f/2,f/2,.15,.11);};
  S.porta=function(){S.pancada(.8);for(var i=0;i<4;i++)tom('square',i%2?440:554,i%2?440:554,.3,.08,0,.4+i*.32);};
  S.ganhou=function(){[523,659,784,1047,784,1047].forEach(function(f,i){tom('triangle',f,f,.3,.22,0,i*.13);});};
  S.perdeu=function(){[220,207,196,130].forEach(function(f,i){tom('sawtooth',f,f*.97,.6,.13,0,i*.38);});};
  S.tom=tom;S.chi=chi;S.pronto=function(){return !!A;};
  S.caixinha=function(i){var m=[659,622,659,494,587,523,440,0,262,330,440,494,0,330,415,494];var f=m[i%16];if(f)tom('triangle',f*(1+rnd(-.006,.006)),f*.995,.9,.07);};
  S.risada=function(){for(var i=0;i<6;i++)tom('sawtooth',210-i*14,120-i*8,.16,.16,0,i*.19);};
  S.racha=function(){for(var i=0;i<6;i++)chi('highpass',rnd(1500,4200),2,.06,.5,rnd(-.6,.6),i*rnd(.05,.13));};
  S.gosma=function(v,pan){chi('lowpass',420,6,.22,v,pan,0,130);tom('sine',160,60,.16,v*.5,pan);};
  return S;
})();
window.Som=som;
})();
