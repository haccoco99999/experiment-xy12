/* Lab.models.beanPot – a half-cut flower pot (so the roots can be seen), soil that changes state, and a
   mung-bean plant that is fully parametric: height, leaf size/colour, droop, wilt, falling leaves, rot and
   the root system can all be set (and animated) from numbers. 1 unit = 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, C = M.C;

  var PAL = {
    green: 0x4da43e, lightGreen: 0x8dc63f, yellowGreen: 0x9dbf45, yellowGreen2: 0xb0b83c, paleGreen: 0x9ccf6a,
    paleYellow: 0xd9dc78, white: 0xe9edc4, brownYellow: 0xb69f38, brownGreen: 0x788838, brown: 0x8a6a2e,
    bruised: 0x5b5d66, black: 0x2a2a25, rotRoot: 0x3f3a2c, cream: 0xf4ecd6, shrivel: 0xa58a5c, dark: 0x4a3d33, stemGreen: 0x5cab4a
  };
  function col(v) { return typeof v === 'string' ? PAL[v] : v; }

  var POT = { Rt: 0.85, Rb: 0.6, H: 1.25, wall: 0.07, rimO: 0.07, rimH: 0.16, base: 0.09, soilTop: 1.11 };
  POT.Rit = POT.Rt - POT.wall; POT.Rib = POT.Rb - POT.wall;
  function ri(y) { return POT.Rib + (POT.Rit - POT.Rib) * (y - POT.base) / (POT.H - POT.base); }

  function poly(points, mat, z) {
    var g = new T.ShapeGeometry(new T.Shape(points.map(function (p) { return new T.Vector2(p[0], p[1]); })));
    var m = new T.Mesh(g, mat); m.position.z = z || 0; m.receiveShadow = true; m.castShadow = false; return m;
  }

  /* ---------------- roots ----------------
     A tap root (smooth, tapering), NLAT first-order side roots, each with two second-order roots, and a cloud of
     fine root hairs. Which side roots show, their length, thickness and waviness come from Lab.logic.exp1. */
  var NLAT = 14;
  function makeRootDefs() {
    var R = U.rng(1234), defs = [], i;
    defs.push({ kind: 'tap', tw: [R() * 6.28, R() * 6.28, 0.05 + R() * 0.03, 0.025 + R() * 0.02], r0: 0.034, r1: 0.006, nSeg: 24 });
    for (i = 0; i < NLAT; i++) {
      var t = 0.08 + (i / (NLAT - 1)) * 0.8 + (R() - 0.5) * 0.03;
      defs.push({ kind: 'lat', side: (i % 2 ? 1 : -1) * (R() < 0.15 ? -1 : 1), t: t, ang: 0.05 + R() * 0.8, bend: 0.2 + R() * 0.7, wig: 0.15 + R() * 0.3,
        len: (0.34 + 0.3 * Math.sin(Math.PI * (t * 0.9 + 0.05))) * (0.6 + R() * 0.75), ph: R() * 6.28, r0: 0.018, r1: 0.004, nSeg: 14, idx: i });
      var li = defs.length - 1;
      for (var k = 0; k < 2; k++) {
        defs.push({ kind: 'sub', parent: li, s: 0.25 + k * 0.32 + R() * 0.12, ang: (k ? -0.3 : 0.6) + R() * 0.8, bend: 0.3 + R() * 0.4, wig: 0.2 + R() * 0.3,
          len: 0.12 + R() * 0.12, ph: R() * 6.28, r0: 0.009, r1: 0.0025, nSeg: 8, idx: i });
      }
    }
    return defs;
  }

  function beanPot() {
    var g = new T.Group(); g.name = 'beanPot';
    var soilTop = POT.soilTop;

    /* --- pot shell (back half) + cut surfaces facing the camera --- */
    var prof = [[0, 0], [POT.Rb, 0], [POT.Rt, POT.H - POT.rimH], [POT.Rt + POT.rimO, POT.H - POT.rimH], [POT.Rt + POT.rimO, POT.H], [POT.Rit, POT.H], [POT.Rib, POT.base], [0, POT.base]];
    var potMat = M.std(C.terracotta, { map: M.tex.terracotta(), roughness: 0.72, side: T.DoubleSide });
    var shell = new T.Mesh(P.lathe(prof, 60, Math.PI / 2, Math.PI), potMat);
    shell.castShadow = true; shell.receiveShadow = true; g.add(shell);
    var cutMat = M.std(0xe4a87c, { roughness: 0.9 });
    var lw = [[-POT.Rb, 0], [-POT.Rt, POT.H - POT.rimH], [-POT.Rt - POT.rimO, POT.H - POT.rimH], [-POT.Rt - POT.rimO, POT.H], [-POT.Rit, POT.H], [-POT.Rib, POT.base]];
    var rw = lw.map(function (p) { return [-p[0], p[1]]; }).reverse();
    g.add(poly(lw, cutMat, 0.001), poly(rw, cutMat, 0.001), poly([[-POT.Rb, 0], [POT.Rb, 0], [POT.Rib, POT.base], [-POT.Rib, POT.base]], cutMat, 0.001));

    /* --- soil: the cut face + the top surface; two layers each so the state can cross-fade --- */
    var faceShape = [[-ri(POT.base), POT.base], [ri(POT.base), POT.base], [ri(soilTop), soilTop], [-ri(soilTop), soilTop]];
    function faceMesh(mat) {
      var m = poly(faceShape, mat, 0.006), uv = m.geometry.attributes.uv, pos = m.geometry.attributes.position;
      for (var i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + POT.Rit) / (2 * POT.Rit), (pos.getY(i) - POT.base) / (soilTop - POT.base));
      return m;
    }
    function topMesh(mat) {
      var geo = new T.CircleGeometry(ri(soilTop) - 0.004, 56, 0, Math.PI); geo.rotateX(-Math.PI / 2);
      var m = new T.Mesh(geo, mat); m.position.y = soilTop; m.receiveShadow = true; return m;
    }
    var state = 'rich';
    var faceBase = faceMesh(M.std(0xffffff, { map: M.tex.soil(state, 'face'), roughness: 0.95 }));
    var faceOver = faceMesh(M.std(0xffffff, { map: M.tex.soil(state, 'face'), roughness: 0.95, transparent: true, opacity: 0 }));
    faceOver.position.z = 0.008; faceOver.visible = false;
    var topBase = topMesh(M.std(0xffffff, { map: M.tex.soil(state, 'top'), roughness: 0.95 }));
    var topOver = topMesh(M.std(0xffffff, { map: M.tex.soil(state, 'top'), roughness: 0.95, transparent: true, opacity: 0 }));
    topOver.position.y = soilTop + 0.003; topOver.visible = false;
    g.add(faceBase, faceOver, topBase, topOver);
    var contact = P.blobShadow(1.15, 1.05, 0.9); contact.position.set(0, 0.006, -0.25); g.add(contact);

    var fade = null;
    function setSoil(key, animate) {
      if (key === state) return;
      var fT = M.tex.soil(key, 'face'), tT = M.tex.soil(key, 'top');
      state = key;
      if (fade) { fade.cancel(); faceBase.material.map = faceOver.material.map; topBase.material.map = topOver.material.map; }
      if (!animate) { faceBase.material.map = fT; topBase.material.map = tT; faceOver.visible = topOver.visible = false; Lab.loop.wake(); return; }
      faceOver.material.map = fT; topOver.material.map = tT; faceOver.material.needsUpdate = topOver.material.needsUpdate = true;
      faceOver.visible = topOver.visible = true;
      fade = Lab.tween.value(0.9, function (k) { faceOver.material.opacity = topOver.material.opacity = k; });
      fade.promise.then(function () {
        faceBase.material.map = fT; topBase.material.map = tT; faceOver.visible = topOver.visible = false; faceOver.material.opacity = topOver.material.opacity = 0; fade = null;
      });
    }

    /* --- roots drawn on the cut face --- */
    var rootsG = new T.Group(); rootsG.position.set(0, soilTop, 0.02); g.add(rootsG);
    // vertex colours shade each root from light brown at the collar to creamy white at the young tip;
    // the material colour (cream, shrivelled brown, rotten…) tints the whole system
    var rootMat = M.std(PAL.cream, { roughness: 0.5, emissive: 0x2a2114, emissiveIntensity: 0.25, vertexColors: true });
    var shadowMat = new T.MeshBasicMaterial({ color: 0x120904, transparent: true, opacity: 0.5, depthWrite: false });
    var defs = makeRootDefs(), cA = new T.Color(), cB = new T.Color(1, 0.99, 0.95);
    defs.forEach(function (d) {
      d.tube = new P.TubeGeo(d.nSeg, 6);
      var nv = (d.nSeg + 1) * 7, cols = new Float32Array(nv * 3);
      cA.setRGB(d.kind === 'tap' ? 0.7 : d.kind === 'lat' ? 0.8 : 0.88, d.kind === 'tap' ? 0.52 : d.kind === 'lat' ? 0.64 : 0.78, d.kind === 'tap' ? 0.32 : d.kind === 'lat' ? 0.44 : 0.6);
      for (var i = 0; i <= d.nSeg; i++) {
        var c = cA.clone().lerp(cB, Math.pow(i / d.nSeg, 0.7));
        for (var j = 0; j < 7; j++) { var k = (i * 7 + j) * 3; cols[k] = c.r; cols[k + 1] = c.g; cols[k + 2] = c.b; }
      }
      d.tube.geometry.setAttribute('color', new T.BufferAttribute(cols, 3));
      d.mesh = new T.Mesh(d.tube.geometry, rootMat); d.mesh.castShadow = false;
      d.shade = new T.Mesh(d.tube.geometry, shadowMat); d.shade.position.set(0.007, -0.009, -0.008); d.shade.renderOrder = -1;  // dark rim: the root lies in a groove of soil
      d.pts = []; for (i = 0; i <= d.nSeg; i++) d.pts.push({ x: 0, y: 0, z: 0 });
      rootsG.add(d.shade, d.mesh);
    });

    /* fine root hairs: two short bent strokes each, packed into one line mesh */
    var MAXH = 1100, hairPos = new Float32Array(MAXH * 4 * 3), hairCol = new Float32Array(MAXH * 4 * 3);
    for (var hc = 0; hc < MAXH * 4; hc++) { var w = hc % 4 === 3 ? 1 : hc % 4 === 0 ? 0.8 : 0.92; hairCol[hc * 3] = w; hairCol[hc * 3 + 1] = w * 0.97; hairCol[hc * 3 + 2] = w * 0.9; }
    var hairGeo = new T.BufferGeometry();
    hairGeo.setAttribute('position', new T.BufferAttribute(hairPos, 3));
    hairGeo.setAttribute('color', new T.BufferAttribute(hairCol, 3));
    var hairMat = new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false });
    var hairs = new T.LineSegments(hairGeo, hairMat); hairs.frustumCulled = false; hairs.userData.noPick = true; rootsG.add(hairs);

    /* crumbs of soil and grit lying over parts of the roots, so they look grown through the soil, not stuck on */
    var NGR = 170, grains = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), M.std(0xffffff, { roughness: 1, flatShading: true }), NGR);
    var grainCols = [0x2c1b0f, 0x3d2818, 0x553a24, 0x6e5238, 0x7d766c, 0x4a4038];
    (function () { var Rg = U.rng(808), cc = new T.Color(); for (var i = 0; i < NGR; i++) grains.setColorAt(i, cc.setHex(grainCols[(Rg() * grainCols.length) | 0])); })();
    grains.instanceColor.needsUpdate = true; grains.castShadow = false; grains.userData.noPick = true; grains.frustumCulled = false; rootsG.add(grains);
    var gm = new T.Matrix4(), gq = new T.Quaternion(), gp = new T.Vector3(), gs = new T.Vector3(), ge = new T.Euler();

    var rootParams = { len: 0.62, spread: 1, thick: 1, sparse: 0, wave: 0, color: 'cream' };
    var maxDepth = soilTop - POT.base - 0.07;
    function clampX(x, y) { var lim = ri(soilTop + y) - 0.07; return Math.max(-lim, Math.min(lim, x)); }
    function tapX(s, tapD) { var w = defs[0].tw; return (Math.sin(s * 3.1 + w[0]) * w[2] + Math.sin(s * 7.3 + w[1]) * w[3]) * s * tapD * 1.2; }
    function along(d, u) {                       // point on a root at 0..1 of its length
      var f = u * d.nSeg, i0 = Math.min(Math.floor(f), d.nSeg - 1), fr = f - i0, a = d.pts[i0], b = d.pts[i0 + 1];
      return { x: a.x + (b.x - a.x) * fr, y: a.y + (b.y - a.y) * fr, tx: b.x - a.x, ty: b.y - a.y };
    }
    function updateRoots(p) {
      Object.assign(rootParams, p || {});
      var len = rootParams.len, sp = rootParams.spread, th = rootParams.thick, wv = rootParams.wave;
      rootMat.color.setHex(col(rootParams.color)); hairMat.color.copy(rootMat.color);
      shadowMat.opacity = rootParams.color === 'shrivel' ? 0.2 : 0.5;                 // on pale dry soil a dark rim would read as a crack
      var latVisible = Math.round(NLAT * (1 - rootParams.sparse));
      var tapD = maxDepth * len, shown = [];
      defs.forEach(function (d) {
        var pts = d.pts, n = d.nSeg, i, hide = false;
        if (d.kind === 'tap') {
          for (i = 0; i <= n; i++) { var s = i / n; pts[i].x = tapX(s, tapD) + Math.sin(s * 22 + 1) * wv * 0.03; pts[i].y = -s * tapD; }
        } else {
          var owner = d.kind === 'lat' ? d : defs[d.parent];
          hide = owner.idx >= latVisible || len < 0.06;
          var bx, by, sideDir = owner.side;
          if (d.kind === 'lat') { bx = tapX(d.t, tapD); by = -d.t * tapD; }
          else { var bp = along(defs[d.parent], d.s); bx = bp.x; by = bp.y; }
          var Ll = d.len * len * (d.kind === 'lat' ? sp : sp * 0.9) * 1.05;
          for (i = 0; i <= n; i++) {
            var u = i / n, a = d.ang + d.bend * u * u * (d.kind === 'lat' ? 1.4 : 1) + Math.sin(u * 4.5 + d.ph) * d.wig;    // grows out, wanders, then curves down
            var wx = Math.sin(u * 9 + d.ph) * wv * 0.035, wy = Math.cos(u * 8 + d.ph) * wv * 0.025;
            var px = i === 0 ? bx : pts[i - 1].x + sideDir * (Ll / n) * Math.cos(a), py = i === 0 ? by : pts[i - 1].y - (Ll / n) * Math.sin(a);
            if (i > 0) { px += Math.sin(u * 5 + d.ph) * 0.004; }
            pts[i].x = clampX(px + (i ? wx / n : 0), py); pts[i].y = Math.max(-maxDepth, py + (i ? wy / n : 0));
          }
        }
        d.mesh.visible = d.shade.visible = !hide;
        if (!hide) {
          var r0 = d.r0 * th * (0.55 + 0.45 * Math.min(1, len + 0.25)), r1 = d.r1 * th;
          d.rad = r0;
          d.tube.update(pts, function (t) { return (r0 + (r1 - r0) * Math.pow(t, 0.8)) * (1 - 0.4 * wv * Math.abs(Math.sin(t * 7))); });   // shrivelled roots get uneven
          shown.push(d);
        }
      });

      /* root hairs: many on a healthy, well-watered root; few and short on a dry or weak one */
      var Rh = U.rng(4242), nh = 0, dens = (1 - rootParams.sparse * 0.7) * (1 - 0.75 * Math.min(1, wv)) * Math.max(0.2, Math.min(1, len * 1.4));
      shown.forEach(function (d) {
        var cnt = Math.round((d.kind === 'tap' ? 26 : d.kind === 'lat' ? 18 : 9) * dens);
        for (var h = 0; h < cnt && nh < MAXH; h++) {
          var u = 0.15 + Math.pow(Rh(), 0.6) * 0.82, q = along(d, u), tl = Math.hypot(q.tx, q.ty) || 1;
          var side = Rh() < 0.5 ? 1 : -1, nx = -q.ty / tl * side, ny = q.tx / tl * side, tx = q.tx / tl, ty = q.ty / tl;
          var L = (0.022 + Rh() * 0.04) * (1 - 0.5 * Math.min(1, wv)) * Math.min(1.15, th), bend = (Rh() - 0.3) * 0.6, z = (Rh() - 0.5) * 0.012;
          var mx = q.x + (nx + tx * 0.35) * L * 0.5, my = q.y + (ny + ty * 0.35) * L * 0.5;
          var ex = mx + (nx + tx * (0.35 + bend)) * L * 0.5, ey = my + (ny + ty * (0.35 + bend)) * L * 0.5 - 0.006;
          var k = nh * 12;
          hairPos.set([q.x, q.y, z, mx, my, z, mx, my, z, ex, ey, z], k);
          nh++;
        }
      });
      hairGeo.setDrawRange(0, nh * 4); hairGeo.attributes.position.needsUpdate = true;
      hairs.visible = nh > 0;

      /* soil crumbs: two thirds sit on top of roots, the rest are scattered over the cut face */
      var Rg = U.rng(909);
      for (var gi = 0; gi < NGR; gi++) {
        var size = 0.006 + Rg() * 0.012, zf;
        if (shown.length && gi < NGR * 0.66) {
          var d = shown[(Rg() * shown.length) | 0], q2 = along(d, 0.05 + Rg() * 0.9), r = d.rad || 0.01;
          gp.set(q2.x + (Rg() - 0.5) * r * 2.2, q2.y + (Rg() - 0.5) * r * 2.2, r * 0.75 + size * 0.3);
        } else {
          var yy = -Rg() * maxDepth; gp.set(clampX((Rg() * 2 - 1) * 0.8, yy), yy, 0.004);
        }
        gq.setFromEuler(ge.set(Rg() * 3, Rg() * 3, Rg() * 3)); gs.set(size, size * (0.6 + Rg() * 0.4), size * 0.5);
        gm.compose(gp, gq, gs); grains.setMatrixAt(gi, gm);
      }
      grains.instanceMatrix.needsUpdate = true;
      Lab.loop.wake();
    }

    /* --- the plant (2026-12-09, redrawn after the user's picture of a mung bean seedling) ---
       Like a real mung bean seedling: two fleshy seed leaves (cotyledons) low on the stem, one opposite pair of
       heart-shaped first leaves, then leaves with three leaflets, and a small bud of folded leaves at the tip.
       The five leaf units keep the old order and fall-off thresholds, so Lab.logic.exp1 works unchanged. */
    var plantG = new T.Group(); plantG.position.set(0, soilTop, 0); g.add(plantG);
    var stemMat = M.std(PAL.stemGreen, { roughness: 0.55 });
    var stemTube = new P.TubeGeo(14, 8);
    var stem = new T.Mesh(stemTube.geometry, stemMat); stem.castShadow = true; plantG.add(stem);
    var bud = new T.Mesh(new T.SphereGeometry(1, 10, 8), M.std(PAL.lightGreen, { roughness: 0.6 })); bud.castShadow = true; plantG.add(bud);
    var heartGeo = P.leaf({ length: 1, width: 0.95, cup: 0.28, tip: 0.3, shape: 'heart' });
    var ovateGeo = P.leaf({ length: 1, width: 0.82, cup: 0.25, tip: 0.3, shape: 'ovate' });
    var petGeo = new T.CylinderGeometry(0.011, 0.017, 1, 6); petGeo.translate(0, 0.5, 0);
    var cotyMat = M.std(0x9cc65a, { roughness: 0.45 });
    var cotys = [-1, 1].map(function (sd) {                                      // the two fleshy seed leaves, half a bean each
      var c = new T.Mesh(P.ellipsoid(0.085, 0.045, 0.06, 14), cotyMat); c.castShadow = true; plantG.add(c); return { m: c, sd: sd };
    });
    /* leaf units: kind 'single' (heart-shaped first leaf), 'tri' (three leaflets), 'tip' (folded young leaves) */
    var UNITS = [{ t: 0.4, kind: 'single', yaw: 0.25 }, { t: 0.4, kind: 'single', yaw: 0.25 + Math.PI }, { t: 0.64, kind: 'tri', yaw: -1.05 }, { t: 0.84, kind: 'tri', yaw: -2.35 }, { t: 0.985, kind: 'tip', yaw: 0.9 }];
    var Rl = U.rng(77), leaves = [];
    UNITS.forEach(function (u, k) {
      var yaw = new T.Group(), arm = new T.Group();
      var pet = new T.Mesh(petGeo, stemMat); pet.castShadow = true;
      var lm = M.leafy(M.std(0xffffff, { map: M.tex.leaf('bean'), color: PAL.green, roughness: 0.5, side: T.DoubleSide }));
      var blades = [];
      function addBlade(geo, side, rel) {                                       // side: 0 the end leaflet, ±1 the side leaflets
        var hold = new T.Group(), b = new T.Mesh(geo, lm); b.castShadow = true; b.receiveShadow = true; b.rotation.y = -Math.PI / 2;
        hold.add(b); arm.add(hold); blades.push({ hold: hold, b: b, side: side, rel: rel });
      }
      if (u.kind === 'single') addBlade(heartGeo, 0, 1);
      else if (u.kind === 'tri') { addBlade(ovateGeo, 0, 0.78); addBlade(ovateGeo, -1, 0.66); addBlade(ovateGeo, 1, 0.66); }
      else { addBlade(ovateGeo, -1, 0.3); addBlade(ovateGeo, 1, 0.3); }
      arm.add(pet); yaw.add(arm); plantG.add(yaw);
      leaves.push({ yaw: yaw, arm: arm, pet: pet, blades: blades, mat: lm, kind: u.kind, t: u.t, tone: 0.9 + Rl() * 0.14, yawAng: u.yaw + (Rl() - 0.5) * 0.25, fx: (Rl() - 0.5) * 0.9, fz: -0.08 - Rl() * 0.5, drop: 0.12 + k * 0.15 });
    });

    var P0 = { height: 10, leafScale: 1, leafColor: 'green', stemColor: 'stemGreen', stem: 1, droop: 0, wilt: 0, leafDrop: 0, rot: 0 };
    var cur = Object.assign({}, P0), stemPts = [], i0;
    for (i0 = 0; i0 <= 14; i0++) stemPts.push({ x: 0, y: 0, z: 0 });
    var tmpC = new T.Color(), tmpC2 = new T.Color(), time = 0;

    function stemAt(t) {
      var f = t * 14, i = Math.min(13, Math.floor(f)), fr = f - i, a = stemPts[i], b = stemPts[i + 1];
      return { x: a.x + (b.x - a.x) * fr, y: a.y + (b.y - a.y) * fr, z: a.z + (b.z - a.z) * fr };
    }
    function layoutStem() {
      var H = cur.height * 0.1, N = 14, x = 0, y = 0, z = 0, lean = 0.04, dir = 1, i, t, a;
      stemPts[0].x = 0; stemPts[0].y = 0; stemPts[0].z = 0;
      for (i = 0; i < N; i++) {                                                 // a living stem is never quite straight: a soft S curve
        t = (i + 0.5) / N; a = lean + 0.09 * Math.sin(t * 5.2 + 0.4) * (1 - cur.droop) + dir * cur.droop * (0.1 + 1.55 * t * t) + Math.sin(time * 1.1 + t * 2) * 0.012 * (1 - cur.droop);
        x += Math.sin(a) * H / N; y += Math.cos(a) * H / N; z = 0.03 * Math.sin(t * 3.1);
        stemPts[i + 1].x = x; stemPts[i + 1].y = y; stemPts[i + 1].z = z;
      }
      var r0 = 0.042 * cur.stem;
      stemTube.update(stemPts, function (tt) { return r0 * (1 - 0.45 * tt) + 0.004; });
      var tip = stemPts[N]; bud.position.set(tip.x, tip.y, tip.z); bud.scale.setScalar(0.03 * cur.stem + 0.012);
      bud.visible = cur.droop < 0.9;
      var cp = stemAt(0.05), cs = 0.75 + 0.25 * Math.min(1.4, cur.leafScale), fall = U.clamp01(cur.leafDrop / 0.12);     // the seed leaves sit just above the soil
      cotys.forEach(function (c) {
        c.m.visible = fall < 1; c.m.position.set(cp.x + c.sd * (0.075 + 0.04 * fall) * cs, Math.max(0.03, cp.y - 0.04 * fall), cp.z + 0.02);
        c.m.rotation.set(0.2, 0.15 * c.sd, c.sd * (0.35 + 0.6 * cur.droop + 0.4 * fall)); c.m.scale.setScalar(cs * (1 - 0.3 * fall));
      });
    }
    function layoutLeaves() {
      var ls = cur.leafScale, wilt = cur.wilt, droop = cur.droop;
      leaves.forEach(function (L, k) {
        var t = L.t, pt = stemAt(t), sz = (1.06 - 0.24 * t) * ls;
        var f = U.clamp01((cur.leafDrop - L.drop) / 0.18);                    // fallen amount 0..1
        var tip = L.kind === 'tip', petLen = tip ? 0.03 : (L.kind === 'tri' ? 0.3 : 0.17) * Math.max(0.6, ls) * (1 - 0.25 * t) + 0.04;
        var el = U.lerp(tip ? 1.15 : L.kind === 'single' ? 0.55 : 0.62, -1.3, U.clamp01(droop * (0.75 + 0.25 * t) + wilt * 0.2));
        el += Math.sin(time * 1.3 + k * 1.7) * 0.03 * (1 - droop);
        L.yaw.position.set(U.lerp(pt.x, L.fx, f), U.lerp(pt.y, 0.03 + k * 0.004, f), U.lerp(pt.z, L.fz, f));
        L.yaw.rotation.y = L.yawAng + f * 1.5;
        L.arm.rotation.z = U.lerp(el - Math.PI / 2, -Math.PI / 2 + 0.08, f);
        var pl = petLen * (1 - 0.75 * f);
        L.pet.scale.set(1, pl, 1);
        L.blades.forEach(function (B) {
          B.hold.position.y = pl;
          B.hold.rotation.x = B.side * (tip ? 0.35 : 1.25 + 0.3 * wilt);            // side leaflets spread out from the leaf stalk
          B.hold.rotation.y = 0.75 * Math.cos(L.yaw.rotation.y) * (1 - droop);    // turn the leaf face a little towards the viewer, so it is not seen edge-on
          B.b.position.y = B.side ? 0.02 : (L.kind === 'tri' ? 0.05 : 0);            // the end leaflet sits on a short stalk of its own
          B.b.scale.setScalar(0.52 * sz * B.rel * (1 - 0.15 * f));
          B.b.morphTargetInfluences[0] = U.clamp01((tip ? 0.55 : 0) + wilt + f * 0.6);   // the tip leaves are still folded
        });
        L.yaw.visible = true;
      });
    }
    function layoutColors() {
      var lc = col(cur.leafColor), sc = col(cur.stemColor);
      leaves.forEach(function (L) { tmpC.setHex(lc).multiplyScalar(L.tone); if (L.kind === 'tip') tmpC.lerp(tmpC2.setHex(PAL.lightGreen), 0.4); L.mat.color.copy(tmpC); });
      tmpC.setHex(sc); if (cur.rot > 0) tmpC.lerp(tmpC2.setHex(PAL.black), U.clamp01(cur.rot)); stemMat.color.copy(tmpC);
      bud.material.color.setHex(lc).multiplyScalar(1.1);
      cotyMat.color.setHex(lc).lerp(tmpC2.setHex(0xc9c463), 0.45);
    }

    var api = {
      group: g, PAL: PAL, soilTopY: soilTop, plantGroup: plantG, rootMat: rootMat, rootsGroup: rootsG,
      get soilState() { return state; },
      setSoil: setSoil,
      /* p: {height(cm), leafScale, leafColor, stemColor, stem, droop, wilt, leafDrop, rot, root:{len,spread,thick,sparse,wave,color}} */
      set: function (p) {
        p = p || {};
        Object.keys(p).forEach(function (k) { if (k !== 'root') cur[k] = p[k]; });
        layoutStem(); layoutLeaves(); layoutColors();
        if (p.root) updateRoots(p.root);
        Lab.loop.wake();
      },
      /* blend two parameter sets a→b by k (0..1); colours are mixed in RGB */
      blend: function (a, b, k) {
        var out = {}, keys = ['height', 'leafScale', 'stem', 'droop', 'wilt', 'leafDrop', 'rot'];
        keys.forEach(function (n) { out[n] = U.lerp(a[n], b[n], k); });
        out.leafColor = new T.Color(col(a.leafColor)).lerp(new T.Color(col(b.leafColor)), k).getHex();
        out.stemColor = new T.Color(col(a.stemColor)).lerp(new T.Color(col(b.stemColor)), k).getHex();
        out.root = {};
        ['len', 'spread', 'thick', 'sparse', 'wave'].forEach(function (n) { out.root[n] = U.lerp(a.root[n], b.root[n], k); });
        out.root.color = new T.Color(col(a.root.color)).lerp(new T.Color(col(b.root.color)), k).getHex();
        return out;
      },
      idle: function (t) { time = t; layoutStem(); layoutLeaves(); },
      /* fixed generous box around pot + plant, used for drop zones */
      zoneBox: function () {
        var p = g.position; return new T.Box3(new T.Vector3(p.x - 1.15, 0, p.z - 1.05), new T.Vector3(p.x + 1.15, 2.7, p.z + 1.1));
      },
      /* where things poured into the pot should land (world) */
      soilPoint: function () { return new T.Vector3(g.position.x, soilTop + 0.05, g.position.z - 0.1); }
    };
    api.set(Object.assign({}, P0, { root: { len: 0.62, spread: 1, thick: 1, sparse: 0, wave: 0, color: 'cream' } }));
    return api;
  }

  Lab.models.beanPot = beanPot;
  Lab.models.PAL = PAL;
  Lab.models.POT = POT;
})(window.Lab);
