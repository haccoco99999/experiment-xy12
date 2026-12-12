// Developer helper (2026-12-12): turns a .glb model into a classic script, so the page still opens by double-click (file://, no fetch).
//   node tools/make-glb-data.mjs <config name>          writes the data file named in the config
//   node tools/make-glb-data.mjs <config name> --png    also saves the model's pictures as PNG next to the .glb (for tools/anh-glb.html)
// The configs are below (one per model). The data keeps the glTF node tree, the chosen meshes (positions, normals, uv, and for skinned meshes
// joints and weights, as base64 typed arrays), the skins, the chosen animations (rotation and translation tracks) and the materials;
// the pictures come from .webp files made by tools/anh-glb.html. js/three/glb.js builds a three.js object from it.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIGS = {
  /* "House Mouse" by Jean-Christophe Sekinger (sketchfab.com/jc.sekinger), CC-BY-4.0. Mesh 2 (118 000 triangles of whiskers) is left out;
     the short whiskers (mesh 3) stay. Experiment 4. */
  mouse: { glb: 'assets/thi-nghiem-4/house_mouse.glb', out: 'js/models/mouse-data.js', key: 'mouseGlb', meshes: [0, 1, 3], pics: { 0: 'chuot-da.webp' } },
  /* "Chicken Rig" by FourthGreen (sketchfab.com/FourthGreen), CC-BY-NC-4.0. Experiment 3. */
  chicken: { glb: 'assets/thi-nghiem-3/chicken_rig.glb', out: 'js/models/chicken-data.js', key: 'chickenGlb', pics: { 0: 'ga-con.webp' } },
  /* "Bee" by Jakob Henerey (sketchfab.com/hellonintendo8), CC-BY-4.0. Experiment 5. The colour picture comes from the
     KHR_materials_pbrSpecularGlossiness diffuse texture. */
  /* "Rose Bush - Detailed" by ramakarl (sketchfab.com/ramakarl), CC-BY-4.0. Experiment 7 (the host plant). Mesh 4 (141 000 triangles of thorns) is left out. */
  rose: { glb: 'assets/thi-nghiem-7/rose_bush.glb', out: 'js/models/rose-data.js', key: 'roseGlb', meshes: [0, 1, 2, 3], pics: { 0: 'hong-la.webp', 1: 'hong-hoa.webp', 2: 'hong-than.webp' },
    pack: true, cluster: { 1: 0.006, 2: 0.006, 3: 0.0012 }, bloom: { meshes: [1, 2], near: 0.9 } },
  bee: { glb: 'assets/thi-nghiem-5/bee.glb', out: 'js/models/bee-data.js', key: 'beeGlb', pics: { 0: 'ong-mau.webp', 2: 'ong-normal.webp' }, anims: ['_bee_hover'] }
};
const cfg = CONFIGS[process.argv[2]];
if (!cfg) { console.log('configs:', Object.keys(CONFIGS).join(', ')); process.exit(1); }
const file = join(root, cfg.glb), dir = dirname(file), b = readFileSync(file);
const jlen = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jlen).toString()), bin = 20 + jlen + 8;
function acc(k) {
  const a = j.accessors[k], bv = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
  const size = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }[a.componentType], stride = bv.byteStride || n * size, off = bin + (bv.byteOffset || 0) + (a.byteOffset || 0), out = new Array(a.count * n);
  const rd = a.componentType === 5126 ? (p) => b.readFloatLE(p) : a.componentType === 5125 ? (p) => b.readUInt32LE(p) : a.componentType === 5123 ? (p) => b.readUInt16LE(p) : (p) => b.readUInt8(p);
  for (let i = 0, o = 0; i < a.count; i++) for (let c = 0; c < n; c++) out[o++] = rd(off + i * stride + c * size);
  if (a.normalized && a.componentType !== 5126) { const d = a.componentType === 5121 ? 255 : 65535; for (let i = 0; i < out.length; i++) out[i] /= d; }
  return out;
}
const b64 = (Arr, v) => Buffer.from(new Arr(v).buffer).toString('base64');
const r = (d) => (v) => +v.toFixed(d);

/* textures: material slot -> picture key; the picture key is the texture index in the file */
function texOf(m) {
  const sg = m.extensions && m.extensions.KHR_materials_pbrSpecularGlossiness;
  const base = (m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture) || (sg && sg.diffuseTexture);
  return { map: base ? base.index : null, normal: m.normalTexture ? m.normalTexture.index : null };
}
const materials = j.materials.map((m) => {
  const pb = m.pbrMetallicRoughness || {}, sg = m.extensions && m.extensions.KHR_materials_pbrSpecularGlossiness, t = texOf(m);
  return {
    name: m.name, color: (pb.baseColorFactor || (sg && sg.diffuseFactor) || [1, 1, 1, 1]).map(r(4)), rough: pb.roughnessFactor != null ? +pb.roughnessFactor.toFixed(3) : sg ? 0.6 : 1,
    metal: pb.metallicFactor != null ? +pb.metallicFactor.toFixed(3) : 0, blend: m.alphaMode === 'BLEND', mask: m.alphaMode === 'MASK' ? (m.alphaCutoff || 0.5) : null, double: !!m.doubleSided,
    map: t.map != null && cfg.pics[t.map] ? 'p' + t.map : null, normal: t.normal != null && cfg.pics[t.normal] ? 'p' + t.normal : null
  };
});
/* cfg.pack (for big still models): positions and uv as 16-bit numbers inside their box, no normals (the page computes them),
   and cfg.cluster[mesh] = cell size as a part of the mesh's size: vertices in the same cell become one (a simple way to use fewer triangles) */
function packed(mi, P, UV, I) {
  const nv = P.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < nv; i++) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], P[i * 3 + c]); hi[c] = Math.max(hi[c], P[i * 3 + c]); }
  let map = null, keep = [];
  const cell = cfg.cluster && cfg.cluster[mi] ? cfg.cluster[mi] * Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) : 0;
  if (cell) {
    const at = new Map(); map = new Int32Array(nv);
    for (let i = 0; i < nv; i++) {
      const k = Math.floor((P[i * 3] - lo[0]) / cell) + ',' + Math.floor((P[i * 3 + 1] - lo[1]) / cell) + ',' + Math.floor((P[i * 3 + 2] - lo[2]) / cell);
      let v = at.get(k); if (v == null) { v = keep.length; keep.push(i); at.set(k, v); } map[i] = v;
    }
  } else for (let i = 0; i < nv; i++) keep.push(i);
  const tri = [], seen = new Set();
  for (let t = 0; t < I.length; t += 3) {
    const a = map ? map[I[t]] : I[t], b2 = map ? map[I[t + 1]] : I[t + 1], c = map ? map[I[t + 2]] : I[t + 2];
    if (a === b2 || b2 === c || a === c) continue;
    const key = [a, b2, c].sort((x, y) => x - y).join(','); if (map && seen.has(key)) continue; seen.add(key); tri.push(a, b2, c);
  }
  const q = (v, l, h) => Math.round((h > l ? (v - l) / (h - l) : 0) * 65535) - 32768;
  const pq = new Int16Array(keep.length * 3); keep.forEach((i, k) => { for (let c = 0; c < 3; c++) pq[k * 3 + c] = q(P[i * 3 + c], lo[c], hi[c]); });
  const geo = { pq: Buffer.from(pq.buffer).toString('base64'), pmin: lo.map(r(6)), pmax: hi.map(r(6)) };
  if (UV) {
    const ul = [1e9, 1e9], uh = [-1e9, -1e9]; keep.forEach((i) => { for (let c = 0; c < 2; c++) { ul[c] = Math.min(ul[c], UV[i * 2 + c]); uh[c] = Math.max(uh[c], UV[i * 2 + c]); } });
    const uq = new Int16Array(keep.length * 2); keep.forEach((i, k) => { for (let c = 0; c < 2; c++) uq[k * 2 + c] = q(UV[i * 2 + c], ul[c], uh[c]); });
    geo.uq = Buffer.from(uq.buffer).toString('base64'); geo.umin = ul.map(r(6)); geo.umax = uh.map(r(6));
  }
  const big = keep.length > 65535; geo.i = b64(big ? Uint32Array : Uint16Array, tri); geo.i32 = big;
  console.log('  mesh', mi, nv, 'vertices ->', keep.length, ',', I.length / 3, 'triangles ->', tri.length / 3);
  return geo;
}
const meshNodes = [];
j.nodes.forEach((n, i) => { if (n.mesh != null && (!cfg.meshes || cfg.meshes.includes(n.mesh))) meshNodes.push(i); });
const meshes = meshNodes.map((ni) => {
  const n = j.nodes[ni], p = j.meshes[n.mesh].primitives[0], at = p.attributes, geo = {};
  if (cfg.pack && n.skin == null) return { node: ni, skin: null, mat: p.material, geo: packed(n.mesh, acc(at.POSITION), at.TEXCOORD_0 != null ? acc(at.TEXCOORD_0) : null, acc(p.indices)) };
  geo.p = b64(Float32Array, acc(at.POSITION));
  if (at.NORMAL != null) geo.n = b64(Float32Array, acc(at.NORMAL));
  if (at.TEXCOORD_0 != null) geo.uv = b64(Float32Array, acc(at.TEXCOORD_0));
  if (n.skin != null) {
    const jt = acc(at.JOINTS_0); if (jt.reduce((a, x) => a > x ? a : x, 0) > 255) throw new Error('joint index too big for a byte');
    geo.j = b64(Uint8Array, jt); geo.w = b64(Float32Array, acc(at.WEIGHTS_0));
  }
  const idx = acc(p.indices), big = idx.reduce((a, x) => a > x ? a : x, 0) > 65535;
  geo.i = b64(big ? Uint32Array : Uint16Array, idx); geo.i32 = big;
  return { node: ni, skin: n.skin != null ? n.skin : null, mat: p.material, geo };
});
const skins = (j.skins || []).map((s) => ({ joints: s.joints, ibm: b64(Float32Array, acc(s.inverseBindMatrices)) }));
const nodes = j.nodes.map((n) => {
  const o = { n: n.name || '' };
  if (n.children) o.c = n.children;
  if (n.matrix) o.m = n.matrix.map(r(7));
  if (n.translation) o.t = n.translation.map(r(6));
  if (n.rotation) o.r = n.rotation.map(r(7));
  if (n.scale) o.s = n.scale.map(r(6));
  return o;
});
const anims = !cfg.anims ? [] : (j.animations || []).filter((A) => cfg.anims === true || cfg.anims.includes(A.name)).map((A) => ({
  name: A.name, tracks: A.channels.filter((ch) => ch.target.path !== 'scale' && ch.target.path !== 'weights').map((ch) => {
    const s = A.samplers[ch.sampler]; return { node: ch.target.node, path: ch.target.path, t: acc(s.input).map(r(4)), v: acc(s.output).map(r(5)) };
  })
}));
if (process.argv.includes('--png')) {
  Object.keys(cfg.pics).forEach((ti) => {
    const im = j.images[j.textures[ti].source], bv = j.bufferViews[im.bufferView], f = cfg.pics[ti].replace('.webp', '.png');
    writeFileSync(join(dir, f), b.subarray(bin + (bv.byteOffset || 0), bin + (bv.byteOffset || 0) + bv.byteLength)); console.log('saved', f);
  });
}
/* cfg.bloom = { meshes: [...], near }: the petals of a flower are separate pieces of the mesh; pieces whose centres are closer than `near` make one
   flower. The flower with the most petals is saved whole (without cluster) as data.bloom, moved so that its centre is at 0, in the mesh's own units,
   with its node (for the size) and the direction it opens to (from the stem to the middle of the petals). */
function findBloom() {
  let best = null;
  for (const mi of cfg.bloom.meshes) {
    const pr = j.meshes[mi].primitives[0], P = acc(pr.attributes.POSITION), UV = acc(pr.attributes.TEXCOORD_0), I = acc(pr.indices), n = P.length / 3;
    const par = new Int32Array(n).map((_, i) => i), f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    for (let t = 0; t < I.length; t += 3) { par[f(I[t])] = f(I[t + 1]); par[f(I[t + 1])] = f(I[t + 2]); }
    const pieces = new Map();
    for (let i = 0; i < n; i++) { const r = f(i); let c = pieces.get(r); if (!c) pieces.set(r, c = { v: [], s: [0, 0, 0] }); c.v.push(i); for (let q = 0; q < 3; q++) c.s[q] += P[i * 3 + q]; }
    const list = [...pieces.values()].map((c) => ({ v: c.v, c: c.s.map((x) => x / c.v.length) }));
    const grp = list.map((_, i) => i), g = (x) => { while (grp[x] !== x) x = grp[x] = grp[grp[x]]; return x; };
    for (let a = 0; a < list.length; a++) for (let b2 = a + 1; b2 < list.length; b2++) if (Math.hypot(...list[a].c.map((x, q) => x - list[b2].c[q])) < cfg.bloom.near) grp[g(a)] = g(b2);
    const flowers = new Map(); list.forEach((p, i) => { const r = g(i); if (!flowers.has(r)) flowers.set(r, []); flowers.get(r).push(p); });
    for (const fl of flowers.values()) if (!best || fl.length > best.fl.length) best = { fl, mi, P, UV, I };
  }
  const { mi, P, UV, I } = best, keep = new Map(), c = [0, 0, 0];
  /* a bud next to the flower can be in the same group: move a point to where the petals are thickest (mean shift) and keep the petals near it */
  let mid = [0, 1, 2].map((q) => best.fl.reduce((a, p) => a + p.c[q], 0) / best.fl.length);
  const dist = (p) => Math.hypot(...p.c.map((x, q) => x - mid[q]));
  for (let it = 0; it < 20; it++) { const near = best.fl.filter((p) => dist(p) < 0.8); mid = [0, 1, 2].map((q) => near.reduce((a, p) => a + p.c[q], 0) / near.length); }
  const far = (p) => Math.max(...p.v.map((v) => Math.hypot(...mid.map((m, q) => best.P[v * 3 + q] - m))));
  const fl = best.fl.filter((p) => dist(p) < 1.15 && far(p) < 1.0);
  for (const p of fl) for (const v of p.v) { keep.set(v, keep.size); for (let q = 0; q < 3; q++) c[q] += P[v * 3 + q]; }
  const nv = keep.size; for (let q = 0; q < 3; q++) c[q] /= nv;
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), tri = [];
  keep.forEach((k, v) => { for (let q = 0; q < 3; q++) pos[k * 3 + q] = P[v * 3 + q] - c[q]; uv[k * 2] = UV[v * 2]; uv[k * 2 + 1] = UV[v * 2 + 1]; });
  for (let t = 0; t < I.length; t += 3) if (keep.has(I[t]) && keep.has(I[t + 1]) && keep.has(I[t + 2])) tri.push(keep.get(I[t]), keep.get(I[t + 1]), keep.get(I[t + 2]));
  const node = j.nodes.findIndex((n) => n.mesh === mi);
  console.log('  bloom: mesh', mi, fl.length, 'petals,', nv, 'vertices, centre', c.map(r(2)).join(' '));
  return { node, mat: j.meshes[mi].primitives[0].material, centre: c.map(r(5)), geo: { p: b64(Float32Array, pos), uv: b64(Float32Array, uv), i: b64(nv > 65535 ? Uint32Array : Uint16Array, tri), i32: nv > 65535 } };
}
const pics = {};
Object.keys(cfg.pics).forEach((ti) => { const f = join(dir, cfg.pics[ti]); pics['p' + ti] = existsSync(f) ? 'data:image/webp;base64,' + readFileSync(f).toString('base64') : null; });
const ex = j.asset.extras || {};
const data = { scene: j.scenes[j.scene || 0].nodes, nodes, meshes, skins, anims, materials, pics };
if (cfg.bloom) data.bloom = findBloom();
const js = '/* Lab.assets.' + cfg.key + ' – the model "' + ex.title + '" by ' + ex.author + ', ' + ex.license + ',\n' +
  '   made from ' + cfg.glb + ' by tools/make-glb-data.mjs ' + process.argv[2] + '. Do not edit by hand. Built by js/three/glb.js. */\n' +
  '(window.Lab.assets = window.Lab.assets || {}).' + cfg.key + ' = ' + JSON.stringify(data) + ';\n';
writeFileSync(join(root, cfg.out), js);
console.log(cfg.out + ' written:', (js.length / 1024).toFixed(0), 'KB;', meshes.length, 'meshes;', anims.map((a) => a.name + ' ' + a.tracks.length).join(', '));
