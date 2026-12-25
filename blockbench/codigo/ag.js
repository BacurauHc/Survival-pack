window.AG = (function () {
  const fs = require('fs');
  const ROOT = process.env.USERPROFILE.replace(/\\/g, '/') + '/Documents/Servidor/Claude/survival-pack/';
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = seed || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function rgb(c) { return Array.isArray(c) ? c : [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) { a = rgb(a); b = rgb(b); return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
  function dark(c, f) { return rgb(c).map(v => Math.max(0, Math.min(255, Math.round(v * f)))); }

  class Img {
    constructor(n, seed) { this.n = n; this.d = new Uint8ClampedArray(n * n * 4); this.r = rng(seed); }
    px(x, y, c, a = 255) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.n || y >= this.n) return; const i = (y * this.n + x) * 4, v = rgb(c); this.d[i] = v[0]; this.d[i + 1] = v[1]; this.d[i + 2] = v[2]; this.d[i + 3] = a; }
    get(x, y) { const i = (y * this.n + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
    fill(x, y, w, h, c, noise = 0.07, a = 255) { const b = rgb(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = 1 + (this.r() * 2 - 1) * noise; this.px(x + i, y + j, b.map(v => v * k), a); } }
    clear(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, [0, 0, 0], 0); }
    dots(x, y, w, h, c, n, noise = 0.05) { for (let k = 0; k < n; k++) { const b = rgb(c).map(v => v * (1 + (this.r() * 2 - 1) * noise)); this.px(x + Math.floor(this.r() * w), y + Math.floor(this.r() * h), b); } }
    planks(x, y, w, h, c, ph = 3, vertical = false) {
      this.fill(x, y, w, h, c, 0.06);
      const len = vertical ? w : h;
      for (let k = ph - 1; k < len; k += ph) for (let t = 0; t < (vertical ? h : w); t++) { if (vertical) this.px(x + k, y + t, dark(c, 0.72)); else this.px(x + t, y + k, dark(c, 0.72)); }
      for (let k = 0; k < (w * h) / 6; k++) { const gx = Math.floor(this.r() * w), gy = Math.floor(this.r() * h); this.px(x + gx, y + gy, dark(c, 0.86)); }
    }
    bricks(x, y, w, h, c, mortar, bw = 4, bh = 2) {
      for (let j = 0; j < h; j++) {
        const row = Math.floor(j / bh), off = row % 2 ? Math.floor(bw / 2) : 0;
        for (let i = 0; i < w; i++) {
          const m = (j % bh === bh - 1) || ((i + off) % bw === bw - 1);
          const base = m ? rgb(mortar) : dark(c, 0.9 + ((row * 7 + Math.floor((i + off) / bw) * 3) % 5) * 0.05);
          const k = 1 + (this.r() * 2 - 1) * 0.06; this.px(x + i, y + j, base.map(v => v * k));
        }
      }
    }
    stone(x, y, w, h, c) { this.fill(x, y, w, h, c, 0.08); this.dots(x, y, w, h, dark(c, 0.8), (w * h) / 5); this.dots(x, y, w, h, dark(c, 1.12), (w * h) / 8); }
    hstripes(x, y, w, h, cols) { for (let j = 0; j < h; j++) this.fill(x, y + j, w, 1, cols[j % cols.length], 0.06); }
    vstripes(x, y, w, h, cols) { for (let i = 0; i < w; i++) this.fill(x + i, y, 1, h, cols[i % cols.length], 0.06); }
    url() { const cv = document.createElement('canvas'); cv.width = cv.height = this.n; const cx = cv.getContext('2d'); const id = cx.createImageData(this.n, this.n); id.data.set(this.d); cx.putImageData(id, 0, 0); return cv.toDataURL('image/png'); }
  }

  const D = {
    item: { thirdperson_righthand: [[75, 45, 0], [0, 2.5, 0], 0.5], thirdperson_lefthand: [[75, 45, 0], [0, 2.5, 0], 0.5], firstperson_righthand: [[0, 45, 0], [0, 2, 0], 0.55], firstperson_lefthand: [[0, -135, 0], [0, 2, 0], 0.55], ground: [[0, 0, 0], [0, 3, 0], 0.5], gui: [[30, -135, 0], [0, 1, 0], 1] },
    flat: { thirdperson_righthand: [[75, 45, 0], [0, 3.5, 0], 0.5], thirdperson_lefthand: [[75, 45, 0], [0, 3.5, 0], 0.5], firstperson_righthand: [[0, 45, 0], [0, 3, 0], 0.55], firstperson_lefthand: [[0, -135, 0], [0, 3, 0], 0.55], ground: [[0, 0, 0], [0, 3, 0], 0.5], gui: [[30, -135, 0], [0, 3, 0], 0.8] },
    st1: { thirdperson_righthand: [[75, 45, 0], [0, 2.5, 0], 0.375], thirdperson_lefthand: [[75, 45, 0], [0, 2.5, 0], 0.375], firstperson_righthand: [[0, 45, 0], [0, 0, 0], 0.4], firstperson_lefthand: [[0, -135, 0], [0, 0, 0], 0.4], ground: [[0, 0, 0], [0, 3, 0], 0.25], gui: [[30, -135, 0], [0, 0, 0], 0.625] },
    st2: { thirdperson_righthand: [[75, 45, 0], [0, 2.5, 0], 0.3], thirdperson_lefthand: [[75, 45, 0], [0, 2.5, 0], 0.3], firstperson_righthand: [[0, 45, 0], [0, 0, 0], 0.3], firstperson_lefthand: [[0, -135, 0], [0, 0, 0], 0.3], ground: [[0, 0, 0], [0, 3, 0], 0.25], gui: [[30, -135, 0], [0, -3, 0], 0.42] }
  };

  function dims(dir, f, t) {
    const dx = t[0] - f[0], dy = t[1] - f[1], dz = t[2] - f[2];
    switch (dir) {
      case 'north': return { w: dx, h: dy, u: 16 - t[0], v: 16 - t[1] };
      case 'south': return { w: dx, h: dy, u: f[0], v: 16 - t[1] };
      case 'east': return { w: dz, h: dy, u: 16 - t[2], v: 16 - t[1] };
      case 'west': return { w: dz, h: dy, u: f[2], v: 16 - t[1] };
      case 'up': return { w: dx, h: dz, u: f[0], v: f[2] };
      case 'down': return { w: dx, h: dz, u: f[0], v: 16 - t[2] };
    }
  }

  function faceUV(spec, sw, dir, f, t, r) {
    const n = spec.size || 32, dens = sw.dens || spec.dens || 1, k = 16 / n;
    const [sx, sy, swd, sht] = sw.r;
    const d = dims(dir, f, t);
    let pw = d.w * dens, ph = d.h * dens, x0, y0;
    if (sw.o && (sw.oall || (dir !== 'up' && dir !== 'down'))) {
      x0 = sx + (d.u - sw.o[0]) * dens; y0 = sy + (d.v - sw.o[1]) * dens;
    } else {
      if (pw > swd || sw.stretch) pw = swd;
      if (ph > sht || sw.stretch) ph = sht;
      const rand = sw.rand !== false;
      x0 = sx + (rand ? Math.floor(r() * (Math.floor(swd - pw) + 1)) : 0);
      y0 = sy + (rand ? Math.floor(r() * (Math.floor(sht - ph) + 1)) : 0);
    }
    return [x0 * k, y0 * k, (x0 + pw) * k, (y0 + ph) * k];
  }

  const DIRS = ['north', 'east', 'south', 'west', 'up', 'down'];

  function build(spec) {
    newProject(Formats.java_block);
    Project.name = spec.name;
    const n = spec.size || 32;
    const img = new Img(n, hash(spec.tex));
    for (const key of Object.keys(spec.sw)) { const s = spec.sw[key]; if (s.p) s.p(img, ...s.r); }
    const tex = new Texture({ name: spec.tex + '.png', namespace: 'survival', folder: spec.folder }).fromDataURL(img.url()).add(false);
    tex.particle = true;
    const r = rng(hash(spec.name + 'uv'));
    const groups = {};
    Undo.initEdit({ elements: [], outliner: true, textures: [] });
    for (const c of spec.cubes) {
      const m = typeof c.m === 'string' ? { all: c.m } : c.m;
      const faces = {};
      for (const dir of DIRS) {
        let fs_ = dir in m ? m[dir] : m.all;
        if (fs_ === undefined) fs_ = null;
        if (fs_ === null) { faces[dir] = { texture: null, uv: [0, 0, 0, 0] }; continue; }
        const o = typeof fs_ === 'string' ? { s: fs_ } : fs_;
        const sw = spec.sw[o.s];
        if (!sw) throw new Error(spec.name + ': sem amostra ' + o.s);
        faces[dir] = { texture: tex.uuid, uv: o.uv || faceUV(spec, sw, dir, c.f, c.t, r), rotation: o.rot || 0 };
      }
      const data = { name: c.n, from: c.f, to: c.t, faces, light_emission: c.e || 0 };
      if (c.r) { const rot = [0, 0, 0]; rot['xyz'.indexOf(c.r[0])] = c.r[1]; data.rotation = rot; data.origin = c.r[2] || [(c.f[0] + c.t[0]) / 2, (c.f[1] + c.t[1]) / 2, (c.f[2] + c.t[2]) / 2]; }
      else data.origin = [8, 8, 8];
      if (c.shade === false) data.shade = false;
      const cube = new Cube(data);
      if (c.g) { if (!groups[c.g]) groups[c.g] = new Group({ name: c.g, origin: [8, 8, 8] }).init(); cube.addTo(groups[c.g]); }
      cube.init();
    }
    Undo.finishEdit('ag build');
    const disp = spec.display || D.item;
    for (const slot of Object.keys(disp)) {
      const [ro, tr, sc] = disp[slot];
      Project.display_settings[slot] = new DisplaySlot(slot, { rotation: ro, translation: tr, scale: [sc, sc, sc] });
    }
    Canvas.updateAll();
    return { name: spec.name, cubes: Cube.all.length };
  }

  function save(name, folder, tex, writeTex = true) {
    const bb = ROOT + 'blockbench/' + name + '.bbmodel';
    const model = ROOT + 'assets/survival/models/' + folder + '/' + name + '.json';
    fs.writeFileSync(bb, Codecs.project.compile());
    fs.writeFileSync(model, Codecs.java_block.compile());
    if (writeTex) {
      const t = Texture.all[0];
      const b64 = t.getDataURL().split(',')[1];
      fs.writeFileSync(ROOT + 'assets/survival/textures/' + folder + '/' + tex + '.png', Buffer.from(b64, 'base64'));
    }
    const ref = '{\n  "model": {\n    "type": "minecraft:model",\n    "model": "survival:' + folder + '/' + name + '"\n  }\n}\n';
    return { bb, model, ref };
  }

  function writeItem(path, ref) { fs.writeFileSync(ROOT + 'assets/survival/items/' + path + '.json', ref); }

  function close() { Project.saved = true; Project.close(true); }

  return { Img, D, build, save, writeItem, close, rgb, mix, dark, hash, rng, ROOT, fs };
})();
'ok'
