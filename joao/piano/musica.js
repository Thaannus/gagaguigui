/* Teoria, leitor de cifra, leitor de MIDI e repertório */
(function (raiz) {
  const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const PT = ['Dó', 'Dó♯', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Lá♭', 'Lá', 'Si♭', 'Si'];
  const LET = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const nomePT = p => PT[((p % 12) + 12) % 12];
  const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + BASE[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };

  /* ---------- acordes ---------- */
  const SUF = '(?:maj|min|dim|aug|sus|add|alt|m|M|º|°|o(?![a-zà-ú])|ø|Δ|\\+|-|#|b|\\d+|\\([^)\\s]*\\)|\\/(?=[\\d#b+\\-(]))*';
  const ACORDE = new RegExp('^([A-G])([#b♯♭]?)(' + SUF + ')(?:\\/([A-G])([#b♯♭]?))?$');
  const alt = a => a === '#' || a === '♯' ? 1 : a === 'b' || a === '♭' ? -1 : 0;
  function leAcorde(txt) {
    const m = ACORDE.exec(txt); if (!m) return null;
    const raiz = (BASE[m[1]] + alt(m[2]) + 12) % 12, baixo = m[4] ? (BASE[m[4]] + alt(m[5]) + 12) % 12 : raiz;
    let q = m[3].replace(/maj/g, 'M').replace(/min/g, 'm').replace(/[º°]|^o/g, 'dim').replace(/Δ/g, '7M');
    const menor = /^m/.test(q) || /^-/.test(q), dim = /dim/.test(q), meio = /ø/.test(q);
    const setimaM = /7M|M7|7\+|^M9/.test(q), limpo = q.replace(/7\+/g, '7M');
    const aum = /aug|5\+|#5|\+5|^\+/.test(limpo), b5 = /b5|5-|-5/.test(limpo);
    let t = menor || dim || meio ? 3 : 4; const q5 = dim || meio || b5 ? 6 : aum ? 8 : 7;
    if (/sus2/.test(q)) t = 2; else if (/sus|^4|\/4|7\(4\)|add4/.test(q) && !menor) t = 5;
    let triade = /^5$/.test(q) ? [0, 7] : [0, t, q5], cheio = triade.slice();
    if (setimaM) cheio.push(11); else if (meio || /7/.test(q)) cheio.push(dim && /7/.test(q) ? 9 : 10); else if (/6/.test(q)) cheio.push(9);
    return { nome: txt, raiz, baixo, triade, cheio, suf: m[3], temBaixo: !!m[4] };
  }
  const transpoe = (a, n) => n ? { ...a, raiz: (a.raiz + n + 120) % 12, baixo: (a.baixo + n + 120) % 12, nome: LET[(a.raiz + n + 120) % 12] + a.suf + (a.temBaixo ? '/' + LET[(a.baixo + n + 120) % 12] : '') } : a;
  /* mão direita: a inversão que menos mexe a mão */
  function maoDireita(a, antes, cheio) {
    const ints = cheio ? a.cheio : a.triade; let melhor = null;
    for (let base = 55; base <= 68; base++) {
      const pcs = ints.map(i => (a.raiz + i) % 12); if (!pcs.includes(base % 12)) continue;
      const v = pcs.map(pc => base + ((pc - base % 12 + 12) % 12)).sort((x, y) => x - y);
      if (v[v.length - 1] > 76) continue;
      const c = v.reduce((x, y) => x + y, 0) / v.length, alvo = antes || 64.5;
      const custo = Math.abs(c - alvo) + Math.abs(c - 64.5) * .35;
      if (!melhor || custo < melhor.custo) melhor = { custo, v, c };
    }
    return melhor;
  }
  const notaBaixo = a => { let b = 36 + a.baixo; if (b < 41) b += 12; return b; };

  /* ---------- cifra colada ---------- */
  const ENFEITE = /^(\||%|-|–|\.{2,}|\(?\d+x\)?|\(?x\d+\)?|\(|\)|:|\/)$/i;
  function leCifra(txt) {
    const linhas = txt.replace(/\r/g, '').replace(/\u00a0/g, ' ').replace(/\t/g, '    ').split('\n');
    const saida = []; let secao = '', tom = null, pend = null;
    const fecha = letra => {
      if (!pend) return;
      pend.forEach((c, i) => { let l = ''; if (letra) { const ini = i ? c.col : 0, fim = i + 1 < pend.length ? pend[i + 1].col : letra.length; l = letra.slice(ini, Math.max(ini, fim)).trim(); } saida.push({ a: c.a, letra: l, secao: c.secao }); });
      pend = null;
    };
    for (let ln of linhas) {
      if (!ln.trim()) { fecha(''); continue; }
      if (/^\s*[EADGBe]\s*\|.*[-\d|]/.test(ln) && /-{2,}/.test(ln)) { fecha(''); continue; }
      const mt = /^\s*tom\s*:?\s*([A-G][#b]?m?)\b/i.exec(ln); if (mt) { tom = mt[1]; continue; }
      const ms = /^\s*(?:\[([^\]]{2,40})\]|((?:intro|introdução|refr[ãa]o|verso|ponte|solo|final|primeira parte|segunda parte|parte|pré-refrão|interlúdio)[^:\[\]]{0,20}):)\s*/i.exec(ln);
      if (ms && !leAcorde((ms[1] || '').trim())) { fecha(''); secao = (ms[1] || ms[2]).trim(); ln = ' '.repeat(ms[0].length) + ln.slice(ms[0].length); if (!ln.trim()) continue; }
      /* acordes no meio da letra: [Am]texto */
      if (/\[[A-G][^\]\s]*\]/.test(ln)) {
        const ps = ln.split(/\[([A-G][^\]\s]*)\]/); let achou = false;
        for (let i = 1; i < ps.length; i += 2) { const a = leAcorde(ps[i]); if (a) { if (!achou) fecha(''); achou = true; saida.push({ a, letra: ((i === 1 ? ps[0] : '') + ps[i + 1]).trim(), secao }); } }
        if (achou) continue;
      }
      const re = /\S+/g; let m; const cs = []; let so = true;
      while ((m = re.exec(ln))) {
        let w = m[0]; const a = leAcorde(w) || leAcorde(w.replace(/^[(|]+|[|,;]+$/g, '')) || leAcorde(w.replace(/^\(|\)$/g, ''));
        if (a) cs.push({ a, col: m.index, secao }); else if (!ENFEITE.test(w)) { so = false; break; }
      }
      if (so && cs.length) { fecha(''); pend = cs; } else if (so) continue; else { if (pend) fecha(ln); }
    }
    fecha('');
    return { acordes: saida, tom };
  }
  const PRETAS = new Set([1, 3, 6, 8, 10]);
  function tomFacil(ac) { /* quantos semitons andar para ter menos teclas pretas */
    let melhor = [1e9, 0];
    for (const n of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6]) { let c = 0; for (const x of ac) for (const i of x.a.triade) if (PRETAS.has((x.a.raiz + i + n + 120) % 12)) c++; c += Math.abs(n) * .01; if (c < melhor[0]) melhor = [c, n]; }
    return melhor[1];
  }
  /* lista de acordes -> eventos para tocar */
  function montaAcordes(ac, { jeito = 'acorde', bat = 4, tom = 0, cheio = false } = {}) {
    const ev = []; let t = 0, c = null;
    for (const x of ac) {
      const a = transpoe(x.a, tom), d = x.bat || bat, mao = maoDireita(a, c, cheio) || maoDireita(a, null, false); c = mao.c;
      const D = mao.v.map(m => ({ m, h: 'd' })), E = { m: notaBaixo(a), h: 'e' }, info = { rotulo: a.nome, letra: x.letra, secao: x.secao };
      if (jeito === 'acorde') ev.push({ t, d, n: D, ...info });
      else if (jeito === 'baixo') ev.push({ t, d, n: [E, ...D], ...info });
      else if (jeito === 'pingo') { ev.push({ t, d: d / 2, n: [E], ...info }); ev.push({ t: t + d / 2, d: d / 2, n: D, ...info, cont: 1 }); }
      else { const seq = [E, ...D.slice(0, 3)], ps = d / 4; [...seq].forEach((n, i) => ev.push({ t: t + i * ps, d: ps, n: [n], ...info, cont: i })); }
      t += d;
    }
    return ev;
  }

  /* ---------- peças escritas aqui ---------- */
  function montaPeca(p, jeito) {
    const ev = new Map(), por = (t, n, d) => { const k = t.toFixed(3); const e = ev.get(k) || { t, d: 0, n: [] }; e.n.push(n); e.d = Math.max(e.d, d); ev.set(k, e); };
    let t = 0;
    for (const w of p.mel.trim().split(/[\s|]+/)) { const [n, d] = w.split(':'), dd = +(d || 1); if (n !== 'r') por(t, { m: midi(n), h: 'd' }, dd); t += dd; }
    const acs = p.ac.trim().split(/\s+/).map(leAcorde);
    if (jeito !== 'melodia') acs.forEach((a, i) => {
      const t0 = i * 4, b = notaBaixo(a);
      if (jeito === 'baixo') por(t0, { m: b, h: 'e' }, 4);
      else a.triade.forEach((_, k) => por(t0 + k, { m: k ? 48 + ((a.raiz + a.triade[k]) % 12) - ((a.raiz + a.triade[k]) % 12 > 6 ? 12 : 0) : b, h: 'e' }, 1));
    });
    return [...ev.values()].sort((a, b) => a.t - b.t).map(e => ({ ...e, n: e.n.filter((n, i) => e.n.findIndex(z => z.m === n.m) === i), rotulo: acs[Math.floor(e.t / 4)]?.nome || '' }));
  }
  const PECAS = [
    { id: 'p-balada', titulo: 'Balada da Janela', sub: 'balada de MPB, em Dó', bpm: 72, ac: 'C G/B Am F C G F G Am F G C',
      mel: 'e4:1 g4:1 g4:.5 a4:.5 g4:1 | d4:1.5 e4:.5 d4:2 | c4:1 e4:1 e4:.5 f4:.5 e4:1 | c4:1.5 d4:.5 c4:2 | e4:1 g4:1 c5:1 b4:.5 a4:.5 | g4:3 r:1 | a4:1 g4:.5 f4:.5 e4:1 f4:1 | d4:3 r:1 | c4:1 e4:1 a4:1 g4:.5 e4:.5 | f4:1.5 g4:.5 a4:2 | g4:1 f4:.5 e4:.5 d4:1 b3:1 | c4:4' },
    { id: 'p-rock', titulo: 'Rock de Garagem', sub: 'rock nacional, em Sol', bpm: 104, ac: 'G D Em C G D C D G',
      mel: 'd4:.5 d4:.5 g4:1 g4:.5 a4:.5 b4:1 | a4:1 a4:.5 g4:.5 f#4:1 d4:1 | e4:.5 e4:.5 g4:1 g4:.5 a4:.5 b4:1 | c5:1 b4:.5 a4:.5 g4:2 | b4:1 b4:.5 a4:.5 g4:1 d4:1 | a4:1.5 g4:.5 f#4:2 | e4:1 g4:1 c5:1 b4:.5 a4:.5 | a4:2 f#4:2 | g4:4' },
    { id: 'p-baiao', titulo: 'Baião da Feira', sub: 'baião, com si bemol', bpm: 92, ac: 'C Bb C Bb F C Bb C',
      mel: 'g4:.75 g4:.75 a4:.5 bb4:1 a4:.5 g4:.5 | f4:.75 f4:.75 g4:.5 a4:1 f4:1 | e4:.75 e4:.75 f4:.5 g4:1 e4:.5 c4:.5 | d4:.75 f4:.75 d4:.5 f4:2 | a4:.75 a4:.75 bb4:.5 c5:1 a4:1 | g4:.75 g4:.75 a4:.5 g4:1 e4:1 | f4:.75 d4:.75 f4:.5 d4:1 bb3:1 | c4:4' },
    { id: 'p-bossa', titulo: 'Bossa do Fim de Tarde', sub: 'bossa nova, com sétimas', bpm: 96, ac: 'Dm7 G7 C7M A7 Dm7 G7 C7M C7M',
      mel: 'f4:1.5 e4:.5 d4:1 a4:1 | g4:1.5 f4:.5 d4:1 b3:1 | e4:1.5 d4:.5 c4:1 g4:1 | g4:1.5 e4:.5 c#4:2 | f4:1 a4:.5 c5:1.5 a4:1 | b4:1.5 a4:.5 g4:1 f4:1 | e4:3 r:1 | c4:4' }
  ];
  const acs = s => s.trim().split(/\s+/).map(n => ({ a: leAcorde(n), letra: '', secao: '' }));
  const mel = (m, ac) => () => montaPeca({ mel: m, ac: ac || '' }, 'melodia').map(e => ({ ...e, rotulo: '' }));
  const AULAS = [
    { id: 'a1', titulo: 'O Dó e os vizinhos', dica: 'O Dó fica logo à esquerda do grupo de duas teclas pretas. Polegar direito nele.', bpm: 60, faz: mel('c4:1 d4:1 e4:1 r:1 e4:1 d4:1 c4:1 r:1 c4:1 e4:1 d4:1 e4:1 c4:2 c4:2') },
    { id: 'a2', titulo: 'Cinco dedos', dica: 'Um dedo para cada tecla, de Dó a Sol. A mão não sai do lugar.', bpm: 66, faz: mel('c4:1 d4:1 e4:1 f4:1 g4:2 g4:2 g4:1 f4:1 e4:1 d4:1 c4:2 c4:2 c4:1 e4:1 g4:1 e4:1 d4:1 f4:1 e4:1 d4:1 c4:4') },
    { id: 'a3', titulo: 'Três acordes: C, F e G', dica: 'Três notas juntas. Repare que a mão quase não anda: só os dedos trocam.', bpm: 60, faz: () => montaAcordes(acs('C C F C G C F G C')) },
    { id: 'a4', titulo: 'Acordes menores', dica: 'O menor tem a nota do meio meio tom abaixo. É a cor triste da MPB.', bpm: 60, faz: () => montaAcordes(acs('Am Am Dm Am Em Am Dm Em Am')) },
    { id: 'a5', titulo: 'A volta de quatro acordes', dica: 'C, G, Am e F em roda. Esta volta, mudando a ordem e o tom, sustenta boa parte do pop e do rock.', bpm: 66, faz: () => montaAcordes(acs('C G Am F C G Am F C')) },
    { id: 'a6', titulo: 'Mão esquerda no baixo', dica: 'A esquerda toca a nota que dá nome ao acorde. Em azul: mão esquerda. Em amarelo: direita.', bpm: 60, faz: () => montaAcordes(acs('C G Am F C F G C'), { jeito: 'baixo' }) },
    { id: 'a7', titulo: 'Baixo, depois acorde', dica: 'Esquerda no tempo 1, direita no tempo 3. É o acompanhamento para cantar junto.', bpm: 72, faz: () => montaAcordes(acs('C Am F G C Am F G C'), { jeito: 'pingo' }) },
    { id: 'a8', titulo: 'Dedilhado de balada', dica: 'O baixo e depois as notas do acorde, uma por uma, de baixo para cima.', bpm: 76, faz: () => montaAcordes(acs('C G Am F C G F C'), { jeito: 'dedilhado' }) },
    { id: 'a9', titulo: 'Teclas pretas: Sol e Ré', dica: 'O acorde de D usa o Fá sustenido. Com G, D, Em e C você já toca muito rock nacional.', bpm: 66, faz: () => montaAcordes(acs('G D Em C G D C D G')) },
    { id: 'a10', titulo: 'Sétimas de bossa', dica: 'Quatro notas por acorde. Toque leve, sem pressa.', bpm: 66, faz: () => montaAcordes(acs('Dm7 G7 C7M C7M Dm7 G7 C7M A7 Dm7 G7 C7M'), { cheio: true }) }
  ];
  const PEDIDAS = [
    ['Legião Urbana', ['Eduardo e Mônica', 'Tempo Perdido', 'Pais e Filhos', 'Será']],
    ['Marisa Monte', ['Ainda Bem', 'Beija Eu', 'Amor I Love You', 'Não Vá Embora']],
    ['Titãs', ['Epitáfio', 'Enquanto Houver Sol', 'Sonífera Ilha', 'Marvin']]
  ];

  /* ---------- MIDI / karaokê ---------- */
  function leMidi(ab) {
    const v = new DataView(ab), u = new Uint8Array(ab); const tag = i => String.fromCharCode(u[i], u[i + 1], u[i + 2], u[i + 3]);
    let ini = 0; if (tag(0) === 'RIFF') ini = 20;
    if (tag(ini) !== 'MThd') throw new Error('Este arquivo não é um MIDI.');
    const nt = v.getUint16(ini + 10), div = v.getUint16(ini + 12); if (div & 0x8000) throw new Error('Este MIDI usa um formato de tempo que eu não leio.');
    let i = ini + 8 + v.getUint32(ini + 4), bpm = 0, comp = 4; const notas = [], nomes = {}, prog = {}; const letras = [];
    for (let tr = 0; tr < nt && i + 8 <= u.length; tr++) {
      const len = v.getUint32(i + 4), fim = Math.min(u.length, i + 8 + len); if (tag(i) !== 'MTrk') { i = fim; tr--; continue; }
      i += 8; let t = 0, st = 0; const ab = new Map(); const vl = () => { let x = 0, b; do { b = u[i++]; x = (x << 7) | (b & 127); } while (b & 128 && i < fim); return x; };
      while (i < fim) {
        t += vl(); let b = u[i]; if (b & 128) { i++; if (b < 0xf0) st = b; } else b = st;
        if (b === 0xff) { const ty = u[i++], l = vl(); const s = new TextDecoder('latin1').decode(u.slice(i, i + l)); if (ty === 0x51 && !bpm) bpm = 6e7 / ((u[i] << 16) | (u[i + 1] << 8) | u[i + 2]); if (ty === 0x58 && !t) comp = u[i] * 4 / (1 << u[i + 1]); if (ty === 3) nomes[tr] = s; if ((ty === 5 || ty === 1) && t > 0 && !/^@/.test(s)) letras.push({ t: t / div, s, ty }); i += l; continue; }
        if (b === 0xf0 || b === 0xf7) { const l = vl(); i += l; continue; }
        const c = b & 15, k = b >> 4, x = u[i++]; let y = 0; if (k !== 12 && k !== 13) y = u[i++];
        if (k === 12) { if (prog[tr + ':' + c] === undefined) prog[tr + ':' + c] = x; }
        else if (k === 9 && y) { const n = { t: t / div, d: 0, m: x, k: tr + ':' + c, c }; (ab.get(c * 128 + x) || ab.set(c * 128 + x, []).get(c * 128 + x)).push(n); notas.push(n); }
        else if (k === 8 || k === 9) { const n = (ab.get(c * 128 + x) || []).shift(); if (n) n.d = t / div - n.t; }
      }
      i = fim;
    }
    const g = {}; for (const n of notas) if (n.c !== 9) (g[n.k] = g[n.k] || []).push(n);
    const faixas = Object.entries(g).filter(([, l]) => l.length >= 8).map(([k, l]) => {
      l.sort((a, b) => a.t - b.t || b.m - a.m); const med = l.reduce((a, n) => a + n.m, 0) / l.length; const ts = new Set(l.map(n => n.t.toFixed(2))).size;
      const nome = (nomes[k.split(':')[0]] || '').trim(); const mono = ts / l.length, p = prog[k] ?? 0;
      let pts = mono * 3 + (med > 57 && med < 82 ? 2 : 0) + Math.min(1, l.length / 200) - (p >= 32 && p < 40 ? 4 : 0); if (/mel|voc|voz|vox|cant|lead|sing/i.test(nome)) pts += 5;
      return { k, nome: nome || 'Faixa ' + (+k.split(':')[0] + 1), q: l.length, med, pts, baixo: (p >= 32 && p < 40) || /bass|baixo/i.test(nome), l: l.map(n => [+(n.t).toFixed(3), +(n.d || .5).toFixed(3), n.m]) };
    }).sort((a, b) => b.pts - a.pts);
    if (!faixas.length) throw new Error('Não achei notas neste arquivo.');
    const ty = letras.filter(x => x.ty === 5).length > 20 ? 5 : 1, lt = letras.filter(x => x.ty === ty); 
    return { bpm: Math.round(bpm || 100), comp: comp || 4, faixas: faixas.slice(0, 8), letras: lt.length > 20 ? lt.map(x => [+x.t.toFixed(3), x.s]) : [] };
  }
  function montaMidi(md, { faixa = 0, jeito = 'melodia' } = {}) {
    const F = md.faixas[faixa] || md.faixas[0]; const ev = [];
    const perto = t => { const e = ev[ev.length - 1]; return e && t - e.t < .09 ? e : null; };
    for (const [t, d, m] of F.l) { const e = perto(t); if (e) { if (jeito === 'tudo' && e.n.length < 4) e.n.push({ m, h: 'd' }); else if (m > e.n[0].m) { e.n[0].m = m; } e.d = Math.max(e.d, d); } else ev.push({ t, d, n: [{ m, h: 'd' }] }); }
    /* dobra por oitavas inteiras para caber no meio do teclado */
    const med = ev.reduce((a, e) => a + e.n[0].m, 0) / ev.length, desl = Math.round((67 - med) / 12) * 12;
    for (const e of ev) { for (const n of e.n) { n.m += desl; while (n.m < 55) n.m += 12; while (n.m > 86) n.m -= 12; } e.n = e.n.filter((n, i) => e.n.findIndex(z => z.m === n.m) === i); }
    if (jeito === 'baixo') { const B = md.faixas.find(f => f.baixo && f !== F); if (B) { let comp = -1; for (const [t, d, m0] of B.l) { const c = Math.floor(t / md.comp + .02); if (c === comp) continue; comp = c; let m = m0; while (m < 41) m += 12; while (m > 52) m -= 12; const alvo = ev.find(e => Math.abs(e.t - t) < .12); if (alvo) alvo.n.push({ m, h: 'e' }); else ev.push({ t, d: Math.max(d, 1), n: [{ m, h: 'e' }] }); } ev.sort((a, b) => a.t - b.t); } }
    const t0 = Math.floor(ev[0].t / md.comp) * md.comp; let li = 0; const L = md.letras, frases = []; let f = null;
    for (const [t, s] of L) { if (!f || /^[\\/\r\n]/.test(s) || f.s.length > 46) { f = { t, s: '' }; frases.push(f); } f.s += s.replace(/^[\\/\r\n]+/, ''); }
    for (const e of ev) { while (li + 1 < frases.length && frases[li + 1].t <= e.t + .1) li++; e.letra = frases[li] && frases[li].t <= e.t + .1 ? frases[li].s.trim() : ''; e.t -= t0; e.rotulo = ''; }
    return ev;
  }
  const api = { nomePT, midi, leAcorde, transpoe, leCifra, tomFacil, montaAcordes, montaPeca, leMidi, montaMidi, PECAS, AULAS, PEDIDAS, LET };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Musica = api;
})(this);
