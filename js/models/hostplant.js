/* Host plant, leaf and ruler for Experiment 7 (1 unit = 10 cm).
   • Mo.leafPiece(length, {bites}): a leaf lying flat. Its blade starts at the origin and points to +x, the top side faces +y. With bites:true it can be gnawed:
     setBites(k), k = 0 whole … 1 badly eaten (the edge is cut away by an alpha map).
   • Mo.ruler(): natural length 1 along x, so a ruler put inside a scaled caterpillar group is as long as the caterpillar.
   • Mo.hostPlant(): a pot with a stem, a perch branch and four big leaves. leafA (the egg and feeding leaf) is at x 1 … 3.5, y about 1.75. It stands at the origin;
     the experiment moves the whole group. api.branchAt(u) = a point on the perch branch (u 0 … 1, local).
     Since 2026-11-15 the plant also has one flower on a side stem (the new butterfly drinks nectar there, scenario file 2.10); api.flowerAt = its centre (local). */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  /* a tapered branch through the given points; the curve is kept in userData for later use */
  function branch(pts, r0, r1, mat, n) {
    n = n || 14;
    var curve = new T.CatmullRomCurve3(pts), tube = new P.TubeGeo(n, 10);
    tube.update(curve.getPoints(n), function (t) { return r0 + (r1 - r0) * t; });
    var m = new T.Mesh(tube.geometry, mat); m.castShadow = true; m.userData.curve = curve; m.userData.noPick = true; return m;
  }

  Mo.leafPiece = function (length, o) {
    o = o || {};
    var g = new T.Group(), holder = new T.Group(); g.add(holder); holder.rotation.y = -Math.PI / 2;
    var geo = P.leaf({ length: length, width: length * 0.5, cup: 0.14, tip: 0.2, su: 8, sv: 14 });
    var mat = M.leafy(M.std(o.color || 0x4e8c38, { map: M.tex.leaf('bean'), roughness: 0.45, side: T.DoubleSide }));
    var W = 128, H = 256, cv, cx, alpha, bites = [], R = U.rng(o.seed || 5);
    /* the alpha map gives every leaf a finely toothed (serrated) edge, like the plant in the picture; with bites:true it is also gnawed */
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; cx = cv.getContext('2d');
    alpha = new T.CanvasTexture(cv); alpha.userData = { own: true }; mat.alphaMap = alpha; mat.alphaTest = 0.5;
    if (o.bites) {
      /* the caterpillar walks along the u = 1 edge and eats there (v 0.3 … 0.8): big bites out of that edge, and holes right through the blade beside it.
         They are sorted by v, so they appear where the caterpillar is at that moment. */
      for (var i = 0; i < 16; i++) bites.push({ side: i % 5 === 4 ? 0 : 1, v: 0.32 + 0.5 * (i / 15) + (R() - 0.5) * 0.06, r: 12 + R() * 9 });
      for (i = 0; i < 9; i++) {
        var hv = 0.31 + 0.5 * (i / 8) + (R() - 0.5) * 0.04, hu = 0.66 + R() * 0.16, blobs = [];     // close to the edge the caterpillar walks on (u = 1), at its place v
        for (var j = 0; j < 3; j++) blobs.push({ du: (R() - 0.5) * 12, dv: (R() - 0.5) * 16, r: 5 + R() * 6 });
        bites.push({ hole: true, u: hu, v: hv, blobs: blobs });
      }
      bites.sort(function (a, b) { return a.v - b.v; });
    }
    function teeth() {                                                // small saw teeth along both edges (u = 0 and u = 1), none at the stalk end
      cx.fillStyle = '#000';
      for (var y = H * 0.1; y < H * 0.97; y += 11) {
        cx.beginPath(); cx.moveTo(0, y); cx.lineTo(9, y + 9); cx.lineTo(0, y + 11); cx.closePath(); cx.fill();
        cx.beginPath(); cx.moveTo(W, y); cx.lineTo(W - 9, y + 9); cx.lineTo(W, y + 11); cx.closePath(); cx.fill();
      }
    }
    function paint(k) {
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); teeth(); cx.fillStyle = '#000';
      var n = cl(k) * bites.length;
      for (var i = 0; i < bites.length && i < Math.ceil(n); i++) {
        var b = bites[i], f = Math.min(1, n - i);
        if (b.hole) b.blobs.forEach(function (q) { cx.beginPath(); cx.arc(b.u * W + q.du, (1 - b.v) * H + q.dv, q.r * f, 0, 6.283); cx.fill(); });     // a hole through the leaf
        else { var r = b.r * (0.6 + 0.5 * cl(k)) * f; cx.beginPath(); cx.arc(b.side ? W : 0, (1 - b.v) * H, r, 0, 6.283); cx.fill(); }                   // a bite out of the edge
      }
      alpha.needsUpdate = true; Lab.loop.wake();
    }
    var blade = new T.Mesh(geo, mat); blade.rotation.x = -Math.PI / 2; blade.castShadow = true; blade.receiveShadow = true; blade.userData.noPick = true; holder.add(blade);
    paint(0);
    return { group: g, length: length, setBites: paint };
  };

  Mo.ruler = function () {
    var g = new T.Group(); g.name = 'ruler';
    var body = new T.Mesh(P.roundedBox(1.0, 0.03, 0.14, 0.012, 2), M.std(0xf2dd8a, { roughness: 0.55 })); body.castShadow = true; g.add(body);
    var im = new T.InstancedMesh(new T.BoxGeometry(0.006, 0.004, 0.05), M.std(0x3a2c1c, { roughness: 0.6 }), 21), m = new T.Matrix4(), q = new T.Quaternion();
    for (var i = 0; i <= 20; i++) { var tall = i % 5 === 0; m.compose(V(-0.48 + i * 0.048, 0.017, tall ? -0.035 : -0.05), q, V(1, 1, tall ? 1 : 0.55)); im.setMatrixAt(i, m); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
    g.traverse(function (o) { o.userData.noPick = true; });
    return g;
  };

  /* one open flower: five broad pink petals with fine veins, a ring of yellow stamens (painted once, shared by all flowers) */
  var flowerCache = {};
  function flowerTex() {
    if (flowerCache.tex) return flowerCache.tex;
    var S = 256, c = document.createElement('canvas'); c.width = c.height = S; var g = c.getContext('2d'), R = U.rng(913), m = S / 2;
    for (var k = 0; k < 5; k++) {
      var a = -Math.PI / 2 + k * Math.PI * 2 / 5;
      g.save(); g.translate(m, m); g.rotate(a);
      var gr = g.createLinearGradient(0, 0, 122, 0); gr.addColorStop(0, '#e9709f'); gr.addColorStop(0.4, '#f08db5'); gr.addColorStop(1, '#f5a9c7');
      g.fillStyle = gr; g.beginPath(); g.moveTo(6, 0); g.bezierCurveTo(40, -46, 124, -70, 124, -6); g.bezierCurveTo(126, 8, 120, 12, 118, 0); g.bezierCurveTo(124, 64, 40, 46, 6, 0); g.fill();
      g.strokeStyle = 'rgba(214,96,140,0.35)'; g.lineWidth = 1;                          // petal veins
      for (var v = -4; v <= 4; v++) { g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(60, v * 7, 112, v * 11); g.stroke(); }
      g.strokeStyle = 'rgba(160,60,100,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(6, 0); g.bezierCurveTo(40, -46, 124, -70, 124, -6); g.stroke();
      g.restore();
    }
    var cg = g.createRadialGradient(m, m, 2, m, m, 30); cg.addColorStop(0, '#d8e07a'); cg.addColorStop(1, 'rgba(240,200,120,0)'); g.fillStyle = cg; g.beginPath(); g.arc(m, m, 30, 0, 6.283); g.fill();
    for (var i = 0; i < 26; i++) {                                                     // stamens: thin pale threads with yellow tips
      var b = i / 26 * 6.283 + R() * 0.2, r = 22 + R() * 18, x = m + Math.cos(b) * r, y = m + Math.sin(b) * r;
      g.strokeStyle = 'rgba(250,236,190,0.9)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(m + Math.cos(b) * 8, m + Math.sin(b) * 8); g.lineTo(x, y); g.stroke();
      g.fillStyle = '#f2c51c'; g.beginPath(); g.arc(x, y, 2.8, 0, 6.283); g.fill();
    }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { shared: true };
    return (flowerCache.tex = t);
  }
  function flowerMat() { return M.std(0xffffff, { map: flowerTex(), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.55 }); }
  function flowerGeo() {                                              // a slightly cupped disc lying flat (facing +y), radius 0.42
    var geo = new T.CircleGeometry(0.42, 40, 0, Math.PI * 2), p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), r = Math.sqrt(x * x + y * y) / 0.42; p.setZ(i, 0.12 * r * r); }
    geo.rotateX(-Math.PI / 2); geo.computeVertexNormals(); return geo;
  }

  Mo.hostPlant = function () {
    var g = new T.Group(); g.name = 'hostPlant';
    var potMat = M.std(0xc77a52, { map: M.tex.terracotta(), roughness: 0.8, side: T.DoubleSide }), stemMat = M.std(0x76844a, { roughness: 0.65 });
    /* a plain clay pot with a thick rolled rim, as in the picture (same height and opening as before) */
    var pot = new T.Mesh(P.lathe([[0, 0], [0.6, 0], [0.63, 0.04], [0.79, 0.84], [0.85, 0.85], [0.885, 0.9], [0.9, 1.0], [0.885, 1.08], [0.86, 1.1], [0.74, 1.1], [0.7, 0.2], [0, 0.2]], 48), potMat);
    pot.castShadow = pot.receiveShadow = true; pot.userData.noPick = true; g.add(pot);
    var soil = new T.Mesh(new T.CircleGeometry(0.735, 32), M.std(0xffffff, { map: M.tex.soil('rich', 'top'), roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 1.0; soil.userData.noPick = true; g.add(soil);
    g.add(branch([V(0, 1.0, 0), V(0.05, 2.0, 0.02), V(0, 3.0, 0), V(0.12, 3.9, -0.04)], 0.1, 0.05, stemMat, 16));
    var perch = branch([V(0.02, 3.0, 0), V(0.9, 3.22, 0.05), V(1.9, 3.32, 0.1), V(2.9, 3.26, 0.1)], 0.07, 0.03, stemMat, 14); g.add(perch);
    g.add(branch([V(0.04, 1.55, 0.02), V(0.5, 1.65, 0.12), V(1.0, 1.75, 0.16)], 0.045, 0.03, stemMat, 8));
    g.add(branch([V(-0.02, 1.35, 0), V(-0.5, 1.45, 0.08), V(-0.95, 1.55, 0.12)], 0.045, 0.03, stemMat, 8));
    /* a leaf turned by yaw (around y) and lifted by pitch */
    function place(piece, pos, yaw, pitch) { var a = new T.Group(), b = new T.Group(); a.position.copy(pos); a.rotation.y = yaw; b.rotation.z = pitch; a.add(b); b.add(piece.group); g.add(a); return piece; }
    var leafA = place(Mo.leafPiece(2.5, { seed: 3 }), V(1.0, 1.75, 0.16), 0, 0);
    place(Mo.leafPiece(2.1, { seed: 4, color: 0x56953f }), V(-0.95, 1.55, 0.12), Math.PI, 0);
    place(Mo.leafPiece(1.7, { seed: 6, color: 0x4a873a }), V(0.1, 3.6, -0.05), 2.5, 0.55);
    place(Mo.leafPiece(1.4, { seed: 8, color: 0x56953f }), V(1.25, 3.26, 0.0), Math.PI / 2 + 0.2, 0.3);
    /* the flowers: a side stem to the left carries a small cluster like the picture: the nectar flower (FC, the butterfly drinks here), two more open flowers
       and some pink buds. All of them sit below or beside FC, so the butterfly that lands above FC never touches them. */
    var FC = V(-1.35, 2.78, 0.3);
    g.add(branch([V(-0.01, 2.25, 0), V(-0.7, 2.5, 0.12), V(-1.2, 2.62, 0.25), FC.clone().add(V(0, -0.06, 0))], 0.04, 0.025, stemMat, 10));
    var fork = V(-1.05, 2.58, 0.2), deco = new T.Group(); g.add(deco);
    function flower(at, size, tilt, turn) {
      var fl = new T.Group(); fl.position.copy(at); fl.rotation.set(tilt, turn, 0); fl.scale.setScalar(size); deco.add(fl);
      var disc = new T.Mesh(flowerGeo(), flowerMat()); fl.add(disc);
      var heart = new T.Mesh(P.ellipsoid(0.07, 0.05, 0.07, 12), M.std(0xd9d23a, { roughness: 0.5, emissive: 0xc9a400, emissiveIntensity: 0.2 })); heart.position.y = 0.05; fl.add(heart);
      return fl;
    }
    function bud(at, len, lean) {
      var b = new T.Group(); b.position.copy(at); b.rotation.set(lean[0], 0, lean[1]); deco.add(b);
      var body = new T.Mesh(P.ellipsoid(0.07, len, 0.07, 12), M.std(0xe8709a, { roughness: 0.45 })); body.position.y = len * 0.85; b.add(body);
      for (var i = 0; i < 5; i++) { var se = new T.Mesh(P.ellipsoid(0.025, 0.06, 0.04, 8), stemMat); var a = i * Math.PI * 2 / 5; se.position.set(Math.cos(a) * 0.045, len * 0.45, Math.sin(a) * 0.045); se.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); b.add(se); }
      return b;
    }
    function stalk(to) { g.add(branch([fork, fork.clone().lerp(to, 0.5).add(V(0, 0.08, 0)), to.clone().add(V(0, -0.04, 0))], 0.022, 0.016, stemMat, 6)); }
    flower(FC, 1.5, 0.45, 0);                                                                    // the nectar flower (the same place and size as before)
    var f2 = V(-1.62, 2.5, 0.42), f3 = V(-1.85, 2.86, 0.02);
    stalk(f2); flower(f2, 1.15, 0.75, 0.9); stalk(f3); flower(f3, 1.1, 0.3, 2.2);
    [[V(-1.0, 2.42, 0.48), 0.1, [0.5, 0.2]], [V(-1.35, 2.38, 0.55), 0.09, [0.6, 0.35]], [V(-1.9, 2.55, 0.3), 0.1, [0.3, 0.6]], [V(-0.85, 2.72, 0.05), 0.08, [-0.2, -0.2]]].forEach(function (b) { stalk(b[0]); bud(b[0], b[1], b[2]); });
    var top = V(0.12, 3.9, -0.04);                                                               // a few buds at the top of the main stem
    [[V(0.02, 4.02, 0.02), 0.09, [0.1, 0.25]], [V(0.24, 4.0, -0.02), 0.08, [0.05, -0.35]], [V(0.13, 4.08, -0.1), 0.1, [-0.2, 0]]].forEach(function (b) { g.add(branch([top, b[0]], 0.02, 0.015, stemMat, 4)); bud(b[0], b[1], b[2]); });
    deco.traverse(function (o) { o.userData.noPick = true; if (o.isMesh) o.castShadow = true; });
    return { group: g, leafA: leafA, flowerAt: FC.clone(), branchAt: function (u) { return perch.userData.curve.getPoint(cl(u)); } };
  };
})(window.Lab);
