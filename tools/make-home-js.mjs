// Developer helper (2026-12-09): the photos on the home page cards (the four animal cards, then the four plant cards).
//   node tools/make-home-js.mjs <dump.html>   reads the JSON that tools/tach-nen-anh.html wrote (headless --dump-dom),
//                                             saves assets/the-trang-chu/expN.webp (background already removed);
//   node tools/make-home-js.mjs               (no argument) only rebuilds the JS file from those .webp files.
// It writes js/core/home-photos.js (the pictures as text), so the home page works when opened by double-click (file://).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'assets', 'the-trang-chu');
const ids = ['exp1', 'exp2', 'exp3', 'exp4', 'exp5', 'exp6', 'exp7', 'exp8'];
mkdirSync(dir, { recursive: true });

if (process.argv[2]) {
  const html = readFileSync(process.argv[2], 'utf8');
  const m = html.match(/<pre id="out">(\{[\s\S]*?)<\/pre>/);
  if (!m || m[1].startsWith('ERROR') || m[1] === 'working') throw new Error('no result in ' + process.argv[2] + ': ' + (m ? m[1].slice(0, 200) : 'no <pre id="out">'));
  const res = JSON.parse(m[1]);
  for (const id of ids) if (res[id]) writeFileSync(join(dir, id + '.webp'), Buffer.from(res[id].url.split(',')[1], 'base64'));
}

let js = '/* Lab.assets.homePhotos – the photos on the home page cards (background removed), made from\n' +
  '   assets/the-trang-chu/expN.webp by tools/make-home-js.mjs. Do not edit by hand. */\n' +
  '(window.Lab.assets = window.Lab.assets || {}).homePhotos = {\n';
js += ids.filter((id) => existsSync(join(dir, id + '.webp')))
  .map((id) => '  ' + id + ": 'data:image/webp;base64," + readFileSync(join(dir, id + '.webp')).toString('base64') + "'").join(',\n');
js += '\n};\n';
writeFileSync(join(root, 'js', 'core', 'home-photos.js'), js);
console.log('js/core/home-photos.js written:', (js.length / 1024).toFixed(0), 'KB');
