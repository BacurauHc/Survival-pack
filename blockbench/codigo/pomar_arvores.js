(function () {
  const P = window.PA2;
  const R2 = v => Math.round(v * 100) / 100;
  const arr = c => ({ ...c, f: c.f.map(R2), t: c.t.map(R2) });

  // ---------- peças ----------
  // galho que sai do ponto p, girado no eixo x ou z; devolve o cubo e a ponta
  function galho(n, p, eixo, ang, len, w) {
    const a = ang * Math.PI / 180;
    const fim = eixo === 'z' ? [p[0] - Math.sin(a) * len, p[1] + Math.cos(a) * len, p[2]]
      : eixo === 'x' ? [p[0], p[1] + Math.cos(a) * len, p[2] + Math.sin(a) * len] : [p[0], p[1] + len, p[2]];
    const c = { n, f: [p[0] - w / 2, p[1], p[2] - w / 2], t: [p[0] + w / 2, p[1] + len, p[2] + w / 2], m: 'casca' };
    if (eixo && ang) c.rot = [eixo, ang, p.slice()];
    return { c: arr(c), fim };
  }
  // tronco afinando, com raízes aparentes
  function tronco(x, z, alt, w, raiz) {
    const out = [
      { n: 'tronco_base', f: [x - w / 2 - 0.25, 0, z - w / 2 - 0.25], t: [x + w / 2 + 0.25, alt * 0.3, z + w / 2 + 0.25], m: 'casca' },
      { n: 'tronco', f: [x - w / 2, 0, z - w / 2], t: [x + w / 2, alt * 0.8, z + w / 2], m: 'casca' },
      { n: 'tronco_alto', f: [x - w / 2 + 0.2, alt * 0.75, z - w / 2 + 0.2], t: [x + w / 2 - 0.2, alt, z + w / 2 - 0.2], m: 'casca' },
    ];
    if (raiz) {
      const L = raiz, h = 0.8;
      out.push({ n: 'raiz_o', f: [x - w / 2 - L, 0, z - 0.45], t: [x - w / 2 + 0.3, h, z + 0.45], m: 'casca', rot: ['z', -22.5, [x - w / 2, 0, z]] });
      out.push({ n: 'raiz_l', f: [x + w / 2 - 0.3, 0, z - 0.45], t: [x + w / 2 + L, h, z + 0.45], m: 'casca', rot: ['z', 22.5, [x + w / 2, 0, z]] });
      out.push({ n: 'raiz_n', f: [x - 0.45, 0, z - w / 2 - L], t: [x + 0.45, h, z - w / 2 + 0.3], m: 'casca', rot: ['x', 22.5, [x, 0, z - w / 2]] });
      out.push({ n: 'raiz_s', f: [x - 0.45, 0, z + w / 2 - 0.3], t: [x + 0.45, h, z + w / 2 + L], m: 'casca', rot: ['x', -22.5, [x, 0, z + w / 2]] });
    }
    return out.map(arr);
  }
  // copa arredondada: fatias em cruz seguindo uma elipse; a segunda fatia fica um fio abaixo para não brigar com a primeira
  let lobo = 0;
  function bola(nome, cx, cy, cz, rx, ry, rz, passos, mat) {
    const out = []; const j = ((lobo++ * 7) % 5) * 0.03; cy += j; cx += j; cz -= j;
    const h = (2 * ry) / passos;
    for (let i = 0; i < passos; i++) {
      const y0 = cy - ry + i * h, y1 = y0 + h, ym = (y0 + y1) / 2;
      const k = Math.sqrt(Math.max(0.08, 1 - Math.pow((ym - cy) / ry, 2)));
      const wx = rx * k, wz = rz * k;
      const m = i === passos - 1 ? 'folhas_claras' : i === 0 ? 'folhas_escuras' : (mat || 'folhas');
      out.push({ n: nome + '_' + i + 'a', f: [cx - wx, y0, cz - wz * 0.7], t: [cx + wx, y1, cz + wz * 0.7], m, caixa: 1 });
      out.push({ n: nome + '_' + i + 'b', f: [cx - wx * 0.7, y0 + 0.04, cz - wz], t: [cx + wx * 0.7, y1 - 0.04, cz + wz], m, caixa: 1 });
      // fatia girada 45° para arredondar os cantos
      const d = (wx + wz) / 2 * 0.86;
      if (d > 1.5) out.push({ n: nome + '_' + i + 'c', f: [cx - d * 0.7, y0 + 0.08, cz - d * 0.7], t: [cx + d * 0.7, y1 - 0.08, cz + d * 0.7], m, rot: ['y', 45, [cx, ym, cz]] });
    }
    return out.map(arr);
  }
  const copa = lobos => lobos.flatMap((l, i) => bola('copa' + i, ...l));

  // pontos na superfície externa de um conjunto de caixas
  function pontos(caixas, n, seed, opts) {
    opts = opts || {};
    caixas = caixas.filter(b => !b.rot);
    const r = P.rng(seed);
    const dentro = p => caixas.some(b => p[0] > b.f[0] && p[0] < b.t[0] && p[1] > b.f[1] && p[1] < b.t[1] && p[2] > b.f[2] && p[2] < b.t[2]);
    const out = []; let guard = 0;
    const faces = opts.faces || ['up', 'north', 'south', 'east', 'west'];
    while (out.length < n && guard++ < 8000) {
      const b = caixas[Math.floor(r() * caixas.length)];
      const dx = b.t[0] - b.f[0], dy = b.t[1] - b.f[1], dz = b.t[2] - b.f[2];
      const area = { up: dx * dz, down: dx * dz, north: dx * dy, south: dx * dy, east: dz * dy, west: dz * dy };
      const tot = faces.reduce((a, f) => a + area[f], 0); let pick = r() * tot, face = faces[0];
      for (const f of faces) { pick -= area[f]; if (pick <= 0) { face = f; break; } }
      const p = [b.f[0] + r() * dx, b.f[1] + r() * dy, b.f[2] + r() * dz];
      const nrm = { up: [0, 1, 0], down: [0, -1, 0], north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0] }[face];
      if (face === 'up') p[1] = b.t[1]; if (face === 'down') p[1] = b.f[1];
      if (face === 'north') p[2] = b.f[2]; if (face === 'south') p[2] = b.t[2];
      if (face === 'east') p[0] = b.t[0]; if (face === 'west') p[0] = b.f[0];
      if (opts.minY !== undefined && p[1] < opts.minY) continue;
      if (opts.maxY !== undefined && p[1] > opts.maxY) continue;
      if (dentro([p[0] + nrm[0] * 0.3, p[1] + nrm[1] * 0.3, p[2] + nrm[2] * 0.3])) continue;
      if (out.some(o => Math.hypot(o.p[0] - p[0], o.p[1] - p[1], o.p[2] - p[2]) < (opts.sep || 2.5))) continue;
      out.push({ p, nrm, face, k: out.length });
    }
    return out;
  }
  // tufo recortado em cruz (dois planos a 45°), metade enterrado na copa
  function tufos(pts, tam, nome) {
    const out = [];
    pts.forEach(({ p, nrm }, i) => {
      const c = [p[0] + nrm[0] * tam * 0.2, p[1] + nrm[1] * tam * 0.25 + 0.3, p[2] + nrm[2] * tam * 0.2];
      const s = tam / 2;
      out.push({ n: (nome || 'tufo') + '_' + i + 'a', f: [c[0] - s, c[1] - s, c[2]], t: [c[0] + s, c[1] + s, c[2]], m: 'tufo', plano: 'z', rot: ['y', 45, c] });
      out.push({ n: (nome || 'tufo') + '_' + i + 'b', f: [c[0], c[1] - s, c[2] - s], t: [c[0], c[1] + s, c[2] + s], m: 'tufo', plano: 'x', rot: ['y', 45, c] });
    });
    return out.map(arr);
  }
  // flor recortada em cruz, colada na superfície
  function flores(pts, tam, idx, nome) {
    const out = [];
    pts.forEach(({ p, nrm }, i) => {
      const c = [p[0] + nrm[0] * 0.35, p[1] + nrm[1] * 0.35, p[2] + nrm[2] * 0.35], s = tam / 2;
      out.push({ n: (nome || 'flor') + '_' + i + 'a', f: [c[0] - s, c[1] - s, c[2]], t: [c[0] + s, c[1] + s, c[2]], m: { sprite: idx }, plano: 'z', rot: ['y', 45, c] });
      out.push({ n: (nome || 'flor') + '_' + i + 'b', f: [c[0], c[1] - s, c[2] - s], t: [c[0], c[1] + s, c[2] + s], m: { sprite: idx }, plano: 'x', rot: ['y', 45, c] });
    });
    return out.map(arr);
  }
  // cubinho centrado num ponto, afundado um pouco na superfície
  function bolinhas(pts, tam, sw, nome, alto, afunda) {
    const h = alto || tam, k = afunda === undefined ? 0.15 : afunda;
    return pts.map(({ p, nrm }, i) => {
      const c = [p[0] + nrm[0] * tam * k, p[1] + nrm[1] * h * k, p[2] + nrm[2] * tam * k];
      return arr({ n: nome + '_' + i, f: [c[0] - tam / 2, c[1] - h / 2, c[2] - tam / 2], t: [c[0] + tam / 2, c[1] + h / 2, c[2] + tam / 2], m: sw });
    });
  }
  // pendurado: cabinho para baixo e a fruta embaixo (p = ponto na face de baixo da copa)
  function pendentes(pts, fruta, nome) {
    const out = [];
    pts.forEach(({ p }, i) => {
      const cabo = fruta.cabo + (i % 3) * 0.4;
      out.push(arr({ n: nome + '_cabo_' + i, f: [p[0] - 0.12, p[1] - cabo, p[2] - 0.12], t: [p[0] + 0.12, p[1] + 0.1, p[2] + 0.12], m: fruta.swCabo }));
      const [w, h, d] = fruta.tam;
      out.push(arr({ n: nome + '_' + i, f: [p[0] - w / 2, p[1] - cabo - h, p[2] - d / 2], t: [p[0] + w / 2, p[1] - cabo, p[2] + d / 2], m: fruta.sw }));
      if (fruta.extra) out.push(...fruta.extra(p, cabo, i).map(arr));
    });
    return out;
  }
  // saquinho de viveiro (escala cheia)
  function saco() {
    return [
      { n: 'saco', f: [4.5, 0, 5], t: [11.5, 4.5, 11], m: 0 },
      { n: 'saco_b', f: [5, 0, 4.5], t: [11, 4.5, 11.5], m: 0 },
      { n: 'saco_dobra', f: [4.25, 4.25, 4.75], t: [11.75, 5.25, 11.25], m: 1 },
      { n: 'saco_dobra_b', f: [4.75, 4.3, 4.25], t: [11.25, 5.2, 11.75], m: 1 },
      { n: 'terra', f: [5, 5, 5], t: [11, 5.3, 11], m: 2 },
      { n: 'torrao', f: [6.5, 5.2, 7.5], t: [7.5, 5.6, 8.5], m: 2 },
    ].map(arr);
  }
  // folha solta: plano quase deitado, girado 22.5/45 para fora, apontando na direção dada
  function folhaSolta(n, base, dir, comp, larg, incl) {
    const [x, y, z] = base; const s = larg / 2; const ang = incl === undefined ? 22.5 : incl;
    // dir: 'n','s','l','o'
    if (dir === 'n') return arr({ n, f: [x - s, y, z - comp], t: [x + s, y, z], m: 'folha', plano: 'y', rot: ['x', ang, [x, y, z]] });
    if (dir === 's') return arr({ n, f: [x - s, y, z], t: [x + s, y, z + comp], m: 'folha', plano: 'y', rot: ['x', -ang, [x, y, z]], uvRot: 180 });
    if (dir === 'l') return arr({ n, f: [x, y, z - s], t: [x + comp, y, z + s], m: 'folha', plano: 'y', rot: ['z', ang, [x, y, z]], uvRot: 90 });
    return arr({ n, f: [x - comp, y, z - s], t: [x, y, z + s], m: 'folha', plano: 'y', rot: ['z', -ang, [x, y, z]], uvRot: 270 });
  }
  // folha deitada na diagonal (girada 45° no eixo y)
  function folhaDiag(n, base, dir, comp, larg) {
    const [x, y, z] = base, s = larg / 2;
    const c = dir === 'n' ? { f: [x - s, y, z - comp], t: [x + s, y, z] } : dir === 's' ? { f: [x - s, y, z], t: [x + s, y, z + comp], uvRot: 180 }
      : dir === 'l' ? { f: [x, y, z - s], t: [x + comp, y, z + s], uvRot: 90 } : { f: [x - comp, y, z - s], t: [x, y, z + s], uvRot: 270 };
    return arr({ n, ...c, m: 'folha', plano: 'y', rot: ['y', 45, [x, y, z]] });
  }
  // folhagem de muda: camadas alternando folhas inclinadas (cruz) e deitadas (diagonal)
  function mudaCopa(x, y0, z, camadas, comp, larg, nome, topo) {
    const out = []; const dirs = ['n', 'l', 's', 'o'];
    for (let k = 0; k < camadas; k++) {
      const y = y0 + k * 0.85, f = 1 - k * 0.12;
      dirs.forEach((d, i) => out.push(k % 2 === 0
        ? folhaSolta((nome || 'f') + k + d, [x, y + i * 0.04, z], d, comp * f, larg * f, k === camadas - 1 ? 45 : 22.5)
        : folhaDiag((nome || 'f') + k + d, [x, y + i * 0.04, z], d, comp * f, larg * f)));
    }
    const yt = y0 + camadas * 0.85 - 0.3;
    const tp = topo !== undefined ? comp * 0.45 : comp * 0.75;
    const pa = folhaEmPe((nome || 'f') + 'pa', [x, yt, z], tp, 'z'), pb = folhaEmPe((nome || 'f') + 'pb', [x, yt, z], tp, 'x');
    if (topo !== undefined) { pa.m = { sprite: topo }; pb.m = { sprite: topo }; }
    out.push(pa, pb);
    return out;
  }
  // folha em pé (plano vertical), para pontas de broto
  function folhaEmPe(n, c, tam, eixo) {
    const s = tam / 2;
    return eixo === 'x' ? arr({ n, f: [c[0], c[1], c[2] - s], t: [c[0], c[1] + tam, c[2] + s], m: 'folha', plano: 'x', rot: ['y', 45, c] })
      : arr({ n, f: [c[0] - s, c[1], c[2]], t: [c[0] + s, c[1] + tam, c[2]], m: 'folha', plano: 'z', rot: ['y', 45, c] });
  }

  const SACO = { c: ['#2b2d2a', '#34362f'] }, SACO_DOBRA = { c: ['#3a3c36', '#2f312b'] }, TERRA = { c: ['#5b3e27', '#46301d'] };
  const CABO = { c: ['#5f7a2a', '#4f6a22'] };
  const S = {};

  // ================= LARANJEIRA =================
  {
    lobo = 0;
    const g = [];
    const b1 = galho('galho_o', [8, 5.5, 8], 'z', 22.5, 6, 1.1), b2 = galho('galho_l', [8, 6, 8], 'z', -22.5, 6, 1.1);
    const b3 = galho('galho_n', [8, 6.5, 8], 'x', -22.5, 5.5, 1), b4 = galho('galho_s', [8, 5, 8], 'x', 22.5, 6.5, 1);
    const b5 = galho('guia', [8, 7, 8], null, 0, 7, 1);
    g.push(b1.c, b2.c, b3.c, b4.c, b5.c);
    const lob = copa([
      [8, 15, 8, 7, 4.8, 7, 5],
      [3.6, 13, 8.3, 4, 3.4, 4.2, 3], [12.5, 13.3, 7.6, 4, 3.5, 4, 3],
      [8.2, 12.8, 3.5, 4.2, 3.3, 4, 3], [7.8, 13.1, 12.6, 4.2, 3.4, 4, 3],
      [4.5, 16.4, 4.6, 3.4, 2.8, 3.4, 3], [11.6, 16.2, 11.5, 3.4, 2.8, 3.4, 3],
      [8.3, 19.2, 7.7, 4.2, 2, 4.2, 2],
    ]);
    const base = [...tronco(8, 8, 8, 1.9, 1.6), ...g, ...lob];
    const tf = tufos(pontos(lob, 16, 11, { sep: 4.2, minY: 12 }), 3.2);
    const pf = pontos(lob, 30, 101, { minY: 10, sep: 2.6 });
    S.laranjeira = {
      cores: {
        sol: ['#2f6a24', '#3f822f', '#58a040', '#8ccf5c'], sombra: ['#1c4216', '#275a1f', '#336d28', '#3f7d31'],
        casca: ['#6b4a2f', '#5f4129', '#47301d', '#7d5a3a'], topo: ['#5c3f27', '#8a6a48'],
        tufo: ['#2c6322', '#3f822f', '#5aa542', '#8ccf5c'], folha: ['#2f6a24', '#3f822f', '#58a040', '#8ccf5c'],
        amostras: { 0: SACO, 1: SACO_DOBRA, 2: TERRA, 3: CABO,
          4: { tipo: 'estrela', c: ['#fbfaf4', '#f0dc7a'] },
          5: { tipo: 'fruta', c: ['#f28a1a', '#f9a640', '#d06e10'] },
          6: { tipo: 'fruta', c: ['#e9a42a', '#ffd27a', '#bf7a12'] } },
      },
      muda: () => [...saco(),
        { n: 'caule', f: [7.55, 5, 7.55], t: [8.45, 11, 8.45], m: 'casca' },
        { n: 'copinha', f: [6.6, 10.4, 6.6], t: [9.4, 12.6, 9.4], m: 'folhas' },
        ...mudaCopa(8, 8.6, 8, 4, 5.5, 4.2)].map(arr),
      jovem: () => {
        lobo = 3;
        const l = copa([[8, 11.5, 8, 5, 3.8, 5, 3], [5.5, 10.5, 9, 3, 2.5, 3, 2], [10.6, 10.8, 7.2, 3, 2.6, 3, 2], [8.3, 14.6, 7.8, 3, 2, 3, 2]]);
        return [...tronco(8, 8, 8, 1.4, 1), galho('g1', [8, 6, 8], 'z', 22.5, 4, 0.8).c, galho('g2', [8, 6.5, 8], 'x', 22.5, 3.5, 0.8).c, ...l, ...tufos(pontos(l, 8, 21, { sep: 4, minY: 10 }), 2.6)];
      },
      florida: () => [...base, ...tf, ...flores(pf, 1.7, 4)],
      frutos: () => [...base, ...tf, ...bolinhas(pf, 1.8, 5, 'laranja', 1.8, 0.1)],
    };
  }

  // ================= LIMOEIRO (copa aberta e escura) =================
  {
    lobo = 10;
    const b1 = galho('galho_o', [8, 5, 8], 'z', 45, 7, 1), b2 = galho('galho_l', [8, 5.5, 8], 'z', -45, 6.5, 1);
    const b3 = galho('galho_n', [8, 6, 8], 'x', -45, 6, 0.9), b4 = galho('galho_s', [8, 4.5, 8], 'x', 22.5, 8, 0.9);
    const b5 = galho('guia', [8, 6, 8], 'z', -22.5, 10, 0.9);
    const lob = copa([
      [b1.fim[0] - 0.5, b1.fim[1] + 1.5, b1.fim[2], 4, 3.2, 4.2, 3],
      [b2.fim[0] + 0.5, b2.fim[1] + 1.8, b2.fim[2] + 0.4, 4.2, 3.4, 4, 3],
      [b3.fim[0] + 0.3, b3.fim[1] + 1.6, b3.fim[2] - 0.5, 3.8, 3, 4, 3],
      [b4.fim[0], b4.fim[1] + 1.2, b4.fim[2] + 0.4, 4, 3.4, 3.8, 3],
      [b5.fim[0], b5.fim[1] + 1.8, b5.fim[2], 4.6, 3.4, 4.6, 3],
      [6.5, 18.5, 6, 3.2, 2.4, 3.2, 2],
    ]);
    const base = [...tronco(8, 8, 6.5, 1.5, 1.3), b1.c, b2.c, b3.c, b4.c, b5.c, ...lob];
    const tf = tufos(pontos(lob, 16, 12, { sep: 3.8 }), 3);
    const pf = pontos(lob, 26, 202, { minY: 9, sep: 2.6, faces: ['north', 'south', 'east', 'west', 'up'] });
    S.limoeiro = {
      cores: {
        sol: ['#1f4a1b', '#2b5e25', '#3f7a33', '#6aa64e'], sombra: ['#142f12', '#1c3f18', '#24501f', '#2d5c26'],
        casca: ['#5e4a38', '#544232', '#3a2d22', '#6e5844'], topo: ['#4f3e2f', '#7d6650'],
        tufo: ['#1c4318', '#2b5e25', '#3f7a33', '#6aa64e'], folha: ['#24501f', '#2f6528', '#457f38', '#7ab45c'],
        amostras: { 0: SACO, 1: SACO_DOBRA, 2: TERRA, 3: CABO,
          4: { tipo: 'estrela2', c: ['#f9f4f9', '#efe08a', '#c79ad6'] },
          5: { tipo: 'fruta', c: ['#8cc43c', '#cdeb7a', '#5f9424'] } },
      },
      muda: () => [...saco(),
        { n: 'caule', f: [7.6, 5, 7.6], t: [8.4, 11.5, 8.4], m: 'casca' },
        { n: 'galhinho', f: [7.65, 8, 7.65], t: [8.35, 11, 8.35], m: 'casca', rot: ['z', -22.5, [8, 8, 8]] },
        ...mudaCopa(8, 9.4, 8, 3, 5.2, 3.6, 'a'), ...mudaCopa(9.2, 9, 8, 2, 4.2, 3, 'b')].map(arr),
      jovem: () => {
        lobo = 13;
        const a = galho('g1', [8, 4.5, 8], 'z', 22.5, 6, 0.8), b = galho('g2', [8, 5, 8], 'x', -22.5, 5.5, 0.8), c = galho('g3', [8, 4, 8], 'z', -22.5, 6.5, 0.8);
        const l = copa([[a.fim[0], a.fim[1] + 1.2, a.fim[2], 3.2, 2.6, 3.2, 2], [b.fim[0], b.fim[1] + 1, b.fim[2], 3, 2.4, 3, 2], [c.fim[0], c.fim[1] + 1.2, c.fim[2] + 1, 3.2, 2.6, 3, 2]]);
        return [...tronco(8, 8, 5, 1.2, 0.8), a.c, b.c, c.c, ...l, ...tufos(pontos(l, 7, 22, { sep: 3.5 }), 2.4)];
      },
      florida: () => [...base, ...tf, ...flores(pf, 1.7, 4)],
      frutos: () => { const l = bolinhas(pf, 1.3, 5, 'limao', 1.8, 0.1); return [...base, ...tf, ...l, ...l.map((c, i) => arr({ n: 'limao_bico_' + i, f: [(c.f[0] + c.t[0]) / 2 - 0.3, c.f[1] - 0.35, (c.f[2] + c.t[2]) / 2 - 0.3], t: [(c.f[0] + c.t[0]) / 2 + 0.3, c.f[1] + 0.05, (c.f[2] + c.t[2]) / 2 + 0.3], m: 5 }))]; },
    };
  }

  // ================= MANGUEIRA (copa grande e larga) =================
  {
    lobo = 20;
    const gs = [galho('galho_o', [8, 6, 8], 'z', 45, 7, 1.6), galho('galho_l', [8, 6.5, 8], 'z', -45, 7, 1.6),
      galho('galho_n', [8, 7, 8], 'x', -45, 6.5, 1.5), galho('galho_s', [8, 5.5, 8], 'x', 45, 7, 1.5), galho('guia', [8, 8, 8], null, 0, 6, 1.6)];
    const lob = copa([
      [8, 16, 8, 6, 4.4, 6, 3],
      [2.5, 13.8, 8.5, 5, 3.4, 5, 3], [13.6, 14, 7.5, 5, 3.5, 5, 3],
      [8.5, 13.6, 2.5, 5, 3.3, 5, 3], [7.5, 14.1, 13.6, 5, 3.4, 5, 3],
      [3.2, 15.2, 3, 4, 3, 4, 2], [13, 15.4, 13.2, 4, 3, 4, 2], [13, 15, 3, 4, 3, 4, 2], [3, 15.3, 13, 4, 3, 4, 2],
      [8.5, 20, 7.5, 4.2, 2.2, 4.2, 2],
    ]);
    const base = [...tronco(8, 8, 9, 2.8, 2.2), ...gs.map(b => b.c), ...lob];
    const tf = tufos(pontos(lob, 18, 13, { sep: 4.6, minY: 13 }), 3.6);
    const baixo = pontos(lob.filter(b => b.n.endsWith('_0a') || b.n.endsWith('_0b')), 18, 303, { faces: ['down'], sep: 3.2 }).filter(q => Math.hypot(q.p[0] - 8, q.p[2] - 8) > 2.8);
    const flores = pontos(lob, 26, 304, { faces: ['up'], sep: 2.6, minY: 14 });
    S.mangueira = {
      cores: {
        sol: ['#285c24', '#33772f', '#4a933f', '#7fc463'], sombra: ['#173c16', '#204d1d', '#295e25', '#316b2b'],
        casca: ['#5a3d26', '#4f3521', '#382515', '#6b4c33'], topo: ['#4c331f', '#7a5a3c'],
        tufo: ['#245420', '#33772f', '#4a933f', '#7fc463'], folha: ['#2a5f26', '#357a30', '#4b9440', '#86c46a'], formaFolha: 'longa',
        amostras: { 0: SACO, 1: SACO_DOBRA, 2: TERRA, 3: CABO,
          4: { tipo: 'flor2', c: ['#f3d9b0', '#fbefd2', '#d98a6a'] },
          5: { tipo: 'manga', c: ['#f2c230', '#f7d65a', '#d39a18', '#e2574c', '#c8442f'] }, 7: { tipo: 'fruta', c: ['#e8b524', '#f2c230', '#c98e16'] },
          8: { c: ['#9a4a2a', '#b45f35'] }, 9: { tipo: 'broto', c: ['#a9512a', '#d98a50', '#7a3018'] } },
      },
      muda: () => [...saco(),
        { n: 'caule', f: [7.5, 5, 7.5], t: [8.5, 11, 8.5], m: 'casca' },
        { n: 'caule_alto', f: [7.65, 10.5, 7.65], t: [8.35, 12.5, 8.35], m: 8 },
        ...mudaCopa(8, 9.2, 8, 3, 6.5, 3.2, 'f', 9)].map(arr),
      jovem: () => {
        lobo = 25;
        const l = copa([[8, 11.8, 8, 6, 3, 6, 3], [4.5, 11, 8.5, 3.5, 2.2, 3.5, 2], [11.5, 11.2, 7.5, 3.5, 2.2, 3.5, 2], [8.3, 14.5, 7.8, 3.5, 1.6, 3.5, 2]]);
        const t = tufos(pontos(l, 10, 23, { sep: 3.6, minY: 11 }), 2.8);
        // brotos novos avermelhados no topo
        const br = [[6.5, 15.6, 6.8], [9.6, 15.5, 9], [8.2, 16, 7.6]].flatMap((c, i) => [folhaEmPe('broto_' + i + 'a', c, 2.4, 'z'), folhaEmPe('broto_' + i + 'b', c, 2.4, 'x')]).map(b => ({ ...b, m: { sprite: 9 } }));
        return [...tronco(8, 8, 8, 1.8, 1.2), galho('g1', [8, 6, 8], 'z', 45, 4, 1).c, galho('g2', [8, 6, 8], 'z', -45, 4, 1).c, ...l, ...t, ...br];
      },
      florida: () => [...base, ...tf, ...flores.flatMap(({ p }, i) => [
        arr({ n: 'panicula_' + i, f: [p[0] - 0.6, p[1] - 0.3, p[2] - 0.6], t: [p[0] + 0.6, p[1] + 1.2, p[2] + 0.6], m: 4 }),
        arr({ n: 'panicula_ponta_' + i, f: [p[0] - 0.35, p[1] + 1.2, p[2] - 0.35], t: [p[0] + 0.35, p[1] + 2.2, p[2] + 0.35], m: 4 })]),
      ],
      frutos: () => [...base, ...tf, ...pendentes(baixo, {
        cabo: 0.9, tam: [1.4, 2.3, 1.2], sw: 5, swCabo: 3,
        extra: (p, cabo, i) => { const l = (i % 2) ? 1 : -1, y = p[1] - cabo - 2.3; return [{ n: 'manga_bico_' + i, f: [p[0] + l * 0.1 - 0.45, y - 0.45, p[2] - 0.45], t: [p[0] + l * 0.1 + 0.45, y + 0.05, p[2] + 0.45], m: 7 }]; },
      }, 'manga')],
    };
  }

  // ================= JABUTICABEIRA (tronco claro, frutos no tronco) =================
  {
    lobo = 30;
    const caules = [
      { n: 'tronco', f: [7.2, 0, 7.2], t: [8.8, 14, 8.8], m: 'casca' },
      { n: 'tronco_base', f: [6.8, 0, 6.8], t: [9.2, 1.2, 9.2], m: 'casca' },
      { n: 'caule_o', f: [6.3, 0, 7.4], t: [7.5, 15, 8.6], m: 'casca', rot: ['z', 22.5, [7, 0, 8]] },
      { n: 'caule_l', f: [8.5, 0, 7.4], t: [9.7, 15.5, 8.6], m: 'casca', rot: ['z', -22.5, [9, 0, 8]] },
      { n: 'caule_n', f: [7.4, 0, 6.3], t: [8.6, 14.5, 7.5], m: 'casca', rot: ['x', -22.5, [8, 0, 7]] },
      { n: 'caule_s', f: [7.4, 0, 8.5], t: [8.6, 15, 9.7], m: 'casca', rot: ['x', 22.5, [8, 0, 9]] },
      { n: 'galho_o', f: [6.6, 9, 7.6], t: [7.4, 15, 8.4], m: 'casca', rot: ['z', 45, [7, 9, 8]] },
      { n: 'galho_l', f: [8.6, 8, 7.6], t: [9.4, 14, 8.4], m: 'casca', rot: ['z', -45, [9, 8, 8]] },
    ].map(arr);
    const lob = copa([
      [8, 18.5, 8, 6.5, 3.6, 6.5, 4], [3.2, 16.2, 8, 3.6, 2.8, 3.8, 3], [12.8, 15.8, 8.3, 3.6, 2.8, 3.8, 3],
      [8, 16, 3.2, 3.8, 2.8, 3.6, 3], [8.3, 16.4, 12.8, 3.8, 2.8, 3.6, 3], [8.4, 21.8, 7.6, 4, 1.6, 4, 2],
      [4.2, 19.6, 4.4, 3, 2.2, 3, 2], [11.8, 19.4, 11.6, 3, 2.2, 3, 2],
    ]);
    const tf = [...tufos(pontos(lob, 16, 14, { sep: 3.8, minY: 16 }), 2.8),
      ...tufos(pontos(lob, 8, 17, { faces: ['down'], sep: 3.5 }).map(q => ({ ...q, p: [q.p[0], q.p[1] - 0.4, q.p[2]] })), 2.4, 'tufo_baixo')];
    function colados(tam, sw, nome) {
      const r = P.rng(404); const out = [];
      caules.filter(c => !c.n.endsWith('_base')).forEach((c, ci) => {
        const qtd = ci === 0 ? 18 : c.n.startsWith('galho') ? 4 : 11;
        const alt = (c.t[1] - c.f[1]);
        for (let i = 0; i < qtd; i++) {
          const y = c.f[1] + 1.4 + r() * (alt - 3.4);
          const lado = Math.floor(r() * 4);
          const cx = (c.f[0] + c.t[0]) / 2, cz = (c.f[2] + c.t[2]) / 2, hx = (c.t[0] - c.f[0]) / 2, hz = (c.t[2] - c.f[2]) / 2;
          let x = cx + (r() - 0.5) * hx * 1.6, z = cz + (r() - 0.5) * hz * 1.6;
          if (lado === 0) x = c.f[0] - tam * 0.25; if (lado === 1) x = c.t[0] + tam * 0.25;
          if (lado === 2) z = c.f[2] - tam * 0.25; if (lado === 3) z = c.t[2] + tam * 0.25;
          out.push(arr({ n: nome + '_' + ci + '_' + i, f: [x - tam / 2, y, z - tam / 2], t: [x + tam / 2, y + tam, z + tam / 2], m: sw, rot: c.rot }));
        }
      });
      return out;
    }
    const base = [...caules, ...lob];
    S.jabuticabeira = {
      cores: {
        sol: ['#1d461d', '#285626', '#386e33', '#5e9a4c'], sombra: ['#123012', '#193d19', '#204a20', '#285626'],
        casca: ['#c2a586', '#b59878', '#977a5c', '#d8c2a6'], topo: ['#a68768', '#d4bc9e'], manchas: '#d9c8b0',
        tufo: ['#1a401a', '#285626', '#386e33', '#5e9a4c'], folha: ['#1f4a1f', '#2a5a26', '#3c7233', '#6aa257'],
        amostras: { 0: SACO, 1: SACO_DOBRA, 2: TERRA, 3: CABO,
          4: { tipo: 'flor', c: ['#f6f4ec', '#e8e4c8'] },
          5: { tipo: 'brilho', c: ['#2a1430', '#6a4a7a', '#1a0c1f', '#b9a2c6'] } },
      },
      muda: () => [...saco(),
        { n: 'caule', f: [7.6, 5, 7.6], t: [8.4, 12.5, 8.4], m: 'casca' },
        { n: 'caule_2', f: [7.65, 7, 7.65], t: [8.35, 11.5, 8.35], m: 'casca', rot: ['z', 22.5, [8, 7, 8]] },
        { n: 'caule_3', f: [7.65, 7.5, 7.65], t: [8.35, 11.5, 8.35], m: 'casca', rot: ['x', 22.5, [8, 7.5, 8]] },
        { n: 'copinha', f: [6.5, 11.6, 6.5], t: [9.5, 13.4, 9.5], m: 'folhas' },
        ...mudaCopa(8, 10.4, 8, 4, 4.2, 3.2)].map(arr),
      jovem: () => {
        lobo = 35;
        const l = copa([[8, 13.2, 8, 5, 2.8, 5, 3], [8.3, 15.8, 7.8, 3, 1.3, 3, 1]]);
        return [
          { n: 'tronco', f: [7.4, 0, 7.4], t: [8.6, 11, 8.6], m: 'casca' },
          { n: 'caule_o', f: [6.5, 0, 7.5], t: [7.5, 11.5, 8.5], m: 'casca', rot: ['z', 22.5, [7, 0, 8]] },
          { n: 'caule_l', f: [8.5, 0, 7.5], t: [9.5, 11.5, 8.5], m: 'casca', rot: ['z', -22.5, [9, 0, 8]] },
          { n: 'caule_s', f: [7.5, 0, 8.5], t: [8.5, 11, 9.5], m: 'casca', rot: ['x', 22.5, [8, 0, 9]] },
          ...l, ...tufos(pontos(l, 8, 24, { sep: 3.4, minY: 12 }), 2.4)].map(arr);
      },
      florida: () => [...base, ...tf, ...colados(0.7, 4, 'flor')],
      frutos: () => [...base, ...tf, ...colados(1.25, 5, 'jabuticaba')],
    };
  }

  // ================= PARREIRA (latada de 2 blocos) =================
  {
    lobo = 40;
    const latada = [
      { n: 'poste_no', f: [-2.2, 0, -2.2], t: [-0.8, 12, -0.8], m: 9 }, { n: 'poste_ne', f: [16.8, 0, -2.2], t: [18.2, 12, -0.8], m: 9 },
      { n: 'poste_so', f: [-2.2, 0, 16.8], t: [-0.8, 12, 18.2], m: 9 }, { n: 'poste_se', f: [16.8, 0, 16.8], t: [18.2, 12, 18.2], m: 9 },
      { n: 'pe_no', f: [-2.5, 0, -2.5], t: [-0.5, 0.6, -0.5], m: 10 }, { n: 'pe_ne', f: [16.5, 0, -2.5], t: [18.5, 0.6, -0.5], m: 10 },
      { n: 'pe_so', f: [-2.5, 0, 16.5], t: [-0.5, 0.6, 18.5], m: 10 }, { n: 'pe_se', f: [16.5, 0, 16.5], t: [18.5, 0.6, 18.5], m: 10 },
      { n: 'viga_n', f: [-3, 12, -2.1], t: [19, 13, -0.9], m: 10 }, { n: 'viga_s', f: [-3, 12, 16.9], t: [19, 13, 18.1], m: 10 },
      ...[-1.6, 3.2, 8, 12.8, 17.6].map((x, i) => ({ n: 'ripa_' + i, f: [x - 0.5, 13, -3], t: [x + 0.5, 13.5, 19], m: 9 })),
    ].map(arr);
    const videira = [
      { n: 'cepa', f: [7.3, 0, 7.3], t: [8.7, 5, 8.7], m: 'casca' },
      { n: 'cepa_2', f: [7.5, 4.5, 7.1], t: [8.9, 9, 8.5], m: 'casca' },
      { n: 'cepa_3', f: [7.2, 8.5, 7.4], t: [8.6, 13.2, 8.8], m: 'casca' },
      { n: 'braco_o', f: [0, 12.8, 7.6], t: [7.5, 13.6, 8.4], m: 'casca' }, { n: 'braco_l', f: [8.4, 12.8, 7.5], t: [16, 13.6, 8.3], m: 'casca' },
      { n: 'braco_n', f: [7.7, 12.8, 0.5], t: [8.5, 13.6, 7.5], m: 'casca' }, { n: 'braco_s', f: [7.5, 12.8, 8.4], t: [8.3, 13.6, 15.5], m: 'casca' },
    ].map(arr);
    const folhas = [
      { n: 'folhagem_no', f: [-3.2, 13.5, -3.2], t: [8.1, 14.9, 8.1], m: 'folhas', caixa: 1 },
      { n: 'folhagem_ne', f: [7.9, 13.55, -3.2], t: [19.2, 15.05, 7.9], m: 'folhas', caixa: 1 },
      { n: 'folhagem_so', f: [-3.2, 13.55, 7.9], t: [7.9, 15.1, 19.2], m: 'folhas', caixa: 1 },
      { n: 'folhagem_se', f: [8.1, 13.5, 8.1], t: [19.2, 14.95, 19.2], m: 'folhas', caixa: 1 },
      ...copa([[3, 15.6, 3.5, 4.5, 1, 4, 1], [12.8, 15.6, 4.5, 4, 1, 4.5, 1], [4.5, 15.7, 12.5, 4, 1, 4.5, 1], [12, 15.5, 12.8, 4.5, 1, 4, 1], [8, 16.2, 8, 3.5, 1, 3.5, 1]]),
    ].map(arr);
    const tf = [...tufos(pontos(folhas, 18, 15, { sep: 4, faces: ['up'] }), 3.2),
      ...tufos(pontos(folhas.filter(b => b.n.startsWith('folhagem')), 9, 16, { sep: 5, faces: ['north', 'south', 'east', 'west'] }).map(q => ({ ...q, p: [q.p[0], q.p[1] - 1.6, q.p[2]] })), 3, 'pingente')];
    const locais = [[2.2, 3], [13, 2.6], [3, 12.8], [13.6, 12.2], [8.4, 15.6], [15.6, 7.6], [0.8, 8.4], [9.4, 1.6], [5.4, 6.2], [11.2, 10]];
    function cachos(flor) {
      const out = [];
      locais.forEach(([x, z], i) => {
        const topo = 13.5, cabo = 0.8 + (i % 3) * 0.3;
        out.push({ n: 'cabo_' + i, f: [x - 0.12, topo - cabo, z - 0.12], t: [x + 0.12, topo, z + 0.12], m: 3 });
        const y = topo - cabo;
        if (flor) {
          out.push({ n: 'flor_' + i, f: [x - 0.7, y - 1, z - 0.7], t: [x + 0.7, y, z + 0.7], m: 4 });
          out.push({ n: 'flor_b_' + i, f: [x - 0.4, y - 1.8, z - 0.4], t: [x + 0.4, y - 1, z + 0.4], m: 4 });
        } else {
          // cacho em cone: bagos de 0,7 em camadas
          const g = 0.9, camadas = [[[-0.9, -0.5], [0.05, -0.9], [0.75, 0.1], [-0.4, 0.7], [0.5, 0.75], [0, 0]], [[-0.55, -0.35], [0.45, -0.4], [0, 0.5]], [[-0.3, 0], [0.35, 0.1]], [[0, 0]]];
          camadas.forEach((cam, k) => cam.forEach(([dx, dz], j) => {
            const yy = y - 0.3 - k * 0.78 - (j % 2) * 0.15;
            out.push({ n: 'bago_' + i + '_' + k + '_' + j, f: [x + dx - g / 2, yy - g, z + dz - g / 2], t: [x + dx + g / 2, yy, z + dz + g / 2], m: (j + k) % 3 === 0 ? 6 : 5 });
          }));
        }
      });
      return out.map(arr);
    }
    S.parreira = {
      cores: {
        sol: ['#36692a', '#4a8a36', '#64a848', '#9ad46a'], sombra: ['#24481c', '#2f5c24', '#3a6e2c', '#447a33'],
        casca: ['#5e4630', '#54402c', '#3b2c1e', '#6e563e'], topo: ['#4f3a27', '#7d6248'],
        tufo: ['#33652a', '#4a8a36', '#64a848', '#9ad46a'], folha: ['#3f7a2e', '#4f8f38', '#6aaa48', '#a2d474'], formaFolha: 'uva',
        amostras: { 0: SACO, 1: SACO_DOBRA, 2: TERRA, 3: { c: ['#6a7a2a', '#5a6a22'] },
          4: { tipo: 'flor', c: ['#c8d88a', '#e6efb0'] },
          5: { tipo: 'brilho', c: ['#5b2a6e', '#8d5aa6', '#3f1a4e', '#c9a6da'] }, 6: { tipo: 'brilho', c: ['#4c2260', '#7a4a92', '#341646', '#b896ca'] },
          9: { tipo: 'tabua', c: ['#8a6a44', '#9a7a52', '#6f5233'] }, 10: { tipo: 'tabua', c: ['#6f5233', '#7d5f3e', '#584028'] } },
      },
      muda: () => [...saco(),
        { n: 'estaca', f: [9.6, 5, 9.6], t: [10.4, 16, 10.4], m: 9 },
        { n: 'videira', f: [7.6, 5, 7.6], t: [8.4, 10, 8.4], m: 'casca' },
        { n: 'videira_2', f: [8.2, 9.5, 8.6], t: [9.6, 10.3, 9.4], m: 'casca' },
        { n: 'videira_3', f: [9.1, 10, 9.1], t: [9.7, 14, 9.7], m: 'casca' },
        { n: 'gavinha', f: [10.4, 14.5, 9.9], t: [11.2, 14.8, 10.1], m: 3 },
        folhaSolta('f1', [8, 8.6, 8], 'o', 4.6, 4.6, 45), folhaSolta('f2', [9.4, 11.2, 9.4], 'n', 4.4, 4.4, 45),
        folhaSolta('f3', [9.4, 12.6, 9.4], 's', 4.2, 4.2, 45), folhaSolta('f5', [9.4, 13.4, 9.4], 'l', 3.6, 3.6, 45),
        folhaEmPe('f4', [9.4, 14, 9.4], 3.6, 'z'), folhaEmPe('f6', [9.4, 14, 9.4], 3.6, 'x')].map(arr),
      jovem: () => [
        { n: 'poste_o', f: [-2.2, 0, 7.3], t: [-0.8, 12, 8.7], m: 9 }, { n: 'poste_l', f: [16.8, 0, 7.3], t: [18.2, 12, 8.7], m: 9 },
        { n: 'viga', f: [-3, 12, 7.4], t: [19, 13, 8.6], m: 10 },
        { n: 'cepa', f: [7.4, 0, 7.4], t: [8.6, 12.5, 8.6], m: 'casca' },
        { n: 'braco_o', f: [2, 12.9, 7.6], t: [7.5, 13.5, 8.4], m: 'casca' }, { n: 'braco_l', f: [8.5, 12.9, 7.6], t: [14, 13.5, 8.4], m: 'casca' },
        { n: 'folhagem', f: [0.5, 13, 5.8], t: [15.5, 14.3, 10.2], m: 'folhas' },
        { n: 'folhagem_b', f: [3, 14.3, 6.6], t: [12.5, 15, 9.6], m: 'folhas_claras' },
        ...tufos([[1, 14.2, 8], [3.8, 14.8, 6.4], [6.4, 15, 9.4], [9.2, 15, 6.8], [11.8, 14.8, 9.2], [14.6, 14.2, 7.8], [2.4, 12.6, 10.4], [13.4, 12.6, 5.8], [8.4, 9, 8.2], [7.6, 5.4, 7.8]].map(p => ({ p, nrm: [0, 1, 0] })), 3.8, 'folhas'),
        folhaSolta('fs1', [8.6, 6, 8], 'l', 3, 3), folhaSolta('fs2', [7.4, 10, 8], 'o', 3, 3), folhaSolta('fs3', [3, 13.2, 8.4], 's', 2.6, 2.6, 45), folhaSolta('fs4', [12.5, 13.2, 7.6], 'n', 2.6, 2.6, 45)].map(arr),
      florida: () => [...latada, ...videira, ...folhas, ...tf, ...cachos(true)],
      frutos: () => [...latada, ...videira, ...folhas, ...tf, ...cachos(false)],
    };
  }

  window.PA2_SPECIES = S;
  window.PA2.make = function (esp, est) {
    const s = S[esp];
    return P.build({ nome: esp + '_' + est, texNome: esp, pasta: 'movel', textura: P.pintarEspecie(s.cores, esp.length * 31 + 7), cubos: s[est](), display: est === 'muda' ? P.HAND : P.ARVORE, dens: est === 'muda' ? 0.5 : 1, seed: 5 });
  };
  return Object.keys(S);
})();
