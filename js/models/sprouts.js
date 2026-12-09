/* Lab.models.sproutPot(kind) – one pot of Experiment 6: the half-cut flower pot of Experiment 1 (roots show on the cut face) with one sample on the soil
   that turns into a small plant and then a grown plant. kind: 0 bean seed, 1 sweet potato root, 2 potato tuber with eyes, 3 kalanchoe leaf. Each follows four stages (2026-12-09, after the user's reference picture).
   setLife(t): t = 0 the sample as it was put in, t = 1 the plantlet has formed (day 14), t = 2 the grown plant. 1 unit = 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  var CREAM = 0xf4ecd6, GREEN = 0x4da43e;
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }

  /* the specimen at t = 0, and how each kind behaves; positions are local to the soil surface (y = 0), z < 0 is the back half of the pot */
  Mo.sproutPot = function (kind) {
    var pot = Mo.beanPot(), g = pot.group, soil = pot.soilTopY, root = new T.Group(); root.position.y = soil; g.add(root);
    pot.plantGroup.visible = false; pot.rootsGroup.visible = false;             // the mung bean of Experiment 1 is not used here
    var mat = function (c, o) { return M.std(c, Object.assign({ roughness: 0.6 }, o || {})); };
    var live = new T.Group(); root.add(live);                                    // everything that changes with t is rebuilt into this group
    var spec = new T.Group(); root.add(spec);
    var cut = 0.012;                                                             // roots are drawn on the cut face, just in front of the soil

    /* ---- the sample (2026-12-09, redrawn after the user's reference picture: four rows, four stages each) ---- */
    function add(geo, m, parent) { var o = new T.Mesh(geo, m); (parent || spec).add(o); return o; }
    var seed, tuber, TC, TR, eyes = [], kLeaf, kRib, kMat, notches = [];
    if (kind === 0) {                                                            // a plump green mung bean with its white scar, lying on the soil
      seed = new T.Group(); seed.position.set(0.02, 0.1, -0.24); spec.add(seed);
      add(P.ellipsoid(0.17, 0.12, 0.12, 20), mat(0x76b041, { roughness: 0.3 }), seed);
      var hil = add(P.ellipsoid(0.06, 0.018, 0.024, 10), mat(0xf3efdc, { roughness: 0.5 }), seed); hil.position.set(-0.02, 0.1, 0.06); hil.rotation.x = 0.55;
    }
    if (kind === 1) {                                                            // a whole sweet potato on the soil: red-purple skin, pointed ends, small marks
      TC = V(0, 0.1, -0.3);
      tuber = new T.Group(); tuber.position.copy(TC); tuber.rotation.z = 0.08; spec.add(tuber);
      var skin = mat(0xb04a70, { roughness: 0.5 });
      add(P.ellipsoid(0.42, 0.2, 0.21, 26), skin, tuber);
      [-1, 1].forEach(function (sd) { var tp = add(new T.ConeGeometry(0.1, 0.17, 14), skin, tuber); tp.rotation.z = -sd * Math.PI / 2; tp.position.x = sd * 0.44; });
      for (var li = 0; li < 12; li++) { var u0 = -0.34 + li * 0.062, th0 = 0.35 + (li % 3) * 0.4, f0 = Math.sqrt(1 - u0 * u0 / 0.1764), dm = add(P.ellipsoid(0.018, 0.004, 0.005, 6), mat(0x83324f), tuber); dm.position.set(u0, 0.201 * f0 * Math.cos(th0), 0.211 * f0 * Math.sin(th0)); dm.rotation.x = th0; }
      tuber.updateMatrix();
    }
    if (kind === 2) {                                                            // a potato on the soil with its eyes: three on top, two low near the soil
      TC = V(0, 0.13, -0.3); TR = V(0.4, 0.28, 0.3);
      tuber = add(P.ellipsoid(TR.x, TR.y, TR.z, 26), mat(0xd2a862, { roughness: 0.85 })); tuber.position.copy(TC);
      [[0.6, 2.5], [0.45, 0.45], [0.85, 1.45], [1.95, 0.35], [1.95, 2.8]].forEach(function (a) {
        var p = surf(a[0], a[1], 1), e = add(P.ellipsoid(0.034, 0.02, 0.034, 8), mat(0x8a6438)); e.position.copy(p); eyes.push({ p: p, n: surfN(p), m: e, a: a });
      });
    }
    if (kind === 3) {                                                            // a thick kalanchoe leaf with a notched (scalloped) edge, lying tilted on the soil
      var LL = 0.62, WW = 0.33, sh = new T.Shape(), NS = 140;
      function edge(a) { var r = 1 - 0.07 * Math.pow(1 - Math.abs(Math.sin(7 * a)), 3); return [LL * Math.cos(a) * r, WW * Math.sin(a) * r]; }
      for (var si = 0; si <= NS; si++) { var ep = edge(si / NS * Math.PI * 2); if (si === 0) sh.moveTo(ep[0], ep[1]); else sh.lineTo(ep[0], ep[1]); }
      var kg = new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 });
      kg.rotateX(-Math.PI / 2); kg.translate(0, -0.02, 0); kg.computeVertexNormals();
      kMat = mat(0x5f9e44, { roughness: 0.4 });
      kLeaf = add(kg, kMat); kLeaf.position.set(0, 0.07, -0.38); kLeaf.rotation.set(0.3, 0.15, 0); kLeaf.updateMatrix();
      var rib = []; for (var ri = 0; ri <= 6; ri++) rib.push(V(-0.56 + ri * 0.187, 0.042, 0));
      kRib = add(new T.TubeGeometry(new T.CatmullRomCurve3(rib), 12, 0.012, 5, false), mat(0x9ccc65, { roughness: 0.5 }), kLeaf);
      /* plantlets grow at six notches; three of them (spread along the leaf) live on as the young plants of stage 4 */
      [[1, 1], [3, 0], [5, 1], [9, 0], [11, 1], [13, 0]].forEach(function (d) {
        var e = edge(d[0] * Math.PI / 7); notches.push({ p: V(e[0] * 0.98, 0.04, -e[1] * 0.98).applyMatrix4(kLeaf.matrix), surv: !!d[1], i: d[0] });
      });
    }
    function surf(phi, th, out) { return V(TR.x * Math.sin(phi) * Math.cos(th), TR.y * Math.cos(phi), TR.z * Math.sin(phi) * Math.sin(th)).multiplyScalar(out).add(TC); }
    function surfN(p) { return V((p.x - TC.x) / (TR.x * TR.x), (p.y - TC.y) / (TR.y * TR.y), (p.z - TC.z) / (TR.z * TR.z)).normalize(); }
    function onTuber(u, th, out) { var f = Math.sqrt(Math.max(0, 1 - u * u / 0.1764)); return V(u, 0.2 * f * Math.cos(th) * out, 0.21 * f * Math.sin(th) * out).applyMatrix4(tuber.matrix); }
    spec.traverse(function (o) { if (o.isMesh) o.castShadow = true; });

    /* ---- growth ---- */
    var rootMat = mat(CREAM, { roughness: 0.55 });
    function lm(c) { return M.leafy(mat(c, { side: T.DoubleSide, roughness: 0.5 })); }
    var MAT = {
      stem: mat(kind === 1 ? 0x8e4a78 : kind === 2 ? 0x7fa443 : 0x8fbf5a), hypo: mat(0xd4e2a8, { roughness: 0.5 }),
      leaf: lm(kind === 2 ? 0x4f8f38 : kind === 3 ? 0x6cae4c : kind === 1 ? 0x5da03a : GREEN), young: lm(0x86506e),
      coty: mat(0xc5d97a, { roughness: 0.45 }), white: mat(0xf0e6cc, { roughness: 0.5 }), greenSprout: mat(0x7aa646, { roughness: 0.5 }),
      crack: mat(0x3c5a26), coat: mat(0x7d8a3a, { roughness: 0.7 }), bud: mat(0xa0527e, { roughness: 0.5 }), hair: mat(0xe6d9bc, { roughness: 0.6 })
    };
    var geoCache = {};
    function shared(key, make) { if (!geoCache[key]) { geoCache[key] = make(); geoCache[key].userData.shared = true; } return geoCache[key]; }
    function leafGeo(shape) {
      return shared('leaf' + shape, function () {
        var o = { heart: { width: 0.85, shape: 'heart', cup: 0.22, tip: 0.22 }, oval: { width: 0.6, shape: 'oval', cup: 0.25, tip: 0.18 }, ovate: { width: 0.78, shape: 'ovate', cup: 0.25, tip: 0.2 }, round: { width: 0.95, shape: 'round', cup: 0.35, tip: 0.04 } }[shape];
        return P.leaf(Object.assign({ length: 1, su: 6, sv: 10 }, o));
      });
    }
    function tube(pts, r0, r1, m) {
      var c = new T.CatmullRomCurve3(pts), segs = Math.max(4, pts.length * 3), geo = new T.TubeGeometry(c, segs, r0, 6, false);
      if (r1 != null && r1 !== r0) { var pos = geo.attributes.position, n = segs + 1, ring = 7; for (var i = 0; i < n; i++) { var k = 1 - (1 - r1 / r0) * (i / (n - 1)), cc = c.getPointAt(i / (n - 1)); for (var j = 0; j < ring; j++) { var idx = i * ring + j; pos.setXYZ(idx, cc.x + (pos.getX(idx) - cc.x) * k, cc.y + (pos.getY(idx) - cc.y) * k, cc.z + (pos.getZ(idx) - cc.z) * k); } } }
      var m2 = new T.Mesh(geo, m); live.add(m2); return m2;
    }
    function ball(p, r, m) { var b = new T.Mesh(shared('ball', function () { return new T.SphereGeometry(1, 10, 8); }), m); b.position.copy(p); b.scale.setScalar(r); live.add(b); return b; }
    /* holder at p whose local -z points along angle ang around the stem (0 = +x, π/2 = towards the viewer) */
    function holder(p, ang, roll) { var h = new T.Group(); h.position.copy(p); h.rotation.order = 'YXZ'; h.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang)); h.rotation.z = roll || 0; live.add(h); return h; }
    /* a leaf blade with its base at p, length len, raised by pitch, its face turned a little towards the viewer */
    function blade(shape, p, len, ang, pitch, m) {
      if (len < 0.006) return null;
      var h = holder(p, ang, -0.8 * Math.cos(ang)), b = new T.Mesh(leafGeo(shape), m || MAT.leaf); b.rotation.x = -Math.PI / 2 + pitch; b.scale.setScalar(len); b.castShadow = true; h.add(b); return h;
    }
    /* a fleshy seed leaf of the bean (half a bean), its base at p */
    function coty(p, size, ang, pitch) {
      var h = holder(p, ang), c = new T.Mesh(shared('coty', function () { return P.ellipsoid(0.065, 0.03, 0.1, 12); }), MAT.coty);
      c.rotation.x = pitch; c.position.set(0, Math.sin(pitch) * 0.09 * size, -Math.cos(pitch) * 0.09 * size); c.scale.setScalar(size); c.castShadow = true; h.add(c);
    }
    function clear() {
      live.traverse(function (o) { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
      while (live.children.length) live.remove(live.children[0]);
    }
    function roots(len, lat, x0, spread) {                                        // on the cut face: a main root going down and side roots
      if (len <= 0.01) return;
      var top = V(x0, -0.03, cut), pts = [top, V(x0 + 0.03, -len * 0.35, cut), V(x0 - 0.02, -len * 0.7, cut), V(x0 + 0.02, -len, cut)];
      tube(pts, 0.022, 0.007, rootMat);
      for (var i = 0; i < lat; i++) {
        var y = -0.1 - (i / Math.max(1, lat)) * (len - 0.12), sd = i % 2 ? 1 : -1, sn = Math.sin((i + 1) * 1.3), L = (0.14 + 0.2 * sn * sn) * (spread || 1) * (0.6 + 0.4 * cl(len));
        tube([V(x0, y, cut), V(x0 + sd * L * 0.5, y - 0.07, cut), V(x0 + sd * L, y - 0.18, cut)], 0.011, 0.004, rootMat);
      }
    }
    function fineRoots(xs, len, y0) {                                              // many thin roots hanging from a tuber, on the cut face
      xs.forEach(function (x, i) { if (len < 0.01) return; var sd = i % 2 ? 1 : -1, l = len * (0.7 + 0.3 * Math.sin(i * 2.3)); tube([V(x, y0, cut), V(x + sd * 0.05, y0 - l * 0.5, cut), V(x + sd * 0.1, y0 - l, cut)], 0.012, 0.004, rootMat); });
    }
    /* a stem from base, height H, leaning by sway; hook (0 … 1) bends the top over like a young bean that pushes up through the soil */
    function stem(base, H, sway, r, m, hook) {
      if (H <= 0.01) return { tip: base.clone(), pts: [base.clone()] };
      var pts = [base.clone()], n = 10, x = base.x, y = base.y, th = 0, step = H / n;
      for (var i = 1; i <= n; i++) {
        var k = i / n; th = sway * 0.6 * k + (hook || 0) * 2.6 * Math.max(0, (k - 0.55) / 0.45);
        x += Math.sin(th) * step; y += Math.cos(th) * step; pts.push(V(x, y, base.z + 0.02 * Math.sin(k * 3)));
      }
      tube(pts, r, r * 0.65, m || MAT.stem); return { tip: pts[n], pts: pts };
    }
    function pointOn(pts, k) { if (pts.length < 2) return pts[0].clone(); var f = cl(k) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); }
    function dirOn(pts, k) { if (pts.length < 2) return V(0, 1, 0); return pointOn(pts, k + 0.02).sub(pointOn(pts, k - 0.04)).normalize(); }
    function angOf(d) { return Math.atan2(d.z, d.x); }
    function lerp(a, b, k) { return a + (b - a) * k; }
    /* a potato leaf: a stalk with pairs of oval leaflets and one at the end */
    function compound(p, len, ang, pitch, pairs) {
      if (len < 0.02) return;
      var dir = V(Math.cos(ang) * Math.cos(pitch), Math.sin(pitch), Math.sin(ang) * Math.cos(pitch)), end = p.clone().addScaledVector(dir, len);
      tube([p, p.clone().addScaledVector(dir, len * 0.5).add(V(0, len * 0.06, 0)), end], 0.011, 0.006, MAT.stem);
      for (var q = 0; q < pairs; q++) { var at = p.clone().lerp(end, 0.38 + 0.55 * q / Math.max(1, pairs)), s = len * (0.42 + 0.08 * q); [-1, 1].forEach(function (sd) { blade('ovate', at, s, ang + sd * 1.15, pitch * 0.4 - 0.05, MAT.leaf); }); }
      blade('ovate', end, len * 0.5, ang, pitch * 0.5, MAT.leaf);
    }

    /* 1 seed → 2 the coat cracks, a thick white root curls into the soil → 3 the hooked stem pulls the closed seed leaves out, the empty coat
       stays on the soil → 4 the stem is straight, the seed leaves open and two heart-shaped true leaves spread above them → it grows on */
    function bean(t, e2) {
      var sw = ss(0, 0.25, t), up = ss(0.5, 0.78, t), straight = ss(0.8, 0.93, t), open = ss(0.84, 0.98, t), lv = ss(0.86, 1, t);
      var B = V(0.02, 0, -0.24);
      roots(t < 0.2 ? 0 : 0.1 + 0.4 * ss(0.2, 0.75, t) + 0.25 * ss(0.75, 1, t) + 0.25 * e2, Math.floor(cl((t - 0.45) * 2.5) * 6 + 4 * e2), B.x + 0.12 * (1 - up), 0.8 + 0.4 * e2);
      seed.visible = t < 0.5; seed.scale.setScalar(1 + 0.2 * sw); seed.rotation.z = 0.25 * ss(0.15, 0.4, t);
      if (t < 0.5) {
        var S = seed.position, s = 1 + 0.2 * sw;
        if (t > 0.15) { var ck = ss(0.15, 0.3, t); tube([V(S.x + 0.04 * s, S.y + 0.1 * s, S.z + 0.03), V(S.x + 0.11 * s, S.y + 0.07 * s, S.z + 0.06), V(S.x + 0.16 * s, S.y + 0.01, S.z + 0.05)], 0.009 * ck + 0.002, 0.006 * ck + 0.002, MAT.crack); }
        var rk = ss(0.17, 0.45, t);
        if (rk > 0) { var r0 = V(S.x + 0.16 * s, S.y - 0.01, S.z + 0.04); tube([r0, r0.clone().add(V(0.08 * rk, 0.03 * rk, 0.05 * rk)), r0.clone().add(V(0.13 * rk, -0.03 * rk, 0.11 * rk)), r0.clone().add(V(0.12 * rk, -0.13 * rk, 0.13 * rk))], 0.036, 0.018, rootMat); }
        return;
      }
      if (t < 1.6) { [[0.17, 0.4, 0.5], [0.23, -0.6, 2.2]].forEach(function (c) { var cp = new T.Mesh(shared('coat', function () { return P.ellipsoid(0.09, 0.03, 0.075, 10); }), MAT.coat); cp.position.set(B.x + c[0], 0.025, B.z + 0.06); cp.rotation.set(c[1], c[2], 0.3); live.add(cp); }); }
      MAT.hypo.color.setHex(0xd4e2a8).lerp(new T.Color(0x7cb342), ss(0.85, 1.1, t));
      MAT.coty.color.setHex(0xc5d97a).lerp(new T.Color(0x8fc04a), open).lerp(new T.Color(0xc9b55a), ss(1.2, 1.6, t));
      var Hh = 0.1 + 0.42 * up + 0.08 * e2, He = 0.28 * lv + 0.95 * e2, H = Hh + He, kN = Hh / H;
      var st = stem(B, H, 0.04, 0.042, MAT.hypo, 1 - straight), node = pointOn(st.pts, kN), d = dirOn(st.pts, kN);
      var a0 = angOf(d), p0 = Math.asin(Math.max(-1, Math.min(1, d.y))), cs = 1.5 * (1 - 0.4 * ss(1.2, 1.7, t));
      if (t < 1.7) [-1, 1].forEach(function (sd) { coty(node, cs, lerp(a0 + sd * 0.25, Math.PI / 2 + sd * 1.45, open), lerp(p0, 0.15, open)); });
      var td = dirOn(st.pts, 1), ta = angOf(td), tp = Math.asin(Math.max(-1, Math.min(1, td.y)));            // the first true leaves: folded inside at first, then a heart-shaped pair
      [-1, 1].forEach(function (sd) { blade('heart', st.tip, 0.06 + 0.28 * lv + 0.1 * e2, lerp(ta + sd * 0.3, Math.PI / 2 + sd * 1.3, lv), lerp(tp, 0.45, lv), MAT.leaf); });
      if (lv > 0.2) ball(st.tip, 0.02 + 0.01 * lv, MAT.leaf);
      var nodes = Math.floor(e2 * 4);                                             // later leaves have three leaflets
      for (var nd = 0; nd < nodes; nd++) { var pk = pointOn(st.pts, kN + (1 - kN) * (0.3 + 0.16 * nd)), a1 = nd % 2 ? 0.5 : 2.6; for (var lf = -1; lf <= 1; lf++) blade('heart', pk, 0.18 + 0.04 * nd, a1 + lf * 0.7, 0.35, MAT.leaf); }
    }

    /* 1 the root tuber → 2 purple buds on top and thin roots into the soil → 3 the buds grow into purple shoots with young leaves
       → 4 young vines with many green heart-shaped leaves, firm roots → longer vines */
    var SHOOTS = [[0.34, 0.1, 1, 0.5], [0.12, -0.3, 0, 0.9], [-0.1, 0.35, 1, -0.6], [-0.3, -0.2, 0, -1.1]];      // u along the tuber, angle from the top, main?, lean
    function sweet(t, e2) {
      var bud = ss(0.12, 0.42, t), sh = ss(0.45, 0.8, t), vine = ss(0.8, 1, t);
      var rr = ss(0.15, 0.5, t);
      if (rr > 0) for (var j = 0; j < 7; j++) { var p = onTuber(-0.36 + j * 0.12, 1.95 + 0.15 * (j % 2), 1), L = (0.08 + 0.05 * (j % 3)) * rr; tube([p, p.clone().add(V((j % 2 ? 0.4 : -0.4) * L, -0.2 * L, 0.5 * L)), p.clone().add(V((j % 2 ? 0.6 : -0.6) * L, -1.0 * L - 0.04, 0.7 * L))], 0.009, 0.004, MAT.hair); }
      fineRoots([-0.42, -0.28, -0.12, 0.04, 0.2, 0.34, 0.48], 0.32 * ss(0.15, 0.8, t) + 0.15 * vine + 0.25 * e2, -0.08);
      if (t > 0.7) { roots(0.3 + 0.3 * vine + 0.2 * e2, Math.floor(3 + 3 * vine), -0.2, 0.9); roots(0.25 + 0.3 * vine + 0.2 * e2, Math.floor(2 + 3 * vine), 0.3, 0.8); }
      MAT.stem.color.setHex(0x9a4f82).lerp(new T.Color(0x6f8a3c), 0.6 * vine + 0.2 * e2);
      SHOOTS.forEach(function (sd, i) {
        if (bud <= 0) return;
        var main = !!sd[2], base = onTuber(sd[0], sd[1], 0.97);
        var Hs = 0.05 + 0.06 * bud + (main ? 0.3 : 0.14) * sh + (main ? 0.12 : 0.16) * vine + (main ? 0.5 : 0.4) * e2;
        var s1 = stem(base, Hs, sd[3] * (0.2 + 0.5 * sh + 0.6 * vine + 0.6 * e2), 0.022 + 0.006 * vine, MAT.stem, 0.3 * (1 - sh));
        if (sh < 0.3) { [-1, 1].forEach(function (k) { blade('heart', s1.tip, 0.03 + 0.04 * bud, Math.PI / 2 + k * 1.2, 0.9, MAT.young); }); return; }   // the bud: two tiny curled leaves
        var nl = Math.floor((main ? 2 : 1) + (main ? 1.5 : 1) * sh + (main ? 1.6 : 1) * vine + 3 * e2);
        for (var q = 0; q < nl; q++) {
          var k = (q + 1) / (nl + 0.4), pq = pointOn(s1.pts, k), age = cl(vine * 1.4 - k * 0.6 + e2), len = (0.09 + 0.09 * sh + 0.09 * vine + 0.05 * e2) * (1 - 0.3 * k * (1 - vine)), wob = ((q * 7 + i * 3) % 5) / 4;
          blade('heart', pq, len, Math.PI / 2 + (q % 2 ? 1 : -1) * (0.7 + 0.6 * wob) + sd[3] * 0.35, 0.15 + 0.4 * wob, age > 0.45 ? MAT.leaf : MAT.young);
        }
        blade('heart', s1.tip, 0.05 + 0.04 * sh, Math.PI / 2 + sd[3] * 0.6, 0.9, MAT.young);
      });
    }

    /* 1 the tuber with its eyes → 2 sprouts: short sturdy green ones on the top eyes (light), long white ones on the low eyes (dark soil)
       → 3 roots from the base of the main sprout, a green leafy shoot rises → 4 a young plant with compound leaves → a bushy plant */
    function potato(t, e2) {
      var sp = ss(0.12, 0.45, t), gr = ss(0.48, 0.8, t), pl = ss(0.8, 1, t), wl = ss(0.15, 0.6, t), up = V(0, 1, 0);
      eyes.forEach(function (e) { e.m.scale.setScalar(1 + 0.4 * sp); });
      eyes.forEach(function (e, i) {
        if (sp <= 0) return;
        if (i < 3) {                                                             // green, stubby
          if (i === 1 && gr > 0) return;                                          // this one becomes the main shoot (below)
          if (i === 0 && pl > 0) return;                                          // and this one the second shoot
          var d = e.n.clone().add(up).normalize(), L = 0.05 + 0.08 * sp, a = e.p.clone(), b = a.clone().addScaledVector(d, L);
          tube([a, a.clone().addScaledVector(d, L * 0.5).add(V(0.008, 0, 0)), b], 0.045, 0.034, MAT.greenSprout); ball(b, 0.036, MAT.greenSprout);
          [-1, 1].forEach(function (k) { blade('oval', b, 0.055 * sp, Math.PI / 2 + k * 1.3, 0.8, MAT.leaf); });
        } else {                                                                  // white, long, creeping into the soil
          var n2 = V(e.n.x, 0, e.n.z).normalize(), L2 = 0.06 + 0.26 * wl, a2 = e.p.clone();
          tube([a2, a2.clone().addScaledVector(n2, L2 * 0.4).add(V(0, 0.01, 0)), a2.clone().addScaledVector(n2, L2 * 0.8).add(V(0, -0.01, 0)), a2.clone().addScaledVector(n2, L2).add(V(0, -0.05, 0))], 0.03, 0.02, MAT.white);
          ball(a2.clone().addScaledVector(n2, L2 * 0.55).add(V(0, 0.02, 0)), 0.02 * wl, MAT.white);
        }
      });
      var m = eyes[1];
      if (gr > 0) {
        var rr = ss(0.5, 0.85, t);                                                // roots from the base of the sprout, over the tuber into the soil
        for (var j = 0; j < 4; j++) {
          var pts = [], nsg = Math.max(2, Math.ceil(7 * rr));
          for (var s = 0; s <= nsg; s++) { var k = (s / nsg) * rr; pts.push(surf(lerp(m.a[0], 1.75, k), m.a[1] + (j - 1.5) * 0.45 * k, 1.03)); }
          pts.push(pts[pts.length - 1].clone().add(V(0, -0.06 * rr, 0.02)));
          tube(pts, 0.012, 0.005, rootMat);
        }
        roots(0.15 + 0.4 * rr + 0.25 * pl + 0.2 * e2, Math.floor(rr * 5 + 3 * pl), 0.12, 1.0);
        fineRoots([-0.3, -0.12, 0.3, 0.42], 0.1 + 0.2 * pl + 0.15 * e2, -0.1);
        var H2 = 0.12 + 0.24 * gr + 0.24 * pl + 0.7 * e2, s2 = stem(m.p, H2, 0.06, 0.028 + 0.01 * pl, MAT.stem);
        var nl = 1 + Math.floor(2 * gr + 5 * pl + 4 * e2);
        for (var q = 0; q < nl; q++) { var kq = 0.35 + 0.6 * q / Math.max(1, nl), pq = pointOn(s2.pts, kq); compound(pq, (0.17 + 0.09 * gr + 0.14 * pl + 0.05 * e2) * (1.15 - 0.4 * kq), q * 2.4 + 0.3, 0.5 - 0.3 * kq, q === nl - 1 ? 1 : 2 + Math.floor(pl + 0.5 * e2)); }
        compound(s2.tip, 0.08 + 0.06 * gr + 0.06 * pl, Math.PI / 2, 1.1, 1);
      }
      if (pl > 0) {                                                               // stage 4: a second shoot from the other top eye
        var s3 = stem(eyes[0].p, 0.1 + 0.35 * pl + 0.5 * e2, -0.3, 0.024, MAT.stem), n3 = 1 + Math.floor(2 * pl + 3 * e2);
        for (var q3 = 0; q3 < n3; q3++) compound(pointOn(s3.pts, 0.4 + 0.55 * q3 / n3), 0.18 + 0.12 * pl, 3.4 + q3 * 2.3, 0.4, 2);
        compound(s3.tip, 0.1 + 0.04 * pl, Math.PI / 2, 1.1, 1);
      }
    }

    /* 1 the leaf on wet soil → 2 tiny buds and white rootlets at the notches → 3 plantlets with leaves on the edge, roots reach the soil
       → 4 the old leaf withers away; three plantlets stand on their own with roots in the soil → they grow on */
    function kalan(t, e2) {
      var bud = ss(0.12, 0.42, t), pl = ss(0.45, 0.8, t), wd = ss(0.8, 0.97, t), drop = ss(0.82, 1, t), up = V(0, 1, 0);
      kLeaf.visible = t < 0.985;
      kLeaf.scale.set(1 - 0.25 * wd, 1 - 0.6 * wd, 1 - 0.3 * wd);
      kMat.color.setHex(0x5f9e44).lerp(new T.Color(0xb7a24e), ss(0.76, 0.9, t)).lerp(new T.Color(0x7a5a3a), ss(0.88, 0.97, t));
      notches.forEach(function (nt, i) {
        var fade = nt.surv ? 1 : 1 - ss(0.82, 0.96, t);
        if (bud <= 0 || fade <= 0.02) return;
        var ground = V(nt.p.x * 1.05, 0, Math.max(-0.6, Math.min(-0.16, nt.p.z))), base = nt.surv ? nt.p.clone().lerp(ground, drop) : nt.p.clone();
        if (pl < 0.05) { ball(base.clone().add(V(0, 0.015, 0)), (0.012 + 0.016 * bud) * fade, MAT.greenSprout); }
        var Hp = (0.02 + 0.08 * pl + (nt.surv ? 0.14 * drop + 0.4 * e2 * (0.85 + 0.15 * Math.sin(i * 2)) : 0)) * fade;
        var sp = stem(base, Hp, 0.05 * Math.sin(i * 3), 0.01 + 0.006 * pl + 0.01 * e2, MAT.stem);
        var pairs = 1 + (pl > 0.5 ? 1 : 0) + (nt.surv && drop > 0.5 ? 1 : 0) + Math.floor(2 * e2);
        for (var pp = 0; pp < pairs; pp++) {
          var at = pointOn(sp.pts, pairs === 1 ? 1 : 0.35 + 0.65 * pp / (pairs - 1)), size = (0.04 + 0.04 * bud * (1 - pl) + 0.12 * pl + (nt.surv ? 0.06 * drop + 0.1 * e2 : 0)) * fade * (1 - 0.25 * (pairs - 1 - pp) / Math.max(1, pairs));
          [-1, 1].forEach(function (sd) { blade('round', at, size, (pp % 2 ? 0 : Math.PI / 2) + sd * Math.PI / 2 + i, 0.55, MAT.leaf); });
        }
        var r = (0.03 + 0.1 * ss(0.15, 0.7, t)) * fade;                         // the white rootlets hang from the notch down to the soil
        if (base.y > 0.01) for (var rl = -1; rl <= 1; rl++) tube([base.clone().add(V(0, -0.005, 0)), base.clone().add(V(0.015 * rl, -r * 0.5, 0.02)), base.clone().add(V(0.03 * rl, -Math.min(r, base.y + 0.02), 0.03))], 0.006, 0.003, rootMat);
        if (nt.surv && t > 0.6) {                                                 // on the cut face: the plantlet's own roots in the soil
          var rx = ground.x, rd = 0.06 + 0.16 * ss(0.6, 1, t) + 0.35 * e2;
          tube([V(rx, -0.02, cut), V(rx + 0.02, -rd * 0.5, cut), V(rx - 0.01, -rd, cut)], 0.012, 0.004, rootMat);
          [-1, 1].forEach(function (sd) { tube([V(rx, -0.05, cut), V(rx + sd * rd * 0.35, -0.05 - rd * 0.3, cut), V(rx + sd * rd * 0.5, -0.05 - rd * 0.6, cut)], 0.008, 0.003, rootMat); });
        }
      });
    }

    function life(t) {
      clear();
      var e2 = ss(1, 2, t);
      if (kind === 0) bean(t, e2); else if (kind === 1) sweet(t, e2); else if (kind === 2) potato(t, e2); else kalan(t, e2);
      Lab.loop.wake();
    }
    var built = 0; life(0); spec.visible = live.visible = false;                // the sample appears when the student puts it in the pot

    var api = {
      group: g, kind: kind, soilY: soil, life: 0,
      setLife: function (t) {                                                  // rebuild only when growth moves by 1 %: smooth to the eye, light on the computer
        api.life = t; var q = Math.round(t * 100) / 100; if (q === built) return; built = q; life(q);
      },
      showSample: function (b) { spec.visible = !!b; live.visible = !!b; Lab.loop.wake(); },
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); },
      /* the point the magnifier looks at, in the pot's local frame */
      lensPoint: function () { return [V(0, soil + 0.1, -0.2), V(0.3, soil + 0.05, -0.2), V(0, soil + 0.3, -0.22), V(0, soil + 0.12, -0.05)][kind]; },
      zoneBox: pot.zoneBox, soilPoint: pot.soilPoint, setSoil: pot.setSoil
    };
    return api;
  };
})(window.Lab);
