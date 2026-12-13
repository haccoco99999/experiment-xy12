const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/logic/exp8.js');
const PH = L.PH;

/* helpers: the state at the START of each phase */
function placed() { const s = L.initialState(); L.applyCat(s, 'placeMale'); L.applyCat(s, 'placeFemale'); return s; }
function identify() { const s = placed(); assert.ok(L.advance(s)); return s; }
function cells() { const s = identify(); L.applyIdentify(s, 'male'); L.applyIdentify(s, 'female'); assert.ok(L.advance(s)); return s; }
function fertilize() { const s = cells(); L.observeCell(s, 'sperm'); L.observeCell(s, 'egg'); L.applyCell(s, 'sperm'); L.applyCell(s, 'egg'); assert.ok(L.advance(s)); return s; }
function zygote() { const s = fertilize(); L.applyFertilize(s); assert.ok(L.advance(s)); return s; }
function marks(s, tl) { for (let i = 0; i < L.TL[tl]; i++) L.applyMark(s, tl, i); }
function embryo() { const s = zygote(); assert.ok(L.advance(s)); return s; }
function fetus() { const s = embryo(); marks(s, 'embryo'); assert.ok(L.advance(s)); return s; }
function kitten() { const s = fetus(); marks(s, 'fetus'); assert.ok(L.advance(s)); return s; }
function growth() { const s = kitten(); assert.ok(L.applyBirth(s)); assert.ok(L.advance(s)); return s; }
function adult() { const s = growth(); marks(s, 'growth'); assert.ok(L.advance(s)); return s; }
function sort() { const s = adult(); marks(s, 'adult'); assert.ok(L.advance(s)); return s; }

test('the two pigs go on the table; a drop elsewhere sends them back with the md sentence; the start opens with both', () => {
  const s = L.initialState();
  assert.deepStrictEqual(L.decideCat(s, 'male', null), { ok: false, msg: 'maleOff' });
  assert.deepStrictEqual(L.decideCat(s, 'female', null), { ok: false, msg: 'femaleOff' });
  assert.strictEqual(L.canStart(s), false); assert.strictEqual(L.advance(s), false);
  assert.strictEqual(L.decideCat(s, 'male', 'table').action, 'placeMale'); assert.strictEqual(L.applyCat(s, 'placeMale').ready, false);
  assert.strictEqual(L.decideCat(s, 'male', 'table').ok, false);                       // already there
  assert.strictEqual(L.promptKey(s), 'placeFemaleTask'); assert.strictEqual(L.canStart(s), false);
  assert.strictEqual(L.applyCat(s, 'placeFemale').ready, true);
  assert.strictEqual(L.promptKey(s), 'startTask'); assert.strictEqual(L.canStart(s), true);
  assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.identify);
});

test('identify: a click on the wrong thing shows the md sentence, both cats open the next phase', () => {
  const s = identify();
  assert.deepStrictEqual(L.decideIdentify(s, null), { ok: false, msg: 'identifyWrong' });
  assert.strictEqual(L.decideIdentify(s, 'male').action, 'identify');
  assert.strictEqual(L.applyIdentify(s, 'male').done, false); assert.strictEqual(L.canAdvance(s), false);
  assert.strictEqual(L.decideIdentify(s, 'male').again, true);
  assert.strictEqual(L.applyIdentify(s, 'female').done, true);
  assert.deepStrictEqual(L.stepStates(s).slice(0, 2), ['done', 'active']);
  assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.cells);
});

test('sperm and egg: the right area keeps the cell, the wrong one sends it back; all four things are needed', () => {
  const s = cells();
  assert.deepStrictEqual(L.decideCell(s, 'sperm', 'female'), { ok: false, msg: 'spermWrong' });
  assert.deepStrictEqual(L.decideCell(s, 'egg', 'male'), { ok: false, msg: 'eggWrong' });
  assert.deepStrictEqual(L.decideCell(s, 'egg', null), { ok: false, msg: 'eggWrong' });
  assert.strictEqual(L.applyCell(s, 'sperm').done, false); assert.strictEqual(L.decideCell(s, 'sperm', 'male').ok, false);   // already placed
  assert.strictEqual(L.applyCell(s, 'egg').done, false);                               // placed, but never looked at
  assert.strictEqual(L.canAdvance(s), false);
  L.observeCell(s, 'sperm'); assert.strictEqual(L.canAdvance(s), false);
  assert.strictEqual(L.observeCell(s, 'sperm').again, true);
  L.observeCell(s, 'egg'); assert.strictEqual(L.canAdvance(s), true); assert.strictEqual(L.stepStates(s)[1], 'done');
  assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.fertilize);
});

test('fertilization: far shows the md sentence, near works once, a click on the egg guides; then the zygote phase', () => {
  const s = fertilize();
  assert.strictEqual(L.clickEgg(s).msg, 'eggClick');
  assert.deepStrictEqual(L.decideFertilize(s, false), { ok: false, msg: 'spermFar' });
  assert.strictEqual(L.decideFertilize(s, true).action, 'fertilize'); L.applyFertilize(s);
  assert.strictEqual(L.decideFertilize(s, true).ok, false); assert.strictEqual(L.clickEgg(s).msg, null);
  assert.strictEqual(L.stepStates(s)[2], 'done'); assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.zygote);
});

test('zygote (2026-12-09, no magnifier): it is ready as soon as fertilization happened; from here on the program runs it and the task is only to watch', () => {
  const s = zygote();
  assert.strictEqual(L.promptKey(s), 'watchTask'); assert.strictEqual(L.canAdvance(s), true);
  assert.strictEqual(L.stepStates(s)[3], 'active');                                     // HỢP TỬ is shown as the current step until the embryo starts
  assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.embryo); assert.strictEqual(L.stepStates(s)[3], 'done');
  assert.strictEqual(L.decideLens, undefined); assert.strictEqual(L.applyZygoteClick, undefined); assert.strictEqual(L.decideKitten, undefined);
});

test('timeline: a mark opens after the one before it was seen; a locked mark gives the md sentence', () => {
  const s = embryo();
  assert.deepStrictEqual(L.markStates(s, 'embryo'), ['open', 'locked', 'locked', 'locked', 'locked']);
  assert.deepStrictEqual(L.decideMark(s, 'embryo', 2), { ok: false, msg: 'markLocked' });
  assert.strictEqual(L.decideMark(s, 'embryo', 0).ok, true); L.applyMark(s, 'embryo', 0);
  assert.deepStrictEqual(L.markStates(s, 'embryo'), ['done', 'open', 'locked', 'locked', 'locked']); assert.strictEqual(L.maxOpenMark(s, 'embryo'), 1);
  assert.deepStrictEqual(L.decideMark(s, 'embryo', 3), { ok: false, msg: 'markLocked' });
  assert.strictEqual(L.decideMark(s, 'embryo', 1).again, false); L.applyMark(s, 'embryo', 1);
  assert.strictEqual(L.decideMark(s, 'embryo', 0).again, true);                        // seen marks can be visited again
  assert.strictEqual(L.decideMark(s, 'fetus', 0).ok, false);                           // that timeline belongs to another phase
  assert.strictEqual(L.applyMark(s, 'embryo', 2).done, false);
  for (let i = 3; i < L.TL.embryo - 1; i++) assert.strictEqual(L.applyMark(s, 'embryo', i).done, false);
  assert.strictEqual(L.applyMark(s, 'embryo', L.TL.embryo - 1).done, true);
});

test('embryo and fetus: the phase ends when all its marks have been visited (no glass any more)', () => {
  const s = embryo();
  assert.strictEqual(L.promptKey(s), 'watchTask'); assert.strictEqual(L.canAdvance(s), false);
  marks(s, 'embryo'); assert.strictEqual(L.stepStates(s)[4], 'done'); assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.fetus);
  assert.strictEqual(L.canAdvance(s), false); marks(s, 'fetus'); assert.strictEqual(L.stepStates(s)[5], 'done');
  assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.kitten);
});

test('birth: the piglet phase ends when the birth has been shown; the birth counts once and only in its phase', () => {
  const e = embryo(); assert.strictEqual(L.applyBirth(e), false); assert.strictEqual(e.born, false);
  const s = kitten();
  assert.strictEqual(L.canAdvance(s), false); assert.strictEqual(L.promptKey(s), 'watchTask');
  assert.strictEqual(L.applyBirth(s), true); assert.strictEqual(L.applyBirth(s), false);
  assert.strictEqual(L.stepStates(s)[6], 'done'); assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.growth);
});

test('growth: four marks complete the single-piglet phase and open the adult timeline', () => {
  const s = growth();
  marks(s, 'growth');
  assert.strictEqual(L.stepStates(s)[7], 'done'); assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.adult);
  marks(s, 'adult'); assert.strictEqual(L.stepStates(s)[8], 'done'); assert.strictEqual(L.advance(s), true); assert.strictEqual(s.phase, PH.sort);
});

test('sorting: the card in its own slot stays, any other place sends it back; eight right cards finish', () => {
  const s = sort();
  assert.strictEqual(L.promptKey(s), 'sortTask'); assert.strictEqual(L.sorting(s), true);
  assert.deepStrictEqual(L.decideSort(s, 3, 5), { ok: false, msg: 'sortWrong' }); assert.deepStrictEqual(L.decideSort(s, 3, null), { ok: false, msg: 'sortWrong' });
  for (let i = 0; i < 7; i++) { assert.strictEqual(L.decideSort(s, i, i).action, 'sort'); assert.strictEqual(L.applySort(s, i).done, false); }
  assert.strictEqual(L.decideSort(s, 0, 0).ok, false);                                 // already placed
  assert.strictEqual(L.applySort(s, 7).done, true); assert.strictEqual(s.complete, true); assert.strictEqual(s.phase, PH.done);
  assert.deepStrictEqual(L.stepStates(s), Array(9).fill('done')); assert.strictEqual(L.promptKey(s), null);
});

test('nothing opens too early: a step is locked until the one before it is done', () => {
  const s = L.initialState();
  assert.deepStrictEqual(L.stepStates(s), ['active', 'locked', 'locked', 'locked', 'locked', 'locked', 'locked', 'locked', 'locked']);
  assert.strictEqual(L.decideIdentify(s, 'male').ok, false); assert.strictEqual(L.decideCell(s, 'sperm', 'male').ok, false);
  assert.strictEqual(L.decideFertilize(s, true).ok, false); assert.strictEqual(L.decideMark(s, 'embryo', 0).ok, false);
  assert.strictEqual(L.decideSort(s, 0, 0).ok, false);
  assert.strictEqual(L.advance(s), false); assert.strictEqual(s.phase, PH.place);
});

test('the texts have every sentence the logic can ask for, and the right number of marks, cards and steps', () => {
  global.window = global; global.Lab = { content: {} };
  delete require.cache[require.resolve('../js/content/exp8.vi.js')];
  require('../js/content/exp8.vi.js');
  const C = global.Lab.content.exp8;
  const merge = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) ? merge(a[k], b[k]) : b[k]; return o; };
  const MD = merge(C.md, C.user), has = (k) => typeof MD.msg[k] === 'string' || typeof C.app[k] === 'string';
  ['maleOff', 'femaleOff', 'identifyWrong', 'spermWrong', 'eggWrong', 'spermFar', 'eggClick', 'markLocked', 'sortWrong', 'watchTask']
    .forEach((k) => assert.ok(has(k), 'missing text: ' + k));
  const states = [L.initialState(), placed(), identify(), cells(), fertilize(), zygote(), embryo(), fetus(), kitten(), growth(), adult(), sort()];
  states.forEach((s, i) => { const k = L.promptKey(s); if (k) assert.ok(has(k), 'state ' + i + ' asks for a missing text: ' + k); assert.strictEqual(L.stepStates(s).length, MD.steps.length); });
  Object.keys(L.TL).forEach((tl) => { assert.strictEqual(MD.marks[tl].length, L.TL[tl], tl + ' labels'); assert.strictEqual(MD.markInfo[tl].length, L.TL[tl], tl + ' texts'); });
  assert.strictEqual(MD.sort.cards.length, L.CARDS); assert.strictEqual(MD.sort.cards.length, MD.steps.length - 1);
  assert.strictEqual(MD.stageTitles.length, 9);
});

test('the pig scenario uses the requested pregnancy, newborn, growth, and maturity milestones', () => {
  global.window = global; global.Lab = { content: {} };
  delete require.cache[require.resolve('../js/content/exp8.vi.js')];
  require('../js/content/exp8.vi.js');
  const C = global.Lab.content.exp8;
  const merge = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) ? merge(a[k], b[k]) : b[k]; return o; };
  const MD = merge(C.md, C.user), all = JSON.stringify([MD, C.app]);
  assert.ok(!/mèo/i.test(all), 'a text still says mèo: ' + (all.match(/.{30}mèo.{30}/i) || [''])[0]);
  assert.ok(/HEO/.test(MD.title));
  assert.strictEqual(MD.steps.length, 9); assert.strictEqual(MD.stageTitles.length, 9); assert.strictEqual(MD.sort.cards.length, L.CARDS);
  Object.keys(L.TL).forEach((tl) => { assert.strictEqual(MD.marks[tl].length, L.TL[tl], tl + ' labels'); assert.strictEqual(MD.markInfo[tl].length, L.TL[tl], tl + ' texts'); });
  assert.deepStrictEqual(MD.marks.embryo, ['Ngày 2–4', 'Ngày 5–7', 'Ngày 12–14', 'Ngày 18–21', 'Tuần 4–5']);
  assert.deepStrictEqual(MD.marks.fetus, ['Tuần 8–10', 'Khoảng 3 tháng', 'Tuần 12–16']);
  assert.ok(MD.newborn.includes('mắt đã mở'), 'a piglet is born with open eyes');
  ['embryo', 'fetus'].forEach((tl) => MD.markInfo[tl].forEach((m) => assert.ok(m.name, 'every picture of the drawing has its name')));
  assert.ok(MD.finish.conclusion.includes('114 ngày'));
  assert.ok(MD.right.maleId.includes('tinh trùng'));
  assert.ok(MD.right.femaleId.includes('trứng'));
  assert.strictEqual(MD.right.fertilized, 'Thụ tinh đã xảy ra.');
  assert.ok(MD.right.kittenBorn.includes('114'));
  assert.ok(MD.markInfo.growth[1].msg.includes('hai tuần'));
  assert.ok(MD.markInfo.adult[1].msg.includes('sáu tháng'));
  assert.ok(MD.markInfo.adult[2].msg.includes('một năm'));
});
