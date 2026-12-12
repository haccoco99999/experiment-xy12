/* Experiment 5, part "thụ phấn": the whole flower is shown again, the cone of anthers glows softly and the stigma has a ring of light.
   The md uses a pollen stick here (sections 14–18 and 36). Since 2026-12-12 a bee does the job instead, at the user's request (SPEC-NOTES.md):
   the bee card appears in the tray, the student drags the bee to the anther cone (it buzzes, pollen falls and sticks to its legs and belly,
   the card reads "ĐÃ MANG PHẤN"), then drags it to the stigma (the pollen stays there, "ting", the bee flies away). A bee dropped anywhere else
   hovers for a moment and flies off with a hint. The logic still calls this tool 'stick' (js/logic/exp5.js), so the rules and tests are unchanged.
   The bee in the scene is the 3D bee model (Lab.assets.beeGlb; the card in the tray is still the user's photo); its buzzing is faster wing beats and a shiver. */
(Lab.exp5mods = Lab.exp5mods || []).push(function (X) {
  'use strict';
  var T = X.T, L = X.L, MD = X.MD, APP = X.APP, state = X.state, scene = X.scene, Y0 = X.Y0;
  var ring = null, stopRing = null, bee = null;
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function removeBee() { if (bee) { bee.stop(); if (bee.tag) bee.tag.remove(); X.dispose(bee.group); bee = null; } }
  function removeRing() { if (stopRing) { stopRing(); stopRing = null; } if (ring) { X.dispose(ring); ring = null; } }
  X.leaveHooks.push(function () { removeRing(); removeBee(); if (X.flower) { X.flower.highlight('anther', 0); X.flower.pollenDust(0); X.flower.group.rotation.z = 0; } });

  /* ---------------- the bee: the 3D bee model (Lab.assets.beeGlb, see js/three/glb.js) flapping its wings, plus pollen grains on its legs and belly ----------------
     The model faces +z with its head near HEAD (model units); it is turned to face right, a little toward the camera, and moved so that
     the group's origin is the bee's head (the point that goes to the anther cone and to the stigma). */
  var K = 0.052, HEAD = [0.7, 12.4, 5.25], TURN = Math.PI / 2 - 0.4;
  /* where the pollen sticks: most on the hind legs (the "pollen baskets"), some on the middle and front legs and under the belly */
  var LOAD = [['l_hindleg_jnt05', 0], ['r_hindleg_jnt05', 0], ['l_hindleg_jnt06', 0], ['r_hindleg_jnt06', 0], ['l_hindleg_jnt04', 0], ['r_hindleg_jnt04', 0],
    ['abdomen_jnt01', 1], ['l_middle_jnt05', 0], ['r_middle_jnt05', 0], ['abdomen_jnt02', 1], ['thorax_jnt', 1], ['l_foreleg_jnt05', 0], ['r_foreleg_jnt05', 0], ['abdomen_jnt03', 1]];
  function bone(b, name) { var k; for (k in b.byName) if (k === name || k.indexOf(name + '.') === 0) return b.byName[k]; return null; }
  function makeBee() {
    var g = new T.Group(), body = new T.Group(), turn = new T.Group(); g.add(body); body.add(turn);
    var b = Lab.glb.build(Lab.assets.beeGlb), act = b.mixer.clipAction(b.clip('_bee_hover'));
    act.time = Math.random() * 1.9; act.play(); b.mixer.update(0);
    b.top.position.set(-HEAD[0], -HEAD[1], -HEAD[2]); turn.add(b.top); turn.scale.setScalar(K); turn.rotation.y = TURN;
    b.meshes.forEach(function (m) { m.userData.noPick = true; m.castShadow = true; });
    var dots = [], dm = Lab.mat.std(0xffd84a, { emissive: 0xffc400, emissiveIntensity: 0.45, roughness: 0.5 }), dg = new T.SphereGeometry(0.034, 8, 6);
    g.updateMatrixWorld(true);
    var ws = new T.Vector3(), wp = new T.Vector3(), below = new T.Vector3();
    LOAD.forEach(function (p, i) {
      var bo = bone(b, p[0]); if (!bo) return;
      var d = new T.Mesh(dg, dm); bo.getWorldScale(ws); d.scale.setScalar(1 / ws.x);
      bo.getWorldPosition(wp); below.set((i % 3 - 1) * 0.012, p[1] ? -0.12 : -0.015, p[1] ? 0.03 : 0.02);   // belly grains sit on the underside, leg grains on the leg
      d.position.copy(bo.worldToLocal(wp.add(below)));
      d.visible = false; d.userData.noPick = true; bo.add(d); dots.push(d);
    });
    var o = { group: g, body: body, dots: dots, buzz: 0, hover: 0.6, tag: null, carried: 0 };
    /* every frame: the wings beat (faster while it buzzes), a gentle up-and-down while it flies, and a fast shiver while it buzzes */
    var stop = Lab.loop.add(function (dt, time) {
      b.mixer.timeScale = 1.6 + 1.4 * o.buzz; b.mixer.update(Math.min(dt, 0.1));
      body.position.set(Math.sin(time * 97) * 0.012 * o.buzz, Math.sin(time * 6.5) * 0.03 * o.hover + Math.sin(time * 131) * 0.01 * o.buzz, 0);
      body.rotation.z = Math.sin(time * 3.1) * 0.05 * o.hover + Math.sin(time * 113) * 0.03 * o.buzz;
    }, { ambient: true });
    o.stop = function () { stop(); b.mixer.stopAllAction(); };
    o.setLoad = function (n) { o.carried = n; dots.forEach(function (d, i) { d.visible = i < n; }); Lab.loop.wake(); };
    scene.add(g); return o;
  }
  /* the bee flies to `to` along a soft curve (it always faces right, so it comes in from the left) */
  function flyTo(to, sec) {
    var from = bee.group.position.clone(), mid = from.clone().lerp(to, 0.5).add(V(0, 0.45, 0.2)), c = new T.QuadraticBezierCurve3(from, mid, to);
    return Lab.tween.value(sec, function (k) { bee.group.position.copy(c.getPoint(k)); }, { ease: 'inOutQuad' }).promise;
  }
  function enter(target, loaded) {                                       // the bee comes from the upper left (where the tray is)
    removeBee(); bee = makeBee(); bee.setLoad(loaded ? LOAD.length : 0);
    bee.group.position.copy(target).add(V(-2.8, 1.3, 0.6));
    return flyTo(target, 1.1);
  }
  function leave(sec) { var p = bee.group.position; return flyTo(V(p.x - 2.8, p.y + 1.4, p.z + 0.6), sec || 0.9); }
  function leaveRight() { var p = bee.group.position; bee.hover = 1; return flyTo(V(p.x + 3.2, p.y + 1.6, p.z + 0.4), 1.1); }

  /* the soft ring of light around the stigma (md section 14) */
  function addRing() {
    ring = new T.Mesh(new T.TorusGeometry(0.2, 0.03, 8, 40), new T.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.8, depthTest: false }));
    ring.rotation.x = Math.PI / 2; ring.renderOrder = 15; ring.userData.noPick = true; ring.position.copy(X.flower.world(V(0, Y0 + 1.46, 0))); scene.add(ring);
    stopRing = Lab.loop.add(function (dt, time) { ring.material.opacity = 0.55 + 0.35 * Math.sin(time * 4); ring.scale.setScalar(1 + 0.08 * Math.sin(time * 4)); }, { ambient: true });
  }
  /* small grains: some fly onto the bee (sticky), the rest fall to the table */
  function grains(p, n, onto) {
    for (var i = 0; i < n; i++) {
      (function (i) {
        var m = new T.Mesh(new T.SphereGeometry(0.026, 8, 6), Lab.mat.std(0xffe14d, { emissive: 0xffcf00, emissiveIntensity: 0.4 }));
        m.position.copy(p).add(V((Math.random() - 0.5) * 0.25, (Math.random() - 0.2) * 0.3, 0.05 + Math.random() * 0.15)); scene.add(m);
        var stick = onto && i % 2 === 0, to = stick ? onto.clone().add(V((Math.random() - 0.5) * 0.3, -0.15 - Math.random() * 0.15, 0.05)) : V(m.position.x + (Math.random() - 0.5) * 0.5, 0.08, m.position.z + (Math.random() - 0.5) * 0.4);
        Lab.tween.wait(i * 0.07).promise.then(function () { return Lab.tween.to(m.position, { x: to.x, y: to.y, z: to.z }, stick ? 0.55 : 1.0 + Math.random() * 0.3, { ease: stick ? 'outQuad' : 'inQuad' }).promise; })
          .then(function () { return Lab.tween.to(m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25).promise; }).then(function () { X.dispose(m); });
      })(i);
    }
  }
  function shake() { var g = X.flower.group; Lab.tween.value(1.3, function (k) { g.rotation.z = Math.sin(k * 90) * 0.02 * (1 - k * 0.6); }, { ease: Lab.tween.ease.linear }).promise.then(function () { g.rotation.z = 0; }); }
  /* where the bee's head goes: beside the anther cone, and just beside the stigma (both a little in front, so the bee is not hidden) */
  function atCone() { return X.flower.world(V(-0.2, Y0 + 0.95, 0.28)); }
  function atStigma() { return X.flower.world(V(-0.08, Y0 + 1.5, 0.2)); }

  X.pollen = {
    /* the button "THỰC HIỆN THỤ PHẤN": the flower becomes whole, the cone glows and the bee card appears in the tray */
    start: function () {
      if (!L.startPollination(state)) return;
      Lab.audio.play('click'); X.go('pollen'); var fl = X.flower;
      Lab.tween.value(0.9, function (k) { fl.setCut(1 - k); }, { ease: 'inOutQuad' });
      fl.setOvaryClear(0); fl.showOvules(false); fl.highlight('anther', 0.18); addRing();
      X.toast(APP.toAnther, { type: 'info', ms: 6000 }); X.refresh();
      var c = X.UI.card('stick'); if (c) { c.classList.add('pulse'); Lab.tween.wait(4).promise.then(function () { c.classList.remove('pulse'); }); }
    },
    /* the bee lands on the anther cone and buzzes: the flower shivers, pollen falls and much of it sticks to the bee */
    collect: async function () {
      var seq = X.seq, fl = X.flower, at = atCone(); X.busy++;
      try {
        await enter(at, false); if (seq !== X.seq) return;
        bee.hover = 0.15; bee.buzz = 1; Lab.audio.play('buzz'); shake(); fl.pollenDust(1);
        grains(fl.world(V(-0.05, Y0 + 1.0, 0.2)), 14, at);
        for (var n = 1; n <= LOAD.length; n++) { await Lab.tween.wait(0.08).promise; if (seq !== X.seq) return; bee.setLoad(n); }
        await Lab.tween.wait(0.3).promise; if (seq !== X.seq) return;
        bee.buzz = 0; bee.hover = 0.6; fl.pollenDust(0); Lab.audio.play('ok');
        bee.tag = X.tag(APP.loaded, function () { return bee ? bee.group.getWorldPosition(new T.Vector3()).add(V(-0.35, 0.45, 0)) : V(0, -9, 0); }, 'part');
        X.toast(MD.right.collected, { type: 'ok', ms: 5200 });
        await flyTo(at.clone().add(V(-0.5, 0.35, 0.1)), 0.7); if (seq !== X.seq) return;
        await Lab.tween.wait(1.0).promise; if (seq !== X.seq) return;
        await leave();
      } finally { removeBee(); X.busy--; X.refresh(); }
    },
    /* the bee was dropped in the wrong place: it hovers there a moment and flies off; over a petal a few grains fall */
    spill: function (fall, zone) {
      Lab.audio.play('wrong');
      if (X.busy || !X.flower) return;
      var seq = X.seq, fl = X.flower, spot = { petal: V(-0.9, Y0 + 0.5, 0.5), ovary: V(-0.42, Y0 - 0.05, 0.3), style: V(-0.06, Y0 + 0.9, 0.3), flower: V(-0.6, Y0 + 0.4, 0.4) }[zone] || V(-1.1, Y0 + 0.6, 0.6);
      var loaded = state.hasPollen, at = fl.world(spot); X.busy++;
      (async function () {
        try {
          await enter(at, loaded); if (seq !== X.seq) return;
          if (fall) grains(at, 5, null);
          bee.hover = 1.6; await Lab.tween.wait(1.3).promise; if (seq !== X.seq) return;
          await leave(0.8);
        } finally { removeBee(); X.busy--; X.refresh(); }
      })();
    },
    /* the loaded bee touches the stigma: pollen stays on it, "ting", and the bee flies away */
    pollinate: async function () {
      var seq = X.seq, fl = X.flower, at = atStigma(); X.busy++;
      try {
        await enter(at, true); if (seq !== X.seq) return;
        bee.hover = 0.15; bee.buzz = 0.5; Lab.audio.play('buzz');
        var pg = fl.pollenOnStigma; pg.visible = true; pg.scale.setScalar(0.2); Lab.tween.to(pg.scale, { x: 1, y: 1, z: 1 }, 0.6, { ease: 'outBack' });
        for (var n = LOAD.length; n >= 6; n--) { await Lab.tween.wait(0.06).promise; if (seq !== X.seq) return; bee.setLoad(n); }
        bee.buzz = 0; fl.highlight('stigma', 1); Lab.audio.play('ok'); Lab.audio.play('step');
        X.toast(MD.right.pollinated, { type: 'ok', ms: 5200 });
        await Lab.tween.wait(0.5).promise; if (seq !== X.seq) return;
        await leaveRight(); if (seq !== X.seq) return;
        removeBee();
        X.toast(MD.right.pollinatedWhy, { type: 'info', ms: 7000 });
        await Lab.tween.wait(2.6).promise; if (seq !== X.seq) return;
      } finally { removeBee(); X.busy--; }
      if (seq === X.seq) { fl.highlight('stigma', 0); X.fert.enter(); }
    }
  };
});
