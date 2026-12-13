/* Experiment 7, part "nhộng": the magnifier on the pupa (md 21–22, optional since 2026-11-15) and the button "TUA NHANH THỜI GIAN VŨ HÓA", which runs day 18 → 28:
   the case turns clear, splits open, the new butterfly pushes itself out, hangs with small soft wings, pumps fluid into the wing veins, dries the wings and flies
   to the flower to drink nectar (27–29, scenario file 2.10). Then the sorting starts (exp7-finale.js).
   Since 2026-12-13 the steps and the pictures come from the user's picture assets/thi-nghiem-7/thoat-nhong.png (js/models/emergence.js).
   There is no 3D cut (2026-12-09, the user's request).
   The logic's cut step is marked done when the pupa forms (exp7-larva.js), so the button comes right after it. */
(Lab.exp7mods = Lab.exp7mods || []).push(function (X) {
  'use strict';
  var T = X.T, L = X.L, MD = X.MD, APP = X.APP, UI = X.UI, state = X.state, V = X.V, Mo = X.Mo;
  X.PUPA = 0.7;                                                      // the chrysalis is drawn at 0.7 of the model size, to fit the smaller caterpillar

  function pupaShot(w) { var p = X.pupa.group.position; return { cx: p.x, cy: p.y - 0.45, cz: p.z, w: w, h: w * 0.72, pitch: 0.1, fov: 34 }; }
  X.targets.pupa = function () { if (!X.pupa) return null; var p = X.pupa.group.position; return new T.Box3(V(p.x - 0.5, p.y - 1.2, p.z - 0.5), V(p.x + 0.5, p.y + 0.2, p.z + 0.5)); };

  /* ---------------- the magnifier on the pupa ---------------- */
  X.lensHooks.pupa = function (action) {
    if (action !== 'lensPupa') return;
    X.shot(pupaShot(2.4), 1000); Lab.fx.sparkles(X.scene, X.pupaPoint(), 0xc8f08a, 10);
    L.arriveDay(state, 18); X.day(18); Lab.audio.play('ok'); X.toast(MD.right.pupaStill, { type: 'info', ms: 6500 });
  };

  /* ---------------- the button ---------------- */
  X.panelHooks.push(function (stack) {
    if (state.cutaway && !state.metamorphosis) stack.appendChild(X.button(MD.buttons.emerge, 'btn-orange', emerge, !L.canMetamorph(state)));
  });

  /* ---------------- emergence: day 18 → 28 (md 27–29), the steps of the user's picture (2026-12-13; js/models/emergence.js) ---------------- */
  var live = [];                                                     // the moving helpers of the emergence
  X.ticks.push(function (dt, time) { if (X.pupa) X.pupa.update(time); live.forEach(function (o) { o.update(time); }); });
  X.disposers.push(function () { live = []; UI.clearCaption(); });
  function say(step) { var t = APP.emerge[step]; UI.caption(t[0], { ms: 0, cls: 'day', sub: t[1], note: t[2] }); }
  function run(secs, fn, ease) { return Lab.tween.value(secs, fn, { ease: ease || 'inOutSine' }).promise; }
  function add(o, at) { o.group.position.copy(at); X.scene.add(o.group); live.push(o); return o; }
  function drop(o) { live.splice(live.indexOf(o), 1); X.dispose(o.group); }

  async function emerge() {
    if (!L.startMetamorphosis(state)) return;
    Mo.emergenceReady(); X.closeLens(); Lab.audio.play('click'); X.busy++; X.refresh(); X.shot(pupaShot(1.5), 1200);
    var pu = X.pupa, hang = pu.group.position.clone(), line = Lab.tween.ease.linear;
    X.toast(MD.right.emerging, { type: 'info', ms: 5000 });
    /* 1. the case turns clear and dark: the wings show through */
    await run(1.0, function (k) { pu.wriggle = 0.25 * k; });
    L.arriveDay(state, 28); X.refresh(); say('clear'); await run(4.2, pu.setLook); await X.wait(1.2);
    /* 2. the butterfly inside wriggles, the case splits */
    say('crack'); await run(2.4, function (k) { pu.wriggle = 0.25 + 0.75 * k; pu.setCrack((k - 0.35) / 0.65); }, line); Lab.audio.play('pop');
    /* 3. it pushes its head, its legs and then its wings out, with rests, and climbs out of the case */
    await run(1.6, function (k) { pu.setOut(0.45 * k); }); say('out'); await X.wait(0.7);
    await run(1.4, function (k) { pu.setOut(0.45 + 0.3 * k); }); await X.wait(0.5);
    await run(1.5, function (k) { pu.setOut(0.75 + 0.25 * k); }); await X.wait(0.9);
    await run(2.4, function (k) { pu.setFree(k); pu.wriggle = 1 - 0.6 * k; }); await X.wait(1.3);
    /* 4. it hangs by its legs, the wings small, soft and crumpled */
    say('soft'); await run(1.8, function (k) { pu.setSoft(k); pu.wriggle = 0.4 * (1 - k); }); await X.wait(2.0);
    /* 5. fluid is pumped into the veins: the close look opens beside it while the wings grow */
    say('pump'); var lens = add(Mo.veinLens(), hang.clone().add(V(-0.6, -0.5, 0.12))), wingAt = pu.world(V(0.2, -0.75, 0)).sub(lens.group.position); lens.link(wingAt);
    await run(0.8, function (k) { lens.setShow(k); pu.pump = k; });
    await run(7.0, function (k) { pu.setFill(k); }); await X.wait(0.8);
    await run(0.7, function (k) { lens.setShow(1 - k); pu.pump = 1 - k; }); drop(lens);
    /* 6. it opens the wings and dries them. From here on it is the open butterfly, its head where the head was */
    say('dry'); pu.gone = true; var b = X.youngButterfly(), g = b.group, head = pu.world(pu.HEAD), wind = add(Mo.breeze(), V(0, 0, 0));
    g.rotation.set(0, Math.PI / 2, Math.PI / 2); g.position.set(head.x, head.y - b.HEAD * X.PUPA, hang.z + 0.1); wind.group.position.copy(g.position); b.mode = 'hold'; b.hold = 1.35; b.setShow(0);
    await run(1.5, function (k) { b.setShow(Math.min(1, k * 2)); pu.setHang(1 - Math.min(1, Math.max(0, (k - 0.12) / 0.38))); b.hold = 1.35 - 1.1 * k; wind.k = k; }); pu.setGone();
    await run(5.4, function (k) { b.hold = 0.25 + 0.42 * (1 - Math.cos(k * Math.PI * 6)) / 2; }, line);                     // three slow closings and openings
    await run(0.6, function (k) { wind.k = 1 - k; b.hold = 0.25 - 0.15 * k; }); drop(wind);
    UI.caption(MD.labels.adult, { ms: 0, cls: 'day', note: MD.right.adult }); Lab.audio.play('step'); Lab.fx.sparkles(X.scene, g.position.clone(), 0xffe066, 14);
    await X.wait(2.4);
    /* 7. it flies to the flower and drinks nectar (scenario file 2.10) */
    L.applyAdult(state); b.mode = 'fly';
    var fl = X.spot.flower, sip = fl.clone().add(V(0.05, 0.1 + b.FEET * X.PUPA, 0.1));
    X.shot({ cx: 0.2, cy: 2.6, cz: X.PZ + 0.2, w: 5.4, h: 3.4, pitch: 0.2, fov: 34 }, 1400);
    await Lab.tween.to(g.rotation, { z: 0.3, y: Math.PI * 0.75 }, 0.7, { ease: 'inOutSine' }).promise;                    // it lets go and levels out
    await X.fly(b, [g.position.clone(), g.position.clone().add(V(-1.0, 0.7, 0.8)), sip.clone().add(V(0.6, 0.6, 0.5)), sip], 3.4, 'perch');
    g.rotation.set(0.35, 0.4, 0.2); b.mode = 'tremble'; UI.clearCaption();
    X.tag(APP.nectar, function () { return fl.clone().add(V(0, 0.95, 0.3)); }, 'part', 4200); X.toast(APP.nectar, { type: 'info', ms: 4600 });
    await X.wait(3.0); b.mode = 'perch'; X.busy--; X.refresh(); if (X.startSort) X.startSort();
  }
});
