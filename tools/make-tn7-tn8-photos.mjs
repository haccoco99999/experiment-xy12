// Developer helper (2026-12-12): the pictures of Experiments 7 (butterfly sperm and egg) and 8 (pig sperm).
//   Since late 2026-12-12 the two pictures of Experiment 7 come from tools/anh-tn7-moi.html (the user's picture tinh-trung-trung-buom.png).
//   node tools/make-tn7-tn8-photos.mjs <dump.html>   reads the JSON that tools/anh-tn7-tn8.html wrote (headless --dump-dom) and saves the .webp files;
//   node tools/make-tn7-tn8-photos.mjs               (no argument) only rebuilds the JS file from those .webp files.
// It writes js/content/tn7-tn8-photos.js (the pictures as text), so the page works when opened by double-click (file://).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = {
  /* the mouse digests its food (tools/anh-tn4-tieu-hoa.html, 2026-12-13) */
  exp4: { ...Object.fromEntries(['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].map((k) => [k, ['thi-nghiem-4', 'tieu-hoa-' + k + '.webp', k]])),
    /* and breathes (tools/anh-tn4-trao-doi-khi.html) */
    ...Object.fromEntries(['h1', 'h2', 'h3', 'h4'].map((k) => [k, ['thi-nghiem-4', 'trao-doi-khi-' + k + '.webp', k]])) },
  exp7: { sperm: ['thi-nghiem-7', 'tinh-trung-buom.webp', 'bflySperm'], egg: ['thi-nghiem-7', 'trung-buom.webp', 'bflyEgg'],
    /* the butterfly leaving the chrysalis (tools/anh-tn7-thoat-nhong.html, 2026-12-13) */
    ...Object.fromEntries(['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'eL', 'eR', 'eB', 'eV'].map((k) => [k, ['thi-nghiem-7', 'thoat-nhong-' + k + '.webp', k]])) },
  exp8: { sperm: ['thi-nghiem-8', 'tinh-trung-heo.webp', 'pigSperm'], egg: ['thi-nghiem-8', 'trung-heo.webp', 'pigEgg'],
    /* the growing embryo and fetus (tools/anh-tn8-phoi-thai.html, 2026-12-13): nine pictures in the order of the drawing, and the blurred tissue behind them */
    ...Object.fromEntries(['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'womb'].map((k) => [k, ['thi-nghiem-8', 'phoi-thai-' + k + '.webp', k]])) }
};
const path = (f) => join(root, 'assets', f[0], f[1]);
if (process.argv[2]) {
  const m = readFileSync(process.argv[2], 'utf8').match(/<pre id="out">(\{[\s\S]*?)<\/pre>/);
  if (!m) throw new Error('no result in ' + process.argv[2]);
  const res = JSON.parse(m[1]);
  for (const e of Object.keys(files)) for (const k of Object.keys(files[e])) if (res[files[e][k][2]]) { writeFileSync(path(files[e][k]), Buffer.from(res[files[e][k][2]].split(',')[1], 'base64')); console.log('saved', files[e][k][1]); }   // a dump may hold only some pictures (tools/anh-tn7-moi.html makes the two of Experiment 7)
}
let js = '/* Lab.assets.exp4 / exp7 / exp8 – the pictures cut from the user\'s drawings, made from assets/thi-nghiem-4, -7 and -8/*.webp\n' +
  '   by tools/make-tn7-tn8-photos.mjs. Do not edit by hand. Each sperm points its head to the right. */\n(function (A) {\n';
for (const e of Object.keys(files)) {
  js += '  A.' + e + ' = Object.assign(A.' + e + ' || {}, {\n';
  js += Object.keys(files[e]).map((k) => '    ' + k + ": 'data:image/webp;base64," + readFileSync(path(files[e][k])).toString('base64') + "'").join(',\n');
  js += '\n  });\n';
}
js += '})(window.Lab.assets = window.Lab.assets || {});\n';
writeFileSync(join(root, 'js', 'content', 'tn7-tn8-photos.js'), js);
console.log('js/content/tn7-tn8-photos.js written:', (js.length / 1024).toFixed(0), 'KB');
