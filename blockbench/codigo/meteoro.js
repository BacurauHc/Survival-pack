(function () {
  const A = window.AG, dark = A.dark, mix = A.mix;
  // O meteoro da chuva de domingo, do plugin EventosSubMundo, com 3 blocos: rocha rachada, brasa por dentro, ametista e cauda de fogo.
  // Só aparece caindo; no chão, ele vira os blocos que se quebram. A cauda sobe: ele cai de cima.
  const ROCHA = '#3a3338', BRASA = '#f07a1c', CLARA = '#ffc84a', AMETISTA = '#a868e0';
  window.METEORO = {
    name: 'meteoro', tex: 'meteoro', folder: 'movel', size: 64, dens: 0.5, display: A.D.st2,
    sw: {
      rocha: { r: [0, 0, 24, 24], p: (g, x, y, w, h) => { g.stone(x, y, w, h, ROCHA); for (let k = 0; k < 7; k++) { let px = x + Math.floor(g.r() * w), py = y + Math.floor(g.r() * h); for (let i = 0; i < 9; i++) { g.px(px, py, i % 3 ? BRASA : CLARA); if (g.r() < .5) px += g.r() < .5 ? 1 : -1; else py += 1; if (px < x || px >= x + w || py >= y + h) break; } } } },
      rocha_b: { r: [24, 0, 20, 16], p: (g, x, y, w, h) => { g.stone(x, y, w, h, dark(ROCHA, 1.25)); g.dots(x, y, w, h, '#5a3a34', 26); g.dots(x, y, w, h, BRASA, 9); } },
      brasa: { r: [44, 0, 16, 12], p: (g, x, y, w, h) => { g.fill(x, y, w, h, BRASA, 0.1); g.dots(x, y, w, h, CLARA, 46); g.dots(x, y, w, h, '#b83c10', 34); } },
      cristal: { r: [44, 12, 8, 12], p: (g, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.px(x + i, y + j, mix(AMETISTA, j < 4 ? '#f0d8ff' : '#4a2478', j < 4 ? (4 - j) / 5 : (j - 4) / 14)); g.dots(x, y, w, h, '#d8a8ff', 14); } },
      chama: { r: [0, 24, 24, 24], rand: false, p: (g, x, y, w, h) => { g.clear(x, y, w, h); for (let i = 0; i < w; i++) { const alto = Math.floor(h * (0.45 + 0.5 * Math.abs(Math.sin(i * 1.7 + 0.6)) * (1 - Math.abs(i - w / 2) / w))); for (let j = 0; j < alto; j++) { const f = j / alto; if (f > .7 && (i + j) % 2) continue; g.px(x + i, y + h - 1 - j, mix(f < .5 ? CLARA : BRASA, f < .5 ? BRASA : '#a82a10', f < .5 ? f * 2 : (f - .5) * 2)); } } } }
    },
    cubes: (() => {
      const c = [], P = (n, f, t, m, g, e) => c.push({ n, f, t, m, g, ...e }), M = [8, 2, 8];
      P('miolo', [-5, -11, -5], [21, 15, 21], 'brasa', 'rocha', { e: 15 });
      [[0, 0, 0, 34, 20, 20], [0, 0, 0, 20, 34, 20], [0, 0, 0, 20, 20, 34], [0, 1, 0, 28, 27, 14], [0, 1, 0, 14, 27, 28], [0, 0, 0, 29, 13, 29]].forEach(([x, y, z, a, b, d], i) => P('corpo_' + i, [8 + x - a / 2, 2 + y - b / 2, 8 + z - d / 2], [8 + x + a / 2, 2 + y + b / 2, 8 + z + d / 2], i < 3 ? 'rocha' : 'rocha_b', 'rocha'));
      [[-7, -7, -8, 12, 'x', 30], [16, 4, 14, 11, 'y', 40], [12, -10, -7, 10, 'z', 25], [-9, 5, 13, 10, 'x', -35], [1, -14, 3, 13, 'y', 30]].forEach(([x, y, z, t, eixo, a], i) => P('pedra_' + i, [x, y, z], [x + t, y + t * .8, z + t], 'rocha_b', 'rocha', { r: [eixo, a, [x + t / 2, y + t / 2, z + t / 2]] }));
      [[-6, 6, -5, 'z', 38, 11], [19, 0, -3, 'z', -52, 12], [6, -4, -10, 'x', -62, 11], [12, -3, 20, 'x', 58, 12], [-8, -4, 10, 'z', 70, 9], [2, -12, 14, 'x', 140, 8]].forEach(([x, y, z, eixo, a, h], i) => { const o = [x + 1.5, y, z + 1.5]; P('ametista_' + i, [x, y, z], [x + 3.4, y + h, z + 3.4], 'cristal', 'cristais', { e: 11, r: [eixo, a, o] }); P('ametista_p' + i, [x + .8, y + h, z + .8], [x + 2.6, y + h + 2.6, z + 2.6], 'cristal', 'cristais', { e: 13, r: [eixo, a, o] }); });
      [[0, 45], [0, -45], [0, 0], [0, 90]].forEach(([_, a], i) => P('cauda_' + i, [-8, 8, 8], [24, 32, 8.02], { all: null, north: { s: 'chama', uv: [0, 6, 6, 12] }, south: { s: 'chama', uv: [6, 6, 0, 12] } }, 'cauda', { e: 15, shade: false, r: ['y', a, [8, 8, 8]] }));
      return c;
    })()
  };
})();
'ok'
