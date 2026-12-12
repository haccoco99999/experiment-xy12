// Developer helper (2026-12-12): turns the butterfly model assets/thi-nghiem-7/butterfly.glb into js/models/butterfly-data.js,
// so the page still opens by double-click (file://, no fetch). The model: "Butterfly" by Tyler Lazzareschi
// (https://sketchfab.com/3d-models/butterfly-49d5ad3857b24f10a8bfc428b4670a33), licence CC-BY-4.0.
//   node tools/make-butterfly-glb.mjs              writes the geometry, and the wing pictures if assets/thi-nghiem-7/buom-xanh.webp, buom-cam.webp and buom-la.webp exist;
//   node tools/make-butterfly-glb.mjs --png        also saves the model's colour picture as assets/thi-nghiem-7/butterfly-color.png
//                                                  (tools/anh-buom-glb.html makes the three .webp files from it: blue as it is, an orange and a green copy).
// The node transforms of this file come to a plain 0.01 scale (checked 2026-12-12), so the vertices are only scaled.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'assets', 'thi-nghiem-7');
const b = readFileSync(join(dir, 'butterfly.glb'));
const jlen = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jlen).toString()), bin = 20 + jlen + 8;
function acc(k) {
  const a = j.accessors[k], bv = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const size = a.componentType === 5123 ? 2 : 4, stride = bv.byteStride || n * size, off = bin + (bv.byteOffset || 0) + (a.byteOffset || 0), out = [];
  for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) {
    const p = off + i * stride + c * size;
    out.push(a.componentType === 5126 ? b.readFloatLE(p) : a.componentType === 5125 ? b.readUInt32LE(p) : b.readUInt16LE(p));
  }
  return out;
}
const r = (d) => (v) => +v.toFixed(d);
const parts = {};
for (const m of j.meshes) {
  const p = m.primitives[0], key = m.name.startsWith('wing_01') ? 'wing1' : m.name.startsWith('wing_02') ? 'wing2' : 'body';
  parts[key] = { p: acc(p.attributes.POSITION).map((v) => v * 0.01).map(r(4)), n: acc(p.attributes.NORMAL).map(r(3)), uv: acc(p.attributes.TEXCOORD_0).map(r(4)), i: acc(p.indices) };
}
if (process.argv.includes('--png')) {
  const im = j.images[j.textures[j.materials[0].pbrMetallicRoughness.baseColorTexture.index].source], bv = j.bufferViews[im.bufferView];
  writeFileSync(join(dir, 'butterfly-color.png'), b.subarray(bin + (bv.byteOffset || 0), bin + (bv.byteOffset || 0) + bv.byteLength));
}
const pic = (f) => existsSync(join(dir, f)) ? 'data:image/webp;base64,' + readFileSync(join(dir, f)).toString('base64') : null;
let js = '/* Lab.assets.butterflyGlb – the butterfly model "Butterfly" by Tyler Lazzareschi (sketchfab.com/tylerlazzareschi), CC-BY-4.0,\n' +
  '   made from assets/thi-nghiem-7/butterfly.glb by tools/make-butterfly-glb.mjs. Do not edit by hand.\n' +
  '   Model units (as in the file): the butterfly lies flat, wings spread in the x–y plane; wing1 is at +x, wing2 at −x, body along y. */\n' +
  '(window.Lab.assets = window.Lab.assets || {}).butterflyGlb = ' + JSON.stringify({ parts, blue: pic('buom-xanh.webp'), orange: pic('buom-cam.webp'), green: pic('buom-la.webp') }) + ';\n';
writeFileSync(join(root, 'js', 'models', 'butterfly-data.js'), js);
console.log('js/models/butterfly-data.js written:', (js.length / 1024).toFixed(0), 'KB');
