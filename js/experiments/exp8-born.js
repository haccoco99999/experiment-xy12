/* Experiment 8, outside the mother (md sections XVII–XXI): a newborn piglet appears (md 17), then the time runs by itself (2026-12-09, the user's request:
   no click, no magnifier, no comparing): the same piglet grows little by little through the growth marks (19) and the adult marks (21) into a grown pig. */
(Lab.exp8mods = Lab.exp8mods || []).push(function (X) {
  'use strict';
  var T = X.T, L = X.L, MD = X.MD, UI = X.UI, state = X.state, V = X.V, Mo = X.Mo, PH = X.PH;
  var AGES = { growth: [0.25, 0.5, 1, 2], adult: [2, 6, 12] }, BASE = V(-0.4, 0, 1.15);
  var kit = null, kitTag = null, markTag = null, standing = false, wander = { speed: 0 };
  function ageOf(key, t) {
    var A = AGES[key]; if (t <= 0) return key === 'growth' ? Math.max(0, A[0] + t * 0.3) : A[0]; if (t >= A.length - 1) return A[A.length - 1];
    var i = Math.floor(t); return A[i] + (A[i + 1] - A[i]) * (t - i);
  }
  X.ticks.push(function (dt, time) {
    if (kit && kit.group.visible) {
      var roam = wander.speed > 0 && standing && (state.phase === PH.growth || state.phase === PH.adult);
      if (kit.walk) kit.walk(roam, 0.6 + 0.4 * wander.speed);       // the pig model walks while it wanders (2026-12-12)
      kit.update(time);
      if (roam) { kit.group.position.x = BASE.x + Math.sin(time * 0.5 * wander.speed) * 0.9; kit.group.rotation.y = -1.0 + Math.cos(time * 0.5 * wander.speed) * 0.5; }
    }
  });

  /* ---------------- phase 7: the birth (md 17): the camera leaves the inside, the garden appears ---------------- */
  X.enter[PH.kitten] = function () {
    X.busy++; X.shot({ cx: 0, cy: 1.5, cz: 0, w: 16, h: 9, pitch: 0.05, fov: 34 }, 2800);
    X.wait(1.3).then(function () {
      return X.fade(function () {
        [X.fetus && X.fetus.group, X.embryo && X.embryo.group, X.zygote() && X.zygote().group].forEach(function (o) { if (o) X.dispose(o); });
        X.setSet('garden'); X.shot('yard', 0);
        kit = Mo.pig({ sex: 'kitten', age: 0, pose: 'lie' }); kit.group.position.copy(BASE); kit.group.rotation.y = -1.0; 
        kit.group.scale.setScalar(0.001); X.scene.add(kit.group);
      });
    }).then(function () {
      Lab.audio.play('pop'); Lab.fx.sparkles(X.scene, BASE.clone().add(V(0, 0.4, 0)), 0xffe066, 12);
      return X.tween(1.0, function (k) { kit.group.scale.setScalar(Math.max(0.001, k)); }, 'outCubic');
    }).then(function () {
      X.busy--; L.applyBirth(state); Lab.audio.play('ok');
      kitTag = X.tag(MD.labels.kittenNew, function () { return kit.group.position.clone().add(V(0, 1.0, 0)); }, 'place');
      X.toast(MD.right.kittenBorn, { type: 'info', ms: 6000 }); X.setInfo({ title: MD.labels.kittenNew, msg: MD.right.kittenBorn, lines: MD.newborn });
      X.autoNext(5.0);                                                 // a moment to look at the newborn, then the time runs on
    });
  };
  function kitCenter() { return kit.group.position.clone().add(V(0, 0.25 + 0.5 * Math.min(1, kit.age / 6), 0)); }

  /* ---------------- phase 8: the same piglet grows (md 19) ---------------- */
  X.enter[PH.growth] = function () {
    if (kitTag) { kitTag.remove(); kitTag = null; } X.shot('yard', 1000);
    X.tlRun('growth', {
      t0: -0.8,
      apply: function (t) { kit.setAge(ageOf('growth', t)); if (t >= 0.5 && !standing) { standing = true; kit.setPose('stand'); } },
      arrive: function (i, again, res) {
        wander.speed = [0.5, 0.8, 1.1, 1.4][i]; var m = MD.markInfo.growth[i], name = 'MỐC ' + MD.marks.growth[i].toUpperCase();
        UI.caption(MD.marks.growth[i], { ms: 1100, cls: 'day' }); X.setInfo({ title: name, msg: m.msg, lines: m.lines }); X.toast(m.msg, { type: 'info', ms: 6200 });
        if (markTag) markTag.remove(); markTag = X.tag(name, function () { return kitCenter().add(V(0, 0.8, 0)); }, 'place');
      }
    }, 2.6).then(function () { X.autoNext(0.6); });
  };

  /* ---------------- phase 9: the pig becomes an adult (md 21) ---------------- */
  X.enter[PH.adult] = function () {
    kit.group.visible = true; kit.group.position.copy(BASE); kit.setPose('stand'); standing = true; wander.speed = 0.6; kit.setAge(2);
    X.shot('yard', 1000);
    X.tlRun('adult', {
      t0: 0, apply: function (t) { kit.setAge(ageOf('adult', t)); },
      arrive: function (i, again, res) {
        var m = MD.markInfo.adult[i], name = 'MỐC ' + MD.marks.adult[i].toUpperCase();
        UI.caption(MD.marks.adult[i], { ms: 1100, cls: 'day' }); X.setInfo({ title: name, msg: m.msg.charAt(0).toUpperCase() + m.msg.slice(1), lines: m.lines });
        if (markTag) markTag.remove(); markTag = X.tag(name, function () { return kitCenter().add(V(0, 0.9, 0)); }, 'place');
        if (res.done) { X.toast(MD.right.adultAll, { type: 'ok', ms: 7500 }); Lab.audio.play('step'); }
      }
    }, 2.8).then(function () { if (markTag) { markTag.remove(); markTag = null; } X.autoNext(1.5); });   // then the sorting of the cards
  };
  X.born = { kit: function () { return kit; } };
});
