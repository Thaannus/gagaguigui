/* ===== Mundo gagaguigui — MOTOR compartilhado =====
   Tudo que e comum a todas as salas mora aqui.
   Cada local fica em salas/<nome>.js e se registra com registerRoom(id,{...}).
   Para criar um novo local (cozinha, quarto, aeroporto...): copie salas/_MODELO.js,
   troque o desenho e as estacoes, e adicione 1 linha <script src> no mundo.html. */

/* ===== motor de desenho + bichinhos (reaproveitado do criar.html) ===== */
var INK='#4a3b5c';
  var skins      = ['#ffe2c4','#f7c89c','#e3ac75','#c2854f','#925d34'];
  var hairColors = ['#3a2a22','#754c2a','#e0b24a','#cf5630','#5aa7ff','#ff8fc4','#a06bd4','#62c98f'];
  var eyeColors  = ['#6b4326','#2e2438','#3b82d6','#3fa36b','#a86a2e','#8a5cd1','#2bb6c4'];
  var outfitCol  = ['#ff6b8a','#5fb0ff','#7ad08f','#ffd23f','#b98cff','#39d3bd','#ff9f43'];
  var shoeCol='#7a4a2b';
  var shoeColors = ['#ffffff','#ff5d8f','#5fb0ff','#ffd23f','#7ad08f','#b98cff','#3a2f4a','#ff9f43'];

  var cfg = { tamanho:2, pele:1, cabelo:0, corCabelo:1, olhos:0, corOlhos:0, boca:0, roupa:0, corRoupa:3, touca:0, bochecha:0, item:0, fundo:0, tenis:0, corTenis:2 };

  // ---------- helpers de desenho ----------
  function heart(cx,cy,k,fill){
    function n(v){ return (v*k).toFixed(1); }
    return '<path d="M'+cx+' '+cy
      +' c'+n(-2)+' '+n(-3)+' '+n(-7)+' '+n(-2)+' '+n(-7)+' '+n(2)
      +' c0 '+n(4)+' '+n(7)+' '+n(8)+' '+n(7)+' '+n(8)
      +' c0 0 '+n(7)+' '+n(-4)+' '+n(7)+' '+n(-8)
      +' c0 '+n(-4)+' '+n(-5)+' '+n(-5)+' '+n(-7)+' '+n(-2)
      +' z" fill="'+(fill||'#ff5d8f')+'" stroke="'+INK+'" stroke-width="'+(2.2*k).toFixed(1)+'"/>';
  }
  function star(cx,cy,R,fill,sw){
    var d='';
    for(var i=0;i<10;i++){
      var ang=-Math.PI/2 + i*Math.PI/5;
      var r=(i%2===0)?R:R*0.45;
      d+=(i?' L':'M')+(cx+Math.cos(ang)*r).toFixed(1)+' '+(cy+Math.sin(ang)*r).toFixed(1);
    }
    return '<path d="'+d+' Z" fill="'+(fill||'#ffd23f')+'" stroke="'+INK+'" stroke-width="'+(sw||2.2)+'" stroke-linejoin="round"/>';
  }
  function bigEye(x,ey,rx,ry,col){
    return '<ellipse cx="'+x+'" cy="'+ey+'" rx="'+rx+'" ry="'+ry+'" fill="'+col+'" stroke="'+INK+'" stroke-width="3"/>'
      + '<ellipse cx="'+x+'" cy="'+(ey+ry*0.42).toFixed(1)+'" rx="'+(rx-3)+'" ry="'+(ry*0.40).toFixed(1)+'" fill="#ffffff" opacity=".22"/>'
      + '<ellipse cx="'+x+'" cy="'+(ey+1)+'" rx="'+(rx*0.46).toFixed(1)+'" ry="'+(ry*0.52).toFixed(1)+'" fill="#2a2336"/>'
      + '<circle cx="'+(x-rx*0.34).toFixed(1)+'" cy="'+(ey-ry*0.34).toFixed(1)+'" r="'+(rx*0.32).toFixed(1)+'" fill="#fff"/>'
      + '<circle cx="'+(x+rx*0.42).toFixed(1)+'" cy="'+(ey+ry*0.28).toFixed(1)+'" r="'+(rx*0.17).toFixed(1)+'" fill="#fff" opacity=".9"/>';
  }

  function eyes(style,col){
    var s='', e=[76,124], ey=92;
    if(style===1){ // feliz ^^
      e.forEach(function(x){ s+='<path d="M'+(x-13)+' '+(ey+3)+' Q'+x+' '+(ey-12)+' '+(x+13)+' '+(ey+3)+'" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'; });
      return s;
    }
    if(style===2){ // sonolento
      e.forEach(function(x){
        s+='<path d="M'+(x-13)+' '+(ey-2)+' Q'+x+' '+(ey+8)+' '+(x+13)+' '+(ey-2)+'" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>';
        s+='<path d="M'+(x-9)+' '+(ey-7)+' Q'+x+' '+(ey-10)+' '+(x+9)+' '+(ey-7)+'" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>';
      });
      return s;
    }
    if(style===4){ // coração
      e.forEach(function(x){ s+=heart(x,ey-5,1.25,'#ff5d8f'); s+='<circle cx="'+(x-3)+'" cy="'+(ey-1)+'" r="2.4" fill="#fff" opacity=".85"/>'; });
      return s;
    }
    if(style===5){ // piscando (olho esquerdo fechado)
      s+='<path d="M63 '+(ey+3)+' Q76 '+(ey-12)+' 89 '+(ey+3)+'" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>';
      s+=bigEye(124,ey,14,18,col);
      return s;
    }
    if(style===6){ // bolinha preta (olho simples)
      e.forEach(function(x){
        s+='<circle cx="'+x+'" cy="'+ey+'" r="8" fill="#2a2336"/>';
        s+='<circle cx="'+(x-2.6)+'" cy="'+(ey-2.8)+'" r="2.6" fill="#fff"/>';
      });
      return s;
    }
    // 0 brilhante / 3 surpresa  (cor escolhida domina, olho claro e brilhante)
    var ry = style===3 ? 17 : 18, rx = style===3 ? 16 : 14;
    e.forEach(function(x){ s+=bigEye(x,ey,rx,ry,col); });
    return s;
  }

  function mouth(style){
    if(style===1) return '<path d="M90 113 Q100 112 110 113 Q108 127 100 127 Q92 127 90 113 Z" fill="#9c3a52" stroke="'+INK+'" stroke-width="3"/><ellipse cx="100" cy="124" rx="6" ry="3.4" fill="#ff8aa3"/>';
    if(style===2) return '<path d="M86 113 Q93 120 100 113 Q107 120 114 113" fill="none" stroke="'+INK+'" stroke-width="3.6" stroke-linecap="round"/>';
    if(style===3) return '<ellipse cx="100" cy="118" rx="4.5" ry="5.5" fill="#c8546c" stroke="'+INK+'" stroke-width="2.6"/>';
    if(style===4) return '<path d="M88 112 Q100 121 112 112" fill="none" stroke="'+INK+'" stroke-width="3.6" stroke-linecap="round"/>'
      + '<path d="M94 116 Q94 128 100 128 Q106 128 106 116 Z" fill="#ff7a98" stroke="'+INK+'" stroke-width="2.4"/>'
      + '<line x1="100" y1="118" x2="100" y2="125" stroke="#d65a78" stroke-width="1.6" stroke-linecap="round"/>';
    return '<path d="M93 114 Q100 120 107 114" fill="none" stroke="'+INK+'" stroke-width="3.2" stroke-linecap="round"/>';
  }

  function background(f){
    if(!f) return '';
    var bg='', col = f===1?'#d8f0ff' : f===2?'#ffdcec' : f===3?'#d4f3e3' : '#33335e';
    bg+='<rect x="3" y="3" width="194" height="276" rx="26" fill="'+col+'"/>';
    if(f===1){ // céu: nuvens
      bg+='<g fill="#ffffff" opacity=".92"><ellipse cx="42" cy="48" rx="20" ry="11"/><ellipse cx="58" cy="44" rx="14" ry="9"/></g>';
      bg+='<g fill="#ffffff" opacity=".8"><ellipse cx="164" cy="210" rx="18" ry="10"/><ellipse cx="150" cy="206" rx="12" ry="8"/></g>';
      bg+='<circle cx="174" cy="58" r="3" fill="#fff"/><circle cx="22" cy="150" r="3" fill="#fff"/><circle cx="180" cy="150" r="3" fill="#fff"/>';
    } else if(f===2){ // rosa: corações
      bg+=heart(30,52,1.1,'#ff9ec2'); bg+=heart(174,68,0.9,'#ff9ec2');
      bg+=heart(20,150,0.8,'#ffb3d1'); bg+=heart(182,166,1.0,'#ffb3d1');
      bg+=heart(34,240,0.85,'#ffb3d1'); bg+=heart(170,246,0.85,'#ffb3d1');
    } else if(f===3){ // menta: estrelas
      bg+=star(30,52,9,'#bfe9d2',2); bg+=star(174,64,7,'#bfe9d2',2);
      bg+=star(20,150,6,'#a9e0c4',2); bg+=star(184,162,8,'#a9e0c4',2);
      bg+=star(32,242,7,'#bfe9d2',2); bg+=star(170,246,6,'#bfe9d2',2);
    } else { // noite: lua + estrelinhas
      bg+='<circle cx="166" cy="50" r="14" fill="#ffe9a8"/><circle cx="172" cy="45" r="12" fill="'+col+'"/>';
      [[28,52],[58,38],[24,150],[180,150],[40,238],[166,240],[100,30]].forEach(function(p){ bg+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.8" fill="#fff"/>'; });
      bg+=star(34,92,6,'#fff4c2',1.6); bg+=star(178,108,5,'#fff4c2',1.6);
    }
    return bg;
  }

  function scallop(points, sweep, kr){
    var d='M'+points[0][0]+' '+points[0][1];
    for(var i=1;i<=points.length;i++){
      var p=points[i%points.length], q=points[i-1];
      var dist=Math.hypot(p[0]-q[0], p[1]-q[1]);
      var r=(dist*0.5*kr).toFixed(1);
      d+=' A '+r+' '+r+' 0 0 '+sweep+' '+p[0]+' '+p[1];
    }
    return d+' Z';
  }

  function paw(cx,cy,sc,heartCol,toeCol,baseCol){
    heartCol = heartCol || '#ff9ec2';
    toeCol = toeCol || heartCol;
    baseCol = baseCol || '#fff';
    var p='';
    // silhueta branca: 2 dedões em cima + base larga
    p+='<circle cx="'+(cx-6*sc)+'" cy="'+(cy-8*sc)+'" r="'+(5.2*sc)+'" fill="'+baseCol+'"/>';
    p+='<circle cx="'+(cx+6*sc)+'" cy="'+(cy-8*sc)+'" r="'+(5.2*sc)+'" fill="'+baseCol+'"/>';
    p+='<ellipse cx="'+cx+'" cy="'+(cy+2*sc)+'" rx="'+(12*sc)+'" ry="'+(10*sc)+'" fill="'+baseCol+'"/>';
    // dedinhos rosa (2 em cima, 2 nas laterais de baixo)
    p+='<circle cx="'+(cx-6*sc)+'" cy="'+(cy-8*sc)+'" r="'+(2.7*sc)+'" fill="'+toeCol+'"/>';
    p+='<circle cx="'+(cx+6*sc)+'" cy="'+(cy-8*sc)+'" r="'+(2.7*sc)+'" fill="'+toeCol+'"/>';
    p+='<circle cx="'+(cx-9.2*sc)+'" cy="'+(cy+1*sc)+'" r="'+(2.7*sc)+'" fill="'+toeCol+'"/>';
    p+='<circle cx="'+(cx+9.2*sc)+'" cy="'+(cy+1*sc)+'" r="'+(2.7*sc)+'" fill="'+toeCol+'"/>';
    // coração rosa no meio
    var hx=cx, hy=cy+3*sc, k=5.6*sc;
    p+='<path d="M'+hx+' '+(hy+k*0.85).toFixed(1)+' C '+(hx-k*1.15).toFixed(1)+' '+(hy-k*0.15).toFixed(1)+' '+(hx-k*0.55).toFixed(1)+' '+(hy-k*0.95).toFixed(1)+' '+hx+' '+(hy-k*0.3).toFixed(1)+' C '+(hx+k*0.55).toFixed(1)+' '+(hy-k*0.95).toFixed(1)+' '+(hx+k*1.15).toFixed(1)+' '+(hy-k*0.15).toFixed(1)+' '+hx+' '+(hy+k*0.85).toFixed(1)+' Z" fill="'+heartCol+'"/>';
    return p;
  }

  function coil(cx,cy,r,col){
    var a=(r*0.95).toFixed(1), b=(r*0.45).toFixed(1), c=(r*0.6).toFixed(1), d=(r*0.7).toFixed(1), e=(r*0.18).toFixed(1);
    return '<path d="M'+cx+' '+(cy-r)+' a'+r+' '+r+' 0 1 1 -'+a+' '+b+' a'+c+' '+c+' 0 1 0 '+d+' '+e+'" fill="none" stroke="'+col+'" stroke-width="2.8" stroke-linecap="round"/>';
  }

  function shade(hex, p){ // p>0 clareia, p<0 escurece
    var n=parseInt(hex.slice(1),16);
    var r=(n>>16)&255, g=(n>>8)&255, b=n&255;
    if(p>=0){ r=Math.round(r+(255-r)*p); g=Math.round(g+(255-g)*p); b=Math.round(b+(255-b)*p); }
    else { var q=1+p; r=Math.round(r*q); g=Math.round(g*q); b=Math.round(b*q); }
    return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
  }

  function shoeSVG(style, col, skin){
    function draw(cx){
      if(style===1){ // sapatilha
        return '<path d="M'+(cx-12)+' 251 Q'+(cx-12)+' 240 '+cx+' 240 Q'+(cx+12)+' 240 '+(cx+12)+' 251 Z" fill="'+col+'" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
          +'<path d="M'+(cx-7)+' 241 Q'+cx+' 247 '+(cx+7)+' 241" fill="none" stroke="'+INK+'" stroke-width="2.2"/>'
          +'<circle cx="'+(cx+6)+'" cy="243" r="1.8" fill="#fff" stroke="'+INK+'" stroke-width="1"/>';
      }
      if(style===2){ // bota
        return '<rect x="'+(cx-10)+'" y="226" width="20" height="26" rx="7" fill="'+col+'" stroke="'+INK+'" stroke-width="3"/>'
          +'<rect x="'+(cx-11)+'" y="223" width="22" height="7" rx="3.5" fill="#fff" stroke="'+INK+'" stroke-width="2.5"/>'
          +'<rect x="'+(cx-11)+'" y="249" width="22" height="5" rx="2.5" fill="#3a2f4a"/>';
      }
      if(style===3){ // descalço (pezinho)
        return '<ellipse cx="'+cx+'" cy="244" rx="9" ry="7" fill="'+skin+'" stroke="'+INK+'" stroke-width="3"/>';
      }
      // 0 tênis
      return '<path d="M'+(cx-13)+' 248 Q'+(cx-13)+' 235 '+cx+' 235 Q'+(cx+13)+' 235 '+(cx+13)+' 248 Z" fill="'+col+'" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
        +'<rect x="'+(cx-14)+'" y="247" width="28" height="6" rx="3" fill="#fff" stroke="'+INK+'" stroke-width="2.5"/>'
        +'<line x1="'+(cx-5)+'" y1="240" x2="'+(cx+5)+'" y2="240" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'
        +'<line x1="'+(cx-5)+'" y1="243.5" x2="'+(cx+5)+'" y2="243.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>';
    }
    return draw(92)+draw(108);
  }

  function charSVG(c){
    var skin=skins[c.pele], hair=hairColors[c.corCabelo], ec=eyeColors[c.corOlhos], outfit=outfitCol[c.corRoupa];
    var topCol=shade(outfit,0.22), pantCol=shade(outfit,-0.28);
    var urso=(c.touca===1);
    var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';

    // ---- fundo ----
    s+=background(c.fundo);
    var sz=[0.62,0.82,1][c.tamanho]; if(!sz) sz=1;
    s+='<g transform="translate(100 252) scale('+sz+') translate(-100 -252)">';

    // ---- back layer ----
    if(urso){
      s+='<circle cx="100" cy="74" r="60" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      [[60,32],[140,32]].forEach(function(p){
        s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="17" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
        s+='<circle cx="'+p[0]+'" cy="'+(p[1]+2)+'" r="8" fill="#e8b06a"/>';
      });
    } else if(c.cabelo===0){ // longo back
      s+='<path d="M46 72 C38 152 56 212 72 216 L128 216 C144 212 162 152 154 72 C158 40 126 26 100 26 C74 26 42 40 46 72 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
    } else if(c.cabelo===1){ // chiquinhas ponytails
      [[42,98],[158,98]].forEach(function(p){ s+='<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="16" ry="22" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>'; });
    } else if(c.cabelo===5){ // longo cacheado (atrás)
      var hiB=shade(hair,0.24);
      var bk=[[58,42],[78,26],[100,22],[122,26],[142,42],[156,70],[160,104],[156,140],[148,176],[136,202],[112,216],[88,216],[64,202],[52,176],[44,140],[40,104],[44,70]];
      s+='<path d="'+scallop(bk,1,1.0)+'" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      [[48,98,8],[48,132,8],[54,166,8],[68,194,8],[90,208,8],[112,208,8],[134,194,8],[148,166,8],[154,132,8],[154,98,8],[74,34,7],[100,29,7],[126,34,7]].forEach(function(p){ s+=coil(p[0],p[1],p[2],hiB); });
    } else if(c.cabelo===6){ /* cacheado curto (menino): só a franjinha na frente, sem cabelo atrás */
    } else if(c.cabelo===8){ // solto com duas chuquinhas compridas
      s+='<path d="M46 72 C38 152 56 212 72 216 L128 216 C144 212 162 152 154 72 C158 40 126 26 100 26 C74 26 42 40 46 72 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M42 80 C22 92 16 116 20 140 C22 168 28 198 40 208 C50 198 52 168 52 140 C54 114 52 92 42 80 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      s+='<path d="M158 80 C178 92 184 116 180 140 C178 168 172 198 160 208 C150 198 148 168 148 140 C146 114 148 92 158 80 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      s+='<rect x="37" y="74" width="14" height="13" rx="4" fill="#ff7aa8" stroke="'+INK+'" stroke-width="2.5"/>';
      s+='<rect x="149" y="74" width="14" height="13" rx="4" fill="#ff7aa8" stroke="'+INK+'" stroke-width="2.5"/>';
    }

    // ---- shadow + legs ----
    s+='<ellipse cx="100" cy="270" rx="44" ry="8" fill="#000" opacity=".08"/>';
    var legc = (c.roupa===3)?outfit:(c.roupa===4)?pantCol:(c.roupa===7)?'#5b6b8c'
      :(c.roupa===8||c.roupa===10)?pantCol:(c.roupa===11||c.roupa===12)?outfit
      :(c.roupa===14||c.roupa===15)?'#fdfdfb':skin;
    s+='<rect x="86" y="206" width="13" height="34" rx="6" fill="'+legc+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="101" y="206" width="13" height="34" rx="6" fill="'+legc+'" stroke="'+INK+'" stroke-width="4"/>';
    s+=shoeSVG(c.tenis||0, shoeColors[c.corTenis]||shoeCol, skin);

    // ---- arms (behind body) ----
    var armc = (c.roupa===0||c.roupa===7)?outfit:(c.roupa===4)?topCol
      :(c.roupa===8||c.roupa===9||c.roupa===10||c.roupa===11||c.roupa===12)?outfit
      :(c.roupa===14||c.roupa===15)?'#fdfdfb':skin;
    s+='<rect x="50" y="138" width="15" height="42" rx="7" fill="'+armc+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="135" y="138" width="15" height="42" rx="7" fill="'+armc+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<circle cx="57" cy="182" r="8" fill="'+skin+'" stroke="'+INK+'" stroke-width="3.5"/>';
    s+='<circle cx="143" cy="182" r="8" fill="'+skin+'" stroke="'+INK+'" stroke-width="3.5"/>';

    // ---- outfit body ----
    if(c.roupa===0){ // moletom
      s+='<path d="M64 130 Q64 122 74 122 L126 122 Q136 122 136 130 L136 206 Q136 214 126 214 L74 214 Q64 214 64 206 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M78 124 Q100 140 122 124" fill="none" stroke="'+INK+'" stroke-width="3"/>';
      s+='<line x1="92" y1="132" x2="90" y2="152" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>';
      s+='<line x1="108" y1="132" x2="110" y2="152" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>';
      s+='<rect x="80" y="172" width="40" height="26" rx="9" fill="none" stroke="'+INK+'" stroke-width="3"/>';
    } else if(c.roupa===1){ // vestido
      s+='<path d="M72 124 Q72 120 78 120 L122 120 Q128 120 128 124 L128 150 L150 212 L50 212 L72 150 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M72 150 L128 150" stroke="'+INK+'" stroke-width="2.5" opacity=".5"/>';
      s+='<path d="M80 122 Q100 134 120 122" fill="none" stroke="'+INK+'" stroke-width="3"/>';
    } else if(c.roupa===6){ // vestido com patinha de cachorro
      s+='<path d="M72 124 Q72 120 78 120 L122 120 Q128 120 128 124 L128 150 L150 212 L50 212 L72 150 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M72 150 L128 150" stroke="'+INK+'" stroke-width="2.5" opacity=".5"/>';
      s+='<path d="M80 122 Q100 134 120 122" fill="none" stroke="'+INK+'" stroke-width="3"/>';
      s+=paw(100,182,1.6,'#ff9ec2','#ff9ec2','#fff');
      s+=paw(72,201,0.85,'#ff9ec2','#ff9ec2','#fff');
      s+=paw(128,201,0.85,'#ff9ec2','#ff9ec2','#fff');
    } else if(c.roupa===2){ // camiseta + bermuda com bolsos
      s+='<path d="M66 130 Q66 122 78 122 L122 122 Q134 122 134 130 L134 186 L66 186 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="72" y="184" width="56" height="32" rx="9" fill="#5b6b8c" stroke="'+INK+'" stroke-width="4"/>';
      s+='<line x1="100" y1="187" x2="100" y2="214" stroke="'+INK+'" stroke-width="2.5" opacity=".55"/>';
      s+='<path d="M77 189 L88 192 L86 199" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>';
      s+='<path d="M123 189 L112 192 L114 199" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>';
      s+='<rect x="76" y="200" width="16" height="12" rx="3" fill="none" stroke="'+INK+'" stroke-width="2.4"/>';
      s+='<rect x="108" y="200" width="16" height="12" rx="3" fill="none" stroke="'+INK+'" stroke-width="2.4"/>';
      s+='<path d="M80 122 Q100 132 120 122" fill="none" stroke="'+INK+'" stroke-width="3"/>';
    } else if(c.roupa===3){ // jardineira
      s+='<path d="M68 130 Q68 122 80 122 L120 122 Q132 122 132 130 L132 150 L68 150 Z" fill="#fff" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M66 150 L134 150 L134 210 Q134 214 128 214 L72 214 Q66 214 66 210 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="80" y="138" width="40" height="30" rx="6" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="82" y="118" width="9" height="26" rx="4" fill="'+outfit+'" stroke="'+INK+'" stroke-width="3"/>';
      s+='<rect x="109" y="118" width="9" height="26" rx="4" fill="'+outfit+'" stroke="'+INK+'" stroke-width="3"/>';
      s+='<line x1="100" y1="168" x2="100" y2="214" stroke="'+INK+'" stroke-width="2.5" opacity=".5"/>';
    } else if(c.roupa===4){ // conjunto: blusa de manga longa (tom claro) + calça (tom escuro), com botõezinhos
      s+='<path d="M66 130 Q66 122 78 122 L122 122 Q134 122 134 130 L134 204 Q134 210 128 210 L72 210 Q66 210 66 204 Z" fill="'+topCol+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M82 122 Q100 134 118 122" fill="none" stroke="'+INK+'" stroke-width="3"/>';
      s+='<line x1="100" y1="132" x2="100" y2="172" stroke="'+INK+'" stroke-width="2" opacity=".45"/>';
      s+='<circle cx="100" cy="140" r="2.7" fill="#fff" stroke="'+INK+'" stroke-width="1.6"/>';
      s+='<circle cx="100" cy="152" r="2.7" fill="#fff" stroke="'+INK+'" stroke-width="1.6"/>';
      s+='<circle cx="100" cy="164" r="2.7" fill="#fff" stroke="'+INK+'" stroke-width="1.6"/>';
      s+='<line x1="66" y1="200" x2="134" y2="200" stroke="'+INK+'" stroke-width="2.5" opacity=".45"/>';
    } else if(c.roupa===5){ // skatista: camiseta larga com grafite spray + bermuda larga
      s+='<path d="M60 132 Q60 122 76 122 L124 122 Q140 122 140 132 L140 196 Q140 202 132 202 L68 202 Q60 202 60 196 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M84 122 Q100 132 116 122" fill="none" stroke="'+INK+'" stroke-width="3"/>';
      s+='<path d="M62 196 L138 196 L140 224 Q140 228 134 228 L106 228 L100 212 L94 228 L66 228 Q60 228 60 224 Z" fill="#4a5568" stroke="'+INK+'" stroke-width="4"/>';
      [[78,150,'#ff5d8f',2.4],[122,148,'#5fb0ff',2.6],[84,180,'#ffd23f',2],[120,182,'#7ad08f',2.4],[70,166,'#5fb0ff',1.8],[132,164,'#ff5d8f',1.8],[92,140,'#7ad08f',1.8],[110,140,'#ffd23f',1.6],[90,188,'#ff5d8f',1.6],[112,188,'#5fb0ff',1.6]].forEach(function(p){
        s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[3]+'" fill="'+p[2]+'" opacity=".85"/>'; });
      s+='<path d="M106 144 L86 170 L98 170 L92 192 L116 162 L104 162 Z" fill="#ffd23f" stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round"/>';
      s+='<path d="M80 172 L80 184" stroke="#5fb0ff" stroke-width="2.4" stroke-linecap="round"/><circle cx="80" cy="186" r="2.2" fill="#5fb0ff"/>';
      s+='<path d="M124 174 L124 186" stroke="#ff5d8f" stroke-width="2.4" stroke-linecap="round"/><circle cx="124" cy="188" r="2.2" fill="#ff5d8f"/>';
    } else if(c.roupa===7){ // casaco / jaqueta
      var trim = shade(outfit,-0.24);
      s+='<path d="M64 130 Q64 122 74 122 L126 122 Q136 122 136 130 L136 206 Q136 214 126 214 L74 214 Q64 214 64 206 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M82 122 L100 142 L118 122" fill="none" stroke="'+trim+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
      s+='<line x1="100" y1="140" x2="100" y2="208" stroke="'+trim+'" stroke-width="5"/>';
      s+='<line x1="100" y1="142" x2="100" y2="206" stroke="'+INK+'" stroke-width="1.2" opacity=".4" stroke-dasharray="2 3"/>';
      s+='<circle cx="100" cy="152" r="3.2" fill="'+trim+'" stroke="'+INK+'" stroke-width="2"/>';
      s+='<path d="M74 186 Q82 190 90 192" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round" opacity=".55"/>';
      s+='<path d="M126 186 Q118 190 110 192" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round" opacity=".55"/>';
    } else if(c.roupa===8){ // casaco de inverno (puffer) com capuz de pelúcia
      var trim8=shade(outfit,-0.18);
      s+='<path d="M62 132 Q62 124 74 124 L126 124 Q138 124 138 132 L138 208 Q138 216 128 216 L72 216 Q62 216 62 208 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      [146,166,186].forEach(function(y){ s+='<line x1="64" y1="'+y+'" x2="136" y2="'+y+'" stroke="'+trim8+'" stroke-width="3" opacity=".7"/>'; });
      s+='<line x1="100" y1="138" x2="100" y2="210" stroke="'+trim8+'" stroke-width="3" opacity=".55"/>';
      s+='<line x1="100" y1="138" x2="100" y2="210" stroke="'+INK+'" stroke-width="2" stroke-dasharray="2 3" opacity=".5"/>';
      // gola de pelúcia
      s+='<path d="M72 130 Q100 116 128 130 Q120 150 100 150 Q80 150 72 130 Z" fill="#fff7ef" stroke="'+INK+'" stroke-width="3.5"/>';
      [[80,134],[90,140],[100,142],[110,140],[120,134]].forEach(function(p){ s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#fff" stroke="'+INK+'" stroke-width="1.4" opacity=".9"/>'; });
      s+='<rect x="74" y="186" width="20" height="16" rx="5" fill="none" stroke="'+trim8+'" stroke-width="3"/>';
      s+='<rect x="106" y="186" width="20" height="16" rx="5" fill="none" stroke="'+trim8+'" stroke-width="3"/>';
    } else if(c.roupa===9){ // capa de chuva com capuz + gotinhas
      var trim9=shade(outfit,-0.16), shine9=shade(outfit,0.3);
      // capuz atrás da cabeça
      s+='<path d="M48 92 C44 40 156 40 152 92 C150 70 130 58 100 58 C70 58 50 70 48 92 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      // corpo (levemente evasê)
      s+='<path d="M64 130 Q64 122 76 122 L124 122 Q136 122 136 130 L144 210 Q145 216 138 216 L62 216 Q55 216 56 210 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M74 134 L70 208" stroke="'+shine9+'" stroke-width="5" stroke-linecap="round" opacity=".6"/>';
      s+='<line x1="100" y1="130" x2="100" y2="210" stroke="'+trim9+'" stroke-width="3"/>';
      [142,162,182,202].forEach(function(y){ s+='<circle cx="100" cy="'+y+'" r="2.6" fill="#fff" stroke="'+INK+'" stroke-width="1.6"/>'; });
      s+='<rect x="72" y="178" width="20" height="16" rx="4" fill="none" stroke="'+trim9+'" stroke-width="3"/>';
      s+='<rect x="108" y="178" width="20" height="16" rx="4" fill="none" stroke="'+trim9+'" stroke-width="3"/>';
    } else if(c.roupa===10){ // suéter de tricô com coração
      var trim10=shade(outfit,-0.2), lite10=shade(outfit,0.28);
      s+='<path d="M64 130 Q64 122 74 122 L126 122 Q136 122 136 130 L136 204 Q136 212 126 212 L74 212 Q64 212 64 204 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M80 124 Q100 138 120 124 Q120 130 100 132 Q80 130 80 124 Z" fill="'+trim10+'" stroke="'+INK+'" stroke-width="3"/>';
      [140,156,172,188].forEach(function(y){ for(var xx=72; xx<=128; xx+=12){ s+='<path d="M'+xx+' '+y+' l3 4 l3 -4" fill="none" stroke="'+lite10+'" stroke-width="1.8" opacity=".7"/>'; } });
      s+='<rect x="66" y="200" width="68" height="10" fill="'+trim10+'" opacity=".85"/>';
      [70,78,86,94,102,110,118,126].forEach(function(xx){ s+='<line x1="'+xx+'" y1="200" x2="'+xx+'" y2="210" stroke="'+INK+'" stroke-width="1" opacity=".4"/>'; });
      s+=heart(100,158,1.4,lite10);
    } else if(c.roupa===11){ // macacão de bichinho (pijama) com capuz e orelhinhas
      var belly11=shade(outfit,0.34), trim11=shade(outfit,-0.18);
      s+='<circle cx="100" cy="74" r="58" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      [[62,34],[138,34]].forEach(function(p){
        s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="15" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
        s+='<circle cx="'+p[0]+'" cy="'+(p[1]+2)+'" r="7" fill="'+belly11+'"/>'; });
      s+='<path d="M62 132 Q62 124 74 124 L126 124 Q138 124 138 132 L138 210 Q138 216 130 216 L70 216 Q62 216 62 210 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<ellipse cx="100" cy="174" rx="30" ry="36" fill="'+belly11+'"/>';
      s+='<line x1="100" y1="140" x2="100" y2="206" stroke="'+trim11+'" stroke-width="3"/>';
      [148,164,180,196].forEach(function(y){ s+='<line x1="97" y1="'+y+'" x2="103" y2="'+y+'" stroke="'+INK+'" stroke-width="1.4" opacity=".5"/>'; });
    } else if(c.roupa===12){ // kimono com faixa (obi)
      var obi=shade(outfit,-0.3), trim12=shade(outfit,0.3);
      // mangas largas
      s+='<path d="M50 138 Q40 150 42 180 L66 180 L66 138 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      s+='<path d="M150 138 Q160 150 158 180 L134 180 L134 138 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      s+='<path d="M66 130 L134 130 L138 212 Q138 216 132 216 L68 216 Q62 216 62 212 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M82 124 L100 150 L118 124" fill="none" stroke="'+trim12+'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
      s+='<path d="M100 150 L100 168" stroke="'+trim12+'" stroke-width="6"/>';
      s+='<rect x="62" y="168" width="76" height="20" fill="'+obi+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="92" y="166" width="16" height="24" rx="3" fill="'+trim12+'" stroke="'+INK+'" stroke-width="3"/>';
      [[78,200],[100,206],[122,200]].forEach(function(p){ s+=star(p[0],p[1],4,trim12,1.4); });
    } else if(c.roupa===13){ // bailarina: collant + tutu
      var tutu=shade(outfit,0.42), trim13=shade(outfit,-0.14);
      s+='<path d="M74 124 Q74 120 80 120 L120 120 Q126 120 126 124 L124 176 Q112 184 100 184 Q88 184 76 176 Z" fill="'+outfit+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M84 122 Q100 132 116 122" fill="none" stroke="'+INK+'" stroke-width="3"/>';
      s+='<path d="M58 178 Q100 158 142 178 Q128 200 100 200 Q72 200 58 178 Z" fill="'+tutu+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      s+='<path d="M64 184 Q100 168 136 184" fill="none" stroke="'+trim13+'" stroke-width="2.5" opacity=".7"/>';
      s+='<path d="M72 192 Q100 180 128 192" fill="none" stroke="'+trim13+'" stroke-width="2.5" opacity=".6"/>';
      s+=heart(100,150,0.9,tutu);
    } else if(c.roupa===14){ // karatê (karategi): jaqueta leve + faixa colorida
      var gi='#fdfdfb', giSh='#e3e0d6', belt=outfit;
      s+='<path d="M62 130 Q62 122 74 122 L126 122 Q138 122 138 130 L138 208 Q138 214 130 214 L70 214 Q62 214 62 208 Z" fill="'+gi+'" stroke="'+INK+'" stroke-width="4"/>';
      // colarinho em V cruzado
      s+='<path d="M78 124 L100 162 L122 124" fill="none" stroke="'+giSh+'" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
      s+='<path d="M82 124 L100 158 L118 124" fill="none" stroke="'+gi+'" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>';
      s+='<path d="M100 158 L110 184" stroke="'+giSh+'" stroke-width="2.5" opacity=".75"/>';
      s+='<path d="M72 150 L74 186" fill="none" stroke="'+giSh+'" stroke-width="2" opacity=".6"/>';
      s+='<path d="M128 150 L126 186" fill="none" stroke="'+giSh+'" stroke-width="2" opacity=".6"/>';
      // faixa
      s+='<rect x="62" y="182" width="76" height="15" rx="3" fill="'+belt+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="92" y="180" width="16" height="19" rx="3" fill="'+belt+'" stroke="'+INK+'" stroke-width="3.5"/>';
      s+='<path d="M96 198 L92 213 M104 198 L108 213" stroke="'+belt+'" stroke-width="6" stroke-linecap="round"/>';
      s+='<path d="M96 198 L92 213 M104 198 L108 213" stroke="'+INK+'" stroke-width="1.2" opacity=".4"/>';
    } else if(c.roupa===15){ // judô (judogi): gola reforçada grossa + faixa larga
      var gi2='#fbfbf7', giSh2='#d6d2c6', belt2=outfit;
      s+='<path d="M60 130 Q60 121 74 121 L126 121 Q140 121 140 130 L140 210 Q140 216 132 216 L68 216 Q60 216 60 210 Z" fill="'+gi2+'" stroke="'+INK+'" stroke-width="4"/>';
      // lapela grossa reforçada
      s+='<path d="M78 122 L100 162 L122 122 L134 127 L108 196 L100 178 L92 196 L66 127 Z" fill="'+gi2+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      // pesponto da gola
      s+='<path d="M83 128 L100 158 L117 128" fill="none" stroke="'+giSh2+'" stroke-width="2" stroke-dasharray="3 3" opacity=".85"/>';
      s+='<path d="M90 132 L100 150 L110 132" fill="none" stroke="'+giSh2+'" stroke-width="1.6" stroke-dasharray="3 3" opacity=".6"/>';
      // dobras do tecido pesado
      s+='<path d="M70 152 L73 188" fill="none" stroke="'+giSh2+'" stroke-width="2" opacity=".55"/>';
      s+='<path d="M130 152 L127 188" fill="none" stroke="'+giSh2+'" stroke-width="2" opacity=".55"/>';
      // faixa larga
      s+='<rect x="60" y="186" width="80" height="18" rx="3" fill="'+belt2+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="91" y="184" width="18" height="22" rx="3" fill="'+belt2+'" stroke="'+INK+'" stroke-width="3.5"/>';
      s+='<path d="M95 204 L90 216 M105 204 L110 216" stroke="'+belt2+'" stroke-width="7" stroke-linecap="round"/>';
      s+='<path d="M95 204 L90 216 M105 204 L110 216" stroke="'+INK+'" stroke-width="1.2" opacity=".35"/>';
    }

    // ---- head ----
    s+='<circle cx="100" cy="80" r="52" fill="'+skin+'" stroke="'+INK+'" stroke-width="4"/>';

    // ---- front hair ----
    if(urso){
      s+='<path d="M60 64 C72 56 128 56 140 64 C132 58 116 58 100 66 C84 58 68 58 60 64 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="3"/>';
    } else if(c.cabelo===3){ // curto - cobrindo a cabeça toda
      s+='<path d="M46 88 C42 50 64 26 100 26 C136 26 158 50 154 88 C150 72 130 62 100 62 C70 62 50 72 46 88 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    } else if(c.cabelo===4){ // franjinha lateral arrumadinha
      s+='<path d="M48 86 C46 44 74 30 100 30 C128 30 156 44 152 86 C150 66 138 60 128 62 C112 65 100 75 84 76 C70 77 58 74 52 70 C49 68 49 78 48 86 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
      s+='<path d="M126 60 C112 66 98 74 82 74" fill="none" stroke="'+INK+'" stroke-width="2.4" opacity=".45"/>';
      s+='<path d="M122 56 C108 62 94 70 78 70" fill="none" stroke="'+INK+'" stroke-width="2" opacity=".35"/>';
    } else if(c.cabelo===5){ // franja cacheada com topo de cachos
      var hiF=shade(hair,0.24);
      var fr=[[64,48],[84,32],[100,28],[116,32],[136,48],[146,66],[130,74],[114,66],[100,76],[86,66],[70,74],[54,66]];
      s+='<path d="'+scallop(fr,1,1.0)+'" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      [[60,58,7],[82,48,7],[100,46,7],[120,48,7],[140,58,7],[100,32,6]].forEach(function(p){ s+=coil(p[0],p[1],p[2],hiF); });
    } else if(c.cabelo===6){ // cacheado curto (menino) - capa cacheada cobrindo a cabeça
      var hiFm=shade(hair,0.24);
      var cap6=[[58,30],[78,18],[100,14],[122,18],[142,30],[154,48],[150,66],[134,72],[114,66],[100,72],[86,66],[66,72],[50,66],[46,48]];
      s+='<path d="'+scallop(cap6,1,1.0)+'" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      [[60,46,7],[80,34,7],[100,30,7],[120,34,7],[140,46,7],[72,22,6],[100,20,6],[128,22,6]].forEach(function(p){ s+=coil(p[0],p[1],p[2],hiFm); });
    } else if(c.cabelo===7){ // espetado / bagunçado (menino) - capa cheia
      var hiE=shade(hair,0.26);
      s+='<path d="M46 88 L48 36 L58 44 L64 20 L78 40 L88 16 L100 34 L112 16 L124 40 L134 22 L148 42 L154 38 L154 88 C150 72 130 62 100 62 C70 62 50 72 46 88 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      [[64,32,5],[88,28,5],[112,28,5],[136,34,5],[100,26,4.5]].forEach(function(p){ s+=coil(p[0],p[1],p[2],hiE); });
    } else { // bangs (longo/chiquinhas/coque)
      s+='<path d="M48 84 C48 44 76 32 100 32 C124 32 152 44 152 84 C148 64 130 58 116 66 C110 54 104 56 100 68 C96 56 90 54 84 66 C70 58 52 64 48 84 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
      if(c.cabelo===2){ // coque
        s+='<circle cx="100" cy="28" r="16" fill="'+hair+'" stroke="'+INK+'" stroke-width="4"/>';
        s+='<rect x="92" y="40" width="16" height="8" rx="4" fill="'+hair+'" stroke="'+INK+'" stroke-width="2.5"/>';
      }
    }

    // ---- face ----
    s+=eyes(c.olhos,ec);
    if(c.bochecha!==1){ // blush rosa (menos quando tem sardas)
      s+='<ellipse cx="62" cy="104" rx="9" ry="6" fill="#ff9eb1" opacity=".7"/>';
      s+='<ellipse cx="138" cy="104" rx="9" ry="6" fill="#ff9eb1" opacity=".7"/>';
    }
    // bochechas extras
    if(c.bochecha===1){ // sardas (bochechas + pertinho do nariz)
      [[56,103],[62,107],[68,103],[132,103],[138,107],[144,103],
       [91,104],[100,107],[109,104],[95,99],[105,99]].forEach(function(p){
        s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.7" fill="#c47a4f" opacity=".6"/>'; });
    } else if(c.bochecha===2){ // coração
      s+=heart(62,101,0.7,'#ff5d8f'); s+=heart(138,101,0.7,'#ff5d8f');
    }
    s+=mouth(c.boca);

    // ---- acessórios de cabeça (laço / óculos / coroa / orelhas / fone) ----
    if(c.touca===2){ // laço
      s+='<path d="M58 50 L44 40 L44 62 Z" fill="#ff5d8f" stroke="'+INK+'" stroke-width="3"/>';
      s+='<path d="M58 50 L72 40 L72 62 Z" fill="#ff5d8f" stroke="'+INK+'" stroke-width="3"/>';
      s+='<circle cx="58" cy="51" r="6" fill="#ff86ac" stroke="'+INK+'" stroke-width="3"/>';
    }
    if(c.touca===3){ // óculos
      s+='<circle cx="76" cy="92" r="16" fill="none" stroke="'+INK+'" stroke-width="3.5"/>';
      s+='<circle cx="124" cy="92" r="16" fill="none" stroke="'+INK+'" stroke-width="3.5"/>';
      s+='<path d="M92 92 H108" stroke="'+INK+'" stroke-width="3.5"/>';
    }
    if(c.touca===4){ // coroa
      s+='<path d="M74 46 L80 26 L90 39 L100 23 L110 39 L120 26 L126 46 Z" fill="#ffd23f" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
      s+='<circle cx="100" cy="34" r="2.8" fill="#ff5d8f"/><circle cx="86" cy="40" r="2.2" fill="#5fb0ff"/><circle cx="114" cy="40" r="2.2" fill="#5fb0ff"/>';
    }
    if(c.touca===5){ // orelhas de gato
      s+='<path d="M60 42 L70 14 L88 34 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>';
      s+='<path d="M67 33 L72 21 L80 32 Z" fill="#ff9eb1"/>';
      s+='<path d="M140 42 L130 14 L112 34 Z" fill="'+hair+'" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>';
      s+='<path d="M133 33 L128 21 L120 32 Z" fill="#ff9eb1"/>';
    }
    if(c.touca===6){ // fone azul em volta da cabeça
      s+='<path d="M47 64 A 55 55 0 0 1 153 64" fill="none" stroke="'+INK+'" stroke-width="16" stroke-linecap="round"/>';
      s+='<path d="M47 64 A 55 55 0 0 1 153 64" fill="none" stroke="#2f6fd0" stroke-width="12" stroke-linecap="round"/>';
      s+='<path d="M45 63 A 58 58 0 0 1 155 63" fill="none" stroke="#7fb0ff" stroke-width="4" stroke-linecap="round" opacity=".7"/>';
      s+='<rect x="34" y="74" width="28" height="44" rx="14" fill="#3b82d6" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="138" y="74" width="28" height="44" rx="14" fill="#3b82d6" stroke="'+INK+'" stroke-width="4"/>';
      s+='<rect x="42" y="84" width="12" height="24" rx="6" fill="#bfe3ff"/>';
      s+='<rect x="146" y="84" width="12" height="24" rx="6" fill="#bfe3ff"/>';
    }
    if(c.touca===7){ // gorro de lã com pompom
      s+='<path d="M52 64 Q54 24 100 24 Q146 24 148 64 Q120 50 100 50 Q80 50 52 64 Z" fill="#ff6b8a" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
      s+='<path d="M70 40 Q100 30 130 40" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>';
      s+='<rect x="50" y="58" width="100" height="13" rx="6.5" fill="#ff8aa3" stroke="'+INK+'" stroke-width="3.5"/>';
      [58,72,86,100,114,128,142].forEach(function(xx){ s+='<line x1="'+xx+'" y1="58" x2="'+xx+'" y2="71" stroke="'+INK+'" stroke-width="1" opacity=".35"/>'; });
      s+='<circle cx="100" cy="20" r="9" fill="#fff" stroke="'+INK+'" stroke-width="3"/>';
    }

    // ---- item na mãozinha (direita) ----
    if(c.item===1){ // balão
      s+='<path d="M158 162 Q150 174 144 180" fill="none" stroke="'+INK+'" stroke-width="2"/>';
      s+='<ellipse cx="158" cy="146" rx="14" ry="16" fill="#ff6b8a" stroke="'+INK+'" stroke-width="3"/>';
      s+='<path d="M154 160 L162 160 L158 165 Z" fill="#ff6b8a" stroke="'+INK+'" stroke-width="2"/>';
      s+='<ellipse cx="153" cy="140" rx="3.5" ry="5" fill="#fff" opacity=".5"/>';
    } else if(c.item===2){ // pirulito
      s+='<line x1="143" y1="180" x2="151" y2="156" stroke="#caa46a" stroke-width="3" stroke-linecap="round"/>';
      s+='<circle cx="152" cy="150" r="9" fill="#fff" stroke="'+INK+'" stroke-width="3"/>';
      s+='<path d="M148 150 a4 4 0 1 1 4 4" fill="none" stroke="#ff5d8f" stroke-width="2.6"/>';
    } else if(c.item===3){ // varinha de estrela
      s+='<line x1="143" y1="180" x2="156" y2="154" stroke="#caa46a" stroke-width="3" stroke-linecap="round"/>';
      s+=star(159,148,9,'#ffd23f',2.2);
    }

    s+='</g></svg>';
    return s;
  }

  function dogSVG(){
    var grey='#929aa6', greyD='#727b88', white='#ffffff', nose='#2a2336', eye='#5b9bd5', pink='#ff9eb1';
    var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';
    s+='<path d="M58 214 C28 212 20 182 42 170 C58 161 68 182 56 192 C72 184 84 200 70 212 C62 219 60 216 58 214 Z" fill="'+grey+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    s+='<path d="M50 198 C46 188 50 180 58 176" fill="none" stroke="'+white+'" stroke-width="3.5" stroke-linecap="round"/>';
    s+='<rect x="64" y="222" width="16" height="30" rx="7" fill="'+greyD+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="86" y="224" width="16" height="28" rx="7" fill="'+grey+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<ellipse cx="96" cy="206" rx="52" ry="30" fill="'+grey+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M58 214 Q96 242 140 210 Q120 228 96 228 Q74 228 58 214 Z" fill="'+white+'"/>';
    s+='<rect x="120" y="222" width="16" height="30" rx="7" fill="'+greyD+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="138" y="224" width="16" height="28" rx="7" fill="'+grey+'" stroke="'+INK+'" stroke-width="4"/>';
    [64,86,120,138].forEach(function(x){ s+='<rect x="'+x+'" y="244" width="16" height="9" rx="4" fill="'+white+'" stroke="'+INK+'" stroke-width="3"/>'; });
    s+='<circle cx="150" cy="180" r="32" fill="'+grey+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M130 158 L122 122 L152 150 Z" fill="'+grey+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    s+='<path d="M170 158 L182 126 L150 150 Z" fill="'+grey+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    s+='<path d="M132 150 L128 132 L146 148 Z" fill="'+pink+'"/>';
    s+='<path d="M168 150 L178 134 L154 148 Z" fill="'+pink+'"/>';
    s+='<path d="M140 166 Q150 154 160 166 Q166 190 150 204 Q134 190 140 166 Z" fill="'+white+'"/>';
    s+='<path d="M160 184 Q192 182 188 200 Q184 210 162 206 Q152 196 160 184 Z" fill="'+white+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    s+='<ellipse cx="188" cy="192" rx="6" ry="5" fill="'+nose+'"/>';
    s+='<path d="M170 206 Q175 212 182 206" fill="none" stroke="'+INK+'" stroke-width="2.5" stroke-linecap="round"/>';
    s+='<circle cx="150" cy="176" r="6" fill="'+eye+'" stroke="'+INK+'" stroke-width="2"/>';
    s+='<circle cx="150" cy="176" r="2.6" fill="#2a2336"/>';
    s+='<circle cx="148" cy="174" r="1.4" fill="#fff"/>';
    s+='</svg>';
    return s;
  }

  function catSVG(){
    var c='#f0a64e', cd='#d98b33', w='#fff', eye='#7ec46a', pk='#ff9eb1';
    var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';
    var t='M56 212 C30 210 20 180 34 160 C42 148 56 152 52 165 C49 176 58 184 68 186';
    s+='<path d="'+t+'" fill="none" stroke="'+INK+'" stroke-width="15" stroke-linecap="round"/>';
    s+='<path d="'+t+'" fill="none" stroke="'+c+'" stroke-width="10" stroke-linecap="round"/>';
    s+='<rect x="64" y="222" width="16" height="30" rx="7" fill="'+cd+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="86" y="224" width="16" height="28" rx="7" fill="'+c+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<ellipse cx="96" cy="206" rx="50" ry="28" fill="'+c+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M60 214 Q96 238 138 210 Q118 226 96 226 Q74 226 60 214 Z" fill="'+w+'"/>';
    s+='<rect x="120" y="222" width="16" height="30" rx="7" fill="'+cd+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="138" y="224" width="16" height="28" rx="7" fill="'+c+'" stroke="'+INK+'" stroke-width="4"/>';
    [64,86,120,138].forEach(function(x){ s+='<rect x="'+x+'" y="244" width="16" height="9" rx="4" fill="'+w+'" stroke="'+INK+'" stroke-width="3"/>'; });
    s+='<circle cx="150" cy="182" r="30" fill="'+c+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M132 162 L126 128 L152 152 Z" fill="'+c+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    s+='<path d="M168 162 L176 130 L150 152 Z" fill="'+c+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    s+='<path d="M134 156 L130 137 L146 151 Z" fill="'+pk+'"/>';
    s+='<path d="M166 156 L173 139 L156 151 Z" fill="'+pk+'"/>';
    s+='<ellipse cx="161" cy="191" rx="14" ry="11" fill="'+w+'"/>';
    s+='<path d="M166 185 L174 185 L170 190 Z" fill="'+pk+'" stroke="'+INK+'" stroke-width="1.4" stroke-linejoin="round"/>';
    s+='<path d="M170 190 Q170 195 166 195 M170 190 Q170 195 174 195" fill="none" stroke="'+INK+'" stroke-width="1.7"/>';
    s+='<path d="M175 189 L191 186 M175 192 L191 193" stroke="'+INK+'" stroke-width="1.3" opacity=".55"/>';
    s+='<circle cx="150" cy="178" r="6.5" fill="'+eye+'" stroke="'+INK+'" stroke-width="2"/>';
    s+='<ellipse cx="150" cy="178" rx="1.8" ry="4.5" fill="#2a2336"/>';
    s+='<path d="M150 154 l4 8 M159 158 l3 7" stroke="'+cd+'" stroke-width="2.4" stroke-linecap="round"/>';
    s+='</svg>'; return s;
  }

  function rabbitSVG(){
    var b='#efe9e4', bd='#d8d0c8', w='#fff', pk='#ff9eb1';
    var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';
    s+='<circle cx="54" cy="214" r="12" fill="'+w+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="70" y="226" width="14" height="22" rx="6" fill="'+bd+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<ellipse cx="80" cy="248" rx="17" ry="8" fill="'+b+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<ellipse cx="102" cy="208" rx="46" ry="30" fill="'+b+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M66 216 Q102 238 142 212 Q122 228 102 228 Q80 228 66 216 Z" fill="'+w+'"/>';
    s+='<rect x="128" y="226" width="13" height="26" rx="6" fill="'+bd+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="144" y="228" width="13" height="24" rx="6" fill="'+b+'" stroke="'+INK+'" stroke-width="4"/>';
    [128,144].forEach(function(x){ s+='<rect x="'+x+'" y="244" width="13" height="9" rx="4" fill="'+w+'" stroke="'+INK+'" stroke-width="3"/>'; });
    s+='<g transform="rotate(-10 144 140)"><ellipse cx="144" cy="138" rx="8" ry="27" fill="'+b+'" stroke="'+INK+'" stroke-width="4"/><ellipse cx="144" cy="140" rx="3.4" ry="18" fill="'+pk+'"/></g>';
    s+='<g transform="rotate(8 162 138)"><ellipse cx="162" cy="136" rx="8" ry="27" fill="'+b+'" stroke="'+INK+'" stroke-width="4"/><ellipse cx="162" cy="138" rx="3.4" ry="18" fill="'+pk+'"/></g>';
    s+='<circle cx="152" cy="186" r="28" fill="'+b+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<ellipse cx="162" cy="194" rx="12" ry="9" fill="'+w+'"/>';
    s+='<ellipse cx="172" cy="190" rx="3" ry="2.4" fill="'+pk+'"/>';
    s+='<path d="M172 192 L172 196 M172 196 Q168 198 166 196 M172 196 Q176 198 178 196" stroke="'+INK+'" stroke-width="1.6" fill="none"/>';
    s+='<rect x="169" y="196" width="6" height="4.5" rx="1" fill="'+w+'" stroke="'+INK+'" stroke-width="1"/>';
    s+='<circle cx="150" cy="182" r="5.5" fill="#2a2336"/><circle cx="148" cy="180" r="1.6" fill="#fff"/>';
    s+='</svg>'; return s;
  }

  function patoSVG(){
    var y='#ffd23f', yd='#f0b81f', or='#ff9f43', orD='#e07d1f', w='#fff';
    var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';
    // pernas/pés laranja
    s+='<rect x="84" y="224" width="9" height="22" fill="'+or+'" stroke="'+INK+'" stroke-width="3"/>';
    s+='<rect x="110" y="224" width="9" height="22" fill="'+or+'" stroke="'+INK+'" stroke-width="3"/>';
    s+='<path d="M76 250 L101 250 L92 240 L84 240 Z" fill="'+or+'" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
    s+='<path d="M102 250 L127 250 L118 240 L110 240 Z" fill="'+or+'" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
    // corpo
    s+='<ellipse cx="96" cy="204" rx="52" ry="34" fill="'+y+'" stroke="'+INK+'" stroke-width="4"/>';
    // rabinho levantado
    s+='<path d="M48 196 Q26 184 32 200 Q40 210 56 206 Z" fill="'+y+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
    // asa
    s+='<path d="M84 196 Q120 188 132 206 Q116 220 92 216 Q80 208 84 196 Z" fill="'+yd+'" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>';
    // pescoço/cabeça
    s+='<circle cx="150" cy="170" r="32" fill="'+y+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M138 150 Q150 138 158 152" fill="none" stroke="'+yd+'" stroke-width="3" stroke-linecap="round"/>';
    // bico
    s+='<path d="M176 168 Q200 166 200 174 Q200 182 176 180 Z" fill="'+or+'" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>';
    s+='<path d="M178 175 L198 174" stroke="'+orD+'" stroke-width="2" stroke-linecap="round"/>';
    // bochecha + olho
    s+='<ellipse cx="146" cy="180" rx="7" ry="5" fill="#ff9eb1" opacity=".6"/>';
    s+='<circle cx="152" cy="164" r="6" fill="#2a2336"/><circle cx="150" cy="162" r="1.8" fill="#fff"/>';
    s+='</svg>'; return s;
  }
  function ratoSVG(){
    var g='#b7bcc6', gd='#969cab', w='#fff', pk='#ff9eb1', nose='#ff6b8a';
    var s='<svg viewBox="0 0 200 282" xmlns="http://www.w3.org/2000/svg">';
    // rabo comprido encaracolado
    s+='<path d="M52 214 C20 214 18 178 42 178 C58 178 56 198 46 198" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>';
    s+='<path d="M52 214 C20 214 18 178 42 178 C58 178 56 198 46 198" fill="none" stroke="'+pk+'" stroke-width="6.5" stroke-linecap="round"/>';
    // pernas
    s+='<rect x="78" y="222" width="14" height="28" rx="6" fill="'+gd+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<rect x="120" y="222" width="14" height="28" rx="6" fill="'+g+'" stroke="'+INK+'" stroke-width="4"/>';
    [78,120].forEach(function(x){ s+='<rect x="'+x+'" y="244" width="14" height="8" rx="4" fill="'+w+'" stroke="'+INK+'" stroke-width="3"/>'; });
    // corpo
    s+='<ellipse cx="100" cy="204" rx="50" ry="30" fill="'+g+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<path d="M64 214 Q100 236 140 210 Q120 226 100 226 Q78 226 64 214 Z" fill="'+w+'"/>';
    // orelhas grandes
    s+='<circle cx="132" cy="150" r="22" fill="'+g+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<circle cx="132" cy="150" r="12" fill="'+pk+'"/>';
    s+='<circle cx="176" cy="156" r="19" fill="'+g+'" stroke="'+INK+'" stroke-width="4"/>';
    s+='<circle cx="176" cy="156" r="10" fill="'+pk+'"/>';
    // cabeça
    s+='<circle cx="152" cy="184" r="29" fill="'+g+'" stroke="'+INK+'" stroke-width="4"/>';
    // focinho
    s+='<ellipse cx="166" cy="196" rx="15" ry="12" fill="'+w+'"/>';
    s+='<circle cx="180" cy="196" r="4" fill="'+nose+'" stroke="'+INK+'" stroke-width="1.5"/>';
    // bigodes
    s+='<path d="M180 198 L196 200 M180 200 L196 206 M180 196 L196 192" stroke="'+INK+'" stroke-width="1.3" opacity=".6"/>';
    // bochecha + olho
    s+='<ellipse cx="146" cy="190" rx="6" ry="4.5" fill="#ff9eb1" opacity=".6"/>';
    s+='<circle cx="150" cy="180" r="6" fill="#2a2336"/><circle cx="148" cy="178" r="1.8" fill="#fff"/>';
    s+='</svg>'; return s;
  }


/* ===== estado + registro de salas ===== */
var saved=[], petType='husky';
var mode='solo', currentPlace='', scene, raf=null, lastT=0;
var figs=[], roster=[], STATIONS=[];
var GROUND=20, SPEED=155, JUMP=325, GRAV=1150, FIGW=96, WALKSP=132;
var myHold={left:false,right:false};
var sendAcc=0;
var myChar=0, oppCfg=null, oppName='Amigo', myNum=0;
var ROOMS={}, PLACE_LABEL={}, PLACE_ORDER=[], ROOMDEF={};
function registerRoom(id,def){ ROOMS[id]=def.bg; PLACE_LABEL[id]=def.label||id; ROOMDEF[id]=def; if(PLACE_ORDER.indexOf(id)<0) PLACE_ORDER.push(id); }
/* frases + bichinhos (compartilhados) */
var PHRASES=['Oi! 👋','Hihi!','Vamos brincar!','Pula comigo!','Que legal!','❤️','Yay!','Eba!'];
var PETS={husky:{nome:'Cachorro 🐶',svg:dogSVG,frases:['Au au! 🐾','Wuf!','Rrruf!','🐾']},
  gato:{nome:'Gato 🐱',svg:catSVG,frases:['Miau! 🐾','Prrr...','🐾','Miau miau']},
  coelho:{nome:'Coelho 🐰',svg:rabbitSVG,frases:['Hop hop! 🥕','Plip!','🐾','Nhac']},
  pato:{nome:'Pato 🦆',svg:patoSVG,frases:['Quá quá! 🦆','Quac!','Pra piscina!','🦆']},
  rato:{nome:'Rato 🐭',svg:ratoSVG,frases:['Squik! 🧀','Cadê o queijo?','Nhac nhac','🐭']}};
function $(id){return document.getElementById(id);}
function show(id){['menu','placepick','online','play'].forEach(function(s){$(s).hidden=(s!==id);});}
function sceneW(){return scene&&scene.clientWidth?scene.clientWidth:488;}
function sceneOx(){return (sceneW()-520)/2;}
function loadSave(){ try{var raw=localStorage.getItem('kwaii_save_v1'); if(raw){var d=JSON.parse(raw); if(d&&Array.isArray(d.casa))saved=d.casa; if(d&&d.pet)petType=d.pet;}}catch(e){} }
function shortName(n){n=(n||'').split(' ')[0];return n.length>9?n.slice(0,9):n;}

/* ===== menu ===== */
function initMenu(){
  loadSave();
  if(!saved.length){ $('noChars').hidden=false; $('modeSolo').style.display='none'; $('modeDuo').style.display='none'; }
  $('modeSolo').onclick=function(){ buildPlaces(); show('placepick'); };
  $('modeDuo').onclick=function(){ openOnline(); };
  $('ppBack').onclick=function(){ show('menu'); };
  $('onBack').onclick=function(){ leaveAll(); show('menu'); };
  $('backBtn').onclick=function(){ stopLoop(); if(mode==='online')leaveAll(); mode='solo'; show('menu'); };
  $('swapBtn').onclick=function(){ if(!PLACE_ORDER.length)return; var i=(PLACE_ORDER.indexOf(currentPlace)+1)%PLACE_ORDER.length; applyPlace(PLACE_ORDER[i],true); };
  $('scene').addEventListener('click', onSceneTap);
}
function buildPlaces(){
  var pc=$('places'); pc.innerHTML='';
  if(!PLACE_ORDER.length){
    pc.innerHTML='<div style="grid-column:1/-1;max-width:340px;margin:0 auto;padding:16px;'
      +'border:3px solid var(--ink);border-radius:18px;background:#fff;font-family:\'Baloo 2\';font-weight:700;color:#6b4f8a;text-align:center;line-height:1.4;">'
      +'\uD83D\uDE45 Ops! Nenhum lugar carregou.<br><span style="font-weight:600;font-size:14px;">Confira se os arquivos <b>casa.js</b>, <b>escola.js</b>, <b>quintal.js</b> e <b>pracinha.js</b> estao na <b>mesma pasta</b> do mundo.html.</span></div>';
    return;
  }
  PLACE_ORDER.forEach(function(rid){
    var b=document.createElement('div'); b.className='place';
    var p=(PLACE_LABEL[rid]||rid).split(' ');
    b.innerHTML='<span class="em">'+p[0]+'</span><span class="nm">'+p.slice(1).join(' ')+'</span>';
    b.onclick=function(){ startSolo(rid); };
    pc.appendChild(b);
  });
  // Cidade Nova — fica na lista junto com os outros lugares (abre a cidade)
  var cb=document.createElement('div'); cb.className='place';
  cb.innerHTML='<span class="em">🏙️</span><span class="nm">Cidade Nova</span>';
  cb.onclick=function(){ location.href='cidade.html'; };
  pc.appendChild(cb);
}
function startSolo(rid){
  mode='solo'; currentPlace=rid; show('play');
  scene=$('scene'); $('controls').hidden=true;
  roster = saved.map(function(c,i){ return {num:i+1, cfg:c.cfg, name:c.name||('Amiguinho '+(i+1)), kind:'wander'}; });
  buildScene(rid); startLoop();
}
function applyPlace(rid,broadcast){ buildScene(rid); if(broadcast&&mode==='online')sendEvent({e:'place',rid:rid}); }


/* ===== online / sala / WebRTC ===== */
function openOnline(){
  myChar=0; drawOnPrev(); $('onNick').value='';
  $('onChoose').hidden=false; $('onWaiting').hidden=true; $('lbStatus').textContent='';
  $('onPrev-').onclick=function(){ myChar=(myChar-1+saved.length)%saved.length; drawOnPrev(); };
  $('onPrev+').onclick=function(){ myChar=(myChar+1)%saved.length; drawOnPrev(); };
  $('createBtn').onclick=createRoom;
  $('joinBtn').onclick=joinRoom;
  show('online');
}
function drawOnPrev(){ $('onPrev').innerHTML=charSVG(Object.assign({},saved[myChar].cfg,{fundo:0})); $('onName').textContent=saved[myChar].name||('Amiguinho '+(myChar+1)); }

/* ===== sala (PHP) — mesmo esquema do ping-pong ===== */
var room={code:'',num:0}, lobbyTimer=null;
function apiCall(acao,data){data=data||{};data.acao=acao;
  var body=Object.keys(data).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(data[k]);}).join('&');
  return fetch('sala.php',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}).then(function(r){return r.json();});}
function erroMsg(r){var e=r&&r.erro;if(e==='nao_existe')return'Sala não encontrada 🔎';if(e==='cheia')return'Essa sala já está cheia 🙃';return'Não deu certo, tenta de novo 😕';}
function createRoom(){
  var nm=$('onNick').value.trim()||(saved[myChar].name||'Jogador 1'); $('lbStatus').textContent='Criando sala...';
  apiCall('criar',{name:nm,char:JSON.stringify(saved[myChar].cfg)}).then(function(r){
    if(!r||!r.ok){$('lbStatus').textContent='Não consegui criar a sala 😕';return;}
    room={code:r.code,num:1}; myNum=1; $('onChoose').hidden=true; $('onWaiting').hidden=false; $('codeBig').textContent=r.code;
    lobbyTimer=setInterval(checkStart,1400);
  }).catch(function(){$('lbStatus').textContent='Sem conexão com o servidor 😕';});
}
function checkStart(){ apiCall('estado',{code:room.code}).then(function(r){
  if(!r||!r.ok)return; if(r.sala.jogadores['2'].entrou){ clearInterval(lobbyTimer);lobbyTimer=null;
    var o=r.sala.jogadores['2']; oppName=o.nome||'Amigo'; oppCfg=o.char||saved[myChar].cfg; connect(true); }
}).catch(function(){}); }
function joinRoom(){
  var code=$('joinCode').value.trim(); if(!code){$('lbStatus').textContent='Digite o código 🙂';return;}
  var nm=$('onNick').value.trim()||(saved[myChar].name||'Jogador 2'); $('lbStatus').textContent='Entrando...';
  apiCall('entrar',{code:code,name:nm,char:JSON.stringify(saved[myChar].cfg)}).then(function(r){
    if(!r||!r.ok){$('lbStatus').textContent=erroMsg(r);return;}
    room={code:r.code,num:2}; myNum=2; var o=r.sala.jogadores['1']; oppName=o.nome||'Amigo'; oppCfg=o.char||saved[myChar].cfg; connect(false);
  }).catch(function(){$('lbStatus').textContent='Sem conexão com o servidor 😕';});
}
function leaveAll(){ if(lobbyTimer){clearInterval(lobbyTimer);lobbyTimer=null;} stopSignalPolling(); rtcClose(); stopLoop(); }

/* ===== WebRTC (igual ao ping-pong) ===== */
var pc=null,dc=null,sigTimer=null,connected=false,remoteReady=false,pendingIce=[],connTimeout=null;
var STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
function showConn(msg,fail){$('conn').classList.add('show');$('connMsg').textContent=msg;$('connEmoji').textContent=fail?'😕':'📡';
  $('connSpin').style.display=fail?'none':'block';$('connBack').style.display=fail?'inline-block':'none';}
function hideConn(){$('conn').classList.remove('show');}
$('connBack')&&($('connBack').onclick=function(){hideConn();leaveAll();show('online');openOnline();});
function connect(host){showConn('Conectando os celulares...',false);connected=false;remoteReady=false;pendingIce=[];
  pc=new RTCPeerConnection({iceServers:STUN});
  pc.onicecandidate=function(e){if(e.candidate)sendSignal({t:'ice',c:e.candidate});};
  pc.onconnectionstatechange=function(){if(pc.connectionState==='failed')onConnFail();};
  if(host){dc=pc.createDataChannel('mundo',{ordered:false,maxRetransmits:0});setupDC();
    pc.createOffer().then(function(o){return pc.setLocalDescription(o);}).then(function(){sendSignal({t:'offer',sdp:pc.localDescription});}).catch(function(){});
  }else{pc.ondatachannel=function(e){dc=e.channel;setupDC();};}
  startSignalPolling();connTimeout=setTimeout(function(){if(!connected)onConnFail();},22000);window._host=host;}
function setupDC(){dc.onopen=function(){connected=true;clearTimeout(connTimeout);stopSignalPolling();hideConn();beginOnline();};
  dc.onmessage=function(e){try{onData(JSON.parse(e.data));}catch(err){}};
  dc.onclose=function(){if(mode==='online'){showConn('O amigo saiu 😕',true);}};}
function sendSignal(o){apiCall('sinal',{code:room.code,num:room.num,data:JSON.stringify(o)}).catch(function(){});}
function startSignalPolling(){if(sigTimer)clearInterval(sigTimer);sigTimer=setInterval(function(){
  apiCall('sinais',{code:room.code,num:room.num}).then(function(r){if(r&&r.ok&&r.sinais)r.sinais.forEach(handleSignal);}).catch(function(){});},700);}
function stopSignalPolling(){if(sigTimer){clearInterval(sigTimer);sigTimer=null;}}
function flushIce(){remoteReady=true;pendingIce.forEach(function(c){pc.addIceCandidate(new RTCIceCandidate(c)).catch(function(){});});pendingIce=[];}
function handleSignal(m){var s;try{s=JSON.parse(m.data);}catch(e){return;}
  if(s.t==='offer'){pc.setRemoteDescription(new RTCSessionDescription(s.sdp)).then(function(){flushIce();return pc.createAnswer();})
    .then(function(a){return pc.setLocalDescription(a);}).then(function(){sendSignal({t:'answer',sdp:pc.localDescription});}).catch(function(){});}
  else if(s.t==='answer'){pc.setRemoteDescription(new RTCSessionDescription(s.sdp)).then(flushIce).catch(function(){});}
  else if(s.t==='ice'){if(remoteReady)pc.addIceCandidate(new RTCIceCandidate(s.c)).catch(function(){});else pendingIce.push(s.c);}}
function onConnFail(){clearTimeout(connTimeout);stopSignalPolling();rtcClose();showConn('Não consegui conectar 😕 Tentem no mesmo wi-fi.',true);}
function rtcClose(){try{if(dc)dc.close();}catch(e){}try{if(pc)pc.close();}catch(e){}dc=null;pc=null;connected=false;}

/* ===== começar partida online ===== */
function beginOnline(){
  mode='online'; show('play'); scene=$('scene');
  var hostCfg = (myNum===1)?saved[myChar].cfg:oppCfg;
  var guestCfg= (myNum===2)?saved[myChar].cfg:oppCfg;
  var hostNm  = (myNum===1)?(saved[myChar].name):(oppName);
  var guestNm = (myNum===2)?(saved[myChar].name):(oppName);
  roster=[{num:1,cfg:hostCfg,name:hostNm||'J1',kind:(myNum===1?'me':'net')},
          {num:2,cfg:guestCfg,name:guestNm||'J2',kind:(myNum===2?'me':'net')}];
  currentPlace=(PLACE_ORDER[0]||'casa');
  buildScene(currentPlace);
  buildPad();
  startLoop();
  if(window._host) sendEvent({e:'place',rid:currentPlace});
}


/* ===== cena ===== */
function buildScene(rid){
  currentPlace=rid; var def=ROOMDEF[rid]||{};
  scene.innerHTML=def.bg||''; $('placeTag').textContent=PLACE_LABEL[rid]||'';
  var W=sceneW(); figs=[]; STATIONS=[];
  roster.forEach(function(r,i){ spawnFig(r,i,roster.length,W); });
  if(def.pet){ spawnPet(W); addPetPicker(); if(mode==='online'&&window._host) sendEvent({e:'pet',t:petType}); }
  if(typeof def.enter==='function') def.enter();
  STATIONS=(def.stations||[]).slice();
  buildStationLayer(); setHint(def);
}
function setHint(def){
  var t = (mode==='online')
    ? 'Os bonecos passeiam sozinhos 🌟 Toque num brinquedo pra brincar — aparece nos dois celulares! (◀ ▶ e PULA também funcionam)'
    : ('✋ Arraste os bonecos com o dedo pra mover! ' + (def.hint||''));
  $('playHint').textContent=t;
}
function spawnFig(r,i,n,W){
  var d=document.createElement('div'); var cls='figure';
  if(mode==='online') cls+=(r.num===1?' p1':' p2'); else cls+=' npc';
  d.className=cls;
  d.innerHTML='<div class="flip"></div><div class="ptag"></div><div class="bub"></div>';
  d.querySelector('.flip').innerHTML=charSVG(Object.assign({},r.cfg,{fundo:0}));
  var tagtxt = mode==='online' ? (r.num+' '+shortName(r.name)) : shortName(r.name);
  d.querySelector('.ptag').textContent=tagtxt;
  scene.appendChild(d);
  var f={num:r.num,cfg:r.cfg,name:r.name,kind:r.kind,el:d,flip:d.querySelector('.flip'),bub:d.querySelector('.bub'),
    facing:1,vy:0,jumpY:0,onGround:true,busy:false,bottomCur:GROUND,
    target:0,wait:0,nextHop:0,hopUntil:0,phrases:r.phrases||PHRASES,
    netX:0,netBottom:GROUND,netFacing:1};
  if(mode==='online'){ f.x=(r.num===1?0.30:0.62)*W; f.netX=f.x;
    f.target=pickT(W); f.wait=performance.now()+500+Math.random()*1500;
    f.nextHop=performance.now()+1500+Math.random()*3000; f.speed=42+Math.random()*22; }
  else { f.x=(0.15+0.7*(n>1?i/(n-1):0.4))*W; f.target=pickT(W); f.wait=performance.now()+500+Math.random()*1500; f.nextHop=performance.now()+1500+Math.random()*3000; f.speed=42+Math.random()*22; }
  f.bottomCur=GROUND;
  figs.push(f); attachTap(f);
  place(f,0);
}
function spawnPet(W){
  var info=PETS[petType]||PETS.husky;
  var d=document.createElement('div'); d.className='figure npc';
  d.innerHTML='<div class="flip"></div><div class="ptag"></div><div class="bub"></div>';
  d.querySelector('.flip').innerHTML=info.svg();
  d.querySelector('.ptag').textContent=info.nome;
  scene.appendChild(d);
  var f={num:99,kind:'wander',el:d,flip:d.querySelector('.flip'),bub:d.querySelector('.bub'),
    facing:1,jumpY:0,busy:false,bottomCur:GROUND,x:0.5*W,target:pickT(W),
    wait:performance.now()+800,nextHop:performance.now()+2000,hopUntil:0,phrases:info.frases,speed:48+Math.random()*20,isPet:true};
  figs.push(f); attachTap(f); place(f,0);
}
function pickT(W){ return 12+Math.random()*Math.max(W-120,40); }
function attachTap(f){
  // toque rapido = fala / arrastar com o dedo = mover o boneco
  var rect=null, grabDX=0, grabDY=0, figH=0, downX=0, downY=0, active=false;
  f.el.style.touchAction='none';
  f.el.addEventListener('pointerdown',function(ev){
    if(f.busy) return;
    ev.stopPropagation();
    active=true; f.dragging=false;
    downX=ev.clientX; downY=ev.clientY;
    rect=scene.getBoundingClientRect();
    figH=f.el.offsetHeight||120;
    var curBottom=parseFloat(f.el.style.bottom)||GROUND;
    grabDX=ev.clientX-(rect.left+f.x);
    grabDY=ev.clientY-(rect.bottom-curBottom-figH);
    try{ f.el.setPointerCapture(ev.pointerId); }catch(e){}
  });
  f.el.addEventListener('pointermove',function(ev){
    if(!active||f.busy) return;
    var dx=ev.clientX-downX, dy=ev.clientY-downY;
    if(!f.dragging){
      if(Math.abs(dx)<6&&Math.abs(dy)<6) return;
      f.dragging=true; f.walking=false; f.el.style.transition=''; f.el.style.zIndex=30;
    }
    ev.preventDefault();
    var W=sceneW();
    var nx=ev.clientX-rect.left-grabDX; nx=Math.max(0,Math.min(nx,W-FIGW));
    var nb=rect.bottom-(ev.clientY-grabDY)-figH; nb=Math.max(GROUND,Math.min(nb,rect.height-figH+30));
    f.x=nx;
    if(dx<-1)f.facing=-1; else if(dx>1)f.facing=1;
    f.el.style.left=nx+'px'; f.el.style.bottom=nb+'px';
    f.flip.style.transform=f.facing<0?'scaleX(-1)':'none';
  });
  function endDrag(ev){
    if(!active) return; active=false;
    try{ f.el.releasePointerCapture(ev.pointerId); }catch(e){}
    if(f.dragging){
      f.dragging=false; f.el.style.zIndex='';
      f.el.style.transition='bottom .22s ease-in'; f.el.style.bottom=GROUND+'px';
      setTimeout(function(){ f.el.style.transition=''; },240);
      f.bottomCur=GROUND; f.jumpY=0; f.vy=0; f.onGround=true;
      var now=performance.now(); f.target=f.x; f.wait=now+900; f._mUntil=now+900;
      sayRandom(f);
    } else if(!f.busy){
      sayRandom(f);
    }
  }
  f.el.addEventListener('pointerup',endDrag);
  f.el.addEventListener('pointercancel',endDrag);
  f.el.addEventListener('click',function(ev){ ev.stopPropagation(); });
}
function sayRandom(f){ var a=f.phrases||PHRASES; bolha(f,a[Math.floor(Math.random()*a.length)]); }
function place(f,extra){
  f.el.style.left=f.x+'px';
  f.el.style.bottom=(GROUND+(f.jumpY||0)+(extra||0))+'px';
  f.flip.style.transform = f.facing<0?'scaleX(-1)':'none';
}

/* ===== bichinho ===== */
function findPet(){ for(var i=0;i<figs.length;i++) if(figs[i].isPet)return figs[i]; return null; }
function savePet(type){ try{ var raw=localStorage.getItem('kwaii_save_v1'); var d=raw?JSON.parse(raw):{}; d.pet=type; localStorage.setItem('kwaii_save_v1',JSON.stringify(d)); }catch(e){} }
function setPet(type,broadcast){ if(!PETS[type])return; petType=type; savePet(type);
  var info=PETS[type], f=findPet();
  if(f){ f.flip.innerHTML=info.svg(); var tg=f.el.querySelector('.ptag'); if(tg)tg.textContent=info.nome; f.phrases=info.frases; bolha(f,info.frases[0]); }
  else if(currentPlace==='room3'){ spawnPet(sceneW()); }
  var bar=scene.querySelector('.petbar'); if(bar){ [].forEach.call(bar.querySelectorAll('.petbtn'),function(b){ b.classList.toggle('sel',b.getAttribute('data-pet')===type); }); }
  if(broadcast&&mode==='online') sendEvent({e:'pet',t:type}); }
function addPetPicker(){ var old=scene.querySelector('.petbar'); if(old)old.remove();
  var bar=document.createElement('div'); bar.className='petbar';
  var list=[['husky','\uD83D\uDC36'],['gato','\uD83D\uDC31'],['coelho','\uD83D\uDC30'],['pato','\uD83E\uDD86'],['rato','\uD83D\uDC2D']];
  bar.innerHTML=list.map(function(p){ return '<button class="petbtn'+(p[0]===petType?' sel':'')+'" data-pet="'+p[0]+'">'+p[1]+'</button>'; }).join('');
  scene.appendChild(bar);
  [].forEach.call(bar.querySelectorAll('.petbtn'),function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); setPet(b.getAttribute('data-pet'),true); }); });
}

/* ===== loop ===== */
function startLoop(){ if(raf)cancelAnimationFrame(raf); lastT=performance.now(); raf=requestAnimationFrame(loop); }
function stopLoop(){ if(raf)cancelAnimationFrame(raf); raf=null; }
function loop(t){
  var dt=Math.min((t-lastT)/1000,.05); lastT=t; var W=sceneW();
  for(var i=0;i<figs.length;i++){ var f=figs[i];
    if(f.busy) continue;
    if(f.dragging) continue;
    if(f.walking){ stepWalk(f,dt,W); continue; }
    if(f.kind==='me') stepMe(f,dt,W);
    else if(f.kind==='net') stepNet(f,dt);
    else stepWander(f,dt,W,t);
  }
  if(mode==='online'){ netSend(dt); var me=meFig(); if(me) proximityCheck(me); }
  else stationLifecycle();
  raf=requestAnimationFrame(loop);
}
function stepWalk(f,dt,W){
  var dir=f.goX>f.x?1:-1; f.facing=dir;
  f.x+=dir*(f.walkSpeed||WALKSP)*dt;
  if((dir>0&&f.x>=f.goX)||(dir<0&&f.x<=f.goX)){
    f.x=Math.max(0,Math.min(f.goX,W-FIGW)); f.walking=false; place(f,0);
    var cb=f.onArrive; f.onArrive=null; if(cb)cb(f); return;
  }
  place(f,0);
}
function stepMe(f,dt,W){
  var t=performance.now(); var s=0; if(myHold.left)s-=1; if(myHold.right)s+=1;
  var extra=0;
  if(s){ // empurrãozinho manual (pausa o passeio um pouquinho)
    f.x+=s*SPEED*dt; f.facing=s; f._mUntil=t+700; f.target=f.x; f.wait=t+500+Math.random()*1500;
  } else if(t>(f._mUntil||0)){ // passeia sozinho
    extra=wanderStep(f,dt,W,t);
  }
  if(f.x<0)f.x=0; if(f.x>W-FIGW)f.x=W-FIGW;
  if(!f.onGround){ f.jumpY+=f.vy*dt; f.vy-=GRAV*dt; if(f.jumpY<=0){f.jumpY=0;f.vy=0;f.onGround=true;} }
  place(f,extra);
}
function stepNet(f,dt){
  var k=Math.min(1,dt*14);
  f.x += (f.netX-f.x)*k; f.bottomCur += (f.netBottom-f.bottomCur)*k; f.facing=f.netFacing;
  f.el.style.left=f.x+'px'; f.el.style.bottom=f.bottomCur+'px'; f.flip.style.transform=f.facing<0?'scaleX(-1)':'none';
}
function wanderStep(f,dt,W,t){   // anda em direcao ao alvo; devolve o "pulinho" vertical
  if(t>f.wait){
    if(Math.abs(f.x-f.target)<5){ f.target=pickT(W); f.wait=t+700+Math.random()*2600; }
    else { var dir=f.target>f.x?1:-1; f.x+=dir*(f.speed||48)*dt; f.facing=dir; }
  }
  var extra=0;
  if(t>f.nextHop){ f.hopUntil=t+440; f.nextHop=t+2500+Math.random()*4200; if(Math.random()<0.5)sayRandom(f); }
  if(t<f.hopUntil){ var pr=1-(f.hopUntil-t)/440; extra=Math.sin(pr*Math.PI)*16; }
  return extra;
}
function stepWander(f,dt,W,t){ place(f, wanderStep(f,dt,W,t)); }
function jumpMe(){ var f=meFig(); if(!f||f.busy)return; if(f.onGround){f.vy=JUMP;f.onGround=false;} }

/* ===== rede: posicoes + eventos ===== */
function netSend(dt){ if(!connected||!dc||dc.readyState!=='open')return; var f=meFig(); if(!f||f.busy)return;
  sendAcc+=dt; if(sendAcc<1/30)return; sendAcc=0;
  try{ dc.send(JSON.stringify({x:+f.x.toFixed(1),b:+(GROUND+(f.jumpY||0)).toFixed(1),f:f.facing})); }catch(e){}
}
function sendEvent(o){ if(!connected||!dc||dc.readyState!=='open')return; try{dc.send(JSON.stringify(o));}catch(e){} }
function onData(m){
  if(m.e==='place'){ if(m.rid&&m.rid!==currentPlace) applyPlace(m.rid,false); return; }
  if(m.e==='say'){ var f=figByNum(m.who); if(f)sayRandom(f); return; }
  if(m.e==='pet'){ setPet(m.t,false); return; }
  if(m.e==='st'){ var st=stById(m.sid); if(st) st.run(figByNum(m.who),m.p); return; }
  var opp=null; for(var i=0;i<figs.length;i++) if(figs[i].kind==='net'){opp=figs[i];break;}
  if(opp){ opp.netX=m.x; opp.netBottom=m.b; opp.netFacing=m.f; }
}


/* ===== controles (modo duplo) ===== */
/* ===== controles ===== */
function buildPad(){
  var c=$('controls'); c.hidden=false;
  var cls = myNum===1?'pad p1':'pad p2';
  c.innerHTML='<div class="'+cls+'"><span class="plab">Você ('+myNum+')</span>'+
    '<button class="btn" data-act="left">◀</button>'+
    '<button class="btn" data-act="right">▶</button>'+
    '<button class="btn jump" data-act="jump">PULA</button></div>';
  [].forEach.call(c.querySelectorAll('.btn'),function(btn){
    var act=btn.dataset.act;
    btn.addEventListener('pointerdown',function(e){ e.preventDefault();
      if(act==='jump'){ jumpMe(); btn.classList.add('on'); setTimeout(function(){btn.classList.remove('on');},120); return; }
      pmap[e.pointerId]={act:act,btn:btn}; myHold[act]=true; btn.classList.add('on');
    });
  });
}
var pmap={};
function releasePtr(e){ var m=pmap[e.pointerId]; if(m){ myHold[m.act]=false; m.btn.classList.remove('on'); delete pmap[e.pointerId]; } }
document.addEventListener('pointerup',releasePtr);

/* ===== helpers ===== */
function bolha(f,txt){ if(!f.bub)return; f.bub.textContent=txt; f.bub.classList.add('show'); clearTimeout(f._bt); f._bt=setTimeout(function(){f.bub.classList.remove('show');},1200); }
function nearestFree(svgX){ var ox=sceneOx(),tx=ox+svgX,best=null,bd=1e9; figs.forEach(function(f){ if(f.busy||f.isPet)return; var c=f.x+48,dd=Math.abs(c-tx); if(dd<bd){bd=dd;best=f;} }); return best; }
function tapActor(svgX){ return (mode==='online') ? meFig() : nearestFree(svgX); }
function endStunt(f,landing){ f.el.style.transition='';f.el.style.transform='';f.el.style.transformOrigin='';f.el.style.top='';f.el.style.zIndex='';
  f.el.style.bottom=GROUND+'px'; var W=sceneW(); f.x=Math.max(0,Math.min(landing,W-FIGW)); f.jumpY=0;f.vy=0;f.onGround=true;f.bottomCur=GROUND;f.busy=false; }
function meFig(){ for(var i=0;i<figs.length;i++) if(figs[i].kind==='me')return figs[i]; return null; }
function figByNum(n){ for(var i=0;i<figs.length;i++) if(figs[i].num===n)return figs[i]; return null; }

/* ===== ESTACOES: andar ate -> destacar -> acionar ===== */
function stById(id){ for(var i=0;i<STATIONS.length;i++) if(STATIONS[i].id===id) return STATIONS[i]; return null; }
function highlightStation(st,on){ if(st&&st._el) st._el.classList.toggle('station-hot',!!on); }
function goTo(fig,sceneXLeft,cb){ var W=sceneW(); fig.goX=Math.max(0,Math.min(sceneXLeft,W-FIGW)); fig.onArrive=cb||null; fig.walking=true; }
function triggerStation(st,fig,broadcast){
  var p=(typeof st.pick==='function')?st.pick():null;
  if(broadcast && mode==='online' && connected) sendEvent({e:'st',sid:st.id,who:fig?fig.num:0,p:p});
  st.run(fig,p);
}
function sendToStation(st,fig){
  if(!fig||fig.busy) return;
  if(st._char && (st._char.walking||st._char.busy)) return;
  st._char=fig; highlightStation(st,true);
  goTo(fig, sceneOx()+st.x-FIGW/2, function(f){ st._holdUntil=performance.now()+1100; triggerStation(st,f,mode==='online'); });
}
function buildStationLayer(){
  var old=scene.querySelector('.station-layer'); if(old)old.remove();
  [].forEach.call(scene.querySelectorAll('.tap-hint'),function(h){h.remove();});
  STATIONS.forEach(function(st){ st._el=st.el?scene.querySelector(st.el):null; st._char=null; st._cool=false; st._holdUntil=0; });
  STATIONS.forEach(function(st){ if(!st.hint)return;
    var h=document.createElement('div'); h.className='tap-hint'; h.setAttribute('data-sid',st.id); h.textContent='\uD83D\uDC46';
    h.style.left=(sceneOx()+st.hint.x-11)+'px'; h.style.top=(st.hint.y-11)+'px'; scene.appendChild(h);
  });
  // camada de toque (agora tambem no online — cada um toca pra comandar o SEU boneco)
  var hv='<svg class="station-layer" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">';
  STATIONS.forEach(function(st){ if(st.hit) hv+='<rect class="hit" data-sid="'+st.id+'" x="'+st.hit.x+'" y="'+st.hit.y+'" width="'+st.hit.w+'" height="'+st.hit.h+'" fill="#fff" opacity="0"/>'; });
  hv+='</svg>'; scene.insertAdjacentHTML('beforeend',hv);
  [].forEach.call(scene.querySelectorAll('.station-layer .hit'),function(r){
    r.addEventListener('click',function(e){ e.stopPropagation(); var st=stById(r.getAttribute('data-sid')); if(st){ sendToStation(st,tapActor(st.x)); removeHint(st.id); } });
  });
  STATIONS.forEach(function(st){ if(st._el){ st._el.style.cursor='pointer';
    st._el.addEventListener('click',function(e){ e.stopPropagation(); sendToStation(st,tapActor(st.x)); removeHint(st.id); }); } });
}
function removeHint(sid){ var h=scene.querySelector('.tap-hint[data-sid="'+sid+'"]'); if(h)h.remove(); }
function stationLifecycle(){
  for(var i=0;i<STATIONS.length;i++){ var st=STATIONS[i];
    if(st._char){ var f=st._char, hold=st._holdUntil&&performance.now()<st._holdUntil;
      var on=f.walking||f.busy||hold; highlightStation(st,on); if(!on) st._char=null; }
  }
}
function proximityCheck(me){
  // no online: so DESTACA quando passa perto. A interacao acontece so no TOQUE.
  for(var i=0;i<STATIONS.length;i++){ var st=STATIONS[i];
    var stx=sceneOx()+st.x, c=me.x+FIGW/2, near=Math.abs(c-stx)<(st.range||80);
    var hold=st._holdUntil&&performance.now()<st._holdUntil;
    highlightStation(st, near||hold);
  }
}
function onSceneTap(e){
  if(!scene) return;
  if(e.target && e.target.closest && e.target.closest('.petbar')) return;
  var r=scene.getBoundingClientRect(); var sx=e.clientX-r.left;
  var f=tapActor(sx - sceneOx()); if(f&&!f.busy) goTo(f, sx-FIGW/2);
}

