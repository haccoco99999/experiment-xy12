/* Experiment 7, part "nhộng": the magnifier on the pupa (md 21–22, optional since 2026-11-15) and the button "TUA NHANH THỜI GIAN VŨ HÓA", which runs day 18 → 28:
   the case slowly turns dark, splits open, and the new butterfly crawls out with its wings folded together, lets them grow, dries them and flies to the flower
   to drink nectar (27–29, scenario file 2.10). Then the sorting starts (exp7-finale.js).
   Since 2026-12-09 (the user's request) there is no 3D cut and nothing shows through the case: the pupa stays whole on the branch until it splits.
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

  /* ---------------- emergence: day 18 → 28 (md 27–29) ---------------- */
  async function emerge() {
    if (!L.startMetamorphosis(state)) return;
    X.closeLens(); Lab.audio.play('click'); X.busy++; X.refresh(); X.shot(pupaShot(2.2), 900);
    var pu = X.pupa, hang = pu.group.position.clone();
    X.toast(MD.right.emerging, { type: 'info', ms: 6500 });
    await Lab.tween.value(4.2, function (k) { pu.setLook(k); }, { ease: 'inOutSine' }).promise;                      // the case slowly turns dark
    await X.wait(0.6); X.day(28);
    /* 1. the case splits along the front */
    var stepTag = X.tag(APP.emergeCrack, function () { return hang.clone().add(V(0, 0.25, 0.3)); }, 'part');
    await Lab.tween.value(1.6, function (k) { pu.setCrack(k); pu.group.rotation.z = Math.sin(k * 40) * 0.03 * k; }, { ease: Lab.tween.ease.linear }).promise;
    pu.group.rotation.z = 0; pu.setEmpty(true); Lab.audio.play('pop');
    /* 2. the butterfly pushes out of the split, head first, its wings small, wet and folded; it climbs onto the side of the empty case and holds on.
       It is smaller than its parents (2026-12-09) and has green wings, a colour of its own (2026-12-12, the user's request). */
    var CLOSED = 1.6;
    var b = X.newButterfly('male', { scale: X.YOUNG, look: 'young' }), g = b.group, inside = V(hang.x, hang.y - 0.4, hang.z), out = V(hang.x + 0.02, hang.y - 0.74, hang.z + 0.04), spot = V(hang.x + 0.13, hang.y - 0.6, hang.z + 0.14);
    g.rotation.set(0, Math.PI / 2 + 0.75, Math.PI / 2); g.position.copy(inside); b.mode = 'hold'; b.hold = CLOSED; b.setWingSize(0.2); g.scale.setScalar(X.YOUNG * 0.73);
    stepTag.el.textContent = APP.emergeOut;
    await Lab.tween.value(2.6, function (k) { g.position.lerpVectors(inside, out, k); g.scale.setScalar(X.YOUNG * (0.73 + 0.27 * k)); b.setWingSize(0.2 + 0.08 * k); g.rotation.x = 0.12 * Math.sin(k * 18) * (1 - k); }, { ease: 'inOutSine' }).promise;
    g.rotation.x = 0;
    await Lab.tween.to(g.position, { x: spot.x, y: spot.y, z: spot.z }, 1.4, { ease: 'inOutCubic' }).promise;   // its legs now hold the side of the empty case
    /* 3. it pumps its wings full: they grow to full size, still folded together over its back */
    stepTag.el.textContent = APP.emergeWings;
    await Lab.tween.value(3.8, function (k) { b.setWingSize(0.28 + 0.72 * k); b.hold = CLOSED; }, { ease: 'inOutQuad' }).promise;
    /* 4. it dries them: two slow, small openings and closings, both wings alike */
    stepTag.el.textContent = APP.emergeDry;
    await Lab.tween.value(3.2, function (k) { b.hold = CLOSED - 0.3 * Math.abs(Math.sin(k * Math.PI * 2)); }, { ease: Lab.tween.ease.linear }).promise;
    b.hold = CLOSED; stepTag.remove();
    X.tag(MD.labels.adult, function () { return g.position.clone().add(V(0, 0.6, 0.2)); }, 'part', 6000);
    X.toast(MD.right.adult, { type: 'ok', ms: 8000 }); Lab.audio.play('step'); Lab.fx.sparkles(X.scene, g.position.clone(), 0xffe066, 14);
    await X.wait(2.2);
    L.applyAdult(state); b.mode = 'fly';
    var fl = X.spot.flower, sip = fl.clone().add(V(0.05, 0.1 + Mo.BUTTERFLY_FEET * X.YOUNG, 0.1));                                                                                       // it flies to the flower and drinks nectar (scenario file 2.10)
    X.shot({ cx: 0.2, cy: 2.6, cz: X.PZ + 0.2, w: 5.4, h: 3.4, pitch: 0.2, fov: 34 }, 1400);
    await X.fly(b, [g.position.clone(), g.position.clone().add(V(-1.0, 0.7, 0.8)), sip.clone().add(V(0.6, 0.6, 0.5)), sip], 3.4, 'perch');
    g.rotation.set(0, 0.4, 0); b.mode = 'tremble';
    X.tag(APP.nectar, function () { return fl.clone().add(V(0, 0.95, 0.3)); }, 'part', 4200); X.toast(APP.nectar, { type: 'info', ms: 4600 });
    await X.wait(3.0); b.mode = 'perch'; X.busy--; X.refresh(); if (X.startSort) X.startSort();
  }
});
