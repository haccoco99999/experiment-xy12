/* Tomato models for Experiment 5, built from simple shapes. 1 unit = 10 cm (the flower is drawn about three times bigger than real).
   • Mo.tomatoFlower(): a yellow flower on a short stem. The parts (stamens with anthers and pollen, the pistil with stigma, style, ovary and
     ovules) sit where they sit in a real flower. setCut(k) cuts it lengthwise (one half solid, the other half see-through; it needs
     renderer.localClippingEnabled).
   • Mo.pollenStick(), Mo.pollenTube(curve), Mo.tomatoFruit() (grows, ripens, shows its seeds, can be cut open), Mo.tomatoSeed(). */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  var Y0 = 1.4;                                                   // the height of the flower's centre above the table
  var YELLOW = 0xf8dc2c, BROWN = 0x8a6a2a, GREEN = 0x5fae4a;
  var STAMEN_A = [270, 198, 342, 126, 54];                        // angles (degrees, in the x-z plane) of the five stamens: none hides the style from the front
  var PETAL_A = [90, 18, 162, 306, 234];
  function rad(d) { return d * Math.PI / 180; }
  function glow(m, hex, k) { m.emissive.setHex(hex); m.emissiveIntensity = k; }

  /* ---------------------------------------------------------------- looks only (no logic): textures and leaf shapes, made once and shared */
  var TEX = {};
  function canvasTex(key, w, h, draw, bumpScale) {
    if (TEX[key]) return TEX[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, U.rng(U.hash(key)));
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.bumpScale = bumpScale;
    return (TEX[key] = t);
  }
  /* a petal: almost white (the material colour makes it yellow, and brown when it wilts), lighter at the tip,
     with a midrib and fine side veins, like the model in the user's picture */
  function petalTex() {
    return canvasTex('tomPetal', 256, 512, function (g, W, H, R) {
      var gv = g.createLinearGradient(0, H, 0, 0); gv.addColorStop(0, '#e9eccf'); gv.addColorStop(0.25, '#fbf6e6'); gv.addColorStop(1, '#ffffff');
      g.fillStyle = gv; g.fillRect(0, 0, W, H);
      var gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(0,0,0,0.10)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,0.10)');
      g.fillStyle = gx; g.fillRect(0, 0, W, H);
      g.lineCap = 'round';
      for (var side = -1; side <= 1; side += 2) for (var i = 0; i < 11; i++) {
        var y0 = H * (0.92 - i * 0.075), x1 = W / 2 + side * W * (0.3 + R() * 0.14), y1 = y0 - H * (0.12 + R() * 0.05);
        g.strokeStyle = 'rgba(190,150,40,0.28)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(W / 2, y0); g.quadraticCurveTo(W / 2 + side * W * 0.16, y0 - H * 0.03, x1, y1); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(W / 2, y0 - 2); g.quadraticCurveTo(W / 2 + side * W * 0.16, y0 - H * 0.03 - 2, x1, y1 - 2); g.stroke();
      }
      g.strokeStyle = 'rgba(200,160,40,0.22)'; g.lineWidth = 0.7;                 // a fine net between the veins
      for (var n = 0; n < 240; n++) { var x = R() * W, y = R() * H, a = R() * 6.283, l = 4 + R() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      g.strokeStyle = 'rgba(180,140,30,0.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, H * 0.06); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W / 2 - 2, H); g.lineTo(W / 2 - 2, H * 0.06); g.stroke();
    }, 0.9);
  }
  /* an anther: lengthwise grooves (the pollen sacs), almost white so the material colour shows */
  function antherTex() {
    return canvasTex('tomAnther', 128, 256, function (g, W, H, R) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 8; i++) {
        var x = (i + 0.5) / 8 * W, gr = g.createLinearGradient(x - W / 16, 0, x + W / 16, 0);
        gr.addColorStop(0, 'rgba(150,90,0,0.45)'); gr.addColorStop(0.35, 'rgba(255,255,255,0)'); gr.addColorStop(0.65, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(150,90,0,0.45)');
        g.fillStyle = gr; g.fillRect(x - W / 16, 0, W / 8, H);
      }
      for (var n = 0; n < 500; n++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(160,100,0,0.18)'; g.fillRect(R() * W, R() * H, 1.5, 1.5); }
    }, 1.6);
  }
  /* a smooth, slightly mottled skin for the ovary, the style and the stem */
  function skinTex() {
    return canvasTex('tomSkin', 256, 256, function (g, W, H, R) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      for (var n = 0; n < 900; n++) { var r = 1 + R() * 4; g.fillStyle = R() < 0.5 ? 'rgba(255,255,230,0.25)' : 'rgba(40,80,0,0.07)'; g.beginPath(); g.arc(R() * W, R() * H, r, 0, 6.283); g.fill(); }
      for (var i = 0; i < 14; i++) { g.strokeStyle = 'rgba(40,90,0,0.07)'; g.lineWidth = 3; var x = R() * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 20, H); g.stroke(); }
    }, 0.6);
  }
  /* a flat leaf, sepal or petal shape (base at the origin, pointing up +y), bent along its length and cupped across;
     its UVs run 0..1 over the whole shape so a texture fits it */
  function bladeGeo(len, wid, bend, cup, tipShape) {
    var s = new T.Shape(), w = wid / 2;
    s.moveTo(0, 0);
    s.bezierCurveTo(w * 0.9, len * 0.08, w * 1.15, len * (tipShape || 0.55), 0, len);
    s.bezierCurveTo(-w * 1.15, len * (tipShape || 0.55), -w * 0.9, len * 0.08, 0, 0);
    var geo = new T.ShapeGeometry(s, 16), p = geo.attributes.position, uv = geo.attributes.uv;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), t = y / len;
      uv.setXY(i, 0.5 + x / (wid * 1.1), t);
      p.setZ(i, -bend * t * t * len - cup * (x * x) / (w * w + 1e-6) * wid * 0.5);
    }
    geo.computeVertexNormals(); return geo;
  }

  /* ---------------------------------------------------------------- the flower (drawn after the user's photo of a real tomato flower and the
     drawing of its lengthwise cut, 2026-12-12): long narrow pointed petals, the five anthers grown together into a yellow-orange cone with
     lengthwise ridges, the style and the lobed stigma sticking out of its tip, narrow hairy sepals, a hairy stem with a toothed compound leaf.
     The cut shows a thick green ovary wall, two pale chambers, the cream placenta in the middle and dozens of small ovules on short stalks. */
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  /* a blade on a grid (so it can bend and wrinkle): x = u·w(v), y = v·len, z = zf(x, y, u, v); UVs run 0..1 */
  function gridBlade(len, wf, zf, NU, NV) {
    var pos = [], uv = [], idx = [];
    for (var j = 0; j <= NV; j++) for (var i = 0; i <= NU; i++) {
      var v = j / NV, u = i / NU * 2 - 1, x = u * wf(v), y = v * len; pos.push(x, y, zf(x, y, u, v)); uv.push(0.5 + 0.5 * u, v);
    }
    for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { var a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  }
  /* one anther: a slice (span radians wide, centred on angle a0) of the bottle-shaped cone, with two lengthwise pollen sacs; the tips part a little */
  var CONE = [[0, 0.2], [0.14, 0.25], [0.34, 0.24], [0.6, 0.175], [0.84, 0.105], [0.95, 0.085], [1, 0.09]];
  function coneR(v) {
    for (var i = 1; i < CONE.length; i++) if (v <= CONE[i][0]) { var a = CONE[i - 1], b = CONE[i], t = smooth(a[0], b[0], v); return a[1] + (b[1] - a[1]) * t; }
    return CONE[CONE.length - 1][1];
  }
  function antherGeo(a0, span, yb, yt) {
    var NU = 14, NV = 36, pos = [], uv = [], idx = [];
    for (var j = 0; j <= NV; j++) {
      var v = j / NV, tip = smooth(0.86, 1, v), w = span * (1 - 0.55 * tip), y = yb + (yt - yb) * v;
      for (var i = 0; i <= NU; i++) {
        var u = i / NU, a = a0 + (u - 0.5) * w, h = Math.pow(Math.abs(Math.sin(2 * Math.PI * u)), 0.7), r = coneR(v) * (0.88 + 0.13 * h) + 0.025 * tip;
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(u, v);
      }
    }
    for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { var p = j * (NU + 1) + i, q = p + 1, c = p + NU + 1, d = c + 1; idx.push(p, c, q, q, c, d); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  }
  /* fine white hairs standing out of a surface (both sides of a thin blade when twoSided) */
  function hairGeo(geo, n, len, seed, twoSided) {
    var p = geo.attributes.position, nr = geo.attributes.normal, R = U.rng(seed), out = [], d = new T.Vector3();
    for (var i = 0; i < n; i++) {
      var k = Math.floor(R() * p.count), s = twoSided && R() < 0.5 ? -1 : 1, l = len * (0.5 + R());
      d.set(nr.getX(k) * s + (R() - 0.5) * 0.9, nr.getY(k) * s + (R() - 0.5) * 0.9 + 0.3, nr.getZ(k) * s + (R() - 0.5) * 0.9).normalize();
      out.push(p.getX(k), p.getY(k), p.getZ(k), p.getX(k) + d.x * l, p.getY(k) + d.y * l, p.getZ(k) + d.z * l);
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out, 3)); return g;
  }
  /* the lengthwise cut face of the ovary (like the user's drawing) */
  function ovaryFaceTex() {
    return canvasTex('tomOvaryFace', 512, 512, function (g, W, H, R) {
      var cx = W / 2, cy = H / 2;
      var gw = g.createRadialGradient(cx, cy, W * 0.3, cx, cy, W * 0.5); gw.addColorStop(0, '#a9d46c'); gw.addColorStop(0.85, '#7cb843'); gw.addColorStop(1, '#5e9a32');
      g.fillStyle = gw; g.beginPath(); g.ellipse(cx, cy, W / 2, H / 2, 0, 0, 6.283); g.fill();                          // the wall (Vách bầu nhụy)
      g.fillStyle = '#c2df8a'; g.beginPath(); g.ellipse(cx, cy, W * 0.43, H * 0.43, 0, 0, 6.283); g.fill();
      [-1, 1].forEach(function (s) {                                                                                   // the two chambers
        var x = cx + s * W * 0.235, gc = g.createRadialGradient(x, cy, 4, x, cy, W * 0.2);
        gc.addColorStop(0, '#fbfcef'); gc.addColorStop(0.75, '#eef4d4'); gc.addColorStop(1, '#bfdc86');
        g.fillStyle = gc; g.beginPath(); g.ellipse(x, cy, W * 0.165, H * 0.34, 0, 0, 6.283); g.fill();
      });
      var gp = g.createLinearGradient(cx - W * 0.09, 0, cx + W * 0.09, 0); gp.addColorStop(0, '#ddd5a2'); gp.addColorStop(0.5, '#f8f2d6'); gp.addColorStop(1, '#ddd5a2');
      g.fillStyle = gp; g.beginPath(); g.ellipse(cx, cy, W * 0.085, H * 0.36, 0, 0, 6.283); g.fill();                  // the placenta (Giá noãn)
      g.fillStyle = '#e9e3bd'; g.fillRect(cx - W * 0.022, 0, W * 0.044, H * 0.2);                                       // the canal up into the style
      for (var n = 0; n < 500; n++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,230,0.22)' : 'rgba(40,90,0,0.07)'; g.beginPath(); g.arc(R() * W, R() * H, 1 + R() * 2.5, 0, 6.283); g.fill(); }
    }, 0.4);
  }

  Mo.tomatoFlower = function () {
    var g = new T.Group(); g.name = 'tomatoFlower';
    var planeBack = new T.Plane(new T.Vector3(0, 0, -1), 0), planeFront = new T.Plane(new T.Vector3(0, 0, 1), 0);
    var shells = [], parts = { stamen: [], filament: [], anther: [], pistil: [], stigma: [], style: [], ovary: [], ovule: [] }, dim = [], clipMats = [], cutK = 0, focusK = 0, faceOn = true;
    var V3 = function (x, y, z) { return new T.Vector3(x, y, z); }, i;
    function ghostOf(mat) { var m = mat.clone(); m.transparent = true; m.opacity = 0; m.depthWrite = false; m.clippingPlanes = [planeFront]; return m; }
    /* a part that is cut: a solid copy (its front half is cut away) and a see-through copy (only the front half is kept) */
    function shell(geo, mat, parent, place) {
      var solid = new T.Mesh(geo, mat), ghost = new T.Mesh(geo, ghostOf(mat)); ghost.visible = false; ghost.userData.noPick = true;
      [solid, ghost].forEach(function (m) { m.castShadow = m === solid; if (place) place(m); parent.add(m); });
      shells.push({ solid: solid, ghost: ghost, mat: mat }); return solid;
    }
    var hairMat = new T.LineBasicMaterial({ color: 0xeef5dc, transparent: true, opacity: 0.55 }); clipMats.push(hairMat);
    function addHairs(mesh, n, len, seed, two) { var h = new T.LineSegments(hairGeo(mesh.geometry, n, len, seed, two), hairMat); h.userData.noPick = true; mesh.add(h); return h; }

    /* a round wooden stand with a soft bevelled edge */
    var woodMat = M.std(0xf3cf9c, { map: M.tex.wood(), roughness: 0.5 });
    var base = new T.Mesh(P.lathe([[0, 0], [0.64, 0], [0.665, 0.012], [0.672, 0.04], [0.665, 0.075], [0.635, 0.097], [0.6, 0.1]], 48), M.std(0xd8a46a, { roughness: 0.55 }));
    base.castShadow = true; base.receiveShadow = true; g.add(base);
    var baseTop = new T.Mesh(new T.CircleGeometry(0.605, 48), woodMat); baseTop.rotation.x = -Math.PI / 2; baseTop.position.y = 0.101; baseTop.receiveShadow = true; base.add(baseTop);
    /* the hairy stem (Cuống hoa) and the receptacle (Đế hoa) under the ovary */
    var stemMat = M.std(0x5b9e3e, { roughness: 0.55, map: skinTex() }), SH = Y0 - 0.45 - 0.08;
    var stem = new T.Mesh(new T.CylinderGeometry(0.05, 0.068, SH, 18, 6), stemMat); stem.position.y = 0.08 + SH / 2; stem.castShadow = true; g.add(stem);
    addHairs(stem, 220, 0.045, 31, false);
    shell(P.lathe([[0.045, Y0 - 0.5], [0.09, Y0 - 0.43], [0.19, Y0 - 0.37], [0.26, Y0 - 0.3], [0.2, Y0 - 0.26]], 28), stemMat, g);
    /* leaves: a toothed compound leaf (leaflets in pairs on a stalk) on the right and a single toothed leaf on the left */
    var leafMat = M.leafy(M.std(0x3f8a34, { map: M.tex.leaf('bean'), roughness: 0.52, side: T.DoubleSide }));
    function leafletGeo(len, wid) {
      return gridBlade(len, function (v) { var w = wid / 2 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.9), f = (v * 7) % 1; return w * (1 - 0.16 * f * smooth(0.1, 0.3, v)); },
        function (x, y, u, v) { return 0.04 * len * Math.sin(Math.PI * v) - 0.05 * wid * u * u + 0.025 * len * v * v; }, 8, 42);
    }
    var lfBig = leafletGeo(0.5, 0.28), lfMid = leafletGeo(0.36, 0.2), lfSmall = leafletGeo(0.16, 0.1), up = V3(0, 1, 0), fwd = V3(0, 0.75, 0.75).normalize(), m4 = new T.Matrix4();
    function leaflet(geo, at, dir) {
      var y = dir.clone().normalize(), z = fwd.clone().addScaledVector(y, -fwd.dot(y)).normalize(), x = V3().crossVectors(y, z);
      var m = new T.Mesh(geo, leafMat); m.position.copy(at); m.quaternion.setFromRotationMatrix(m4.makeBasis(x, y, z)); m.castShadow = true; g.add(m); return m;
    }
    function compound(pts, pairs, terminal) {
      var c = new T.CatmullRomCurve3(pts), rach = new T.Mesh(new T.TubeGeometry(c, 24, 0.018, 6, false), stemMat); rach.castShadow = true; g.add(rach);
      pairs.forEach(function (pr) {
        var p = c.getPointAt(pr[0]), t = c.getTangentAt(pr[0]), side = V3().crossVectors(t, up).normalize();
        [-1, 1].forEach(function (s) { leaflet(pr[1], p, side.clone().multiplyScalar(s).addScaledVector(t, 0.55).addScaledVector(up, 0.15)); });
      });
      var e = c.getPointAt(1); leaflet(terminal, e, c.getTangentAt(1).addScaledVector(up, 0.1));
    }
    compound([V3(0.03, 0.7, 0.02), V3(0.32, 0.8, 0.12), V3(0.62, 0.74, 0.2), V3(0.92, 0.58, 0.26)], [[0.3, lfMid], [0.48, lfSmall], [0.66, lfBig]], lfBig);
    compound([V3(-0.03, 0.46, 0.0), V3(-0.26, 0.55, 0.08), V3(-0.5, 0.5, 0.16)], [[0.55, lfMid]], lfBig);
    var shadow = P.blobShadow(1.8, 1.8, 0.5); shadow.position.set(0, 0.006, 0); g.add(shadow);

    /* calyx: five long, narrow, hairy green sepals between the petals */
    var sepalMat = M.leafy(M.std(0x4f9440, { map: M.tex.leaf('bean'), roughness: 0.55, side: T.DoubleSide }));
    var sepGeo = gridBlade(1.05, function (v) { return 0.075 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.55)), 0.8); }, function (x, y, u, v) { return 0.16 * v * v - 0.01 * u * u; }, 4, 24);
    for (i = 0; i < 5; i++) {
      var a = rad(PETAL_A[i] + 36), th = 1.12, d = V3(Math.cos(a) * Math.sin(th), Math.cos(th), Math.sin(a) * Math.sin(th));
      var sep = shell(sepGeo, sepalMat, g, function (m) { m.position.set(Math.cos(a) * 0.2, Y0 - 0.36, Math.sin(a) * 0.2); var tx = V3(-Math.sin(a), 0, Math.cos(a)); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tx, d, V3().crossVectors(tx, d))); });
      addHairs(sep, 70, 0.035, 40 + i, true);
    }
    /* the ovary (Bầu nhụy), a little hairy, and its cut face with the chambers and the placenta */
    var ovaryMat = M.std(0x86c450, { roughness: 0.36, map: skinTex() }), ovaryGeo = P.ellipsoid(0.4, 0.36, 0.4, 28);
    var ovary = shell(ovaryGeo, ovaryMat, g, function (m) { m.position.set(0, Y0 - 0.02, 0); });
    addHairs(ovary, 120, 0.03, 51, false);
    var faceMat = M.std(0xffffff, { map: ovaryFaceTex(), roughness: 0.6 });
    var face = new T.Mesh(new T.CircleGeometry(1, 64), faceMat); face.scale.set(0.4, 0.36, 1); face.position.set(0, Y0 - 0.02, 0.004); face.visible = false; face.userData.noPick = true; g.add(face);
    parts.ovary.push(ovaryMat, faceMat);
    /* the ovules (Noãn): two rows of small pale beads in each chamber, each on a short stalk from the placenta */
    var ovulePos = [], ovules = [], ovG = P.ellipsoid(0.033, 0.043, 0.028, 12), RO = U.rng(23), stalkAt = [];
    [-1, 1].forEach(function (s) {
      for (var row = 0; row < 6; row++) for (var col = 0; col < 2; col++) {
        var y = -0.18 + row * 0.072 + (col ? 0.036 : 0), x = s * (0.118 + col * 0.082 + (RO() - 0.5) * 0.012), half = 0.13 * Math.sqrt(Math.max(0, 1 - Math.pow(y / 0.245, 2)));
        x = s * Math.min(Math.abs(x), 0.188 + half - 0.045);
        var p = V3(x, Y0 - 0.02 + y, 0.03), m = M.std(0xf4edcb, { roughness: 0.42, emissive: 0x000000 }), ov = new T.Mesh(ovG, m);
        ov.position.copy(p); ov.rotation.z = -s * (0.9 + (RO() - 0.5) * 0.4); ov.visible = false; ov.userData.pick = 'ovule'; g.add(ov);
        ovulePos.push(p); ovules.push(ov); parts.ovule.push(m); stalkAt.push([V3(s * 0.062, p.y + (RO() - 0.5) * 0.02, 0.026), p]);
      }
    });
    /* each stalk is a child of its ovule and shares its material, so it fades and glows together with it */
    var stalkGeo = new T.CylinderGeometry(0.008, 0.011, 1, 5), inv = new T.Matrix4();
    stalkAt.forEach(function (sa, j) {
      var ov = ovules[j], dv = sa[1].clone().sub(sa[0]), l = dv.length() - 0.025, dir = dv.clone().normalize();
      var st = new T.Mesh(stalkGeo, ov.material); st.userData.noPick = true;
      ov.updateMatrix(); inv.copy(ov.matrix).invert();
      st.applyMatrix4(new T.Matrix4().compose(sa[0].clone().addScaledVector(dir, l / 2), new T.Quaternion().setFromUnitVectors(up, dir), V3(1, l, 1)).premultiply(inv));
      ov.add(st);
    });
    /* the corolla: a short ring where the petals join, and five long, narrow, pointed petals with veins and a slightly wavy edge */
    var tubeMat = M.leafy(M.std(0xeedc3a, { roughness: 0.5, side: T.DoubleSide, map: skinTex() }));
    shell(P.lathe([[0.17, Y0 + 0.3], [0.22, Y0 + 0.37], [0.29, Y0 + 0.43]], 28), tubeMat, g);
    var petalMat = M.leafy(M.std(YELLOW, { roughness: 0.55, side: T.DoubleSide, map: petalTex() }));
    var pg = gridBlade(1.5, function (v) { return 0.25 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.62)), 0.85) + 0.03 * (1 - v); }, function (x, y, u, v) {
      var ax = Math.abs(u);
      return 0.17 * y - 0.15 * y * y + 0.05 * u * u - 0.022 * (1 - Math.min(1, ax / 0.12)) + 0.005 * Math.sin(y * 31 + u * 9) + 0.01 * ax * ax * Math.sin(y * 8.5 + (u > 0 ? 0 : 2));
    }, 12, 40);
    var petals = [];
    PETAL_A.forEach(function (deg) {
      var a = rad(deg), holder = new T.Group(), ux = V3(Math.cos(a), 0, Math.sin(a)), xx = V3(-Math.sin(a), 0, Math.cos(a));
      holder.quaternion.setFromRotationMatrix(m4.makeBasis(xx, ux, V3(0, 1, 0)));
      holder.position.set(Math.cos(a) * 0.25, Y0 + 0.41, Math.sin(a) * 0.25); holder.userData.home = holder.position.clone(); g.add(holder);
      var pivot = new T.Group(); holder.add(pivot);
      var solid = new T.Mesh(pg, petalMat), ghost = new T.Mesh(pg, ghostOf(petalMat)); ghost.visible = false; ghost.userData.noPick = true; solid.castShadow = true;
      pivot.add(solid); pivot.add(ghost); shells.push({ solid: solid, ghost: ghost, mat: petalMat }); petals.push({ holder: holder, pivot: pivot, angle: a });
    });
    /* stamens: five short filaments (Chỉ nhị) under the cone of five anthers (Bao phấn) grown together, with a little pollen on them */
    var filMat = M.std(0xf1e7b0, { roughness: 0.45 }), antMat = M.std(0xffb400, { roughness: 0.45, side: T.DoubleSide, map: antherTex() }), pollenMat = M.std(0xffe14d, { roughness: 0.4, emissive: 0xffcf00, emissiveIntensity: 0.2 });
    clipMats.push(filMat, pollenMat);
    var stamens = [], R = U.rng(11), YB = Y0 + 0.46, YT = Y0 + 1.3;
    var pollen = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), pollenMat, 90), pm = new T.Matrix4(), pq = new T.Quaternion(), ps = new T.Vector3();
    STAMEN_A.forEach(function (deg, si) {
      var a = rad(deg), cx = Math.cos(a), sz = Math.sin(a);
      var fd = V3(cx * -0.03, 0.14, sz * -0.03), f = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, fd.length(), 8), filMat);
      f.position.set(cx * 0.215, Y0 + 0.4, sz * 0.215); f.quaternion.setFromUnitVectors(up, fd.normalize()); f.castShadow = true; g.add(f); parts.filament.push(filMat);
      var an = shell(antherGeo(a, rad(70), YB, YT), antMat, g); stamens.push({ f: f, an: an, sh: shells[shells.length - 1] });
      for (var k = 0; k < 18; k++) {
        var v = 0.08 + R() * 0.84, aa = a + (R() - 0.5) * rad(62), r = coneR(v) * 1.02 + 0.012, s = 0.008 + R() * 0.007;
        pm.compose(V3(Math.cos(aa) * r, YB + (YT - YB) * v, Math.sin(aa) * r), pq, ps.set(s, s, s)); pollen.setMatrixAt(si * 18 + k, pm);
      }
    });
    pollen.instanceMatrix.needsUpdate = true; g.add(pollen); pollen.userData.noPick = true;
    parts.anther.push(antMat, pollenMat); parts.stamen.push(filMat, antMat, pollenMat);
    /* pistil: the style (Vòi nhụy) grows out of the ovary through the cone, and the lobed stigma (Đầu nhụy) sits just above the cone */
    var styleMat = M.std(0xc6e07e, { roughness: 0.4, map: skinTex() }), stigMat = M.std(0xe2ec9c, { roughness: 0.3, emissive: 0xe6ff70, emissiveIntensity: 0.15 });
    var style = new T.Mesh(new T.CylinderGeometry(0.036, 0.03, 1.08, 16), styleMat); style.position.set(0, Y0 + 0.88, 0); style.castShadow = true; g.add(style);
    var sg = new T.SphereGeometry(0.085, 28, 18), sp = sg.attributes.position;
    for (i = 0; i < sp.count; i++) {                                                // flattened, with two lobes and a groove on top, like the drawing
      var sx = sp.getX(i), sy = sp.getY(i), szz = sp.getZ(i), ang = Math.atan2(szz, sx), top = Math.max(0, sy / 0.085);
      var lob = 1 + 0.18 * Math.cos(2 * ang) * top;
      sp.setXYZ(i, sx * lob * 1.12, sy * 0.62 - 0.02 * top * top * (1 - Math.abs(Math.cos(ang))) , szz * lob * 1.12);
    }
    sg.computeVertexNormals();
    var stigma = new T.Mesh(sg, stigMat); stigma.position.set(0, Y0 + 1.45, 0); stigma.castShadow = true; g.add(stigma);
    parts.style.push(styleMat); parts.stigma.push(stigMat);
    parts.pistil.push(styleMat, stigMat, ovaryMat, faceMat);
    dim.push(sepalMat, tubeMat, petalMat, filMat, antMat, pollenMat, hairMat, leafMat);

    /* pollen lying on the stigma after pollination (also the target of the click that makes it germinate) */
    var onStigma = new T.Group(); onStigma.position.set(0, Y0 + 1.53, 0); onStigma.visible = false; g.add(onStigma);
    var spMat = M.std(0xffe14d, { roughness: 0.4, emissive: 0xffcf00, emissiveIntensity: 0.55 });          // not dimmed with the rest of the flower
    for (i = 0; i < 7; i++) { var gr = new T.Mesh(new T.SphereGeometry(0.044, 10, 8), spMat); gr.position.set((R() - 0.5) * 0.16, (R() - 0.2) * 0.05, (R() - 0.5) * 0.16); onStigma.add(gr); }
    var spHalo = new T.Sprite(new T.SpriteMaterial({ map: M.tex.glow(), color: 0xfff2a0, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); spHalo.scale.setScalar(0.6); spHalo.renderOrder = 9; spHalo.position.y = 0.02; onStigma.add(spHalo);
    var hit = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); onStigma.add(hit); onStigma.userData.pick = 'pollen';

    var api = {
      group: g, Y0: Y0, petals: petals, ovules: ovules, ovulePos: ovulePos, pollenOnStigma: onStigma, parts: parts,
      /* local anchors */
      at: {
        stamen: V3(0.9, Y0 + 0.92, 0.3), filament: V3(0.58, Y0 + 0.44, 0.3), anther: V3(0.66, Y0 + 1.22, 0.3), pistil: V3(-0.62, Y0 + 1.05, 0.3), stigma: V3(-0.34, Y0 + 1.6, 0.3),
        style: V3(-0.32, Y0 + 0.66, 0.3), ovary: V3(-0.66, Y0 - 0.1, 0.3), ovule: V3(0.52, Y0 - 0.1, 0.3),
        stigmaTop: V3(0, Y0 + 1.53, 0), styleBottom: V3(0, Y0 + 0.34, 0), antherTip: V3(0.12, Y0 + 1.24, 0.1)
      },
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); },
      /* boxes (world) around the parts, used as drop areas */
      box: function (name) {
        var b = { anther: [-0.32, Y0 + 0.46, -0.32, 0.32, Y0 + 1.33, 0.32], stigma: [-0.17, Y0 + 1.33, -0.17, 0.17, Y0 + 1.62, 0.17], style: [-0.07, Y0 + 0.3, -0.07, 0.07, Y0 + 1.33, 0.07],
          ovary: [-0.42, Y0 - 0.4, -0.42, 0.42, Y0 + 0.36, 0.42], petal: [-1.75, Y0 + 0.1, -1.75, 1.75, Y0 + 0.6, 1.75], flower: [-1.75, 0, -1.75, 1.75, Y0 + 1.65, 1.75] }[name];
        g.updateMatrixWorld(true);
        return new T.Box3(V3(b[0], b[1], b[2]), V3(b[3], b[4], b[5])).applyMatrix4(g.matrixWorld);
      },
      /* cut lengthwise (k = 1) or whole (0) */
      setCut: function (k) {
        cutK = k; var z = g.getWorldPosition(V3(0, 0, 0)).z; planeBack.constant = z; planeFront.constant = -z;
        shells.forEach(function (s) {
          s.solid.material.clippingPlanes = k > 0.001 ? [planeBack] : null; s.solid.material.needsUpdate = true;
          s.ghost.visible = k > 0.001 && s.solid.visible; s.ghost.material.opacity = 0.2 * k * (1 - 0.7 * focusK);
        });
        clipMats.forEach(function (m) { m.clippingPlanes = k > 0.001 ? [planeBack] : null; m.needsUpdate = true; });
        face.visible = faceOn && k > 0.001;
        Lab.loop.wake();
      },
      /* the ovary wall becomes clearer so that the ovules show (k = 1) */
      setOvaryClear: function (k) { ovaryMat.transparent = k > 0.01; ovaryMat.opacity = 1 - 0.7 * k; ovaryMat.depthWrite = k < 0.5; ovaryMat.needsUpdate = true; Lab.loop.wake(); },
      /* the ovary gets bigger after fertilization (k = 0 … 1 → 1 … 1.5 times) */
      swell: function (k) { var s = shells.filter(function (x) { return x.solid === ovary; })[0]; [s.solid, s.ghost].forEach(function (o) { o.scale.setScalar(1 + 0.5 * k); }); face.scale.set(0.4 * (1 + 0.5 * k), 0.36 * (1 + 0.5 * k), 1); Lab.loop.wake(); },
      showOvules: function (b) { ovules.forEach(function (o) { o.visible = !!b; }); Lab.loop.wake(); },
      /* soft glow on a part (name of a group in `parts`); k = 0 removes it */
      highlight: function (name, k) { (parts[name] || []).forEach(function (m) { glow(m, 0xfff2a0, 0.9 * k); }); Lab.loop.wake(); },
      clearHighlights: function () { Object.keys(parts).forEach(function (n) { parts[n].forEach(function (m) { glow(m, m === pollenMat ? 0xffcf00 : m === stigMat ? 0xe6ff70 : 0x000000, m === pollenMat ? 0.2 : m === stigMat ? 0.15 : 0); }); }); },
      /* everything but the pistil fades (k = 1) while we follow the pollen tube */
      focusPistil: function (k) {
        focusK = k;
        dim.forEach(function (m) { m.transparent = k > 0.01 || m === hairMat; m.opacity = (m === hairMat ? 0.55 : 1) * (1 - 0.85 * k); m.depthWrite = k < 0.5 && m !== hairMat; m.needsUpdate = true; });
        pollen.visible = k < 0.5; stamens.forEach(function (s) { s.f.visible = s.an.visible = k < 0.5; });
        api.setCut(cutK);
      },
      /* withering after pollination: the petals droop and turn brown (0..1), then fall to the table (0..1) */
      wilt: function (k) {
        petalMat.color.setHex(YELLOW).lerp(new T.Color(BROWN), k);
        petals.forEach(function (p) { p.pivot.rotation.x = -1.1 * k; p.pivot.scale.setScalar(1 - 0.18 * k); });
        stigMat.color.setHex(0xe2ec9c).lerp(new T.Color(0x9a7b3a), k); antMat.color.setHex(0xffb400).lerp(new T.Color(0x8a5a1a), k);
        var s = 1 - 0.35 * k;                                                     // the stamens shrivel (they shrink towards the base of the cone)
        stamens.forEach(function (st) { [st.sh.solid, st.sh.ghost].forEach(function (m) { m.scale.setScalar(s); m.position.set(0, YB * (1 - s), 0); }); st.f.scale.setScalar(s); });
        pollen.scale.setScalar(s); pollen.position.set(0, YB * (1 - s), 0);
        Lab.loop.wake();
      },
      dropPetals: function (k) {
        petals.forEach(function (p, i) {
          var h = p.holder.userData.home, e = k * k;
          p.holder.position.set(h.x + Math.cos(p.angle) * 0.7 * e, h.y + (0.4 + i * 0.01 - h.y) * e, h.z + Math.sin(p.angle) * 0.7 * e);
          p.pivot.rotation.x = -1.1 + 1.1 * e;
        });
        Lab.loop.wake();
      },
      /* only the stand, the stem, the leaves and the fallen petals stay once the fruit takes over */
      keepStand: function () {
        [style, stigma, pollen, onStigma, face].forEach(function (o) { o.visible = false; }); faceOn = false;
        stamens.forEach(function (s) { s.f.visible = s.an.visible = false; }); ovules.forEach(function (o) { o.visible = false; });
        shells.forEach(function (s) { if (s.mat !== petalMat) { s.solid.visible = false; s.ghost.visible = false; } });      // sepals, receptacle, ring, anthers and ovary go; the petals stay on the table
        Lab.loop.wake();
      },
      /* a little pollen dust on the anthers (0 = none): used by the pollen grains that fall while the stick touches them */
      pollenDust: function (k) { pollenMat.emissiveIntensity = 0.2 + 0.7 * k; }
    };
    return api;
  };

  /* ---------------------------------------------------------------- the pollen stick (tip at the origin, the stick goes up and to the right) */
  Mo.pollenStick = function () {
    var g = new T.Group(); g.name = 'pollenStick';
    var wood = M.std(0xc8965a, { roughness: 0.6 }), len = 2.2, dir = new T.Vector3(0.55, 0.8, 0.25).normalize();
    var rod = new T.Mesh(new T.CylinderGeometry(0.028, 0.034, len, 10), wood); rod.position.copy(dir).multiplyScalar(len / 2 + 0.05); rod.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); rod.castShadow = true; g.add(rod);
    var tip = new T.Mesh(new T.SphereGeometry(0.065, 12, 10), M.std(0xfff4dc, { roughness: 0.9 })); g.add(tip);
    var dust = new T.Group(); dust.visible = false; g.add(dust);
    var R = U.rng(5); for (var i = 0; i < 9; i++) { var d = new T.Mesh(new T.SphereGeometry(0.026, 8, 6), M.std(0xffe14d, { emissive: 0xffcf00, emissiveIntensity: 0.4 })); d.position.set((R() - 0.5) * 0.14, (R() - 0.5) * 0.14, (R() - 0.5) * 0.14); dust.add(d); }
    var api = { group: g, dir: dir, setLoaded: function (b) { dust.visible = !!b; Lab.loop.wake(); }, tipWorld: function () { g.updateMatrixWorld(true); return g.localToWorld(new T.Vector3(0, 0, 0)); } };
    return api;
  };

  /* ---------------------------------------------------------------- the pollen tube: it grows along a curve (setProgress) or is rebuilt (setCurve) */
  Mo.pollenTube = function (curve, radius) {
    var g = new T.Group(), SEG = 96, RAD = 8, cur = curve, prog = 0, mesh = null, r = radius || 0.02;
    var mat = new T.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95, depthTest: false });
    var tip = new T.Mesh(new T.SphereGeometry(r * 2.6, 12, 10), new T.MeshBasicMaterial({ color: 0xfff6b0, depthTest: false })); tip.renderOrder = 21; tip.userData.tip = true; g.add(tip);
    function build() {
      if (mesh) { g.remove(mesh); mesh.geometry.dispose(); }
      mesh = new T.Mesh(new T.TubeGeometry(cur, SEG, r, RAD, false), mat); mesh.renderOrder = 20; mesh.userData.noPick = true; mesh.frustumCulled = false; g.add(mesh); apply();
    }
    function apply() {
      var n = Math.max(0, Math.floor(SEG * prog)); mesh.geometry.setDrawRange(0, n * RAD * 6);
      tip.visible = prog > 0.001; if (prog > 0.001) tip.position.copy(cur.getPointAt(Math.min(1, prog)));
    }
    build();
    return {
      group: g, tip: tip, get progress() { return prog; },
      setProgress: function (t) { prog = Math.max(0, Math.min(1, t)); apply(); Lab.loop.wake(); },
      setCurve: function (c, t) { cur = c; prog = t == null ? 1 : t; build(); Lab.loop.wake(); },
      pointAt: function (t) { return cur.getPointAt(Math.max(0, Math.min(1, t))); },
      dispose: function () { if (mesh) mesh.geometry.dispose(); mat.dispose(); }
    };
  };

  /* ---------------------------------------------------------------- a seed */
  Mo.tomatoSeed = function () {
    var g = new T.Group(), s = new T.Mesh(P.ellipsoid(0.42, 0.55, 0.12, 22), M.std(0xf1dc8a, { roughness: 0.6 })); s.rotation.z = 0.5; s.castShadow = true; g.add(s);
    var hairs = [], R = U.rng(9); for (var i = 0; i < 60; i++) { var a = R() * 6.283, x = Math.cos(a) * 0.42, y = Math.sin(a) * 0.55; hairs.push(x, y, 0, x * 1.18, y * 1.18, (R() - 0.5) * 0.1); }
    var hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hairs, 3)); var hl = new T.LineSegments(hg, new T.LineBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0.8 })); hl.rotation.z = 0.5; g.add(hl);
    return g;
  };

  /* ---------------------------------------------------------------- the fruit (its own radius is 1 before scaling; setSize(r) scales it) */
  Mo.tomatoFruit = function () {
    var g = new T.Group(); g.name = 'tomatoFruit';
    var whole = new T.Group(); g.add(whole);
    var skin = M.std(0x67b83a, { roughness: 0.3 }), body = new T.Mesh(P.ellipsoid(1, 0.9, 1, 44), skin); body.castShadow = true; whole.add(body);
    var calyxMat = M.std(0x4f9c3c, { roughness: 0.55 }), sg = new T.ConeGeometry(0.11, 0.7, 8); sg.translate(0, 0.35, 0);
    for (var i = 0; i < 5; i++) { var a = i * 1.2566, s = new T.Mesh(sg, calyxMat), d = new T.Vector3(Math.cos(a) * 0.9, -0.42, Math.sin(a) * 0.9).normalize(); s.position.set(Math.cos(a) * 0.12, -0.86, Math.sin(a) * 0.12); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); whole.add(s); }
    /* the ovules that turn into seeds (seen through the skin) */
    var N = 16, seedMat = M.std(0xf5f0d0, { roughness: 0.5 }), seeds = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), seedMat, N), R = U.rng(21), spots = [];
    for (i = 0; i < N; i++) { var t = i / N * 6.283 * 2, rr = 0.3 + 0.18 * (i % 2), y = ((i % 4) - 1.5) * 0.18; spots.push({ p: new T.Vector3(Math.cos(t) * rr, y, Math.sin(t) * rr), r: R() * 3 }); }
    seeds.visible = false; whole.add(seeds);
    var mm = new T.Matrix4(), qq = new T.Quaternion(), eu = new T.Euler(), sc = new T.Vector3(), colA = new T.Color(0xf5f0d0), colB = new T.Color(0xf0dc88);
    function seedGrow(k) {
      seedMat.color.copy(colA).lerp(colB, k);
      spots.forEach(function (s, j) { eu.set(0, s.r, 0.6 * k); qq.setFromEuler(eu); sc.set(0.075 + 0.02 * k, 0.075 + 0.045 * k, 0.075 - 0.045 * k); mm.compose(s.p, qq, sc); seeds.setMatrixAt(j, mm); });
      seeds.instanceMatrix.needsUpdate = true; Lab.loop.wake();
    }
    seedGrow(0);

    /* the two halves of the ripe fruit: a hemisphere of red skin and a flat face that shows, like a real cut tomato, the thin skin, the thick
       red flesh with its walls, the light core in the middle, four chambers of yellow-green jelly (Phần dịch nhầy) and the pale seeds in the
       jelly. The face is drawn on a canvas; the same seed spots also get small 3D seeds so they stand out. */
    var S = 1024, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; var c = cv.getContext('2d');
    var LOC = [0.78, 2.35, 3.92, 5.5], seedSpots = [], fr = U.rng(17);
    function xy(r, a) { return [H + Math.cos(a) * r * H, H - Math.sin(a) * r * H]; }
    c.fillStyle = '#b81f14'; c.fillRect(0, 0, S, S);                                          // skin (the edge of the circle)
    var gFlesh = c.createRadialGradient(H, H, H * 0.2, H, H, H * 0.98); gFlesh.addColorStop(0, '#f47a5e'); gFlesh.addColorStop(0.7, '#e8452e'); gFlesh.addColorStop(1, '#d4321f');
    c.fillStyle = gFlesh; c.beginPath(); c.arc(H, H, H * 0.965, 0, 6.283); c.fill();         // the flesh (Thịt quả)
    for (i = 0; i < 70; i++) {                                                                  // small light dots of the veins in the flesh
      var va = fr() * 6.283, vr = 0.8 + fr() * 0.12, vp = xy(vr, va); c.fillStyle = 'rgba(255,190,160,0.55)'; c.beginPath(); c.arc(vp[0], vp[1], 3 + fr() * 3, 0, 6.283); c.fill();
    }
    LOC.forEach(function (a0) {                                                                 // four chambers with jelly
      var half = 0.52, r0 = 0.24, r1 = 0.74;
      c.beginPath();
      for (var t = 0; t <= 24; t++) { var aa = a0 - half + 2 * half * t / 24, rr = r1 - 0.06 * Math.pow(Math.abs(t - 12) / 12, 3) * 2; var q = xy(rr, aa); if (t) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
      for (t = 24; t >= 0; t--) { var ab = a0 - half * 0.8 + 1.6 * half * t / 24, q2 = xy(r0 + 0.05 * Math.pow(Math.abs(t - 12) / 12, 2), ab); c.lineTo(q2[0], q2[1]); }
      c.closePath();
      var m0 = xy(0.5, a0), gj = c.createRadialGradient(m0[0], m0[1], 10, m0[0], m0[1], H * 0.3);
      gj.addColorStop(0, 'rgba(236,214,92,1)'); gj.addColorStop(0.6, 'rgba(226,170,70,1)'); gj.addColorStop(1, 'rgba(232,112,62,1)');
      c.fillStyle = gj; c.fill();
      c.strokeStyle = 'rgba(160,30,20,0.35)'; c.lineWidth = 4; c.stroke();
      for (var g2 = 0; g2 < 12; g2++) {                                                       // shiny bubbles in the jelly
        var ba = a0 + (fr() - 0.5) * half * 1.4, br = 0.34 + fr() * 0.34, bp = xy(br, ba); c.fillStyle = 'rgba(255,250,200,0.35)'; c.beginPath(); c.arc(bp[0], bp[1], 4 + fr() * 7, 0, 6.283); c.fill();
      }
      for (var k = 0; k < 8; k++) seedSpots.push({ r: 0.32 + 0.3 * fr(), a: a0 + (fr() - 0.5) * half * 1.3, rot: fr() * 3 });
    });
    var gCore = c.createRadialGradient(H, H, 4, H, H, H * 0.3); gCore.addColorStop(0, '#fde0cc'); gCore.addColorStop(1, '#f59a7e');
    c.fillStyle = gCore; c.beginPath(); c.arc(H, H, H * 0.25, 0, 6.283); c.fill();             // the light core
    seedSpots.forEach(function (sd) {                                                           // the seeds: pale yellow with a soft rim
      var q = xy(sd.r, sd.a); c.save(); c.translate(q[0], q[1]); c.rotate(sd.rot);
      c.fillStyle = 'rgba(255,248,214,0.6)'; c.beginPath(); c.ellipse(0, 0, 22, 28, 0, 0, 6.283); c.fill();   // the clear jelly coat around a seed
      c.fillStyle = '#f2df9a'; c.strokeStyle = '#c9a85a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 13, 18, 0, 0, 6.283); c.fill(); c.stroke(); c.restore();
    });
    var faceTex = new T.CanvasTexture(cv); faceTex.colorSpace = T.SRGBColorSpace || faceTex.colorSpace; faceTex.anisotropy = 4; faceTex.userData.own = true;     // freed with the fruit
    var skinRed = M.std(0xe0301e, { roughness: 0.3 }), faceMat = M.std(0xffffff, { map: faceTex, roughness: 0.45 });
    function half(mirror) {
      var h = new T.Group(), inner = new T.Group(); h.add(inner);
      var shellMesh = new T.Mesh(new T.SphereGeometry(1, 44, 22, 0, Math.PI * 2, 0, Math.PI / 2), skinRed); shellMesh.rotation.x = -Math.PI / 2; shellMesh.scale.set(1, 1, 0.9); shellMesh.material.side = T.DoubleSide; shellMesh.castShadow = true; inner.add(shellMesh);
      var face = new T.Mesh(new T.CircleGeometry(1, 48), faceMat); face.scale.set(1, 0.9, 1); face.position.z = 0.002; inner.add(face);
      var hs = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), M.std(0xf2df9a, { roughness: 0.45 }), seedSpots.length);
      seedSpots.forEach(function (sd, j) {
        eu.set(0, 0, -sd.rot); qq.setFromEuler(eu);
        mm.compose(new T.Vector3(Math.cos(sd.a) * sd.r, Math.sin(sd.a) * sd.r * 0.9, 0.012), qq, sc.set(0.024, 0.032, 0.012)); hs.setMatrixAt(j, mm);
      });
      inner.add(hs); h.scale.x = mirror ? -1 : 1; h.visible = false; return h;
    }
    var halves = [half(false), half(true)]; halves.forEach(function (h) { g.add(h); });
    var api = {
      group: g,
      setSize: function (r) { g.scale.setScalar(r); g.userData.r = r; Lab.loop.wake(); },
      /* 0 green … 0.45 yellow-orange … 1 red */
      ripen: function (k) { var a = new T.Color(0x67b83a), b = new T.Color(0xf1b52c), c2 = new T.Color(0xe0301e); skin.color.copy(k < 0.45 ? a.lerp(b, k / 0.45) : b.lerp(c2, (k - 0.45) / 0.55)); Lab.loop.wake(); },
      glow: function (k) { skin.emissive.setHex(0xffb89a); skin.emissiveIntensity = 0.16 * k; Lab.loop.wake(); },
      setSeeThrough: function (k) { skin.transparent = k > 0.01; skin.opacity = 1 - 0.72 * k; skin.depthWrite = k < 0.5; skin.needsUpdate = true; seeds.visible = k > 0.01; Lab.loop.wake(); },
      seedGrow: seedGrow,
      /* k: 0 whole, 1 cut in half with both cut faces showing */
      cutOpen: function (k) {
        var e = k < 0.35 ? 0 : (k - 0.35) / 0.65, s1 = Math.min(1, k / 0.35), ease = e * e * (3 - 2 * e);
        whole.visible = k <= 0.001; halves.forEach(function (h, i) {
          var sg2 = i === 0 ? -1 : 1; h.visible = k > 0.001;
          h.position.x = sg2 * (0.02 + 0.32 * s1 + 0.95 * ease); h.rotation.y = -sg2 * (Math.PI / 2) * (1 - ease);
        });
        Lab.loop.wake();
      },
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); },
      /* a point on the cut face of half i (0 or 1): r = 0 centre … 1 edge, a = angle; 'flesh' | 'jelly' | 'seed' are named spots */
      locules: LOC, seedSpots: seedSpots,                           // the angles of the four jelly chambers and where the seeds are drawn
      facePoint: function (i, r, a) {
        var named = { flesh: [0.86, 0.2], jelly: [0.5, LOC[0]], seed: [seedSpots[0].r, seedSpots[0].a] }[r];
        if (named) { a = named[1]; r = named[0]; }
        g.updateMatrixWorld(true);
        return halves[i].children[0].localToWorld(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.9, 0.02));
      }
    };
    api.ripen(0); api.setSize(1);
    return api;
  };
})(window.Lab);
