/* ============================================================
   Cozinha — Fogão (cozinha uma massinha) + Geladeira (pega um bolo pra comer)
   Leve um amiguinho ate o fogao 🍳 ou ate a geladeira 🧊.
   Autocontido: a CSS das animacoes e injetada por este arquivo.
   ============================================================ */
(function(){

/* ---------- 1) DESENHO DA COZINHA (SVG 520x380) ---------- */
var BG = `<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <!-- parede + piso -->
    <rect width="520" height="380" fill="#fff0e6"/>
    <rect y="300" width="520" height="80" fill="#f6d6a8"/>
    <rect y="296" width="520" height="8" fill="#e6b87e"/>
    <!-- piso quadriculado fofo -->
    <g opacity=".5" stroke="#e6b87e" stroke-width="2">
      <line x1="0" y1="334" x2="520" y2="334"/><line x1="0" y1="362" x2="520" y2="362"/>
      <line x1="64" y1="304" x2="64" y2="380"/><line x1="160" y1="304" x2="160" y2="380"/>
      <line x1="256" y1="304" x2="256" y2="380"/><line x1="352" y1="304" x2="352" y2="380"/>
      <line x1="448" y1="304" x2="448" y2="380"/>
    </g>

    <!-- janelinha + cortina -->
    <g>
      <rect x="206" y="40" width="108" height="80" rx="12" fill="#bfe6ff" stroke="#4a3b5c" stroke-width="5"/>
      <circle cx="232" cy="64" r="11" fill="#ffe28a"/>
      <g fill="#fff" opacity=".95"><ellipse cx="286" cy="92" rx="15" ry="8"/><ellipse cx="274" cy="88" rx="10" ry="6"/></g>
      <line x1="260" y1="40" x2="260" y2="120" stroke="#4a3b5c" stroke-width="4"/>
      <line x1="206" y1="80" x2="314" y2="80" stroke="#4a3b5c" stroke-width="4"/>
      <path d="M200 36 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0" fill="#ff9ec2" stroke="#4a3b5c" stroke-width="3"/>
    </g>

    <!-- prateleira com potinhos fofos -->
    <g>
      <rect x="196" y="150" width="128" height="9" rx="4" fill="#d8a86a" stroke="#4a3b5c" stroke-width="3"/>
      <g><rect x="206" y="126" width="22" height="24" rx="5" fill="#ff9f6b" stroke="#4a3b5c" stroke-width="3"/><rect x="208" y="121" width="18" height="7" rx="3" fill="#ffd23f" stroke="#4a3b5c" stroke-width="2.5"/></g>
      <g><rect x="236" y="124" width="22" height="26" rx="5" fill="#7ad08f" stroke="#4a3b5c" stroke-width="3"/><rect x="238" y="119" width="18" height="7" rx="3" fill="#ffd23f" stroke="#4a3b5c" stroke-width="2.5"/></g>
      <g><rect x="266" y="128" width="22" height="22" rx="5" fill="#b98cff" stroke="#4a3b5c" stroke-width="3"/><rect x="268" y="123" width="18" height="7" rx="3" fill="#ffd23f" stroke="#4a3b5c" stroke-width="2.5"/></g>
      <g><rect x="296" y="122" width="22" height="28" rx="5" fill="#5ec6e6" stroke="#4a3b5c" stroke-width="3"/><rect x="298" y="117" width="18" height="7" rx="3" fill="#ffd23f" stroke="#4a3b5c" stroke-width="2.5"/></g>
    </g>

    <!-- ===================== FOGAO ===================== -->
    <g id="fogao">
      <!-- chamas (escondidas; aparecem ao cozinhar) -->
      <g id="fogaoFogo" opacity="0">
        <path d="M120 196 q-9 -14 0 -26 q5 8 8 4 q4 -10 -2 -18 q16 8 14 30 q-1 16 -20 14 q-9 -1 0 16 z" fill="#ffb13f"/>
        <path d="M126 196 q-6 -10 0 -19 q4 6 6 2 q3 -8 -1 -13 q11 7 9 22 q-2 12 -14 11 q-7 0 -5 4 z" fill="#ff7a3f"/>
        <path d="M150 196 q-9 -14 0 -26 q5 8 8 4 q4 -10 -2 -18 q16 8 14 30 q-1 16 -20 14 q-9 -1 0 16 z" fill="#ffb13f"/>
        <path d="M156 196 q-6 -10 0 -19 q4 6 6 2 q3 -8 -1 -13 q11 7 9 22 q-2 12 -14 11 q-7 0 -5 4 z" fill="#ff7a3f"/>
      </g>

      <!-- vapor (escondido) -->
      <g id="fogaoVapor" opacity="0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">
        <path class="coz-steam s1" d="M118 178 q-8 -10 0 -20 q8 -10 0 -22"/>
        <path class="coz-steam s2" d="M136 178 q8 -10 0 -20 q-8 -10 0 -22"/>
        <path class="coz-steam s3" d="M154 178 q-8 -10 0 -20 q8 -10 0 -22"/>
      </g>

      <!-- panela -->
      <g id="fogaoPanela">
        <path d="M104 182 L168 182 L162 210 L110 210 Z" fill="#5a6b7d" stroke="#4a3b5c" stroke-width="4" stroke-linejoin="round"/>
        <!-- conteudo borbulhante -->
        <g id="fogaoMassa">
          <ellipse cx="136" cy="184" rx="30" ry="6" fill="#ffd98a"/>
          <circle class="coz-bub b1" cx="124" cy="184" r="3" fill="#fff5dc"/>
          <circle class="coz-bub b2" cx="138" cy="183" r="4" fill="#fff5dc"/>
          <circle class="coz-bub b3" cx="150" cy="185" r="3" fill="#fff5dc"/>
        </g>
        <rect x="98" y="176" width="76" height="9" rx="4" fill="#7a8b9d" stroke="#4a3b5c" stroke-width="4"/>
        <rect x="88" y="178" width="14" height="6" rx="3" fill="#7a8b9d" stroke="#4a3b5c" stroke-width="3"/>
        <rect x="172" y="178" width="14" height="6" rx="3" fill="#7a8b9d" stroke="#4a3b5c" stroke-width="3"/>
        <!-- tampa (sobe ao cozinhar) -->
        <g id="fogaoTampa">
          <ellipse cx="136" cy="176" rx="40" ry="9" fill="#8b9cae" stroke="#4a3b5c" stroke-width="4"/>
          <circle cx="136" cy="170" r="5" fill="#4a3b5c"/>
        </g>
      </g>

      <!-- corpo do fogao -->
      <rect x="70" y="208" width="132" height="14" rx="5" fill="#aeb8c4" stroke="#4a3b5c" stroke-width="4"/>
      <circle cx="106" cy="215" r="5" fill="#3a2f4a"/><circle cx="166" cy="215" r="5" fill="#3a2f4a"/>
      <rect x="72" y="222" width="128" height="78" rx="9" fill="#ccd4de" stroke="#4a3b5c" stroke-width="4"/>
      <!-- botoes -->
      <circle cx="92" cy="234" r="5.5" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/>
      <circle cx="114" cy="234" r="5.5" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/>
      <circle cx="158" cy="234" r="5.5" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/>
      <circle cx="180" cy="234" r="5.5" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/>
      <!-- portinha do forno -->
      <rect x="82" y="246" width="108" height="48" rx="8" fill="#b7c2cf" stroke="#4a3b5c" stroke-width="3.5"/>
      <rect x="92" y="252" width="88" height="8" rx="4" fill="#8b97a6"/>
      <rect id="fogaoForno" x="100" y="266" width="72" height="22" rx="5" fill="#6b7686" stroke="#4a3b5c" stroke-width="2.5"/>
    </g>

    <!-- ===================== GELADEIRA ===================== -->
    <g id="geladeira">
      <!-- interior (revelado quando a porta abre) -->
      <g id="geladeiraDentro">
        <rect x="374" y="120" width="74" height="180" rx="10" fill="#cfe8ff" stroke="#4a3b5c" stroke-width="3"/>
        <line x1="378" y1="170" x2="444" y2="170" stroke="#9fc6e6" stroke-width="4"/>
        <line x1="378" y1="222" x2="444" y2="222" stroke="#9fc6e6" stroke-width="4"/>
        <!-- bolinho/suco na prateleira de cima -->
        <circle cx="392" cy="158" r="6" fill="#ff9ec2" stroke="#4a3b5c" stroke-width="2"/>
        <rect x="420" y="146" width="14" height="20" rx="3" fill="#7ad08f" stroke="#4a3b5c" stroke-width="2"/>
        <!-- BOLO na prateleira do meio -->
        <g id="geladeiraBolo">
          <path d="M388 210 L436 210 L432 196 Q412 188 392 196 Z" fill="#ffe1ec" stroke="#4a3b5c" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="388" y="206" width="48" height="14" rx="3" fill="#c98a5a" stroke="#4a3b5c" stroke-width="2.5"/>
          <path d="M390 198 q10 7 22 0 q10 7 22 2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          <circle cx="412" cy="190" r="4" fill="#ff5d7a" stroke="#4a3b5c" stroke-width="2"/>
        </g>
      </g>

      <!-- PORTA (abre/fecha) -->
      <g id="geladeiraPorta">
        <rect x="370" y="116" width="82" height="184" rx="14" fill="#eaf4ff" stroke="#4a3b5c" stroke-width="4"/>
        <line x1="370" y1="186" x2="452" y2="186" stroke="#4a3b5c" stroke-width="3.5"/>
        <rect x="378" y="132" width="8" height="34" rx="4" fill="#9fb6cc" stroke="#4a3b5c" stroke-width="2.5"/>
        <rect x="378" y="198" width="8" height="40" rx="4" fill="#9fb6cc" stroke="#4a3b5c" stroke-width="2.5"/>
        <!-- imã de coracao fofo -->
        <path d="M430 150 q5 -9 12 0 q7 9 -6 16 q-13 -7 -6 -16 z" fill="#ff6b8a" stroke="#4a3b5c" stroke-width="2"/>
      </g>
    </g>

    <!-- plantinha no cantinho -->
    <g>
      <rect x="476" y="262" width="34" height="38" rx="7" fill="#ff9f6b" stroke="#4a3b5c" stroke-width="4"/>
      <path d="M493 262 C482 238 473 232 473 214 C489 220 493 234 493 248 C495 234 502 218 515 214 C515 234 503 244 493 262 Z" fill="#7ad08f" stroke="#4a3b5c" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
  </svg>`;

/* ---------- 2) CSS das animacoes (injetada uma vez) ---------- */
function injectCSS(){
  if(document.getElementById('cozinhaCSS')) return;
  var s=document.createElement('style'); s.id='cozinhaCSS';
  s.textContent =
   '#fogaoFogo.on{animation:cozFlame .28s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center bottom;}'+
   '@keyframes cozFlame{from{transform:scaleY(.78) scaleX(1.05);}to{transform:scaleY(1.12) scaleX(.92);}}'+
   '#fogaoVapor.on{opacity:1 !important;}'+
   '.coz-steam{opacity:0;}'+
   '#fogaoVapor.on .coz-steam{animation:cozSteam 1.6s ease-in-out infinite;}'+
   '#fogaoVapor.on .s2{animation-delay:.5s;} #fogaoVapor.on .s3{animation-delay:1s;}'+
   '@keyframes cozSteam{0%{opacity:0;transform:translateY(6px);}30%{opacity:.9;}100%{opacity:0;transform:translateY(-16px);}}'+
   '.coz-bub{opacity:0;transform-box:fill-box;transform-origin:center;}'+
   '#fogaoMassa.on .coz-bub{animation:cozBub .9s ease-in-out infinite;}'+
   '#fogaoMassa.on .b2{animation-delay:.3s;} #fogaoMassa.on .b3{animation-delay:.6s;}'+
   '@keyframes cozBub{0%,100%{opacity:0;transform:translateY(0) scale(.6);}50%{opacity:.95;transform:translateY(-5px) scale(1);}}'+
   '#fogaoTampa{transition:transform .35s ease;transform-box:fill-box;transform-origin:center bottom;}'+
   '#fogaoTampa.up{transform:translateY(-10px) rotate(-4deg);}'+
   '#fogaoForno{transition:fill .3s;} #fogaoForno.hot{fill:#ffb13f;}'+
   '#geladeiraPorta{transition:transform .5s cubic-bezier(.5,0,.3,1);transform-box:fill-box;transform-origin:left center;}'+
   '#geladeiraPorta.open{transform:scaleX(.12);}'+
   '.coz-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;overflow:visible;}'+
   '.coz-pop{transform-box:fill-box;transform-origin:center;animation:cozPop .4s cubic-bezier(.34,1.56,.64,1) both;}'+
   '@keyframes cozPop{0%{transform:scale(0) translateY(8px);}100%{transform:scale(1) translateY(0);}}'+
   '.coz-float{transform-box:fill-box;transform-origin:center;animation:cozFloat 1.4s ease-in-out infinite;}'+
   '@keyframes cozFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);}}'+
   '.coz-chomp{transform-box:fill-box;transform-origin:center bottom;animation:cozChomp .32s ease;}'+
   '@keyframes cozChomp{0%,100%{transform:scale(1);}50%{transform:scale(1.16);}}';
  document.head.appendChild(s);
}

/* ---------- 3) FX: comidinha aparece pertinho do boneco e e comida ---------- */
function fxLayer(){
  var l=scene.querySelector('#cozFx');
  if(!l){ scene.insertAdjacentHTML('beforeend','<svg class="coz-fx" id="cozFx" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g id="cozFood"></g></svg>'); l=scene.querySelector('#cozFx'); }
  return l;
}
function clearFood(){ var g=scene.querySelector('#cozFood'); if(g)g.innerHTML=''; }

// desenhos da comidinha (centrados em 0,0; transladados pra posicao x)
function pratoMassa(x){ return '<g transform="translate('+x+',236)">'+
  '<ellipse cx="0" cy="22" rx="34" ry="9" fill="#fff" stroke="#4a3b5c" stroke-width="3"/>'+
  '<ellipse cx="0" cy="18" rx="26" ry="6" fill="#ffe6a3"/>'+
  '<path d="M-20 18 q8 -12 20 -6 q12 6 20 -4" fill="none" stroke="#ffce5a" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M-18 14 q10 -10 18 -2 q10 8 20 -2" fill="none" stroke="#ffd98a" stroke-width="4" stroke-linecap="round"/>'+
  '<circle cx="2" cy="13" r="6" fill="#c0563f" stroke="#4a3b5c" stroke-width="2"/>'+
  '<path class="coz-steam" d="M-6 6 q-6 -8 0 -16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" style="animation:cozSteam 1.6s ease-in-out infinite"/>'+
  '<path class="coz-steam" d="M8 6 q6 -8 0 -16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" style="animation:cozSteam 1.6s ease-in-out infinite;animation-delay:.6s"/>'+
  '</g>'; }
function fatiaBolo(x){ return '<g transform="translate('+x+',238)">'+
  '<path d="M-22 20 L22 20 L16 0 Q0 -8 -16 0 Z" fill="#ffe1ec" stroke="#4a3b5c" stroke-width="3" stroke-linejoin="round"/>'+
  '<rect x="-22" y="14" width="44" height="14" rx="3" fill="#c98a5a" stroke="#4a3b5c" stroke-width="3"/>'+
  '<path d="M-18 2 q9 7 18 0 q9 7 18 2" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>'+
  '<circle cx="0" cy="-6" r="5" fill="#ff5d7a" stroke="#4a3b5c" stroke-width="2"/>'+
  '</g>'; }

function comer(f, svgX, drawFn, lines, done){
  injectCSS();
  var g=scene.querySelector('#cozFood'); if(!g){ if(done)done(); return; }
  g.innerHTML='<g class="coz-pop"><g class="coz-float">'+drawFn(svgX)+'</g></g>';
  var floatG=g.querySelector('.coz-float');
  if(f) bolha(f, lines[0]);
  var bites=['Nhac! 😋','Nham! 😋','Que delícia! '+(lines.icon||'')];
  var i=0;
  var t1=setInterval(function(){
    if(!floatG){ clearInterval(t1); return; }
    i++;
    floatG.classList.remove('coz-chomp'); void floatG.offsetWidth; floatG.classList.add('coz-chomp');
    floatG.style.transform='scale('+Math.max(0,1-i*0.34)+')';
    if(f) bolha(f, bites[Math.min(i-1,2)]);
    if(i>=3){ clearInterval(t1); setTimeout(function(){ clearFood(); if(done)done(); }, 360); }
  }, 600);
}

/* ---------- 4) FOGAO: cozinhar a massinha ---------- */
function cozinhar(f){
  injectCSS();
  var fogo=scene.querySelector('#fogaoFogo'),
      vapor=scene.querySelector('#fogaoVapor'),
      massa=scene.querySelector('#fogaoMassa'),
      tampa=scene.querySelector('#fogaoTampa'),
      forno=scene.querySelector('#fogaoForno');
  if(!fogo || fogo._cooking) return;
  fogo._cooking=true; if(f) f.busy=true;

  fogo.style.opacity='1'; fogo.classList.add('on');
  vapor.style.opacity='1'; vapor.classList.add('on');
  massa.classList.add('on'); tampa.classList.add('up'); if(forno)forno.classList.add('hot');
  if(f) bolha(f,'Mexe, mexe! 🥄');

  setTimeout(function(){ if(f) bolha(f,'Já vai ficar pronto! 🍲'); }, 1500);

  setTimeout(function(){
    fogo.classList.remove('on'); fogo.style.opacity='0';
    vapor.classList.remove('on'); vapor.style.opacity='0';
    massa.classList.remove('on'); tampa.classList.remove('up'); if(forno)forno.classList.remove('hot');
    comer(f, 135, pratoMassa, {0:'Tá pronto! 🍝', icon:'🍝'}, function(){
      if(f) f.busy=false; fogo._cooking=false;
    });
  }, 3000);
}

/* ---------- 5) GELADEIRA: pegar o bolo e comer ---------- */
function pegarBolo(f){
  injectCSS();
  var porta=scene.querySelector('#geladeiraPorta');
  if(!porta || porta._busy) return;
  porta._busy=true; if(f) f.busy=true;

  porta.classList.add('open');
  if(f) bolha(f,'Tem bolo! 🍰');

  setTimeout(function(){
    comer(f, 352, fatiaBolo, {0:'Hmmm, bolo! 🍰', icon:'🍰'}, function(){
      porta.classList.remove('open');
      setTimeout(function(){ porta._busy=false; if(f) f.busy=false; }, 520);
    });
  }, 650);
}

/* ---------- 6) registra a sala ---------- */
registerRoom('cozinha', {
  label:'🍳 Cozinha',
  hint:'Leve um amiguinho ate o fogão 🍳 pra cozinhar — ou ate a geladeira 🧊 pra pegar um bolo!',
  hintOnline:'Use ◀ ▶ e PULA pra chegar no fogão 🍳 ou na geladeira 🧊',
  bg:BG,
  enter:function(){
    injectCSS();
    // reseta estado visual ao abrir a sala
    var fogo=scene.querySelector('#fogaoFogo'); if(fogo){ fogo.classList.remove('on'); fogo.style.opacity='0'; fogo._cooking=false; }
    var vapor=scene.querySelector('#fogaoVapor'); if(vapor){ vapor.classList.remove('on'); vapor.style.opacity='0'; }
    var massa=scene.querySelector('#fogaoMassa'); if(massa) massa.classList.remove('on');
    var tampa=scene.querySelector('#fogaoTampa'); if(tampa) tampa.classList.remove('up');
    var forno=scene.querySelector('#fogaoForno'); if(forno) forno.classList.remove('hot');
    var porta=scene.querySelector('#geladeiraPorta'); if(porta){ porta.classList.remove('open'); porta._busy=false; }
    fxLayer(); clearFood();
  },
  stations:[
    { id:'fogao', x:135, el:'#fogao', range:95,
      hit:{x:70,y:170,w:132,h:130}, hint:{x:135,y:160},
      run:function(f,p){ cozinhar(f); } },
    { id:'geladeira', x:340, el:'#geladeira', range:95,
      hit:{x:370,y:116,w:82,h:184}, hint:{x:411,y:108},
      run:function(f,p){ pegarBolo(f); } }
  ]
});
})();
