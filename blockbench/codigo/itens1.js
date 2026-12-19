window.ITENS1 = {
  manteiga: {
    name: 'manteiga', tex: 'manteiga', folder: 'item',
    sw: {
      papel: { r: [0, 0, 16, 8], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#efe6d2', 0.04); g.dots(x, y, w, h, '#d9cdb4', 14); for (let i = 0; i < w; i++) g.px(x + i, y + 1, '#c9a227'); } },
      dobra: { r: [0, 8, 16, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e4d9c1', 0.05); for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i++) g.px(x + i, y + j, '#d6c9ad'); } },
      manteiga: { r: [16, 0, 16, 10], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f3d873', 0.04); g.dots(x, y, w, h, '#f8e69a', 12); g.dots(x, y, w, h, '#e6c65e', 8); } },
      corte: { r: [16, 10, 10, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#f6e08a', 0.03); for (let i = 0; i < w; i += 3) g.px(x + i, y + 2, '#ead07a'); } }
    },
    cubes: [
      { n: 'tablete', f: [5, 1.5, 6.25], t: [11, 4, 9.75], m: { all: 'manteiga', east: 'corte', down: null } },
      { n: 'papel', f: [4.5, 0, 5.75], t: [11.5, 2, 10.25], m: { all: 'papel', up: 'manteiga' } },
      { n: 'aba_o', f: [2.5, 0, 5.75], t: [4.5, 0.25, 10.25], m: { all: 'dobra' } },
      { n: 'aba_l', f: [11.5, 0, 5.75], t: [13.5, 0.25, 10.25], m: { all: 'dobra' } },
      { n: 'lasca', f: [11.75, 0.25, 6.75], t: [13, 1.25, 8.5], r: ['y', 22.5], m: { all: 'manteiga', down: null } }
    ]
  }
};
'ok'
