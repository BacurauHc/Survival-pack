window.AGPNG = function (buf) {
  const zlib = window.require('zlib');
  let p = 8, w, h, idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); if (data[8] !== 8 || data[9] !== 6 || data[12] !== 0) throw new Error('PNG não é RGBA 8 bits sem entrelaçamento'); }
    if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = 4, stride = w * bpp, out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y > 0 ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0;
      let r;
      if (f === 0) r = v; else if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      out[y * stride + x] = r & 255;
    }
  }
  return { w, h, d: out };
};

window.AGSUCO = function (nome, hue, sf, dl) {
  const fs = window.require('fs'), R = window.AG.ROOT;
  const bb = JSON.parse(fs.readFileSync(R + 'blockbench/suco_laranja.bbmodel', 'utf8'));
  const t = bb.textures[0];
  const img = window.AGPNG(Buffer.from(t.source.split(',')[1], 'base64'));
  const d = img.d; let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) continue;
    const dd = mx - mn, s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
    let h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h *= 60; if (h < 0) h += 360;
    if (h < 8 || h > 52 || s < 0.35) continue;
    n++;
    const s2 = Math.min(1, s * sf), l2 = Math.min(0.95, Math.max(0.05, l + dl)), h2 = ((hue + (h - 30) * 0.5) % 360 + 360) % 360;
    const c = (1 - Math.abs(2 * l2 - 1)) * s2, x = c * (1 - Math.abs(((h2 / 60) % 2) - 1)), m = l2 - c / 2;
    const [rr, gg, bb2] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h2 / 60)];
    d[i] = (rr + m) * 255; d[i + 1] = (gg + m) * 255; d[i + 2] = (bb2 + m) * 255;
  }
  const cv = document.createElement('canvas'); cv.width = img.w; cv.height = img.h;
  const cx = cv.getContext('2d'), id = cx.createImageData(img.w, img.h); id.data.set(d); cx.putImageData(id, 0, 0);
  const url = cv.toDataURL('image/png');
  t.source = url; t.name = nome + '.png'; delete t.path; delete t.relative_path; t.uuid = guid();
  bb.name = nome;
  fs.writeFileSync(R + 'blockbench/' + nome + '.bbmodel', JSON.stringify(bb));
  fs.writeFileSync(R + 'assets/survival/textures/item/' + nome + '.png', Buffer.from(url.split(',')[1], 'base64'));
  const json = fs.readFileSync(R + 'assets/survival/models/item/suco_laranja.json', 'utf8').split('survival:item/suco_laranja').join('survival:item/' + nome);
  fs.writeFileSync(R + 'assets/survival/models/item/' + nome + '.json', json);
  window.AG.writeItem(nome, '{\n  "model": {\n    "type": "minecraft:model",\n    "model": "survival:item/' + nome + '"\n  }\n}\n');
  return nome + ': ' + n + ' pixels';
};
'ok'
