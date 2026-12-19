(function () {
  const A = window.AG, dark = A.dark, mix = A.mix;
  const brasa = (g, x, y, w, h) => { g.fill(x, y, w, h, '#e0621a', 0.12); g.dots(x, y, w, h, '#ffb02e', w * h / 3); g.dots(x, y, w, h, '#ffe07a', w * h / 8); g.dots(x, y, w, h, '#a83212', w * h / 6); };

  function forno(aceso) {
    const sw = {
      tijolo: { r: [0, 0, 16, 8], dens: 1, p: (g, x, y, w, h) => g.bricks(x, y, w, h, '#9a4a34', '#a8927e', 5, 3) },
      barro: { r: [16, 0, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b37450', 0.07); g.dots(x, y, w, h, '#9c6142', 18); g.dots(x, y, w, h, '#c78a62', 10); } },
      base_frente: { r: [0, 8, 16, 4], dens: 1, o: [0, 12], p: (g, x, y, w, h) => { g.bricks(x, y, w, h, '#9a4a34', '#a8927e', 5, 3); g.fill(x + 3, y + 1, 10, 3, '#2e2018', 0.05); for (const lx of [4, 7, 10]) { g.px(x + lx, y + 2, '#a07448'); g.px(x + lx + 1, y + 2, '#c8a070'); g.px(x + lx, y + 3, '#8a6038'); g.px(x + lx + 1, y + 3, '#a07448'); } } },
      boca: { r: [16, 8, 10, 7], dens: 1, o: [3, 5], p: (g, x, y, w, h) => {
        g.bricks(x, y, w, h, '#8e4430', '#a89880', 3, 2);
        for (let j = 1; j < h; j++) for (let i = 2; i < 8; i++) { if (j === 1 && (i === 2 || i === 7)) continue; g.px(x + i, y + j, j < 3 ? '#1e1612' : '#2a1d16'); }
        g.px(x + 3, y + 6, '#5a3a22'); g.px(x + 4, y + 6, '#6e4a2c'); g.px(x + 5, y + 6, '#5a3a22'); g.px(x + 6, y + 6, '#6e4a2c');
      } },
      brasa: { r: [0, 12, 6, 5], dens: 1, o: [5, 7], p: (g, x, y, w, h) => { brasa(g, x, y, w, h); g.clear(x, y, 1, 1); g.clear(x + w - 1, y, 1, 1); } },
      fuligem: { r: [26, 8, 4, 4], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#2b2522', 0.1) }
    };
    const cubes = [
      { n: 'base', f: [0, 0, 0], t: [16, 4, 16], m: { all: 'tijolo', north: 'base_frente', down: null }, g: 'base' },
      { n: 'cupula_1', f: [1, 4, 1], t: [15, 9, 15], m: { all: 'barro', down: null }, g: 'cupula' },
      { n: 'cupula_2', f: [2, 9, 2], t: [14, 12, 14], m: { all: 'barro', down: null }, g: 'cupula' },
      { n: 'cupula_3', f: [3.5, 12, 3.5], t: [12.5, 14, 12.5], m: { all: 'barro', down: null }, g: 'cupula' },
      { n: 'cupula_4', f: [5.5, 14, 5.5], t: [10.5, 15, 10.5], m: { all: 'barro', down: null }, g: 'cupula' },
      { n: 'boca', f: [3, 4, 0.5], t: [13, 11, 2], m: { all: 'tijolo', north: 'boca', down: null }, g: 'cupula' },
      { n: 'chamine', f: [9.5, 12, 10], t: [11.5, 16, 12], m: { all: 'tijolo', up: 'fuligem', down: null }, g: 'cupula' }
    ];
    if (aceso) cubes.push({ n: 'brasa', f: [5, 4, 0.3], t: [11, 9, 0.45], e: 12, m: { all: null, north: 'brasa' }, g: 'cupula' });
    return { name: aceso ? 'forno_lenha_aceso' : 'forno_lenha', tex: 'forno_lenha', folder: 'movel', dens: 0.5, display: A.D.st1, sw, cubes };
  }

  function defumadouro(aceso) {
    const sw = {
      tijolo: { r: [0, 0, 16, 8], dens: 1, p: (g, x, y, w, h) => g.bricks(x, y, w, h, '#8f4a36', '#9e8c78', 5, 3) },
      madeira: { r: [16, 0, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#6e4c31', 2, true) },
      porta: { r: [0, 8, 7, 11], o: [1, -8], p: (g, x, y, w, h) => { g.planks(x, y, w, h, '#7a5536', 2, true); for (let j = 0; j < h; j++) { g.px(x, y + j, '#4e3522'); g.px(x + w - 1, y + j, '#4e3522'); } g.fill(x + 1, y + 2, 1, 1, '#3c3c40', 0); g.fill(x + 1, y + 8, 1, 1, '#3c3c40', 0); g.px(x + 5, y + 5, '#2e2e32'); } },
      telhado: { r: [16, 8, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#4e3522', 2) },
      fuligem: { r: [7, 8, 4, 4], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#2b2522', 0.1) },
      fornalha: { r: [0, 20, 16, 3], dens: 1, o: [0, 13], p: (g, x, y, w, h) => { g.bricks(x, y, w, h, '#8f4a36', '#9e8c78', 5, 3); g.fill(x + 5, y, 6, 3, '#241a14', 0.05); } },
      fresta: { r: [24, 16, 8, 2], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#2a1d16', 0.06) },
      brasa: { r: [16, 16, 8, 4], p: brasa },
      brasa_fornalha: { r: [16, 20, 6, 2], dens: 1, o: [5, 13.5], p: brasa },
      linguica: { r: [0, 24, 8, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#8a3a22', 0.1); g.dots(x, y, w, h, '#6a2a18', 8); g.dots(x, y, w, h, '#b05a3a', 4); } }
    };
    const cubes = [
      { n: 'base', f: [0, 0, 0], t: [16, 3, 16], m: { all: 'tijolo', north: 'fornalha', down: null }, g: 'base' },
      { n: 'armario', f: [1, 3, 1], t: [15, 24, 15], m: { all: 'madeira', north: 'porta', down: null }, g: 'armario' },
      { n: 'poste_no', f: [0.5, 3, 0.5], t: [2, 24, 2], m: { all: 'telhado', down: null }, g: 'armario' },
      { n: 'poste_ne', f: [14, 3, 0.5], t: [15.5, 24, 2], m: { all: 'telhado', down: null }, g: 'armario' },
      { n: 'poste_so', f: [0.5, 3, 14], t: [2, 24, 15.5], m: { all: 'telhado', down: null }, g: 'armario' },
      { n: 'poste_se', f: [14, 3, 14], t: [15.5, 24, 15.5], m: { all: 'telhado', down: null }, g: 'armario' },
      { n: 'telhado_1', f: [0, 24, 0], t: [16, 26, 16], m: 'telhado', g: 'telhado' },
      { n: 'telhado_2', f: [1.5, 26, 1.5], t: [14.5, 27, 14.5], m: { all: 'telhado', down: null }, g: 'telhado' },
      { n: 'chamine', f: [5.5, 27, 5.5], t: [10.5, 31, 10.5], m: { all: 'tijolo', down: null }, g: 'telhado' },
      { n: 'chamine_topo', f: [5, 31, 5], t: [11, 32, 11], m: { all: 'tijolo', up: 'fuligem' }, g: 'telhado' },
      { n: 'barra', f: [15, 18, 4], t: [16, 18.5, 12], m: 'telhado', g: 'linguicas' },
      { n: 'linguica_1', f: [15.25, 14, 5], t: [16.25, 18, 6], m: 'linguica', g: 'linguicas' },
      { n: 'linguica_2', f: [15.25, 13.5, 7.5], t: [16.25, 18, 8.5], m: 'linguica', g: 'linguicas' },
      { n: 'linguica_3', f: [15.25, 14.5, 10], t: [16.25, 18, 11], m: 'linguica', g: 'linguicas' }
    ];
    for (const [i, y] of [[1, 9], [2, 14], [3, 19]]) cubes.push({ n: 'fresta_' + i, f: [3, y, 0.75], t: [13, y + 0.5, 1], e: aceso ? 10 : 0, m: { all: aceso ? 'brasa' : 'fresta', south: null }, g: 'frestas' });
    if (aceso) cubes.push({ n: 'brasa', f: [5, 0.5, -0.15], t: [11, 2.5, 0], e: 12, m: { all: null, north: 'brasa_fornalha' }, g: 'base' });
    return { name: aceso ? 'defumadouro_aceso' : 'defumadouro', tex: 'defumadouro', folder: 'movel', dens: 0.5, display: A.D.st2, sw, cubes };
  }

  window.ESTACOES = {
    forno_lenha: forno(false), forno_lenha_aceso: forno(true),
    defumadouro: defumadouro(false), defumadouro_aceso: defumadouro(true),

    queijaria: {
      name: 'queijaria', tex: 'queijaria', folder: 'movel', dens: 0.5, display: A.D.st1,
      sw: {
        tampo: { r: [0, 0, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#a47548', 2) },
        perna: { r: [16, 0, 4, 8], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#6e4a2c', 0.07) },
        balde: { r: [20, 0, 6, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#9aa4ab', 0.05); for (let i = 0; i < w; i++) { g.px(x + i, y + 1, '#6c757c'); g.px(x + i, y + h - 2, '#6c757c'); } } },
        leite: { r: [26, 0, 6, 6], p: (g, x, y, w, h) => g.fill(x, y, w, h, '#f6f4ee', 0.03) },
        prateleira: { r: [0, 8, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#8c6440', 2) },
        forma: { r: [16, 8, 8, 4], p: (g, x, y, w, h) => { g.vstripes(x, y, w, h, ['#c49866', '#b08458']); for (let i = 0; i < w; i++) g.px(x + i, y + 1, '#7a7f84'); } },
        queijo: { r: [24, 8, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f2eedf', 0.04); g.dots(x, y, w, h, '#e0d9c2', 6); } },
        canastra: { r: [16, 12, 8, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#d9a84a', 0.06); g.dots(x, y, w, h, '#b8862e', 5); } },
        pano: { r: [0, 16, 8, 8], p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.px(x + i, y + j, ((i >> 1) + (j >> 1)) % 2 ? '#f0f0ea' : '#5d86b8'); } }
      },
      cubes: [
        { n: 'tampo', f: [0, 10, 0], t: [16, 12, 16], m: 'tampo', g: 'mesa' },
        { n: 'perna_no', f: [1, 0, 1], t: [3, 10, 3], m: 'perna', g: 'mesa' },
        { n: 'perna_ne', f: [13, 0, 1], t: [15, 10, 3], m: 'perna', g: 'mesa' },
        { n: 'perna_so', f: [1, 0, 13], t: [3, 10, 15], m: 'perna', g: 'mesa' },
        { n: 'perna_se', f: [13, 0, 13], t: [15, 10, 15], m: 'perna', g: 'mesa' },
        { n: 'prateleira', f: [1, 3, 1], t: [15, 4, 15], m: 'prateleira', g: 'mesa' },
        { n: 'forma_1', f: [2, 12, 2.5], t: [7, 15, 7.5], m: { all: 'forma', up: 'queijo', down: null }, g: 'formas' },
        { n: 'forma_2', f: [2.5, 12, 9], t: [6.5, 14.5, 13], m: { all: 'forma', up: 'queijo', down: null }, g: 'formas' },
        { n: 'pano', f: [8.5, 12, 8.5], t: [14.5, 12.25, 14.5], m: 'pano', g: 'formas' },
        { n: 'queijo_x', f: [9, 12, 3], t: [14, 15.5, 8], m: { all: 'queijo', down: null }, g: 'formas' },
        { n: 'queijo_z', f: [9.5, 12, 2.5], t: [13.5, 15.5, 8.5], m: { all: 'queijo', down: null }, g: 'formas' },
        { n: 'canastra', f: [9.5, 12.25, 9.5], t: [13.5, 14.75, 13.5], m: { all: 'canastra', down: null }, g: 'formas' },
        { n: 'balde', f: [3, 4, 5], t: [8, 9, 10], m: { all: 'balde', up: 'leite', down: null }, g: 'prateleira' },
        { n: 'queijo_prateleira', f: [9, 4, 6], t: [13, 7, 10], m: { all: 'queijo', down: null }, g: 'prateleira' }
      ]
    },

    prensa: {
      name: 'prensa', tex: 'prensa', folder: 'movel', dens: 0.5, display: A.D.st1,
      sw: {
        madeira: { r: [0, 0, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#9b7148', 2) },
        escura: { r: [16, 0, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#6b4a2e', 2, true) },
        ripas: { r: [0, 8, 16, 8], p: (g, x, y, w, h) => { g.vstripes(x, y, w, h, ['#a57a4c', '#a57a4c', '#3a2a1e']); } },
        ferro: { r: [16, 8, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#7d8288', 0.06); g.dots(x, y, w, h, '#5e6268', 6); } },
        suco: { r: [24, 8, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#6a2b5e', 0.08); g.dots(x, y, w, h, '#8a3f7a', 6); } },
        bagaco: { r: [0, 16, 8, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#5a2a4a', 0.1); g.dots(x, y, w, h, '#7a8a3a', 8); g.dots(x, y, w, h, '#8a3a6a', 8); } }
      },
      cubes: [
        { n: 'bandeja', f: [1, 0, 1], t: [15, 3, 15], m: { all: 'madeira', down: null }, g: 'bandeja' },
        { n: 'suco', f: [2, 3, 2], t: [14, 3.25, 14], m: { all: 'suco', down: null }, g: 'bandeja' },
        { n: 'bica', f: [6.5, 1.5, -1], t: [9.5, 2.5, 1], m: { all: 'madeira', up: 'suco' }, g: 'bandeja' },
        { n: 'cesto', f: [4, 3.25, 4], t: [12, 10, 12], m: { all: 'ripas', up: 'bagaco', down: null }, g: 'cesto' },
        { n: 'aro_1', f: [3.75, 4.5, 3.75], t: [12.25, 5.25, 12.25], m: { all: 'ferro', up: null, down: null }, g: 'cesto' },
        { n: 'aro_2', f: [3.75, 8, 3.75], t: [12.25, 8.75, 12.25], m: { all: 'ferro', up: null, down: null }, g: 'cesto' },
        { n: 'prato', f: [3.5, 10, 3.5], t: [12.5, 11.5, 12.5], m: 'escura', g: 'fuso' },
        { n: 'poste_o', f: [0.5, 0, 6.5], t: [2.5, 15, 9.5], m: 'escura', g: 'quadro' },
        { n: 'poste_l', f: [13.5, 0, 6.5], t: [15.5, 15, 9.5], m: 'escura', g: 'quadro' },
        { n: 'travessa', f: [0.5, 12.5, 6.5], t: [15.5, 14.5, 9.5], m: 'escura', g: 'quadro' },
        { n: 'fuso', f: [7, 11.5, 7], t: [9, 16, 9], m: 'ferro', g: 'fuso' },
        { n: 'manivela', f: [3.5, 15, 7.5], t: [12.5, 16, 8.5], m: 'ferro', g: 'fuso' }
      ]
    },

    barril: {
      name: 'barril', tex: 'barril', folder: 'movel', dens: 0.5, display: A.D.st1,
      sw: {
        aduela_h: { r: [0, 0, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#8a5d36', 2) },
        aduela_v: { r: [0, 8, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#8a5d36', 2, true) },
        tampo: { r: [0, 16, 12, 12], dens: 1, o: [2, 1], p: (g, x, y, w, h) => {
          g.planks(x, y, w, h, '#9a6a3e', 3, true);
          for (let i = 0; i < w; i++) { g.px(x + i, y, '#4a3020'); g.px(x + i, y + h - 1, '#4a3020'); }
          for (let j = 0; j < h; j++) { g.px(x, y + j, '#4a3020'); g.px(x + w - 1, y + j, '#4a3020'); }
          g.fill(x + 5, y + 7, 2, 2, '#5e3e26', 0.04);
        } },
        aro: { r: [16, 0, 8, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#4a4d52', 0.08); g.dots(x, y, w, h, '#6a4a32', 4); } },
        torneira: { r: [24, 0, 4, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#b8913a', 0.08); g.px(x, y, '#e0c070'); } },
        cavalete: { r: [16, 8, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#6e4c2e', 2) }
      },
      cubes: (function () {
        const corpo = { all: 'aduela_h', up: 'aduela_v', down: 'aduela_v', north: 'tampo', south: 'tampo' };
        const bojo = { all: 'aduela_h', up: 'aduela_v', down: 'aduela_v' };
        const c = [
          { n: 'corpo_l', f: [2.5, 4, 1.5], t: [13.5, 14, 14.5], m: corpo, g: 'barril' },
          { n: 'corpo_a', f: [3.5, 3, 1.5], t: [12.5, 15, 14.5], m: corpo, g: 'barril' },
          { n: 'bojo_l', f: [2, 4.5, 4], t: [14, 13.5, 12], m: bojo, g: 'barril' },
          { n: 'bojo_a', f: [4, 2.5, 4], t: [12, 15.5, 12], m: bojo, g: 'barril' }
        ];
        for (const [i, z0] of [[1, 2.5], [2, 12.5]]) {
          c.push({ n: 'aro_' + i + 'l', f: [2.25, 3.75, z0], t: [13.75, 14.25, z0 + 1], m: 'aro', g: 'aros' });
          c.push({ n: 'aro_' + i + 'a', f: [3.25, 2.75, z0], t: [12.75, 15.25, z0 + 1], m: 'aro', g: 'aros' });
        }
        c.push({ n: 'aro_3l', f: [1.75, 4.25, 7.5], t: [14.25, 13.75, 8.5], m: 'aro', g: 'aros' });
        c.push({ n: 'aro_3a', f: [3.75, 2.25, 7.5], t: [12.25, 15.75, 8.5], m: 'aro', g: 'aros' });
        c.push({ n: 'torneira', f: [7.25, 5, 0.5], t: [8.75, 6.5, 1.5], m: 'torneira', g: 'torneira' });
        c.push({ n: 'bico', f: [7.5, 4, 0.5], t: [8.5, 5, 1], m: 'torneira', g: 'torneira' });
        for (const [i, z0] of [[1, 3], [2, 11]]) {
          c.push({ n: 'cavalete_' + i, f: [1, 0, z0], t: [15, 3, z0 + 2], m: 'cavalete', g: 'cavalete' });
          c.push({ n: 'calco_' + i + 'o', f: [1, 3, z0], t: [3, 6, z0 + 2], m: 'cavalete', g: 'cavalete' });
          c.push({ n: 'calco_' + i + 'l', f: [13, 3, z0], t: [15, 6, z0 + 2], m: 'cavalete', g: 'cavalete' });
        }
        return c;
      })()
    }
  };
})();
'ok'
