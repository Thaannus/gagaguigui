/* Ouvido: descobre quais teclas do piano acabaram de ser tocadas.
   Trabalha com a "energia nova" do som (agora menos 0,2 s atrás), então nota que
   ainda está soando pelo pedal não conta de novo. Serve no navegador e no Node (testes). */
(function (raiz) {
  const N = 16384, M = 8192, LO = 33, HI = 96, H = 6;
  const PESO = [1, .8, .6, .45, .35, .3];
  function fabricaFFT(n) {
    const rev = new Uint32Array(n), c = new Float64Array(n / 2), s = new Float64Array(n / 2);
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
    for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = Math.sin(2 * Math.PI * i / n); }
    const jan = new Float64Array(n); let soma = 0;
    for (let i = 0; i < n; i++) { jan[i] = .5 - .5 * Math.cos(2 * Math.PI * i / n); soma += jan[i]; }
    const re = new Float64Array(n), im = new Float64Array(n);
    return function (buf, ini, saida) {
      for (let i = 0; i < n; i++) { re[rev[i]] = buf[ini + i] * jan[i]; im[i] = 0; }
      for (let t = 2; t <= n; t <<= 1) {
        const m = t >> 1, p = n / t;
        for (let i = 0; i < n; i += t) for (let j = 0, k = 0; j < m; j++, k += p) {
          const a = i + j, b = a + m, x = re[b] * c[k] + im[b] * s[k], y = im[b] * c[k] - re[b] * s[k];
          re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
        }
      }
      for (let i = 0; i < saida.length; i++) saida[i] = Math.hypot(re[i], im[i]) * 2 / soma;
    };
  }
  class Ouvido {
    constructor(sr) {
      this.sr = sr; this.fA = fabricaFFT(N); this.fB = fabricaFFT(M); this.fC = fabricaFFT(1024);
      this.curtos = []; this.fluxos = []; this.ataque = -9; this.tAnt = null;
      this.hist = []; this.ruido = 1e-5; this.nivel = 0; this.maxRec = 0;
    }
    /* martelada: salto de energia em muitas frequências ao mesmo tempo (serve para nota repetida) */
    procuraAtaque(buf, t) {
      const passo = Math.round(this.sr * .01), novas = this.tAnt === null ? 1 : Math.min(12, Math.round((t - this.tAnt) * 100)); this.tAnt = t;
      const g = 60 / Math.max(this.maxRec, 2e-4), i0 = Math.ceil(300 * 1024 / this.sr), i1 = Math.floor(5000 * 1024 / this.sr);
      for (let q = novas - 1; q >= 0; q--) {
        const X = new Float32Array(i1); this.fC(buf, N - 1024 - q * passo, X); this.curtos.push(X); if (this.curtos.length > 3) this.curtos.shift();
        let f = 0; const Y = this.curtos[0]; for (let i = i0; i < i1; i++) { const d = Math.log1p(g * X[i]) - Math.log1p(g * Y[i]); if (d > 0) f += d; } f /= i1 - i0;
        const F = this.fluxos, m = F.slice().sort((a, b) => a - b)[F.length >> 1] || 0; F.push(f); if (F.length > 30) F.shift();
        if (f > m * 2.2 + .12 && t - q * .01 - this.ataque > .12) this.ataque = t - q * .01;
      }
    }
    /* a tecla p está soando agora (nova ou não)? */
    soa(p) {
      const grave = p < 57, d = grave ? this.A : this.B, n = grave ? N : M, v = f => { const b = f * n / this.sr, r = Math.max(1, b * .02); let m = 0; for (let i = Math.round(b - r); i <= b + r; i++) m = Math.max(m, d[i] || 0); return m; };
      const f0 = 440 * Math.pow(2, (p - 69) / 12); let mx = 0; for (let i = 4; i < d.length; i++) if (d[i] > mx) mx = d[i]; return Math.max(v(f0), p < 50 ? v(2 * f0) : 0) > mx * .12;
    }
    /* buf: as últimas N amostras; t: segundos. Devolve [{p, s}] das teclas recém-tocadas, mais forte primeiro */
    quadro(buf, t) {
      const lim = f => Math.min(Math.ceil(5200 / this.sr * f), f / 2);
      const A = new Float32Array(lim(N)), B = new Float32Array(lim(M));
      this.fA(buf, 0, A); this.fB(buf, N - M, B);
      let e = 0; for (let i = N - 2048; i < N; i++) e += buf[i] * buf[i];
      this.nivel = Math.sqrt(e / 2048);
      this.procuraAtaque(buf, t); this.A = A; this.B = B;
      this.hist.push({ t, A, B }); while (this.hist.length > 2 && this.hist[1].t <= t - .2) this.hist.shift();
      const v = this.hist[0]; if (v.t > t - .12) return [];
      const dif = (x, y) => { const d = new Float32Array(x.length); for (let i = 1; i < x.length - 1; i++) { const o = Math.max(y[i - 1], y[i], y[i + 1]); d[i] = Math.max(0, x[i] - 1.05 * o); } return d; };
      const dA = dif(A, v.A), dB = dif(B, v.B);
      let mx = 0; for (let i = 4; i < dB.length; i++) if (dB[i] > mx) mx = dB[i];
      /* piso de ruído: desce rápido, sobe devagar */
      const ord = Float32Array.from(B).sort(), med = ord[ord.length >> 1];
      this.ruido += (med - this.ruido) * (med < this.ruido ? .2 : .01);
      this.maxRec = Math.max(mx, this.maxRec * .985);
      const piso = Math.max(6e-5, this.ruido * 7, this.maxRec * .045);
      if (mx < piso) return [];
      const pico = (d, n, f) => {
        const b = f * n / this.sr, r = Math.max(1, b * .024), i0 = Math.max(1, Math.round(b - r)), i1 = Math.min(d.length - 2, Math.round(b + r));
        let m = 0, im = -1; for (let i = i0; i <= i1; i++) if (d[i] > m) { m = d[i]; im = i; }
        if (im < 0 || d[im - 1] > m || d[im + 1] > m) return [0, -1];
        const l = d[im - 1], q = d[im + 1], x = im + .5 * (l - q) / (l - 2 * m + q || 1);
        return Math.abs(1200 * Math.log2(x / b)) < Math.max(45, 1200 * Math.log2(1 + .45 / b)) ? [m, im] : [0, -1];
      };
      const achadas = []; let s1 = 0;
      for (let volta = 0; volta < 7; volta++) {
        let melhor = null;
        for (let p = LO; p <= HI; p++) {
          if (achadas.some(a => a.p === p)) continue;
          const f0 = 440 * Math.pow(2, (p - 69) / 12), grave = p < 57, d = grave ? dA : dB, n = grave ? N : M;
          const a = [], k = []; let s = 0;
          for (let h = 1; h <= H; h++) {
            const f = f0 * h * Math.sqrt(1 + .0004 * h * h); if (f > 5000) { a.push(0); k.push(-1); continue; }
            const [m, i] = pico(d, n, f); a.push(m); k.push(i); s += PESO[h - 1] * m;
          }
          /* precisa da fundamental; no grave o celular quase não a capta, então valem 2º e 3º juntos */
          if (a[0] < piso && !(p < 50 && a[1] > piso && a[2] > piso * .8)) continue;
          if (p >= 50 && a[0] < .12 * Math.max(a[1], a[2], a[3])) continue;
          if (p < 50 && a[0] < piso && a[2] < .15 * a[1]) continue;
          if (!melhor || s > melhor.s) melhor = { p, s, a, k, d, n, f0 };
        }
        if (!melhor) break;
        if (!volta) s1 = melhor.s; else if (melhor.s < s1 * .09) break;
        achadas.push({ p: melhor.p, s: melhor.s, a: melhor.a });
        /* tira do som o que essa nota explica */
        for (const [d, n] of [[dA, N], [dB, M]]) for (let h = 1; h <= 10; h++) {
          const f = melhor.f0 * h * Math.sqrt(1 + .0004 * h * h), b = f * n / this.sr; if (b > d.length - 4) break;
          const a = melhor.a, viz = h <= H ? (h === 1 ? a[0] : Math.min(a[h - 1], 1.25 * Math.max(a[h - 2], h < H ? a[h] : 0))) : a[H - 1];
          for (let i = Math.max(0, Math.floor(b) - 3); i <= Math.ceil(b) + 3; i++) d[i] = h === 1 ? 0 : Math.max(0, d[i] - 1.1 * viz);
        }
      }
      return achadas;
    }
  }
  Ouvido.N = N;
  /* Juiz: recebe o que o Ouvido achou e diz se é o que a música está pedindo */
  class Juiz {
    pede(notas, oitava) { this.n = notas; this.oitava = oitava; this.vis = new Map(); this.max = 0; this.conta = new Map(); this.ok = new Set(); this.pronto = !notas.length; }
    passo(achadas, t, ouvido, repete, forte) { /* repete: só contam marteladas depois deste instante */
      if (t - (this.tMax || 0) > .45) { this.max = 0; }
      for (const [p, v] of this.vis) if (t - v.t > .55) this.vis.delete(p);
      for (const a of achadas) {
        if (a.s > this.max) { this.max = a.s; this.tMax = t; }
        const v = this.vis.get(a.p) || { s: 0, c: 0 }; v.s = Math.max(v.s, a.s); v.c++; v.t = t; this.vis.set(a.p, v);
      }
      const so = this.n.length === 1, alvo = new Set(this.n.map(x => x % 12));
      const forca = (cond) => { let m = 0; for (const [p, v] of this.vis) if (v.c >= 2 && cond(p)) m = Math.max(m, v.s); return m; };
      this.ok = new Set();
      for (const e of this.n) {
        const exata = forca(p => p === e);
        const outra = this.oitava || e < 48 ? forca(p => p !== e && (p - e) % 12 === 0 && Math.abs(p - e) <= 24) : 0;
        const rival = forca(p => p >= 50 && !alvo.has(p % 12) && [1, 11].includes((((p - e) % 12) + 12) % 12) && Math.abs(p - e) <= 14);
        const s = Math.max(exata >= this.max * (so ? .42 : .1) ? exata : 0, outra >= this.max * (so ? .5 : .24) ? outra : 0);
        if (s > 0 && s > rival * (e < 55 ? .5 : 1)) this.ok.add(e);
      }
      /* oitavas do mesmo acorde se escondem uma na outra */
      for (const e of this.n) if (!this.ok.has(e) && this.n.some(x => x !== e && (e - x) % 12 === 0 && this.ok.has(x))) this.ok.add(e);
      const faltam = this.n.filter(e => !this.ok.has(e));
      const intruso = forca(p => p >= 52 && !alvo.has(p % 12)), menor = Math.min(...this.n.filter(e => e >= 52).map(e => forca(p => (p - e) % 12 === 0)), 1e9);
      const abaixo = so ? forca(p => p < this.n[0] && !alvo.has(p % 12)) : 0;
      const sujo = so ? abaixo > this.max * .8 : intruso > this.max * .3 && intruso > menor * 1.3;
      this.pronto = !sujo && (!faltam.length || (this.n.length >= 4 && faltam.length === 1 && faltam[0] < 57));
      /* mesma nota de novo: vale a martelada, desde que não tenha vindo outra tecla junto */
      if (!this.pronto && repete && t - ouvido.ataque > .06 && t - ouvido.ataque < .3 && ouvido.ataque > repete && intruso < .35 * Math.max(this.max, forte || 0) && this.n.every(e => ouvido.soa(e) || (this.oitava && (ouvido.soa(e + 12) || ouvido.soa(e - 12))))) { this.pronto = true; this.ok = new Set(this.n); }
      let errada = null; const f = achadas[0];
      if (f && f.p >= 54 && f.s >= this.max * .8 && !alvo.has(f.p % 12) && this.n.some(e => e >= 54)) {
        const c = (this.conta.get(f.p) || 0) + 1; this.conta.set(f.p, c); if (c === 4) errada = f.p;
      }
      return { ok: this.ok, pronto: this.pronto, errada };
    }
  }
  Ouvido.Juiz = Juiz;
  if (typeof module !== 'undefined') module.exports = Ouvido; else raiz.Ouvido = Ouvido;
})(this);
