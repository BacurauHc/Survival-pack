(function () {
  const A = window.AG, dark = A.dark;
  // As três Máquinas Agrícolas, parada e ligada. Frente no norte: é para lá que a plantadeira e a colheitadeira
  // trabalham. A ligada usa a mesma textura da parada e só troca ou acrescenta o detalhe aceso.

  const chapa = (cor, borda = 0.78) => (g, x, y, w, h) => {
    g.fill(x, y, w, h, cor, 0.04);
    for (let i = 0; i < w; i++) { g.px(x + i, y, dark(cor, 1.14)); g.px(x + i, y + h - 1, dark(cor, borda)); }
  };
  const liso = (cor, ruido = 0.05) => (g, x, y, w, h) => g.fill(x, y, w, h, cor, ruido);

  /** Uma roda ou disco de oito lados, deitado no eixo x: quatro barras cruzadas, cada uma um pouco mais fina. */
  function redondo(n, x1, x2, cy, cz, r, m, g) {
    const l = r * 0.414, barras = [];
    [['v', 0], ['h', 0], ['v', 45], ['v', -45]].forEach(([jeito, ang], i) => {
      const a = jeito === 'v' ? l : r, b = jeito === 'v' ? r : l, e = i * 0.02;
      const c = { n: n + '_' + (i + 1), f: [x1 + e, cy - b, cz - a], t: [x2 - e, cy + b, cz + a], m, g };
      if (ang) c.r = ['x', ang, [(x1 + x2) / 2, cy, cz]];
      barras.push(c);
    });
    return barras;
  }

  // ---- Aspersor: cano de cobre sobre base de pedra, cabeça com quatro bicos no alto

  function aspersor(ligado) {
    const sw = {
      pedra: { r: [0, 0, 12, 12], dens: 1, p: (g, x, y, w, h) => g.stone(x, y, w, h, '#8c8a84') },
      pedra_escura: { r: [12, 0, 8, 8], dens: 1, p: (g, x, y, w, h) => g.stone(x, y, w, h, '#75736e') },
      cobre: { r: [20, 0, 6, 16], dens: 1, p: (g, x, y, w, h) => { g.vstripes(x, y, w, h, ['#c8744c', '#b9633e', '#d58a60']); g.dots(x, y, w, h, '#6fa58c', 5); } },
      cobre_escuro: { r: [26, 0, 6, 8], dens: 1, p: chapa('#94492c') },
      latao: { r: [26, 8, 6, 5], dens: 1, p: liso('#d9a849', 0.07) },
      braco: { r: [0, 12, 16, 3], dens: 1, p: (g, x, y, w, h) => g.hstripes(x, y, w, h, ['#d58a60', '#c06c45', '#a4553a']) },
      volante: { r: [0, 16, 5, 5], dens: 1, o: [5.5, 3.5], p: (g, x, y) => {
        g.clear(x, y, 5, 5);
        const v = '#b5342c', s = '#8c241f';
        for (const [i, j] of [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [0, 2], [4, 2], [0, 3], [4, 3], [1, 4], [2, 4], [3, 4]]) g.px(x + i, y + j, j > 2 ? s : v);
        for (const [i, j] of [[2, 1], [1, 2], [2, 2], [3, 2], [2, 3]]) g.px(x + i, y + j, s);
      } },
      relogio: { r: [6, 16, 4, 4], dens: 1.6, o: [6.75, -4], p: (g, x, y) => {
        g.fill(x, y, 4, 4, '#ece7da', 0.02);
        g.px(x, y, '#5b5b60'); g.px(x + 3, y, '#5b5b60'); g.px(x, y + 3, '#5b5b60'); g.px(x + 3, y + 3, '#5b5b60');
        g.px(x + 2, y + 1, '#b5342c'); g.px(x + 1, y + 2, '#3c3c40');
      } },
      ferro: { r: [10, 16, 6, 4], dens: 1, p: liso('#5b5b60') },
      jato: { r: [0, 22, 12, 4], dens: 1, p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.fill(x + i, y + j, 1, 1, (i + j * 2) % 5 === 0 ? '#e4f5ff' : '#7cc4ea', 0.05, 165); } },
      jato_fim: { r: [12, 22, 12, 4], dens: 1, p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.fill(x + i, y + j, 1, 1, '#a4d8f3', 0.05, (i + j) % 3 === 0 ? 40 : 115); } },
      gota: { r: [24, 22, 4, 4], dens: 1, p: (g, x, y, w, h) => g.fill(x, y, w, h, '#a9dcf6', 0.06, 190) }
    };
    const cubes = [
      { n: 'base_1', f: [3, 0, 3], t: [13, 2.5, 13], m: { all: 'pedra', down: null }, g: 'base' },
      { n: 'base_2', f: [4.5, 2.5, 4.5], t: [11.5, 4.5, 11.5], m: { all: 'pedra_escura', down: null }, g: 'base' },
      { n: 'entrada', f: [9, 5.25, 7.25], t: [14, 6.75, 8.75], m: 'braco', g: 'cano' },
      { n: 'entrada_desce', f: [13, 0, 7], t: [15, 7, 9], m: { all: 'cobre', down: null }, g: 'cano' },
      { n: 'cano', f: [7, 4.5, 7], t: [9, 24, 9], m: { all: 'cobre', down: null, up: null }, g: 'cano' },
      { n: 'flange_1', f: [6, 4.5, 6], t: [10, 5.25, 10], m: { all: 'cobre_escuro', down: null }, g: 'cano' },
      { n: 'flange_2', f: [6.25, 14, 6.25], t: [9.75, 15.25, 9.75], m: 'cobre_escuro', g: 'cano' },
      { n: 'flange_3', f: [6.25, 22, 6.25], t: [9.75, 23, 9.75], m: 'cobre_escuro', g: 'cano' },
      { n: 'eixo_volante', f: [7.5, 9.5, 5.5], t: [8.5, 10.5, 7], m: 'ferro', g: 'cano' },
      { n: 'volante', f: [5.5, 7.5, 5.25], t: [10.5, 12.5, 5.5], m: { all: null, north: 'volante', south: 'volante' }, g: 'cano' },
      { n: 'relogio', f: [6.75, 17.5, 6], t: [9.25, 20, 7], m: { all: 'ferro', north: 'relogio' }, g: 'cano' },
      { n: 'cabeca', f: [6, 24, 6], t: [10, 27.5, 10], m: 'cobre_escuro', g: 'cabeca' },
      { n: 'tampa', f: [6.75, 27.5, 6.75], t: [9.25, 28.75, 9.25], m: { all: 'latao', down: null }, g: 'cabeca' },
      { n: 'braco_x', f: [1.5, 25, 7.25], t: [14.5, 26.5, 8.75], m: 'braco', g: 'cabeca' },
      { n: 'braco_z_n', f: [7.25, 25, 1.5], t: [8.75, 26.5, 6], m: 'braco', g: 'cabeca' },
      { n: 'braco_z_s', f: [7.25, 25, 10], t: [8.75, 26.5, 14.5], m: 'braco', g: 'cabeca' }
    ];
    // Por bico: o eixo, o lado e a peça. No norte e no oeste o jato sai para o negativo.
    const LADOS = [['o', 'x', -1], ['l', 'x', 1], ['n', 'z', -1], ['s', 'z', 1]];
    /** Uma peça de l1 a l2 blocos do centro, na direção do bico, com meia largura e altura dadas. */
    const peca = (eixo, s, l1, l2, meia, y1, y2) => {
      const a = 8 + s * l1, b = 8 + s * l2, lo = Math.min(a, b), hi = Math.max(a, b);
      return eixo === 'x' ? { f: [lo, y1, 8 - meia], t: [hi, y2, 8 + meia] } : { f: [8 - meia, y1, lo], t: [8 + meia, y2, hi] };
    };
    for (const [n, eixo, s] of LADOS) cubes.push({ n: 'bico_' + n, ...peca(eixo, s, 5.25, 7.25, 1, 26, 28), m: 'latao', g: 'cabeca' });
    if (ligado) {
      // O arco em quatro trechos: sobe, passa reto, cai e se desfaz em gotas. Fica por último: é translúcido.
      const arco = [[6.25, 4.75, 28, -22.5, 0.55, 'jato'], [10.6, 3.9, 29.8, 0, 0.6, 'jato'], [14.5, 4.6, 29.8, 22.5, 0.65, 'jato_fim'], [18.75, 5, 28, 45, 0.7, 'jato_fim']];
      for (const [n, eixo, s] of LADOS) {
        arco.forEach(([de, comp, y, cai, meia, m], i) => {
          const c = { n: 'jato_' + n + '_' + (i + 1), ...peca(eixo, s, de, de + comp, meia, y - 0.4, y + 0.4), m, g: 'jatos' };
          // Girar no z leva o lado leste para cima; no x, leva o lado sul para baixo.
          if (cai) c.r = eixo === 'x' ? ['z', -s * cai, [8 + s * de, y, 8]] : ['x', s * cai, [8, y, 8 + s * de]];
          cubes.push(c);
        });
        [[21.8, 22, 0.8, 0.45], [22.6, 18.4, -1.2, 0.4], [20.4, 19.8, -0.6, 0.35], [23, 14.6, 0.5, 0.35]].forEach(([d, y, lado, r], i) => {
          const p = eixo === 'x' ? [8 + s * d, y, 8 + lado] : [8 + lado, y, 8 + s * d];
          cubes.push({ n: 'gota_' + n + '_' + (i + 1), f: p.map(v => v - r), t: p.map((v, k) => v + (k === 1 ? r * 1.6 : r)), m: 'gota', g: 'jatos' });
        });
      }
    }
    return { name: ligado ? 'aspersor_ligado' : 'aspersor', tex: 'aspersor', folder: 'movel', display: A.D.st2, sw, cubes };
  }

  // ---- Plantadeira: caixa de sementes sobre rodas, com três discos na frente e uma luz atrás

  function plantadeira(ligada) {
    const sw = {
      verde: { r: [0, 0, 14, 6], dens: 1, p: chapa('#6b9440') },
      frente: { r: [0, 6, 14, 5], dens: 1, o: [1, 3], p: (g, x, y, w, h) => {
        chapa('#6b9440')(g, x, y, w, h);
        g.fill(x, y + 3, w, 1, '#e8dcb0', 0.03);
        // uma folha de cada lado de uma semente
        g.px(x + 6, y + 1, '#d9efb0'); g.px(x + 5, y + 2, '#d9efb0'); g.px(x + 8, y + 1, '#d9efb0'); g.px(x + 9, y + 2, '#d9efb0'); g.px(x + 7, y + 2, '#f3e3a2');
      } },
      ferro: { r: [14, 0, 12, 6], dens: 1, p: chapa('#a3a9ad', 0.72) },
      ferro_escuro: { r: [14, 6, 12, 5], dens: 1, p: chapa('#5e6468') },
      sementes: { r: [0, 11, 12, 9], dens: 1, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#c9a35a', 0.1); g.dots(x, y, w, h, '#e6cb86', 26); g.dots(x, y, w, h, '#8d6c34', 22); } },
      pneu: { r: [12, 11, 8, 8], dens: 1, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#2d2d30', 0.1); for (let i = 0; i < w; i += 2) g.fill(x + i, y, 1, h, '#3b3b3f', 0.08); } },
      cubo: { r: [20, 11, 4, 4], dens: 1, stretch: true, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#e0c04a', 0.04); g.px(x + 1, y + 1, '#8a742a'); g.px(x + 2, y + 2, '#8a742a'); } },
      disco: { r: [24, 11, 8, 8], dens: 1, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#c9ced1', 0.05); g.dots(x, y, w, h, '#a9afb3', 14); } },
      luz_apagada: { r: [20, 15, 3, 3], dens: 1, stretch: true, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#2f4a2c', 0.05); g.px(x, y, '#567a50'); } },
      luz_acesa: { r: [0, 20, 3, 3], dens: 1, stretch: true, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#6dff57', 0.03); g.px(x + 1, y + 1, '#e2ffd8'); } }
    };
    const luz = ligada ? 'luz_acesa' : 'luz_apagada', e = ligada ? 15 : 0;
    const cubes = [
      { n: 'chassi', f: [3, 3, 4], t: [13, 5, 14.5], m: 'ferro_escuro', g: 'chassi' },
      { n: 'eixo', f: [1.5, 3.25, 9.75], t: [14.5, 4.25, 10.75], m: 'ferro', g: 'chassi' },
      { n: 'engate', f: [7, 3.5, 14.5], t: [9, 4.75, 16], m: 'ferro', g: 'chassi' },
      ...redondo('roda_o', 0.25, 2.25, 3.75, 10.25, 3.75, 'pneu', 'rodas'),
      ...redondo('roda_l', 13.75, 15.75, 3.75, 10.25, 3.75, 'pneu', 'rodas'),
      { n: 'cubo_o', f: [0, 2.5, 9], t: [0.5, 5, 11.5], m: { all: 'cubo', east: null }, g: 'rodas' },
      { n: 'cubo_l', f: [15.5, 2.5, 9], t: [16, 5, 11.5], m: { all: 'cubo', west: null }, g: 'rodas' },
      { n: 'funil', f: [3.5, 5, 6], t: [12.5, 8, 13], m: { all: 'ferro', down: null }, g: 'caixa' },
      { n: 'caixa', f: [1, 8, 4.5], t: [15, 12, 14.5], m: { all: 'verde', north: 'frente' }, g: 'caixa' },
      { n: 'borda_n', f: [1, 12, 4.5], t: [15, 13, 5.5], m: { all: 'ferro', down: null }, g: 'caixa' },
      { n: 'borda_s', f: [1, 12, 13.5], t: [15, 13, 14.5], m: { all: 'ferro', down: null }, g: 'caixa' },
      { n: 'borda_o', f: [1, 12, 5.5], t: [2, 13, 13.5], m: { all: 'ferro', down: null, north: null, south: null }, g: 'caixa' },
      { n: 'borda_l', f: [14, 12, 5.5], t: [15, 13, 13.5], m: { all: 'ferro', down: null, north: null, south: null }, g: 'caixa' },
      { n: 'sementes', f: [2, 12, 5.5], t: [14, 12.5, 13.5], m: { all: null, up: 'sementes' }, g: 'caixa' },
      { n: 'monte', f: [5, 12.5, 7.5], t: [11, 13, 11.5], m: { all: 'sementes', down: null }, g: 'caixa' },
      { n: 'barra', f: [1.5, 4.5, 3], t: [14.5, 5.75, 4.25], m: 'ferro', g: 'discos' },
      { n: 'mastro', f: [12.75, 13, 13.75], t: [13.25, 13.75, 14.25], m: 'ferro_escuro', g: 'luz' },
      { n: 'luz', f: [12, 13.5, 13], t: [14, 15.5, 15], m: { all: luz }, e, g: 'luz' },
      { n: 'farolete_o', f: [2, 9.5, 4.25], t: [3.5, 11, 4.5], m: { all: luz, south: null }, e, g: 'luz' },
      { n: 'farolete_l', f: [12.5, 9.5, 4.25], t: [14, 11, 4.5], m: { all: luz, south: null }, e, g: 'luz' }
    ];
    [4, 8, 12].forEach((x, i) => {
      cubes.push(...redondo('disco_' + (i + 1), x - 0.75, x - 0.25, 2.5, 2.5, 2.5, 'disco', 'discos'));
      cubes.push({ n: 'braco_disco_' + (i + 1), f: [x - 0.25, 2, 2], t: [x + 0.25, 5, 3.25], m: 'ferro_escuro', g: 'discos' });
      cubes.push({ n: 'tubo_' + (i + 1), f: [x + 0.25, 1, 4.25], t: [x + 1.25, 8, 5.25], m: { all: 'ferro_escuro', up: null }, g: 'discos' });
    });
    return { name: ligada ? 'plantadeira_ligada' : 'plantadeira', tex: 'plantadeira', folder: 'movel', display: A.D.st1, sw, cubes };
  }

  // ---- Colheitadeira: plataforma de corte com molinete na frente, cabine de vidro e tanque de grãos atrás

  function colheitadeira(ligada) {
    const sw = {
      vermelho: { r: [0, 0, 14, 7], dens: 1, p: chapa('#8e2626', 0.7) },
      lateral: { r: [0, 7, 9, 7], dens: 1, p: (g, x, y, w, h) => {
        chapa('#8e2626', 0.7)(g, x, y, w, h);
        g.fill(x, y + 1, w, 1, '#e6dcc4', 0.03);
        for (const j of [3, 5]) g.fill(x + 2, y + j, 5, 1, '#4a1616', 0.04);
      } },
      cinza: { r: [14, 0, 12, 6], dens: 1, p: chapa('#6b7074') },
      cinza_escuro: { r: [14, 6, 12, 5], dens: 1, p: chapa('#404447') },
      aco: { r: [26, 0, 6, 8], dens: 1, p: liso('#c2c7ca') },
      ripa: { r: [9, 11, 15, 3], dens: 1, p: (g, x, y, w, h) => { g.hstripes(x, y, w, h, ['#d8b04c', '#c79c3a', '#b0862e']); } },
      pneu: { r: [0, 14, 8, 8], dens: 1, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#29292c', 0.1); for (let j = 0; j < h; j += 2) g.fill(x, y + j, w, 1, '#38383c', 0.08); } },
      cubo: { r: [8, 14, 4, 4], dens: 1, stretch: true, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#d9cfb6', 0.04); g.px(x + 1, y + 1, '#7d7460'); g.px(x + 2, y + 2, '#7d7460'); g.px(x + 1, y + 2, '#a59b83'); } },
      graos: { r: [12, 14, 11, 4], dens: 1, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#d9ae4a', 0.1); g.dots(x, y, w, h, '#f1d27c', 14); g.dots(x, y, w, h, '#a67a26', 10); } },
      banco: { r: [23, 14, 4, 4], dens: 1, p: liso('#2f2a2a', 0.08) },
      farol_apagado: { r: [27, 14, 3, 3], dens: 1, stretch: true, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#8f8562', 0.04); g.px(x + 1, y + 1, '#b3a87e'); } },
      farol_aceso: { r: [27, 17, 3, 3], dens: 1, stretch: true, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#ffd84a', 0.03); g.px(x + 1, y + 1, '#fff8d2'); } },
      vidro: { r: [12, 18, 8, 8], dens: 1, p: (g, x, y, w, h) => { g.fill(x, y, w, h, '#a9cfdc', 0.03, 95); for (let k = 0; k < 4; k++) { g.px(x + 1 + k, y + 5 - k, '#eefaff', 150); g.px(x + 2 + k, y + 5 - k, '#eefaff', 130); } } }
    };
    const farol = ligada ? 'farol_aceso' : 'farol_apagado', e = ligada ? 15 : 0;
    const cubes = [
      // plataforma de corte
      { n: 'calha', f: [0.25, 1.25, 2.5], t: [15.75, 2.25, 5], m: 'cinza', g: 'plataforma' },
      { n: 'fundo', f: [0.25, 2.25, 4.25], t: [15.75, 6, 5], m: 'vermelho', g: 'plataforma' },
      { n: 'ponta_o', f: [0, 1, 0.75], t: [0.5, 5, 5], m: 'vermelho', g: 'plataforma' },
      { n: 'ponta_l', f: [15.5, 1, 0.75], t: [16, 5, 5], m: 'vermelho', g: 'plataforma' },
      { n: 'faca', f: [0.5, 1.25, 1.75], t: [15.5, 1.75, 2.5], m: 'aco', g: 'plataforma' },
      { n: 'alimentador', f: [5.5, 3, 5], t: [10.5, 7, 7], m: 'cinza_escuro', g: 'plataforma' },
      // molinete: quatro ripas em cruz e as cruzetas das pontas
      { n: 'molinete_eixo', f: [0.5, 5.75, 2.25], t: [15.5, 6.25, 2.75], m: 'cinza_escuro', g: 'molinete' },
      { n: 'ripa_1', f: [1, 7.75, 2.25], t: [15, 8.25, 2.75], m: 'ripa', g: 'molinete' },
      { n: 'ripa_2', f: [1, 3.75, 2.25], t: [15, 4.25, 2.75], m: 'ripa', g: 'molinete' },
      { n: 'ripa_3', f: [1, 5.75, 0.25], t: [15, 6.25, 0.75], m: 'ripa', g: 'molinete' },
      // rodas e chassi
      ...redondo('roda_do', 0.25, 2.75, 4, 9, 4, 'pneu', 'rodas'),
      ...redondo('roda_dl', 13.25, 15.75, 4, 9, 4, 'pneu', 'rodas'),
      ...redondo('roda_to', 0.75, 2.5, 2.5, 14, 2, 'pneu', 'rodas').map(c => abaixa(c)),
      ...redondo('roda_tl', 13.5, 15.25, 2.5, 14, 2, 'pneu', 'rodas').map(c => abaixa(c)),
      { n: 'cubo_do', f: [0, 2.75, 7.75], t: [0.5, 5.25, 10.25], m: { all: 'cubo', east: null }, g: 'rodas' },
      { n: 'cubo_dl', f: [15.5, 2.75, 7.75], t: [16, 5.25, 10.25], m: { all: 'cubo', west: null }, g: 'rodas' },
      { n: 'cubo_to', f: [0.5, 1.5, 13.5], t: [1, 2.5, 14.5], m: { all: 'cubo', east: null }, g: 'rodas' },
      { n: 'cubo_tl', f: [15, 1.5, 13.5], t: [15.5, 2.5, 14.5], m: { all: 'cubo', west: null }, g: 'rodas' },
      { n: 'chassi', f: [3, 2.5, 6.5], t: [13, 8.5, 15.5], m: 'cinza_escuro', g: 'corpo' },
      { n: 'corpo', f: [1, 8.5, 6.5], t: [15, 15.5, 15.5], m: { all: 'vermelho', east: 'lateral', west: 'lateral' }, g: 'corpo' },
      // cabine
      { n: 'piso', f: [3.5, 15.5, 5.5], t: [12.5, 16.5, 12], m: 'cinza', g: 'cabine' },
      { n: 'banco', f: [6.5, 16.5, 8.5], t: [9.5, 18, 11], m: { all: 'banco', down: null }, g: 'cabine' },
      { n: 'encosto', f: [6.5, 18, 10.25], t: [9.5, 21, 11], m: { all: 'banco', down: null }, g: 'cabine' },
      { n: 'volante', f: [7, 18.25, 7], t: [9, 18.75, 8], m: 'cinza_escuro', r: ['x', 22.5], g: 'cabine' },
      { n: 'coluna_no', f: [3.75, 16.5, 5.75], t: [4.5, 24, 6.5], m: { all: 'cinza_escuro', up: null, down: null }, g: 'cabine' },
      { n: 'coluna_ne', f: [11.5, 16.5, 5.75], t: [12.25, 24, 6.5], m: { all: 'cinza_escuro', up: null, down: null }, g: 'cabine' },
      { n: 'coluna_so', f: [3.75, 16.5, 11], t: [4.5, 24, 11.75], m: { all: 'cinza_escuro', up: null, down: null }, g: 'cabine' },
      { n: 'coluna_se', f: [11.5, 16.5, 11], t: [12.25, 24, 11.75], m: { all: 'cinza_escuro', up: null, down: null }, g: 'cabine' },
      { n: 'teto', f: [3.25, 24, 5], t: [12.75, 25.5, 12.25], m: 'vermelho', g: 'cabine' },
      // tanque de grãos, tubo de descarga e escapamento
      { n: 'tanque', f: [2, 15.5, 12.25], t: [14, 20, 15.5], m: { all: 'vermelho', down: null, up: 'cinza' }, g: 'tanque' },
      { n: 'graos', f: [2.5, 20, 12.75], t: [13.5, 20.75, 15], m: { all: 'graos', down: null }, g: 'tanque' },
      { n: 'tubo_sobe', f: [13.5, 15.5, 10.25], t: [15, 21.5, 11.75], m: { all: 'cinza', down: null }, g: 'tanque' },
      { n: 'tubo', f: [13.5, 21.5, 3], t: [15, 23, 11.75], m: 'cinza', g: 'tanque' },
      { n: 'tubo_bica', f: [13.75, 20.5, 3], t: [14.75, 21.5, 4], m: { all: 'cinza_escuro', up: null }, g: 'tanque' },
      { n: 'escapamento', f: [1.5, 15.5, 8.5], t: [2.75, 22, 9.75], m: { all: 'aco', up: 'cinza_escuro', down: null }, g: 'corpo' },
      // faróis: dois na frente do teto e o giroflex em cima
      { n: 'farol_o', f: [4, 24.25, 4.6], t: [6, 25.5, 5], m: { all: farol, south: null }, e, g: 'farois' },
      { n: 'farol_l', f: [10, 24.25, 4.6], t: [12, 25.5, 5], m: { all: farol, south: null }, e, g: 'farois' },
      { n: 'giroflex_base', f: [7, 25.5, 7.75], t: [9, 26, 9.75], m: { all: 'cinza_escuro', down: null }, g: 'farois' },
      { n: 'giroflex', f: [7.25, 26, 8], t: [8.75, 27.75, 9.5], m: { all: farol, down: null }, e, g: 'farois' }
    ];
    for (let i = 0; i < 8; i++) cubes.push({ n: 'dente_' + (i + 1), f: [0.9 + i * 1.95, 1.25, 0], t: [1.45 + i * 1.95, 1.75, 1.75], m: 'aco', g: 'plataforma' });
    for (const [n, x] of [['o', 0.6], ['l', 14.9]]) {
      cubes.push({ n: 'cruzeta_' + n + '_1', f: [x, 3.75, 2.3], t: [x + 0.5, 8.25, 2.7], m: 'cinza', g: 'molinete' });
      cubes.push({ n: 'cruzeta_' + n + '_2', f: [x + 0.02, 5.8, 0.25], t: [x + 0.48, 6.2, 4.25], m: 'cinza', g: 'molinete' });
    }
    // O vidro fica por último: é translúcido, e o jogo desenha antes o que está dentro da cabine.
    cubes.push({ n: 'vidro_n', f: [4.5, 16.5, 5.9], t: [11.5, 24, 6.15], m: { all: null, north: 'vidro', south: 'vidro' }, g: 'vidros' });
    cubes.push({ n: 'vidro_s', f: [4.5, 16.5, 11.35], t: [11.5, 24, 11.6], m: { all: null, north: 'vidro', south: 'vidro' }, g: 'vidros' });
    cubes.push({ n: 'vidro_o', f: [3.9, 16.5, 6.5], t: [4.15, 24, 11], m: { all: null, east: 'vidro', west: 'vidro' }, g: 'vidros' });
    cubes.push({ n: 'vidro_l', f: [11.85, 16.5, 6.5], t: [12.1, 24, 11], m: { all: null, east: 'vidro', west: 'vidro' }, g: 'vidros' });
    return { name: ligada ? 'colheitadeira_ligada' : 'colheitadeira', tex: 'colheitadeira', folder: 'movel', display: A.D.st2, sw, cubes };
  }

  /** As rodas de trás encostam no chão: o centro desce meio bloco de modelo. */
  function abaixa(c) {
    const d = -0.5, r = c.r ? [c.r[0], c.r[1], [c.r[2][0], c.r[2][1] + d, c.r[2][2]]] : undefined;
    return { ...c, f: [c.f[0], c.f[1] + d, c.f[2]], t: [c.t[0], c.t[1] + d, c.t[2]], ...(r ? { r } : {}) };
  }

  window.MAQUINAS = {
    aspersor: aspersor(false), aspersor_ligado: aspersor(true),
    plantadeira: plantadeira(false), plantadeira_ligada: plantadeira(true),
    colheitadeira: colheitadeira(false), colheitadeira_ligada: colheitadeira(true)
  };

  /** Monta e grava os seis. O item na mão usa o modelo da máquina parada. */
  window.salvarMaquinas = function () {
    for (const nome of Object.keys(window.MAQUINAS)) {
      const spec = window.MAQUINAS[nome];
      A.build(spec);
      const { ref } = A.save(nome, 'movel', spec.tex, nome === spec.tex);
      A.writeItem('movel/' + nome, ref);
      if (nome === spec.tex) A.writeItem(nome, ref);
      A.close();
    }
    return Object.keys(window.MAQUINAS);
  };
})();
'ok'
