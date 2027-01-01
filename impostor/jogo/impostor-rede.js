/* impostor-rede.js — liga o Bichinho Impostor no impostor.php.
   Cada aparelho anda com o próprio bichinho; um deles (o "mãe") calcula os bichinhos do computador;
   quem decide ataque, tarefa, voto e vitória é sempre o servidor. */
(function(){
'use strict';
const $=id=>document.getElementById(id), ATRASO=320;
let on=false,id=0,tok='',nave='',pal='',nome='',vez=0,timer=0,falhas=0,fila=[],ep=-1,fase='',mae=false,resta=0,chegou=0,ultEv=0,nova=true,noSaguao=true,votosBots=false,voltando=false;
const ls={get(k){try{return localStorage.getItem(k)||'';}catch(e){return'';}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
function post(o){ const b=new URLSearchParams(o),c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
  return fetch('./?r=1',{method:'POST',body:b,signal:c.signal,cache:'no-store'}).then(r=>r.json()).finally(()=>clearTimeout(t)); }
const telas=['roleScreen','miniScreen','voteScreen','endScreen','naveScreen','netScreen','startScreen'];
function so(t){ telas.forEach(x=>x===t?show(x):hide(x)); }

/* ---------- entrar / sair ---------- */
function entra(){
  return post({acao:'entrar',nome,palavra:pal,cor:chosenColor,hat:chosenHat,tok}).then(r=>{
    if(!r.ok) return r;
    on=true; id=r.id; tok=r.tok; nave=r.nave; ep=-1; fase=''; ultEv=0; nova=true; falhas=0; fila=[]; running=true; NET=rede; gira(++vez); return r; });
}
$('netBtn').onclick=()=>{ $('netNome').value=ls.get('impNome'); $('netErro').textContent=''; so('netScreen'); };
$('netVolta').onclick=()=>so('startScreen');
$('netGo').onclick=()=>{
  nome=$('netNome').value.trim(); pal=$('netPal').value.trim(); tok=''; const e=$('netErro');
  if(!nome){ e.textContent='Escreva um apelido para seus amigos saberem quem é você.'; return; }
  e.textContent='Entrando...'; $('netGo').disabled=true;
  entra().then(r=>{ if(r.ok){ ls.set('impNome',nome); e.textContent=''; noSaguao=true; $('sairNet').style.display='block'; so('naveScreen'); $('naveTxt').textContent='Procurando a turma...'; }
    else e.textContent=r.erro==='nome'?'Escolha outro apelido, só com letras.':'As naves estão cheias. Tente daqui a pouco!'; })
  .catch(()=>{ e.textContent='Sem conexão. Confira a internet e tente de novo.'; }).finally(()=>{ $('netGo').disabled=false; });
};
function sair(){ if(on) post({acao:'sair',nave,id,tok}).catch(()=>{}); desliga(); so('startScreen'); }
function desliga(){ on=false; vez++; clearTimeout(timer); NET=null; running=false; me=null; state='menu'; players=[]; bodies=[]; $('sairNet').style.display='none'; }
$('naveSair').onclick=$('sairNet').onclick=sair;
$('naveGo').onclick=()=>{ acao({t:'c'}); $('naveGo').disabled=true; };
addEventListener('pagehide',()=>{ if(on&&navigator.sendBeacon) navigator.sendBeacon('./?r=1',new URLSearchParams({acao:'sair',nave,id,tok})); });
addEventListener('pageshow',e=>{ if(e.persisted&&on){ vez++; clearTimeout(timer); entra().catch(()=>gira(vez)); } });
document.addEventListener('visibilitychange',()=>{ if(on){ clearTimeout(timer); gira(++vez); } });

/* ---------- conversa com o servidor ---------- */
function acao(a){ fila.push(a); }
function gira(v){
  if(!on||v!==vez) return;
  const as=fila.splice(0,20), ps=[];
  if(fase==='jogo'&&me){ for(const p of players) if(p.isMe&&!me.assiste||mae&&p.bot&&p.alive) ps.push([p.id,Math.round(p.x),Math.round(p.y),p.faceLeft?1:0,p.fz?1:0]); }
  const o={acao:'troca',nave,id,tok,e:JSON.stringify({ep,oc:document.hidden?1:0,p:ps})}; if(as.length) o.a=JSON.stringify(as);
  post(o).then(r=>{ if(v!==vez) return;
    if(!r.ok){ if(voltando) return caiu(); voltando=true; return entra().then(q=>{ if(!q.ok) caiu(); }).finally(()=>{ voltando=false; }); }
    falhas=0; recebe(r);
  }).catch(()=>{ if(v!==vez) return; fila=as.concat(fila); if(++falhas>8) caiu(); })
  .finally(()=>{ if(v===vez&&on) timer=setTimeout(gira,document.hidden?1500:fase==='jogo'?(falhas?700:210):450,v); });
}
function caiu(){ desliga(); so('netScreen'); $('netErro').textContent='A conexão caiu. Toque em entrar para voltar.'; }

function recebe(r){
  chegou=performance.now(); resta=r.resta; mae=r.mae; const mudou=r.ep!==ep, antes=fase; fase=r.fase;
  // bichinhos
  const velhos=new Map(players.map(p=>[p.id,p])), comeco=mudou&&fase==='jogo'&&antes!=='resultado'&&antes!=='reuniao';
  players=r.p.map(a=>{ const [pid,nm,cor,hat,vivo,x,y,l,fz,bot,imp]=a; let p=velhos.get(pid);
    if(!p||comeco) p={id:pid,x,y,faceLeft:!!l,anim:0,dwell:0,target:null,...memoria(),buf:[]};
    const morreu=p.alive&&!vivo;
    Object.assign(p,{name:nm,color:cor,hat,alive:!!vivo,bot:!!bot,isImp:!!(imp||(p.isImp&&!comeco)),isMe:pid===id});
    const eu=p.isMe||(mae&&p.bot);
    if(mudou||Math.hypot(p.x-x,p.y-y)>420){ p.x=x;p.y=y;p.buf=[];p.nav=null;p.navDest=null; }
    if(!eu){ p.buf.push([chegou,x,y,l]); if(p.buf.length>12)p.buf.shift(); p.fz=!!fz; } else p.buf=[];
    if(morreu&&p.isMe){ flashDeath(); if(state==='task'){ hide('miniScreen'); currentSpot=null; state='play'; } p.fz=false; }
    return p; });
  const eu=players.find(p=>p.isMe);
  me=eu||{id:-999,isMe:true,alive:false,assiste:true,isImp:false,x:me&&me.assiste?me.x:SPAWN.x,y:me&&me.assiste?me.y:SPAWN.y,anim:0,name:'',color:'#fff',kc:0};
  me.assiste=!eu; me.kc=r.cd; meetCool=r.mcd; tasksDone=r.tar; TASKS_TOTAL=r.total; updateTaskBar();
  const cv0=new Map(bodies.map(b=>[b.id,b])); bodies=r.corpos.map(b=>cv0.get(b.id)||{id:b.id,x:b.x,y:b.y,color:b.cor,hat:b.hat,name:b.nome,t:gameTime});
  if(mudou){ ep=r.ep; troca(r,antes); }
  // o aparelho "mãe" conta aos bots o que eles viram
  for(const e of r.ev||[]) if(e.n>ultEv){ ultEv=e.n; if(fase==='jogo'&&!nova){ const k=players.find(p=>p.id===e.k),v=players.find(p=>p.id===e.v); if(k&&v) viramAtaque(k,v,{x:e.x,y:e.y}); } }
  nova=false;
  if(mae&&fase==='reuniao'&&!votosBots){ votosBots=true; agendaVotos(); }
  if(fase==='reuniao'||fase==='resultado') reuniao(r);
  if(noSaguao) saguao(r);
}
function troca(r,antes){
  if(fase==='jogo'){
    noSaguao=false; votosBots=false; paused=false;
    if(antes==='reuniao'||antes==='resultado'){ hide('voteScreen'); esqueceRodada(); me.kc=r.cd; state='play'; }
    else { gameTime=0; so(null); state='play'; $('rolepill').textContent='👀 Assistindo'; if(!me.assiste&&antes!=='') { showRole(); setTimeout(()=>hide('roleScreen'),6000); } else if(!me.assiste) { showRole(); hide('roleScreen'); } }
  } else if(fase==='reuniao'){
    hide('miniScreen'); hide('roleScreen'); currentSpot=null; state='meeting'; me.fz=false; votosBots=false; noSaguao=false; hide('naveScreen');
    if(mae){ const q=players.find(p=>r.sub.indexOf(p.name+' ')===0); desconfia(q||null,ondeCaiu); }
    abreReuniao(r.sub);
  } else if(fase==='fim'){
    const l=r.lado.split(':'); hide('miniScreen'); hide('voteScreen'); hide('roleScreen'); currentSpot=null;
    if(!noSaguao) endGame(l[0],l[1]);
  } else if(fase==='espera'){ votosBots=false; if($('endScreen').style.display!=='flex'){ noSaguao=true; so('naveScreen'); state='menu'; } }
}
let ondeCaiu=null; // último corpo no chão, para os bots desconfiarem de quem andava perto
function agendaVotos(){
  const vs=computeVotes(), v0=ep;
  for(const k in vs) setTimeout(()=>{ if(on&&ep===v0&&mae) acao({t:'v',de:+k,q:vs[k].q===null?-1:vs[k].q,c:vs[k].c?1:0,viu:vs[k].viu?1:0}); },rand(900,5200));
}
function reuniao(r){
  if(state!=='meeting'){ state='meeting'; abreReuniao(r.sub); }
  for(const k in r.f){ const [n,q]=r.f[k], p=players.find(x=>x.id===q), nm=p?p.name:''; falas[k]=n===11?`Eu VI! Foi ${nm}!`:n===10?`Acho que foi ${nm}!`:FRASES[n]||''; }
  mostraFalas();
  document.querySelectorAll('.voteItem').forEach(el=>{ el.style.boxShadow=r.vot.includes(+el.dataset.id)?'inset 5px 0 0 var(--crew)':''; });
  $('voteTimer').textContent=Math.ceil(resta);
  if(r.res&&!apurado){ apurado=true; mostraContagem(r.res.cont); const q=players.find(p=>p.id===r.res.q); if(q&&r.res.imp) q.isImp=true; $('voteMsg').textContent=textoResultado(q); $('voteTimer').textContent='0'; $('voteMsg').scrollIntoView({block:'nearest'}); }
}
/* ---------- sala de espera ---------- */
function saguao(r){
  const l=$('naveLista'), ch=r.j.map(j=>j.id+j.nome+j.cor).join();
  if(l.dataset.ch!==ch){ l.dataset.ch=ch; l.textContent=''; r.j.forEach(j=>{ const d=document.createElement('div'),i=document.createElement('canvas'); d.className='tripul'; i.width=i.height=88; drawCreature(i.getContext('2d'),44,54,FANTASIA[j.hat]&&FANTASIA[j.hat].tam>1?19:24,j.cor,j.hat,false); d.appendChild(i); d.appendChild(document.createTextNode(j.nome+(j.id===id?' (você)':''))); l.appendChild(d); }); }
  const n=r.j.length, t=$('naveTxt'), b=$('naveGo');
  b.disabled=r.fase!=='espera';
  if(r.fase==='contando') t.textContent='Decolando em '+Math.ceil(r.resta)+'...';
  else if(r.fase==='espera') t.textContent=n<6?'Chame os amigos! Se começar agora, entram '+(6-n)+' bichinhos do computador.':'Nave cheia de gente! Podem começar.';
  else t.textContent='A partida está terminando...';
}

/* ---------- a cada quadro ---------- */
function passo(dt){
  if(!players.length) return;
  if(fase==='jogo'){
    gameTime+=dt; if(meetCool>0)meetCool-=dt;
    for(const p of players) if(p.kc>0) p.kc-=dt;
    if(bodies.length) ondeCaiu=bodies[bodies.length-1];
    if(state==='play') moveInput(dt);
    if(mae){ updateAwareness(dt);
      for(const p of players){ if(!p.bot||!p.alive) continue; p.pede=(p.pede||0)-dt; if(p.pede>0) continue; const n=fila.length; if(p.isImp) botImpThink(p,dt); else botCrewThink(p,dt); if(fila.length>n) p.pede=.8; } }
  } else ondeCaiu=fase==='reuniao'?ondeCaiu:null;
  const t=performance.now()-ATRASO;
  for(const p of players){ if(p.isMe||(mae&&p.bot)||!p.buf.length) continue;
    const b=p.buf; let i=b.length-1; while(i>0&&b[i][0]>t) i--;
    const a=b[i], c=b[i+1]; let x=a[1],y=a[2]; if(c&&t>a[0]){ const k=Math.min(1,(t-a[0])/(c[0]-a[0])); x+=(c[1]-x)*k; y+=(c[2]-y)*k; }
    const d=Math.hypot(x-p.x,y-p.y); if(d>.3) p.anim+=dt*10; p.x=x; p.y=y; p.faceLeft=!!(c||a)[3]; }
}
const rede={acao,passo,sair,saguao(){ noSaguao=true; state='menu'; so('naveScreen'); $('naveTxt').textContent='A partida está terminando...'; }};
})();
