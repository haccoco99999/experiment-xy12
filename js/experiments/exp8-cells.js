/* Experiment 8, first half of the story (md sections VIII–XIV): put the male and the female cat on the table, start, click the right cat, then the picture changes to the
   "inside" backdrop: click the sperm and the egg and drag each to the right cat's area, drag one sperm to the big egg (fertilization); the zygote is shown and,
   since 2026-12-09, the story goes on to the embryo by itself (no magnifier, no click). */
(Lab.exp8mods = Lab.exp8mods || []).push(function (X) {
  'use strict';
  var T = X.T, L = X.L, MD = X.MD, APP = X.APP, UI = X.UI, state = X.state, V = X.V, Mo = X.Mo, PH = X.PH;
  var SPOT = { male: V(-1.9, 0, 0.6), female: V(1.9, 0, 0.6) }, YAW = { male: -0.9, female: -2.24 };           // on the table, facing each other and the student
  var cats = {}, rings = {}, tags = {}, show = {}, cell = { sperms: [], egg: null, items: [], areas: [] };
  var EGG_HOME = V(0.7, 1.15, 0), AREA = { male: V(-3.0, 2.1, 0.3), female: V(3.0, 2.1, 0.3) };

  X.ticks.push(function (dt, time) {
    Object.keys(cats).forEach(function (k) { if (cats[k].group.visible) cats[k].update(time); });
    Object.keys(show).forEach(function (k) { if (show[k].group.visible) show[k].update(time); });
    cell.sperms.forEach(function (s) { if (s.group.visible) s.update(time); if (s.mode === 'swim' && s.item.state === 'idle') swim(s, time); });
  });
  function faceTo(g, from, to) {                                     // the nose (+x) looks at `to`; since 2026-12-12 only a turn in the picture plane, so the flat sperm picture never shows its edge
    var d = to.clone().sub(from); g.rotation.set(0, 0, Math.atan2(d.y, d.x));
  }
  function swim(s, time) {
    var b = s.base, a = s.ph, w = s.wob;
    s.group.position.set(b.x + Math.sin(time * 0.9 + a) * w, b.y + Math.sin(time * 1.3 + a * 2) * w * 0.7, b.z + Math.sin(time * 0.7 + a) * 0.15);
    if (s.target) faceTo(s.group, s.group.position, s.target); else s.group.rotation.set(0, 0, 0.25 * Math.cos(time * 1.3 + a * 2));
  }

  /* ---------------- place the cats (md 8, 9) ---------------- */
  Lab.drag.addZone({
    id: 'table', label: APP.zone, pad: 0, priority: 0, rect: function () { return Lab.stage.rectOf(new T.Box3(V(-4.6, 0, -2.3), V(4.6, 2.6, 2.4)), 0); },
    accepts: function (it) { return (it.id === 'male' && !state.malePlaced) || (it.id === 'female' && !state.femalePlaced); }
  });
  X.drops.male = X.drops.female = function (id, zid) {
    if (X.busy) return { ok: false, message: APP.busy };
    var r = L.decideCat(state, id, zid === 'table' ? 'table' : null);
    if (!r.ok) return { ok: false, message: X.msgFor(r.msg) };
    var res = L.applyCat(state, r.action); placeCat(id, res.ready); X.refresh(); return { ok: true };
  };
  function placeCat(sex, both) {
    X.busy++; Lab.audio.play('pop');
    var c = cats[sex] = Mo.pig({ sex: sex }), g = c.group, spot = SPOT[sex], from = V(sex === 'male' ? -6.5 : 6.5, 3.6, 1.6);
    g.position.copy(from); g.rotation.y = YAW[sex]; g.userData.pick = sex; X.scene.add(g);
    var ring = rings[sex] = new T.Mesh(new T.RingGeometry(0.95, 1.1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(spot.x, 0.012, spot.z); ring.userData.noPick = true; X.scene.add(ring);
    if (c.walk) c.walk(true, 1.4);                                    // it trots in (the pig model's walk, 2026-12-12)
    X.tween(1.1, function (k) { g.position.lerpVectors(from, spot, k); g.position.y = spot.y + Math.sin(k * Math.PI) * 1.4 * (1 - k); }, 'inOutQuad').then(function () {
      if (c.walk) c.walk(false);
      Lab.fx.ringPulse(X.scene, spot, 0x4caf50, 1.5); ring.material.color.setHex(0x6fe07a); Lab.audio.play('ok');
      X.toast(sex === 'male' ? MD.right.male : both ? MD.right.bothPlaced : MD.right.female, { type: 'ok', ms: 5200 }); X.busy--; X.refresh();
    });
  }
  X.showCatInfo = function (sex) {
    var I = MD.info; X.setInfo({ title: MD.tools[sex], rows: [I.species, [I.sex[0], I.sex[sex === 'male' ? 1 : 2]], I.stage, I.health] });
  };

  /* ---------------- phase 1: identify (md 11) ---------------- */
  X.enter[PH.identify] = function () {
    X.shot('table', 900); X.toast(MD.right.intro, { type: 'info', ms: 7000 });
    Object.keys(rings).forEach(function (k) { rings[k].material.color.setHex(0xffffff); });
  };
  X.clicks.push(function (hit) {
    var id = hit && hit.id;
    if (state.phase === PH.identify) {
      var sex = id === 'male' || id === 'female' ? id : null, r = L.decideIdentify(state, sex);
      if (!r.ok) { if (r.msg) { X.toast(X.msgFor(r.msg), { type: 'warn' }); Lab.audio.play('wrong'); } return true; }
      L.applyIdentify(state, sex); Lab.audio.play('ok'); cats[sex].glow(true); Lab.fx.sparkles(X.scene, cats[sex].group.position.clone().add(V(0, 1.4, 0)), 0xffe066, 8);
      if (!tags[sex]) tags[sex] = X.tag(MD.labels[sex], function () { return cats[sex].group.position.clone().add(V(0, 1.85, 0)); }, 'place');
      X.toast(sex === 'male' ? MD.right.maleId : MD.right.femaleId, { type: 'ok', ms: 5600 }); X.showCatInfo(sex); return true;
    }
    if ((id === 'male' || id === 'female') && cats[id] && cats[id].group.visible) { X.showCatInfo(id); return true; }
    return false;
  });

  /* ---------------- phase 2: sperm and egg in the "inside" picture (md 12) ---------------- */
  function clearTable() {
    Object.keys(cats).forEach(function (k) { cats[k].group.visible = false; rings[k].visible = false; if (tags[k]) tags[k].setVisible(false); });
  }
  function observe(what) {
    var r = L.observeCell(state, what); if (!r.ok) return;
    Lab.audio.play('click'); var sperm = what === 'sperm';
    X.setInfo({ title: MD.labels[what], sub: MD.cellInfo[what], msg: sperm ? MD.right.spermInfo : MD.right.eggInfo });
    X.toast(sperm ? MD.right.spermInfo : MD.right.eggInfo, { type: 'info', ms: 5200 });
  }
  function makeSperm(base, target) {
    var sp = Mo.sperm(); sp.group.scale.setScalar(1.1); sp.group.position.copy(base); sp.group.userData.pick = 'sperm'; X.scene.add(sp.group);
    sp.base = base.clone(); sp.mode = 'swim'; sp.ph = Math.random() * 6.28; sp.wob = 0.3; sp.target = target || null; cell.sperms.push(sp); return sp;
  }
  function bindSperm(sp, o) {
    sp.item = Lab.sceneDrag.add({ id: 'sperm', object: sp.group, radius: 62, home: function () { return sp.base; }, enabled: function () { return o.enabled() && sp.mode === 'swim'; }, onStart: function () { sp.glow(true); if (o.onStart) o.onStart(sp); }, onEnd: function () { sp.glow(false); }, onDrop: function (it, info) { return o.onDrop(sp, info); } });
  }
  X.enter[PH.cells] = function () {
    X.busy++;
    X.fade(function () {
      clearTable(); X.setSet('inside'); X.shot('cells', 0);
      ['male', 'female'].forEach(function (sex) {
        var c = show[sex] = Mo.pig({ sex: sex }), x = sex === 'male' ? -3.7 : 3.7; c.group.position.set(x, 0, 0); c.group.rotation.y = sex === 'male' ? 0 : Math.PI; X.scene.add(c.group);
        var pad = new T.Mesh(new T.CircleGeometry(1.4, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false, fog: false })); pad.rotation.x = -Math.PI / 2; pad.position.set(x, 0.01, 0.1); pad.userData.noPick = true; X.scene.add(pad); cell.areas.push(pad);
        cell.areas.push(X.tag(sex === 'male' ? APP.maleArea : APP.femaleArea, V(x, 2.45, 0), 'place'));
      });
      var dish = new T.Mesh(new T.CylinderGeometry(1.9, 1.9, 0.12, 40), M_clear()); dish.position.set(0, 0.06, 0); dish.userData.noPick = true; X.scene.add(dish); cell.areas.push(dish);
      var egg = cell.egg = Mo.egg(); egg.group.scale.setScalar(1.0); egg.group.position.copy(EGG_HOME); egg.group.userData.pick = 'egg'; X.scene.add(egg.group);
      egg.item = Lab.sceneDrag.add({
        id: 'egg', object: egg.group, radius: 80, home: function () { return EGG_HOME; }, enabled: function () { return state.phase === PH.cells && !state.eggPlaced && !X.busy; },
        onStart: function () { observe('egg'); }, onDrop: function (it, info) { return dropCell('egg', info); }
      });
      [[-1.1, 2.0], [-0.3, 2.4], [-1.4, 1.35], [-0.6, 1.4], [0.0, 1.85], [-1.2, 2.7]].forEach(function (p, i) {
        var sp = makeSperm(V(p[0], p[1], (i % 2 ? 0.5 : -0.4)), EGG_HOME);
        bindSperm(sp, { enabled: function () { return state.phase === PH.cells && !state.spermPlaced && !X.busy; }, onStart: function () { observe('sperm'); }, onDrop: function (s, info) { return dropCell('sperm', info, s); } });
      });
    }).then(function () { X.busy--; X.toast(MD.msg.cellsTask, { type: 'info', ms: 7000 }); X.refresh(); });
  };
  function M_clear() { return Lab.mat.clearPlastic({ color: 0xe6f6ff, opacity: 0.22 }); }
  function dropCell(what, info, sp) {
    var x = info.world.x, area = x < -1.9 ? 'male' : x > 2.0 ? 'female' : null, r = L.decideCell(state, what, area);
    if (!r.ok) { if (r.msg) { X.toast(X.msgFor(r.msg), { type: 'warn' }); Lab.audio.play('wrong'); } return { ok: false }; }
    var obj = what === 'sperm' ? sp.group : cell.egg.group, to = AREA[area];
    if (what === 'sperm') { sp.mode = 'placed'; sp.target = null; } L.applyCell(state, what);
    var from = obj.position.clone(); X.tween(0.6, function (k) { obj.position.lerpVectors(from, to, k); }, 'outCubic');
    Lab.audio.play('ok'); Lab.fx.sparkles(X.scene, to, 0xffe066, 10); X.toast(what === 'sperm' ? MD.right.spermPlaced : MD.right.eggPlaced, { type: 'ok', ms: 5200 });
    if (what === 'sperm') cell.sperms.forEach(function (s) { if (s !== sp && s.mode === 'swim') { s.mode = 'gone'; X.tween(0.9, function (k) { s.group.scale.setScalar(1.1 * (1 - k) + 0.001); }).then(function () { s.group.visible = false; }); } });
    X.refresh(); return { ok: true };
  }
  X.clicks.push(function (hit) {
    var id = hit && hit.id;
    if (state.phase === PH.fertilize && id === 'egg') { var c = L.clickEgg(state); if (c.msg) { X.toast(X.msgFor(c.msg), { type: 'info', ms: 5200 }); Lab.audio.play('click'); } return true; }
    return false;
  });

  /* ---------------- phase 3: fertilization (md 13) ---------------- */
  X.enter[PH.fertilize] = function () {
    X.busy++; var egg = cell.egg, center = V(0, 1.5, 0); Mo.growthReady();      // the pictures of the next phases start loading
    cell.sperms.forEach(function (s) { Lab.sceneDrag.remove(s.item); X.dispose(s.group); }); cell.sperms = []; Lab.sceneDrag.remove(egg.item);
    ['male', 'female'].forEach(function (sex) { show[sex].group.visible = false; }); cell.areas.forEach(function (a) { if (a.isObject3D) a.visible = false; else a.remove(); });
    var from = egg.group.position.clone(), s0 = egg.group.scale.x; egg.setZygote(0);
    X.shot('egg', 1000);
    X.tween(1.2, function (k) { egg.group.position.lerpVectors(from, center, k); egg.group.scale.setScalar(s0 + (1.35 - s0) * k); }, 'inOutCubic').then(function () {
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * 6.283 + 0.3, base = V(Math.cos(a) * 3.3, 1.5 + Math.sin(a) * 1.8, (i % 2 ? 0.5 : -0.5)), sp = makeSperm(base, center); sp.group.scale.setScalar(0.001); sp.wob = 0.4; sp.group.userData.pick = 'sperm';
        bindSperm(sp, { enabled: function () { return state.phase === PH.fertilize && !state.fertilized && !X.busy; }, onDrop: function (s, info) { return dropSperm(s, info); } });
        (function (s) { X.tween(0.8, function (k) { s.group.scale.setScalar(1.1 * k + 0.001); }); })(sp);
      }
      X.busy--; X.toast(MD.msg.fertilizeTask, { type: 'info', ms: 7000 }); X.refresh();
    });
  };
  function dropSperm(sp, info) {
    var egg = cell.egg, near = info.world.distanceTo(egg.group.position) < 2.4, r = L.decideFertilize(state, near);
    if (!r.ok) { if (r.msg) { X.toast(X.msgFor(r.msg), { type: 'warn' }); Lab.audio.play('wrong'); } return { ok: false }; }
    sp.mode = 'busy'; fertilize(sp); return { ok: true };
  }
  async function fertilize(sp) {
    X.busy++; var egg = cell.egg, ep = egg.group.position, g = sp.group;
    sp.glow(true); faceTo(g, g.position, ep);
    var p0 = g.position.clone(), p1 = ep.clone().add(V(-1.7, 0.2, 0.2));
    await X.tween(0.9, function (k) { g.position.lerpVectors(p0, p1, k); faceTo(g, g.position, ep); }, 'inOutCubic');
    await X.tween(0.8, function (k) { egg.setGlow(k); });
    /* since 2026-12-12: the sperm wriggles in through the clear outer coat (zona pellucida) and fades; its nucleus (a small blue ball)
       slides on to the egg's nucleus, the two join and the cell glows: the zygote */
    Lab.audio.play('pop'); var p2 = g.position.clone(), pin = ep.clone().addScaledVector(ep.clone().sub(p2).normalize(), -0.8);
    sp.speed = 1.6; sp.mat.depthTest = false;                     // seen through the clear coat while it goes in
    await X.tween(1.4, function (k) { g.position.lerpVectors(p2, pin, k); faceTo(g, g.position, ep); g.scale.setScalar(1.1 * (1 - 0.3 * k)); if (sp.mat.transparent) sp.mat.opacity = 1 - Math.max(0, (k - 0.5) / 0.5); }, 'inOutSine');
    var pn = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), new T.MeshBasicMaterial({ color: 0xa8dcff, transparent: true, depthTest: false, fog: false })); pn.renderOrder = 9; pn.userData.noPick = true;
    pn.position.copy(pin); X.scene.add(pn); g.visible = false;
    var nucAt = egg.nucleus.getWorldPosition(V(0, 0, 0)), q0 = pin.clone();
    cell.sperms.forEach(function (s) { if (s !== sp) { s.mode = 'gone'; X.tween(1.4, function (k) { s.group.scale.setScalar(1.1 * (1 - k) + 0.001); }).then(function () { s.group.visible = false; }); } });
    await X.tween(1.3, function (k) { pn.position.lerpVectors(q0, nucAt, k); }, 'inOutSine');
    Lab.audio.play('ok'); Lab.fx.sparkles(X.scene, nucAt.clone(), 0xffe066, 16);
    await X.tween(1.3, function (k) { egg.setZygote(k); pn.scale.setScalar(Math.max(0.001, 1 - k)); pn.position.copy(egg.nucleus.getWorldPosition(V(0, 0, 0))); egg.setGlow(1 - 0.3 * Math.sin(k * Math.PI)); });
    X.scene.remove(pn); pn.geometry.dispose(); pn.material.dispose();
    L.applyFertilize(state); UI.caption(MD.labels.zygoteTitle, { ms: 2600, cls: 'day' }); X.toast(MD.right.fertilized, { type: 'ok', ms: 7000 }); X.refresh();
    await X.wait(2.6); egg.setGlow(0.35); X.busy--; X.advance();
  }

  /* ---------------- phase 4: the zygote (md 14) ---------------- */
  X.enter[PH.zygote] = function () {                                // the zygote glows for a moment, then it starts to divide (the embryo phase)
    X.grow.begin(cell.egg); cell.egg.setGlow(1); Lab.fx.sparkles(X.scene, cell.egg.group.position.clone(), 0xffe066, 12);
    X.autoNext(5.4);
  };
  X.zygote = function () { return cell.egg; };
});
