(function () {
  const A = window.AG, dark = A.dark;
  // Placa de entrada da Fazenda Registrada: tábua larga sobre dois mourões, frente no norte, 2 blocos de altura.
  // O texto (TextDisplay do AgroBase) fica 2,25 blocos acima do chão, livre do modelo.
  window.PLACA = {
    name: 'placa_fazenda', tex: 'placa_fazenda', folder: 'movel', dens: 0.5, display: A.D.st2,
    sw: {
      frente: { r: [0, 0, 16, 12], dens: 1, o: [0, -11], p: (g, x, y, w, h) => {
        g.planks(x, y, w, h, '#b08050', 3);
        for (let i = 0; i < w; i++) { g.px(x + i, y, '#5a3a22'); g.px(x + i, y + h - 1, '#5a3a22'); }
        for (let j = 0; j < h; j++) { g.px(x, y + j, '#5a3a22'); g.px(x + w - 1, y + j, '#5a3a22'); }
        for (const [nx, ny] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) g.px(x + nx, y + ny, '#3c3c40');
        // feixe de trigo pintado no meio: três espigas, amarradas por uma fita
        const ouro = '#f0c85a', escuro = '#a87a24', haste = '#c89a3a', fita = '#7a2e1e';
        const espiga = (cx, cy) => { for (let j = 0; j < 3; j++) { g.px(x + cx, y + cy + j, ouro); g.px(x + cx + 1, y + cy + j, j === 1 ? escuro : ouro); } g.px(x + cx, y + cy - 1, ouro); };
        espiga(4, 2); espiga(7, 1); espiga(10, 2);
        for (let j = 5; j < 10; j++) { g.px(x + 7, y + j, haste); g.px(x + 8, y + j, haste); }
        g.px(x + 5, y + 5, haste); g.px(x + 6, y + 6, haste); g.px(x + 10, y + 5, haste); g.px(x + 9, y + 6, haste);
        g.px(x + 6, y + 9, haste); g.px(x + 9, y + 9, haste); g.px(x + 5, y + 10, haste); g.px(x + 10, y + 10, haste);
        for (let i = 6; i <= 9; i++) g.px(x + i, y + 7, fita);
      } },
      tabua: { r: [16, 0, 16, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#9a6a40', 2) },
      mourao: { r: [0, 12, 8, 16], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#6e4c2e', 2, true) },
      topo: { r: [8, 12, 4, 4], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#8a6440', 0.06); g.px(x + 1, y + 1, '#6e4c2e'); g.px(x + 2, y + 2, '#6e4c2e'); } },
      pedra: { r: [16, 8, 8, 4], p: (g, x, y, w, h) => g.stone(x, y, w, h, '#8c8a84') }
    },
    cubes: [
      { n: 'mourao_o', f: [1.5, 0, 7], t: [3.5, 29, 9], m: { all: 'mourao', up: 'topo', down: null }, g: 'mouroes' },
      { n: 'mourao_l', f: [12.5, 0, 7], t: [14.5, 29, 9], m: { all: 'mourao', up: 'topo', down: null }, g: 'mouroes' },
      { n: 'ponta_o', f: [1.75, 29, 7.25], t: [3.25, 30, 8.75], m: { all: 'topo', down: null }, g: 'mouroes' },
      { n: 'ponta_l', f: [12.75, 29, 7.25], t: [14.25, 30, 8.75], m: { all: 'topo', down: null }, g: 'mouroes' },
      { n: 'travessa', f: [3.5, 9, 7.5], t: [12.5, 10.5, 8.5], m: { all: 'tabua', west: null, east: null }, g: 'mouroes' },
      { n: 'pedra_o', f: [1, 0, 6.5], t: [4, 1.5, 9.5], m: { all: 'pedra', down: null }, g: 'base' },
      { n: 'pedra_l', f: [12, 0, 6.5], t: [15, 1.5, 9.5], m: { all: 'pedra', down: null }, g: 'base' },
      { n: 'tabua', f: [0, 15, 5.75], t: [16, 27, 7], m: { all: 'tabua', north: 'frente' }, g: 'placa' },
      { n: 'beiral', f: [-0.5, 27, 5.5], t: [16.5, 28, 7.25], m: 'tabua', g: 'placa' }
    ]
  };
})();
'ok'
