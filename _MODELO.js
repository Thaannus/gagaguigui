/* =====================================================================
   MODELO DE SALA  —  copie este arquivo para criar um lugar novo!
   Ex.: cozinha.js , quarto.js , aeroporto.js  (na MESMA pasta do mundo.html)
   Depois adicione no mundo.html:  <script src="cozinha.js"></script>
   =====================================================================

   COMO FUNCIONA UMA "ESTACAO":
   - x      : a posicao (no desenho, 0 a 520) ate onde o boneco anda.
   - el     : o seletor do desenho que vai BRILHAR quando o boneco chegar.
   - hit    : a area que pode ser tocada (so no modo sozinho) {x,y,w,h}.
   - hint   : onde aparece o dedinho 👆 {x,y}.
   - range  : (modo duplo) a que distancia liga sozinho. Padrao 80.
   - pick() : (opcional) sorteia algo e devolve, pra sincronizar no modo duplo.
   - run(f,p): o que ACONTECE quando o boneco chega (f = boneco, p = o do pick).

   Funcoes uteis que o motor ja oferece:
     scene, sceneOx(), figs, bolha(f,'texto'), endStunt(f), GROUND, FIGW,
     sendEvent(...), mode, currentPlace
*/
(function(){
  // 1) O DESENHO do lugar (SVG 520x380). Coloque ids nas coisas que vao brilhar.
  var BG = `<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <rect width="520" height="380" fill="#fff0f5"/>
    <rect y="300" width="520" height="80" fill="#ffd6e7"/>
    <!-- exemplo de item que brilha: dê um id pra ele -->
    <g id="meuItem">
      <rect x="300" y="220" width="90" height="80" rx="10" fill="#9fd0ff" stroke="#4a3b5c" stroke-width="4"/>
    </g>
  </svg>`;

  // 2) (opcional) acao do item
  function usarItem(f){
    if(!f) return;
    bolha(f,'Eba! 🎉');
    // ...faca a animacao/brincadeira aqui...
  }

  // 3) registra a sala
  registerRoom('cozinha', {            // <- id unico (sem espacos)
    label:'🍳 Cozinha',                // <- aparece no menu (emoji + nome)
    pet:false,                          // <- true se quiser um bichinho aqui
    hint:'Leve um amiguinho ate o item!',
    hintOnline:'Use ◀ ▶ e PULA pra chegar no item!',
    bg:BG,
    enter:function(){ /* roda ao abrir a sala (criar overlays etc.) */ },
    stations:[
      { id:'meuItem', x:345, el:'#meuItem', range:90,
        hit:{x:300,y:220,w:90,h:80}, hint:{x:345,y:206},
        run:function(f,p){ usarItem(f); } }
    ]
  });
})();
