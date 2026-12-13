/* Experiment 8: the zygote (day 1) divides, becomes an embryo (day 2 to week 5), then a fetus (week 8 to 16). It runs by itself (the user's request of 2026-12-09).
   Since 2026-12-13 the pictures, the names and the day marks come from the user's drawing, and the pictures move (js/models/growth.js): one model, X.grow.model(),
   shows all nine pictures, and every mark of the two timelines is the next picture. Then the birth starts (exp8-born.js). */
(Lab.exp8mods = Lab.exp8mods || []).push(function (X) {
  'use strict';
  var MD = X.MD, UI = X.UI, V = X.V, Mo = X.Mo, PH = X.PH;
  var CENTER = V(0, 1.5, 0), FIRST = { embryo: 1, fetus: 6 }, pics = null, womb = null;
  X.ticks.push(function (dt, time) { if (pics) pics.update(time); });
  /* the name, the day and one sentence stay on the left (UI.placeText) until the next picture */
  function label(name, day, msg) { UI.caption(name, { ms: 0, cls: 'day', sub: day, note: msg }); }
  function arrive(tl, i) {
    var m = MD.markInfo[tl][i], day = MD.marks[tl][i];
    label(m.name, day, m.msg);
  }
  function run(tl) {                                                  // from the picture shown now, through every mark of this timeline
    return X.tlRun(tl, { t0: -1, apply: function (t) { pics.setT(FIRST[tl] + t); }, arrive: function (i) { arrive(tl, i); } }, 3.4);
  }
  X.grow = {
    model: function () { return pics; },
    /* phase 4: the picture of the zygote comes up over the egg, and the pink tissue behind it */
    begin: function (egg) {
      X.shot('close', 1000); womb = Mo.womb(); womb.position.set(0, 1.5, -9); X.scene.add(womb);
      pics = Mo.growth(); pics.group.position.copy(CENTER); pics.setShow(0); X.scene.add(pics.group);
      var s0 = egg.group.scale.x, w = womb;
      X.wait(0.7).then(function () {
        return X.tween(1.2, function (k) { pics.setShow(k); w.material.opacity = k; egg.setGlow(1 - k); egg.group.scale.setScalar(s0 + (0.8 - s0) * k); });
      }).then(function () { egg.group.visible = false; if (pics) label(MD.steps[3], MD.zygoteDay, MD.right.zygote); });
    },
    end: function () { [pics && pics.group, womb].forEach(function (o) { if (o) X.dispose(o); }); pics = womb = null; }
  };

  /* ---------------- phase 5: zygote → embryo (md 15), phase 6: embryo → fetus, up to near birth (md 16) ---------------- */
  X.enter[PH.embryo] = function () { run('embryo').then(function () { X.autoNext(0.4); }); };
  X.enter[PH.fetus] = function () {
    run('fetus').then(function () { X.autoNext(0.6); });
  };
  X.disposers.push(function () { UI.clearCaption(); pics = null; });
});
