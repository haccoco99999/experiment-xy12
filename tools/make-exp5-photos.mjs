// Developer helper (2026-12-12): the two pictures of Experiment 5 (the real tomato flower and the bee).
//   node tools/make-exp5-photos.mjs <dump.html>   reads the JSON that tools/anh-tn5.html wrote (headless --dump-dom) and saves
//                                                 assets/thi-nghiem-5/hoa-ca-chua-that.webp and ong.webp;
//   node tools/make-exp5-photos.mjs               (no argument) only rebuilds the JS file from those .webp files.
// It writes js/content/exp5-photos.js (the pictures as text), so the page works when opened by double-click (file://).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'assets', 'thi-nghiem-5');
const files = { flower: 'hoa-ca-chua-that.webp', bee: 'ong.webp', plant: 'cay-hoa-ca-chua.webp' };   // plant: the opening picture (tools/anh-tn5-mo-dau.html)
if (process.argv[2]) {
  const m = readFileSync(process.argv[2], 'utf8').match(/<pre id="out">(\{[\s\S]*?)<\/pre>/);
  if (!m) throw new Error('no result in ' + process.argv[2]);
  const res = JSON.parse(m[1]);
  for (const k of Object.keys(files)) if (res[k]) { writeFileSync(join(dir, files[k]), Buffer.from(res[k].split(',')[1], 'base64')); console.log('saved', files[k]); }   // a dump may hold only some pictures
}
let js = '/* Lab.assets.exp5 – the photo of a real tomato flower and the bee of Experiment 5, made from assets/thi-nghiem-5/*.webp\n' +
  '   by tools/make-exp5-photos.mjs. Do not edit by hand. */\n(window.Lab.assets = window.Lab.assets || {}).exp5 = {\n';
js += Object.keys(files).map((k) => '  ' + k + ": 'data:image/webp;base64," + readFileSync(join(dir, files[k])).toString('base64') + "'").join(',\n');
js += '\n};\n';
writeFileSync(join(root, 'js', 'content', 'exp5-photos.js'), js);
console.log('js/content/exp5-photos.js written:', (js.length / 1024).toFixed(0), 'KB');
