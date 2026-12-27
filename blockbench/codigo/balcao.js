(function () {
  const A = window.AG, dark = A.dark, mix = A.mix;
  // Balcão de Encomendas: mesa inclinada com o livro de pedidos, tabuleta de bilhetes atrás e um caixote da fazenda embaixo.
  // Frente no norte. Fica no lugar de um atril: o plugin Encomendas põe uma BARRIER no bloco e este modelo num ItemDisplay.
  const ESC = '#4a3020', MED = '#6a4730', CLARO = '#8a6242', LATAO = '#c8983c', PAPEL = '#eadcb8', TINTA = '#5c4a3c', CERA = '#a81c26';
  const pagina = lacre => (g, x, y, w, h) => {
    g.fill(x, y, w, h, PAPEL, 0.03);
    for (let j = 0; j < h; j++) g.px(x + (lacre ? 0 : w - 1), y + j, dark(PAPEL, 0.82));
    for (let j = 1; j < h - 1; j += 2) { const n = 2 + Math.floor(g.r() * 2); for (let i = 1; i <= n; i++) g.px(x + i, y + j, mix(TINTA, PAPEL, 0.25)); if (!(lacre && j > h - 5)) g.px(x + w - 2, y + j, j % 4 === 1 ? '#8a3a2a' : '#4a6a3a'); }
    if (lacre) { g.fill(x + w - 3, y + h - 4, 2, 2, CERA, 0.05); g.px(x + w - 3, y + h - 4, '#d84a4e'); }
  };
  const bilhete = (cor, alfinete) => (g, x, y, w, h) => {
    g.fill(x, y, w, h, cor, 0.04);
    for (let j = 2; j < h - 1; j += 2) for (let i = 1; i < w - 1; i++) if (i < w - 2 || j % 4) g.px(x + i, y + j, mix(TINTA, cor, 0.35));
    g.px(x + Math.floor(w / 2), y, alfinete); g.px(x + w - 1, y + h - 1, dark(cor, 0.78));
  };
  window.BALCAO = {
    name: 'balcao_encomendas', tex: 'balcao_encomendas', folder: 'movel', size: 64, dens: 1, display: A.D.st2,
    sw: {
      tampo: { r: [0, 0, 24, 16], p: (g, x, y, w, h) => g.planks(x, y, w, h, MED, 4) },
      escura: { r: [24, 0, 24, 12], p: (g, x, y, w, h) => g.planks(x, y, w, h, ESC, 4) },
      pe: { r: [48, 0, 8, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, ESC, 0.08); for (let j = 0; j < h; j++) g.px(x + 1, y + j, dark(ESC, 1.3)); } },
      anel: { r: [56, 0, 8, 8], p: (g, x, y, w, h) => g.fill(x, y, w, h, CLARO, 0.07) },
      latao: { r: [56, 8, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, LATAO, 0.07); g.dots(x, y, w, h, '#f0cc6c', 9); g.dots(x, y, w, h, '#8c6424', 8); } },
      capa: { r: [24, 12, 14, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#6a2420', 0.07); for (let i = 0; i < w; i++) { g.px(x + i, y, '#8c6424'); g.px(x + i, y + h - 1, '#8c6424'); } } },
      pag_a: { r: [0, 16, 5, 8], rand: false, p: pagina(false) },
      pag_b: { r: [5, 16, 5, 8], rand: false, p: pagina(true) },
      folhas: { r: [10, 16, 12, 2], p: (g, x, y, w, h) => { g.fill(x, y, w, h, PAPEL, 0.05); for (let i = 0; i < w; i++) g.px(x + i, y + 1, dark(PAPEL, 0.8)); } },
      fita: { r: [22, 16, 2, 8], p: (g, x, y, w, h) => g.fill(x, y, w, h, CERA, 0.06) },
      cortica: { r: [38, 12, 18, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#a87c4e', 0.08); g.dots(x, y, w, h, '#8a6038', 30); g.dots(x, y, w, h, '#c49a68', 20); } },
      nota_a: { r: [0, 24, 4, 6], rand: false, p: bilhete('#f0e4c4', '#c03030') },
      nota_b: { r: [4, 24, 5, 5], rand: false, p: bilhete('#e6d29a', '#3a78b0') },
      nota_c: { r: [9, 24, 4, 6], rand: false, p: bilhete('#dfe6d0', '#c8983c') },
      vidro: { r: [13, 24, 4, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#28344a', 0.08); g.px(x, y, '#6a86ac'); g.px(x, y + 1, '#4a6286'); } },
      tinta: { r: [17, 24, 2, 2], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#10101a', 0.05) },
      pena: { r: [19, 24, 4, 8], rand: false, p: (g, x, y, w, h) => { g.clear(x, y, w, h); for (let j = 0; j < 7; j++) { g.px(x + 1, y + j, '#f4f0e4'); if (j < 6) g.px(x + 2, y + j, j % 2 ? '#d4cebc' : '#ece6d6'); if (j > 0 && j < 5) g.px(x, y + j, '#dcd6c6'); if (j > 1 && j < 5) g.px(x + 3, y + j, '#c4beac'); } g.px(x + 1, y + 7, '#4a3a2a'); g.px(x + 1, y + 6, '#a89a84'); } },
      embrulho: { r: [24, 24, 12, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b48a58', 0.05); g.dots(x, y, w, h, '#9c7446', 14); } },
      barbante: { r: [36, 24, 6, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e4d0a0', 0.05); g.dots(x, y, w, h, '#b89a64', 8); } },
      ripa: { r: [38, 20, 18, 4], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#a87c50', 4) },
      cenoura: { r: [42, 24, 6, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e8782a', 0.06); g.dots(x, y, w, h, '#c05a18', 7); g.dots(x, y, w, h, '#ffa04c', 5); } },
      rama: { r: [48, 24, 6, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#4c9434', 0.1); g.dots(x, y, w, h, '#76c04c', 9); g.dots(x, y, w, h, '#2f6a22', 7); } },
      trigo: { r: [54, 24, 6, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#dcb044', 0.08); g.dots(x, y, w, h, '#f6d878', 12); g.dots(x, y, w, h, '#a87a20', 12); } },
      palha: { r: [0, 32, 12, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b89444', 0.12); g.dots(x, y, w, h, '#e0c070', 20); g.dots(x, y, w, h, '#84642a', 20); } }
    },
    cubes: (() => {
      const c = [], P = [8, 11.6, 1], inc = (n, f, t, m, g, e) => c.push({ n, f, t, m, g, r: ['x', -22.5, P], ...e });
      const reto = (n, f, t, m, g, e) => c.push({ n, f, t, m, g, ...e });
      // pés torneados: sapata, bojo, anel claro e colarinho
      for (const [k, x, z] of [['no', -1, 1], ['ne', 14, 1], ['so', -1, 12], ['se', 14, 12]]) {
        reto('sapata_' + k, [x, 0, z], [x + 3, 1.5, z + 3], { all: 'pe', down: null }, 'pes');
        reto('perna_' + k, [x + .6, 1.5, z + .6], [x + 2.4, 10, z + 2.4], { all: 'pe', up: null, down: null }, 'pes');
        reto('bojo_' + k, [x + .1, 5.4, z + .1], [x + 2.9, 8, z + 2.9], 'pe', 'pes');
        reto('anel_' + k, [x - .1, 8.4, z - .1], [x + 3.1, 9.2, z + 3.1], 'anel', 'pes');
        reto('ponteira_' + k, [x - .2, 0, z - .2], [x + 3.2, .8, z + 3.2], { all: 'latao', down: null }, 'pes');
      }
      reto('prateleira', [-.4, 1.8, 1.6], [16.4, 2.6, 14.4], 'escura', 'mesa');
      // o corpo da mesa, em degraus escondidos sob o tampo inclinado
      reto('saia', [-1, 9.8, 1.6], [17, 11.8, 15], 'escura', 'mesa');
      reto('lado_1', [-.8, 11.8, 4.2], [16.8, 12.8, 15], { all: 'escura', up: null, down: null }, 'mesa');
      reto('lado_2', [-.8, 12.8, 6.6], [16.8, 13.8, 15], { all: 'escura', up: null, down: null }, 'mesa');
      reto('lado_3', [-.8, 13.8, 9], [16.8, 14.8, 15], { all: 'escura', up: null, down: null }, 'mesa');
      reto('lado_4', [-.8, 14.8, 11.4], [16.8, 16.2, 15], { all: 'escura', up: null, down: null }, 'mesa');
      inc('tampo', [-2, 11.6, 1], [18, 12.8, 13.4], 'tampo', 'tampo');
      inc('beirada', [-2, 11.4, .2], [18, 13.8, 1.2], 'escura', 'tampo');
      for (const [k, x] of [['o', -2.2], ['l', 16.2]]) {
        inc('cantoneira_f' + k, [x, 11.2, 0], [x + 2, 14, 2], 'latao', 'tampo');
        inc('cantoneira_t' + k, [x, 11.4, 11.6], [x + 2, 13, 13.5], 'latao', 'tampo');
      }
      // o livro: a página da esquerda de quem lê fica a leste
      inc('capa', [2, 12.8, 2.6], [14, 13.2, 11.6], 'capa', 'livro');
      inc('folhas_a', [8, 13.2, 3.1], [13.4, 13.9, 11.1], { all: 'folhas', up: { s: 'pag_a', uv: [1.25, 6, 0, 4] }, down: null }, 'livro');
      inc('folhas_b', [2.6, 13.2, 3.1], [8, 13.9, 11.1], { all: 'folhas', up: { s: 'pag_b', uv: [2.5, 6, 1.25, 4] }, down: null }, 'livro');
      inc('curva_a', [8.7, 13.9, 3.1], [12.4, 14.3, 11.1], { all: 'folhas', up: { s: 'pag_a', uv: [1.05, 6, .2, 4] }, down: null }, 'livro');
      inc('curva_b', [3.6, 13.9, 3.1], [7.3, 14.3, 11.1], { all: 'folhas', up: { s: 'pag_b', uv: [2.3, 6, 1.4, 4] }, down: null }, 'livro');
      inc('fita', [7.7, 13.9, 1.4], [8.3, 14.05, 11.4], 'fita', 'livro');
      // prateleira de trás: pena, sineta e pacote
      reto('patamar', [-2, 16.2, 12.6], [18, 17.4, 16], 'tampo', 'fundo');
      reto('tinteiro', [14, 17.4, 13], [16.4, 19.2, 15.2], 'vidro', 'objetos');
      reto('gargalo', [14.6, 19.2, 13.5], [15.8, 19.9, 14.7], { all: 'latao', up: 'tinta' }, 'objetos');
      c.push({ n: 'pena', f: [13.4, 19.4, 14.1], t: [17.4, 27.4, 14.1], m: { all: null, north: { s: 'pena', uv: [4.75, 6, 5.75, 8] }, south: { s: 'pena', uv: [5.75, 6, 4.75, 8] } }, g: 'objetos', r: ['z', -22.5, [15.2, 19.6, 14.1]], shade: false });
      reto('sineta_pe', [9.6, 17.4, 12.9], [12.6, 18, 15.5], 'escura', 'objetos');
      reto('sineta', [10, 18, 13.2], [12.2, 19.6, 15.2], 'latao', 'objetos');
      reto('sineta_topo', [10.5, 19.6, 13.7], [11.7, 20.2, 14.7], 'latao', 'objetos');
      reto('sineta_botao', [10.8, 20.2, 13.95], [11.4, 20.9, 14.45], 'fita', 'objetos');
      reto('pacote', [-.8, 17.4, 12.8], [4, 20.8, 15.6], 'embrulho', 'objetos');
      reto('barbante_v', [1.2, 17.35, 12.65], [2, 20.95, 15.75], 'barbante', 'objetos');
      reto('barbante_h', [-.95, 18.8, 12.65], [4.15, 19.5, 15.75], 'barbante', 'objetos');
      c.push({ n: 'laco_a', f: [1.4, 20.9, 13.7], t: [3.4, 21.6, 14.6], m: 'barbante', g: 'objetos', r: ['z', 22.5, [1.6, 20.9, 14.1]] });
      c.push({ n: 'laco_b', f: [-.2, 20.9, 13.7], t: [1.8, 21.6, 14.6], m: 'barbante', g: 'objetos', r: ['z', -22.5, [1.6, 20.9, 14.1]] });
      // tabuleta com os três bilhetes
      for (const [k, x] of [['o', -1.6], ['l', 15.8]]) { reto('poste_' + k, [x, 16.2, 15.4], [x + 1.8, 28.6, 17], 'pe', 'tabuleta'); reto('bola_' + k, [x - .2, 28.6, 15.2], [x + 2, 30, 17.2], 'latao', 'tabuleta'); }
      reto('cortica', [.2, 20.8, 15.9], [15.8, 27.4, 16.6], { all: 'cortica', west: null, east: null }, 'tabuleta');
      reto('moldura_b', [.2, 19.8, 15.6], [15.8, 20.9, 16.8], { all: 'escura', west: null, east: null }, 'tabuleta');
      reto('moldura_c', [.2, 27.2, 15.6], [15.8, 28.3, 16.8], { all: 'escura', west: null, east: null }, 'tabuleta');
      const nota = (n, s, uv, x, y, w, h, a) => c.push({ n, f: [x, y, 15.6], t: [x + w, y + h, 15.75], m: { all: s, north: { s, uv } }, g: 'tabuleta', r: ['z', a, [x + w / 2, y + h, 15.7]] });
      nota('bilhete_a', 'nota_a', [0, 6, 1, 7.5], 9.9, 21.6, 3.6, 5.2, 5);
      nota('bilhete_b', 'nota_b', [1, 6, 2.25, 7.25], 5.4, 22.4, 4.2, 4.4, -4);
      nota('bilhete_c', 'nota_c', [2.25, 6, 3.25, 7.5], 1.2, 21.4, 3.6, 5.2, 3);
      // o caixote da fazenda, na prateleira de baixo
      for (const [k, y] of [['b', 2.7], ['c', 4.5]]) {
        reto('ripa_n' + k, [2.4, y, 2.2], [13.6, y + 1.5, 3], 'ripa', 'caixote'); reto('ripa_s' + k, [2.4, y, 11.6], [13.6, y + 1.5, 12.4], 'ripa', 'caixote');
        reto('ripa_o' + k, [2.4, y, 3], [3.2, y + 1.5, 11.6], { all: 'ripa', north: null, south: null }, 'caixote'); reto('ripa_l' + k, [12.8, y, 3], [13.6, y + 1.5, 11.6], { all: 'ripa', north: null, south: null }, 'caixote');
      }
      reto('palha', [3.2, 2.6, 3], [12.8, 5.4, 11.6], { all: 'palha', down: null }, 'caixote');
      [[10.6, 3.3, -22.5], [8.7, 3.8, 0], [6.9, 3.2, 22.5]].forEach(([x, z, a], i) => {
        const o = [x + .8, 5.4, z + .8];
        c.push({ n: 'cenoura_' + i, f: [x, 4.8, z], t: [x + 1.7, 7.2, z + 1.7], m: { all: 'cenoura', down: null }, g: 'caixote', r: ['z', a, o] });
        c.push({ n: 'rama_' + i, f: [x + .3, 7.2, z + .3], t: [x + 1.4, 9.2, z + 1.4], m: { all: 'rama', down: null }, g: 'caixote', r: ['z', a, o] });
      });
      [[3.7, 3.2, 0], [5, 3.4, -22.5], [4.4, 5, 0]].forEach(([x, z, a], i) => c.push({ n: 'trigo_' + i, f: [x, 5, z], t: [x + 1.2, 9.2, z + 1.2], m: { all: 'trigo', down: null }, g: 'caixote', r: ['x', a, [x + .6, 6, z + .6]] }));
      return c;
    })()
  };
})();
'ok'
