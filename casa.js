/* ===== Casinha — TV (leve o boneco ate a TV/controle pra trocar de canal) ===== */
(function(){
var BG=`<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="520" height="380" fill="#ffe7d2"/>
        <rect y="300" width="520" height="80" fill="#f3cf9e"/>
        <rect y="296" width="520" height="8" fill="#e0b27a"/>
        <g stroke="#e0b27a" stroke-width="2" opacity=".55"><line x1="0" y1="334" x2="520" y2="334"/><line x1="0" y1="360" x2="520" y2="360"/></g>

        <!-- janela (sobre o sofá) -->
        <g>
          <rect x="108" y="44" width="118" height="92" rx="12" fill="#bfe3ff" stroke="#4a3b5c" stroke-width="5"/>
          <circle cx="136" cy="70" r="13" fill="#ffe28a"/>
          <g fill="#fff" opacity=".95"><ellipse cx="196" cy="102" rx="17" ry="9"/><ellipse cx="183" cy="98" rx="11" ry="7"/></g>
          <line x1="167" y1="44" x2="167" y2="136" stroke="#4a3b5c" stroke-width="4"/>
          <line x1="108" y1="90" x2="226" y2="90" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="102" y="132" width="130" height="11" rx="5" fill="#fff0e2" stroke="#4a3b5c" stroke-width="4"/>
        </g>

        <!-- TV na parede -->
        <g id="tvBox">
          <rect x="300" y="50" width="116" height="76" rx="8" fill="#3a2f4a" stroke="#4a3b5c" stroke-width="4"/>
          <g id="tvScreen">
          <rect x="308" y="58" width="100" height="60" rx="4" fill="#ffe3b0"/>
          <rect x="308" y="104" width="100" height="14" fill="#a9e0c4"/>
          <ellipse cx="346" cy="85" rx="6" ry="11" fill="#c98a5a" stroke="#4a3b5c" stroke-width="2"/>
          <ellipse cx="370" cy="85" rx="6" ry="11" fill="#c98a5a" stroke="#4a3b5c" stroke-width="2"/>
          <circle cx="358" cy="92" r="15" fill="#edc08a" stroke="#4a3b5c" stroke-width="2.5"/>
          <ellipse cx="358" cy="99" rx="9" ry="7" fill="#fbe6c8"/>
          <circle cx="352" cy="89" r="2" fill="#2a2336"/>
          <circle cx="364" cy="89" r="2" fill="#2a2336"/>
          <ellipse cx="358" cy="95" rx="2.4" ry="1.8" fill="#2a2336"/>
          <path d="M358 97 Q358 102 354 102" fill="none" stroke="#4a3b5c" stroke-width="1.6"/>
          <path d="M358 97 Q358 102 362 102" fill="none" stroke="#4a3b5c" stroke-width="1.6"/>
          <ellipse cx="358" cy="104" rx="2.3" ry="3" fill="#ff8aa3"/>
          <circle cx="392" cy="101" r="5" fill="#ff6b8a" stroke="#4a3b5c" stroke-width="2"/>
          </g>
          <circle cx="312" cy="122" r="2" fill="#7ad08f"/>
        </g>

        <!-- sofá -->
        <g>
          <rect x="104" y="256" width="148" height="34" rx="11" fill="#7fb2d9" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="112" y="262" width="64" height="24" rx="7" fill="#9cc6e6" stroke="#4a3b5c" stroke-width="3"/>
          <rect x="180" y="262" width="64" height="24" rx="7" fill="#9cc6e6" stroke="#4a3b5c" stroke-width="3"/>
          <rect x="94" y="272" width="22" height="48" rx="9" fill="#7fb2d9" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="240" y="272" width="22" height="48" rx="9" fill="#7fb2d9" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="112" y="288" width="132" height="26" rx="8" fill="#9cc6e6" stroke="#4a3b5c" stroke-width="4"/>
          <line x1="178" y1="290" x2="178" y2="312" stroke="#4a3b5c" stroke-width="2.5" opacity=".5"/>
          <rect x="116" y="314" width="8" height="12" rx="2" fill="#6b563f"/>
          <rect x="232" y="314" width="8" height="12" rx="2" fill="#6b563f"/>
        </g>

        <!-- controle remoto (clique pra mudar de canal) -->
        <g id="remote" class="remote">
          <rect x="156" y="278" width="15" height="38" rx="6" fill="#3a2f4a" stroke="#4a3b5c" stroke-width="2.5"/>
          <rect x="159" y="282" width="9" height="7" rx="1.5" fill="#9fe0ff"/>
          <circle cx="161" cy="296" r="1.6" fill="#ff6b8a"/>
          <circle cx="166" cy="296" r="1.6" fill="#7ad08f"/>
          <circle cx="161" cy="302" r="1.6" fill="#ffd23f"/>
          <circle cx="166" cy="302" r="1.6" fill="#9fd0ff"/>
          <circle cx="163.5" cy="309" r="1.6" fill="#fff"/>
        </g>

        <!-- cama -->
        <g>
          <rect x="268" y="250" width="20" height="78" rx="6" fill="#caa46a" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="284" y="306" width="140" height="22" rx="5" fill="#caa46a" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="286" y="288" width="136" height="22" rx="7" fill="#fff" stroke="#4a3b5c" stroke-width="4"/>
          <rect x="338" y="288" width="84" height="22" rx="7" fill="#b6d7c0" stroke="#4a3b5c" stroke-width="4"/>
          <line x1="338" y1="289" x2="338" y2="309" stroke="#4a3b5c" stroke-width="2.5" opacity=".4"/>
          <rect x="292" y="282" width="40" height="20" rx="8" fill="#fff" stroke="#4a3b5c" stroke-width="3"/>
          <rect x="288" y="326" width="8" height="12" rx="2" fill="#6b563f"/>
          <rect x="414" y="326" width="8" height="12" rx="2" fill="#6b563f"/>
        </g>

        <!-- tapete -->
        <ellipse cx="260" cy="350" rx="132" ry="22" fill="#ffc2d6" stroke="#4a3b5c" stroke-width="4"/>
        <ellipse cx="260" cy="350" rx="96" ry="15" fill="none" stroke="#ff9ec2" stroke-width="4"/>

        <!-- plantinhas nos cantinhos -->
        <g>
          <rect x="34" y="310" width="34" height="36" rx="7" fill="#ff9f6b" stroke="#4a3b5c" stroke-width="4"/>
          <path d="M51 310 C40 286 31 280 31 262 C47 268 51 282 51 296 C53 282 60 266 73 262 C73 282 61 292 51 310 Z" fill="#7ad08f" stroke="#4a3b5c" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M51 308 C51 294 49 282 45 272" fill="none" stroke="#4a3b5c" stroke-width="2" opacity=".35"/>
        </g>
        <g>
          <rect x="452" y="310" width="34" height="36" rx="7" fill="#b98cff" stroke="#4a3b5c" stroke-width="4"/>
          <path d="M469 310 C458 286 449 280 449 262 C465 268 469 282 469 296 C471 282 478 266 491 262 C491 282 479 292 469 310 Z" fill="#7ad08f" stroke="#4a3b5c" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M469 308 C469 294 471 282 475 272" fill="none" stroke="#4a3b5c" stroke-width="2" opacity=".35"/>
        </g>
      </svg>`;
var tvChannel=0;
function tvLabel(name){ return '<rect x="308" y="110" width="100" height="8" fill="#1c1530" opacity=".6"/>'+
  '<text x="358" y="116.4" text-anchor="middle" font-family="Baloo 2,cursive" font-weight="800" font-size="6" fill="#fff">'+name+'</text>'; }
var CHANNELS=[
  {n:'Desenho', svg:function(){ return '<rect x="308" y="58" width="100" height="60" rx="4" fill="#ffe3b0"/>'+
    '<rect x="308" y="104" width="100" height="14" fill="#a9e0c4"/>'+
    '<ellipse cx="346" cy="85" rx="6" ry="11" fill="#c98a5a" stroke="#4a3b5c" stroke-width="2"/>'+
    '<ellipse cx="370" cy="85" rx="6" ry="11" fill="#c98a5a" stroke="#4a3b5c" stroke-width="2"/>'+
    '<circle cx="358" cy="92" r="15" fill="#edc08a" stroke="#4a3b5c" stroke-width="2.5"/>'+
    '<ellipse cx="358" cy="99" rx="9" ry="7" fill="#fbe6c8"/>'+
    '<circle cx="352" cy="89" r="2" fill="#2a2336"/><circle cx="364" cy="89" r="2" fill="#2a2336"/>'+
    '<ellipse cx="358" cy="95" rx="2.4" ry="1.8" fill="#2a2336"/>'+
    '<path d="M358 97 Q358 102 354 102" fill="none" stroke="#4a3b5c" stroke-width="1.6"/>'+
    '<path d="M358 97 Q358 102 362 102" fill="none" stroke="#4a3b5c" stroke-width="1.6"/>'+
    '<ellipse cx="358" cy="104" rx="2.3" ry="3" fill="#ff8aa3"/>'+
    '<circle cx="392" cy="101" r="5" fill="#ff6b8a" stroke="#4a3b5c" stroke-width="2"/>'+tvLabel('Desenho'); }},
  {n:'Futebol', svg:function(){ return '<rect x="308" y="58" width="100" height="60" rx="4" fill="#8fd0ff"/>'+
    '<rect x="308" y="96" width="100" height="22" fill="#7ad07a"/>'+
    '<rect x="313" y="74" width="20" height="22" fill="none" stroke="#fff" stroke-width="2.5"/>'+
    '<line x1="318" y1="74" x2="318" y2="96" stroke="#fff" stroke-width="1" opacity=".7"/>'+
    '<line x1="328" y1="74" x2="328" y2="96" stroke="#fff" stroke-width="1" opacity=".7"/>'+
    '<g class="tvBall"><circle cx="368" cy="92" r="7" fill="#fff" stroke="#4a3b5c" stroke-width="2"/>'+
    '<path d="M368 87 l4.5 3.3 -1.7 5.3 -5.6 0 -1.7 -5.3 z" fill="#2a2336"/></g>'+tvLabel('Futebol'); }},
  {n:'Musica', svg:function(){ var s='<rect x="308" y="58" width="100" height="60" rx="4" fill="#2a2350"/>';
    var xs=[326,340,354,368,382], hs=[20,30,16,26,22], cls=['','b2','b3','b4','b5'];
    xs.forEach(function(x,i){ s+='<rect class="eqb '+cls[i]+'" x="'+x+'" y="'+(104-hs[i])+'" width="8" height="'+hs[i]+'" rx="2" fill="#ff6b8a"/>'; });
    s+='<text class="tvNote" x="322" y="76" font-size="13" fill="#ffd23f">&#127925;</text>';
    s+='<text class="tvNote" style="animation-delay:.7s" x="372" y="74" font-size="11" fill="#9fd0ff">&#127926;</text>';
    return s+tvLabel('Musica'); }},
  {n:'Espaco', svg:function(){ var s='<rect x="308" y="58" width="100" height="60" rx="4" fill="#14122e"/>';
    [[320,68],[340,62],[396,70],[386,96],[330,100]].forEach(function(p,i){ s+='<circle class="tvTw" style="animation-delay:'+(i*.3)+'s" cx="'+p[0]+'" cy="'+p[1]+'" r="1.6" fill="#fff"/>'; });
    s+='<circle cx="326" cy="76" r="8" fill="#ff9f6b" stroke="#ffd23f" stroke-width="1.5"/>';
    s+='<text class="tvRocket" x="356" y="104" font-size="20">&#128640;</text>';
    return s+tvLabel('Espaco'); }},
  {n:'Clima', svg:function(){ var s='<rect x="308" y="58" width="100" height="60" rx="4" fill="#bfe6ff"/>';
    s+='<rect x="308" y="100" width="100" height="18" fill="#7ad07a"/>';
    s+='<circle cx="326" cy="74" r="9" fill="#ffe06b" stroke="#f4c020" stroke-width="1.5"/>';
    ['#ff6b8a','#ffd23f','#7ad08f'].forEach(function(c,i){ s+='<path d="M340 110 A '+(30-i*5)+' '+(30-i*5)+' 0 0 1 '+(400)+' 110" fill="none" stroke="'+c+'" stroke-width="3"/>'; });
    s+='<g class="tvCloud"><ellipse cx="368" cy="76" rx="13" ry="7" fill="#fff"/><ellipse cx="357" cy="79" rx="8" ry="6" fill="#fff"/></g>';
    return s+tvLabel('Clima'); }}
];
function renderTV(){ var tv=scene.querySelector('#tvScreen'); if(!tv)return;
  tv.innerHTML=CHANNELS[tvChannel].svg()+'<rect class="tvflash" x="308" y="58" width="100" height="60" rx="4" fill="#fff"/>'; }
function nextCh(p){ tvChannel=(p==null?(tvChannel+1)%CHANNELS.length:p); renderTV(); }
registerRoom('casa',{
  label:'🏠 Casinha',
  hint:'Leve um amiguinho ate a TV 📺 ou o controle pra trocar de canal!',
  hintOnline:'Use ◀ ▶ e PULA pra levar seu boneco ate a TV 📺',
  bg:BG,
  enter:function(){ tvChannel=0; renderTV(); },
  stations:[
    { id:'tv', x:358, el:'#tvBox', range:95, hit:{x:300,y:46,w:118,h:82}, hint:{x:358,y:40},
      pick:function(){ return (tvChannel+1)%CHANNELS.length; }, run:function(f,p){ nextCh(p); } },
    { id:'controle', x:163, el:'#remote', range:55, hit:{x:150,y:274,w:30,h:46}, hint:{x:150,y:268},
      pick:function(){ return (tvChannel+1)%CHANNELS.length; }, run:function(f,p){ nextCh(p); } }
  ]
});
})();
