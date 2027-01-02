'use strict';
const $ = s => document.querySelector(s), M = window.Musica, app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* ---------- guardado neste aparelho ---------- */
const CH = 'piano-joao-1'; let G = { musicas: {}, pontos: {}, conf: {}, oitava: true };
try { G = Object.assign(G, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) { }
function salva() { try { localStorage.setItem(CH, JSON.stringify(G)); return true; } catch (e) { return false; } }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });

/* ---------- som ---------- */
let ac = null, mestre = null, mudoAte = 0; const sons = {};
const AM = { C2: 36, Fs2: 42, C3: 48, Fs3: 54, C4: 60, Fs4: 66, C5: 72, Fs5: 78, C6: 84, Fs6: 90 };
function ligaSom() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); mestre = ac.createGain(); mestre.gain.value = .9;
    const c = ac.createDynamicsCompressor(); mestre.connect(c); c.connect(ac.destination);
    for (const k in AM) fetch('sons/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { sons[AM[k]] = b; }).catch(() => { });
  }
  return ac.state === 'running' ? Promise.resolve() : ac.resume();
}
function bate(m, dur = 1.2, vol = .7) {
  if (!ac) return; let k = null; for (const x in sons) if (k === null || Math.abs(x - m) < Math.abs(k - m)) k = +x;
  const t = ac.currentTime, g = ac.createGain(); g.connect(mestre); let s;
  if (k !== null) { s = ac.createBufferSource(); s.buffer = sons[k]; s.playbackRate.value = Math.pow(2, (m - k) / 12); g.gain.setValueAtTime(vol, t); }
  else { s = ac.createOscillator(); s.type = 'triangle'; s.frequency.value = 440 * Math.pow(2, (m - 69) / 12); g.gain.setValueAtTime(vol * .4, t); }
  g.gain.setValueAtTime(vol, t + dur); g.gain.exponentialRampToValueAtTime(.001, t + dur + .35); s.connect(g); s.start(t); s.stop(t + dur + .4);
  mudoAte = Math.max(mudoAte, performance.now() + 450);
}
function clique(forte) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = forte ? 1500 : 1000; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g); g.connect(mestre); o.start(t); o.stop(t + .06); }
/* ---------- microfone ---------- */
const mic = { on: false, an: null, buf: null, ou: null, fluxo: null, prox: 0, erro: '' };
async function ligaMic() {
  await ligaSom(); if (mic.on && mic.fluxo.getAudioTracks()[0].readyState === 'live') return true;
  try {
    if (!navigator.mediaDevices) throw { name: 'semMic' };
    mic.fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    mic.an = ac.createAnalyser(); mic.an.fftSize = Ouvido.N; ac.createMediaStreamSource(mic.fluxo).connect(mic.an);
    mic.buf = new Float32Array(Ouvido.N); mic.ou = new Ouvido(ac.sampleRate); mic.on = true; mic.erro = ''; return true;
  } catch (e) { mic.on = false; mic.erro = e && e.name === 'NotAllowedError' ? 'O navegador está sem permissão para usar o microfone. Toque no cadeado ao lado do endereço, libere o microfone e tente de novo.' : 'Não consegui abrir o microfone deste aparelho.'; return false; }
}
function desligaMic() { if (mic.fluxo) mic.fluxo.getTracks().forEach(t => t.stop()); mic.on = false; mic.fluxo = null; }
function escuta(agora) { /* devolve as teclas novas, ou null se ainda não é hora */
  if (!mic.on || agora < mic.prox) return null; mic.prox = agora + 28; mic.an.getFloatTimeDomainData(mic.buf); const r = mic.ou.quadro(mic.buf, agora / 1000); return agora < mudoAte ? null : r;
}
/* teclado ligado por cabo (USB/MIDI), quando o navegador deixa */
let cabo = null;
async function ligaCabo() { const a = await navigator.requestMIDIAccess(); const liga = () => { cabo = 0; a.inputs.forEach(i => { cabo++; i.onmidimessage = e => { const [s, n, v] = e.data; if ((s & 0xf0) === 0x90 && v) tocou(n, true); }; }); }; liga(); a.onstatechange = liga; return cabo; }

/* ---------- telas ---------- */
let pilha = '';
function estrelas(id) { const n = G.pontos[id]; return n ? '★'.repeat(n) + '☆'.repeat(3 - n) : ''; }
function musicas() {
  const l = []; for (const [art, ts] of M.PEDIDAS) for (const t of ts) { const id = 's-' + art[0] + t.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''); l.push(G.musicas[id] || { id, titulo: t, artista: art, falta: true }); }
  const ids = new Set(l.map(x => x.id)); for (const m of Object.values(G.musicas)) if (!ids.has(m.id)) l.push(m);
  return l.sort((a, b) => !!a.falta - !!b.falta);
}
const linha = (acao, id, t, s, d, c = '') => `<button class="item" data-a="${acao}" data-id="${esc(id)}"><div><b>${esc(t)}</b><small>${esc(s)}</small></div><i class="${c}">${d}</i></button>`;
function inicio() {
  app.innerHTML = `<h1>Piano do João</h1><p class="sub">Apoie o celular perto do piano. Ele escuta o que você toca e espera por você. Com a tela deitada, as teclas ficam maiores.</p>
  <div class="ops"><button data-a="mic">Testar o microfone</button><button class="pri" data-a="nova">+ Nova música</button></div>
  <h2>As suas músicas</h2><div class="lista">${musicas().map(m => linha(m.falta ? 'nova' : 'abre', m.id, m.titulo, m.artista || '', m.falta ? 'colar cifra' : estrelas(m.id) || 'tocar', m.falta ? 'falta' : '')).join('')}</div>
  <h2>Para tocar agora</h2><p class="sub">Peças escritas para este app, no estilo que você gosta.</p><div class="lista">${M.PECAS.map(p => linha('abre', p.id, p.titulo, p.sub, estrelas(p.id) || 'tocar')).join('')}</div>
  <h2>Aulas curtas</h2><div class="lista">${M.AULAS.map((a, i) => linha('abre', a.id, (i + 1) + '. ' + a.titulo, a.dica, estrelas(a.id) || 'tocar')).join('')}</div>
  <p class="sub" style="margin-top:34px;font-size:13px">As músicas que você colar ficam guardadas só neste aparelho. Sons de piano: Salamander Grand Piano, de Alexander Holm (CC BY 3.0).</p>`;
}
function acha(id) { const p = M.PECAS.find(x => x.id === id); if (p) return { ...p, tipo: 'peca' }; const a = M.AULAS.find(x => x.id === id); if (a) return { ...a, tipo: 'aula' }; return G.musicas[id] || musicas().find(x => x.id === id); }
function acordesDe(m) { return M.leCifra(m.cifra).acordes; }
const JEITOS = { cifra: [['acorde', 'Só acordes'], ['baixo', 'Baixo + acorde'], ['pingo', 'Baixo, depois acorde'], ['dedilhado', 'Dedilhado']], peca: [['melodia', 'Melodia'], ['baixo', 'Melodia + baixo'], ['duas', 'Duas mãos']], midi: [['melodia', 'Melodia'], ['baixo', 'Melodia + baixo'], ['tudo', 'Faixa inteira']], aula: [] };
function conf(m) { const J = JEITOS[m.tipo]; const c = Object.assign({ jeito: J[0] && J[0][0], modo: 'espera', vel: 100, tom: null, cheio: false, faixa: 0, bat: 4 }, G.conf[m.id]); if (c.tom === null) c.tom = m.tipo === 'cifra' ? M.tomFacil(acordesDe(m)) : 0; return c; }
function eventos(m, c) { if (m.tipo === 'aula') return m.faz(); if (m.tipo === 'peca') return M.montaPeca(m, c.jeito); if (m.tipo === 'midi') return M.montaMidi(m.midi, c); return M.montaAcordes(acordesDe(m), c); }
function abre(id) {
  const m = acha(id), c = conf(m), ops = (k, l) => `<div class="ops" role="group">${l.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(c[k]) === String(v)}">${esc(t)}</button>`).join('')}</div>`;
  let h = `<div class="topo"><button class="volta" data-a="inicio">‹ Voltar</button></div><h1>${esc(m.titulo)}</h1><p class="sub">${esc(m.tipo === 'aula' ? m.dica : m.artista || m.sub || '')}</p>`;
  if (JEITOS[m.tipo].length) h += `<label>O que tocar</label>${ops('jeito', JEITOS[m.tipo])}`;
  if (m.tipo === 'midi' && m.midi.faixas.length > 1) h += `<label for="fx">Instrumento do arquivo</label><select id="fx">${m.midi.faixas.map((f, i) => `<option value="${i}" ${i == c.faixa ? 'selected' : ''}>${esc(f.nome)} (${f.q} notas)</option>`).join('')}</select><p class="sub" style="margin-top:6px">Se não for a voz da música, troque aqui e toque em Ouvir.</p>`;
  h += `<label>Como treinar</label>${ops('modo', [['espera', 'Espera por mim'], ['ritmo', 'No ritmo']])}`;
  if (m.tipo === 'cifra') {
    const a = acordesDe(m), f = M.tomFacil(a), un = [...new Set(a.map(x => M.transpoe(x.a, c.tom).nome))];
    h += `<label>Tom</label><div class="ops"><button data-tom="-1" aria-label="Descer meio tom">−</button><button data-tom="f" aria-pressed="${c.tom === f}">Mais fácil</button><button data-tom="o" aria-pressed="${c.tom === 0}">Original</button><button data-tom="1" aria-label="Subir meio tom">+</button></div><p class="achou"><b>${un.length} acordes:</b> ${esc(un.join('  '))}</p>`;
    h += `<label>Acordes</label>${ops('cheio', [[false, 'Simples, 3 notas'], [true, 'Com sétimas']])}<label>Tempos por acorde</label>${ops('bat', [[2, '2'], [3, '3'], [4, '4'], [8, '8']])}`;
  }
  h += `<label for="vl">Andamento: <span id="vt"></span></label><input id="vl" type="range" min="40" max="130" step="5" value="${c.vel}">`;
  if (!mic.on && mic.erro) h += `<div class="aviso">${esc(mic.erro)}</div>`;
  h += `<div class="acao"><button data-a="ouvir">Ouvir</button><button class="pri" data-a="tocar">Tocar</button></div><p class="sub" style="margin-top:12px">Sem o piano por perto? Também dá para tocar nas teclas da tela.</p>`;
  if (m.tipo === 'cifra' || m.tipo === 'midi') h += `<div class="ops" style="margin-top:26px">${m.tipo === 'cifra' ? `<button data-a="nova" data-id="${esc(id)}">Editar a cifra</button>` : ''}<button data-a="apaga">Apagar a música</button></div>`;
  app.innerHTML = h; const vt = () => $('#vt').textContent = Math.round(m.bpm * c.vel / 100) + ' batidas por minuto'; vt();
  const guarda = () => { G.conf[id] = c; salva(); };
  $('#vl').oninput = e => { c.vel = +e.target.value; vt(); guarda(); }; if ($('#fx')) $('#fx').onchange = e => { c.faixa = +e.target.value; guarda(); };
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const v = b.dataset.v; c[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? +v : v; guarda(); const y = scrollY; abre(id); scrollTo(0, y); });
  app.querySelectorAll('[data-tom]').forEach(b => b.onclick = () => { const v = b.dataset.tom; c.tom = v === 'f' ? M.tomFacil(acordesDe(m)) : v === 'o' ? 0 : ((c.tom + +v + 6 + 12) % 12) - 6; guarda(); const y = scrollY; abre(id); scrollTo(0, y); });
  app.querySelector('[data-a=tocar]').onclick = () => comeca(m, c, false); app.querySelector('[data-a=ouvir]').onclick = () => comeca(m, c, true);
  const ap = app.querySelector('[data-a=apaga]'); if (ap) ap.onclick = () => { if (ap.dataset.c) { delete G.musicas[id]; delete G.conf[id]; delete G.pontos[id]; salva(); vai(''); } else { ap.dataset.c = 1; ap.textContent = 'Toque de novo para apagar'; } };
}
function nova(id) {
  const m = id ? acha(id) : { titulo: '', artista: '' }, q = encodeURIComponent(`cifra ${m.titulo} ${m.artista || ''} cifra club`);
  app.innerHTML = `<div class="topo"><button class="volta" data-a="inicio">‹ Voltar</button></div><h1>${esc(m.titulo || 'Nova música')}</h1>
  ${id ? '' : `<label for="nt">Nome da música</label><input id="nt" type="text"><label for="na">Artista</label><input id="na" type="text">`}
  <label for="nc">Cifra</label><ol class="sub"><li><a id="lk" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">Procurar a cifra</a> e abrir a página.</li><li>Selecionar a letra com os acordes e copiar.</li><li>Voltar e colar aqui.</li></ol>
  <textarea id="nc" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="nr">${esc(m.cifra || '')}</textarea><div id="nr"></div>
  <label for="nb">Andamento (batidas por minuto)</label><input id="nb" type="text" inputmode="numeric" value="${m.bpm || 84}">
  <div class="acao"><button class="pri" id="ns">Salvar e tocar</button></div>
  <h2>Ou um arquivo MIDI</h2><p class="sub">Com um arquivo .mid ou .kar da música, o app ensina a melodia nota por nota.</p><input id="nf" type="file" accept=".mid,.midi,.kar,audio/midi,audio/x-midi" hidden><div class="ops"><button id="nm">Escolher arquivo</button></div><div id="ne"></div>`;
  const ve = () => { const r = M.leCifra($('#nc').value), un = [...new Set(r.acordes.map(x => x.a.nome))]; $('#nr').innerHTML = $('#nc').value.trim() ? (r.acordes.length ? `<div class="achou"><b>Achei ${r.acordes.length} trocas de acorde:</b> ${esc(un.join('  '))}</div>` : '<div class="aviso">Não achei acordes neste texto. Confira se as linhas com C, G, Am… vieram junto na cópia.</div>') : ''; return r; };
  $('#nc').oninput = ve; if (m.cifra) ve(); if (!id) $('#nt').oninput = () => { $('#lk').href = 'https://www.google.com/search?q=' + encodeURIComponent('cifra ' + $('#nt').value + ' ' + $('#na').value + ' cifra club'); };
  const base = tit => ({ id: id || 'm' + Date.now(), titulo: m.titulo || $('#nt').value.trim() || tit || 'Sem nome', artista: m.artista || ($('#na') ? $('#na').value.trim() : '') });
  const grava = x => { G.musicas[x.id] = x; delete G.conf[x.id]; if (!salva()) { delete G.musicas[x.id]; $('#ne').innerHTML = '<div class="aviso">Não coube na memória do navegador. Apague uma música antiga e tente de novo.</div>'; return; } vai('m=' + x.id); };
  $('#ns').onclick = () => { const r = ve(); if (!r.acordes.length) { if (!$('#nc').value.trim()) $('#nr').innerHTML = '<div class="aviso">Cole a cifra primeiro.</div>'; $('#nc').focus(); return; } grava({ ...base(), tipo: 'cifra', cifra: $('#nc').value, bpm: Math.min(220, Math.max(40, parseInt($('#nb').value) || 84)) }); };
  $('#nm').onclick = () => $('#nf').click(); $('#nf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const md = M.leMidi(await f.arrayBuffer()); grava({ ...base(f.name.replace(/\.\w+$/, '').replace(/[_-]+/g, ' ')), tipo: 'midi', midi: md, bpm: md.bpm }); } catch (er) { $('#ne').innerHTML = `<div class="aviso">${esc(er instanceof RangeError ? 'O arquivo está incompleto.' : er.message)}</div>`; } };
}
let testando = false;
function telaMic() {
  app.innerHTML = `<div class="topo"><button class="volta" data-a="inicio">‹ Voltar</button></div><h1>Testar o microfone</h1><p class="sub">Toque uma tecla do piano por vez. O nome dela tem que aparecer aqui.</p><div id="nota" aria-live="polite">–</div><div class="medidor"><div id="mv"></div></div><p class="sub" id="ms" style="margin-top:10px"></p>
  <div class="acao"><button class="pri" id="ml">Ligar o microfone</button></div>
  <label>Aceitar a nota em outra oitava</label><div class="ops"><button id="o1" aria-pressed="${G.oitava}">Sim, mais fácil</button><button id="o0" aria-pressed="${!G.oitava}">Não, tecla exata</button></div>
  ${navigator.requestMIDIAccess ? '<h2>Teclado com cabo USB</h2><p class="sub">Se for teclado digital, ligue no celular pelo cabo: fica mais preciso que o microfone.</p><div class="ops"><button id="mc">Conectar teclado</button></div><p class="sub" id="mr"></p>' : ''}`;
  $('#o1').onclick = () => { G.oitava = true; salva(); telaMic(); }; $('#o0').onclick = () => { G.oitava = false; salva(); telaMic(); };
  if ($('#mc')) $('#mc').onclick = async () => { try { const n = await ligaCabo(); $('#mr').textContent = n ? 'Conectado. É só tocar.' : 'Nenhum teclado encontrado. Confira o cabo e se o teclado está ligado.'; } catch (e) { $('#mr').textContent = 'O navegador não liberou o acesso ao teclado.'; } };
  let ult = null, c = 0, alto = 0, t0 = 0;
  const volta = () => { if (!testando || !$('#nota')) { testando = false; return; } const r = escuta(performance.now()); if (r) { const n = mic.ou.nivel; alto = Math.max(alto, n); $('#mv').style.width = Math.min(100, Math.sqrt(n) * 220) + '%'; if (r[0]) { c = r[0].p === ult ? c + 1 : 1; ult = r[0].p; if (c === 3) $('#nota').textContent = M.nomePT(ult) + ' ' + (Math.floor(ult / 12) - 1); } if (performance.now() - t0 > 6000) $('#ms').textContent = alto < .004 ? 'O som está chegando muito baixo. Aproxime o celular do piano.' : ''; } requestAnimationFrame(volta); };
  const comecaT = () => { testando = true; t0 = performance.now(); $('#ml').hidden = true; $('#ms').textContent = 'Ouvindo…'; volta(); };
  $('#ml').onclick = async () => { if (await ligaMic()) comecaT(); else $('#ms').textContent = mic.erro; }; if (mic.on) comecaT();
}
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'inicio') vai(''); if (a === 'mic') vai('mic'); if (a === 'nova') vai(b.dataset.id ? 'n=' + b.dataset.id : 'nova'); if (a === 'abre') vai('m=' + b.dataset.id); });
function vai(h) { if (location.hash.slice(1) === encodeURI(h)) rota(); else location.hash = h; }
function rota() { testando = false; if (J) fecha(); const h = decodeURIComponent(location.hash.slice(1)); scrollTo(0, 0); if (h === 'mic') telaMic(); else if (h === 'nova') nova(); else if (h.startsWith('n=') && acha(h.slice(2))) nova(h.slice(2)); else if (h.startsWith('m=') && acha(h.slice(2)) && !acha(h.slice(2)).falta) abre(h.slice(2)); else inicio(); }
addEventListener('hashchange', rota);

/* ---------- o jogo ---------- */
let J = null, trava = null; const cv = $('#tela'), cx = cv.getContext('2d');
const PR = new Set([1, 3, 6, 8, 10]);
async function comeca(m, c, ouvir) {
  const ev = eventos(m, c); if (!ev.length) return;
  await ligaSom(); if (!ouvir && !cabo && !mic.on) await ligaMic();
  const ns = ev.flatMap(e => e.n.map(n => n.m)); let lo = Math.min(...ns), hi = Math.max(...ns);
  while (PR.has(lo % 12) || (lo % 12 !== 0 && lo % 12 !== 5)) lo--; while (PR.has(hi % 12) || (hi % 12 !== 4 && hi % 12 !== 11)) hi++;
  while ((hi - lo) < 16) { hi++; while (PR.has(hi % 12)) hi++; }
  const ult = ev[ev.length - 1], fim = ult.t + ult.d;
  /* trechos: pelas partes da cifra, ou de 4 em 4 compassos */
  let tr = [0]; ev.forEach((e, i) => { const u = ev[tr[tr.length - 1]]; if (i && !e.cont && ((e.secao && e.secao !== ev[i - 1].secao) || e.t - u.t >= 32 - .01 || (!e.secao && e.t - u.t >= 16 - .01))) tr.push(i); });
  J = { m, c, ev, lo, hi, fim, tr, i: 0, pos: -4, modo: ouvir ? 'ouvir' : c.modo, volta: c.modo, rep: false, juiz: new Ouvido.Juiz(), certo: 0, pulou: 0, erros: new Set(), res: [], brilho: {}, ruim: {}, toques: new Map(), livre: 0, ult: performance.now(), bat: -99, parado: false, mudo: !ouvir && !mic.on && !cabo };
  if (J.modo === 'espera') J.pos = -1.5; pede();
  $('#jTit').textContent = m.titulo; $('#fim').hidden = true; $('#jogo').hidden = false; $('#bRep').setAttribute('aria-pressed', false); $('#bOuve').setAttribute('aria-pressed', ouvir); app.hidden = true; mede();
  try { trava = await navigator.wakeLock.request('screen'); } catch (e) { } if (J) requestAnimationFrame(quadro);
}
function fecha() { J = null; $('#jogo').hidden = true; app.hidden = false; if (trava) { trava.release().catch(() => { }); trava = null; } desligaMic(); }
/* logo depois de um acerto, a nota anterior ainda ressoa: não conta como erro nem atrapalha */
function limpa(r, agora) { if (!r || agora - J.desde > 380 || !J.antes) return r; const e = J.ev[J.i]; return r.filter(a => !J.antes.n.some(n => (n.m - a.p) % 12 === 0) || e.n.some(n => (n.m - a.p) % 12 === 0)); }
function eco(p) { if (!J.antes) return false; const x = J.juiz.max < .25 * J.forte; return x || J.antes.n.some(n => { const d = p - n.m; return d % 12 === 0 || (d > 0 && [4, 7].includes(d % 12)); }); }
function pede() { const e = J.ev[J.i]; J.juiz.pede(e ? e.n.map(n => n.m) : [], G.oitava); J.toques.clear(); J.desde = performance.now(); }
function trechoAtual() { let k = 0; J.tr.forEach((x, q) => { if (x <= J.i) k = q; }); return k; }
function pula(k) { k = Math.max(0, Math.min(J.tr.length - 1, k)); J.i = J.tr[k]; J.pos = J.ev[J.i].t - (J.modo === 'ritmo' ? 4 : 1.5); J.bat = -99; $('#fim').hidden = true; J.parado = false; pede(); }
const shared = (a, b) => a.n.some(x => b.n.some(y => (x.m - y.m) % 12 === 0));
function acertou(agora) {
  const e = J.ev[J.i]; e.n.forEach(n => J.brilho[n.m] = agora); J.res[J.i] = J.erros.has(J.i) ? 1 : 2; J.certo++; J.antes = e; J.forte = J.juiz.max; const prox = J.ev[J.i + 1];
  J.livre = prox && shared(e, prox) ? agora + 260 : agora + 40;
  J.repete = prox && prox.n.every(x => e.n.some(y => (x.m - y.m) % 12 === 0)) ? Math.max(mic.on ? mic.ou.ataque : 0, agora / 1000 - .12) + .1 : 0; passa(agora);
}
function passa(agora) {
  const k = trechoAtual(), fimT = k + 1 < J.tr.length ? J.tr[k + 1] : J.ev.length; J.i++;
  if (J.i >= fimT && J.rep) { J.i = J.tr[k]; J.pos = J.ev[J.i].t - (J.modo === 'espera' ? 2 : 4); J.bat = -99; }
  if (J.i >= J.ev.length) { J.acabou = agora; } pede();
}
function tocou(n, doCabo) { /* tecla da tela ou do cabo */
  const agora = performance.now(); if (!J) { if (doCabo && testando !== null && $('#nota')) $('#nota').textContent = M.nomePT(n) + ' ' + (Math.floor(n / 12) - 1); return; }
  if (!doCabo) bate(n); J.brilho[n] = agora; if (J.modo === 'ouvir' || J.acabou || J.parado) return; const e = J.ev[J.i]; if (!e) return;
  if (J.modo === 'ritmo' && J.pos < e.t - .6) return;
  const certo = e.n.some(x => x.m === n || (doCabo && G.oitava && (x.m - n) % 12 === 0)); if (!certo) { J.ruim[n] = agora; J.erros.add(J.i); return; }
  J.toques.set(n, agora); if (e.n.every(x => [...J.toques].some(([k, t]) => agora - t < 1500 && (k === x.m || (G.oitava && doCabo && (k - x.m) % 12 === 0))))) acertou(agora);
}
function quadro(agora) {
  if (!J) return; const dt = Math.min(.1, (agora - J.ult) / 1000); J.ult = agora; const bpm = J.m.bpm * J.c.vel / 100, v = bpm / 60;
  if (!J.parado && !J.acabou) {
    const e = J.ev[J.i];
    if (J.modo === 'espera') {
      const alvo = e.t; J.pos = Math.min(alvo, J.pos + dt * Math.max(v * 1.5, (alvo - J.pos) * 4));
      const r = limpa(escuta(agora), agora); if (r && agora > J.livre) { const q = J.juiz.passo(r, agora / 1000, mic.ou, J.repete, J.forte); J.ok = q.ok; if (q.errada !== null && !eco(q.errada)) { J.ruim[q.errada] = agora; J.erros.add(J.i); } if (q.pronto) acertou(agora); }
    } else {
      J.pos += dt * v;
      if (J.modo === 'ritmo') { const b = Math.floor(J.pos + .001), ini = J.ev[J.i].t; if (b !== J.bat && b >= ini - 4 && b < ini && (J.i === 0 || J.tr.includes(J.i))) { J.bat = b; if (b === Math.floor(b) && ini - J.pos > .5) { clique(b === Math.ceil(ini - 4)); mudoAte = agora + 90; } } }
      if (J.modo === 'ouvir') { while (J.i < J.ev.length && J.pos >= J.ev[J.i].t) { const x = J.ev[J.i]; x.n.forEach(n => { bate(n.m, Math.max(.3, x.d / v), n.h === 'e' ? .5 : .7); J.brilho[n.m] = agora; }); passa(agora); if (J.acabou) break; } }
      else {
        const atraso = .11 * v, r = limpa(escuta(agora), agora), prox = J.ev[J.i + 1], larg = Math.min(.34 * v, prox ? (prox.t - e.t) * .55 : 9) + atraso;
        if (J.pos - atraso > e.t - Math.max(.18 * v, .15) && r && agora > J.livre) { const q = J.juiz.passo(r, agora / 1000, mic.ou, J.repete, J.forte); J.ok = q.ok; if (q.pronto) acertou(agora); }
        if (J.ev[J.i] === e && J.pos > e.t + larg) { J.res[J.i] = 0; J.pulou++; passa(agora); }
      }
    }
  }
  if (J.acabou && agora - J.acabou > 900 && !J.parado) { J.parado = true; final(); }
  desenha(agora); requestAnimationFrame(quadro);
}
function final() {
  const o = J.modo === 'ouvir', tot = J.ev.length, limpas = J.res.filter(x => x === 2).length, pc = J.modo === 'ritmo' ? J.certo / tot : limpas / tot, n = pc >= .9 ? 3 : pc >= .7 ? 2 : 1;
  if (!o) { G.pontos[J.m.id] = Math.max(G.pontos[J.m.id] || 0, n); salva(); }
  $('#fim').innerHTML = `<div>${o ? '<h1>Agora é você</h1>' : `<div class="est">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s></div><h1>${n === 3 ? 'Muito bem tocado!' : n === 2 ? 'Está saindo!' : 'Chegou ao fim!'}</h1><p class="sub">${J.modo === 'ritmo' ? `Você acertou ${J.certo} de ${tot} no tempo.` : `${limpas} de ${tot} de primeira.`}${n < 3 ? ' Use “Repetir” para treinar o trecho difícil.' : J.modo === 'espera' ? ' Que tal agora no ritmo?' : ''}</p>`}<div class="acao"><button id="f1">Sair</button><button id="f2" class="pri">${o ? 'Tocar' : 'De novo'}</button></div></div>`;
  $('#fim').hidden = false; $('#f1').onclick = sai; $('#f2').onclick = () => { const { m, c } = J; J = null; setTimeout(() => comeca(m, c, false), 60); };
}
function sai() { fecha(); rota(); }
$('#bSair').onclick = sai; $('#bVolta').onclick = () => { if (!J) return; J.acabou = 0; const k = trechoAtual(); pula(J.i >= J.ev.length || J.i - J.tr[k] > 1 ? k : k - 1); }; $('#bAdiante').onclick = () => { if (J && !J.acabou) pula(trechoAtual() + 1); };
$('#bRep').onclick = e => { if (J) { J.rep = !J.rep; e.currentTarget.setAttribute('aria-pressed', J.rep); } };
$('#bOuve').onclick = async e => {
  if (!J || J.acabou) return; const b = e.currentTarget, liga = J.modo !== 'ouvir'; if (!liga && !mic.on && !cabo) { const j = J; await ligaMic(); if (J !== j) return; J.mudo = !mic.on; }
  J.modo = liga ? 'ouvir' : J.volta; b.setAttribute('aria-pressed', liga); pula(trechoAtual());
};
document.addEventListener('visibilitychange', async () => { if (!document.hidden && J) { J.ult = performance.now(); try { await ac.resume(); trava = await navigator.wakeLock.request('screen'); } catch (e) { } } });

/* ---------- desenho ---------- */
let L = 0, A = 0, teclas = [];
function mede() { if (!J) return; const r = cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); L = r.width; A = r.height; cv.width = L * d; cv.height = A * d; cx.setTransform(d, 0, 0, d, 0, 0);
  const br = []; for (let m = J.lo; m <= J.hi; m++) if (!PR.has(m % 12)) br.push(m); const w = L / br.length, h = Math.min(A * .42, Math.max(96, Math.min(w * 5.2, 190))); teclas = [];
  br.forEach((m, i) => teclas.push({ m, x: i * w, w, y: A - h, h, p: false })); br.forEach((m, i) => { if (PR.has((m + 1) % 12) && i + 1 < br.length) teclas.push({ m: m + 1, x: (i + 1) * w - w * .31, w: w * .62, y: A - h, h: h * .62, p: true }); }); }
addEventListener('resize', mede);
const tec = m => teclas.find(k => k.m === m);
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function texto(s, x, y, max, tam, peso, cor) { cx.font = `${peso} ${tam}px system-ui,sans-serif`; while (tam > 8 && cx.measureText(s).width > max) cx.font = `${peso} ${--tam}px system-ui,sans-serif`; cx.fillStyle = cor; cx.fillText(s, x, y); }
function desenha(agora) {
  if (!L || !teclas.length) return mede(); const chao = teclas[0].y, e = J.ev[J.i], deitado = L > A * 1.25, cab = deitado ? 46 : 84; cx.clearRect(0, 0, L, A);
  cx.fillStyle = '#16231f'; cx.fillRect(0, 0, L, A); const px = Math.max(44, Math.min(96, (chao - cab) / 5)); /* px por batida */
  teclas.forEach(k => { if (k.p) { cx.fillStyle = '#121d1a'; cx.fillRect(k.x, cab, k.w, chao - cab); } });
  for (let b = Math.ceil(J.pos); ; b++) { const y = chao - (b - J.pos) * px; if (y < cab) break; if (b < 0) continue; cx.fillStyle = b % 4 ? '#22352f' : '#3a564c'; cx.fillRect(0, y - .5, L, b % 4 ? 1 : 2); }
  cx.save(); cx.beginPath(); cx.rect(0, cab, L, chao - cab); cx.clip(); cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
  for (let i = Math.max(0, J.i - 6); i < J.ev.length; i++) { const v = J.ev[i], y = chao - (v.t - J.pos) * px; if (y < cab - 4) break; if (i < J.i && J.res[i]) continue;
    for (const n of v.n) { const k = tec(n.m), h = Math.max(24, v.d * px - 4); if (!k || y - h > chao) continue; const x = k.x + (k.p ? 0 : k.w * .06), w = k.p ? k.w : k.w * .88; cx.globalAlpha = i < J.i ? .3 : 1; rr(x, y - h, w, h, 7); cx.fillStyle = n.h === 'e' ? '#6db3ee' : '#f2b632'; cx.fill(); if (i === J.i) { cx.lineWidth = 2.5; cx.strokeStyle = '#fff'; cx.stroke(); } texto(M.nomePT(n.m), x + w / 2, y - 8, w + 6, 14, 700, '#16231f'); } }
  cx.globalAlpha = 1; cx.restore();
  /* teclado */ cx.textAlign = 'center';
  const pedidas = new Map(); if (e && J.modo !== 'ouvir' && e.t - J.pos < 1.2) e.n.forEach(n => pedidas.set(n.m, n.h));
  for (const k of teclas) { const br = agora - (J.brilho[k.m] || -1e9) < 260, ru = agora - (J.ruim[k.m] || -1e9) < 420, pd = pedidas.get(k.m), ok = pd && ((J.ok && J.ok.has(k.m) && agora - J.desde > 100) || J.toques.has(k.m));
    cx.fillStyle = br || ok ? '#7fd18b' : ru ? '#ff7d66' : pd ? (pd === 'e' ? '#6db3ee' : '#f2b632') : k.p ? '#0d1513' : '#f4ecdc'; if (k.p) { rr(k.x, k.y - 4, k.w, k.h + 4, 4); cx.fill(); } else { cx.fillRect(k.x + .75, k.y, k.w - 1.5, k.h); }
    if (!k.p && (k.w > 24 || k.m % 12 === 0 || pd)) texto(k.w < 24 && k.m % 12 === 0 && !pd ? 'Dó' : M.nomePT(k.m), k.x + k.w / 2, A - 12, k.w, 13, 600, '#16231f'); if (k.p && pd) texto(M.nomePT(k.m), k.x + k.w / 2, k.y + k.h - 8, k.w + 4, 12, 700, '#16231f'); }
  cx.fillStyle = '#f2b632'; cx.fillRect(0, chao - 2, L, 2);
  /* acorde e letra */
  cx.fillStyle = '#16231f'; cx.fillRect(0, 0, L, cab); cx.textAlign = 'left'; const at = e || J.ev[J.ev.length - 1]; let j = J.i; while (j < J.ev.length && (J.ev[j].cont || j === J.i || (!at.letra && J.ev[j].rotulo === at.rotulo))) j++; const px2 = J.ev[j];
  let x = 14; if (at.rotulo) { texto(at.rotulo, x, 34, L * .4, 30, 800, '#f4ecdc'); x += cx.measureText(at.rotulo).width + 16; if (px2 && px2.rotulo && J.ev.length > 1) { texto('→ ' + px2.rotulo, x, 33, L * .3, 18, 600, '#b9c6bd'); x += cx.measureText('→ ' + px2.rotulo).width + 20; } }
  if (at.letra) { let l = at.letra; if (px2 && px2.letra && px2.letra !== at.letra) l += '  ' + px2.letra; if (deitado) texto(l, x, 32, L - x - 14, 18, 500, '#f4ecdc'); else texto(l, 14, 66, L - 28, 19, 500, '#f4ecdc'); }
  else if (!at.rotulo) texto(e && J.modo !== 'ouvir' ? 'Toque ' + e.n.map(n => M.nomePT(n.m)).join(' + ') : '', 14, 34, L - 28, 24, 700, '#f4ecdc');
  if (J.mudo && J.modo !== 'ouvir') { cx.textAlign = 'center'; texto('Microfone desligado: toque nas teclas da tela', L / 2, cab + 22, L - 20, 14, 600, '#ff7d66'); }
  else if (mic.on && J.modo !== 'ouvir') { cx.fillStyle = '#2c463d'; cx.fillRect(L - 54, cab - 12, 44, 5); cx.fillStyle = '#7fd18b'; cx.fillRect(L - 54, cab - 12, 44 * Math.min(1, Math.sqrt(mic.ou.nivel) * 2.4), 5); }
  $('#barra div').style.width = Math.max(0, Math.min(100, J.pos / J.fim * 100)) + '%';
}
cv.addEventListener('pointerdown', e => { if (!J) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const k = teclas.filter(k => x >= k.x && x < k.x + k.w && y >= k.y && y <= k.y + k.h).pop(); if (k) { e.preventDefault(); tocou(k.m); } });
rota();
