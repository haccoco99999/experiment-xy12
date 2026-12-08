// Developer helper: turns the garden photo assets/nen-vuon.jpg into js/three/bg-garden.js (the photo as text),
// because browsers do not let a page opened by double-click (file://) load image files into the 3D view.
// To change the backdrop: replace assets/nen-vuon.jpg (a landscape JPEG about 2048 px wide), then run
//   node tools/make-bg-js.mjs
// It also embeds the table wood (assets/ban-mat.jpg, ban-canh.jpg, ban-vien.jpg, ban-chan.jpg, cut from
// assets/ban-thi-nghiem.png by tools/cat-anh-ban.ps1) into js/three/bg-table.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const b64 = readFileSync(join(root, 'assets', 'nen-vuon.jpg')).toString('base64');
const js = '/* Lab.assets.gardenBg – the garden backdrop photo, made from assets/nen-vuon.jpg by tools/make-bg-js.mjs. Do not edit by hand. */\n' +
  '(window.Lab.assets = window.Lab.assets || {}).gardenBg = \'data:image/jpeg;base64,' + b64 + '\';\n';
writeFileSync(join(root, 'js', 'three', 'bg-garden.js'), js);
console.log('js/three/bg-garden.js written:', (js.length / 1024).toFixed(0), 'KB');

const pieces = { top: 'ban-mat.jpg', edge: 'ban-canh.jpg', apron: 'ban-vien.jpg', leg: 'ban-chan.jpg' };
let tjs = '/* Lab.assets.tableWood – wood photos of the lab table, made from assets/ban-*.jpg by tools/make-bg-js.mjs. Do not edit by hand. */\n' +
  '(window.Lab.assets = window.Lab.assets || {}).tableWood = {\n';
tjs += Object.entries(pieces).map(([k, f]) => '  ' + k + ": 'data:image/jpeg;base64," + readFileSync(join(root, 'assets', f)).toString('base64') + "'").join(',\n');
tjs += '\n};\n';
writeFileSync(join(root, 'js', 'three', 'bg-table.js'), tjs);
console.log('js/three/bg-table.js written:', (tjs.length / 1024).toFixed(0), 'KB');
