/* ============================================================
   Quarto — Cama (dormir 💤) + Poltrona de leitura (ler um livro 📖)
   Leve um amiguinho ate a cama pra cochilar ou ate a poltrona pra ler.
   Autocontido: a CSS das animacoes e injetada por este arquivo.
   ============================================================ */
(function(){

/* ---------- 1) DESENHO DO QUARTO (SVG 520x380) ---------- */
var BG = `<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <!-- parede + piso -->
    <rect width="520" height="380" fill="#efe6ff"/>
    <rect y="300" width="520" height="80" fill="#f3cf9e"/>
    <rect y="296" width="520" height="8" fill="#e0b27a"/>
    <g stroke="#e0b27a" stroke-width="2" opacity=".5"><line x1="0" y1="334" x2="520" y2="334"/><line x1="0" y1="360" x2="520" y2="360"/></g>

    <!-- bandeirolas fofas no alto -->
    <g>
      <path d="M16 22 Q260 46 504 22" fill="none" stroke="#b98cff" stroke-width="2.5"/>
      <g stroke="#4a3b5c" stroke-width="2" stroke-linejoin="round">
        <path d="M70 28 l16 0 l-8 14 z" fill="#ff9ec2"/>
        <path d="M150 33 l16 0 l-8 14 z" fill="#ffd23f"/>
        <path d="M352 33 l16 0 l-8 14 z" fill="#7ad08f"/>
        <path d="M432 28 l16 0 l-8 14 z" fill="#5ec6e6"/>
      </g>
    </g>

    <!-- janelinha de noite (lua + estrelas) -->
    <g>
      <rect x="210" y="44" width="100" height="80" rx="12" fill="#2e2a5a" stroke="#4a3b5c" stroke-width="5"/>
      <path d="M250 60 a16 16 0 1 0 4 31 a13 13 0 1 1 -4 -31 z" fill="#ffe28a"/>
      <g fill="#fff"><circle cx="284" cy="62" r="1.8"/><circle cx="294" cy="78" r="1.6"/><circle cx="276" cy="96" r="1.6"/><circle cx="296" cy="104" r="1.8"/><circle cx="232" cy="104" r="1.5"/></g>
      <line x1="260" y1="44" x2="260" y2="124" stroke="#4a3b5c" stroke-width="4"/>
      <line x1="210" y1="84" x2="310" y2="84" stroke="#4a3b5c" stroke-width="4"/>
      <path d="M204 40 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0" fill="#9fd0ff" stroke="#4a3b5c" stroke-width="3"/>
    </g>

    <!-- estante de livros (parede, sobre a poltrona) -->
    <g>
      <rect x="346" y="118" width="132" height="9" rx="4" fill="#caa46a" stroke="#4a3b5c" stroke-width="3"/>
      <g stroke="#4a3b5c" stroke-width="2.5">
        <rect x="356" y="92" width="12" height="26" rx="2" fill="#ff6b8a"/>
        <rect x="370" y="86" width="12" height="32" rx="2" fill="#ffd23f"/>
        <rect x="384" y="90" width="12" height="28" rx="2" fill="#7ad08f"/>
        <rect x="398" y="84" width="12" height="34" rx="2" fill="#5ec6e6"/>
        <path d="M414 118 l0 -26 l22 -4 l0 30 z" fill="#b98cff"/>
        <rect x="442" y="94" width="12" height="24" rx="2" fill="#ff9f6b"/>
        <rect x="456" y="88" width="12" height="30" rx="2" fill="#ff6b8a"/>
      </g>
    </g>

    <!-- ===================== CAMA ===================== -->
    <g id="cama">
      <!-- cabeceira -->
      <rect x="36" y="178" width="28" height="92" rx="10" fill="#b98cff" stroke="#4a3b5c" stroke-width="4"/>
      <!-- pe da cama -->
      <rect x="234" y="214" width="20" height="58" rx="8" fill="#b98cff" stroke="#4a3b5c" stroke-width="4"/>
      <!-- estrado de madeira -->
      <rect x="40" y="252" width="212" height="36" rx="8" fill="#caa46a" stroke="#4a3b5c" stroke-width="4"/>
      <!-- colchao -->
      <rect x="46" y="232" width="200" height="26" rx="11" fill="#fff" stroke="#4a3b5c" stroke-width="4"/>
      <!-- travesseiro -->
      <rect x="60" y="216" width="66" height="28" rx="12" fill="#ffd6e7" stroke="#4a3b5c" stroke-width="4"/>
      <!-- cobertor (parte fixa) -->
      <rect x="120" y="228" width="126" height="30" rx="9" fill="#8fd0ff" stroke="#4a3b5c" stroke-width="4"/>
      <rect x="120" y="228" width="126" height="9" rx="4" fill="#bfe6ff"/>
      <!-- pezinhos -->
      <rect x="44" y="286" width="8" height="12" rx="2" fill="#8b6b45"/>
      <rect x="240" y="286" width="8" height="12" rx="2" fill="#8b6b45"/>
    </g>

    <!-- abajur na mesinha (entre cama e poltrona) -->
    <g>
      <rect x="286" y="246" width="40" height="42" rx="7" fill="#d8a86a" stroke="#4a3b5c" stroke-width="4"/>
      <line x1="306" y1="246" x2="306" y2="222" stroke="#4a3b5c" stroke-width="4"/>
      <path d="M290 222 L322 222 L316 200 L296 200 Z" fill="#ffe06b" stroke="#4a3b5c" stroke-width="4" stroke-linejoin="round"/>
      <rect x="292" y="262" width="28" height="20" rx="4" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/>
      <line x1="306" y1="262" x2="306" y2="282" stroke="#4a3b5c" stroke-width="2" opacity=".4"/>
    </g>

    <!-- ===================== POLTRONA DE LEITURA ===================== -->
    <g id="poltrona">
      <!-- encosto -->
      <rect x="352" y="206" width="96" height="74" rx="18" fill="#ff9ec2" stroke="#4a3b5c" stroke-width="4"/>
      <!-- almofada -->
      <rect x="364" y="218" width="72" height="40" rx="12" fill="#ffc2d9" stroke="#4a3b5c" stroke-width="3"/>
      <!-- assento -->
      <rect x="348" y="260" width="104" height="26" rx="12" fill="#ff85b0" stroke="#4a3b5c" stroke-width="4"/>
      <!-- bracos -->
      <rect x="344" y="244" width="18" height="42" rx="9" fill="#ff9ec2" stroke="#4a3b5c" stroke-width="4"/>
      <rect x="438" y="244" width="18" height="42" rx="9" fill="#ff9ec2" stroke="#4a3b5c" stroke-width="4"/>
      <!-- pezinhos -->
      <rect x="352" y="286" width="8" height="12" rx="2" fill="#8b6b45"/>
      <rect x="440" y="286" width="8" height="12" rx="2" fill="#8b6b45"/>
    </g>

    <!-- luminaria de chao ao lado da poltrona -->
    <g>
      <path d="M470 188 L500 188 L494 166 L476 166 Z" fill="#ffe06b" stroke="#4a3b5c" stroke-width="4" stroke-linejoin="round"/>
      <line x1="485" y1="188" x2="485" y2="286" stroke="#4a3b5c" stroke-width="4"/>
      <ellipse cx="485" cy="288" rx="16" ry="6" fill="#caa46a" stroke="#4a3b5c" stroke-width="3.5"/>
    </g>

    <!-- tapete redondo -->
    <ellipse cx="250" cy="344" rx="120" ry="20" fill="#c8b3ff" stroke="#4a3b5c" stroke-width="4"/>
    <ellipse cx="250" cy="344" rx="84" ry="13" fill="none" stroke="#a98cff" stroke-width="4"/>
  </svg>`;

/* ---------- 2) CSS das animacoes ---------- */
function injectCSS(){
  if(document.getElementById('quartoCSS')) return;
  var s=document.createElement('style'); s.id='quartoCSS';
  s.textContent =
   '.qt-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7;overflow:visible;}'+
   '#qtCobertor{transition:transform .55s cubic-bezier(.4,0,.3,1);transform-box:fill-box;transform-origin:center bottom;}'+
   '#qtCobertor.up{transform:translateY(-30px);}'+
   '.qt-z{opacity:0;font-family:Baloo 2,cursive;font-weight:800;fill:#7a5cd0;}'+
   '.qt-z.go{animation:qtZ 2.4s ease-in-out infinite;}'+
   '.qt-z.z2{animation-delay:.8s;} .qt-z.z3{animation-delay:1.6s;}'+
   '@keyframes qtZ{0%{opacity:0;transform:translate(0,0) scale(.6);}25%{opacity:1;}100%{opacity:0;transform:translate(14px,-30px) scale(1.1);}}'+
   '.qt-book{transform-box:fill-box;transform-origin:center;animation:qtPop .4s cubic-bezier(.34,1.56,.64,1) both;}'+
   '@keyframes qtPop{0%{transform:scale(0);}100%{transform:scale(1);}}'+
   '.qt-page{transform-box:fill-box;transform-origin:left center;}'+
   '.qt-page.flip{animation:qtFlip .6s ease-in-out;}'+
   '@keyframes qtFlip{0%{transform:rotateY(0) scaleX(1);}50%{transform:scaleX(-1);}100%{transform:rotateY(0) scaleX(1);}}'+
   '.qt-spark{transform-box:fill-box;transform-origin:center;animation:qtSpark 1.2s ease-in-out infinite;}'+
   '@keyframes qtSpark{0%,100%{opacity:.3;transform:scale(.7);}50%{opacity:1;transform:scale(1.1);}}'+
   '.qt-lamp{transform-box:fill-box;transform-origin:center;animation:qtLamp 2.4s ease-in-out infinite;}'+
   '@keyframes qtLamp{0%,100%{opacity:.5;}50%{opacity:.9;}}';
  document.head.appendChild(s);
}

/* ---------- 3) overlay de FX ---------- */
function fxLayer(){
  var l=scene.querySelector('#qtFx');
  if(!l){ scene.insertAdjacentHTML('beforeend','<svg class="qt-fx" id="qtFx" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g id="qtStuff"></g></svg>'); l=scene.querySelector('#qtFx'); }
  return l;
}
function clearFx(){ var g=scene.querySelector('#qtStuff'); if(g)g.innerHTML=''; }

/* ---------- 4) CAMA: dormir ---------- */
function dormir(f){
  injectCSS(); if(!f || f.busy) return;
  f.busy=true; var ox=sceneOx();
  var landing=f.x; // pra voltar depois
  // deita o boneco no travesseiro (canto esquerdo da cama)
  f.el.style.zIndex=6; f.el.style.bottom='auto';
  f.el.style.transition='left .5s ease, top .5s ease, transform .5s ease';
  f.el.style.transformOrigin='50% 100%';
  f.el.style.left=(ox+150-48)+'px';   // centro da cama
  f.el.style.top='121px';             // pés ~no colchão (y≈256)
  f.el.style.transform='scale(.62) rotate(-4deg)';
  bolha(f,'Hora do soninho... 🥱');

  // cobertor sobe + Zzz
  var g=scene.querySelector('#qtStuff');
  g.innerHTML=
    '<g id="qtCobertor"><rect x="118" y="236" width="132" height="40" rx="12" fill="#8fd0ff" stroke="#4a3b5c" stroke-width="4"/>'+
    '<rect x="118" y="236" width="132" height="10" rx="5" fill="#bfe6ff"/>'+
    '<g fill="none" stroke="#5fa8d8" stroke-width="2.5" opacity=".6"><path d="M140 252 q8 8 16 0"/><path d="M180 252 q8 8 16 0"/><path d="M220 252 q8 8 16 0"/></g></g>'+
    '<text class="qt-z z1 go" x="150" y="196" font-size="18">z</text>'+
    '<text class="qt-z z2 go" x="166" y="182" font-size="22">Z</text>'+
    '<text class="qt-z z3 go" x="184" y="168" font-size="26">Z</text>';

  setTimeout(function(){ var c=scene.querySelector('#qtCobertor'); if(c)c.classList.add('up'); },520);
  setTimeout(function(){ if(f.bub) bolha(f,'💤'); },1400);

  setTimeout(function(){
    var c=scene.querySelector('#qtCobertor'); if(c)c.classList.remove('up');
    [].forEach.call(scene.querySelectorAll('.qt-z'),function(z){z.classList.remove('go');});
    setTimeout(function(){
      clearFx();
      endStunt(f, landing);
      bolha(f,'Que sono bom! 😴');
    },560);
  }, 4200);
}

/* ---------- 5) POLTRONA: ler um livro ---------- */
function bookSVG(cx,cy){
  return '<g class="qt-book"><g transform="translate('+cx+','+cy+')">'+
    '<path d="M-34 -2 Q0 -12 34 -2 L34 24 Q0 16 -34 24 Z" fill="#fff" stroke="#4a3b5c" stroke-width="3" stroke-linejoin="round"/>'+
    '<line x1="0" y1="-8" x2="0" y2="20" stroke="#4a3b5c" stroke-width="3"/>'+
    '<g class="qt-page"><g stroke="#cdbce8" stroke-width="2"><line x1="-28" y1="2" x2="-6" y2="-1"/><line x1="-28" y1="8" x2="-6" y2="5"/><line x1="-28" y1="14" x2="-6" y2="11"/></g></g>'+
    '<g stroke="#cdbce8" stroke-width="2"><line x1="6" y1="-1" x2="28" y2="2"/><line x1="6" y1="5" x2="28" y2="8"/><line x1="6" y1="11" x2="28" y2="14"/></g>'+
    '<path d="M-38 -4 Q-36 -14 -34 -2 L-34 24 Q-36 14 -38 22 Z" fill="#ff6b8a" stroke="#4a3b5c" stroke-width="3" stroke-linejoin="round"/>'+
    '<path d="M38 -4 Q36 -14 34 -2 L34 24 Q36 14 38 22 Z" fill="#ff6b8a" stroke="#4a3b5c" stroke-width="3" stroke-linejoin="round"/>'+
    '</g></g>';
}
function ler(f){
  injectCSS(); if(!f || f.busy) return;
  f.busy=true; var ox=sceneOx(); var landing=f.x;
  // senta na poltrona
  f.el.style.zIndex=6; f.el.style.bottom='auto';
  f.el.style.transition='left .5s ease, top .5s ease, transform .5s ease';
  f.el.style.transformOrigin='50% 100%';
  f.el.style.left=(ox+400-48)+'px';
  f.el.style.top='151px';             // senta no assento (y≈286)
  f.el.style.transform='scale(.66)';
  bolha(f,'Vou ler uma história! 📖');

  // livro aberto na frente + brilhos
  var g=scene.querySelector('#qtStuff');
  g.innerHTML=bookSVG(400,250)+
    '<text class="qt-spark" x="360" y="214" font-size="14" style="animation-delay:0s">✨</text>'+
    '<text class="qt-spark" x="438" y="222" font-size="12" style="animation-delay:.6s">⭐</text>';

  var pages=scene.querySelectorAll('.qt-page');
  var falas=['Era uma vez... 🏰','Um dragãozinho 🐉','...e uma fada! 🧚','Fim! 📚'];
  var i=0;
  var t=setInterval(function(){
    var p=scene.querySelector('.qt-page');
    if(p){ p.classList.remove('flip'); void p.offsetWidth; p.classList.add('flip'); }
    if(f.bub) bolha(f, falas[Math.min(i,falas.length-1)]);
    i++;
    if(i>=4){ clearInterval(t); setTimeout(finish, 900); }
  }, 1100);

  function finish(){
    var bk=scene.querySelector('.qt-book');
    if(bk){ bk.style.transition='transform .35s ease, opacity .35s'; bk.style.transform='scale(0)'; bk.style.opacity='0'; }
    setTimeout(function(){
      clearFx();
      endStunt(f, landing);
      bolha(f,'Que história legal! 😊');
    },360);
  }
}

/* ---------- 6) registra a sala ---------- */
registerRoom('quarto', {
  label:'🛏️ Quarto',
  hint:'Leve um amiguinho ate a cama 🛏️ pra dormir — ou ate a poltrona 📖 pra ler um livro!',
  hintOnline:'Use ◀ ▶ e PULA pra chegar na cama 🛏️ ou na poltrona 📖',
  bg:BG,
  enter:function(){ injectCSS(); fxLayer(); clearFx(); },
  stations:[
    { id:'cama', x:150, el:'#cama', range:100,
      hit:{x:36,y:178,w:218,h:120}, hint:{x:150,y:206},
      run:function(f,p){ dormir(f); } },
    { id:'poltrona', x:400, el:'#poltrona', range:95,
      hit:{x:344,y:206,w:112,h:92}, hint:{x:400,y:198},
      run:function(f,p){ ler(f); } }
  ]
});
})();
