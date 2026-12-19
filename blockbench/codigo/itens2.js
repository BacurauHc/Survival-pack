(function () {
  const A = window.AG, dark = A.dark, mix = A.mix;
  // círculo em degraus, como o queijo_minas: faixas em z de largura decrescente
  function roda(nome, cx, cz, raio, y0, y1, m, g) {
    const out = [], passos = [[1, 0.45], [0.55, 0.8], [0.25, 0.95], [0, 1]];
    // faixas: a do meio tem a largura total; as outras encolhem
    const cortes = [[-raio, -raio * 0.7, 0.62], [-raio * 0.7, -raio * 0.35, 0.9], [-raio * 0.35, raio * 0.35, 1], [raio * 0.35, raio * 0.7, 0.9], [raio * 0.7, raio, 0.62]];
    cortes.forEach(([a, b, f], i) => out.push({ n: nome + '_' + (i + 1), f: [cx - raio * f, y0, cz + a], t: [cx + raio * f, y1, cz + b], m, g }));
    return out;
  }
  function bola(nome, cx, cz, d, h, m, g) {
    const r = d / 2;
    return [
      { n: nome + '_x', f: [cx - r, 0.5, cz - r * 0.7], t: [cx + r, h - 0.75, cz + r * 0.7], m, g },
      { n: nome + '_z', f: [cx - r * 0.7, 0.5, cz - r], t: [cx + r * 0.7, h - 0.75, cz + r], m, g },
      { n: nome + '_c', f: [cx - r * 0.7, 0, cz - r * 0.7], t: [cx + r * 0.7, h, cz + r * 0.7], m, g }
    ];
  }
  function fatia(nome, cobertura, topo, extra) {
    // fatia de bolo num pires, ponta para o norte
    const cubes = [
      { n: 'pires', f: [2.5, 0, 2.5], t: [13.5, 0.5, 13.5], m: 'pires' },
      { n: 'borda_n', f: [2, 0.5, 2], t: [14, 1, 2.5], m: 'pires' }, { n: 'borda_s', f: [2, 0.5, 13.5], t: [14, 1, 14], m: 'pires' },
      { n: 'borda_o', f: [2, 0.5, 2.5], t: [2.5, 1, 13.5], m: 'pires' }, { n: 'borda_l', f: [13.5, 0.5, 2.5], t: [14, 1, 13.5], m: 'pires' }
    ];
    const deg = [[4, 9.5, 12.5], [5, 7.5, 9.5], [6, 5.5, 7.5], [7, 3.5, 5.5]];
    deg.forEach(([x, z0, z1], i) => {
      cubes.push({ n: 'massa_' + (i + 1), f: [x, 0.5, z0], t: [16 - x, 6, z1], m: { all: 'massa', south: i === 0 ? 'casca' : 'massa', up: 'massa', down: null }, g: 'fatia' });
      cubes.push({ n: 'calda_' + (i + 1), f: [x - 0.25, 6, z0 - (i === 3 ? 0.25 : 0)], t: [16.25 - x, 6.75, z1 + (i === 0 ? 0.25 : 0)], m: { all: cobertura, up: topo, down: null }, g: 'fatia' });
    });
    cubes.push({ n: 'escorrido_1', f: [5, 3.75, 12.5], t: [6, 6, 12.75], m: cobertura, g: 'fatia' });
    cubes.push({ n: 'escorrido_2', f: [9, 4.75, 12.5], t: [10.5, 6, 12.75], m: cobertura, g: 'fatia' });
    cubes.push({ n: 'escorrido_3', f: [11.75, 4.25, 10], t: [12, 6, 11], m: cobertura, g: 'fatia' });
    return cubes.concat(extra || []);
  }
  function garrafa(vidro, gargalo, rotulo, alta) {
    const h = alta ? 8 : 7, top = alta ? 13.5 : 11.5;
    const c = [
      { n: 'corpo', f: [6, 0, 6], t: [10, h, 10], m: { all: vidro, north: rotulo || vidro, south: rotulo || vidro, down: null }, g: 'garrafa' },
      { n: 'corpo_x', f: [5.5, 0.5, 6.5], t: [10.5, h - 0.5, 9.5], m: { all: vidro, down: null }, g: 'garrafa' },
      { n: 'corpo_z', f: [6.5, 0.5, 5.5], t: [9.5, h - 0.5, 10.5], m: { all: vidro, north: rotulo || vidro, south: rotulo || vidro, down: null }, g: 'garrafa' },
      { n: 'ombro', f: [6.5, h, 6.5], t: [9.5, h + 1, 9.5], m: vidro, g: 'garrafa' },
      { n: 'gargalo', f: [7.25, h + 1, 7.25], t: [8.75, top, 8.75], m: { all: gargalo, down: null }, g: 'garrafa' },
      { n: 'boca', f: [7, top - 0.75, 7], t: [9, top, 9], m: gargalo, g: 'garrafa' },
      { n: 'rolha', f: [7.5, top, 7.5], t: [8.5, top + 1.25, 8.5], m: 'rolha', g: 'garrafa' }
    ];
    return c;
  }
  function vidroEscuro(cor) { return (g, x, y, w, h) => { g.fill(x, y, w, h, cor, 0.05); for (let j = 1; j < h - 1; j++) g.px(x + 1, y + j, mix(cor, '#cfe0d0', 0.35)); g.px(x + 2, y + 2, mix(cor, '#ffffff', 0.4)); }; }
  function turvo(cor) { return (g, x, y, w, h) => { g.fill(x, y, w, h, cor, 0.12); g.dots(x, y, w, h, mix(cor, '#e8d8e8', 0.25), w * h / 4); for (let j = 1; j < h - 1; j++) g.px(x + 1, y + j, mix(cor, '#ffffff', 0.45)); }; }
  const rolha = { r: [28, 28, 4, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b98a5a', 0.1); g.dots(x, y, w, h, '#8f6a43', 4); } };
  function rotulo(fundo, faixa) { return (g, x, y, w, h) => { g.fill(x, y, w, h, '#2c3a2a', 0.05); g.fill(x, y + 2, w, 4, fundo, 0.04); g.fill(x, y + 3, w, 1, faixa, 0.03); g.px(x + 1, y + 4, faixa); g.px(x + 3, y + 4, faixa); }; }

  window.ITENS2 = {
    polvilho: {
      name: 'polvilho', tex: 'polvilho', folder: 'item',
      sw: {
        saco: { r: [0, 0, 16, 10], o: [0, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f2efe8', 0.03); g.dots(x, y, w, h, '#dcd6ca', 16); for (let i = 0; i < w; i++) { g.px(x + i, y + 4, '#6f9fc4'); g.px(x + i, y + 5, '#6f9fc4'); } for (let i = 1; i < w; i += 3) g.px(x + i, y + 7, '#cfc8bb'); } },
        topo: { r: [0, 10, 16, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#ebe6dc', 0.04); for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j++) g.px(x + i, y + j, '#dcd5c8'); } },
        bolinha: { r: [16, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#fbfaf6', 0.03); g.dots(x, y, w, h, '#e6e1d6', 8); } },
        rolha
      },
      cubes: [
        { n: 'saco', f: [4.5, 0, 5.5], t: [11.5, 8, 10.5], m: { all: 'saco', up: 'topo', down: null } },
        { n: 'barriga', f: [4, 0.5, 6], t: [12, 7, 10], m: { all: 'saco', down: null } },
        { n: 'dobra', f: [4.5, 8, 7.25], t: [11.5, 9.5, 8.75], m: { all: 'topo' } },
        { n: 'bolinha_1', f: [12.25, 0, 4.5], t: [13.75, 1.5, 6], m: 'bolinha' },
        { n: 'bolinha_2', f: [11.5, 0, 3], t: [12.5, 1, 4], m: 'bolinha' },
        { n: 'bolinha_3', f: [13.5, 0, 6.5], t: [14.5, 1, 7.5], m: 'bolinha' },
        { n: 'monte', f: [12.25, 0, 3.75], t: [14.25, 0.5, 6.75], m: 'bolinha' }
      ]
    },

    pao_forma: {
      name: 'pao_forma', tex: 'pao_forma', folder: 'item', display: A.D.item,
      sw: {
        casca: { r: [0, 0, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b9773a', 0.08); g.dots(x, y, w, h, '#a4642c', 20); g.dots(x, y, w, h, '#cc8b49', 12); } },
        topo: { r: [0, 8, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#9a5a26', 0.08); g.dots(x, y, w, h, '#b06d33', 16); } },
        miolo: { r: [16, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#ecd9ac', 0.05); g.dots(x, y, w, h, '#d9c08c', 10); for (let i = 0; i < w; i++) { g.px(x + i, y, '#b9773a'); } for (let j = 0; j < h; j++) { g.px(x, y + j, '#b9773a'); g.px(x + w - 1, y + j, '#b9773a'); } } },
        tabua: { r: [0, 16, 16, 10], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#a27a4c', 3) }
      },
      cubes: [
        { n: 'tabua', f: [1, 0, 4], t: [15, 1, 12], m: 'tabua' },
        { n: 'pao', f: [2, 1, 5.5], t: [10.5, 7, 10.5], m: { all: 'casca', east: 'miolo', down: null } },
        { n: 'copa', f: [2.25, 7, 5.75], t: [10.5, 8.25, 10.25], m: { all: 'topo', east: 'miolo', down: null } },
        { n: 'fatia_1', f: [11, 1, 5.5], t: [12, 7.25, 10.5], m: { all: 'casca', east: 'miolo', west: 'miolo', down: null } },
        { n: 'fatia_2', f: [12.75, 1, 5.5], t: [13.75, 7.25, 10.5], r: ['z', -22.5, [13.75, 1, 8]], m: { all: 'casca', east: 'miolo', west: 'miolo', down: null } }
      ]
    },

    pao_queijo: {
      name: 'pao_queijo', tex: 'pao_queijo', folder: 'item',
      sw: {
        massa: { r: [0, 0, 16, 16], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e2b260', 0.07); g.dots(x, y, w, h, '#c98f3e', 30); g.dots(x, y, w, h, '#f4d58e', 20); g.dots(x, y, w, h, '#f7ecc4', 8); } },
        guardanapo: { r: [16, 0, 16, 16], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f1ece2', 0.03); for (let i = 0; i < w; i++) { g.px(x + i, y + 1, '#c0503a'); g.px(x + 1, y + i, '#c0503a'); g.px(x + i, y + h - 2, '#c0503a'); g.px(x + w - 2, y + i, '#c0503a'); } } }
      },
      cubes: [{ n: 'guardanapo', f: [1.5, 0, 1.5], t: [14.5, 0.25, 14.5], m: { all: 'guardanapo' } }]
        .concat(bola('bola_1', 5.5, 6, 5, 4.5, { all: 'massa', down: null }, 'bolinhas').map(c => ({ ...c, f: [c.f[0], c.f[1] + 0.25, c.f[2]], t: [c.t[0], c.t[1] + 0.25, c.t[2]] })))
        .concat(bola('bola_2', 10.5, 6.5, 5, 4.5, { all: 'massa', down: null }, 'bolinhas').map(c => ({ ...c, f: [c.f[0], c.f[1] + 0.25, c.f[2]], t: [c.t[0], c.t[1] + 0.25, c.t[2]] })))
        .concat(bola('bola_3', 8, 10.75, 5, 4.5, { all: 'massa', down: null }, 'bolinhas').map(c => ({ ...c, f: [c.f[0], c.f[1] + 0.25, c.f[2]], t: [c.t[0], c.t[1] + 0.25, c.t[2]] })))
    },

    bolo_mel: {
      name: 'bolo_mel', tex: 'bolo_mel', folder: 'item',
      sw: {
        pires: { r: [0, 24, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#eef0f2', 0.02); g.dots(x, y, w, h, '#d6dce3', 10); } },
        massa: { r: [0, 0, 12, 12], o: [0, 10], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b9793d', 0.07); g.dots(x, y, w, h, '#a06430', 24); for (let i = 0; i < w; i++) { g.px(x + i, y + 2, '#d89a2a'); g.px(x + i, y + 3, '#e2a93a'); } } },
        casca: { r: [12, 0, 12, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#7d4a22', 0.08); g.dots(x, y, w, h, '#6a3c1a', 20); } },
        calda: { r: [0, 12, 12, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#d9901c', 0.06); g.dots(x, y, w, h, '#f0b443', 10); } },
        calda_topo: { r: [12, 12, 12, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#d48a18', 0.06); g.dots(x, y, w, h, '#f6c35a', 14); g.dots(x, y, w, h, '#b86f10', 8); } },
        favo: { r: [24, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f2b232', 0.05); for (let j = 0; j < h; j += 2) for (let i = (j / 2) % 2; i < w; i += 2) g.px(x + i, y + j, '#c98a12'); } }
      },
      cubes: fatia('bolo_mel', 'calda', 'calda_topo', [{ n: 'favo', f: [7.25, 6.75, 9], t: [9.75, 8, 11], r: ['y', 22.5], m: 'favo' }])
    },

    bolo_laranja: {
      name: 'bolo_laranja', tex: 'bolo_laranja', folder: 'item',
      sw: {
        pires: { r: [0, 24, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#eef0f2', 0.02); g.dots(x, y, w, h, '#d6dce3', 10); } },
        massa: { r: [0, 0, 12, 12], o: [0, 10], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f0c45a', 0.06); g.dots(x, y, w, h, '#ddaa40', 22); g.dots(x, y, w, h, '#f8d98a', 10); for (let i = 0; i < w; i++) g.px(x + i, y + 3, '#f29a2e'); } },
        casca: { r: [12, 0, 12, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#c47a2c', 0.08); g.dots(x, y, w, h, '#a8641e', 18); } },
        calda: { r: [0, 12, 12, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f28a1e', 0.05); g.dots(x, y, w, h, '#ffb04a', 10); } },
        calda_topo: { r: [12, 12, 12, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f0861a', 0.05); g.dots(x, y, w, h, '#ffb24c', 12); g.dots(x, y, w, h, '#e8d070', 6); } },
        rodela: { r: [24, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#ff9a24', 0.05); for (let i = 0; i < w; i++) { g.px(x + i, y, '#f7e6c4'); g.px(x + i, y + h - 1, '#f7e6c4'); g.px(x + i, y + 3, '#f7e6c4'); } for (let j = 0; j < h; j++) { g.px(x, y + j, '#f7e6c4'); g.px(x + w - 1, y + j, '#f7e6c4'); g.px(x + 3, y + j, '#f7e6c4'); } } },
        casca_lar: { r: [24, 8, 8, 4], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#e86f10', 0.06) }
      },
      cubes: fatia('bolo_laranja', 'calda', 'calda_topo', [{ n: 'rodela', f: [6.5, 6.75, 8.5], t: [9.5, 7.5, 11.5], r: ['y', 22.5], m: { all: 'casca_lar', up: 'rodela', down: null } }])
    },

    queijo_canastra: {
      name: 'queijo_canastra', tex: 'queijo_canastra', folder: 'item',
      sw: {
        casca: { r: [0, 0, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#a8752a', 0.08); g.dots(x, y, w, h, '#8a5e20', 24); g.dots(x, y, w, h, '#c28d3c', 10); } },
        topo: { r: [0, 8, 16, 16], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#efd27c', 0.04); g.dots(x, y, w, h, '#e0bd5e', 12); g.dots(x, y, w, h, '#f7e3a0', 10); } },
        miolo: { r: [16, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f4dc8c', 0.04); g.dots(x, y, w, h, '#e3c56c', 6); for (let i = 0; i < w; i++) g.px(x + i, y, '#c99a3e'); } },
        tabua: { r: [16, 8, 16, 16], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#9b7246', 4, true) }
      },
      cubes: [{ n: 'tabua', f: [1.5, 0, 1.5], t: [14.5, 1, 14.5], m: 'tabua' }]
        .concat(roda('queijo', 7, 9, 5, 1, 6, { all: 'casca', up: 'topo', down: null }, 'queijo'))
        .concat([
          { n: 'cunha_1', f: [12.5, 1, 2], t: [14.5, 4.5, 5], m: { all: 'miolo', up: 'topo', east: 'casca', down: null }, g: 'cunha' },
          { n: 'cunha_2', f: [11.5, 1, 2.75], t: [12.5, 4.5, 4.25], m: { all: 'miolo', up: 'topo', down: null }, g: 'cunha' }
        ])
    },

    bacon: {
      name: 'bacon', tex: 'bacon', folder: 'item', display: A.D.flat,
      sw: {
        tira: { r: [0, 0, 3, 12], p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) { g.px(x, y + j, '#9c2f25'); g.px(x + 1, y + j, '#f1d6c0'); g.px(x + 2, y + j, '#b43a2c'); } g.dots(x, y, w, h, '#7d2219', 4); } },
        tira2: { r: [3, 0, 3, 12], p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) { g.px(x, y + j, '#f1d6c0'); g.px(x + 1, y + j, '#a8352a'); g.px(x + 2, y + j, '#f1d6c0'); } g.dots(x, y, w, h, '#e2bfa6', 3); } },
        lado: { r: [6, 0, 12, 2], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#a8352a', 0.08); g.dots(x, y, w, h, '#f1d6c0', 8); } },
        papel: { r: [0, 16, 16, 16], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e9dcc4', 0.04); g.dots(x, y, w, h, '#d3c2a4', 18); } }
      },
      cubes: (function () {
        const c = [{ n: 'papel', f: [1.5, 0, 2], t: [14.5, 0.25, 14], m: 'papel' }];
        const xs = [2.5, 6.5, 10.5], seg = [[2.5, 6, 0], [6, 9.5, 0.75], [9.5, 13.5, 0]];
        xs.forEach((x, i) => seg.forEach(([z0, z1, dy], s) => c.push({ n: 'tira_' + (i + 1) + '_' + (s + 1), f: [x, 0.25 + dy + (i === 1 ? 0.5 : 0) * (s === 1 ? 0 : 1), z0], t: [x + 3, 1 + dy + (i === 1 ? 0.5 : 0) * (s === 1 ? 0 : 1), z1], m: { all: 'lado', up: { s: i === 1 ? 'tira2' : 'tira' }, down: null }, g: 'tiras' })));
        return c;
      })()
    },

    carne_defumada: {
      name: 'carne_defumada', tex: 'carne_defumada', folder: 'item',
      sw: {
        carne: { r: [0, 0, 16, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#5a2e1c', 0.1); g.dots(x, y, w, h, '#3e1f12', 34); g.dots(x, y, w, h, '#7a4126', 20); g.dots(x, y, w, h, '#8f5a2c', 6); } },
        corte: { r: [16, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#9a3a2c', 0.08); g.dots(x, y, w, h, '#c0604a', 8); for (let i = 0; i < w; i++) { g.px(x + i, y, '#4a2416'); g.px(x + i, y + h - 1, '#4a2416'); } for (let j = 0; j < h; j++) { g.px(x, y + j, '#4a2416'); g.px(x + w - 1, y + j, '#4a2416'); } } },
        barbante: { r: [24, 0, 2, 16], p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) { g.px(x, y + j, j % 2 ? '#d8c49a' : '#c2ab7c'); g.px(x + 1, y + j, j % 2 ? '#c2ab7c' : '#d8c49a'); } } },
        tabua: { r: [0, 16, 16, 16], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#a27a4c', 4) }
      },
      cubes: [
        { n: 'tabua', f: [1, 0, 3], t: [15, 1, 13], m: 'tabua' },
        { n: 'peca', f: [3, 1, 5], t: [13, 7, 11], m: { all: 'carne', east: 'corte', down: null }, g: 'carne' },
        { n: 'peca_z', f: [3.5, 1.5, 4.5], t: [12.75, 6.5, 11.5], m: { all: 'carne', down: null }, g: 'carne' },
        { n: 'peca_y', f: [3.5, 7, 5.75], t: [12.75, 7.75, 10.25], m: { all: 'carne' }, g: 'carne' },
        { n: 'peca_o', f: [2.5, 1.5, 5.75], t: [3, 6.25, 10.25], m: 'carne', g: 'carne' },
        { n: 'laco_1', f: [5.5, 1, 4.25], t: [6.25, 8, 11.75], m: { all: 'barbante', down: null }, g: 'barbante' },
        { n: 'laco_2', f: [9.25, 1, 4.25], t: [10, 8, 11.75], m: { all: 'barbante', down: null }, g: 'barbante' },
        { n: 'laco_3', f: [2.25, 3.75, 4.25], t: [13.25, 4.5, 11.75], m: { all: 'barbante', down: null, east: null }, g: 'barbante' },
        { n: 'no', f: [7.25, 7.75, 7.5], t: [8.5, 8.5, 8.75], m: 'barbante', g: 'barbante' }
      ]
    },

    frango_defumado: {
      name: 'frango_defumado', tex: 'frango_defumado', folder: 'item',
      sw: {
        pele: { r: [0, 0, 16, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#a8642a', 0.09); g.dots(x, y, w, h, '#8a4c1c', 30); g.dots(x, y, w, h, '#c98a44', 18); g.dots(x, y, w, h, '#5e3214', 8); } },
        osso: { r: [16, 0, 8, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#efe6d0', 0.04); g.dots(x, y, w, h, '#d8ccb0', 4); } },
        prato: { r: [0, 16, 16, 16], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#eef0f2', 0.02); g.dots(x, y, w, h, '#d6dce3', 10); } }
      },
      cubes: [
        { n: 'coxa', f: [3, 0.5, 5.5], t: [9.5, 5.5, 10.5], m: { all: 'pele', down: null }, g: 'coxa' },
        { n: 'coxa_z', f: [3.5, 1, 5], t: [9, 5, 11], m: { all: 'pele', down: null }, g: 'coxa' },
        { n: 'coxa_x', f: [2.5, 1, 6], t: [10, 5, 10], m: { all: 'pele', down: null }, g: 'coxa' },
        { n: 'coxa_y', f: [3.75, 5.5, 6.25], t: [8.75, 6, 9.75], m: 'pele', g: 'coxa' },
        { n: 'afina', f: [9.5, 1.5, 6.5], t: [11.75, 4.5, 9.5], m: { all: 'pele', down: null }, g: 'coxa' },
        { n: 'osso', f: [11.75, 2.25, 7.25], t: [14, 3.75, 8.75], m: 'osso', g: 'osso' },
        { n: 'junta', f: [14, 1.75, 6.5], t: [15.25, 4.25, 9.5], m: 'osso', g: 'osso' },
        { n: 'prato', f: [1.5, 0, 3], t: [14.5, 0.5, 13], m: 'prato' }
      ]
    },

    mosto_uva: {
      name: 'mosto_uva', tex: 'mosto_uva', folder: 'item', display: A.D.item,
      sw: { vidro: { r: [0, 0, 8, 12], p: turvo('#6b2a6e') }, gargalo: { r: [8, 0, 4, 8], p: turvo('#7c4a80') }, pano: { r: [12, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e6dcc4', 0.05); for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j++) g.px(x + i, y + j, '#d3c6a8'); } }, rolha },
      cubes: garrafa('vidro', 'gargalo', null, false).map(c => c.n === 'rolha' ? { ...c, n: 'pano', f: [6.75, 10.75, 6.75], t: [9.25, 12, 9.25], m: 'pano' } : c)
    },
    mosto_jabuticaba: {
      name: 'mosto_jabuticaba', tex: 'mosto_jabuticaba', folder: 'item', display: A.D.item,
      sw: { vidro: { r: [0, 0, 8, 12], p: turvo('#2e1530') }, gargalo: { r: [8, 0, 4, 8], p: turvo('#43264a') }, pano: { r: [12, 0, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e6dcc4', 0.05); for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j++) g.px(x + i, y + j, '#d3c6a8'); } }, rolha },
      cubes: garrafa('vidro', 'gargalo', null, false).map(c => c.n === 'rolha' ? { ...c, n: 'pano', f: [6.75, 10.75, 6.75], t: [9.25, 12, 9.25], m: 'pano' } : c)
    },
    vinho_tinto: {
      name: 'vinho_tinto', tex: 'vinho_tinto', folder: 'item', display: A.D.item,
      sw: { vidro: { r: [0, 0, 8, 12], p: vidroEscuro('#24352a') }, gargalo: { r: [8, 0, 4, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#24352a', 0.05); g.fill(x, y, w, 3, '#7a1f2b', 0.05); } }, rotulo: { r: [12, 0, 8, 8], p: rotulo('#efe3c6', '#7a1f2b') }, rolha },
      cubes: garrafa('vidro', 'gargalo', 'rotulo', true)
    },
    vinho_jabuticaba: {
      name: 'vinho_jabuticaba', tex: 'vinho_jabuticaba', folder: 'item', display: A.D.item,
      sw: { vidro: { r: [0, 0, 8, 12], p: vidroEscuro('#2a2433') }, gargalo: { r: [8, 0, 4, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#2a2433', 0.05); g.fill(x, y, w, 3, '#5b2a6e', 0.05); } }, rotulo: { r: [12, 0, 8, 8], p: rotulo('#efe3c6', '#5b2a6e') }, rolha },
      cubes: garrafa('vidro', 'gargalo', 'rotulo', true)
    }
  };
})();
'ok'
