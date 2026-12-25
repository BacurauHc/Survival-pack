(function () {
  const fs = require('fs');
  const PACK = 'C:/Users/goody/Documents/Servidor/Claude/survival-pack';
  const SHOTS = 'C:/Users/goody/AppData/Local/Temp/claude/s/471942766896/scratchpad/bb/shots';
  if (!fs.existsSync(SHOTS)) fs.mkdirSync(SHOTS, { recursive: true });

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255]; }

  // ---------- Textura 32x32 da espécie (1 uv = 2 texels) ----------
  //  SOL    [0,0]-[16,16]   folhas ao sol       uv [0,0,8,8]
  //  SOMBRA [0,16]-[16,32]  folhas na sombra    uv [0,8,8,16]
  //  CASCA  [16,0]-[24,8]   casca               uv [8,0,12,4]
  //  TOPO   [24,0]-[28,4]   anéis do corte      uv [12,0,14,2]
  //  TUFO   [16,8]-[24,16]  tufo recortado (alfa) uv [8,4,12,8]
  //  FOLHA  [24,8]-[32,16]  folha solta (alfa)  uv [12,4,16,8]
  //  amostras 4x4: i=0..15 em [16+4(i%4), 16+4(i/4)], 16=[28,0], 17=[24,4], 18=[28,4]
  function swatchTexel(i) {
    if (i === 16) return [28, 0];
    if (i === 17) return [24, 4];
    if (i === 18) return [28, 4];
    return [16 + 4 * (i % 4), 16 + 4 * Math.floor(i / 4)];
  }
  function swatchUV(i) { const [tx, ty] = swatchTexel(i); return [tx / 2, ty / 2, tx / 2 + 2, ty / 2 + 2]; }
  const REG = { sol: [0, 0, 8, 8], sombra: [0, 8, 8, 16], casca: [8, 0, 12, 4], topo: [12, 0, 14, 2], tufo: [8, 4, 12, 8], folha: [12, 4, 16, 8] };

  function canvas(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); const img = ctx.createImageData(w, h);
    const set = (x, y, c) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = c[3] === undefined ? 255 : c[3]; };
    const get = (x, y) => { const k = (y * w + x) * 4; return [img.data[k], img.data[k + 1], img.data[k + 2], img.data[k + 3]]; };
    return { cv, ctx, img, set, get, done() { ctx.putImageData(img, 0, 0); return cv.toDataURL('image/png'); } };
  }

  // folhagem: fundo médio, frestas escuras e folhinhas com luz em cima e sombra embaixo
  function folhagem(T, x0, y0, w, h, pal, r, densidade) {
    const p = pal.map(hex); // [escuro, medio, claro, brilho]
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) T.set(x0 + x, y0 + y, r() < 0.16 ? p[0] : p[1]);
    const n = Math.round(w * h * (densidade || 0.11));
    for (let i = 0; i < n; i++) {
      const x = Math.floor(r() * w), y = Math.floor(r() * h);
      const put = (dx, dy, c) => T.set(x0 + ((x + dx + w) % w), y0 + ((y + dy + h) % h), c);
      put(0, 0, p[2]); put(1, 0, p[2]); put(0, 1, p[2]);
      put(1, 1, p[1]); put(2, 1, p[0]); put(1, 2, p[0]);
      if (r() < 0.35) put(0, 0, p[3]);
    }
  }
  function casca(T, x0, y0, w, h, pal, r, manchas) {
    const p = pal.map(hex); // [base, base2, sulco, luz]
    for (let x = 0; x < w; x++) {
      const base = r() < 0.5 ? p[0] : p[1];
      for (let y = 0; y < h; y++) T.set(x0 + x, y0 + y, base);
    }
    for (let i = 0; i < w * 0.9; i++) {
      const x = Math.floor(r() * w), y = Math.floor(r() * h), len = 2 + Math.floor(r() * 3);
      for (let k = 0; k < len; k++) { T.set(x0 + x, y0 + (y + k) % h, p[2]); if (p[3]) T.set(x0 + (x + 1) % w, y0 + (y + k) % h, p[3]); }
    }
    if (manchas) { const m = hex(manchas); for (let i = 0; i < w * h * 0.18; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); T.set(x0 + x, y0 + y, m); T.set(x0 + x, y0 + (y + 1) % h, m); } }
  }
  function aneis(T, x0, y0, pal) {
    const p = pal.map(hex);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const d = Math.max(Math.abs(x - 1.5), Math.abs(y - 1.5));
      T.set(x0 + x, y0 + y, d > 1 ? p[0] : d > 0.5 ? p[1] : p[0]);
    }
  }
  // tufo recortado 8x8: bolota de folhas com borda irregular
  function tufo(T, x0, y0, pal, r) {
    const p = pal.map(hex);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const d = Math.hypot(x - 3.5, (y - 3.8) * 1.1);
      const borda = 3.2 + r() * 1.0;
      if (d > borda) { T.set(x0 + x, y0 + y, [0, 0, 0, 0]); continue; }
      let c = r() < 0.25 ? p[0] : p[1];
      if (d < borda - 0.8 && r() < 0.35) c = p[2];
      if (y < 3 && r() < 0.4) c = p[2];
      if (y > 5 && r() < 0.5) c = p[0];
      T.set(x0 + x, y0 + y, c);
    }
    T.set(x0 + 2, y0 + 2, p[3]); T.set(x0 + 5, y0 + 3, p[3]);
  }
  // folha solta 8x8 com a ponta para cima
  function folha(T, x0, y0, pal, forma) {
    const p = pal.map(hex); const vazio = [0, 0, 0, 0];
    const F = {
      oval: ['...##...', '..####..', '.######.', '.######.', '.######.', '..####..', '...##...', '...#....'],
      longa: ['...#....', '..###...', '..###...', '..####..', '..####..', '...###..', '...##...', '...#....'],
      uva: ['.#.##.#.', '########', '.######.', '########', '########', '.######.', '..####..', '...#....'],
    }[forma || 'oval'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      if (F[y][x] !== '#') { T.set(x0 + x, y0 + y, vazio); continue; }
      let c = p[1];
      if (x === 3 || (forma === 'longa' && x === 3 + (y > 4 ? 1 : 0))) c = p[3]; // nervura
      else if (x < 3) c = p[2]; else if (x > 4) c = p[0];
      T.set(x0 + x, y0 + y, c);
    }
  }
  // amostras 4x4
  const PADRAO = {
    // fruta: base, claro, escuro (brilho no alto à esquerda, sombra embaixo à direita)
    fruta: ['bbbb', 'blbb', 'bbbb', 'bbdd'],
    brilho: ['bbbb', 'bwlb', 'blbb', 'bbbd'],
    flor: ['pppp', 'pccp', 'pccp', 'pppp'],
    flor2: ['pbpp', 'bccp', 'pccb', 'ppbp'],
    // recortadas (ponto = transparente), para planos em cruz
    estrela: ['.pp.', 'pccp', 'pccp', '.pp.'],
    estrela2: ['.pb.', 'pccb', 'bccp', '.bp.'],
    broto: ['.l..', '.bl.', '.bbd', '..d.'],
    manga: ['RrRb', 'rRbl', 'Rbbb', 'bbdd'],
  };
  function amostra(T, i, sw, r) {
    const [tx, ty] = swatchTexel(i);
    if (sw.tipo && PADRAO[sw.tipo]) {
      const map = { b: sw.c[0], l: sw.c[1], d: sw.c[2], w: sw.c[3] || sw.c[1], p: sw.c[0], c: sw.c[1] };
      if (sw.tipo === 'flor2' || sw.tipo === 'estrela2') map.b = sw.c[2];
      if (sw.tipo === 'manga') { map.r = sw.c[3]; map.R = sw.c[4]; }
      if (sw.tipo === 'broto') { map.b = sw.c[0]; map.l = sw.c[1]; map.d = sw.c[2]; }
      PADRAO[sw.tipo].forEach((row, y) => [...row].forEach((ch, x) => T.set(tx + x, ty + y, ch === '.' ? [0, 0, 0, 0] : hex(map[ch]))));
      return;
    }
    if (sw.tipo === 'tabua') { // madeira com veios horizontais
      const p = sw.c.map(hex);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) T.set(tx + x, ty + y, y === 3 ? p[2] : (r() < 0.25 ? p[1] : p[0]));
      return;
    }
    const p = sw.c.map(hex);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) T.set(tx + x, ty + y, r() < 0.3 ? p[1] : p[0]);
  }

  function pintarEspecie(c, seed) {
    const r = rng(seed || 7); const T = canvas(32, 32);
    folhagem(T, 0, 0, 16, 16, c.sol, r, 0.12);
    folhagem(T, 0, 16, 16, 16, c.sombra, r, 0.09);
    casca(T, 16, 0, 8, 8, c.casca, r, c.manchas);
    aneis(T, 24, 0, c.topo);
    tufo(T, 16, 8, c.tufo || c.sol, r);
    folha(T, 24, 8, c.folha || c.sol, c.formaFolha);
    for (const k in c.amostras) amostra(T, +k, c.amostras[k], r);
    return T.done();
  }

  // ---------- geometria ----------
  function faceSizes(f, t) {
    const dx = t[0] - f[0], dy = t[1] - f[1], dz = t[2] - f[2];
    return { north: [dx, dy], south: [dx, dy], east: [dz, dy], west: [dz, dy], up: [dx, dz], down: [dx, dz] };
  }
  function regionUV(region, w, h, r, dens) {
    const rw = region[2] - region[0], rh = region[3] - region[1];
    const uw = Math.min(rw, Math.max(0.5, w * dens)), vh = Math.min(rh, Math.max(0.5, h * dens));
    const ou = region[0] + (rw - uw) * r(), ov = region[1] + (rh - vh) * r();
    const q = v => Math.round(v * 2) / 2; // alinha ao texel
    const u0 = q(ou), v0 = q(ov);
    return [u0, v0, Math.min(region[2], u0 + q(uw) || u0 + 0.5), Math.min(region[3], v0 + q(vh) || v0 + 0.5)];
  }

  // c = {n, f, t, m, rot:[eixo, ang, origem], plano:'x'|'y'|'z' (para sprites), uvRot}
  function addCube(c, tex, r, dens) {
    const opts = { name: c.n, from: c.f, to: c.t, autouv: 0 };
    const centro = [(c.f[0] + c.t[0]) / 2, (c.f[1] + c.t[1]) / 2, (c.f[2] + c.t[2]) / 2];
    if (c.rot) {
      const [axis, ang, org] = c.rot;
      const rot = [0, 0, 0]; rot['xyz'.indexOf(axis)] = ang;
      opts.rotation = rot; opts.origin = org || centro;
    } else opts.origin = centro;
    const cube = new Cube(opts).init();
    const sizes = faceSizes(c.f, c.t);
    const sprite = c.m === 'tufo' || c.m === 'folha' || (c.m && c.m.sprite !== undefined);
    for (const face of ['north', 'south', 'east', 'west', 'up', 'down']) {
      let uv = null;
      if (c.uvs) {
        uv = c.uvs[face] || null;
        if (uv) { cube.faces[face].uv = uv; cube.faces[face].texture = tex.uuid; if (c.uvRots && c.uvRots[face]) cube.faces[face].rotation = c.uvRots[face]; }
        else cube.faces[face].texture = null;
        continue;
      }
      if (sprite) {
        const eixoFace = { north: 'z', south: 'z', east: 'x', west: 'x', up: 'y', down: 'y' }[face];
        if (eixoFace === c.plano) uv = c.m.sprite !== undefined ? swatchUV(c.m.sprite) : REG[c.m].slice();
      } else if (typeof c.m === 'number') uv = swatchUV(c.m);
      else if (Array.isArray(c.m)) uv = c.m;
      else if (c.m === 'folhas' || c.m === 'folhas_claras' || c.m === 'folhas_escuras') {
        const reg = face === 'down' ? REG.sombra : face === 'up' ? REG.sol
          : c.m === 'folhas_claras' ? REG.sol : c.m === 'folhas_escuras' ? REG.sombra : (r() < 0.55 ? REG.sol : REG.sombra);
        uv = regionUV(reg, sizes[face][0], sizes[face][1], r, dens);
      } else if (c.m === 'casca') {
        uv = (face === 'up' || face === 'down') ? REG.topo.slice() : regionUV(REG.casca, sizes[face][0], sizes[face][1], r, dens);
      }
      if (uv) {
        cube.faces[face].uv = uv;
        cube.faces[face].texture = tex.uuid;
        if (sprite && c.uvRot) cube.faces[face].rotation = c.uvRot;
      } else {
        cube.faces[face].texture = null;
      }
    }
    return cube;
  }

  const HAND = {
    thirdperson_righthand: { rotation: [75, 45, 0], translation: [0, 2.5, 0], scale: [0.375, 0.375, 0.375] },
    thirdperson_lefthand: { rotation: [75, 45, 0], translation: [0, 2.5, 0], scale: [0.375, 0.375, 0.375] },
    firstperson_righthand: { rotation: [0, 45, 0], translation: [0, 0, 0], scale: [0.4, 0.4, 0.4] },
    firstperson_lefthand: { rotation: [0, -135, 0], translation: [0, 0, 0], scale: [0.4, 0.4, 0.4] },
    ground: { rotation: [0, 0, 0], translation: [0, 3, 0], scale: [0.25, 0.25, 0.25] },
    gui: { rotation: [30, -135, 0], translation: [0, -1, 0], scale: [0.7, 0.7, 0.7] },
  };
  const ARVORE = {
    fixed: { rotation: [0, 0, 0], translation: [0, 8, 0], scale: [2, 2, 2] },
    gui: { rotation: [30, -135, 0], translation: [0, -2, 0], scale: [0.55, 0.55, 0.55] },
    ground: { rotation: [0, 0, 0], translation: [0, 2, 0], scale: [0.2, 0.2, 0.2] },
    thirdperson_righthand: { rotation: [75, 45, 0], translation: [0, 2.5, 0], scale: [0.25, 0.25, 0.25] },
    thirdperson_lefthand: { rotation: [75, 45, 0], translation: [0, 2.5, 0], scale: [0.25, 0.25, 0.25] },
    firstperson_righthand: { rotation: [0, 45, 0], scale: [0.25, 0.25, 0.25] },
    firstperson_lefthand: { rotation: [0, -135, 0], scale: [0.25, 0.25, 0.25] },
  };

  // m = {nome, textura(dataURL), texNome, pasta:'movel'|'item', cubos, display, dens, seed}
  function build(m) {
    const anterior = Project;
    for (const p of ModelProject.all.slice()) if (p.name === m.nome) { try { p.select(); p.close(true); } catch (e) {} }
    newProject(Formats.java_block);
    window.PA2_MEUS = [...new Set([...(window.PA2_MEUS || []), m.nome])];
    Project.name = m.nome;
    Project.texture_width = 16; Project.texture_height = 16;
    const tex = new Texture({ name: m.texNome + '.png', namespace: 'survival', folder: m.pasta }).fromDataURL(m.textura).add(false);
    tex.namespace = 'survival'; tex.folder = m.pasta;
    tex.particle = true;   // sem isto, as migalhas saem roxas e pretas
    const r = rng(m.seed || 11);
    Undo.initEdit({ outliner: true, elements: [], textures: [tex] });
    const made = [];
    for (const c of m.cubos) {
      const cube = addCube(c, tex, r, m.dens || 1);
      cube.addTo(); made.push(cube);
    }
    for (const k in m.display) Project.display_settings[k] = new DisplaySlot(k, m.display[k]);
    Canvas.updateAll();
    Undo.finishEdit('gerar ' + m.nome, { outliner: true, elements: made });
    const meu = Project;
    if (anterior && ModelProject.all.includes(anterior) && anterior !== meu) anterior.select();
    return { cubos: made.length, projeto: meu.uuid };
  }

  // grava .bbmodel, modelo, textura e definições de item
  function save(nomeProj, pasta, defs) {
    const anterior = Project;
    const meu = ModelProject.all.find(p => p.name === nomeProj);
    if (!meu) throw new Error('projeto nao encontrado: ' + nomeProj);
    meu.select();
    try { return saveAtual(pasta, defs); } finally { if (anterior && anterior !== meu && ModelProject.all.includes(anterior)) anterior.select(); }
  }
  function saveAtual(pasta, defs) {
    const nome = Project.name;
    fs.writeFileSync(PACK + '/blockbench/' + nome + '.bbmodel', Codecs.project.compile({ raw: false }));
    let json = Codecs.java_block.compile();
    if (typeof json !== 'string') json = JSON.stringify(json, null, '\t');
    fs.writeFileSync(PACK + '/assets/survival/models/' + pasta + '/' + nome + '.json', json);
    const tex = Texture.all[0];
    fs.writeFileSync(PACK + '/assets/survival/textures/' + pasta + '/' + tex.name, Buffer.from(tex.getDataURL().split(',')[1], 'base64'));
    const def = JSON.stringify({ model: { type: 'minecraft:model', model: 'survival:' + pasta + '/' + nome } }, null, 2) + '\n';
    for (const d of defs) { fs.mkdirSync(require('path').dirname(PACK + '/assets/survival/items/' + d), { recursive: true }); fs.writeFileSync(PACK + '/assets/survival/items/' + d + '.json', def); }
    Project.saved = true;
    return { salvo: nome, cubos: Cube.all.length };
  }

  // monta uma folha de contato com PNGs (caminhos) e grava em SHOTS/nome
  async function folhaContato(arquivos, nome, colunas, legendas) {
    const imgs = await Promise.all(arquivos.map(p => new Promise((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = erro; im.src = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64'); })));
    const w = imgs[0].width, h = imgs[0].height, col = colunas || imgs.length, lin = Math.ceil(imgs.length / col);
    const cv = document.createElement('canvas'); cv.width = w * col; cv.height = (h + 28) * lin;
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#e9edf0'; ctx.fillRect(0, 0, cv.width, cv.height);
    imgs.forEach((im, i) => {
      const x = (i % col) * w, y = Math.floor(i / col) * (h + 28);
      ctx.drawImage(im, x, y);
      if (legendas) { ctx.fillStyle = '#333'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(legendas[i], x + w / 2, y + h + 20); }
    });
    fs.writeFileSync(SHOTS + '/' + nome, Buffer.from(cv.toDataURL('image/png').split(',')[1], 'base64'));
    return SHOTS + '/' + nome;
  }

  window.PA2 = { rng, hex, canvas, folhagem, casca, tufo, folha, amostra, pintarEspecie, build, save, folhaContato, HAND, ARVORE, REG, swatchUV, PACK, SHOTS };
  return 'ok';
})();
