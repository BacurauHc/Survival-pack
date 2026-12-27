(function () {
  const A = window.AG, dark = A.dark, mix = A.mix;
  // A lápide dos túmulos, uma por causa de morte. Frente no norte: é para onde quem morreu olhava. O topo é reto, em 15,4,
  // porque o plugin SubMundoTumulos põe a cabeça do dono em cima.
  const PEDRA = '#4d4f58', CLARA = '#6a6d78', TERRA = '#5a4030', GRAMA = '#4a6a34', ALMA = '#4fd8e0';
  const D = {
    comum: ['...##...', '...##...', '.######.', '.######.', '...##...', '...##...', '...##...', '...##...', '..####..', '.######.'],
    monstro: ['#..#..#.', '#..#..##', '##.##.##', '.#..#..#', '.##.##.#', '..#..#..', '..##.##.', '...#..#.', '...##.#.', '....#...'],
    jogador: ['#......#', '##....##', '.##..##.', '..####..', '...##...', '..####..', '.##..##.', '###..###', '.##..##.', '#.#..#.#'],
    queda: ['...##...', '...##...', '...##...', '...##...', '##.##.##', '.######.', '..####..', '...##...', '........', '########'],
    fogo: ['...#....', '...##...', '..###...', '..###.#.', '.#####..', '.######.', '.##..##.', '.#....#.', '.##..##.', '..####..'],
    agua: ['...##...', '..#..#..', '...##...', '.######.', '...##...', '...##...', '#..##..#', '##.##.##', '.######.', '..####..'],
    fome: ['..####..', '.##..##.', '.#....#.', '.#....#.', '.##..##.', '..####..', '...##...', '...##...', '..####..', '........']
  };
  const TINTA = { comum: null, monstro: '#7a2a2a', jogador: '#8a2a34', queda: null, fogo: '#e8742a', agua: '#4fb8a8', fome: '#c8a040' };
  window.LAPIDE = causa => {
    const pedra = causa === 'fogo' ? '#35323a' : causa === 'agua' ? '#46585a' : PEDRA;
    const sw = {
      frente: { r: [0, 0, 13, 13], o: [1.5, 2.6], p: (g, x, y, w, h) => {
        g.stone(x, y, w, h, pedra);
        for (let i = 0; i < w; i++) { g.px(x + i, y + h - 1, dark(pedra, 0.7)); g.px(x + i, y, dark(pedra, 1.25)); }
        D[causa].forEach((l, j) => [...l].forEach((c, i) => { if (c !== '#') return; const px = x + 2 + i, py = y + 1 + j; g.px(px + 1, py + 1, dark(pedra, 1.35)); }));
        D[causa].forEach((l, j) => [...l].forEach((c, i) => { if (c === '#') g.px(x + 2 + i, y + 1 + j, TINTA[causa] ? mix(TINTA[causa], '#000000', (i + j) % 3 * 0.09) : dark(pedra, 0.42)); }));
        if (causa !== 'fogo') { g.dots(x, y + h - 4, w, 4, '#4c6238', 9); g.dots(x, y, 3, h, '#55704a', 6); }
      } },
      pedra: { r: [13, 0, 16, 13], p: (g, x, y, w, h) => { g.stone(x, y, w, h, pedra); if (causa !== 'fogo') g.dots(x, y + h - 5, w, 5, '#4c6238', 14); } },
      topo: { r: [29, 0, 14, 5], p: (g, x, y, w, h) => g.stone(x, y, w, h, dark(pedra, 1.22)) },
      base: { r: [43, 0, 18, 6], p: (g, x, y, w, h) => g.stone(x, y, w, h, dark(pedra, 0.82)) },
      terra: { r: [0, 13, 20, 20], p: (g, x, y, w, h) => { const t = causa === 'fogo' ? '#33292a' : causa === 'agua' ? '#4c4a40' : TERRA; g.fill(x, y, w, h, t, 0.12); g.dots(x, y, w, h, dark(t, 0.72), 60); g.dots(x, y, w, h, dark(t, 1.3), 46); g.dots(x, y, w, h, '#8a8478', 6); } },
      grama: { r: [20, 13, 8, 6], p: (g, x, y, w, h) => { g.clear(x, y, w, h); const c = causa === 'fogo' ? '#4a4038' : GRAMA; for (let i = 0; i < w; i++) { const a = i % 2 ? 1 + Math.floor(g.r() * 2) : 2 + Math.floor(g.r() * 4); for (let j = 0; j < a; j++) g.px(x + i, y + h - 1 - j, dark(c, 0.8 + j * 0.12)); } } },
      ferro: { r: [28, 13, 6, 6], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#2e3036', 0.08); g.dots(x, y, w, h, '#4c505a', 7); } },
      alma: { r: [34, 13, 4, 5], p: (g, x, y, w, h) => { g.fill(x, y, w, h, ALMA, 0.1); g.dots(x, y, w, h, '#c8ffff', 5); g.dots(x, y, w, h, '#1f8a9c', 4); } },
      vela: { r: [38, 13, 3, 5], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e4dcc0', 0.05); g.dots(x, y, w, h, '#c4b890', 4); } },
      chama: { r: [41, 13, 2, 3], p: (g, x, y, w, h) => { g.fill(x, y, w, h, ALMA, 0.05); g.px(x, y + 2, '#e8ffff'); g.px(x + 1, y + 2, '#e8ffff'); } },
      osso: { r: [43, 13, 8, 5], p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#d8d0b4', 0.05); g.dots(x, y, w, h, '#a89c7c', 9); } },
      madeira: { r: [51, 13, 8, 8], p: (g, x, y, w, h) => g.planks(x, y, w, h, '#6a4730', 3, true) },
      cor_a: { r: [20, 19, 10, 8], p: (g, x, y, w, h) => { const c = { monstro: '#9aa2ac', jogador: '#8a2030', queda: '#7a5236', fogo: '#e8641a', agua: '#e08a9a', fome: '#d8b050', comum: '#b04a5a' }[causa]; g.fill(x, y, w, h, c, 0.09); g.dots(x, y, w, h, dark(c, 0.7), 16); g.dots(x, y, w, h, dark(c, 1.3), 12); } },
      cor_b: { r: [30, 19, 10, 8], p: (g, x, y, w, h) => { const c = { monstro: '#5a2020', jogador: '#c8983c', queda: '#4a3020', fogo: '#ffb040', agua: '#3a7a4a', fome: '#6a7a3a', comum: '#f0dca0' }[causa]; g.fill(x, y, w, h, c, 0.09); g.dots(x, y, w, h, dark(c, 0.72), 14); g.dots(x, y, w, h, dark(c, 1.25), 10); } }
    };
    const c = [], P = (n, f, t, m, g, e) => c.push({ n, f, t, m, g, ...e });
    const tomba = causa === 'queda' ? 22.5 : 0, giro = tomba ? { r: ['z', 0, null] } : {};
    const torta = (n, f, t, m, g, e = {}) => P(n, f, t, m, g, { r: ['z', causa === 'queda' ? -7 : causa === 'comum' ? 0 : 2.5, [8, 0, 17.6]], ...e });
    // ---------- a pedra
    P('degrau', [-.5, 0, 14.4], [16.5, 1.8, 20.8], { all: 'base', down: null }, 'pedra');
    P('degrau_b', [.6, 1.8, 15.2], [15.4, 2.9, 20], { all: 'base', down: null }, 'pedra');
    torta('laje', [1.5, 2.6, 16.2], [14.5, 13.4, 19], { all: 'pedra', north: 'frente', up: 'topo', down: null }, 'pedra');
    torta('ombro', [2.6, 13.4, 16.2], [13.4, 14.6, 19], { all: 'pedra', up: 'topo', down: null }, 'pedra');
    torta('cume', [3.8, 14.6, 16.2], [12.2, 15.4, 19], { all: 'pedra', up: 'topo', down: null }, 'pedra');
    torta('friso_o', [.9, 2.6, 15.8], [2.1, 12.6, 19.4], { all: 'topo', down: null }, 'pedra');
    torta('friso_l', [13.9, 2.6, 15.8], [15.1, 12.6, 19.4], { all: 'topo', down: null }, 'pedra');
    // ---------- a terra remexida
    P('cova_a', [.6, 0, -4.8], [15.4, 2.2, 14.6], { all: 'terra', down: null }, 'cova');
    P('cova_b', [2.2, 2.2, -3], [13.8, 3.8, 13.4], { all: 'terra', down: null }, 'cova', { r: ['y', 3, [8, 3, 5]] });
    P('cova_c', [4.2, 3.8, -.6], [11.6, 5, 11.4], { all: 'terra', down: null }, 'cova', { r: ['y', -5, [8, 4, 5]] });
    [[-.6, -5.6, 2.8, 20], [13.4, -5.4, 3, -30], [-1.2, 3, 2.4, 45], [14.6, 6.4, 2.8, 12], [6.6, -6, 2.2, 38], [-.8, 10.6, 2.6, -18]].forEach(([x, z, t, a], i) => P('pedrinha_' + i, [x, 0, z], [x + t, t * .6, z + t], { all: 'base', down: null }, 'cova', { r: ['y', a, [x + t / 2, 0, z + t / 2]] }));
    [[-2, 0, 8, 45], [13, 0, -2, -45], [1, 0, -8, 0], [9, 0, 20.9, 0], [-1, 0, 20.9, 0], [14.6, 0, 11, 45]].forEach(([x, y, z, a], i) => P('capim_' + i, [x, y, z], [x + 8, y + 5, z], { all: null, north: 'grama', south: 'grama' }, 'cova', { r: ['y', a, [x + 4, 0, z]], shade: false }));
    // ---------- a lanterna de almas, num gancho
    P('gancho_a', [17, 0, 17], [18, 14.4, 18], { all: 'ferro', down: null }, 'lanterna'); P('gancho_b', [17, 13.6, 13], [18, 14.6, 17.4], 'ferro', 'lanterna'); P('gancho_c', [17.2, 12.2, 13.2], [17.8, 13.6, 13.8], 'ferro', 'lanterna');
    P('lanterna_t', [15.9, 11.4, 11.9], [19.1, 12.3, 15.1], 'ferro', 'lanterna'); P('lanterna_l', [16.3, 7.8, 12.3], [18.7, 11.4, 14.7], { all: 'alma', up: null, down: null }, 'lanterna', { e: 15 }); P('lanterna_b', [15.9, 7, 11.9], [19.1, 7.9, 15.1], 'ferro', 'lanterna');
    // ---------- velas no degrau
    [[-.2, 14.8, 2.6], [2.4, 14.5, 1.7], [12.6, 14.6, 2.2]].forEach(([x, z, h], i) => { P('vela_' + i, [x, 1.8, z - .4], [x + 1.4, 1.8 + h, z + 1], { all: 'vela', down: null }, 'velas'); P('chama_' + i, [x + .4, 1.8 + h, z], [x + 1, 3.2 + h, z + .6], { all: 'chama', down: null }, 'velas', { e: 15, shade: false }); });
    // ---------- o que conta como a pessoa morreu
    const g = 'causa';
    if (causa === 'comum') { // flores e a pá do coveiro
      [[4.6, -1, 0], [6.4, .8, 14], [5.2, 2.4, -14]].forEach(([x, z, a], i) => { P('talo_' + i, [x, 4.8, z], [x + .5, 8, z + .5], { all: 'grama' }, g, { r: ['x', a, [x, 5, z]] }); P('flor_' + i, [x - .8, 7.6, z - .8], [x + 1.3, 9, z + 1.3], 'cor_a', g, { r: ['x', a, [x, 5, z]] }); P('miolo_' + i, [x - .1, 8.8, z - .1], [x + .6, 9.4, z + .6], 'cor_b', g, { r: ['x', a, [x, 5, z]] }); });
      const pa = { r: ['x', 14, [10.6, 4, 6]] }; P('pa_cabo', [10.1, 3, 5.6], [11.1, 18, 6.6], 'madeira', g, pa); P('pa_punho', [8.9, 17.6, 5.5], [12.3, 18.8, 6.7], 'madeira', g, pa); P('pa_folha', [8.8, 1, 5.7], [12.4, 5.4, 6.5], 'ferro', g, pa);
    } else if (causa === 'monstro') { // a espada partida, e arranhões na terra
      const e = { r: ['z', 18, [8, 4, 3]] }; P('lamina', [7.2, 4, 2.7], [8.8, 11, 3.3], 'cor_a', g, e); P('lamina_q', [7.2, 11, 2.7], [8.1, 12.4, 3.3], 'cor_a', g, e);
      P('punho', [2.6, 4.9, -2.4], [6.6, 5.9, -1.4], 'madeira', g, { r: ['y', 30, [5, 5, -2]] }); P('guarda', [6, 4.8, -3.8], [6.9, 6, 0], 'ferro', g, { r: ['y', 30, [5, 5, -2]] });
      P('cranio', [9.6, 4.6, 6.6], [13, 7.6, 9.8], 'osso', g, { r: ['y', 28, [11, 5, 8]] }); P('orbita_a', [10.1, 5.7, 6.4], [11, 6.7, 6.8], 'cor_b', g, { r: ['y', 28, [11, 5, 8]] }); P('orbita_b', [11.7, 5.7, 6.4], [12.6, 6.7, 6.8], 'cor_b', g, { r: ['y', 28, [11, 5, 8]] });
    } else if (causa === 'jogador') { // duas espadas cruzadas e uma faixa vermelha
      for (const [k, s] of [['a', 34], ['b', -34]]) { const e = { r: ['z', s, [8, 11.4, 4]] }, z = k === 'a' ? 3.4 : 4.4; P('lamina_' + k, [7.4, 7.2, z], [8.6, 18, z + .6], 'topo', g, e); P('guarda_' + k, [5.8, 6.2, z - .3], [10.2, 7.2, z + .9], 'cor_b', g, e); P('punho_' + k, [7.5, 3, z - .1], [8.5, 6.2, z + .7], 'madeira', g, e); }
      torta('faixa', [1.2, 9.4, 15.9], [14.8, 11.4, 19.3], 'cor_a', g); torta('faixa_ponta', [3, 4.6, 15.8], [5.2, 9.6, 16.1], 'cor_a', g);
    } else if (causa === 'queda') { // as botas e uma lasca da laje
      for (const [k, x, z, a] of [['a', 4.6, 2, 16], ['b', 8.4, .6, -10]]) { const e = { r: ['y', a, [x + 1.5, 5, z + 2]] }; P('cano_' + k, [x, 5, z + 2], [x + 3, 9.4, z + 5], 'cor_a', g, e); P('pe_' + k, [x - .1, 4.8, z - 1.4], [x + 3.1, 6.8, z + 5.1], 'cor_a', g, e); P('sola_' + k, [x - .3, 4.2, z - 1.7], [x + 3.3, 5, z + 5.3], 'cor_b', g, e); }
      P('lasca', [12, 1.6, 10], [16.4, 4.8, 12], 'pedra', g, { r: ['x', -40, [14, 2, 11]] }); P('lasca_b', [-1.6, .2, 12], [1.6, 2, 14.8], 'pedra', g, { r: ['y', 30, [0, 1, 13]] });
    } else if (causa === 'fogo') { // brasas na cova e um toco queimado
      [[3.4, -1.6, 3], [8.8, 1.6, 3.4], [5, 5.4, 2.6], [10.4, 7.6, 2.4]].forEach(([x, z, t], i) => { P('carvao_' + i, [x, 4, z], [x + t, 4 + t * .7, z + t], { all: 'ferro', down: null }, g, { r: ['y', i * 25, [x + 1, 4, z + 1]] }); P('brasa_' + i, [x + .5, 4 + t * .7, z + .5], [x + t - .5, 4.4 + t * .7, z + t - .5], { all: i % 2 ? 'cor_a' : 'cor_b', down: null }, g, { r: ['y', i * 25, [x + 1, 4, z + 1]], e: 12 }); });
      P('racha_a', [6.4, 2.1, -4.95], [7.2, 3.7, -4.75], 'cor_b', g, { e: 13 }); P('racha_b', [3.6, 5, 2.6], [12, 5.15, 3.2], 'cor_a', g, { e: 13, r: ['y', 24, [8, 5, 3]] }); P('toco', [11.8, 2, -3.6], [14, 9, -1.4], 'ferro', g, { r: ['z', -14, [13, 2, -2.5]] }); P('toco_brasa', [12.1, 9, -3.3], [13.7, 9.5, -1.7], 'cor_a', g, { e: 13, r: ['z', -14, [13, 2, -2.5]] });
    } else if (causa === 'agua') { // coral, alga e um anzol
      [[3.4, -.6, 0, 5], [5, .4, 22.5, 4], [2.4, .8, -22.5, 3.6]].forEach(([x, z, a, h], i) => P('coral_' + i, [x, 3.8, z], [x + 1.4, 4.4 + h, z + 1.4], 'cor_a', g, { r: ['z', a, [x + .7, 4, z]] }));
      [[9.4, 1.2, 7, 10], [11.4, 3, 5.4, -12], [10, 5.6, 8, 6]].forEach(([x, z, h, a], i) => P('alga_' + i, [x, 3.8, z], [x + 1.1, 4 + h, z + .5], 'cor_b', g, { r: ['x', a, [x, 4, z]] }));
      P('concha', [4.6, 4.9, 6], [8, 6.6, 9], 'osso', g, { r: ['y', 35, [6, 5, 7]] }); torta('alga_pedra', [11.2, 5, 15.7], [12.8, 14, 16.1], 'cor_b', g); torta('alga_pedra_b', [9.8, 9, 15.75], [11, 15.6, 16.1], 'cor_b', g);
    } else { // fome: a tigela vazia, um osso roído e trigo seco
      P('tigela', [4, 4.8, .6], [8.6, 6, 5.2], 'madeira', g, { r: ['y', 12, [6, 5, 3]] }); for (const [k, f, t] of [['a', [3.6, 6, .2], [9, 7.4, 1]], ['b', [3.6, 6, 4.8], [9, 7.4, 5.6]], ['c', [3.6, 6, 1], [4.4, 7.4, 4.8]], ['d', [8.2, 6, 1], [9, 7.4, 4.8]]]) P('borda_' + k, f, t, 'madeira', g, { r: ['y', 12, [6, 5, 3]] });
      P('ossinho', [9, 5, 6.6], [13.4, 5.9, 7.5], 'osso', g, { r: ['y', -26, [11, 5, 7]] }); P('ossinho_a', [8.6, 4.8, 6.2], [9.7, 6.1, 7.9], 'osso', g, { r: ['y', -26, [11, 5, 7]] }); P('ossinho_b', [12.8, 4.8, 6.2], [13.9, 6.1, 7.9], 'osso', g, { r: ['y', -26, [11, 5, 7]] });
      [[11, -2, 12], [12.2, -.8, -10], [10.4, -.4, 22.5]].forEach(([x, z, a], i) => { P('palha_' + i, [x, 3.8, z], [x + .6, 10, z + .6], 'cor_a', g, { r: ['z', a, [x, 4, z]] }); P('espiga_' + i, [x - .4, 9.6, z - .4], [x + 1, 12.4, z + 1], 'cor_a', g, { r: ['z', a, [x, 4, z]] }); });
    }
    return { name: 'lapide_' + causa, tex: 'lapide_' + causa, folder: 'movel', size: 64, dens: 1, display: A.D.st2, sw, cubes: c };
  };
  window.CAUSAS = Object.keys(D);
})();
'ok'
