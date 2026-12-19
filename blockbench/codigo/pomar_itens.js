(function () {
  const P = window.PA2;
  const hex = P.hex;
  const U = (x0, y0, x1, y1) => [x0 / 2, y0 / 2, x1 / 2, y1 / 2];
  const R2 = v => Math.round(v * 100) / 100;

  // recorte centrado de uma região (texels), 1 texel por unidade (k = densidade)
  function crop(reg, w, h, k) {
    k = k || 1;
    const rw = reg[2] - reg[0], rh = reg[3] - reg[1];
    const tw = Math.min(rw, Math.max(1, Math.round(w * k))), th = Math.min(rh, Math.max(1, Math.round(h * k)));
    const x0 = reg[0] + Math.floor((rw - tw) / 2), y0 = reg[1] + Math.floor((rh - th) / 2);
    return U(x0, y0, x0 + tw, y0 + th);
  }
  // caixa com regiões por face: regs = {lado, cima, baixo} ; sem = faces sem textura
  function caixa(n, f, t, regs, opts) {
    opts = opts || {};
    f = f.map(R2); t = t.map(R2);
    const dx = t[0] - f[0], dy = t[1] - f[1], dz = t[2] - f[2], k = opts.k || 1;
    const lado = regs.lado || regs, cima = regs.cima || lado, baixo = regs.baixo || cima;
    const uvs = {
      north: crop(lado, dx, dy, k), south: crop(lado, dx, dy, k), east: crop(lado, dz, dy, k), west: crop(lado, dz, dy, k),
      up: crop(cima, dx, dz, k), down: crop(baixo, dx, dz, k),
    };
    if (opts.inteiro) for (const fc in uvs) uvs[fc] = U(...(fc === 'up' ? cima : fc === 'down' ? baixo : lado));
    for (const s of opts.sem || []) delete uvs[s];
    const c = { n, f, t, uvs };
    if (opts.rot) c.rot = opts.rot;
    return c;
  }
  // bolota: três caixas cruzadas de medidas diferentes (sem faces coplanares)
  function bolota(n, c, s, regs, opts) {
    const [x, y, z] = c, [sx, sy, sz] = s;
    const b = (k, a, bb, cc) => caixa(n + '_' + k, [x - a / 2, y - bb / 2, z - cc / 2], [x + a / 2, y + bb / 2, z + cc / 2], regs, opts);
    return [b('a', sx, sy * 0.72, sz * 0.72), b('b', sx * 0.78, sy, sz * 0.78), b('c', sx * 0.7, sy * 0.66, sz)];
  }
  // esfera/elipsoide em fatias horizontais: cruz + fatia girada 45° em cada camada
  function esfera(n, c, s, passos, regs, opts) {
    const [x, y, z] = c, [rx, ry, rz] = s.map(v => v / 2), out = [], h = 2 * ry / passos;
    for (let i = 0; i < passos; i++) {
      const y0 = y - ry + i * h, y1 = y0 + h, ym = (y0 + y1) / 2;
      const k = Math.sqrt(Math.max(0.12, 1 - Math.pow((ym - y) / ry, 2)));
      const wx = rx * k, wz = rz * k;
      let rg = regs;
      if (opts && opts.faixa) { // o degradê do lado acompanha a altura da fruta inteira
        const L = regs.lado, H = L[3] - L[1];
        const t0 = L[1] + Math.round((passos - 1 - i) / passos * H), t1 = Math.max(t0 + 1, L[1] + Math.round((passos - i) / passos * H));
        const faixa = [L[0], t0, L[2], t1];
        rg = { lado: faixa, cima: i === passos - 1 ? regs.cima : faixa, baixo: i === 0 ? regs.baixo : faixa };
      }
      out.push(caixa(n + '_' + i + 'a', [x - wx, y0, z - wz * 0.72], [x + wx, y1, z + wz * 0.72], rg, opts));
      out.push(caixa(n + '_' + i + 'b', [x - wx * 0.72, y0 + 0.02, z - wz], [x + wx * 0.72, y1 - 0.02, z + wz], rg, opts));
      const d = Math.min(wx, wz) * 0.86;
      if (d > 0.9) out.push(caixa(n + '_' + i + 'c', [x - d * 0.72, y0 + 0.04, z - d * 0.72], [x + d * 0.72, y1 - 0.04, z + d * 0.72], rg, { ...(opts || {}), rot: ['y', 45, [x, ym, z]] }));
    }
    return out;
  }
  // plano recortado (sprite): eixo = normal do plano
  function plano(n, c, w, h, eixo, reg, rot, uvRot) {
    const [x, y, z] = c; let f, t, faces;
    if (eixo === 'y') { f = [x - w / 2, y, z - h / 2]; t = [x + w / 2, y, z + h / 2]; faces = ['up', 'down']; }
    else if (eixo === 'z') { f = [x - w / 2, y - h / 2, z]; t = [x + w / 2, y + h / 2, z]; faces = ['north', 'south']; }
    else { f = [x, y - h / 2, z - w / 2]; t = [x, y + h / 2, z + w / 2]; faces = ['east', 'west']; }
    const uvs = {}; faces.forEach(fc => uvs[fc] = U(...reg));
    const out = { n, f: f.map(R2), t: t.map(R2), uvs };
    if (rot) out.rot = rot;
    if (uvRot) { out.uvRots = {}; faces.forEach(fc => out.uvRots[fc] = uvRot); }
    return out;
  }

  // ---------- pintura ----------
  function casca(T, reg, pal, r, opts) {
    opts = opts || {};
    const [x0, y0, x1, y1] = reg, w = x1 - x0, h = y1 - y0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let c = pal.base;
      if (opts.gradiente) c = opts.gradiente[Math.min(opts.gradiente.length - 1, Math.floor(y / h * opts.gradiente.length))];
      if (r() < (opts.poros || 0.12)) c = pal.poro;
      if (y >= h - 1 - (opts.sombra || 0)) c = r() < 0.6 ? pal.escuro : c;
      T.set(x0 + x, y0 + y, hex(c));
    }
    if (opts.brilho) for (const [x, y] of opts.brilho) T.set(x0 + x, y0 + y, hex(pal.claro));
  }
  function desenho(T, x0, y0, linhas, cores) {
    linhas.forEach((row, y) => [...row].forEach((ch, x) => { if (cores[ch] === undefined) return; T.set(x0 + x, y0 + y, cores[ch] === null ? [0, 0, 0, 0] : hex(cores[ch])); }));
  }
  function limpar(T) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) T.set(x, y, [0, 0, 0, 0]); }
  function xadrez(T, reg, a, b, r, cesto) {
    const [x0, y0, x1, y1] = reg;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let c;
      if (cesto) c = ((x + (y % 2)) % 3 === 0) ? b : a;
      else { const cx = Math.floor(x / 2) % 2, cy = Math.floor(y / 2) % 2; c = cx && cy ? a : (cx || cy) ? mistura(a, b) : b; }
      T.set(x, y, hex(c));
    }
  }
  function mistura(a, b) { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => Math.round((A[i] + B[i]) / 2).toString(16).padStart(2, '0')).join(''); }

  const FRUTA = {
    thirdperson_righthand: { rotation: [75, 45, 0], translation: [0, 1.5, 1], scale: [0.75, 0.75, 0.75] },
    thirdperson_lefthand: { rotation: [75, 45, 0], translation: [0, 1.5, 1], scale: [0.75, 0.75, 0.75] },
    firstperson_righthand: { rotation: [0, 45, 0], translation: [1, 2, 0], scale: [0.85, 0.85, 0.85] },
    firstperson_lefthand: { rotation: [0, -135, 0], translation: [1, 2, 0], scale: [0.85, 0.85, 0.85] },
    ground: { translation: [0, 1, 0], scale: [0.8, 0.8, 0.8] },
    gui: { rotation: [30, -135, 0], scale: [1.3, 1.3, 1.3] },
    fixed: { scale: [1.3, 1.3, 1.3] },
    head: { translation: [0, 6, 0], scale: [1.2, 1.2, 1.2] },
  };
  const POTE = {
    thirdperson_righthand: { rotation: [75, 45, 0], translation: [0, 1.5, 0.5], scale: [0.55, 0.55, 0.55] },
    thirdperson_lefthand: { rotation: [75, 45, 0], translation: [0, 1.5, 0.5], scale: [0.55, 0.55, 0.55] },
    firstperson_righthand: { rotation: [0, 45, 0], translation: [1, 1.5, 0], scale: [0.6, 0.6, 0.6] },
    firstperson_lefthand: { rotation: [0, -135, 0], translation: [1, 1.5, 0], scale: [0.6, 0.6, 0.6] },
    ground: { translation: [0, 1, 0], scale: [0.6, 0.6, 0.6] },
    gui: { rotation: [30, -135, 0], scale: [0.95, 0.95, 0.95] },
    fixed: { scale: [1, 1, 1] },
    head: { translation: [0, 6, 0], scale: [1, 1, 1] },
  };

  // regiões comuns das frutas (texels)
  const LADO = [0, 0, 8, 8], CIMA = [8, 0, 16, 8], BAIXO = [0, 8, 8, 16], FOLHA = [16, 0, 24, 8], CABO = [24, 0, 26, 4], LADO2 = [8, 8, 16, 16];
  const FOLHA_VERDE = ['#2f6a24', '#3f822f', '#58a040', '#8ccf5c'];

  const I = {};

  I.laranja = {
    pintar(T, r) {
      const pal = { base: '#f28a1a', poro: '#e27a12', claro: '#ffb85a', escuro: '#c9650c' };
      casca(T, LADO, pal, r, { gradiente: ['#f69a2a', '#f28a1a', '#f28a1a', '#ec8418'], sombra: 0 });
      casca(T, CIMA, { ...pal, base: '#f69a2a' }, r, { brilho: [[2, 2], [3, 2], [2, 3]] }); desenho(T, 11, 3, ['.dd.', 'dccd', 'dccd', '.dd.'], { d: '#d87010', c: '#6f8a2a' });
      casca(T, BAIXO, { ...pal, base: '#e47e14' }, r); desenho(T, 3, 11, ['dd', 'dd'], { d: '#b9600e' });
      P.folha(T, 16, 0, FOLHA_VERDE, 'oval');
      desenho(T, 24, 0, ['ab', 'ba', 'ab', 'ba'], { a: '#6b5a2a', b: '#5a4a22' });
    },
    cubos: () => [
      ...esfera('laranja', [8, 7.6, 8], [7.6, 7, 7.6], 7, { lado: LADO, cima: CIMA, baixo: BAIXO }),
      caixa('cabo', [7.6, 10.9, 7.6], [8.4, 12, 8.4], CABO, { inteiro: true }),
      plano('folha', [8, 11.7, 8], 2.8, 4.6, 'y', FOLHA, ['x', -22.5, [8, 11.7, 8]], 180),
    ].map(c => c.n === 'folha' ? { ...c, f: [6.6, 11.7, 8], t: [9.4, 11.7, 12.6] } : c),
    display: FRUTA,
  };

  I.limao = {
    pintar(T, r) {
      const pal = { base: '#6fae2e', poro: '#5e9a26', claro: '#b4e070', escuro: '#4f8420' };
      casca(T, LADO, pal, r, { gradiente: ['#7cba36', '#6fae2e', '#6fae2e', '#64a02a'], poros: 0.16 });
      casca(T, CIMA, { ...pal, base: '#7cba36' }, r, { brilho: [[3, 3], [4, 3], [3, 4]], poros: 0.16 });
      casca(T, BAIXO, { ...pal, base: '#62a02a' }, r, { poros: 0.16 });
      casca(T, LADO2, { ...pal, base: '#86c23e' }, r);
      P.folha(T, 16, 0, ['#24501f', '#2f6528', '#457f38', '#7ab45c'], 'longa');
      desenho(T, 24, 0, ['ab', 'ba', 'ab', 'ba'], { a: '#6b5a2a', b: '#5a4a22' });
    },
    cubos: () => [
      ...esfera('limao', [8, 7.6, 8], [8.2, 6, 6], 6, { lado: LADO, cima: CIMA, baixo: BAIXO }),
      caixa('bico_o', [3.4, 6.9, 7.3], [4.4, 8.3, 8.7], LADO2), caixa('bico_l', [11.6, 6.9, 7.3], [12.8, 8.3, 8.7], LADO2),
      caixa('ponta_l', [12.8, 7.3, 7.7], [13.4, 7.9, 8.3], LADO2),
      caixa('cabo_topo', [6.6, 10.4, 7.6], [7.4, 11.2, 8.4], CABO, { inteiro: true }),
      { ...plano('folha', [0, 0, 0], 1, 1, 'y', FOLHA, ['x', -22.5, [7, 11, 8]], 180), f: [5.6, 11, 8], t: [8.4, 11, 12.8] },
    ],
    display: FRUTA,
  };

  I.manga = {
    pintar(T, r) {
      const pal = { base: '#f2c230', poro: '#e3b228', claro: '#ffe58a', escuro: '#c99a1a' };
      casca(T, LADO, pal, r, { gradiente: ['#d9453a', '#e2503a', '#ec7436', '#f2a030', '#f2c230', '#f2c230', '#e9c23a', '#d8be36'], poros: 0.06 });
      casca(T, CIMA, pal, r, { gradiente: ['#d9453a', '#e2503a', '#e8603a'], poros: 0.05 }); desenho(T, 11, 3, ['.d.', 'dcd', '.d.'], { d: '#b9402f', c: '#5f6a2a' });
      casca(T, BAIXO, pal, r, { gradiente: ['#d8be36', '#cdbb3a'], poros: 0.05 });
      casca(T, LADO2, pal, r, { gradiente: ['#f2c230', '#f2c230', '#e9c23a', '#d8be36'], poros: 0.06 });
      P.folha(T, 16, 0, ['#2a5f26', '#357a30', '#4b9440', '#86c46a'], 'longa');
      desenho(T, 24, 0, ['ab', 'ba', 'ab', 'ba'], { a: '#5f6a2a', b: '#4f5a22' });
    },
    cubos: () => [
      ...esfera('manga', [7.6, 8.3, 8], [5.8, 8.6, 5], 8, { lado: LADO, cima: CIMA, baixo: BAIXO }, { faixa: true }),
      ...esfera('barriga', [8.8, 6.4, 8], [4.6, 4.8, 4.2], 4, { lado: LADO2, cima: LADO2, baixo: BAIXO }, { faixa: true }),
      caixa('bico', [8.6, 3.6, 7.3], [10, 4.6, 8.7], BAIXO),
      caixa('cabo', [7.2, 12.3, 7.6], [8, 13.6, 8.4], CABO, { inteiro: true }),
      { ...plano('folha', [0, 0, 0], 1, 1, 'y', FOLHA, ['x', -22.5, [7.6, 13.2, 8]], 180), f: [6.4, 13.2, 8], t: [8.8, 13.2, 13] },
    ],
    display: FRUTA,
  };

  I.jabuticaba = {
    pintar(T, r) {
      desenho(T, 0, 0, ['bbbb', 'blbb', 'bbbb', 'bbbd'], { b: '#2c1532', l: '#6a4a7c', d: '#1e0e24' });
      desenho(T, 4, 0, ['bbbb', 'bbbb', 'bbbd', 'bddd'], { b: '#261228', d: '#1a0c1f' });
      desenho(T, 8, 0, ['bbbb', 'bwlb', 'blbb', 'bbbb'], { b: '#341a3c', w: '#d8c4e2', l: '#7a5a8a' });
      desenho(T, 0, 4, ['.gg.', 'gddg', 'gddg', '.gg.'], { g: '#4a3a22', d: '#24102a' });
      desenho(T, 24, 0, ['ab', 'ba', 'ab', 'ba'], { a: '#6b5a2a', b: '#5a4a22' });
    },
    cubos: () => {
      const sw = { lado: [0, 0, 4, 4], cima: [8, 0, 12, 4], baixo: [4, 0, 8, 4] };
      const k = 4 / 3.6; // a amostra 4x4 cobre a face inteira
      const b = (n, c) => [...esfera(n, c, [4.2, 4.2, 4.2], 3, sw, { k: 1 }), caixa(n + '_calice', [c[0] - 0.6, c[1] + 2, c[2] - 0.6], [c[0] + 0.6, c[1] + 2.25, c[2] + 0.6], [0, 4, 4, 8], { inteiro: true })];
      return [...b('bago_a', [6, 6.4, 6.2]), ...b('bago_b', [10, 6.5, 9.8]), ...b('bago_c', [8.4, 9.7, 8.4])];
    },
    display: FRUTA,
  };

  I.uva = {
    pintar(T, r) {
      desenho(T, 0, 0, ['bbbb', 'bwlb', 'blbb', 'bbbd'], { b: '#5b2a6e', w: '#d8bce6', l: '#8d5aa6', d: '#3f1a4e' });
      desenho(T, 4, 0, ['bbbb', 'bwlb', 'blbb', 'bbbd'], { b: '#4c2260', w: '#c8a6da', l: '#7a4a92', d: '#341646' });
      desenho(T, 8, 0, ['bbbb', 'blbb', 'bbbb', 'bbbd'], { b: '#3f1a4e', l: '#6a3a80', d: '#2a1036' });
      P.folha(T, 16, 0, ['#3f7a2e', '#4f8f38', '#6aaa48', '#a2d474'], 'uva');
      desenho(T, 24, 0, ['ab', 'ba', 'ab', 'ba'], { a: '#6a5a32', b: '#58482a' });
    },
    cubos: () => {
      const camadas = [
        [11, [[-2.3, -0.7], [-0.4, -2], [1.9, -1.2], [2.4, 0.9], [0.3, 2], [-1.8, 1.5], [0, 0]]],
        [9.2, [[-1.7, -0.6], [0.5, -1.5], [1.9, 0.6], [-0.2, 1.5], [-0.3, -0.1]]],
        [7.4, [[-1.1, -0.5], [1.1, -0.3], [0, 1.1]]],
        [5.6, [[-0.6, 0.1], [0.8, 0.4]]],
        [3.8, [[0.1, 0.2]]],
      ];
      const out = [];
      camadas.forEach(([y, pts], k) => pts.forEach(([dx, dz], j) => {
        const s = 2, yy = y - (j % 2) * 0.3, reg = [(j + k) % 3 * 4, 0, (j + k) % 3 * 4 + 4, 4];
        out.push(caixa('bago_' + k + '_' + j, [8 + dx - s / 2, yy - s / 2, 8 + dz - s / 2], [8 + dx + s / 2, yy + s / 2, 8 + dz + s / 2], reg, { inteiro: true }));
      }));
      out.push(caixa('engaco', [7.6, 11.8, 7.6], [8.4, 14.2, 8.4], CABO, { inteiro: true }));
      out.push(caixa('engaco_galho', [8.4, 13.4, 7.65], [10.4, 14.1, 8.35], CABO, { inteiro: true }));
      out.push(plano('folha', [10.2, 12.6, 9.8], 5.4, 5.4, 'z', FOLHA, ['x', 22.5, [10.2, 12.6, 9.8]]));
      return out;
    },
    display: FRUTA,
  };

  // ---------- potes de mel ----------
  const VIDRO = [0, 0, 7, 8], MEL = [8, 0, 14, 7], MEL_TOPO = [14, 0, 20, 6], ROTULO = [0, 16, 14, 24], ROTULO_BORDA = [14, 16, 16, 18];
  const PANO_TOPO = [16, 8, 24, 16], SAIA = [24, 8, 32, 10], SAIA_BAIXO = [24, 10, 32, 16], BARBANTE = [24, 0, 32, 1];
  function pote(cfg) {
    return {
      pintar(T, r) {
        limpar(T);
        // vidro: quase transparente, com reflexo numa coluna
        for (let y = 0; y < 8; y++) for (let x = 0; x < 7; x++) {
          let c = [226, 240, 240, 64];
          if (x === 0 || x === 6) c = [210, 230, 230, 105];
          if (x === 1 && y > 0 && y < 7) c = [255, 255, 255, 175];
          if (x === 2 && y > 1 && y < 4) c = [255, 255, 255, 120];
          T.set(VIDRO[0] + x, VIDRO[1] + y, c);
        }
        // mel: mais claro em cima, bolhinhas
        const g = cfg.mel;
        for (let y = 0; y < 7; y++) for (let x = 0; x < 6; x++) T.set(MEL[0] + x, MEL[1] + y, hex(g[Math.min(g.length - 1, Math.floor(y / 7 * g.length))]));
        [[1, 2], [4, 4], [2, 5]].forEach(([x, y]) => T.set(MEL[0] + x, MEL[1] + y, hex(cfg.bolha)));
        for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) T.set(MEL_TOPO[0] + x, MEL_TOPO[1] + y, hex(r() < 0.2 ? g[1] : g[0]));
        // pano da tampa, barbante e saia recortada
        xadrez(T, PANO_TOPO, cfg.pano[0], cfg.pano[1], r, cfg.cesto);
        xadrez(T, SAIA, cfg.pano[0], cfg.pano[1], r, cfg.cesto);
        for (let x = 0; x < 8; x++) if (x % 2) T.set(SAIA[0] + x, SAIA[1] + 1, [0, 0, 0, 0]);
        xadrez(T, SAIA_BAIXO, mistura(cfg.pano[0], '#000000'), mistura(cfg.pano[1], cfg.pano[0]), r, cfg.cesto);
        for (let x = 0; x < 8; x++) T.set(BARBANTE[0] + x, BARBANTE[1], hex(x % 2 ? '#d8c49a' : '#bfa676'));
        // rótulo 14x8 (2 texels por unidade)
        desenho(T, ROTULO[0], ROTULO[1], cfg.rotulo, cfg.cores);
        desenho(T, ROTULO_BORDA[0], ROTULO_BORDA[1], ['BB', 'BB'], cfg.cores);
      },
      cubos: () => [
        caixa('mel', [4.8, 3.3, 4.8], [11.2, 10.2, 11.2], { lado: MEL, cima: MEL_TOPO, baixo: MEL_TOPO }),
        caixa('rotulo', [4.45, 5, 4.45], [11.55, 9, 11.55], { lado: ROTULO, cima: ROTULO_BORDA, baixo: ROTULO_BORDA }, { k: 2 }),
        caixa('pano', [4.6, 11.6, 4.6], [11.4, 12.6, 11.4], PANO_TOPO, { sem: ['down'] }),
        caixa('saia', [4.2, 10.4, 4.2], [11.8, 12.2, 11.8], { lado: SAIA, cima: PANO_TOPO, baixo: SAIA_BAIXO }, { k: 1.1 }),
        caixa('barbante', [4.1, 11, 4.1], [11.9, 11.4, 11.9], BARBANTE, { sem: ['up', 'down'], inteiro: true }),
        caixa('vidro', [4.5, 3, 4.5], [11.5, 11, 11.5], { lado: VIDRO, cima: VIDRO, baixo: VIDRO }, { sem: ['up'] }),
      ],
      display: POTE,
    };
  }
  I.mel_silvestre = pote({
    mel: ['#a85a14', '#8a4410', '#6e340c'], bolha: '#d08a3a', pano: ['#b98a52', '#9c703e'], cesto: true,
    cores: { B: '#6e4a2a', '.': '#d6b57e', w: '#f4f4f0', y: '#f2c21a', k: '#3a2a1a' },
    rotulo: ['BBBBBBBBBBBBBB', 'B............B', 'B.....ww.ww..B', 'B..yky.ww....B', 'B.ykykyk.....B', 'B..ykyk......B', 'B............B', 'BBBBBBBBBBBBBB'],
  });
  I.mel_laranjeira = pote({
    mel: ['#f6c45a', '#eeaa3a', '#d98e24'], bolha: '#fde3a0', pano: ['#e8892a', '#fbf4ea'],
    cores: { B: '#d9781e', '.': '#fbe2b8', w: '#ffffff', y: '#f2cf3a', g: '#4f8f38', s: '#d8d2c2' },
    rotulo: ['BBBBBBBBBBBBBB', 'B.....ww.....B', 'B...ws..sw...B', 'B..wwwyywww..B', 'B.g.wwyyww.g.B', 'B.gg.ws.sw.ggB', 'B.....ww.....B', 'BBBBBBBBBBBBBB'],
  });
  I.mel_girassol = pote({
    mel: ['#f2c21a', '#e6aa14', '#cf9210'], bolha: '#fff0a0', pano: ['#f0c030', '#fbf4ea'],
    cores: { B: '#b8861e', '.': '#f6eed6', y: '#f4c21a', k: '#6b3f1c', g: '#4f8f38' },
    rotulo: ['BBBBBBBBBBBBBB', 'B....yyyy....B', 'B...ykkkky...B', 'B..yykkkkyy..B', 'B..yykkkkyy..B', 'B...ykkkky...B', 'B.g..yyyy..g.B', 'BBBBBBBBBBBBBB'],
  });

  window.PA2_ITENS = I;
  window.PA2.item = function (id) {
    const it = I[id]; const r = P.rng(id.length * 17 + 3); const T = P.canvas(32, 32);
    it.pintar(T, r);
    return P.build({ nome: id, texNome: id, pasta: 'item', textura: T.done(), cubos: it.cubos(), display: it.display, seed: 3 });
  };
  return Object.keys(I);
})();
