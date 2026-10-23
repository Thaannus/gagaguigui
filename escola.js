/* ===== Escola — Professora (leve o boneco ate a profe: prova / ensina / cantiga) ===== */
(function(){
var BG=`<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="520" height="380" fill="#e8f1ec"/>
        <rect y="300" width="520" height="80" fill="#f0d2a0"/>
        <rect y="296" width="520" height="8" fill="#dcb074"/>
        <g stroke="#dcb074" stroke-width="2" opacity=".55"><line x1="0" y1="332" x2="520" y2="332"/><line x1="0" y1="358" x2="520" y2="358"/></g>
        <rect x="150" y="36" width="220" height="120" rx="8" fill="#46795c" stroke="#8a6239" stroke-width="9"/>
        <g stroke="#eaf3ec" stroke-width="3" fill="none" stroke-linecap="round">
          <path d="M170 66 h34"/><path d="M170 80 h48"/><path d="M170 94 h28"/>
          <circle cx="328" cy="70" r="11"/>
          <line x1="328" y1="52" x2="328" y2="58"/><line x1="328" y1="82" x2="328" y2="88"/>
          <line x1="310" y1="70" x2="316" y2="70"/><line x1="340" y1="70" x2="346" y2="70"/>
          <path d="M300 122 q12 -13 24 0 q12 13 24 0"/>
        </g>
        <circle cx="432" cy="78" r="26" fill="#fff" stroke="#4a3b5c" stroke-width="4"/>
        <line x1="432" y1="78" x2="432" y2="62" stroke="#4a3b5c" stroke-width="3" stroke-linecap="round"/>
        <line x1="432" y1="78" x2="444" y2="82" stroke="#4a3b5c" stroke-width="3" stroke-linecap="round"/>
        <circle cx="432" cy="78" r="2.6" fill="#4a3b5c"/>
        <rect x="40" y="54" width="74" height="60" rx="6" fill="#fff" stroke="#4a3b5c" stroke-width="4"/>
        <rect x="48" y="62" width="16" height="16" rx="3" fill="#ff8fae"/>
        <rect x="68" y="62" width="16" height="16" rx="3" fill="#5fb0ff"/>
        <rect x="88" y="62" width="16" height="16" rx="3" fill="#ffd23f"/>
        <rect x="48" y="84" width="16" height="16" rx="3" fill="#7ad08f"/>
        <rect x="68" y="84" width="16" height="16" rx="3" fill="#b98cff"/>
        <rect x="88" y="84" width="16" height="16" rx="3" fill="#ff9f6b"/>
        <ellipse cx="270" cy="346" rx="150" ry="26" fill="#bfe0ff" stroke="#4a3b5c" stroke-width="4"/>
        <ellipse cx="270" cy="346" rx="110" ry="18" fill="none" stroke="#8fc4ff" stroke-width="4"/>
        <g>
          <rect x="22" y="300" width="66" height="11" rx="3" fill="#caa46a" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="30" y="311" width="6" height="30" fill="#caa46a" stroke="#4a3b5c" stroke-width="3"/>
          <rect x="74" y="311" width="6" height="30" fill="#caa46a" stroke="#4a3b5c" stroke-width="3"/>
        </g>
        <g>
          <rect x="452" y="318" width="44" height="11" rx="2" fill="#ff8fae" stroke="#4a3b5c" stroke-width="3"/>
          <rect x="456" y="307" width="40" height="11" rx="2" fill="#5fb0ff" stroke="#4a3b5c" stroke-width="3"/>
          <rect x="460" y="296" width="34" height="11" rx="2" fill="#ffd23f" stroke="#4a3b5c" stroke-width="3"/>
        </g>
      </svg>`;
var schoolBoard=null, noteLayer=null, teacherEl=null, teacherBub=null, teachTimer=null;
var QUIZ=[{q:'Quanto e 1 + 1?',a:'2'},{q:'Quanto e 2 + 3?',a:'5'},{q:'De que cor e o ceu?',a:'Azul'},
  {q:'Quantas patas tem o gato?',a:'4'},{q:'Que som faz a vaca?',a:'Muuu!'},{q:'Quanto e 3 + 3?',a:'6'}];
var LESSON=[{e:'\uD83D\uDC1D',t:'A de Abelha'},{e:'\u26BD',t:'B de Bola'},{e:'\uD83C\uDFE0',t:'C de Casa'},
  {e:'1 2 3',t:'Contando!'},{e:'\u2600\uFE0F',t:'O sol e amarelo'},{e:'\uD83D\uDD34\uD83D\uDD35\uD83D\uDFE1',t:'As cores!'}];
var SONG=['La la la la!','Pula, pula, pula!','Bate as maos!','Todo mundo cantando!'];
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function teacherSVG(){
  var skin='#f7c89c', hair='#5b3b26', dress='#b98cff', dressD='#9a6fe0';
  var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';
  s+='<ellipse cx="100" cy="270" rx="46" ry="8" fill="#000" opacity=".08"/>';
  s+='<rect x="86" y="208" width="13" height="34" rx="6" fill="'+skin+'" stroke="'+INK+'" stroke-width="4"/>';
  s+='<rect x="101" y="208" width="13" height="34" rx="6" fill="'+skin+'" stroke="'+INK+'" stroke-width="4"/>';
  s+='<path d="M80 248 Q80 238 93 238 Q99 238 99 247 Z" fill="#c0436a" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
  s+='<path d="M101 247 Q101 238 107 238 Q120 238 120 248 Z" fill="#c0436a" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
  s+='<rect x="52" y="138" width="14" height="42" rx="7" fill="'+dress+'" stroke="'+INK+'" stroke-width="4"/>';
  s+='<g transform="rotate(-34 140 150)"><rect x="133" y="118" width="14" height="48" rx="7" fill="'+dress+'" stroke="'+INK+'" stroke-width="4"/></g>';
  s+='<circle cx="59" cy="182" r="8" fill="'+skin+'" stroke="'+INK+'" stroke-width="3.5"/>';
  s+='<circle cx="159" cy="120" r="8" fill="'+skin+'" stroke="'+INK+'" stroke-width="3.5"/>';
  s+='<line x1="159" y1="120" x2="120" y2="38" stroke="#9c6b3f" stroke-width="4" stroke-linecap="round"/>';
  s+='<circle cx="120" cy="38" r="5" fill="#ff6b8a" stroke="'+INK+'" stroke-width="2.5"/>';
  s+='<path d="M70 122 Q70 118 78 118 L122 118 Q130 118 130 122 L150 212 L50 212 Z" fill="'+dress+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
  s+='<circle cx="100" cy="142" r="4" fill="'+dressD+'"/><circle cx="90" cy="172" r="4" fill="'+dressD+'"/><circle cx="112" cy="188" r="4" fill="'+dressD+'"/>';
  s+='<path d="M82 120 Q100 132 118 120" fill="none" stroke="'+INK+'" stroke-width="3"/>';
  s+='<circle cx="100" cy="80" r="50" fill="'+skin+'" stroke="'+INK+'" stroke-width="4"/>';
  s+='<path d="M48 86 C46 44 74 30 100 30 C126 30 154 44 152 86 C150 64 132 56 100 56 C68 56 50 64 48 86 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
  s+='<circle cx="100" cy="26" r="15" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
  s+='<circle cx="80" cy="86" r="15" fill="#bfe3ff" opacity=".35" stroke="'+INK+'" stroke-width="3"/>';
  s+='<circle cx="120" cy="86" r="15" fill="#bfe3ff" opacity=".35" stroke="'+INK+'" stroke-width="3"/>';
  s+='<line x1="95" y1="86" x2="105" y2="86" stroke="'+INK+'" stroke-width="3"/>';
  s+='<circle cx="80" cy="86" r="5.5" fill="#2a2336"/><circle cx="120" cy="86" r="5.5" fill="#2a2336"/>';
  s+='<circle cx="78" cy="84" r="1.8" fill="#fff"/><circle cx="118" cy="84" r="1.8" fill="#fff"/>';
  s+='<ellipse cx="64" cy="100" rx="8" ry="5" fill="#ff9eb1" opacity=".7"/><ellipse cx="136" cy="100" rx="8" ry="5" fill="#ff9eb1" opacity=".7"/>';
  s+='<path d="M88 106 Q100 116 112 106" fill="none" stroke="'+INK+'" stroke-width="3.4" stroke-linecap="round"/>';
  s+='</svg>'; return s;
}
function addTeacher(){
  var o=scene.querySelector('.school-overlay'); if(o)o.remove();
  var ot=scene.querySelector('.teacher'); if(ot)ot.remove();
  scene.insertAdjacentHTML('beforeend','<svg class="school-overlay" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g id="boardWrite"></g><g id="noteLayer"></g></svg>');
  schoolBoard=scene.querySelector('#boardWrite'); noteLayer=scene.querySelector('#noteLayer');
  var t=document.createElement('div'); t.className='teacher'; t.innerHTML=teacherSVG()+'<div class="bub"></div>';
  t.style.left=(sceneOx()+352-52)+'px'; t.style.bottom='22px';
  scene.appendChild(t); teacherEl=t; teacherBub=t.querySelector('.bub');
}
function tSay(txt){ if(!teacherBub)return; teacherBub.textContent=txt; teacherBub.classList.add('show');
  clearTimeout(teacherBub._t); teacherBub._t=setTimeout(function(){teacherBub.classList.remove('show');},1700); }
function cheer(){ if(!teacherEl)return; teacherEl.classList.remove('cheer'); void teacherEl.offsetWidth; teacherEl.classList.add('cheer'); }
function boardSet(inner){ if(!schoolBoard)return; schoolBoard.innerHTML='<rect x="156" y="42" width="208" height="108" rx="6" fill="#46795c"/>'+inner; }
function chalk(str,y,size){ return '<text x="260" y="'+y+'" text-anchor="middle" font-family="Baloo 2,cursive" font-weight="800" font-size="'+(size||24)+'" fill="#fdfdfb">'+esc(str)+'</text>'; }
function spawnNotes(){ if(!noteLayer)return;
  noteLayer.innerHTML=[['\u266A',330,150,'0s'],['\u266B',304,168,'.5s'],['\u266A',360,158,'.9s']].map(function(p){
    return '<text class="tnote" style="animation-delay:'+p[3]+'" x="'+p[1]+'" y="'+p[2]+'" font-size="22" fill="#b98cff">'+p[0]+'</text>'; }).join(''); }
function renderTeach(kind,i){ if(!schoolBoard)return;
  clearTimeout(teachTimer); var th=scene.querySelector('.teach-hint'); if(th)th.remove();
  if(noteLayer)noteLayer.innerHTML='';
  if(kind==='quiz'){ var q=QUIZ[i%QUIZ.length];
    boardSet(chalk('\uD83E\uDD14',78,26)+chalk(q.q,112,19)); tSay(q.q);
    teachTimer=setTimeout(function(){ if(currentPlace!=='escola')return;
      boardSet(chalk('\u2728 '+q.a+' \u2728',104,28)); tSay('Isso! E '+q.a); cheer(); },1900);
  } else if(kind==='ensina'){ var l=LESSON[i%LESSON.length];
    boardSet(chalk(l.e,84,38)+chalk(l.t,120,19)); tSay(l.t); cheer();
  } else { var k2=0;
    tSay('\uD83C\uDFB5 La la la!'); spawnNotes();
    (function step(){ if(currentPlace!=='escola')return;
      boardSet(chalk('\uD83C\uDFB5',78,24)+chalk(SONG[k2%SONG.length],114,18)); k2++;
      if(k2<=SONG.length){ teachTimer=setTimeout(step,1150); }
      else { teachTimer=setTimeout(function(){ if(currentPlace==='escola'){ boardSet(chalk('\uD83C\uDF4E Escolinha',100,26)); if(noteLayer)noteLayer.innerHTML=''; } },1150); }
    })();
  }
}
registerRoom('escola',{
  label:'🏫 Escola',
  hint:'Leve um amiguinho ate a profe 👩‍🏫 pra brincar de escolinha!',
  hintOnline:'Use ◀ ▶ e PULA pra levar seu boneco ate a profe 👩‍🏫',
  bg:BG,
  enter:function(){ addTeacher(); },
  stations:[
    { id:'profe', x:352, el:'.teacher', range:95, hint:{x:352,y:120},
      pick:function(){ var ks=['quiz','ensina','canta'], k=ks[Math.floor(Math.random()*ks.length)];
        var n=k==='quiz'?QUIZ.length:k==='ensina'?LESSON.length:SONG.length;
        return {k:k,i:Math.floor(Math.random()*n)}; },
      run:function(f,p){ if(!p)p={k:'ensina',i:0}; renderTeach(p.k,p.i); } }
  ]
});
})();
