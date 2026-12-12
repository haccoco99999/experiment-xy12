/* Host plant, leaf and ruler for Experiment 7 (1 unit = 10 cm).
   • Mo.leafPiece(length, {bites}): a leaf lying flat. Its blade starts at the origin and points to +x, the top side faces +y. With bites:true it can be gnawed:
     setBites(k), k = 0 whole … 1 badly eaten (the edge is cut away by an alpha map).
   • Mo.ruler(): natural length 1 along x, so a ruler put inside a scaled caterpillar group is as long as the caterpillar.
   • Mo.hostPlant(): a pot with a stem, a perch branch and four big leaves. leafA (the egg and feeding leaf) is at x 1 … 3.5, y about 1.75. It stands at the origin;
     the experiment moves the whole group. api.branchAt(u) = a point on the perch branch (u 0 … 1, local).
     Since 2026-11-15 the plant also has one flower on a side stem (the new butterfly drinks nectar there, scenario file 2.10); api.flowerAt = its centre (local).
     Since 2026-12-12 (the user's model) it is a rose bush: the 3D model "Rose Bush - Detailed" (Lab.assets.roseGlb, js/three/glb.js) grows from the pot
     around the parts the experiment uses, which keep their places: the egg and feeding leaf leafA (now a big rose leaf coloured with the model's leaf
     picture), the perch branch (a rose cane) and the nectar flower (a single pink rose). The other drawn leaves are gone. Mo.roseReady(fn) runs fn
     once the pictures are in. The plant before: ../_sao-luu-tep-nhap/hostplant-truoc-hoa-hong-2026-12-12.js. */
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

  /* o.photo (a data URL of a leaf picture: stalk on the left, tip on the right, see-through around it) colours a leaf. Every column of the picture
     becomes one row of the leaf, stretched from edge to edge, because the blade's u goes from edge to edge in every row. Made once per picture. */
  var photoCache = {};
  function photoTex(src) {
    if (photoCache[src]) return photoCache[src];
    var W = 256, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.userData = { shared: true };
    var g = cv.getContext('2d'); g.fillStyle = '#3f7a2e'; g.fillRect(0, 0, W, H);
    var im = new Image();
    im.onload = function () {
      var iw = im.width, ih = im.height, sc = document.createElement('canvas'); sc.width = iw; sc.height = ih;
      var sg = sc.getContext('2d'); sg.drawImage(im, 0, 0); var a = sg.getImageData(0, 0, iw, ih).data, cols = [], x0 = iw, x1 = 0, x, y, k;
      for (x = 0; x < iw; x++) {
        var lo = -1, hi = -1; for (y = 0; y < ih; y++) if (a[(y * iw + x) * 4 + 3] > 128) { if (lo < 0) lo = y; hi = y; }
        cols.push([lo, hi]); if (lo >= 0 && hi - lo > ih * 0.06) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }    // the blade (not the thin stalk)
      }
      var out = g.getImageData(0, 0, W, H), o = out.data;
      for (k = 0; k < H; k++) {                                       // canvas row k: the tip at the top (v = 1), the stalk end at the bottom
        var sx = Math.round(x1 - (x1 - x0) * k / (H - 1)), c = cols[sx]; if (c[0] < 0) continue;
        for (var u = 0; u < W; u++) {
          var sy = Math.round(c[0] + 2 + (c[1] - c[0] - 4) * u / (W - 1)), si = (sy * iw + sx) * 4, di = (k * W + u) * 4;
          o[di] = a[si]; o[di + 1] = a[si + 1]; o[di + 2] = a[si + 2]; o[di + 3] = 255;
        }
      }
      g.putImageData(out, 0, 0);
      tex.needsUpdate = true; Lab.loop.wake(); photoCache[src].ready = true;
    };
    im.src = src;
    return (photoCache[src] = tex);
  }

  Mo.leafPiece = function (length, o) {
    o = o || {};
    var g = new T.Group(), holder = new T.Group(); g.add(holder); holder.rotation.y = -Math.PI / 2;
    var geo = P.leaf({ length: length, width: length * 0.5, cup: 0.14, tip: 0.2, su: 8, sv: 14 });
    var mat = M.leafy(M.std(o.photo ? 0xffffff : (o.color || 0x4e8c38), { map: o.photo ? photoTex(o.photo) : M.tex.leaf('bean'), roughness: 0.45, side: T.DoubleSide }));
    var W = 128, H = 256, cv, cx, alpha, bites = [], R = U.rng(o.seed || 5);
    /* the alpha map gives every leaf a finely toothed (serrated) edge, like the plant in the picture; with bites:true it is also gnawed */
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; cx = cv.getContext('2d');
    alpha = new T.CanvasTexture(cv); alpha.userData = { own: true }; mat.alphaMap = alpha; mat.alphaTest = 0.5;
    if (o.bites) {
      /* the caterpillar walks along the u = 1 edge and eats there (v 0.3 … 0.8): big bites out of that edge, and holes right through the blade beside it.
         They are sorted by v, so they appear where the caterpillar is at that moment. */
      /* o.biteV = [from, to]: the part of the leaf that is eaten (default 0.3 … 0.8); o.biteScale makes the bites smaller on a big leaf */
      var bv = o.biteV || [0.3, 0.8], bs = bv[1] - bv[0], sc = o.biteScale || 1;
      for (var i = 0; i < 16; i++) bites.push({ side: i % 5 === 4 ? 0 : 1, v: bv[0] + 0.02 + bs * (i / 15) + (R() - 0.5) * 0.06 * bs / 0.5, r: (12 + R() * 9) * sc });
      for (i = 0; i < 9; i++) {
        var hv = bv[0] + 0.01 + bs * (i / 8) + (R() - 0.5) * 0.04 * bs / 0.5, hu = 0.66 + R() * 0.16, blobs = [];     // close to the edge the caterpillar walks on (u = 1), at its place v
        for (var j = 0; j < 3; j++) blobs.push({ du: (R() - 0.5) * 12 * sc, dv: (R() - 0.5) * 16 * sc, r: (5 + R() * 6) * sc });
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

  /* where the rose bush stands in the pot, how big it is (the model is 5.8 high), its turn, and how much it is flattened front to back */
  var BUSH = { x: -0.1, z: -0.3, s: 0.74, yaw: 0, depth: 0.45 };
  Mo.roseReady = function (fn) {
    var RG = Lab.assets.roseGlb; if (!RG) { fn(); return; }
    Lab.glb.ready(RG, function () { var t = photoTex(RG.pics.p0); (function wait() { if (t.ready) fn(); else setTimeout(wait, 30); })(); });
  };

  Mo.hostPlant = function () {
    var g = new T.Group(); g.name = 'hostPlant';
    var RG = Lab.assets.roseGlb;
    var potMat = M.std(0xc77a52, { map: M.tex.terracotta(), roughness: 0.8, side: T.DoubleSide }), stemMat = M.std(RG ? 0x5d8a2c : 0x76844a, { roughness: 0.6 });
    /* a plain clay pot with a thick rolled rim, as in the picture (same height and opening as before) */
    var pot = new T.Mesh(P.lathe([[0, 0], [0.6, 0], [0.63, 0.04], [0.79, 0.84], [0.85, 0.85], [0.885, 0.9], [0.9, 1.0], [0.885, 1.08], [0.86, 1.1], [0.74, 1.1], [0.7, 0.2], [0, 0.2]], 48), potMat);
    pot.castShadow = pot.receiveShadow = true; pot.userData.noPick = true; g.add(pot);
    var soil = new T.Mesh(new T.CircleGeometry(0.735, 32), M.std(0xffffff, { map: M.tex.soil('rich', 'top'), roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 1.0; soil.userData.noPick = true; g.add(soil);
    var main = branch([V(0, 1.0, 0), V(0.05, 2.0, 0.02), V(0, 3.0, 0), V(0.12, 3.9, -0.04)], RG ? 0.075 : 0.1, RG ? 0.04 : 0.05, stemMat, 16); g.add(main);
    if (RG) {                                                       // a rose cane has thorns: a few small ones on the main stem (none on the perch branch, where the butterflies sit)
      var thornMat = M.std(0x8a4a3a, { roughness: 0.5 });
      [[0.12, 0.6], [0.24, 2.6], [0.37, 4.4], [0.5, 1.2], [0.62, 3.3], [0.82, 5.5]].forEach(function (t) {
        var p = main.userData.curve.getPoint(t[0]), th = new T.Mesh(new T.ConeGeometry(0.022, 0.09, 6), thornMat), a = t[1];
        var r = 0.075 - 0.035 * t[0]; th.position.set(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r); th.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2 - 0.3 * Math.cos(a)); th.userData.noPick = true; g.add(th);
      });
    }
    var perch = branch([V(0.02, 3.0, 0), V(0.9, 3.22, 0.05), V(1.9, 3.32, 0.1), V(2.9, 3.26, 0.1)], 0.07, 0.03, stemMat, 14); g.add(perch);
    g.add(branch([V(0.04, 1.55, 0.02), V(0.5, 1.65, 0.12), V(1.0, 1.75, 0.16)], 0.045, 0.03, stemMat, 8));
    if (!RG) g.add(branch([V(-0.02, 1.35, 0), V(-0.5, 1.45, 0.08), V(-0.95, 1.55, 0.12)], 0.045, 0.03, stemMat, 8));
    /* a leaf turned by yaw (around y) and lifted by pitch */
    function place(piece, pos, yaw, pitch) { var a = new T.Group(), b = new T.Group(); a.position.copy(pos); a.rotation.y = yaw; b.rotation.z = pitch; a.add(b); b.add(piece.group); g.add(a); return piece; }
    var leafA = place(Mo.leafPiece(2.5, { seed: 3, bites: true, biteV: [0.1, 0.52], biteScale: 0.7, photo: RG && RG.pics.p0 }), V(1.0, 1.75, 0.16), 0, 0);     // the caterpillar eats this leaf (2026-12-12)
    if (RG) {
      /* the rose bush: it grows from the soil, flattened front to back so that it stays behind the leaf, the branch and the flower the student uses */
      var bush = Lab.glb.build(RG, { material: function (p) { p.side = T.DoubleSide; p.roughness = 0.62; } });
      var bg = new T.Group(); bg.position.set(BUSH.x, 1.0, BUSH.z); bg.rotation.y = BUSH.yaw; bg.scale.set(BUSH.s, BUSH.s, BUSH.s * BUSH.depth); bg.add(bush.top); g.add(bg);
      bush.meshes.forEach(function (m) { m.userData.noPick = true; m.castShadow = true; m.receiveShadow = true; });
    } else {
      place(Mo.leafPiece(2.1, { seed: 4, color: 0x56953f }), V(-0.95, 1.55, 0.12), Math.PI, 0);
      place(Mo.leafPiece(1.7, { seed: 6, color: 0x4a873a }), V(0.1, 3.6, -0.05), 2.5, 0.55);
      place(Mo.leafPiece(1.4, { seed: 8, color: 0x56953f }), V(1.25, 3.26, 0.0), Math.PI / 2 + 0.2, 0.3);
    }
    /* the flowers: a side stem to the left carries a small cluster like the picture: the nectar flower (FC, the butterfly drinks here), two more open flowers
       and some pink buds. All of them sit below or beside FC, so the butterfly that lands above FC never touches them. */
    var FC = V(-1.35, 2.78, 0.3);
    if (RG && RG.bloom) {
      /* with the rose bush: the nectar flower is one real rose cut out of the model (tools/make-glb-data.mjs, data.bloom), opening upwards and
         leaning a little towards the student. Its open middle comes up to about FC, so the butterfly that drinks above FC sits on the petals. */
      var BL = RG.bloom, bgeo = new T.BufferGeometry(), raw = function (s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
      bgeo.setAttribute('position', new T.BufferAttribute(new Float32Array(raw(BL.geo.p)), 3));
      bgeo.setAttribute('uv', new T.BufferAttribute(new Float32Array(raw(BL.geo.uv)), 2));
      bgeo.setIndex(new T.BufferAttribute(BL.geo.i32 ? new Uint32Array(raw(BL.geo.i)) : new Uint16Array(raw(BL.geo.i)), 1));
      bgeo.computeVertexNormals();
      var RS = 1.15, HALF = 0.3 * RS, LEAN = 0.4;                                       // the cut rose is 0.6 across in its own units
      var rose = new T.Mesh(bgeo, bush.byName['Object_' + BL.node].material.clone()); rose.rotation.z = Math.PI / 2; rose.scale.setScalar(RS); // its open face looks along +x: turn it to +y
      var rg = new T.Group(), up = V(0, 1, 0).applyEuler(new T.Euler(LEAN, 0, 0)); rg.rotation.x = LEAN; rg.position.copy(FC).addScaledVector(up, -HALF + 0.2); rg.add(rose); g.add(rg);
      var base = rg.position.clone().addScaledVector(up, -HALF * 0.85);
      rose.castShadow = true; rose.userData.noPick = true;
      var fstem = branch([V(-0.01, 1.95, 0), V(-0.6, 2.0, 0.12), V(-1.1, 2.0, 0.22), base], 0.045, 0.028, stemMat, 10); g.add(fstem);
      [[0.35, 0.5, 1], [0.62, -0.6, -1]].forEach(function (s) {                         // two small rose leaves on the flower stem
        place(Mo.leafPiece(0.9, { seed: 11 + s[2], photo: RG.pics.p0 }), fstem.userData.curve.getPoint(s[0]), s[1] + (s[2] > 0 ? 0 : Math.PI), 0.35);
      });
      return { group: g, leafA: leafA, flowerAt: FC.clone(), branchAt: function (u) { return perch.userData.curve.getPoint(cl(u)); } };
    }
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
