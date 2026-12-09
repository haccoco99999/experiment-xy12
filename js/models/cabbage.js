/* Lab.models.cabbagePot – the green plant of Experiment 2 in the half-cut pot (the kind is not named; it was mustard greens before 2026-11-10, hence the name). It reuses the pot, soil and roots of the
   bean pot (Mo.beanPot) and swaps the bean plant for a leafy one. Leaf, stem and soil can be picked (userData.pick), parts can
   glow, and leaf colour and size follow one "vigor" number (0 = a little pale, 1 = fresh and full). 1 unit = 10 cm.
   Lab.models.clearBox – the transparent box the student can put over the plant. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;

  var STEM_H = 1.45;
  /* 2026-12-09, after the user's picture of a green plant in a pot (the plant kind is not named, the user's decision of 2026-11-10):
     an upright stem with pairs of opposite, pointed oval leaves, each pair turned a quarter round from the one below,
     two short side shoots and a tuft of young leaves at the top.
     NODES: [height on the stem 0..1, yaw of the pair (rad), elevation (rad), leaf size, side shoot length (0 = none)] */
  var NODES = [[0.1, 0.3, 0.25, 0.92, 0], [0.27, 1.9, 0.38, 1.0, 0], [0.44, 0.5, 0.5, 0.96, 0.36], [0.6, 2.1, 0.62, 0.86, 0.3], [0.75, 0.7, 0.78, 0.7, 0], [0.88, 2.3, 0.95, 0.5, 0]];
  var PALE = new T.Color(0xb9cf7c), RICH = new T.Color(0x3f8f34);

  Mo.cabbagePot = function () {
    var pot = Mo.beanPot(), g = pot.group, top = pot.soilTopY;
    g.remove(pot.plantGroup); P.disposeTree(pot.plantGroup);              // no bean plant: a ghost would be picked
    pot.set({ root: { len: 1, spread: 1.1, thick: 1.25, sparse: 0, wave: 0, color: 'cream' } });
    pot.setSoil('dry', false);
    g.userData.pick = 'soil';                                              // the pot, the soil and the roots

    var foliage = new T.Group(); foliage.position.set(0, top, 0); g.add(foliage);
    var stemMat = M.std(0x7fae4e, { roughness: 0.55 }), petMat = M.std(0x8dbb5a, { roughness: 0.55 });
    var pts = []; for (var si = 0; si <= 12; si++) { var k0 = si / 12; pts.push(new T.Vector3(0.03 * Math.sin(k0 * 4.2), k0 * STEM_H, 0.02 * Math.sin(k0 * 2.7))); }
    var stemCurve = new T.CatmullRomCurve3(pts), stemGeo = new T.TubeGeometry(stemCurve, 24, 0.05, 10, false);
    (function () { var pos = stemGeo.attributes.position, n = 25, ring = 11; for (var i = 0; i < n; i++) { var k = i / (n - 1), c = stemCurve.getPointAt(k), r = 1.2 - 0.7 * k; for (var j = 0; j < ring; j++) { var id = i * ring + j; pos.setXYZ(id, c.x + (pos.getX(id) - c.x) * r, c.y + (pos.getY(id) - c.y) * r, c.z + (pos.getZ(id) - c.z) * r); } } stemGeo.computeVertexNormals(); })();
    var stem = new T.Mesh(stemGeo, stemMat); stem.castShadow = true; stem.userData.pick = 'stem'; foliage.add(stem);
    var tipCap = new T.Mesh(new T.SphereGeometry(0.03, 8, 6), stemMat); tipCap.position.copy(pts[12]); tipCap.userData.pick = 'stem'; foliage.add(tipCap);
    var leafGeo = P.leaf({ length: 1, width: 0.62, su: 8, sv: 14, cup: 0.3, tip: 0.34, shape: 'ovate' });
    var petGeo = new T.CylinderGeometry(0.014, 0.022, 1, 6); petGeo.translate(0, 0.5, 0);
    var mats = [0.92, 1, 1.08].map(function (tone) { var m = M.std(0xffffff, { map: M.tex.leaf('bean'), color: 0x47a23a, roughness: 0.5, side: T.DoubleSide, emissive: 0x000000 }); m.userData.tone = tone; return m; });
    var leaves = [], shoots = [];
    function addLeaf(parent, d) {                                          // d: {at (Vector3 in parent), yaw, el, size, young}
      var yaw = new T.Group(), arm = new T.Group(), mat = mats[leaves.length % 3];
      var pet = new T.Mesh(petGeo, petMat); pet.castShadow = true; pet.userData.pick = 'leaf';
      var roll = new T.Group(), blade = new T.Mesh(leafGeo, mat); blade.castShadow = true; blade.receiveShadow = true; blade.rotation.y = -Math.PI / 2; blade.userData.pick = 'leaf';
      roll.add(blade); arm.add(pet, roll); yaw.add(arm); parent.add(yaw);
      yaw.position.copy(d.at); leaves.push({ yaw: yaw, arm: arm, pet: pet, roll: roll, blade: blade, d: d });
    }
    NODES.forEach(function (n) {
      var at = stemCurve.getPointAt(n[0]);
      [0, Math.PI].forEach(function (o) { addLeaf(foliage, { at: at, yaw: n[1] + o, el: n[2], size: n[3] }); });
      if (n[4] > 0) {                                                       // a side shoot from the leaf axil, with two small pairs of leaves
        var sh = new T.Group(); sh.position.copy(at); sh.rotation.y = n[1] + Math.PI / 2; sh.rotation.z = -0.75; foliage.add(sh);
        var sg = new T.CylinderGeometry(0.016, 0.026, n[4], 6); sg.translate(0, n[4] / 2, 0);
        var sm = new T.Mesh(sg, stemMat); sm.castShadow = true; sm.userData.pick = 'stem'; sh.add(sm); shoots.push(sh);
        [0.5, 0.95].forEach(function (k, j) { [0, Math.PI].forEach(function (o) { addLeaf(sh, { at: new T.Vector3(0, n[4] * k, 0), yaw: (j ? 1.57 : 0) + o, el: 0.5, size: n[3] * (j ? 0.38 : 0.5), local: true }); }); });
      }
    });
    [0, 1.57, 3.14, 4.71].forEach(function (y, j) { addLeaf(foliage, { at: pts[12].clone().add(new T.Vector3(0, -0.02, 0)), yaw: y + 0.4, el: 1.25 - 0.1 * j, size: j < 2 ? 0.32 : 0.22, young: true }); });   // the tuft of young leaves at the top

    var vigor = 0.5, time = 0, bump = 1, tmpC = new T.Color();
    function layout() {
      leaves.forEach(function (L, i) {
        var d = L.d, size = d.size * (0.9 + 0.15 * vigor) * bump, sway = Math.sin(time * 1.1 + i * 1.7) * 0.03;
        var el = d.el + 0.28 * vigor - 0.14 + sway;                           // tired plants droop a little
        L.yaw.rotation.y = d.yaw + Math.sin(time * 0.7 + i) * 0.02;
        L.arm.rotation.z = el - Math.PI / 2;
        var petLen = (d.young ? 0.03 : 0.12) * size + 0.03; L.pet.scale.set(1, petLen, 1); L.roll.position.y = petLen;
        L.roll.rotation.y = d.local ? 0 : 0.7 * Math.cos(L.yaw.rotation.y);   // the leaf face turns a little towards the viewer
        L.blade.scale.setScalar(0.95 * size);
        L.blade.morphTargetInfluences[0] = d.young ? 0.5 : 0;
      });
    }
    function colour() {
      tmpC.copy(PALE).lerp(RICH, vigor);
      mats.forEach(function (m) { m.color.copy(tmpC).multiplyScalar(m.userData.tone); });
      stemMat.color.setHex(0xb9d68a); stemMat.color.lerp(new T.Color(0x6f9e45), vigor);
    }
    var rootBase = pot.rootMat.emissive.getHex(), rootBaseI = pot.rootMat.emissiveIntensity;

    var api = {
      group: g, pot: pot, foliage: foliage,
      setSoil: pot.setSoil, get soilState() { return pot.soilState; },
      setVigor: function (v) { vigor = U.clamp01(v); colour(); layout(); Lab.loop.wake(); },
      get vigor() { return vigor; },
      /* a little growth spurt ("hiệu ứng sinh trưởng nhẹ") */
      pulse: function () { return Lab.tween.value(1.2, function (k) { bump = 1 + 0.07 * Math.sin(Math.PI * k); layout(); }, { ease: Lab.tween.ease.linear }).promise; },
      idle: function (t) { time = t; layout(); },
      /* part: 'leaf' | 'stem' | 'root', k: 0..1 */
      glow: function (part, k) {
        k = U.clamp01(k);
        if (part === 'leaf') mats.forEach(function (m) { m.emissive.setHex(0x7dff9a); m.emissiveIntensity = 0.55 * k; });
        else if (part === 'stem') { stemMat.emissive.setHex(0xfff2a8); stemMat.emissiveIntensity = 0.7 * k; }
        else if (part === 'root') { pot.rootMat.emissive.setHex(k > 0.001 ? 0xffe07a : rootBase); pot.rootMat.emissiveIntensity = k > 0.001 ? 0.5 + 1.7 * k : rootBaseI; }
        Lab.loop.wake();
      },
      /* world-space boxes for drop zones and the camera */
      foliageBox: function () { foliage.updateMatrixWorld(true); return new T.Box3().setFromObject(foliage); },
      stemBox: function () { stem.updateMatrixWorld(true); return new T.Box3().setFromObject(stem).expandByVector(new T.Vector3(0.2, 0, 0.2)); },
      soilBox: function () { var p = g.position; return new T.Box3(new T.Vector3(p.x - 0.95, 0.06, p.z - 0.6), new T.Vector3(p.x + 0.95, top + 0.3, p.z + 0.6)); },
      /* the whole plant and pot (the "plant" drop zone) */
      wholeBox: function () { g.updateMatrixWorld(true); return new T.Box3().setFromObject(g); },
      leafPoint: function () { return api.foliageBox().getCenter(new T.Vector3()); },
      /* where things travel: soil → root → stem → leaf (world points), `side` moves the path a little so two flows do not overlap */
      soilPath: function (side) {
        var p = g.position, s = side || 0;
        return [new T.Vector3(p.x - 0.4 + s, top + 0.05, p.z + 0.15), new T.Vector3(p.x - 0.22 + s, top - 0.4, p.z + 0.06), new T.Vector3(p.x + s * 0.4, top - 0.05, p.z + 0.05),
          new T.Vector3(p.x + s * 0.5, top + 0.4, p.z + 0.02), new T.Vector3(p.x + s * 0.5, top + STEM_H * 0.62, p.z + 0.02),
          new T.Vector3(p.x + 0.25 + s, top + STEM_H * 0.98, p.z + 0.2), api.leafPoint().add(new T.Vector3(s * 0.6, -0.1, 0.1))];
      },
      rootPoint: function () { return new T.Vector3(g.position.x, top - 0.55, g.position.z + 0.05); }
    };
    api.setVigor(0.55); layout();
    return api;
  };

  /* the transparent box: open at the bottom, stands on the table */
  Mo.clearBox = function () {
    var g = new T.Group(); g.name = 'clearBox';
    var W = 3.6, H = 3.9, D = 3.2, geo = P.roundedBox(W, H, D, 0.18, 3);
    var front = M.clearPlastic({ opacity: 0.2, side: T.FrontSide }), back = M.clearPlastic({ opacity: 0.13, side: T.BackSide, color: 0xbfe3ff });
    var a = new T.Mesh(geo, back), b = new T.Mesh(geo, front); a.renderOrder = 3; b.renderOrder = 4;
    var edges = new T.LineSegments(new T.EdgesGeometry(geo, 30), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    [a, b, edges].forEach(function (m) { m.position.y = H / 2; m.userData.noPick = false; g.add(m); });
    g.userData.pick = 'box'; g.userData.height = H; g.userData.size = { w: W, h: H, d: D };
    g.userData.thumbBoost = function () { front.opacity = 0.42; back.opacity = 0.3; };
    return g;
  };
})(window.Lab);
