/* Experiment 8: the zygote develops into an embryo (day 0–35), then a fetus (day 45–110, near birth).
   Since 2026-12-09 (the user's request) this runs by itself with no long explanations: the picture changes and the day marks play one after another,
   each with only its day as a caption; near birth the fetus has its tail tucked against the body. Then the birth starts (exp8-born.js). */
(Lab.exp8mods = Lab.exp8mods || []).push(function (X) {
  'use strict';
  var T = X.T, MD = X.MD, UI = X.UI, state = X.state, V = X.V, Mo = X.Mo, PH = X.PH;
  var CENTER = V(0, 1.5, 0), embryo = null, fetus = null, stageTag = null;
  var EMBRYO_DAYS = [0, 21, 28, 35];
  function embryoStage(t) {
    var i = Math.min(EMBRYO_DAYS.length - 2, Math.floor(t)), fraction = t - i;
    var day = EMBRYO_DAYS[i] + (EMBRYO_DAYS[i + 1] - EMBRYO_DAYS[i]) * fraction;
    return 3 * day / 35;
  }
  X.ticks.push(function (dt, time) {
    if (embryo && embryo.group.visible) embryo.group.rotation.y = Math.sin(time * 0.5) * 0.35;
    if (fetus && fetus.group.visible) { fetus.group.rotation.y = Math.sin(time * 0.45) * 0.3; fetus.group.position.y = CENTER.y + Math.sin(time * 0.9) * 0.06; }
  });
  function dayCaption(tl, i) { UI.caption(MD.marks[tl][i], { ms: 1300, cls: 'day' }); X.setInfo({ title: MD.marks[tl][i] }); }
  function label(text) { if (stageTag) stageTag.remove(); stageTag = X.tag(text, V(0, 3.4, 0), 'place'); }

  /* ---------------- phase 5: zygote → embryo (md 15) ---------------- */
  X.enter[PH.embryo] = function () {
    X.busy++; var egg = X.zygote(); embryo = X.embryo = Mo.embryo(); embryo.group.position.copy(CENTER); embryo.group.visible = false; X.scene.add(embryo.group);
    X.shot('close', 1000);
    X.tween(0.9, function (k) { egg.group.scale.setScalar(1.35 * (1 - k) + 0.001); }, 'inCubic').then(function () {
      egg.group.visible = false; embryo.group.visible = true; Lab.audio.play('pop'); Lab.fx.sparkles(X.scene, CENTER.clone(), 0xffe066, 10);
      label(MD.labels.embryo); X.busy--;
      return X.tlRun('embryo', { t0: 0, apply: function (t) { embryo.setT(embryoStage(t)); }, arrive: function (i) { dayCaption('embryo', i); } }, 1.6);
    }).then(function () { X.autoNext(0.8); });
  };

  /* ---------------- phase 6: the embryo becomes a whole piglet, up to near birth (md 16) ---------------- */
  X.enter[PH.fetus] = function () {
    X.busy++;
    fetus = X.fetus = Mo.fetus(); fetus.group.position.copy(CENTER); fetus.group.visible = false; X.scene.add(fetus.group);
    X.tween(1.4, function (k) { embryo.group.scale.setScalar(Math.max(0.001, 1 - k)); }, 'inOutQuad').then(function () {
      embryo.group.visible = false; fetus.group.visible = true; Lab.audio.play('pop');
      return X.tween(0.9, function (k) { fetus.group.scale.setScalar(Math.max(0.001, 0.6 * k)); }, 'outCubic');
    }).then(function () {
      label(MD.stageTitles[5]); X.busy--;
      return X.tlRun('fetus', { t0: 0, apply: function (t) { fetus.setStage(2 * t / (MD.marks.fetus.length - 1)); }, arrive: function (i) { dayCaption('fetus', i); } }, 1.6);
    }).then(function () { if (stageTag) { stageTag.remove(); stageTag = null; } X.autoNext(1.0); });
  };
  X.disposers.push(function () { if (stageTag) stageTag.remove(); });
  X.grow = { fetus: function () { return fetus; } };
});
