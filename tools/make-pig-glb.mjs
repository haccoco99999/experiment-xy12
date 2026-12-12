// Developer helper (2026-12-12): turns the pig model assets/thi-nghiem-8/piglet.glb into js/models/pig-data.js,
// so the page still opens by double-click (file://, no fetch). The model: "Piglet" by grs
// (https://sketchfab.com/3d-models/piglet-8343f141936f4c799ed980a3c7c3ae27), licence CC-BY-4.0.
// It is a skinned mesh (54 bones) with one walk animation, so the file keeps the node tree, the skin and the animation.
//   node tools/make-pig-glb.mjs          writes the data, with the skin pictures if assets/thi-nghiem-8/heo-con.webp, heo-nai.webp, heo-duc.webp
//                                        and heo-normal.webp exist;
//   node tools/make-pig-glb.mjs --png    also saves the model's colour and normal pictures as assets/thi-nghiem-8/piglet-color.png and piglet-normal.png
//                                        (tools/anh-heo-glb.html makes the four .webp files from them).
// The arrays (positions, normals, uv, joints, weights, indices, inverse bind matrices) are stored as base64 typed arrays to keep the file small.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'assets', 'thi-nghiem-8');
const b = readFileSync(join(dir, 'piglet.glb'));
const jlen = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jlen).toString()), bin = 20 + jlen + 8;
function acc(k) {
  const a = j.accessors[k], bv = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
  const size = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }[a.componentType], stride = bv.byteStride || n * size, off = bin + (bv.byteOffset || 0) + (a.byteOffset || 0), out = [];
  for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) {
    const p = off + i * stride + c * size;
    out.push(a.componentType === 5126 ? b.readFloatLE(p) : a.componentType === 5125 ? b.readUInt32LE(p) : a.componentType === 5123 ? b.readUInt16LE(p) : b.readUInt8(p));
  }
  return out;
}
const b64 = (Arr, v) => Buffer.from(new Arr(v).buffer).toString('base64');
const r = (d) => (v) => +v.toFixed(d);

const meshNode = j.nodes.findIndex((n) => n.mesh != null && n.skin != null), prim = j.meshes[j.nodes[meshNode].mesh].primitives[0], at = prim.attributes, skin = j.skins[j.nodes[meshNode].skin];
const nodes = j.nodes.map((n) => {
  const o = { n: n.name };
  if (n.children) o.c = n.children;
  if (n.matrix) o.m = n.matrix.map(r(6));
  if (n.translation) o.t = n.translation.map(r(5));
  if (n.rotation) o.r = n.rotation.map(r(6));
  if (n.scale) o.s = n.scale.map(r(5));
  return o;
});
const joints = acc(at.JOINTS_0);
if (Math.max(...joints) > 255) throw new Error('joint index too big for a byte');
const geo = {
  p: b64(Float32Array, acc(at.POSITION)), n: b64(Float32Array, acc(at.NORMAL)), uv: b64(Float32Array, acc(at.TEXCOORD_0)),
  j: b64(Uint8Array, joints), w: b64(Float32Array, acc(at.WEIGHTS_0)), i: b64(Uint16Array, acc(prim.indices))
};
/* the walk: rotation and translation tracks only (scale tracks would undo the age proportions set on the bones) */
const A = j.animations[0], anim = { name: A.name, tracks: [] };
for (const ch of A.channels) {
  if (ch.target.path === 'scale') continue;
  const s = A.samplers[ch.sampler];
  anim.tracks.push({ node: ch.target.node, path: ch.target.path, t: acc(s.input).map(r(4)), v: acc(s.output).map(r(5)) });
}
if (process.argv.includes('--png')) {
  const m = j.materials[prim.material];
  [['piglet-color.png', m.pbrMetallicRoughness.baseColorTexture.index], ['piglet-normal.png', m.normalTexture.index]].forEach(([f, ti]) => {
    const bv = j.bufferViews[j.images[j.textures[ti].source].bufferView];
    writeFileSync(join(dir, f), b.subarray(bin + (bv.byteOffset || 0), bin + (bv.byteOffset || 0) + bv.byteLength));
  });
}
const pic = (f) => existsSync(join(dir, f)) ? 'data:image/webp;base64,' + readFileSync(join(dir, f)).toString('base64') : null;
const data = {
  scene: j.scenes[j.scene || 0].nodes, nodes, mesh: meshNode, joints: skin.joints, ibm: b64(Float32Array, acc(skin.inverseBindMatrices)), geo, anim,
  tex: { kitten: pic('heo-con.webp'), female: pic('heo-nai.webp'), male: pic('heo-duc.webp'), normal: pic('heo-normal.webp') }
};
const js = '/* Lab.assets.pigGlb – the pig model "Piglet" by grs (sketchfab.com/sgrosjean), CC-BY-4.0,\n' +
  '   made from assets/thi-nghiem-8/piglet.glb by tools/make-pig-glb.mjs. Do not edit by hand.\n' +
  '   The glTF node tree (as in the file: the snout points to -z, up is +y, the feet stand on y = 0 in the bind pose, about 5.6 units long),\n' +
  '   one skinned mesh and its walk animation. geo and ibm are base64 typed arrays (Float32, joints Uint8, indices Uint16). */\n' +
  '(window.Lab.assets = window.Lab.assets || {}).pigGlb = ' + JSON.stringify(data) + ';\n';
writeFileSync(join(root, 'js', 'models', 'pig-data.js'), js);
console.log('js/models/pig-data.js written:', (js.length / 1024).toFixed(0), 'KB;', anim.tracks.length, 'tracks');
